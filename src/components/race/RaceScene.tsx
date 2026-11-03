"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { lightBar, useController } from "@/lib/controller";
import { blendAt, useStillRef } from "@/lib/story";
import { CYAN, LAPS, SIGNAL } from "@/race/chapters";
import { race } from "@/race/state";

const N = LAPS.length;
const HOVER = 0.45;
const ROAD_W = 4.2;
const ROAD_L = 60;
const POSTS = 16;
const SPACING = 4;
/** Scene units travelled per second at 100 km/h. */
const PACE = 0.09;

function stripes(width: number, height: number, repeat: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.repeat.set(1, repeat);
  return texture;
}

const grain = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Shared scroll of the track: every moving part reads the same distance travelled. */
const travel = { z: 0 };

function Track() {
  const asphalt = useMemo(
    () =>
      stripes(256, 512, ROAD_L / 6, (ctx) => {
        ctx.fillStyle = "#16181d";
        ctx.fillRect(0, 0, 256, 512);
        // asphalt grain from a fixed hash, so the texture is the same on every visit
        for (let i = 0; i < 1800; i++) {
          ctx.fillStyle = `rgba(255,255,255,${grain(i * 3) * 0.05})`;
          ctx.fillRect(grain(i * 3 + 1) * 256, grain(i * 3 + 2) * 512, 1.5, 1.5);
        }
        ctx.fillStyle = "#e8e8e8";
        ctx.fillRect(10, 0, 6, 512);
        ctx.fillRect(240, 0, 6, 512);
        ctx.fillStyle = "#f0f0f0";
        ctx.fillRect(125, 0, 6, 220);
      }),
    [],
  );
  const kerb = useMemo(
    () =>
      stripes(32, 128, ROAD_L / 1.6, (ctx) => {
        ctx.fillStyle = SIGNAL;
        ctx.fillRect(0, 0, 32, 64);
        ctx.fillStyle = "#f2f2f2";
        ctx.fillRect(0, 64, 32, 64);
      }),
    [],
  );
  const road = useRef<THREE.MeshStandardMaterial>(null);
  const kerbs = useRef<THREE.MeshStandardMaterial>(null);
  const posts = useRef<THREE.Group>(null);

  useFrame(() => {
    // the road slides toward the camera; the posts recycle from the far end
    if (road.current?.map) road.current.map.offset.y = travel.z / 6;
    if (kerbs.current?.map) kerbs.current.map.offset.y = travel.z / 1.6;
    posts.current?.children.forEach((post, i) => {
      const base = -i * SPACING + (travel.z % SPACING);
      post.position.z = base + 6;
    });
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -ROAD_L / 2 + 6]} receiveShadow>
        <planeGeometry args={[ROAD_W, ROAD_L]} />
        <meshStandardMaterial ref={road} map={asphalt} roughness={0.62} metalness={0.1} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} rotation={[-Math.PI / 2, 0, 0]} position={[side * (ROAD_W / 2 + 0.22), 0.004, -ROAD_L / 2 + 6]}>
          <planeGeometry args={[0.44, ROAD_L]} />
          <meshStandardMaterial ref={side === 1 ? kerbs : undefined} map={kerb} roughness={0.55} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -20]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#07080c" roughness={0.95} />
      </mesh>
      {/* neon barrier lines along both sides of the circuit */}
      {[-1, 1].map((side) => (
        <mesh key={`rail${side}`} position={[side * (ROAD_W / 2 + 0.75), 0.32, -ROAD_L / 2 + 6]}>
          <boxGeometry args={[0.05, 0.05, ROAD_L]} />
          <meshBasicMaterial color={side < 0 ? CYAN : SIGNAL} toneMapped={false} />
        </mesh>
      ))}
      <group ref={posts}>
        {Array.from({ length: POSTS }, (_, i) => (
          <group key={i}>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * (ROAD_W / 2 + 0.75), 0.9, 0]}>
                <boxGeometry args={[0.07, 1.8, 0.07]} />
                <meshBasicMaterial color={side < 0 ? CYAN : "#ffffff"} toneMapped={false} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

function Car({ still }: { still: React.RefObject<boolean> }) {
  const holder = useRef<THREE.Group>(null);
  const headlight = useRef<THREE.SpotLight>(null);
  const { node, rig } = useController((role, source) => {
    if (role === "lightbar") return new THREE.MeshStandardMaterial({ color: "#05080f", emissive: new THREE.Color(CYAN), emissiveIntensity: 3, toneMapped: false });
    if (role === "symbol") return new THREE.MeshStandardMaterial({ color: source.color, emissive: source.emissive, emissiveIntensity: 0.6, roughness: 0.3 });
    return new THREE.MeshStandardMaterial({ color: role === "shell" ? "#101219" : "#0b0c11", roughness: role === "shell" ? 0.22 : 0.45, metalness: 0.2 });
  });

  useLayoutEffect(() => {
    const light = headlight.current;
    if (!light) return;
    light.target.position.set(0, 0, -6);
    holder.current?.add(light.target);
  }, []);

  useFrame((state, dt) => {
    const at = race.at;
    const t = state.clock.elapsedTime;
    const speed = blendAt(at, N, (i) => LAPS[i].speed);
    travel.z += speed * PACE * dt;
    const steer = blendAt(at, N, (i) => LAPS[i].steer);
    const brake = blendAt(at, N, (i) => LAPS[i].brake);
    const throttle = blendAt(at, N, (i) => LAPS[i].throttle);
    const rumble = still.current ? 0 : blendAt(at, N, (i) => LAPS[i].rumble);
    const g = holder.current;
    if (g) {
      g.position.x += (-steer * 0.7 - g.position.x) * (1 - Math.exp(-dt * 2));
      g.position.y = HOVER + Math.sin(t * 31) * 0.006 * rumble + (Math.random() - 0.5) * 0.012 * rumble;
      g.rotation.set(-brake * 0.12 + throttle * 0.05, steer * 0.35, steer * 0.22, "YXZ");
    }
    // braking turns the light bar red, like brake lights; otherwise it is the cyan headlight
    lightBar(rig.current, 3 + throttle, brake > 0.3 ? SIGNAL : CYAN);
    if (headlight.current) headlight.current.color.set(brake > 0.3 ? SIGNAL : CYAN);
  });

  return (
    <group ref={holder} position={[0, HOVER, 0]}>
      {node}
      {/* the light bar faces the road ahead: it is the car's headlight */}
      <spotLight ref={headlight} position={[0, 0.05, -0.6]} angle={0.55} penumbra={0.6} intensity={22} distance={12} decay={1.6} />
    </group>
  );
}

function ChaseCamera({ still }: { still: React.RefObject<boolean> }) {
  const look = useRef(new THREE.Vector3(0, HOVER, -3));
  useFrame((state, dt) => {
    const at = race.at;
    const narrow = state.size.width < state.size.height;
    const goal = new THREE.Vector3(
      blendAt(at, N, (i) => LAPS[i].shot.side),
      HOVER + blendAt(at, N, (i) => LAPS[i].shot.height),
      blendAt(at, N, (i) => LAPS[i].shot.distance) * (narrow ? 1.4 : 1),
    );
    const k = still.current ? 1 : 1 - Math.exp(-dt * 2.4);
    state.camera.position.lerp(goal, k);
    look.current.lerp(new THREE.Vector3(0, HOVER, -2.2), k);
    state.camera.lookAt(look.current);
    // a faster lap reads wider: the lens opens up with speed
    const camera = state.camera as THREE.PerspectiveCamera;
    const fov = 38 + (blendAt(at, N, (i) => LAPS[i].speed) / 300) * 14;
    camera.fov += (fov - camera.fov) * k;
    camera.updateProjectionMatrix();
  });
  return null;
}

export default function RaceScene() {
  const still = useStillRef();
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0.9, 1.2, 2.6], fov: 40, near: 0.05, far: 120 }}
      gl={{ antialias: true }}
      aria-label="A DualShock 4 racing down a night circuit, its light bar lighting the road ahead"
      role="img"
    >
      <color attach="background" args={["#04050a"]} />
      <fog attach="fog" args={["#04050a", 8, 46]} />
      <hemisphereLight args={["#5d7cff", "#0a0508", 0.4]} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} color="#dfe6ff" />
      <directionalLight position={[0, 1.6, 6]} intensity={1.2} color="#cfe9ff" />
      <directionalLight position={[-4, 2, -6]} intensity={0.9} color={CYAN} />
      <Track />
      <Suspense fallback={null}>
        <Car still={still} />
      </Suspense>
      <ChaseCamera still={still} />
    </Canvas>
  );
}
