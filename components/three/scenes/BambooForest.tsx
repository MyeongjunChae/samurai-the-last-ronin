"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { FogBank, LightShaft, ToriiGate } from "@/components/three/primitives/EnvironmentProps";
import { ForestLeaves } from "@/components/three/effects/ForestLeaves";
import { useQuality } from "@/components/three/QualityProvider";

function rand(seed: number): number {
  const x = Math.sin(seed * 78.233 + 4.17) * 43758.5453;
  return x - Math.floor(x);
}

interface BambooSeed {
  x: number;
  z: number;
  height: number;
  radius: number;
  tiltX: number;
  tiltZ: number;
}

export function BambooForest() {
  const quality = useQuality();
  const count = quality === "high" ? 260 : 130;
  const stalkRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);
  const sway = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const stalks = useMemo<BambooSeed[]>(
    () =>
      Array.from({ length: count }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const lane = 3.6 + rand(index + 11) * 15;
        return {
          x: side * lane + (rand(index + 31) - 0.5) * 2.2,
          z: -18 - rand(index + 51) * 112,
          height: 7 + rand(index + 71) * 8,
          radius: 0.045 + rand(index + 91) * 0.055,
          tiltX: (rand(index + 111) - 0.5) * 0.06,
          tiltZ: (rand(index + 131) - 0.5) * 0.08,
        };
      }),
    [count],
  );

  useLayoutEffect(() => {
    if (!stalkRef.current || !leafRef.current) return;
    for (let i = 0; i < stalks.length; i += 1) {
      const stalk = stalks[i];
      dummy.position.set(stalk.x, stalk.height / 2, stalk.z);
      dummy.rotation.set(stalk.tiltX, rand(i + 7) * Math.PI, stalk.tiltZ);
      dummy.scale.set(stalk.radius / 0.06, stalk.height, stalk.radius / 0.06);
      dummy.updateMatrix();
      stalkRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(stalk.x + stalk.tiltZ * stalk.height * 0.5, stalk.height - 1.1, stalk.z);
      dummy.rotation.set(rand(i + 151) * 2, rand(i + 161) * 3, rand(i + 171) * 2);
      dummy.scale.set(0.75 + rand(i + 181) * 0.8, 0.35 + rand(i + 191) * 0.4, 0.7 + rand(i + 201) * 0.8);
      dummy.updateMatrix();
      leafRef.current.setMatrixAt(i, dummy.matrix);
    }
    stalkRef.current.instanceMatrix.needsUpdate = true;
    leafRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, stalks]);

  const pathStones = useMemo(
    () =>
      Array.from({ length: 26 }, (_, index) => ({
        x: (rand(index + 301) - 0.5) * 1.8,
        z: 8 - index * 4.5 + (rand(index + 321) - 0.5) * 1.2,
        w: 1.2 + rand(index + 341) * 1.4,
        d: 0.8 + rand(index + 361) * 0.8,
        r: (rand(index + 381) - 0.5) * 0.35,
      })),
    [],
  );

  useFrame((state) => {
    if (!sway.current) return;
    const t = state.clock.elapsedTime;
    sway.current.rotation.z = Math.sin(t * 0.37) * 0.008;
    sway.current.rotation.x = Math.cos(t * 0.28) * 0.004;
  });

  return (
    <group>
      <ambientLight color="#7a9a7d" intensity={0.55} />
      <hemisphereLight args={["#a9c7ae", "#121b12", 0.5]} />
      <directionalLight position={[-12, 24, -40]} color="#dce3b8" intensity={1.9} castShadow={quality === "high"} />

      <mesh position={[0, -0.12, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[64, 126]} />
        <meshStandardMaterial color="#101a12" roughness={0.9} metalness={0.02} />
      </mesh>
      <mesh position={[0, -0.08, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.2, 124]} />
        <meshStandardMaterial color="#293029" roughness={0.48} metalness={0.12} />
      </mesh>

      {pathStones.map((stone, index) => (
        <mesh key={index} position={[stone.x, -0.04, stone.z]} rotation={[-Math.PI / 2, 0, stone.r]} receiveShadow>
          <planeGeometry args={[stone.w, stone.d]} />
          <meshStandardMaterial color={index % 3 === 0 ? "#3d453c" : "#333b33"} roughness={0.7} />
        </mesh>
      ))}

      <group ref={sway}>
        <instancedMesh ref={stalkRef} args={[undefined, undefined, count]} castShadow={quality === "high"} receiveShadow>
          <cylinderGeometry args={[0.06, 0.075, 1, 5]} />
          <meshStandardMaterial color="#4d6a43" roughness={0.74} metalness={0.02} />
        </instancedMesh>
        <instancedMesh ref={leafRef} args={[undefined, undefined, count]} castShadow={false}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#315238" roughness={0.88} flatShading transparent opacity={0.86} />
        </instancedMesh>
      </group>

      <ToriiGate position={[0, 0, -94]} scale={1.28} />
      <ToriiGate position={[0, 0, -138]} scale={0.85} rotation={0.04} />

      <mesh position={[-6, 0.9, -45]} rotation={[0.2, 0.4, 0.1]} castShadow>
        <dodecahedronGeometry args={[1.8, 0]} />
        <meshStandardMaterial color="#2b332c" roughness={0.96} flatShading />
      </mesh>
      <mesh position={[8, 0.5, -72]} rotation={[0.1, 1.2, -0.1]}>
        <dodecahedronGeometry args={[1.1, 0]} />
        <meshStandardMaterial color="#303a30" roughness={0.96} flatShading />
      </mesh>

      <LightShaft position={[-7, 9, -52]} rotation={[0.2, 0, 0.45]} scale={[3, 20, 3]} color="#e8f0cf" opacity={0.09} />
      <LightShaft position={[7, 10, -82]} rotation={[0.2, 0, -0.4]} scale={[4, 24, 4]} color="#e8f0cf" opacity={0.07} />
      <LightShaft position={[-9, 8, -118]} rotation={[0.1, 0, 0.35]} scale={[3, 18, 3]} color="#d8e6c0" opacity={0.06} />

      <FogBank position={[-8, 1.4, -35]} scale={[34, 7]} color="#aab9a7" opacity={0.09} speed={0.035} />
      <FogBank position={[9, 2.2, -72]} scale={[40, 8]} color="#aab9a7" opacity={0.08} speed={0.025} />
      <FogBank position={[0, 3, -110]} scale={[54, 12]} color="#bcc7b7" opacity={0.1} speed={0.02} />

      <ForestLeaves count={quality === "high" ? 80 : 40} />
    </group>
  );
}
