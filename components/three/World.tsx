"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cinematicState } from "@/lib/cinematic";
import { Atmosphere } from "@/components/three/Atmosphere";
import { VillageScene } from "@/components/three/scenes/VillageScene";
import { BambooForest } from "@/components/three/scenes/BambooForest";
import { ShrineScene } from "@/components/three/scenes/ShrineScene";
import { CastleScene } from "@/components/three/scenes/CastleScene";
import { FinalDuelScene } from "@/components/three/scenes/FinalDuelScene";
import { SunriseScene } from "@/components/three/scenes/SunriseScene";
import { RainParticles } from "@/components/three/effects/RainParticles";
import { SakuraParticles } from "@/components/three/effects/SakuraParticles";

export function World() {
  const village = useRef<THREE.Group>(null);
  const forest = useRef<THREE.Group>(null);
  const shrine = useRef<THREE.Group>(null);
  const castle = useRef<THREE.Group>(null);
  const duel = useRef<THREE.Group>(null);
  const sunrise = useRef<THREE.Group>(null);
  const groups = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    groups.current = [
      village.current,
      forest.current,
      shrine.current,
      castle.current,
      duel.current,
      sunrise.current,
    ];
    const active = cinematicState.chapter;
    for (let i = 0; i < groups.current.length; i += 1) {
      const group = groups.current[i];
      if (!group) continue;
      group.visible = i === active;
    }
  });

  return (
    <group>
      <Atmosphere />
      <group ref={village}>
        <VillageScene />
      </group>
      <group ref={forest} visible={false}>
        <BambooForest />
      </group>
      <group ref={shrine} visible={false}>
        <ShrineScene />
      </group>
      <group ref={castle} visible={false}>
        <CastleScene />
      </group>
      <group ref={duel} visible={false}>
        <FinalDuelScene />
      </group>
      <group ref={sunrise} visible={false}>
        <SunriseScene />
      </group>
      <RainParticles />
      <SakuraParticles />
    </group>
  );
}
