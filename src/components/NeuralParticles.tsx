import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 2000;
const CONNECTION_DIST = 0.55;
const MAX_CONNECTIONS_PER_PARTICLE = 4;
const MOUSE_RADIUS = 2.0;
const MOUSE_FORCE = 0.018;

/** Generate a soft circular sprite texture for each point. */
function createCircleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d")!;

  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.3, "rgba(255,255,255,0.85)");
  gradient.addColorStop(0.6, "rgba(255,255,255,0.4)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);

  return new THREE.CanvasTexture(canvas);
}

interface NeuralParticlesProps {
  lightingTone?: number;
}

export default function NeuralParticles({ lightingTone = 0 }: NeuralParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null!);
  const linesRef = useRef<THREE.LineSegments>(null!);

  // ── Mutable per-frame state stored in a ref ──────────────────────────
  const stateRef = useRef({
    positions: new Float32Array(COUNT * 3),
    velocities: new Float32Array(COUNT * 3),
    phases: new Float32Array(COUNT),
  });

  // Connection pairs stored in a ref so useFrame can always access them
  const connectionsRef = useRef<Array<[number, number]>>([]);

  // ── Sprite texture (cached once) ─────────────────────────────────────
  const texture = useMemo(() => createCircleTexture(), []);

  // ── Build geometries (rebuilt when lightingTone changes) ─────────────
  const { pointGeometry, lineGeometry } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    const phases = new Float32Array(COUNT);

    const baseColor = new THREE.Color(
      lightingTone > 0.5 ? "#e74c3c" : "#c0392b"
    );

    // Distribute particles in a spherical shell around the brain
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 1.25 + Math.random() * 1.25; // 1.25 – 2.5

      pos[i3] = Math.sin(phi) * Math.cos(theta) * radius;
      pos[i3 + 1] = Math.sin(phi) * Math.sin(theta) * radius;
      pos[i3 + 2] = Math.cos(phi) * radius;

      // Small random initial velocity
      vel[i3] = (Math.random() - 0.5) * 0.004;
      vel[i3 + 1] = (Math.random() - 0.5) * 0.004;
      vel[i3 + 2] = (Math.random() - 0.5) * 0.004;

      phases[i] = Math.random() * Math.PI * 2;

      // Vertex color (RGB only — alpha per-particle would need a custom shader)
      col[i3] = baseColor.r;
      col[i3 + 1] = baseColor.g;
      col[i3 + 2] = baseColor.b;
    }

    stateRef.current = { positions: pos, velocities: vel, phases };

    // ── Pre-compute synapse connections (nearest neighbours) ──────────
    const connPairs: Array<[number, number]> = [];
    const seen = new Set<string>();

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const px = pos[i3];
      const py = pos[i3 + 1];
      const pz = pos[i3 + 2];

      const sqDist = CONNECTION_DIST * CONNECTION_DIST;
      let found = 0;

      for (let j = i + 1; j < COUNT && found < MAX_CONNECTIONS_PER_PARTICLE; j++) {
        const j3 = j * 3;
        const dx = px - pos[j3];
        const dy = py - pos[j3 + 1];
        const dz = pz - pos[j3 + 2];
        if (dx * dx + dy * dy + dz * dz < sqDist) {
          found++;
          const key = Math.min(i, j) + "-" + Math.max(i, j);
          if (!seen.has(key)) {
            seen.add(key);
            connPairs.push([i, j]);
          }
        }
      }
    }

    connectionsRef.current = connPairs;

    // ── Point geometry ────────────────────────────────────────────────
    const pointGeo = new THREE.BufferGeometry();
    pointGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pointGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));

    // ── Line geometry (2 vertices per connection) ─────────────────────
    const lineCount = connPairs.length;
    const linePos = new Float32Array(lineCount * 2 * 3);
    const lineCol = new Float32Array(lineCount * 2 * 3);
    const lineColor = new THREE.Color("#c0392b");

    for (let i = 0; i < lineCount; i++) {
      const [a, b] = connPairs[i];
      const i6 = i * 6;
      const a3 = a * 3;
      const b3 = b * 3;

      linePos[i6] = pos[a3];
      linePos[i6 + 1] = pos[a3 + 1];
      linePos[i6 + 2] = pos[a3 + 2];
      linePos[i6 + 3] = pos[b3];
      linePos[i6 + 4] = pos[b3 + 1];
      linePos[i6 + 5] = pos[b3 + 2];

      lineCol[i6] = lineColor.r;
      lineCol[i6 + 1] = lineColor.g;
      lineCol[i6 + 2] = lineColor.b;
      lineCol[i6 + 3] = lineColor.r;
      lineCol[i6 + 4] = lineColor.g;
      lineCol[i6 + 5] = lineColor.b;
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    lineGeo.setAttribute("color", new THREE.BufferAttribute(lineCol, 3));

    return { pointGeometry: pointGeo, lineGeometry: lineGeo };
  }, [lightingTone]);

  // ── Animation loop ──────────────────────────────────────────────────
  useFrame(({ clock, pointer }) => {
    const { positions, velocities, phases } = stateRef.current;
    const time = clock.getElapsedTime();

    // Project mouse from NDC → 3D-space offsets
    const mx = pointer.x * 2.5;
    const my = pointer.y * 2.0;

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;

      // Gentle orbital acceleration (organic swarming)
      velocities[i3] += Math.sin(phases[i] + time * 0.3) * 0.00025;
      velocities[i3 + 1] += Math.cos(phases[i] + time * 0.22) * 0.00025;
      velocities[i3 + 2] += Math.sin(phases[i] + time * 0.38) * 0.00025;

      // Damping
      velocities[i3] *= 0.994;
      velocities[i3 + 1] *= 0.994;
      velocities[i3 + 2] *= 0.994;

      // Mouse attraction / repulsion
      const dx = mx - positions[i3];
      const dy = my - positions[i3 + 1];
      const dz = -positions[i3 + 2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < MOUSE_RADIUS && dist > 0.01) {
        const force = (1 - dist / MOUSE_RADIUS) * MOUSE_FORCE;
        velocities[i3] += (dx / dist) * force;
        velocities[i3 + 1] += (dy / dist) * force;
        velocities[i3 + 2] += (dz / dist) * force * 0.3;
      }

      // Integrate
      positions[i3] += velocities[i3];
      positions[i3 + 1] += velocities[i3 + 1];
      positions[i3 + 2] += velocities[i3 + 2];

      // Soft spherical boundary (keep particles from drifting too far)
      const bx = positions[i3];
      const by = positions[i3 + 1];
      const bz = positions[i3 + 2];
      const r = Math.sqrt(bx * bx + by * by + bz * bz);
      if (r > 3.2) {
        const pull = (r - 3.2) * 0.002;
        positions[i3] -= (bx / r) * pull;
        positions[i3 + 1] -= (by / r) * pull;
        positions[i3 + 2] -= (bz / r) * pull;
      }
    }

    // ── Update point positions ────────────────────────────────────────
    const posAttr = pointGeometry.attributes.position;
    const dest = posAttr.array as Float32Array;
    dest.set(positions);
    posAttr.needsUpdate = true;

    // ── Update line positions ─────────────────────────────────────────
    const connPairs = connectionsRef.current;
    const linePosAttr = lineGeometry.attributes.position;
    const linePos = linePosAttr.array as Float32Array;

    for (let i = 0; i < connPairs.length; i++) {
      const [a, b] = connPairs[i];
      const i6 = i * 6;
      const a3 = a * 3;
      const b3 = b * 3;

      linePos[i6] = positions[a3];
      linePos[i6 + 1] = positions[a3 + 1];
      linePos[i6 + 2] = positions[a3 + 2];
      linePos[i6 + 3] = positions[b3];
      linePos[i6 + 4] = positions[b3 + 1];
      linePos[i6 + 5] = positions[b3 + 2];
    }
    linePosAttr.needsUpdate = true;
  });

  return (
    <group>
      {/* Glowing particles */}
      <points ref={pointsRef} geometry={pointGeometry}>
        <pointsMaterial
          size={0.045}
          sizeAttenuation
          map={texture}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexColors
        />
      </points>

      {/* Synapse connection lines */}
      <lineSegments ref={linesRef} geometry={lineGeometry}>
        <lineBasicMaterial
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexColors
        />
      </lineSegments>
    </group>
  );
}