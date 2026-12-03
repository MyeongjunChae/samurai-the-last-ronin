"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface LeafSeed {
  x: number;
  y: number;
  z: number;
  phase: number;
  speed: number;
  scale: number;
}

function rand(seed: number): number {
  const x = Math.sin(seed * 43.12 + 7.73) * 43758.5453;
  return x - Math.floor(x);
}

export function ForestLeaves({ count = 70 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const leaves = useMemo<LeafSeed[]>(
    () =>
      Array.from({ length: count }, (_, index) => ({
        x: (rand(index + 1) - 0.5) * 34,
        y: 1 + rand(index + 21) * 10,
        z: -70 - rand(index + 41) * 60,
        phase: rand(index + 61) * Math.PI * 2,
        speed: 0.4 + rand(index + 81),
        scale: 0.5 + rand(index + 101),
      })),
    [count],
  );

  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < leaves.length; i += 1) {
      const leaf = leaves[i];
      dummy.position.set(
        leaf.x + Math.sin(t * leaf.speed + leaf.phase) * 1.8,
        leaf.y - ((t * leaf.speed * 0.2) % 4),
        leaf.z + Math.cos(t * leaf.speed * 0.7 + leaf.phase) * 1.4,
      );
      dummy.rotation.set(t * 1.4 + leaf.phase, t * 0.9 + leaf.phase, t * 1.1);
      dummy.scale.set(leaf.scale * 0.16, leaf.scale * 0.26, 1);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false} matrixAutoUpdate={false}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial
        color="#6f8f5c"
        emissive="#263d1e"
        emissiveIntensity={0.15}
        side={THREE.DoubleSide}
        transparent
        opacity={0.72}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
