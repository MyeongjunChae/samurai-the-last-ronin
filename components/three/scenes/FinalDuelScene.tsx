"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import { cinematicState, duelChoreography } from "@/lib/cinematic";
import { SamuraiCharacter, createCharacterController } from "@/components/three/characters/SamuraiCharacter";
import { FogBank, Glow, LightShaft, Moon, Torch } from "@/components/three/primitives/EnvironmentProps";
import { SparkBurst } from "@/components/three/effects/SparkBurst";
import { getRoofTexture } from "@/lib/textures";
import { useQuality } from "@/components/three/QualityProvider";

export function FinalDuelScene() {
  const quality = useQuality();
  const leftController = useMemo(() => createCharacterController({ wind: 1.4 }), []);
  const rightController = useMemo(() => createCharacterController({ wind: 1.2 }), []);
  const leftRig = useRef<THREE.Group>(null);
  const rightRig = useRef<THREE.Group>(null);
  const clashLight = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    const local = cinematicState.local;
    const choreography = duelChoreography(local);
    leftController.draw = choreography.draw;
    rightController.draw = choreography.draw;
    leftController.guard = choreography.guard;
    rightController.guard = choreography.guard;
    leftController.clash = choreography.clash;
    rightController.clash = choreography.clash;
    leftController.wind = 1.4 + Math.sin(state.clock.elapsedTime * 0.6) * 0.15;
    rightController.wind = 1.2 + Math.cos(state.clock.elapsedTime * 0.55) * 0.14;

    if (leftRig.current) leftRig.current.position.x = -2.65 + choreography.approach * 0.45;
    if (rightRig.current) rightRig.current.position.x = 2.65 - choreography.approach * 0.45;
    if (clashLight.current) {
      const pulse = Math.max(0, Math.sin(local * Math.PI * 8));
      clashLight.current.intensity = THREE.MathUtils.lerp(
        clashLight.current.intensity,
        choreography.clash > 0.2 ? 5 + pulse * 9 : 0,
        1 - Math.exp(-Math.min(delta, 0.05) * 8),
      );
    }
  });

  return (
    <group>
      <ambientLight color="#697286" intensity={0.26} />
      <directionalLight
        position={[-12, 18, -470]}
        color="#c9d7e8"
        intensity={2.1}
        castShadow={quality === "high"}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />
      <pointLight position={[0, 3.5, -452]} color="#8ea6c1" intensity={4} distance={24} decay={2} />

      <mesh position={[0, -0.02, -450]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[34, 34]} />
        {quality === "high" ? (
          <MeshReflectorMaterial
            blur={[250, 80]}
            resolution={512}
            mixBlur={1.1}
            mixStrength={16}
            roughness={0.82}
            depthScale={1.2}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#15161a"
            metalness={0.55}
            mirror={0.45}
          />
        ) : (
          <meshStandardMaterial color="#17171b" roughness={0.18} metalness={0.7} />
        )}
      </mesh>

      <DuelTemple position={[0, 0, -466]} />

      {[-9, 9].map((x) => (
        <Torch key={x} position={[x, 0, -458]} scale={1.2} />
      ))}
      <Torch position={[-12, 0, -444]} />
      <Torch position={[12, 0, -444]} />

      <group ref={leftRig} position={[-2.65, 0, -450]}>
        <SamuraiCharacter rotation={Math.PI / 2} controller={leftController} scale={1.2} />
      </group>
      <group ref={rightRig} position={[2.65, 0, -450]}>
        <SamuraiCharacter rotation={-Math.PI / 2} variant="enemy" controller={rightController} scale={1.22} />
      </group>

      <SparkBurst position={[0, 1.8, -450]} />
      <pointLight ref={clashLight} position={[0, 1.8, -449.6]} color="#ffb057" intensity={0} distance={14} decay={2} />
      <Glow position={[0, 1.8, -449.8]} color="#ffc07a" scale={[5, 3]} opacity={0.12} />

      <Moon position={[-15, 20, -486]} color="#d5e2f2" scale={1.25} glow={1.7} />
      <LightShaft position={[-9, 12, -460]} rotation={[0.2, 0, 0.45]} scale={[4, 24, 4]} color="#c9d7e8" opacity={0.1} />
      <LightShaft position={[9, 11, -456]} rotation={[0.1, 0, -0.4]} scale={[3, 20, 3]} color="#c9d7e8" opacity={0.07} />

      <FogBank position={[-14, 1.5, -452]} scale={[38, 7]} color="#a9b2c4" opacity={0.09} speed={0.025} />
      <FogBank position={[15, 2, -468]} scale={[42, 8]} color="#a9b2c4" opacity={0.08} speed={0.018} />
      <FogBank position={[0, 4, -482]} scale={[60, 12]} color="#b8becb" opacity={0.1} speed={0.012} />
    </group>
  );
}

function DuelTemple({ position }: { position: [number, number, number] }) {
  const roof = useMemo(() => getRoofTexture(), []);
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} receiveShadow>
        <boxGeometry args={[24, 0.6, 14]} />
        <meshStandardMaterial color="#272729" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.2, -2]} castShadow receiveShadow>
        <boxGeometry args={[18, 3.8, 8]} />
        <meshStandardMaterial color="#201b1c" roughness={0.78} />
      </mesh>
      {[-7.6, -4.5, -1.5, 1.5, 4.5, 7.6].map((x) => (
        <mesh key={x} position={[x, 2.6, 2.2]} castShadow>
          <cylinderGeometry args={[0.22, 0.27, 4.6, 10]} />
          <meshStandardMaterial color="#6d2428" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 5.2, -2]} rotation={[0, Math.PI / 4, 0]} scale={[15.5, 2.4, 8]} castShadow>
        <coneGeometry args={[1, 1, 4]} />
        <meshStandardMaterial map={roof} color="#2d383b" roughness={0.58} metalness={0.15} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 6.15, -2]} rotation={[0, Math.PI / 4, 0]} scale={[12, 1.5, 6]} castShadow>
        <coneGeometry args={[1, 1, 4]} />
        <meshStandardMaterial map={roof} color="#253033" roughness={0.58} side={THREE.DoubleSide} />
      </mesh>
      <Glow position={[0, 3.2, 2.5]} color="#d9a34d" scale={[9, 6]} opacity={0.13} />
      <mesh position={[0, 2.4, 2.18]}>
        <planeGeometry args={[8, 2.8]} />
        <meshStandardMaterial color="#423024" emissive="#E9A34D" emissiveIntensity={0.25} roughness={0.8} />
      </mesh>
    </group>
  );
}
