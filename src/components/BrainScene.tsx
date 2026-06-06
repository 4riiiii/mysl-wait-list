import { useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import BrainModel from "./BrainModel";
import NeuralParticles from "./NeuralParticles";

function Scene({ lightingTone = 0 }: { lightingTone?: number }) {
  return (
    <>
      <directionalLight
        position={[5, 5, 5]}
        intensity={1.8}
        color={lightingTone > 0.5 ? "#ffeedd" : "#ffffff"}
      />
      <directionalLight
        position={[-3, -1, -5]}
        intensity={0.9}
        color="#ff8844"
      />
      <directionalLight
        position={[0, -4, 3]}
        intensity={0.25}
        color="#4466ff"
      />
      <ambientLight intensity={0.12} />
      <BrainModel lightingTone={lightingTone} />
      <NeuralParticles lightingTone={lightingTone} />
      <Environment preset="studio" environmentIntensity={0.3} />
    </>
  );
}

function LoadingFallback() {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center">
      <div className="h-16 w-16 animate-pulse-slow rounded-full border-2 border-mysl-red/30" />
    </div>
  );
}

interface BrainSceneProps {
  lightingTone?: number;
}

export default function BrainScene({ lightingTone = 0 }: BrainSceneProps) {
  const [ready, setReady] = useState(false);

  return (
    <section className="relative w-full" style={{ height: "60vh", minHeight: "400px" }}>
      {!ready && <LoadingFallback />}
      <div
        className={`h-full w-full transition-opacity duration-1000 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      >
        <Canvas
          camera={{ position: [0, 0, 3.5], fov: 45, near: 0.1, far: 20 }}
          dpr={[1, 2]}
          gl={{
            antialias: true,
            toneMapping: 3,
            toneMappingExposure: 1.2,
          }}
          onCreated={() => setReady(true)}
          style={{ width: "100%", height: "100%" }}
        >
          <Suspense fallback={null}>
            <Scene lightingTone={lightingTone} />
          </Suspense>
        </Canvas>
      </div>
    </section>
  );
}