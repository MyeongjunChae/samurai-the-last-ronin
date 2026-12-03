"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Glow } from "./Glow";

export { Glow };
import { createLightShaftMaterial } from "@/lib/geometry";
import { getGlowTexture, getPaperTexture, getRoofTexture } from "@/lib/textures";

export function ToriiGate({ position, rotation = 0, scale = 1 }: { position: [number, number, number]; rotation?: number; scale?: number }) {
  const red = "#8F1E26";
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {[-2.35, 2.35].map((x) => (
        <mesh key={x} position={[x, 2.7, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.34, 5.4, 10]} />
          <meshStandardMaterial color={red} roughness={0.66} metalness={0.03} />
        </mesh>
      ))}
      <mesh position={[0, 4.55, 0]} castShadow>
        <boxGeometry args={[6.2, 0.26, 0.34]} />
        <meshStandardMaterial color={red} roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.65, 0]}>
        <boxGeometry args={[4.75, 0.2, 0.24]} />
        <meshStandardMaterial color={red} roughness={0.68} />
      </mesh>
      <mesh position={[0, 5.05, 0]} castShadow>
        <boxGeometry args={[7.4, 0.32, 0.55]} />
        <meshStandardMaterial color="#5d151b" roughness={0.62} />
      </mesh>
      <mesh position={[0, 5.35, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[5.8, 0.2, 0.4]} />
        <meshStandardMaterial color="#3b0d11" roughness={0.7} />
      </mesh>
      <mesh position={[0, 4.1, 0]}>
        <boxGeometry args={[0.32, 0.72, 0.22]} />
        <meshStandardMaterial color="#3d1014" roughness={0.7} />
      </mesh>
    </group>
  );
}

export function Pagoda({
  position,
  rotation = 0,
  scale = 1,
  tiers = 5,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
  tiers?: number;
}) {
  const roof = useMemo(() => getRoofTexture(), []);
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 1.6, 5.2]} />
        <meshStandardMaterial color="#252525" roughness={0.92} />
      </mesh>
      {Array.from({ length: tiers }).map((_, index) => {
        const y = 1.8 + index * 1.85;
        const w = 3.8 - index * 0.42;
        return (
          <group key={index} position={[0, y, 0]}>
            <mesh castShadow>
              <boxGeometry args={[w, 1.35, w]} />
              <meshStandardMaterial color="#2b2119" roughness={0.8} map={roof} />
            </mesh>
            <mesh position={[0, 0.82, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w * 1.55, 1.05, w * 1.55]} castShadow>
              <coneGeometry args={[1, 1, 4]} />
              <meshStandardMaterial color="#333b3c" roughness={0.64} metalness={0.12} map={roof} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <boxGeometry args={[w * 0.72, 0.22, w * 0.72]} />
              <meshStandardMaterial color="#160f0b" roughness={0.8} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 1.8 + tiers * 1.85 + 0.4, 0]}>
        <cylinderGeometry args={[0.06, 0.12, 2.6, 6]} />
        <meshStandardMaterial color="#b18a4b" metalness={0.65} roughness={0.35} />
      </mesh>
      <Glow position={[0, 1.8 + tiers * 1.85 + 1.8, 0]} color="#E9A34D" scale={1.1} opacity={0.3} />
    </group>
  );
}

export function StoneLantern({
  position,
  rotation = 0,
  scale = 1,
  lit = true,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
  lit?: boolean;
}) {
  const paper = useMemo(() => getPaperTexture(), []);
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.65, 0.24, 6]} />
        <meshStandardMaterial color="#4a4a47" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.24, 1.2, 6]} />
        <meshStandardMaterial color="#555550" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[0.8, 0.65, 0.8]} />
        <meshStandardMaterial color="#5a5a55" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.5, 0.405]}>
        <planeGeometry args={[0.46, 0.36]} />
        <meshStandardMaterial
          map={paper}
          color="#E9A34D"
          emissive="#E9A34D"
          emissiveIntensity={lit ? 2.2 : 0}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 1.95, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.78, 0.5, 4]} />
        <meshStandardMaterial color="#484844" roughness={0.92} />
      </mesh>
      {lit && (
        <>
          <pointLight position={[0, 1.5, 0.15]} color="#E9A34D" intensity={4.2} distance={11} decay={2} />
          <Glow position={[0, 1.5, 0.45]} color="#E9A34D" scale={2.4} opacity={0.32} flicker />
        </>
      )}
    </group>
  );
}

export function SakuraTree({
  position,
  scale = 1,
  rotation = 0,
  color = "#E8A0B2",
  lowPower = false,
}: {
  position: [number, number, number];
  scale?: number;
  rotation?: number;
  color?: string;
  lowPower?: boolean;
}) {
  const canopy = useMemo(
    () =>
      Array.from({ length: lowPower ? 5 : 9 }).map((_, index) => {
        const angle = index * 2.399;
        const radius = 0.65 + (index % 3) * 0.5;
        return {
          position: [Math.cos(angle) * radius, 2.3 + (index % 4) * 0.35, Math.sin(angle) * radius] as [
            number,
            number,
            number,
          ],
          scale: 0.75 + (index % 3) * 0.24,
        };
      }),
    [lowPower],
  );
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.34, 3.1, 7]} />
        <meshStandardMaterial color="#2d1b18" roughness={0.95} />
      </mesh>
      <mesh position={[0.45, 2.65, 0]} rotation={[0, 0, -0.65]} castShadow>
        <cylinderGeometry args={[0.08, 0.15, 1.8, 6]} />
        <meshStandardMaterial color="#2d1b18" roughness={0.95} />
      </mesh>
      {canopy.map((blob, index) => (
        <mesh key={index} position={blob.position} scale={blob.scale} castShadow={!lowPower}>
          <dodecahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial color={color} roughness={0.85} emissive={color} emissiveIntensity={0.06} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 2.1, 0]} scale={[1.5, 0.8, 1.5]}>
        <sphereGeometry args={[1.15, 8, 6]} />
        <meshStandardMaterial color={color} roughness={0.88} transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function MapleTree({
  position,
  scale = 1,
  rotation = 0,
  lowPower = false,
}: {
  position: [number, number, number];
  scale?: number;
  rotation?: number;
  lowPower?: boolean;
}) {
  return <SakuraTree position={position} scale={scale} rotation={rotation} color="#7f1d25" lowPower={lowPower} />;
}

export function Moon({
  position,
  color = "#C9D7E8",
  scale = 1,
  glow = 1,
}: {
  position: [number, number, number];
  color?: string;
  scale?: number;
  glow?: number;
}) {
  return (
    <group position={position}>
      <mesh scale={scale}>
        <sphereGeometry args={[4, 32, 24]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <Glow position={[0, 0, 0]} color={color} scale={26 * scale * glow} opacity={0.22} />
      <Glow position={[0, 0, 0]} color={color} scale={13 * scale} opacity={0.3} />
    </group>
  );
}

export function Torch({
  position,
  rotation = 0,
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  const light = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (!light.current) return;
    const t = state.clock.elapsedTime + position[0] * 2 + position[2];
    light.current.intensity = 8 + Math.sin(t * 9.2) * 1.6 + Math.sin(t * 23.7) * 0.9;
  });
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 2.6, 6]} />
        <meshStandardMaterial color="#241b15" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.65, 0]}>
        <coneGeometry args={[0.2, 0.55, 7]} />
        <meshStandardMaterial color="#ff8a27" emissive="#ff5b16" emissiveIntensity={4.2} toneMapped={false} />
      </mesh>
      <Glow position={[0, 2.7, 0]} color="#E95820" scale={2.8} opacity={0.6} flicker speed={1.7} />
      <pointLight ref={light} position={[0, 2.7, 0]} color="#ff6a26" intensity={8} distance={16} decay={2} />
    </group>
  );
}

export function LightShaft({
  position,
  rotation = [0, 0, 0],
  color = "#C9D7E8",
  scale = [3, 12, 3],
  opacity = 0.12,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  scale?: [number, number, number];
  opacity?: number;
}) {
  const material = useMemo(() => createLightShaftMaterial(color, opacity), [color, opacity]);
  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <coneGeometry args={[1, 1, 16, 1, true]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

export function FogBank({
  position,
  scale = [30, 6],
  color = "#9aa6b3",
  opacity = 0.08,
  speed = 0.02,
}: {
  position: [number, number, number];
  scale?: [number, number];
  color?: string;
  opacity?: number;
  speed?: number;
}) {
  const sprite = useRef<THREE.Sprite>(null);
  const texture = useMemo(() => getGlowTexture(), []);
  useFrame((state) => {
    if (!sprite.current) return;
    sprite.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * speed + position[2]) * 3;
  });
  return (
    <sprite ref={sprite} position={position} scale={[scale[0], scale[1], 1]} renderOrder={1}>
      <spriteMaterial map={texture} color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </sprite>
  );
}
