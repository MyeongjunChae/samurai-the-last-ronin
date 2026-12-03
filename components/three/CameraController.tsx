"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { cameraAt, cinematicState } from "@/lib/cinematic";

export function CameraController() {
  const { camera } = useThree();
  const positionTarget = useRef(new THREE.Vector3(0, 3.4, 38));
  const lookTarget = useRef(new THREE.Vector3(0, 2.4, 3));
  const smoothedLook = useRef(new THREE.Vector3(0, 2.4, 3));
  const initialized = useRef(false);

  useFrame((state, delta) => {
    const cameraRig = camera as THREE.PerspectiveCamera;
    const dt = Math.min(delta, 0.05);
    const frame = cameraAt(cinematicState.chapter, cinematicState.local);
    const reduced = cinematicState.reducedMotion;
    const pointerScale = reduced ? 0 : 1;

    const px = cinematicState.pointerX * pointerScale;
    const py = cinematicState.pointerY * pointerScale;
    const time = state.clock.elapsedTime;

    positionTarget.current.set(
      frame.pos[0] + px * 0.55 + Math.sin(time * 0.11) * 0.04,
      frame.pos[1] + py * 0.24 + Math.cos(time * 0.14) * 0.025,
      frame.pos[2],
    );
    lookTarget.current.set(
      frame.target[0] + px * 0.8,
      frame.target[1] + py * 0.34,
      frame.target[2],
    );

    if (!initialized.current) {
      cameraRig.position.copy(positionTarget.current);
      smoothedLook.current.copy(lookTarget.current);
      cameraRig.fov = frame.fov;
      cameraRig.updateProjectionMatrix();
      initialized.current = true;
    }

    const ease = 1 - Math.exp(-dt * 4.2);
    cameraRig.position.lerp(positionTarget.current, ease);
    smoothedLook.current.lerp(lookTarget.current, 1 - Math.exp(-dt * 5.4));

    if (cinematicState.impact > 0.001 && !reduced) {
      const impulse = cinematicState.impact;
      cameraRig.position.x += Math.sin(time * 67) * impulse * 0.045;
      cameraRig.position.y += Math.cos(time * 51) * impulse * 0.03;
      cinematicState.impact *= Math.exp(-dt * 4.4);
    } else {
      cinematicState.impact = 0;
    }

    cameraRig.lookAt(smoothedLook.current);
    cameraRig.rotation.z += px * 0.006;
    cameraRig.fov = THREE.MathUtils.lerp(cameraRig.fov, frame.fov, 1 - Math.exp(-dt * 3));
    cameraRig.updateProjectionMatrix();
  });

  return null;
}
