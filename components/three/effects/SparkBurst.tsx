"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cinematicState } from "@/lib/cinematic";
import { getGlowTexture } from "@/lib/textures";

const COUNT = 110;

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
}

export function SparkBurst({ position = [0, 1.8, -450] }: { position?: [number, number, number] }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const texture = useMemo(() => getGlowTexture(), []);
  const armed = useRef(true);
  const burstAge = useRef(10);
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: COUNT }, () => ({
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
      })),
    [],
  );
  const positions = useMemo(() => new Float32Array(COUNT * 3), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const local = cinematicState.local;
    const activeChapter = cinematicState.chapter === 4;

    if (activeChapter && local > 0.6 && armed.current) {
      armed.current = false;
      burstAge.current = 0;
      if (!cinematicState.reducedMotion) cinematicState.impact = 0.85;
      for (let i = 0; i < particles.length; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const up = Math.random();
        const speed = 1.4 + Math.random() * 4.2;
        const p = particles[i];
        p.x = position[0] + (Math.random() - 0.5) * 0.3;
        p.y = position[1] + (Math.random() - 0.5) * 0.35;
        p.z = position[2] + (Math.random() - 0.5) * 0.3;
        p.vx = Math.cos(angle) * speed * 0.8;
        p.vy = up * speed + 0.5;
        p.vz = Math.sin(angle) * speed * 0.8;
        p.life = 0.28 + Math.random() * 0.85;
      }
    }
    if ((!activeChapter || local < 0.52) && !armed.current) {
      armed.current = true;
    }

    burstAge.current += dt;
    const alive = burstAge.current < 2.2;
    if (material.current) {
      material.current.opacity = alive ? Math.max(0, 1 - burstAge.current / 1.8) : 0;
    }
    if (points.current) {
      points.current.visible = alive;
      if (alive) {
        const attribute = points.current.geometry.getAttribute("position") as THREE.BufferAttribute;
        const array = attribute.array as Float32Array;
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.life -= dt;
          if (p.life > 0) {
            p.vy -= 4.2 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
          }
          array[i * 3] = p.x;
          array[i * 3 + 1] = p.y;
          array[i * 3 + 2] = p.z;
        }
        attribute.needsUpdate = true;
      }
    }
  });

  return (
    <points ref={points} position={[0, 0, 0]} frustumCulled={false} renderOrder={5}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        map={texture}
        color="#ffb56b"
        size={0.18}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
