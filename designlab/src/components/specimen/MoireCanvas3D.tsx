import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useStore } from "../../store";
import { generatePalette, oklchToHex } from "../../lib/oklch";
import type { MoireMesh } from "../../types";
import * as THREE from "three";

function WireframeMesh({
  meshType,
  density,
  rotationSpeed,
  offset,
  color,
}: {
  meshType: MoireMesh;
  density: number;
  rotationSpeed: number;
  offset: number;
  color: string;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * rotationSpeed * 0.3;
      ref.current.rotation.y += delta * rotationSpeed * 0.5;
    }
  });

  const geometry = (() => {
    switch (meshType) {
      case "plane":
        return <planeGeometry args={[4, 4, density, density]} />;
      case "sphere":
        return <sphereGeometry args={[2, density, density]} />;
      case "torus":
        return <torusGeometry args={[1.5, 0.6, density, density]} />;
    }
  })();

  return (
    <mesh ref={ref} rotation={[offset * 0.3, offset * 0.5, 0]}>
      {geometry}
      <meshBasicMaterial wireframe color={color} />
    </mesh>
  );
}

function Scene() {
  const config3d = useStore((s) => s.config.moire.config3d);
  const colorConfig = useStore((s) => s.config.color);
  const palette = useMemo(() => generatePalette(colorConfig), [colorConfig]);

  return (
    <>
      <OrbitControls enableZoom enablePan={false} />
      {Array.from({ length: config3d.overlayCount }, (_, i) => (
        <WireframeMesh
          key={i}
          meshType={config3d.mesh}
          density={config3d.meshDensity}
          rotationSpeed={config3d.rotationSpeed * (i % 2 === 0 ? 1 : -0.7)}
          offset={i * 1.2}
          color={palette[i % palette.length] ? oklchToHex(palette[i % palette.length]) : "#1a1a1a"}
        />
      ))}
    </>
  );
}

export function MoireCanvas3D() {
  const cameraDistance = useStore((s) => s.config.moire.config3d.cameraDistance);

  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
        Moire pattern (3D)
      </h2>
      <div className="w-full aspect-[4/3] rounded-lg border border-ink/5 overflow-hidden">
        <Canvas camera={{ position: [0, 0, cameraDistance], fov: 50 }}>
          <Scene />
        </Canvas>
      </div>
    </section>
  );
}
