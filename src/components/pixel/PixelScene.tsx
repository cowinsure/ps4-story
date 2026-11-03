"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { driveButtons, lightBar, useController } from "@/lib/controller";
import { blendAt, useStillRef } from "@/lib/story";
import { COINS, PAL, STAGES } from "@/pixel/stages";
import { pixel } from "@/pixel/state";

const N = STAGES.length;
/** Pixels across the internal frame: the canvas is drawn this small, then scaled up with hard edges. */
const PIXELS_ACROSS = 360;
/** Standing height: the grass top (0.12) plus half the scaled controller's height. */
const HERO_Y = 0.39;

/** Two hard bands of light: the flat look of a limited palette. */
function ramp() {
  const texture = new THREE.DataTexture(new Uint8Array([110, 110, 110, 255, 255, 255, 255, 255]), 2, 1, THREE.RGBAFormat);
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

/** A floating island of the level: dirt block with a grass cap. */
function Block({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  const gradient = useMemo(() => ramp(), []);
  const [x, y, z] = position;
  const [w, h, d] = size;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, -h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshToonMaterial color={PAL.plum} gradientMap={gradient} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[w + 0.06, 0.12, d + 0.06]} />
        <meshToonMaterial color={PAL.green} gradientMap={gradient} />
      </mesh>
    </group>
  );
}

const LEVEL: Array<{ position: [number, number, number]; size: [number, number, number] }> = [
  { position: [0, 0, 0], size: [2.6, 0.6, 1.8] },
  { position: [-3.2, -0.4, -0.6], size: [1.6, 0.6, 1.4] },
  { position: [3.0, 0.5, -0.8], size: [1.4, 0.6, 1.2] },
  { position: [5.2, 1.1, -1.6], size: [1.2, 0.6, 1.2] },
  { position: [-5.4, 0.3, -1.8], size: [1.4, 0.6, 1.2] },
];

/** Coins hover in a ring around the hero and vanish one by one as the run goes on. */
function Coins({ still }: { still: React.RefObject<boolean> }) {
  const group = useRef<THREE.Group>(null);
  const gradient = useMemo(() => ramp(), []);
  const spots = useMemo(
    () =>
      // an arc of coins behind the hero, so none of them sit between the camera and the controller
      Array.from({ length: COINS }, (_, i) => {
        const a = Math.PI + (i / (COINS - 1)) * Math.PI;
        return [Math.cos(a) * 2.8, HERO_Y + 0.7 + (i % 3) * 0.3, Math.sin(a) * 1.6 - 0.4] as [number, number, number];
      }),
    [],
  );
  useFrame((state) => {
    const collected = Math.floor(blendAt(pixel.at, N, (i) => STAGES[i].coins) + 0.001);
    const t = state.clock.elapsedTime;
    group.current?.children.forEach((coin, i) => {
      coin.visible = i >= collected;
      coin.rotation.y = still.current ? 0 : t * 3 + i;
      coin.position.y = spots[i][1] + (still.current ? 0 : Math.sin(t * 2 + i) * 0.05);
    });
  });
  return (
    <group ref={group}>
      {spots.map((spot, i) => (
        <mesh key={i} position={spot} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.05, 12]} />
          <meshToonMaterial color={PAL.yellow} emissive={PAL.orange} emissiveIntensity={0.25} gradientMap={gradient} />
        </mesh>
      ))}
    </group>
  );
}

/** The boss: a big blocky creature that rises behind the level on the boss stage. */
function Boss({ still }: { still: React.RefObject<boolean> }) {
  const group = useRef<THREE.Group>(null);
  const gradient = useMemo(() => ramp(), []);
  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const presence = blendAt(pixel.at, N, (i) => STAGES[i].boss);
    g.visible = presence > 0.02;
    g.scale.setScalar(Math.max(0.001, presence));
    g.position.y = -0.3 + presence * 0.6 + (still.current ? 0 : Math.sin(state.clock.elapsedTime * 1.7) * 0.08);
  });
  return (
    <group ref={group} position={[-0.4, 0, -4.2]}>
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[3.2, 3.2, 2.4]} />
        <meshToonMaterial color={PAL.red} gradientMap={gradient} />
      </mesh>
      {[-0.7, 0.7].map((x) => (
        <group key={x} position={[x, 2.1, 1.21]}>
          <mesh>
            <boxGeometry args={[0.6, 0.6, 0.05]} />
            <meshBasicMaterial color={PAL.white} />
          </mesh>
          <mesh position={[0, -0.08, 0.03]}>
            <boxGeometry args={[0.28, 0.28, 0.05]} />
            <meshBasicMaterial color={PAL.night} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.95, 1.21]}>
        <boxGeometry args={[1.8, 0.3, 0.05]} />
        <meshBasicMaterial color={PAL.night} />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <mesh key={x} position={[x, 3.45, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.42, 0.42, 0.42]} />
          <meshToonMaterial color={PAL.orange} gradientMap={gradient} />
        </mesh>
      ))}
    </group>
  );
}

function Hero({ still }: { still: React.RefObject<boolean> }) {
  const holder = useRef<THREE.Group>(null);
  const gradient = useMemo(() => ramp(), []);
  const { node, rig } = useController((role, source) => {
    if (role === "lightbar") return new THREE.MeshToonMaterial({ color: PAL.navy, emissive: new THREE.Color(PAL.blue), emissiveIntensity: 2, gradientMap: gradient });
    if (role === "symbol") return new THREE.MeshToonMaterial({ color: source.color, emissive: source.emissive, emissiveIntensity: 0.6, gradientMap: gradient });
    return new THREE.MeshToonMaterial({ color: role === "shell" ? PAL.slate : PAL.steel, gradientMap: gradient });
  });

  useFrame((state, dt) => {
    const at = pixel.at;
    const t = state.clock.elapsedTime;
    const index = Math.min(N - 1, Math.max(0, Math.round(at)));
    const stage = STAGES[index];
    const hop = still.current ? 0 : blendAt(at, N, (i) => STAGES[i].hop);
    const phase = (t * 1.6) % 1;
    const g = holder.current;
    if (g) {
      // a game hop: fast up, hang, fall; snapped to steps so it moves like sprite animation
      const arc = Math.sin(phase * Math.PI);
      g.position.y = HERO_Y + Math.round(arc * hop * 8) / 8 * 0.9;
      g.rotation.set(0.42, Math.sin(t * 0.8) * 0.25, 0, "YXZ");
    }
    lightBar(rig.current, 2.2, stage.bar);
    driveButtons(rig.current, stage.press && phase < 0.18 ? stage.press : null, dt);
  });

  return (
    <group ref={holder} position={[0, HERO_Y, 0]}>
      <group scale={0.78}>{node}</group>
    </group>
  );
}

function Camera({ still }: { still: React.RefObject<boolean> }) {
  useFrame((state, dt) => {
    const at = pixel.at;
    const orbit = THREE.MathUtils.degToRad(blendAt(at, N, (i) => STAGES[i].shot.orbit));
    const narrow = state.size.width < state.size.height;
    const distance = blendAt(at, N, (i) => STAGES[i].shot.distance) * (narrow ? 1.5 : 1);
    const goal = new THREE.Vector3(Math.sin(orbit) * distance, HERO_Y + blendAt(at, N, (i) => STAGES[i].shot.height), Math.cos(orbit) * distance);
    const k = still.current ? 1 : 1 - Math.exp(-dt * 3);
    state.camera.position.lerp(goal, k);
    state.camera.lookAt(0, HERO_Y + 0.35, -0.4);
  });
  return null;
}

export default function PixelScene() {
  const still = useStillRef();
  // draw the frame about PIXELS_ACROSS wide, whatever the screen size; CSS scales it up with hard edges
  const [dpr] = useState(() => Math.min(1, PIXELS_ACROSS / window.innerWidth));
  return (
    <Canvas
      dpr={dpr}
      flat
      camera={{ position: [1.4, 1.8, 4.2], fov: 40, near: 0.1, far: 60 }}
      gl={{ antialias: false, alpha: true }}
      aria-label="A blocky retro game level: a DualShock 4 hops between floating grass islands collecting coins, while a big red boss rises behind"
      role="img"
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[-3, 5, 4]} intensity={2.4} />
      {LEVEL.map((block, i) => (
        <Block key={i} {...block} />
      ))}
      <Coins still={still} />
      <Boss still={still} />
      <Suspense fallback={null}>
        <Hero still={still} />
      </Suspense>
      <Camera still={still} />
    </Canvas>
  );
}
