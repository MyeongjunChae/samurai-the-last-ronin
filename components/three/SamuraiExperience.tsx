"use client";

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { CameraController } from "@/components/three/CameraController";
import { World } from "@/components/three/World";
import { QualityProvider, type Quality } from "@/components/three/QualityProvider";
import { cinematicState } from "@/lib/cinematic";

let cachedQuality: Quality | null = null;

function detectSoftwareRenderer(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return true;
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? "")
      : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|software|microsoft basic render/i.test(renderer);
  } catch {
    return true;
  }
}

function getQuality(): Quality {
  if (cachedQuality) return cachedQuality;
  if (typeof window === "undefined") return "high";
  const forced = new URLSearchParams(window.location.search).get("quality");
  if (forced === "low" || forced === "high") {
    cachedQuality = forced;
    return cachedQuality;
  }
  const mobile = window.matchMedia("(max-width: 820px)").matches;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  cachedQuality =
    mobile || cores <= 4 || memory <= 4 || detectSoftwareRenderer() ? "low" : "high";
  return cachedQuality;
}

export default function SamuraiExperience({
  onReady,
  onContextLost,
}: {
  onReady?: () => void;
  onContextLost?: () => void;
}) {
  const [quality] = useState<Quality>(() => getQuality());
  const [dpr, setDpr] = useState(() =>
    getQuality() === "high" ? Math.min(window.devicePixelRatio, 1.75) : 1,
  );
  const [degraded, setDegraded] = useState(false);
  const [frameloop, setFrameloop] = useState<"always" | "never">("always");
  const [postEnabled, setPostEnabled] = useState(
    () =>
      getQuality() === "high" &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches,
  );

  useEffect(() => {
    cinematicState.lowPower = quality === "low";
  }, [quality]);

  useEffect(() => {
    const onVisibility = () => setFrameloop(document.hidden ? "never" : "always");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const roundedDpr = useMemo(() => Math.max(0.75, Math.min(2, dpr)), [dpr]);

  return (
    <QualityProvider value={quality}>
      <Canvas
        className="webgl-canvas"
        dpr={roundedDpr}
        frameloop={frameloop}
        shadows={quality === "high"}
        camera={{ position: [0, 3.4, 38], fov: 42, near: 0.1, far: 1100 }}
        gl={{
          antialias: quality === "high",
          alpha: false,
          precision: quality === "low" ? "mediump" : "highp",
          powerPreference: quality === "high" ? "high-performance" : "low-power",
          stencil: false,
          depth: true,
        }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.shadowMap.type = THREE.PCFShadowMap;
          scene.background = new THREE.Color("#08090c");
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              onContextLost?.();
            },
            { once: true },
          );
          onReady?.();
        }}
      >
        <fogExp2 attach="fog" args={["#090b11", 0.013]} />
        <PerformanceMonitor
          onDecline={() => {
            setDpr((current) => Math.max(0.75, current * 0.8));
            setDegraded(true);
            setPostEnabled(false);
          }}
        />
        <AdaptiveDpr pixelated />
        <CameraController />
        <World />
        {postEnabled && !degraded && (
          <EffectComposer multisampling={0} enableNormalPass={false}>
            <Bloom intensity={0.62} luminanceThreshold={0.6} luminanceSmoothing={0.3} mipmapBlur />
            <Vignette eskil={false} offset={0.22} darkness={0.78} />
          </EffectComposer>
        )}
      </Canvas>
    </QualityProvider>
  );
}
