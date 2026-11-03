"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { useOrbitCamera } from "@/lib/camera";
import { lightBar, useController } from "@/lib/controller";
import { ps1Snap } from "@/lib/ps1";
import { blendAt, useStillRef } from "@/lib/story";
import { HURT, SCENES, horror } from "@/horror/chapters";

const N = SCENES.length;
const REST = 0.34 * 0.7; // the controller (scaled 0.7) lies on the floor
const PIXELS_ACROSS = 480;
const HALL_W = 2.4;
const HALL_H = 2.6;
const HALL_L = 18;
const snap = ps1Snap(320, 240);
const WALL = "#4a5146";
const FLOOR = "#3a2c22";

function Hallway() {
  const doors = [-3, -7, -11.5];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -HALL_L / 2 + 2]}>
        <planeGeometry args={[HALL_W, HALL_L, 2, 12]} />
        <meshLambertMaterial color={FLOOR} flatShading onBeforeCompile={snap} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HALL_H, -HALL_L / 2 + 2]}>
        <planeGeometry args={[HALL_W, HALL_L, 2, 12]} />
        <meshLambertMaterial color="#2c2f2a" flatShading onBeforeCompile={snap} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} rotation={[0, -side * (Math.PI / 2), 0]} position={[side * (HALL_W / 2), HALL_H / 2, -HALL_L / 2 + 2]}>
          <planeGeometry args={[HALL_L, HALL_H, 12, 2]} />
          <meshLambertMaterial color={WALL} flatShading onBeforeCompile={snap} />
        </mesh>
      ))}
      {/* skirting boards, doors and a picture frame give the hall its scale */}
      {[-1, 1].map((side) => (
        <mesh key={`skirt${side}`} position={[side * (HALL_W / 2 - 0.03), 0.08, -HALL_L / 2 + 2]}>
          <boxGeometry args={[0.06, 0.16, HALL_L]} />
          <meshLambertMaterial color="#2a211a" flatShading onBeforeCompile={snap} />
        </mesh>
      ))}
      {doors.map((z, i) => (
        <group key={z} position={[(i % 2 ? 1 : -1) * (HALL_W / 2 - 0.04), 1.05, z]} rotation={[0, (i % 2 ? -1 : 1) * (Math.PI / 2), 0]}>
          <mesh>
            <boxGeometry args={[1.0, 2.1, 0.08]} />
            <meshLambertMaterial color="#2f241c" flatShading onBeforeCompile={snap} />
          </mesh>
          <mesh position={[0.36, -0.05, 0.06]}>
            <boxGeometry args={[0.07, 0.07, 0.05]} />
            <meshLambertMaterial color="#8c7a52" flatShading onBeforeCompile={snap} />
          </mesh>
        </group>
      ))}
      <group position={[HALL_W / 2 - 0.04, 1.55, -5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.7, 0.5, 0.04]} />
          <meshLambertMaterial color="#2a211a" flatShading onBeforeCompile={snap} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.56, 0.36]} />
          <meshLambertMaterial color="#6a6f63" flatShading onBeforeCompile={snap} />
        </mesh>
      </group>
      {/* a dim exit sign at the far end: just enough light to show a silhouette against it */}
      <mesh position={[0, 2.25, -HALL_L + 2.05]}>
        <boxGeometry args={[0.5, 0.18, 0.04]} />
        <meshBasicMaterial color="#5dff8f" toneMapped={false} fog={false} />
      </mesh>
      <pointLight position={[0, 2.0, -HALL_L + 2.6]} color="#5dff8f" intensity={2.2} distance={7} decay={1.6} />
      {/* the far wall: the hall ends in black */}
      <mesh position={[0, HALL_H / 2, -HALL_L + 2]}>
        <planeGeometry args={[HALL_W, HALL_H]} />
        {/* faintly lit from the exit sign, so whatever stands in front of it shows as a shape */}
        <meshBasicMaterial color="#1d2a20" fog={false} />
      </mesh>
    </group>
  );
}

/** Ceiling lamps that flicker during the power cut and come back when the controller is plugged in. */
function Lamps({ still }: { still: React.RefObject<boolean> }) {
  const lights = useRef<THREE.Group>(null);
  useFrame((state) => {
    const level = blendAt(horror.at, N, (i) => SCENES[i].lamps);
    const t = state.clock.elapsedTime;
    lights.current?.children.forEach((lamp, i) => {
      const flicker = level < 0.9 && !still.current ? (Math.sin(t * 37 + i * 5) > 0.55 ? 1 : 0.08) : 1;
      const light = lamp.children.find((child) => (child as THREE.PointLight).isPointLight) as THREE.PointLight | undefined;
      if (light) light.intensity = 3.2 * level * flicker;
      const bulb = lamp.children.find((child) => (child as THREE.Mesh).isMesh) as THREE.Mesh | undefined;
      if (bulb) (bulb.material as THREE.MeshBasicMaterial).color.setScalar(0.15 + 0.85 * level * flicker);
    });
  });
  return (
    <group ref={lights}>
      {[-1, -6, -11].map((z) => (
        <group key={z} position={[0, HALL_H - 0.08, z]}>
          <mesh>
            <boxGeometry args={[0.5, 0.06, 0.22]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight color="#ffd9a0" position={[0, -0.25, 0]} distance={6} decay={1.8} intensity={0} />
        </group>
      ))}
    </group>
  );
}

/** A tall, thin silhouette at the end of the hall. It only ever stands still. */
function Figure() {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const presence = blendAt(horror.at, N, (i) => SCENES[i].figure);
    g.visible = presence > 0.05;
    g.position.z = blendAt(horror.at, N, (i) => SCENES[i].figureZ);
    g.scale.y = 0.96 + presence * 0.04;
    g.children.forEach((part) => {
      const material = (part as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (material) material.opacity = presence * (part.name === "eye" ? 0.9 : 1);
    });
  });
  return (
    <group ref={group} position={[0.2, 0, -12]}>
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.16, 0.24, 1.7, 5]} />
        <meshBasicMaterial color="#050505" transparent />
      </mesh>
      <mesh position={[0, 2.18, 0]}>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshBasicMaterial color="#050505" transparent />
      </mesh>
      {[-0.27, 0.27].map((x) => (
        <mesh key={x} position={[x, 0.95, 0]} rotation={[0, 0, x > 0 ? 0.05 : -0.05]}>
          <cylinderGeometry args={[0.04, 0.05, 1.5, 4]} />
          <meshBasicMaterial color="#050505" transparent />
        </mesh>
      ))}
      {[-0.07, 0.07].map((x) => (
        <mesh key={`eye${x}`} name="eye" position={[x, 2.2, 0.18]}>
          <boxGeometry args={[0.035, 0.02, 0.01]} />
          <meshBasicMaterial color="#d8d8c8" transparent />
        </mesh>
      ))}
    </group>
  );
}

function Controller({ still }: { still: React.RefObject<boolean> }) {
  const holder = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);
  const colour = useRef(new THREE.Color());
  const { node, rig } = useController((role, source) => {
    if (role === "lightbar") return new THREE.MeshLambertMaterial({ color: "#05070c", emissive: new THREE.Color("#3b78ff"), flatShading: true, onBeforeCompile: snap } as THREE.MeshLambertMaterialParameters);
    if (role === "symbol") return new THREE.MeshLambertMaterial({ color: source.color, flatShading: true, onBeforeCompile: snap } as THREE.MeshLambertMaterialParameters);
    return new THREE.MeshLambertMaterial({ color: role === "shell" ? "#26272b" : "#1b1c1f", flatShading: true, onBeforeCompile: snap } as THREE.MeshLambertMaterialParameters);
  });
  useFrame((state, dt) => {
    const at = horror.at;
    const t = state.clock.elapsedTime;
    const index = Math.min(N - 1, Math.max(0, Math.round(at)));
    const level = blendAt(at, N, (i) => SCENES[i].bar);
    // a dying battery stutters before it fades
    const stutter = level < 0.5 && !still.current && Math.sin(t * 11) > 0.7 ? 0.35 : 1;
    colour.current.lerp(new THREE.Color(SCENES[index].barColour), 1 - Math.exp(-dt * 4));
    lightBar(rig.current, 3 * level * stutter, colour.current);
    if (glow.current) {
      glow.current.color.copy(colour.current);
      glow.current.intensity = 5 * level * stutter;
    }
    const rumble = still.current ? 0 : blendAt(at, N, (i) => SCENES[i].rumble);
    if (holder.current) {
      holder.current.position.x = (Math.random() - 0.5) * 0.02 * rumble;
      holder.current.rotation.y = 0.2 + (Math.random() - 0.5) * 0.06 * rumble;
    }
  });
  return (
    <group ref={holder} position={[0, REST, 0]} rotation={[0, 0.2, 0]}>
      <group scale={0.7}>{node}</group>
      {/* the light bar faces down the hall: the only light reaching the dark */}
      <pointLight ref={glow} position={[0, 0.15, -0.6]} distance={4.5} decay={1.7} intensity={0} color={HURT} />
    </group>
  );
}

function Director({ still }: { still: React.RefObject<boolean> }) {
  useOrbitCamera(
    horror,
    SCENES.map((s) => s.shot),
    [0, REST, 0],
    still,
    2.4,
  );
  return null;
}

export default function HorrorScene() {
  const still = useStillRef();
  const [dpr] = useState(() => Math.min(1, PIXELS_ACROSS / window.innerWidth));
  return (
    <Canvas
      dpr={dpr}
      flat
      camera={{ position: [0, 1.4, 3.2], fov: 50, near: 0.05, far: 40 }}
      gl={{ antialias: false }}
      aria-label="A dark low-poly hallway during a power cut; a DualShock 4 lies on the floor, its light bar the only light, and a tall silhouette stands at the far end"
      role="img"
    >
      <color attach="background" args={["#020202"]} />
      <fog attach="fog" args={["#020202", 3, 19]} />
      <ambientLight intensity={0.05} />
      <Hallway />
      <Lamps still={still} />
      <Figure />
      <Suspense fallback={null}>
        <Controller still={still} />
      </Suspense>
      <Director still={still} />
    </Canvas>
  );
}
