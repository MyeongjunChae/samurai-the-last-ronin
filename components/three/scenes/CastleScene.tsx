"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { FogBank, Glow, Moon, Torch } from "@/components/three/primitives/EnvironmentProps";
import { createTrapezoidGeometry } from "@/lib/geometry";
import { getPaperTexture, getRoofTexture } from "@/lib/textures";
import { useQuality } from "@/components/three/QualityProvider";

export function CastleScene() {
  const quality = useQuality();
  return (
    <group>
      <ambientLight color="#554650" intensity={0.22} />
      <directionalLight position={[0, 20, -300]} color="#c95a62" intensity={1.4} />
      <pointLight position={[0, 8, -338]} color="#ff6b2a" intensity={14} distance={32} decay={2} />

      <mesh position={[0, -0.12, -350]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 90]} />
        <meshStandardMaterial color="#131214" roughness={0.62} metalness={0.18} />
      </mesh>
      <mesh position={[0, -0.04, -342]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[15, 62]} />
        <meshStandardMaterial color="#262428" roughness={0.36} metalness={0.24} />
      </mesh>

      <CastleKeep position={[0, 0, -370]} quality={quality} />

      <CastleWall position={[0, 0, -338]} />
      <Gate position={[0, 0, -338]} />

      <Torch position={[-6.2, 0, -334]} scale={1.35} />
      <Torch position={[6.2, 0, -334]} scale={1.35} />
      <Torch position={[-22, 5.8, -337]} scale={0.95} />
      <Torch position={[22, 5.8, -337]} scale={0.95} />

      <EnemySilhouette position={[-10, 6.4, -338.4]} scale={0.9} speed={0.22} />
      <EnemySilhouette position={[-16, 6.4, -338.2]} scale={0.8} speed={0.16} />
      <EnemySilhouette position={[11, 6.4, -338.4]} scale={0.85} speed={0.24} flip />
      <EnemySilhouette position={[18, 6.4, -338.2]} scale={0.78} speed={0.18} flip />
      <EnemySilhouette position={[28, 6.4, -338.1]} scale={0.72} speed={0.2} flip />

      <Moon position={[0, 31, -458]} color="#9d222c" scale={3.2} glow={2.5} />
      <Glow position={[0, 24, -412]} color="#73141b" scale={[68, 40]} opacity={0.14} />
      <Glow position={[0, 8, -345]} color="#e95420" scale={[24, 16]} opacity={0.1} />

      <FogBank position={[-20, 2, -330]} scale={[58, 12]} color="#91747b" opacity={0.1} speed={0.015} />
      <FogBank position={[18, 4, -360]} scale={[64, 14]} color="#91747b" opacity={0.11} speed={0.02} />
      <FogBank position={[0, 1.5, -310]} scale={[48, 9]} color="#7b6870" opacity={0.07} speed={0.03} />
    </group>
  );
}

function CastleKeep({
  position,
  quality,
}: {
  position: [number, number, number];
  quality: "high" | "low";
}) {
  const roof = useMemo(() => getRoofTexture(), []);
  const paper = useMemo(() => getPaperTexture(), []);
  const stoneGeometry = useMemo(() => createTrapezoidGeometry(35, 27, 7.2, 23), []);

  const tiers = [
    { y: 7.2, width: 19, depth: 14, height: 4.2, roofHeight: 2.3 },
    { y: 12, width: 15.5, depth: 11.5, height: 3.6, roofHeight: 2 },
    { y: 16.3, width: 12.3, depth: 9.2, height: 3.1, roofHeight: 1.8 },
    { y: 20.1, width: 9.2, depth: 7, height: 2.7, roofHeight: 1.6 },
  ];

  return (
    <group position={position}>
      <mesh geometry={stoneGeometry} castShadow receiveShadow>
        <meshStandardMaterial color="#313033" roughness={0.94} />
      </mesh>
      {Array.from({ length: 14 }).map((_, index) => (
        <mesh key={index} position={[-16 + (index % 7) * 5.3, 3.5 + Math.floor(index / 7) * 1.5, 11.54]}>
          <boxGeometry args={[0.08, 1.2, 0.04]} />
          <meshStandardMaterial color="#18181a" />
        </mesh>
      ))}

      {tiers.map((tier, index) => (
        <group key={tier.y} position={[0, tier.y, 0]}>
          <mesh position={[0, tier.height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[tier.width, tier.height, tier.depth]} />
            <meshStandardMaterial color="#241c19" roughness={0.82} />
          </mesh>
          {Array.from({ length: index === 0 ? 5 : 4 }).map((_, windowIndex) => (
            <mesh
              key={windowIndex}
              position={[-tier.width * 0.34 + windowIndex * (tier.width * 0.17), tier.height * 0.52, tier.depth / 2 + 0.02]}
            >
              <planeGeometry args={[0.7, 0.9]} />
              <meshStandardMaterial
                map={paper}
                color="#e07a3b"
                emissive="#ff6c25"
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
          ))}
          <mesh
            position={[0, tier.height + tier.roofHeight * 0.38, 0]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[tier.width * 0.9, tier.roofHeight, tier.depth * 0.95]}
            castShadow
          >
            <coneGeometry args={[1, 1, 4]} />
            <meshStandardMaterial
              map={roof}
              color="#30383a"
              roughness={0.55}
              metalness={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, tier.height + tier.roofHeight * 0.83, 0]}>
            <boxGeometry args={[tier.width * 0.6, 0.14, 0.16]} />
            <meshStandardMaterial color="#171d1f" metalness={0.35} roughness={0.48} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 24.5, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.28, 4.8, 7]} />
        <meshStandardMaterial color="#8b6b3d" metalness={0.55} roughness={0.45} />
      </mesh>
      <Glow position={[0, 27, 0]} color="#ff7a37" scale={4} opacity={0.32} flicker />
      {quality === "high" && <pointLight position={[0, 16, 12]} color="#ff7130" intensity={7} distance={30} decay={2} />}
    </group>
  );
}

function CastleWall({ position }: { position: [number, number, number] }) {
  const roof = useMemo(() => getRoofTexture(), []);
  return (
    <group position={position}>
      {[-16, 16].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[25, 5.6, 3.2]} />
            <meshStandardMaterial color="#2e2b2b" roughness={0.9} />
          </mesh>
          <mesh position={[0, 5.75, 0]} rotation={[0, Math.PI / 4, 0]} scale={[18.8, 1.2, 3.2]} castShadow>
            <coneGeometry args={[1, 1, 4]} />
            <meshStandardMaterial map={roof} color="#252d2f" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
          {Array.from({ length: 6 }).map((_, index) => (
            <mesh key={index} position={[-10 + index * 4, 3.4, 1.63]}>
              <boxGeometry args={[0.85, 1.4, 0.06]} />
              <meshStandardMaterial color="#121112" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Gate({ position }: { position: [number, number, number] }) {
  const roof = useMemo(() => getRoofTexture(), []);
  return (
    <group position={position}>
      {[-4.3, 4.3].map((x) => (
        <mesh key={x} position={[x, 3.4, 0]} castShadow>
          <boxGeometry args={[1.1, 6.8, 1.2]} />
          <meshStandardMaterial color="#241312" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 6.7, 0]} castShadow>
        <boxGeometry args={[11.5, 0.7, 1.6]} />
        <meshStandardMaterial color="#2d1715" roughness={0.68} />
      </mesh>
      <mesh position={[0, 7.8, 0]} rotation={[0, Math.PI / 4, 0]} scale={[8.5, 1.2, 2.7]} castShadow>
        <coneGeometry args={[1, 1, 4]} />
        <meshStandardMaterial map={roof} color="#293133" roughness={0.57} side={THREE.DoubleSide} />
      </mesh>
      {[-1.1, 0, 1.1].map((x) => (
        <mesh key={x} position={[x, 4.5, -1.9]}>
          <boxGeometry args={[0.08, 4.8, 0.62]} />
          <meshStandardMaterial color="#201715" roughness={0.8} />
        </mesh>
      ))}
      <Glow position={[0, 4.8, 1.3]} color="#E9A34D" scale={[8, 6]} opacity={0.13} />
    </group>
  );
}

function EnemySilhouette({
  position,
  scale = 1,
  speed = 0.2,
  flip = false,
}: {
  position: [number, number, number];
  scale?: number;
  speed?: number;
  flip?: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!root.current) return;
    const t = state.clock.elapsedTime;
    root.current.position.x = position[0] + Math.sin(t * speed + position[0]) * 1.4;
    root.current.rotation.z = Math.sin(t * speed * 1.4 + position[0]) * 0.02;
  });
  return (
    <group ref={root} position={position} scale={scale * (flip ? -1 : 1)}>
      <mesh position={[0, 0.7, 0]}>
        <capsuleGeometry args={[0.22, 0.75, 4, 7]} />
        <meshBasicMaterial color="#09090b" />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <sphereGeometry args={[0.17, 8, 8]} />
        <meshBasicMaterial color="#09090b" />
      </mesh>
      <mesh position={[0.04, 0.9, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.025, 0.035, 2.1, 5]} />
        <meshBasicMaterial color="#111114" />
      </mesh>
      <mesh position={[0.18, 1.8, 0]} rotation={[0, 0, 0.4]}>
        <coneGeometry args={[0.09, 0.35, 5]} />
        <meshBasicMaterial color="#111114" />
      </mesh>
    </group>
  );
}
