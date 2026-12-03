"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cinematicState } from "@/lib/cinematic";
import { SamuraiCharacter, createCharacterController } from "@/components/three/characters/SamuraiCharacter";
import { FogBank, Glow, LightShaft, Pagoda, SakuraTree } from "@/components/three/primitives/EnvironmentProps";
import { useQuality } from "@/components/three/QualityProvider";

export function SunriseScene() {
  const quality = useQuality();
  const controller = useMemo(() => createCharacterController({ walk: 0.55, wind: 1.5 }), []);
  const walker = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    controller.walk = 0.55 + Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
    controller.wind = 1.5 + Math.sin(state.clock.elapsedTime * 0.32) * 0.2;
    if (walker.current) {
      walker.current.position.z = -551 - cinematicState.local * 4.5;
      walker.current.rotation.y = Math.PI + Math.sin(state.clock.elapsedTime * 0.2) * 0.015;
    }
    if (sun.current) {
      const material = sun.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.9 + Math.sin(state.clock.elapsedTime * 0.5) * 0.04;
    }
  });

  return (
    <group>
      <ambientLight color="#c99b6b" intensity={0.55} />
      <hemisphereLight args={["#f0b878", "#1a1512", 0.9]} />
      <directionalLight
        position={[6, 18, -640]}
        color="#ffd296"
        intensity={3.1}
        castShadow={quality === "high"}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
      />

      <mesh position={[0, -0.22, -575]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[150, 145, 1, 1]} />
        <meshStandardMaterial color="#282318" roughness={0.78} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.14, -575]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.4, 120]} />
        <meshStandardMaterial color="#63563f" roughness={0.38} metalness={0.18} />
      </mesh>

      <mesh position={[0, 12, -675]} ref={sun}>
        <sphereGeometry args={[8, 32, 24]} />
        <meshBasicMaterial color="#ffc97c" transparent opacity={0.92} toneMapped={false} />
      </mesh>
      <Glow position={[0, 12, -675]} color="#ffc273" scale={130} opacity={0.28} />
      <Glow position={[0, 12, -674]} color="#ffe0a8" scale={62} opacity={0.28} />
      <Glow position={[0, 8, -620]} color="#e9a34d" scale={[90, 44]} opacity={0.16} />

      <Mountain position={[-42, -8, -720]} scale={[70, 55, 65]} color="#3a2c21" />
      <Mountain position={[42, -6, -750]} scale={[85, 68, 75]} color="#33271e" />
      <Mountain position={[0, -10, -790]} scale={[110, 72, 85]} color="#2a2119" />
      <Mountain position={[-85, -12, -690]} scale={[60, 42, 55]} color="#463528" />

      <SakuraTree position={[-7.4, 0, -540]} scale={1.35} rotation={0.5} lowPower={quality === "low"} />
      <SakuraTree position={[7.6, 0, -548]} scale={1.55} rotation={1.1} lowPower={quality === "low"} />
      <SakuraTree position={[-8.5, 0, -560]} scale={1.25} rotation={2.1} lowPower={quality === "low"} />
      <SakuraTree position={[9, 0, -572]} scale={1.4} rotation={2.7} lowPower={quality === "low"} />
      <SakuraTree position={[-10, 0, -584]} scale={1.1} rotation={1.7} lowPower={quality === "low"} />

      <Pagoda position={[-13, 0, -620]} scale={0.78} rotation={0.25} tiers={5} />
      <Pagoda position={[17, 0, -645]} scale={0.45} rotation={-0.2} tiers={4} />

      <group ref={walker} position={[0, 0, -551]} rotation={[0, Math.PI, 0]}>
        <SamuraiCharacter controller={controller} scale={1.2} />
      </group>

      <LightShaft position={[-6, 13, -582]} rotation={[0.05, 0, 0.45]} scale={[8, 36, 8]} color="#ffd79b" opacity={0.1} />
      <LightShaft position={[9, 12, -610]} rotation={[0.05, 0, -0.38]} scale={[7, 32, 7]} color="#ffd79b" opacity={0.08} />
      <LightShaft position={[0, 15, -640]} rotation={[0, 0, 0]} scale={[12, 50, 12]} color="#ffe0a8" opacity={0.07} />

      <FogBank position={[-16, 1.8, -560]} scale={[48, 8]} color="#e2b97f" opacity={0.1} speed={0.02} />
      <FogBank position={[15, 3, -590]} scale={[58, 11]} color="#e2b97f" opacity={0.09} speed={0.015} />
      <FogBank position={[0, 6, -650]} scale={[100, 22]} color="#f0cc96" opacity={0.1} speed={0.01} />

      <mesh position={[0, 0.02, -570]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <circleGeometry args={[3.2, 30]} />
        <meshPhysicalMaterial color="#3c3123" metalness={0.65} roughness={0.12} transparent opacity={0.65} />
      </mesh>
    </group>
  );
}

function Mountain({
  position,
  scale,
  color,
}: {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} scale={scale}>
      <coneGeometry args={[1, 1, 5]} />
      <meshStandardMaterial color={color} roughness={1} flatShading fog={false} />
    </mesh>
  );
}
