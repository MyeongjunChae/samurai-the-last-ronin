"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cinematicState } from "@/lib/cinematic";
import { SamuraiCharacter, createCharacterController } from "@/components/three/characters/SamuraiCharacter";
import { JapaneseHouse } from "@/components/three/primitives/JapaneseHouse";
import { FogBank, Glow, LightShaft, Moon, Pagoda, StoneLantern } from "@/components/three/primitives/EnvironmentProps";
import { useQuality } from "@/components/three/QualityProvider";

export function VillageScene() {
  const quality = useQuality();
  const controller = useMemo(() => createCharacterController({ wind: 1.25 }), []);
  const lanterns = useMemo(
    () =>
      [
        { position: [-2.9, 0, 14] as [number, number, number], lit: true },
        { position: [3.1, 0, 8] as [number, number, number], lit: true },
        { position: [-3.4, 0, -7] as [number, number, number], lit: true },
        { position: [3.2, 0, -19] as [number, number, number], lit: true },
        { position: [-3.3, 0, -31] as [number, number, number], lit: true },
      ],
    [],
  );

  const puddles = useMemo(
    () =>
      [
        [-1.2, -0.02, 9, 2.2, 0.4],
        [1.5, -0.02, -1, 2.6, 0.35],
        [-0.8, -0.02, -17, 3.2, 0.5],
        [1.8, -0.02, -27, 2.2, 0.3],
      ] as const,
    [],
  );

  return (
    <group>
      <ambientLight color="#76849a" intensity={0.32} />
      <directionalLight
        position={[8, 18, 16]}
        color="#9db4d3"
        intensity={1.25}
        castShadow={quality === "high"}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
      <pointLight position={[0, 4, 2]} color="#E9A34D" intensity={8} distance={18} decay={2} />

      <mesh position={[0, -0.08, -22]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 125, 1, 1]} />
        <meshStandardMaterial color="#17191a" roughness={0.28} metalness={0.28} />
      </mesh>
      <mesh position={[0, -0.065, -20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.2, 118]} />
        <meshStandardMaterial color="#39393a" roughness={0.22} metalness={0.34} />
      </mesh>

      {puddles.map(([x, y, z, rx], index) => (
        <mesh key={index} position={[x, y, z]} rotation={[-Math.PI / 2, 0, index * 0.4]} renderOrder={2}>
          <circleGeometry args={[rx, 24]} />
          <meshPhysicalMaterial color="#0d1118" metalness={0.92} roughness={0.06} transparent opacity={0.72} />
        </mesh>
      ))}

      <JapaneseHouse position={[-6.2, 0, 14]} rotation={0.14} width={5.2} depth={4.2} height={2.8} />
      <JapaneseHouse position={[6.5, 0, 6]} rotation={-0.18} width={4.8} depth={3.8} height={2.5} />
      <JapaneseHouse position={[-6.5, 0, -2]} rotation={0.08} width={4.2} depth={3.4} height={2.4} />
      <JapaneseHouse position={[6.2, 0, -9]} rotation={-0.1} width={5.4} depth={4.2} height={2.8} />
      <JapaneseHouse position={[-6.8, 0, -20]} rotation={0.2} width={5} depth={4} height={2.6} lantern={false} />
      <JapaneseHouse position={[6.4, 0, -26]} rotation={-0.08} width={4.4} depth={3.4} height={2.4} lantern={false} />
      <JapaneseHouse position={[-7.2, 0, -34]} rotation={0.12} width={4.6} depth={3.6} height={2.5} lantern={false} warmWindow={false} />

      <Pagoda position={[-14, 0, -50]} scale={0.75} rotation={0.3} tiers={5} />
      <Pagoda position={[12, 0, -64]} scale={0.45} rotation={-0.2} tiers={4} />

      {lanterns.map((lantern) => (
        <StoneLantern key={`${lantern.position[0]}-${lantern.position[2]}`} position={lantern.position} scale={0.85} lit={lantern.lit} />
      ))}

      <SamuraiCharacter position={[0, 0.02, 2.5]} rotation={0.18} scale={1.12} controller={controller} />

      <Moon position={[20, 26, -84]} color="#d3dfec" scale={0.62} glow={1.4} />
      <Glow position={[0, 1.2, -22]} color="#56708c" scale={[28, 10]} opacity={0.08} />
      <LightShaft position={[8, 13, -12]} rotation={[0.15, 0, -0.35]} scale={[3, 20, 3]} opacity={0.045} />

      <FogBank position={[-10, 1.5, -12]} scale={[36, 7]} opacity={0.07} speed={0.03} />
      <FogBank position={[11, 2.5, -38]} scale={[44, 9]} opacity={0.08} speed={0.02} />
      <FogBank position={[0, 4, -70]} scale={[80, 18]} opacity={0.12} speed={0.015} />

      <PuddleLights />
    </group>
  );
}

function PuddleLights() {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.01;
    group.current.visible = cinematicState.chapter === 0;
  });
  return (
    <group ref={group}>
      <Glow position={[0, 0.15, 8]} color="#E9A34D" scale={[8, 1.2]} opacity={0.12} />
      <Glow position={[0, 0.15, -12]} color="#E9A34D" scale={[10, 1.4]} opacity={0.1} />
    </group>
  );
}
