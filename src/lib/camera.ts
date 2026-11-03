"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { blendAt, type StoryProgress } from "./story";

export type Shot = {
  /** Orbit around the subject in degrees: 0 is the player's side (+z), 180 faces the light bar. */
  orbit: number;
  height: number;
  distance: number;
  /** Where the camera looks, relative to the subject: [x, y, z]. */
  look?: [number, number, number];
};

/**
 * Glides the camera between each chapter's shot as the reader scrolls. `centre` is the subject's position;
 * narrow (portrait) screens pull the camera back so the subject still fits.
 */
export function useOrbitCamera(progress: StoryProgress, shots: Shot[], centre: [number, number, number], still: React.RefObject<boolean>, speed = 2.8) {
  const look = useRef(new THREE.Vector3(...centre));
  useFrame((state, dt) => {
    const n = shots.length;
    const at = progress.at;
    const orbit = THREE.MathUtils.degToRad(blendAt(at, n, (i) => shots[i].orbit));
    const narrow = state.size.width < state.size.height;
    const distance = blendAt(at, n, (i) => shots[i].distance) * (narrow ? 1.45 : 1);
    const goal = new THREE.Vector3(centre[0] + Math.sin(orbit) * distance, centre[1] + blendAt(at, n, (i) => shots[i].height), centre[2] + Math.cos(orbit) * distance);
    const target = new THREE.Vector3(
      centre[0] + blendAt(at, n, (i) => shots[i].look?.[0] ?? 0),
      centre[1] + blendAt(at, n, (i) => shots[i].look?.[1] ?? 0),
      centre[2] + blendAt(at, n, (i) => shots[i].look?.[2] ?? 0),
    );
    const k = still.current ? 1 : 1 - Math.exp(-dt * speed);
    state.camera.position.lerp(goal, k);
    look.current.lerp(target, k);
    state.camera.lookAt(look.current);
  });
}
