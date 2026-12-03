"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cinematicState } from "@/lib/cinematic";
import { getPetalTexture } from "@/lib/textures";
import { useQuality } from "@/components/three/QualityProvider";

interface Petal {
  x: number;
  y: number;
  z: number;
  drift: number;
  fall: number;
  spin: number;
  phase: number;
  size: number;
}

function rand(seed: number): number {
  const x = Math.sin(seed * 91.73 + 12.17) * 43758.5453;
  return x - Math.floor(x);
}

export function SakuraParticles({ countOverride }: { countOverride?: number }) {
  const quality = useQuality();
  const count = countOverride ?? (quality === "high" ? 190 : 80);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const group = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const texture = useMemo(() => getPetalTexture(), []);
  const geometry = useMemo(() => new THREE.PlaneGeometry(0.14, 0.22), []);
  const petals = useMemo<Petal[]>(
    () =>
      Array.from({ length: count }, (_, index) => ({
        x: (rand(index + 3) - 0.5) * 34,
        y: rand(index + 21) * 10,
        z: (rand(index + 47) - 0.5) * 40,
        drift: 0.24 + rand(index + 63) * 0.42,
        fall: 0.35 + rand(index + 81) * 0.55,
        spin: 0.5 + rand(index + 101) * 1.6,
        phase: rand(index + 121) * Math.PI * 2,
        size: 0.55 + rand(index + 141) * 0.9,
      })),
    [count],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    if (!mesh.current || !group.current || !material.current) return;

    group.current.position.x = state.camera.position.x * 0.7;
    group.current.position.z = state.camera.position.z * 0.7;
    group.current.position.y = 0;

    for (let i = 0; i < petals.length; i += 1) {
      const petal = petals[i];
      petal.y -= petal.fall * dt;
      petal.x += Math.sin(time * 0.8 + petal.phase) * petal.drift * dt;
      petal.z += Math.cos(time * 0.6 + petal.phase) * petal.drift * 0.6 * dt;
      if (petal.y < -0.2) {
        petal.y = 8.5 + rand(i + 233) * 5;
        petal.x = (rand(i + Math.floor(time * 3)) - 0.5) * 34;
        petal.z = (rand(i + 400 + Math.floor(time * 2)) - 0.5) * 40;
      }
      dummy.position.set(petal.x, petal.y, petal.z);
      dummy.rotation.set(
        time * petal.spin + petal.phase,
        time * petal.spin * 0.6 + petal.phase * 0.5,
        Math.sin(time * 1.2 + petal.phase) * 1.2,
      );
      dummy.scale.setScalar(petal.size);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;

    const chapter = cinematicState.chapter;
    const target = chapter === 0 ? 0.32 : chapter === 2 ? 0.9 : chapter === 4 ? 1 : chapter === 5 ? 0.95 : 0;
    material.current.opacity = THREE.MathUtils.lerp(
      material.current.opacity,
      target,
      1 - Math.exp(-dt * 2.2),
    );
    group.current.visible = material.current.opacity > 0.01;
  });

  return (
    <group ref={group} renderOrder={3}>
      <instancedMesh
        ref={mesh}
        args={[geometry, undefined, count]}
        frustumCulled={false}
        matrixAutoUpdate={false}
      >
        <meshBasicMaterial
          ref={material}
          map={texture}
          transparent
          opacity={0.55}
          alphaTest={0.22}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
