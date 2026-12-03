"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cinematicState, smoothstep } from "@/lib/cinematic";
import { SamuraiCharacter, createCharacterController } from "@/components/three/characters/SamuraiCharacter";
import { FogBank, Glow, LightShaft, MapleTree, Moon, SakuraTree, StoneLantern } from "@/components/three/primitives/EnvironmentProps";
import { getPaperTexture, getRoofTexture, getWoodTexture } from "@/lib/textures";
import { useQuality } from "@/components/three/QualityProvider";

export function ShrineScene() {
  const quality = useQuality();
  const controller = useMemo(() => createCharacterController({ wind: 1.1 }), []);
  const flame = useRef<THREE.PointLight>(null);
  const moonLight = useRef<THREE.DirectionalLight>(null);

  useFrame((state) => {
    const local = cinematicState.local;
    controller.draw = smoothstep(Math.max(0, Math.min(1, (local - 0.48) / 0.28))) * 0.22;
    controller.guard = smoothstep(Math.max(0, Math.min(1, (local - 0.72) / 0.22))) * 0.4;
    controller.wind = 1.15 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    if (flame.current) {
      flame.current.intensity = 5 + Math.sin(state.clock.elapsedTime * 8.4) * 0.6;
    }
    if (moonLight.current) {
      moonLight.current.intensity = 2.2 + Math.sin(state.clock.elapsedTime * 0.22) * 0.12;
    }
  });

  return (
    <group>
      <ambientLight color="#6c7391" intensity={0.28} />
      <directionalLight
        ref={moonLight}
        position={[15, 24, -190]}
        color="#c9d7e8"
        intensity={2.2}
        castShadow={quality === "high"}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <pointLight ref={flame} position={[0, 3, -218]} color="#E9A34D" intensity={5} distance={22} decay={2} />

      <mesh position={[0, -0.1, -215]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 54]} />
        <meshStandardMaterial color="#161518" roughness={0.72} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.01, -210]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 18]} />
        <meshStandardMaterial color="#343236" roughness={0.34} metalness={0.28} />
      </mesh>

      <ShrineBuilding position={[0, 0, -225]} />

      <StoneLantern position={[-5.4, 0.1, -210]} scale={1.05} />
      <StoneLantern position={[5.4, 0.1, -210]} scale={1.05} />
      <StoneLantern position={[-9, 0.1, -200]} scale={0.8} lit={false} />
      <StoneLantern position={[9, 0.1, -200]} scale={0.8} lit={false} />

      <MapleTree position={[-9.5, 0, -216]} scale={1.25} rotation={0.4} lowPower={quality === "low"} />
      <MapleTree position={[9.8, 0, -219]} scale={1.35} rotation={1.2} lowPower={quality === "low"} />
      <SakuraTree position={[-12.5, 0, -204]} scale={1.05} rotation={1.7} lowPower={quality === "low"} />
      <SakuraTree position={[13, 0, -207]} scale={0.9} rotation={2.2} lowPower={quality === "low"} />

      <SamuraiCharacter position={[0, 0.1, -208.5]} rotation={0.06} scale={1.18} controller={controller} />
      <Glow position={[0, 1.5, -214]} color="#E9A34D" scale={[8, 8]} opacity={0.18} />

      <Moon position={[18, 25, -246]} color="#dfe8f5" scale={1.05} glow={1.2} />
      <LightShaft position={[8, 12, -216]} rotation={[0.15, 0, -0.4]} scale={[3, 20, 3]} color="#c9d7e8" opacity={0.08} />
      <LightShaft position={[-7, 11, -201]} rotation={[0.1, 0, 0.3]} scale={[2.5, 17, 2.5]} color="#c9d7e8" opacity={0.06} />

      <FogBank position={[-11, 1.2, -205]} scale={[30, 6]} color="#a8a9c2" opacity={0.075} speed={0.028} />
      <FogBank position={[11, 1.8, -226]} scale={[36, 7]} color="#a8a9c2" opacity={0.07} speed={0.02} />

      <mesh position={[0, 0.15, -200]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <circleGeometry args={[2.6, 28]} />
        <meshPhysicalMaterial color="#10141b" metalness={0.92} roughness={0.07} transparent opacity={0.66} />
      </mesh>
    </group>
  );
}

function ShrineBuilding({ position }: { position: [number, number, number] }) {
  const wood = useMemo(() => getWoodTexture(), []);
  const roof = useMemo(() => getRoofTexture(), []);
  const paper = useMemo(() => getPaperTexture(), []);
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
        <boxGeometry args={[15, 0.7, 11]} />
        <meshStandardMaterial color="#282522" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.72, 5.1]} receiveShadow>
        <boxGeometry args={[5.5, 0.8, 1.6]} />
        <meshStandardMaterial color="#34302c" roughness={0.8} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <mesh key={index} position={[0, 0.42 + index * 0.18, 4.5 + index * 0.55]}>
          <boxGeometry args={[5.8 - index * 0.5, 0.16, 1.2]} />
          <meshStandardMaterial color="#39342f" roughness={0.82} />
        </mesh>
      ))}

      <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[11, 3.5, 7.2]} />
        <meshStandardMaterial map={wood} color="#8c7663" roughness={0.82} />
      </mesh>

      {[-4.7, -2.4, 0, 2.4, 4.7].map((x) => (
        <mesh key={x} position={[x, 2.35, 3.8]} castShadow>
          <cylinderGeometry args={[0.2, 0.24, 3.7, 10]} />
          <meshStandardMaterial color="#8f2a2e" roughness={0.62} />
        </mesh>
      ))}
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, 2.35, -3.6]} castShadow>
          <cylinderGeometry args={[0.2, 0.24, 3.7, 10]} />
          <meshStandardMaterial color="#8f2a2e" roughness={0.62} />
        </mesh>
      ))}

      <mesh position={[0, 2.2, 3.66]}>
        <planeGeometry args={[6.5, 2.45]} />
        <meshStandardMaterial
          map={paper}
          color="#c69b5e"
          emissive="#E9A34D"
          emissiveIntensity={0.45}
          roughness={0.8}
        />
      </mesh>
      {Array.from({ length: 9 }).map((_, index) => (
        <mesh key={index} position={[-3 + index * 0.75, 2.2, 3.7]}>
          <boxGeometry args={[0.035, 2.5, 0.035]} />
          <meshStandardMaterial color="#2b1d14" />
        </mesh>
      ))}

      <mesh position={[0, 4.35, 0]} rotation={[0, Math.PI / 4, 0]} scale={[9.4, 1.7, 7.8]} castShadow>
        <coneGeometry args={[1, 1, 4]} />
        <meshStandardMaterial map={roof} color="#38484b" roughness={0.58} metalness={0.16} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 5.1, 0]} rotation={[0, Math.PI / 4, 0]} scale={[7.2, 1.15, 5.8]} castShadow>
        <coneGeometry args={[1, 1, 4]} />
        <meshStandardMaterial map={roof} color="#2c3a3d" roughness={0.56} metalness={0.18} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 5.65, 0]}>
        <boxGeometry args={[5.2, 0.18, 0.18]} />
        <meshStandardMaterial color="#9b7a42" metalness={0.55} roughness={0.4} />
      </mesh>

      <mesh position={[0, 3.3, 3.82]}>
        <torusGeometry args={[1.25, 0.045, 6, 22, Math.PI]} />
        <meshStandardMaterial color="#b08d5d" roughness={0.7} />
      </mesh>

      <mesh position={[0, 2.1, 3.86]}>
        <boxGeometry args={[1.8, 0.7, 0.06]} />
        <meshStandardMaterial color="#d9c08e" emissive="#E9A34D" emissiveIntensity={0.4} />
      </mesh>

      <Glow position={[0, 2.3, 4.1]} color="#E9A34D" scale={[5, 4]} opacity={0.2} flicker />
    </group>
  );
}
