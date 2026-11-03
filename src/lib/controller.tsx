"use client";

import { Center, useGLTF } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export const MODEL = "/models/ds4.glb";
/** The model is in metres (0.163 m long); 10× makes it 1.63 scene units. */
export const SCALE = 10;
/** How far a face button travels when pressed, in model metres. */
export const PRESS_DEPTH = 0.0016;

export type FaceButton = "Triangle" | "Circle" | "Cross" | "Square";
export type MaterialRole = "lightbar" | "symbol" | "shell" | "body";

export type ControllerRig = {
  /** The light bar's material: set its emissive colour to light it. */
  bar: THREE.Material & { emissive?: THREE.Color };
  buttons: Partial<Record<FaceButton, { mesh: THREE.Object3D; rest: number }>>;
  meshes: THREE.Mesh[];
};

/**
 * Loads the DualShock 4, gives every part a material from `materialFor`, and hands back the parts a
 * story animates. The controller lies flat with its grips toward +z (the reader) and the light bar toward -z.
 */
export function useController(materialFor: (role: MaterialRole, source: THREE.MeshStandardMaterial) => THREE.Material) {
  const { scene } = useGLTF(MODEL);
  const model = useMemo(() => scene.clone(true), [scene]);
  const rig = useRef<ControllerRig | null>(null);

  useLayoutEffect(() => {
    const meshes: THREE.Mesh[] = [];
    let bar: ControllerRig["bar"] | null = null;
    model.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const source = mesh.material as THREE.MeshStandardMaterial;
      const role: MaterialRole =
        source.name === "MAT_LightBar" ? "lightbar" : source.emissive && source.emissive.getHex() !== 0 ? "symbol" : source.name === "MAT_GlossShell" ? "shell" : "body";
      const material = materialFor(role, source);
      mesh.material = material;
      if (role === "lightbar") bar = material;
      meshes.push(mesh);
    });
    const buttons: ControllerRig["buttons"] = {};
    for (const name of ["Triangle", "Circle", "Cross", "Square"] as FaceButton[]) {
      const node = model.getObjectByName(`Button_${name}`);
      if (node) buttons[name] = { mesh: node, rest: node.position.y };
    }
    if (bar) rig.current = { bar, buttons, meshes };
    // materialFor is a setup function; the materials are built once per model
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model]);

  const node = (
    <group rotation={[0, -Math.PI / 2, 0]} scale={SCALE}>
      <Center>
        <primitive object={model} />
      </Center>
    </group>
  );
  return { node, rig };
}

/** Light the light bar: `intensity` 0 is off; `colour` changes its hue when given. */
export function lightBar(rig: ControllerRig | null, intensity: number, colour?: THREE.ColorRepresentation) {
  const bar = rig?.bar as THREE.MeshStandardMaterial | undefined;
  if (!bar || !bar.emissive) return;
  if (colour !== undefined) bar.emissive.set(colour);
  bar.emissiveIntensity = intensity;
}

/** Turn shadows on for every part of the controller. */
export function castShadows(rig: ControllerRig | null) {
  rig?.meshes.forEach((mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
}

/** Ease each face button toward pressed or released. */
export function driveButtons(rig: ControllerRig | null, pressed: FaceButton | null, dt: number) {
  if (!rig) return;
  for (const [name, button] of Object.entries(rig.buttons)) {
    if (!button) continue;
    const goal = button.rest - (name === pressed ? PRESS_DEPTH : 0);
    button.mesh.position.y += (goal - button.mesh.position.y) * (1 - Math.exp(-dt * 40));
  }
}

useGLTF.preload(MODEL);
