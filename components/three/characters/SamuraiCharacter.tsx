"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { createClothGeometry } from "@/lib/geometry";

export interface CharacterController {
  walk: number;
  draw: number;
  guard: number;
  clash: number;
  wind: number;
}

export function createCharacterController(overrides: Partial<CharacterController> = {}): CharacterController {
  return { walk: 0, draw: 0, guard: 0, clash: 0, wind: 1, ...overrides };
}

interface SamuraiCharacterProps {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
  variant?: "ronin" | "enemy";
  controller: CharacterController;
  castShadow?: boolean;
}

const palette = {
  ronin: {
    cloth: "#231d22",
    clothLight: "#352b31",
    armor: "#15181d",
    armorEdge: "#343b44",
    cord: "#8F1E26",
    metal: "#9c8358",
    skin: "#2a2220",
    eye: "#e6d7b7",
  },
  enemy: {
    cloth: "#1d1517",
    clothLight: "#2d1d21",
    armor: "#101215",
    armorEdge: "#3a292c",
    cord: "#B52632",
    metal: "#786146",
    skin: "#211819",
    eye: "#ff4a3d",
  },
};

export function SamuraiCharacter({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  variant = "ronin",
  controller,
  castShadow = true,
}: SamuraiCharacterProps) {
  const colors = palette[variant];
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const katana = useRef<THREE.Group>(null);
  const cloak = useRef<THREE.Mesh>(null);

  const cloakGeometry = useMemo(() => createClothGeometry(0.58, 1.18, 1.58, 8, 12), []);
  const cloakBase = useMemo(() => {
    const attribute = cloakGeometry.getAttribute("position");
    return new Float32Array(attribute.array as ArrayLike<number>);
  }, [cloakGeometry]);

  const armorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: colors.armor,
        roughness: 0.42,
        metalness: 0.38,
      }),
    [colors.armor],
  );
  const edgeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: colors.armorEdge,
        roughness: 0.5,
        metalness: 0.5,
      }),
    [colors.armorEdge],
  );
  const clothMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.cloth, roughness: 0.92, metalness: 0.02 }),
    [colors.cloth],
  );
  const cordMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.cord, roughness: 0.68, metalness: 0.08 }),
    [colors.cord],
  );
  const metalMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.metal, roughness: 0.32, metalness: 0.82 }),
    [colors.metal],
  );
  const bladeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d8e0e8",
        roughness: 0.14,
        metalness: 0.96,
        emissive: "#8fa7c0",
        emissiveIntensity: 0.06,
      }),
    [],
  );

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const c = controller;
    const safeDelta = Math.min(delta, 0.05);
    const walk = c.walk;
    const draw = c.draw;
    const guard = c.guard;
    const clash = c.clash;

    if (body.current) {
      const bob = Math.sin(time * 5.4) * 0.025 * walk + Math.sin(time * 1.35) * 0.006;
      body.current.position.y = bob;
      body.current.rotation.z = Math.sin(time * 2.7) * 0.008 * walk;
      body.current.rotation.x = -0.06 * walk - 0.04 * guard;
    }

    if (torso.current) {
      torso.current.rotation.y = Math.sin(time * 0.8) * 0.02 + Math.sin(time * 1.1) * 0.008;
      torso.current.rotation.x = 0.015 * Math.sin(time * 1.4);
    }

    if (head.current) {
      head.current.rotation.y = Math.sin(time * 0.52) * 0.07 + 0.05 * Math.sin(time * 0.21);
      head.current.rotation.x = -0.02 + Math.sin(time * 0.7) * 0.015;
    }

    if (leftLeg.current && rightLeg.current) {
      const stride = Math.sin(time * 5.3) * 0.48 * walk;
      leftLeg.current.rotation.x = stride;
      rightLeg.current.rotation.x = -stride;
      leftLeg.current.rotation.z = 0.02;
      rightLeg.current.rotation.z = -0.02;
    }

    if (leftArm.current) {
      leftArm.current.rotation.x = Math.sin(time * 5.3) * 0.32 * walk - 0.08;
      leftArm.current.rotation.z = 0.08 + Math.sin(time * 1.2) * 0.02;
    }

    if (rightArm.current) {
      const drawLift = THREE.MathUtils.lerp(-0.08, -2.02, draw);
      const guardLift = THREE.MathUtils.lerp(0, -0.45, guard);
      const clashSwing = Math.sin(clash * Math.PI) * 0.75;
      rightArm.current.rotation.x =
        drawLift + guardLift + Math.sin(time * 5.3 + Math.PI) * 0.22 * walk - clashSwing;
      rightArm.current.rotation.z = THREE.MathUtils.lerp(0.1, -0.3, draw) - guard * 0.12;
      rightArm.current.rotation.y = THREE.MathUtils.lerp(0, 0.16, draw) + clash * 0.18;
    }

    if (katana.current) {
      const targetX = THREE.MathUtils.lerp(2.15, 0.04, draw);
      katana.current.rotation.x = THREE.MathUtils.lerp(katana.current.rotation.x, targetX, 1 - Math.exp(-safeDelta * 8));
      katana.current.rotation.z = THREE.MathUtils.lerp(0.28, -0.12, draw);
      katana.current.position.z = THREE.MathUtils.lerp(0.02, 0.11, draw);
    }

    if (cloak.current) {
      const geometry = cloak.current.geometry;
      const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
      const array = attribute.array as Float32Array;
      const wind = c.wind * (0.6 + 0.4 * Math.sin(time * 0.25));
      for (let i = 0; i < array.length; i += 3) {
        const bx = cloakBase[i];
        const by = cloakBase[i + 1];
        const bz = cloakBase[i + 2];
        const depth = -by / 1.58;
        array[i] = bx + Math.sin(time * 1.65 + by * 3.2 + bx * 2.1) * 0.028 * wind * depth;
        array[i + 1] = by + Math.cos(time * 1.2 + bx * 2.4) * 0.01 * wind * depth;
        array[i + 2] =
          bz +
          Math.sin(time * 1.9 + by * 4.1 + bx * 3.4) * 0.055 * wind * (0.3 + depth) +
          Math.sin(time * 3.1 + bx * 5) * 0.015 * walk * depth;
      }
      attribute.needsUpdate = true;
      geometry.computeVertexNormals();
    }

    if (root.current && walk > 0.5) {
      root.current.position.x = position[0] + Math.sin(time * 0.2) * 0.01;
    }
  });

  return (
    <group ref={root} position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 0.025, 0.03]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <circleGeometry args={[0.72, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.32} depthWrite={false} />
      </mesh>

      <group ref={body}>
        <group ref={torso} position={[0, 1.0, 0]}>
          <mesh material={clothMaterial} castShadow={castShadow}>
            <capsuleGeometry args={[0.24, 0.3, 5, 10]} />
          </mesh>
          <group position={[0, 0.18, 0]}>
            <mesh material={armorMaterial} castShadow={castShadow}>
              <boxGeometry args={[0.6, 0.42, 0.33]} />
            </mesh>
            <mesh material={edgeMaterial} position={[0, 0.12, 0.18]} castShadow={castShadow}>
              <boxGeometry args={[0.5, 0.12, 0.05]} />
            </mesh>
            <mesh material={armorMaterial} position={[0, -0.04, 0.2]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[0.44, 0.1, 0.05]} />
            </mesh>
            <mesh material={armorMaterial} position={[0, -0.18, 0.2]} rotation={[0.16, 0, 0]}>
              <boxGeometry args={[0.5, 0.09, 0.05]} />
            </mesh>
          </group>

          <mesh material={cordMaterial} position={[0, -0.04, 0.02]}>
            <torusGeometry args={[0.265, 0.038, 6, 18]} />
          </mesh>
          <mesh material={cordMaterial} position={[0, -0.04, 0.17]}>
            <boxGeometry args={[0.17, 0.08, 0.04]} />
          </mesh>

          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.34, 0.25, 0]} rotation={[0, 0, side * 0.15]}>
              <mesh material={armorMaterial} castShadow={castShadow}>
                <boxGeometry args={[0.3, 0.09, 0.36]} />
              </mesh>
              <mesh material={armorMaterial} position={[side * 0.1, -0.1, 0]} rotation={[0, 0, side * 0.1]}>
                <boxGeometry args={[0.3, 0.08, 0.33]} />
              </mesh>
              <mesh material={armorMaterial} position={[side * 0.15, -0.2, 0]} rotation={[0, 0, side * 0.18]}>
                <boxGeometry args={[0.28, 0.07, 0.3]} />
              </mesh>
            </group>
          ))}

          <group ref={head} position={[0, 0.46, 0]}>
            <mesh material={clothMaterial}>
              <sphereGeometry args={[0.14, 12, 10]} />
            </mesh>
            <mesh position={[0, -0.02, 0.11]}>
              <boxGeometry args={[0.2, 0.11, 0.09]} />
              <meshStandardMaterial color={colors.skin} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.01, 0.158]}>
              <boxGeometry args={[0.14, 0.018, 0.012]} />
              <meshBasicMaterial color={colors.eye} toneMapped={false} />
            </mesh>
            <group position={[0, 0.09, 0]}>
              <mesh material={armorMaterial} scale={[1.1, 0.62, 1.08]}>
                <sphereGeometry args={[0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.8]} />
              </mesh>
              <mesh material={armorMaterial} position={[0, -0.075, 0.03]} rotation={[0.18, 0, 0]}>
                <cylinderGeometry args={[0.24, 0.3, 0.08, 12, 1, true]} />
              </mesh>
              <mesh material={edgeMaterial} position={[0, 0.1, 0.16]} rotation={[0.1, 0, 0]}>
                <torusGeometry args={[0.1, 0.018, 5, 18, Math.PI]} />
              </mesh>
              {variant === "enemy" && (
                <>
                  <mesh material={metalMaterial} position={[-0.16, 0.14, 0.05]} rotation={[0, 0, -0.45]}>
                    <coneGeometry args={[0.035, 0.37, 6]} />
                  </mesh>
                  <mesh material={metalMaterial} position={[0.16, 0.14, 0.05]} rotation={[0, 0, 0.45]}>
                    <coneGeometry args={[0.035, 0.37, 6]} />
                  </mesh>
                </>
              )}
            </group>
            <mesh material={armorMaterial} position={[0, -0.16, -0.08]} rotation={[0.3, 0, 0]}>
              <cylinderGeometry args={[0.19, 0.25, 0.12, 10, 1, true]} />
            </mesh>
          </group>

          <group ref={leftArm} position={[-0.38, 0.25, 0]}>
            <mesh material={clothMaterial} castShadow={castShadow}>
              <capsuleGeometry args={[0.085, 0.25, 4, 8]} />
            </mesh>
            <mesh material={armorMaterial} position={[0, -0.26, 0]}>
              <capsuleGeometry args={[0.09, 0.18, 4, 8]} />
            </mesh>
            <mesh material={clothMaterial} position={[0, -0.52, 0]}>
              <sphereGeometry args={[0.085, 8, 8]} />
            </mesh>
          </group>

          <group ref={rightArm} position={[0.38, 0.25, 0]}>
            <mesh material={clothMaterial} castShadow={castShadow}>
              <capsuleGeometry args={[0.085, 0.25, 4, 8]} />
            </mesh>
            <mesh material={armorMaterial} position={[0, -0.26, 0]}>
              <capsuleGeometry args={[0.09, 0.18, 4, 8]} />
            </mesh>
            <mesh material={clothMaterial} position={[0, -0.52, 0]}>
              <sphereGeometry args={[0.085, 8, 8]} />
            </mesh>
            <group ref={katana} position={[0, -0.52, 0.03]} rotation={[2.15, 0, 0.28]}>
              <mesh material={clothMaterial} position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.024, 0.026, 0.34, 7]} />
              </mesh>
              <mesh position={[0, 0.21, 0]}>
                <torusGeometry args={[0.075, 0.015, 5, 14]} />
                <primitive object={metalMaterial} attach="material" />
              </mesh>
              <mesh material={bladeMaterial} position={[0, 0.75, 0]}>
                <boxGeometry args={[0.035, 0.95, 0.011]} />
              </mesh>
              <mesh material={bladeMaterial} position={[0, 1.24, 0]} rotation={[0, 0, 0.04]}>
                <coneGeometry args={[0.025, 0.11, 4]} />
              </mesh>
              <mesh position={[0, 0.75, 0]}>
                <boxGeometry args={[0.005, 0.94, 0.013]} />
                <meshBasicMaterial color="#eef4ff" transparent opacity={0.35} toneMapped={false} />
              </mesh>
            </group>
          </group>

          <group position={[-0.25, -0.36, 0.02]} rotation={[0.1, 0, -0.22]}>
            <mesh material={armorMaterial}>
              <boxGeometry args={[0.055, 1.15, 0.055]} />
            </mesh>
            <mesh material={metalMaterial} position={[0, -0.61, 0]}>
              <boxGeometry args={[0.07, 0.08, 0.07]} />
            </mesh>
          </group>

          <group position={[0, -0.36, 0]}>
            {[-2, -1, 0, 1, 2].map((index) => (
              <mesh
                key={index}
                material={armorMaterial}
                position={[Math.sin(index * 0.48) * 0.24, -0.02, Math.cos(index * 0.48) * 0.22]}
                rotation={[0.08, index * 0.24, index * 0.035]}
              >
                <boxGeometry args={[0.21, 0.36, 0.055]} />
              </mesh>
            ))}
          </group>
        </group>

        <mesh
          ref={cloak}
          geometry={cloakGeometry}
          position={[0, 1.5, -0.18]}
          castShadow={castShadow}
          material={clothMaterial}
        />
        <mesh position={[0, 1.48, -0.19]} rotation={[0, 0, 0]} material={cordMaterial}>
          <boxGeometry args={[0.55, 0.04, 0.04]} />
        </mesh>

        {[-1, 1].map((side) => (
          <group key={side} ref={side === -1 ? leftLeg : rightLeg} position={[side * 0.16, 0.92, 0]}>
            <mesh material={clothMaterial} position={[0, -0.25, 0]} castShadow={castShadow}>
              <capsuleGeometry args={[0.105, 0.36, 4, 8]} />
            </mesh>
            <mesh material={armorMaterial} position={[0, -0.5, 0.02]} castShadow={castShadow}>
              <capsuleGeometry args={[0.11, 0.28, 4, 8]} />
            </mesh>
            <mesh material={armorMaterial} position={[0, -0.76, 0.07]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[0.18, 0.1, 0.34]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
