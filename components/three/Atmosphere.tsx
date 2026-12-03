"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { cinematicState } from "@/lib/cinematic";

const FOG_STATES = [
  { color: new THREE.Color("#090b11"), density: 0.013 },
  { color: new THREE.Color("#0a1511"), density: 0.019 },
  { color: new THREE.Color("#0c0a11"), density: 0.012 },
  { color: new THREE.Color("#100709"), density: 0.014 },
  { color: new THREE.Color("#08090f"), density: 0.009 },
  { color: new THREE.Color("#24170f"), density: 0.007 },
];

const SKY_STATES = [
  { top: new THREE.Color("#05070c"), bottom: new THREE.Color("#131521"), accent: new THREE.Color("#263348") },
  { top: new THREE.Color("#060d0a"), bottom: new THREE.Color("#152a1d"), accent: new THREE.Color("#77916a") },
  { top: new THREE.Color("#08060e"), bottom: new THREE.Color("#211628"), accent: new THREE.Color("#8a5c72") },
  { top: new THREE.Color("#080406"), bottom: new THREE.Color("#2a0b0d"), accent: new THREE.Color("#8F1E26") },
  { top: new THREE.Color("#05070d"), bottom: new THREE.Color("#121620"), accent: new THREE.Color("#6b7891") },
  { top: new THREE.Color("#171526"), bottom: new THREE.Color("#a45c33"), accent: new THREE.Color("#eab36d") },
];

const skyVertexShader = /* glsl */ `
  varying vec3 vPosition;
  varying vec3 vWorld;
  void main() {
    vPosition = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const skyFragmentShader = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform vec3 uAccent;
  uniform float uAccentStrength;
  varying vec3 vPosition;
  varying vec3 vWorld;

  void main() {
    float h = normalize(vPosition).y;
    float blend = smoothstep(-0.15, 0.72, h);
    vec3 color = mix(uBottom, uTop, blend);
    float horizon = exp(-abs(h - 0.02) * 7.5);
    color += uAccent * horizon * uAccentStrength;
    float vertical = pow(max(0.0, 1.0 - abs(h)), 2.0);
    color += uAccent * vertical * 0.08;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function Atmosphere() {
  const { scene } = useThree();
  const sky = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTop: { value: SKY_STATES[0].top.clone() },
      uBottom: { value: SKY_STATES[0].bottom.clone() },
      uAccent: { value: SKY_STATES[0].accent.clone() },
      uAccentStrength: { value: 0.2 },
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const index = Math.max(0, Math.min(FOG_STATES.length - 1, cinematicState.chapter));
    const fog = FOG_STATES[index];
    const skyState = SKY_STATES[index];

    if (scene.fog && "color" in scene.fog && "density" in scene.fog) {
      const expFog = scene.fog as THREE.FogExp2;
      expFog.color.lerp(fog.color, 1 - Math.exp(-dt * 1.5));
      expFog.density = THREE.MathUtils.lerp(expFog.density, fog.density, 1 - Math.exp(-dt * 1.2));
    }

    if (material.current) {
      material.current.uniforms.uTop.value.lerp(skyState.top, 1 - Math.exp(-dt * 1.1));
      material.current.uniforms.uBottom.value.lerp(skyState.bottom, 1 - Math.exp(-dt * 1.1));
      material.current.uniforms.uAccent.value.lerp(skyState.accent, 1 - Math.exp(-dt * 1.1));
      material.current.uniforms.uAccentStrength.value = THREE.MathUtils.lerp(
        material.current.uniforms.uAccentStrength.value,
        index === 5 ? 1.3 : index === 3 ? 0.55 : 0.22,
        1 - Math.exp(-dt * 1.2),
      );
    }

    if (sky.current) {
      sky.current.rotation.y += dt * 0.002;
    }
  });

  return (
    <group>
      <mesh ref={sky} position={[0, 0, -280]} scale={900} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[1, 32, 20]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={skyVertexShader}
          fragmentShader={skyFragmentShader}
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </mesh>
      <Stars />
    </group>
  );
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 37.17 + 11.3) * 43758.5453;
  return x - Math.floor(x);
}

function Stars() {
  const geometry = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const angle = seeded(i + 1) * Math.PI * 2;
      const radius = 180 + seeded(i + 41) * 340;
      const y = 20 + seeded(i + 81) * 260;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = -280 + Math.sin(angle) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);
  const material = useRef<THREE.PointsMaterial>(null);

  useFrame((_, delta) => {
    if (!material.current) return;
    const target = cinematicState.chapter === 5 ? 0.04 : cinematicState.chapter === 0 ? 0.48 : 0.22;
    material.current.opacity = THREE.MathUtils.lerp(
      material.current.opacity,
      target,
      1 - Math.exp(-Math.min(delta, 0.05) * 1.4),
    );
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={-9}>
      <pointsMaterial
        ref={material}
        color="#c9d7e8"
        size={1.4}
        sizeAttenuation
        transparent
        opacity={0.4}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </points>
  );
}
