"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Glow } from "./Glow";
import { getPaperTexture, getRoofTexture, getWoodTexture } from "@/lib/textures";

interface JapaneseHouseProps {
  position: [number, number, number];
  rotation?: number;
  width?: number;
  depth?: number;
  height?: number;
  lantern?: boolean;
  warmWindow?: boolean;
}

export function JapaneseHouse({
  position,
  rotation = 0,
  width = 4,
  depth = 3.2,
  height = 2.5,
  lantern = true,
  warmWindow = true,
}: JapaneseHouseProps) {
  const wood = useMemo(() => getWoodTexture(), []);
  const roof = useMemo(() => getRoofTexture(), []);
  const paper = useMemo(() => getPaperTexture(), []);
  const windowMaterial = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!windowMaterial.current) return;
    const t = state.clock.elapsedTime;
    windowMaterial.current.emissiveIntensity = 1.2 + Math.sin(t * 1.7 + position[0]) * 0.12;
  });

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[width + 0.7, 0.24, depth + 0.7]} />
        <meshStandardMaterial color="#242322" roughness={0.92} />
      </mesh>
      <mesh position={[0, height * 0.5 + 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial map={wood} color="#a08d7c" roughness={0.82} metalness={0.02} />
      </mesh>

      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (width / 2 + 0.06), height * 0.5 + 0.2, 0]}>
          <boxGeometry args={[0.14, height, depth]} />
          <meshStandardMaterial color="#2b211b" roughness={0.8} />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <mesh key={`beam-${side}`} position={[0, height + 0.08, side * (depth / 2 + 0.03)]}>
          <boxGeometry args={[width + 0.25, 0.18, 0.18]} />
          <meshStandardMaterial color="#211813" roughness={0.72} />
        </mesh>
      ))}

      <mesh position={[0, height + 0.42, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.2, 0.46, 1.05]} castShadow>
        <coneGeometry args={[Math.max(width, depth) * 0.74, 1.6, 4]} />
        <meshStandardMaterial map={roof} color="#596166" roughness={0.68} metalness={0.14} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, height + 0.75, 0]}>
        <boxGeometry args={[Math.max(width, depth) * 0.52, 0.16, 0.16]} />
        <meshStandardMaterial color="#1b2225" roughness={0.55} metalness={0.25} />
      </mesh>

      <mesh position={[0, 1.15, depth / 2 + 0.02]}>
        <planeGeometry args={[width * 0.72, 1.2]} />
        <meshStandardMaterial
          ref={windowMaterial}
          map={paper}
          color="#d8b67e"
          emissive="#E9A34D"
          emissiveIntensity={warmWindow ? 1.1 : 0.05}
          roughness={0.8}
          toneMapped={false}
        />
      </mesh>

      {Array.from({ length: 5 }).map((_, index) => (
        <mesh key={index} position={[-width * 0.33 + index * width * 0.165, 1.15, depth / 2 + 0.04]}>
          <boxGeometry args={[0.045, 1.25, 0.04]} />
          <meshStandardMaterial color="#241912" roughness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 1.15, depth / 2 + 0.05]}>
        <boxGeometry args={[width * 0.75, 0.06, 0.04]} />
        <meshStandardMaterial color="#241912" />
      </mesh>

      {lantern && (
        <group position={[width * 0.55, height * 0.82, depth * 0.48]}>
          <mesh position={[0, -0.55, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.6, 4]} />
            <meshStandardMaterial color="#221b16" />
          </mesh>
          <mesh position={[0, -0.95, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.36, 10]} />
            <meshStandardMaterial
              map={paper}
              color="#E9A34D"
              emissive="#E9A34D"
              emissiveIntensity={2}
              transparent
              opacity={0.86}
              toneMapped={false}
            />
          </mesh>
          <pointLight color="#E9A34D" intensity={3.5} distance={9} decay={2} position={[0, -0.95, 0]} />
          <Glow position={[0, -0.95, 0]} color="#E9A34D" scale={1.7} opacity={0.38} flicker speed={1.1} />
        </group>
      )}

      <mesh position={[0, 0.26, depth / 2 + 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width * 0.55, 1.2]} />
        <meshStandardMaterial color="#333332" roughness={0.6} />
      </mesh>
    </group>
  );
}
