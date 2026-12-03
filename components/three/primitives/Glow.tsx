"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "@/lib/textures";

interface GlowProps {
  position?: [number, number, number];
  color?: string;
  scale?: number | [number, number];
  opacity?: number;
  additive?: boolean;
  flicker?: boolean;
  speed?: number;
}

export function Glow({
  position = [0, 0, 0],
  color = "#E9A34D",
  scale = 1,
  opacity = 0.7,
  additive = true,
  flicker = false,
  speed = 1,
}: GlowProps) {
  const material = useRef<THREE.SpriteMaterial>(null);
  const texture = useMemo(() => getGlowTexture(), []);
  const size: [number, number] = typeof scale === "number" ? [scale, scale] : scale;
  const base = opacity;

  useFrame((state) => {
    if (!flicker || !material.current) return;
    const t = state.clock.elapsedTime * speed;
    material.current.opacity = base * (0.78 + Math.sin(t * 7.3) * 0.08 + Math.sin(t * 17.1) * 0.05);
  });

  return (
    <sprite position={position} scale={[size[0], size[1], 1]} renderOrder={2}>
      <spriteMaterial
        ref={material}
        map={texture}
        color={color}
        transparent
        opacity={base}
        depthWrite={false}
        blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending}
        toneMapped={false}
      />
    </sprite>
  );
}
