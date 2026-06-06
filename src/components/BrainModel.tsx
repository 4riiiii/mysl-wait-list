import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { IcosahedronGeometry } from "three";
import type { Mesh } from "three";

/**
 * Procedural brain geometry using displacement on an icosahedron sphere.
 * Creates brain-like folds (sulci/gyri) via multi-frequency noise.
 */
function displaceVertex(x: number, y: number, z: number): number {
  // Multi-frequency noise to simulate brain folds
  const f1 = Math.sin(x * 6 + y * 3) * Math.cos(z * 5 + y * 2) * 0.12;
  const f2 = Math.sin(x * 10 + z * 8) * Math.cos(y * 7 + x * 4) * 0.06;
  const f3 =
    Math.sin(x * 15 + y * 12 + z * 10) * Math.cos(z * 14 + x * 9) * 0.03;
  const f4 = Math.sin(x * 20 + z * 18) * 0.02;

  // Midline indent (longitudinal fissure) — indent along the YZ plane near x=0
  const midline = Math.exp(-Math.abs(x) * 8) * -0.2;

  // Hemispherical bulge (slightly wider at bottom)
  const bulge = (y * 0.15 + 0.1) * (1 - Math.abs(x) * 0.3);

  // Cerebellum bump at back
  const cerebellum =
    Math.exp(-((x + 0.7) ** 2 + (z + 0.5) ** 2) * 10) * 0.15;

  // Temporal lobe hints
  const temporal =
    Math.exp(-((x - 0.5) ** 2 + (z + 0.3) ** 2) * 12) * 0.1 +
    Math.exp(-((x + 0.5) ** 2 + (z + 0.3) ** 2) * 12) * 0.1;

  return f1 + f2 + f3 + f4 + midline + bulge + cerebellum + temporal;
}

interface BrainModelProps {
  lightingTone?: number;
}

export default function BrainModel({ lightingTone = 0 }: BrainModelProps) {
  const meshRef = useRef<Mesh>(null!);

  const geometry = useMemo(() => {
    const geo = new IcosahedronGeometry(1, 5);
    const pos = geo.attributes.position;
    const vertex = new Float32Array(pos.array.length);

    for (let i = 0; i < pos.count; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      const x = pos.array[ix];
      const y = pos.array[iy];
      const z = pos.array[iz];

      const len = Math.sqrt(x * x + y * y + z * z);
      const nx = x / len;
      const ny = y / len;
      const nz = z / len;

      const displacement = displaceVertex(nx, ny, nz);
      const r = 1 + displacement;

      vertex[ix] = nx * r;
      vertex[iy] = ny * r;
      vertex[iz] = nz * r;
    }

    pos.array.set(vertex);
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    return geo;
  }, []);

  // Slow rotation with gentle wobble
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const t = clock.getElapsedTime();
      // Continuous Y-axis rotation
      meshRef.current.rotation.y = t * 0.08;
      // Subtle wobble on X and Z axes
      meshRef.current.rotation.x = Math.sin(t * 0.15) * 0.04;
      meshRef.current.rotation.z = Math.cos(t * 0.12) * 0.03;
    }
  });

  // Shift color warmth based on lightingTone prop (for scroll narrative)
  const color = lightingTone > 0.5 ? "#9e2222" : "#8b1a1a";

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        color={color}
        roughness={0.5}
        metalness={0.65}
        envMapIntensity={0.7}
        clearcoat={0.1}
        clearcoatRoughness={0.3}
      />
    </mesh>
  );
}