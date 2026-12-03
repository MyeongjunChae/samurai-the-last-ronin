"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cinematicState } from "@/lib/cinematic";
import { useQuality } from "@/components/three/QualityProvider";

interface Drop {
  x: number;
  y: number;
  z: number;
  speed: number;
  length: number;
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function RainParticles() {
  const quality = useQuality();
  const count = quality === "high" ? 1500 : 650;
  const geometry = useRef<THREE.BufferGeometry>(null);
  const material = useRef<THREE.LineBasicMaterial>(null);
  const group = useRef<THREE.Group>(null);

  const drops = useMemo<Drop[]>(
    () =>
      Array.from({ length: count }, (_, index) => ({
        x: (pseudoRandom(index + 1) - 0.5) * 44,
        y: pseudoRandom(index + 91) * 20,
        z: (pseudoRandom(index + 187) - 0.5) * 50,
        speed: 11 + pseudoRandom(index + 301) * 9,
        length: 0.25 + pseudoRandom(index + 411) * 0.75,
      })),
    [count],
  );

  const positions = useMemo(() => new Float32Array(count * 6), [count]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!geometry.current || !group.current) return;
    const attribute = geometry.current.getAttribute("position") as THREE.BufferAttribute;
    const array = attribute.array as Float32Array;

    for (let i = 0; i < drops.length; i += 1) {
      const drop = drops[i];
      drop.y -= drop.speed * dt;
      if (drop.y < -1) {
        drop.y = 17 + pseudoRandom(i + Math.floor(state.clock.elapsedTime)) * 5;
        drop.x = (pseudoRandom(i + Math.floor(state.clock.elapsedTime * 2)) - 0.5) * 44;
      }
      const offset = i * 6;
      array[offset] = drop.x;
      array[offset + 1] = drop.y + drop.length;
      array[offset + 2] = drop.z;
      array[offset + 3] = drop.x - 0.025;
      array[offset + 4] = drop.y;
      array[offset + 5] = drop.z;
    }
    attribute.needsUpdate = true;

    group.current.position.x = state.camera.position.x;
    group.current.position.z = state.camera.position.z;

    const chapter = cinematicState.chapter;
    const target = chapter === 0 ? 0.34 : chapter === 1 ? 0.2 : chapter === 3 ? 0.12 : 0;
    if (material.current) {
      material.current.opacity = THREE.MathUtils.lerp(material.current.opacity, target, 1 - Math.exp(-dt * 2.5));
    }
    group.current.visible = (material.current?.opacity ?? 0) > 0.005;
  });

  return (
    <group ref={group} renderOrder={4}>
      <lineSegments frustumCulled={false}>
        <bufferGeometry ref={geometry}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          ref={material}
          color="#b9cde2"
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </lineSegments>
    </group>
  );
}
