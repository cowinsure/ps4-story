"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { castShadows, driveButtons, lightBar, useController } from "@/lib/controller";
import { blendAt, useStillRef } from "@/lib/story";
import { LIGHT_BAR, NOIR } from "@/noir/chapters";
import { noir } from "@/noir/state";

const REST = 0.34; // the controller lies on the desk: half its 0.68 height above the desk top
const N = NOIR.length;

/** Light through venetian blinds: soft-edged stripes projected by the spotlight. */
function blindsTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 56) {
    const g = ctx.createLinearGradient(0, y, 0, y + 34);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.2, "rgba(255,255,255,1)");
    g.addColorStop(0.8, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, y, 512, 34);
  }
  // fade the window frame out toward the edges
  const edge = ctx.createRadialGradient(256, 256, 140, 256, 256, 256);
  edge.addColorStop(0, "rgba(0,0,0,0)");
  edge.addColorStop(1, "rgba(0,0,0,1)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Desk() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.78} metalness={0.05} />
      </mesh>
      {/* a coffee cup and a case folder share the desk with the suspect */}
      <mesh position={[-1.55, 0.3, -0.9]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.21, 0.6, 40]} />
        <meshStandardMaterial color="#d8d8d8" roughness={0.35} />
      </mesh>
      <mesh position={[-1.55, 0.585, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.235, 40]} />
        <meshStandardMaterial color="#0d0d0d" roughness={0.2} />
      </mesh>
      <mesh position={[1.7, 0.012, 0.75]} rotation={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.024, 1.05]} />
        <meshStandardMaterial color="#9a9a9a" roughness={0.9} />
      </mesh>
      <mesh position={[1.68, 0.026, 0.72]} rotation={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[1.38, 0.01, 0.98]} />
        <meshStandardMaterial color="#e2e2e2" roughness={0.95} />
      </mesh>
    </group>
  );
}

function Suspect({ still }: { still: React.RefObject<boolean> }) {
  const { node, rig } = useController((role) => {
    if (role === "lightbar") return new THREE.MeshStandardMaterial({ color: "#05080f", emissive: new THREE.Color(LIGHT_BAR), emissiveIntensity: 0, toneMapped: false });
    // the city is black and white: even the button symbols lose their colour
    if (role === "symbol") return new THREE.MeshStandardMaterial({ color: "#bdbdbd", roughness: 0.4 });
    return new THREE.MeshStandardMaterial({ color: role === "shell" ? "#1c1c1c" : "#141414", roughness: role === "shell" ? 0.3 : 0.5, metalness: 0.08 });
  });
  const glow = useRef<THREE.PointLight>(null);

  useLayoutEffect(() => castShadows(rig.current));

  useFrame((state, dt) => {
    const at = noir.at;
    const index = Math.min(N - 1, Math.max(0, Math.round(at)));
    const chapter = NOIR[index];
    const t = state.clock.elapsedTime;
    const breathe = index === N - 1 && !still.current ? 0.7 + 0.3 * Math.sin(t * 1.8) : 1;
    const level = blendAt(at, N, (i) => NOIR[i].bar) * breathe;
    lightBar(rig.current, 2.6 * level);
    if (glow.current) glow.current.intensity = 2.2 * level;
    driveButtons(rig.current, chapter.pressed && Math.sin(t * 3) > 0.6 ? chapter.pressed : null, dt);
  });

  return (
    <group position={[0, REST, 0]}>
      {node}
      <pointLight ref={glow} color={LIGHT_BAR} position={[0, 0.05, -0.75]} distance={3.2} decay={2} />
    </group>
  );
}

function Camera({ still }: { still: React.RefObject<boolean> }) {
  const look = useRef(new THREE.Vector3());
  const torch = useRef<THREE.SpotLight>(null);
  useFrame((state, dt) => {
    const at = noir.at;
    const orbit = THREE.MathUtils.degToRad(blendAt(at, N, (i) => NOIR[i].shot.orbit));
    const narrow = state.size.width < state.size.height;
    const distance = blendAt(at, N, (i) => NOIR[i].shot.distance) * (narrow ? 1.45 : 1);
    const height = blendAt(at, N, (i) => NOIR[i].shot.height);
    const goal = new THREE.Vector3(Math.sin(orbit) * distance, REST + height, Math.cos(orbit) * distance);
    const target = new THREE.Vector3(
      blendAt(at, N, (i) => NOIR[i].shot.look[0]),
      REST + blendAt(at, N, (i) => NOIR[i].shot.look[1]),
      blendAt(at, N, (i) => NOIR[i].shot.look[2]),
    );
    const k = still.current ? 1 : 1 - Math.exp(-dt * 2.6);
    state.camera.position.lerp(goal, k);
    look.current.lerp(target, k);
    state.camera.lookAt(look.current);

    // the flashlight rides just above the camera and points where the detective is looking
    const light = torch.current;
    if (light) {
      light.position.copy(state.camera.position).add(new THREE.Vector3(0.15, 0.25, 0));
      light.target.position.copy(look.current);
      light.target.updateMatrixWorld();
      light.intensity = 22 * blendAt(at, N, (i) => NOIR[i].torch ?? 0);
    }
  });
  return <spotLight ref={torch} angle={0.28} penumbra={0.55} decay={2} distance={8} color="#fff6e8" intensity={0} />;
}

function Blinds() {
  const spot = useRef<THREE.SpotLight>(null);
  const texture = useMemo(() => blindsTexture(), []);
  useLayoutEffect(() => {
    const light = spot.current;
    if (!light) return;
    light.map = texture;
    light.target.position.set(0.2, 0, 0.1);
    light.target.updateMatrixWorld();
  }, [texture]);
  return (
    <spotLight
      ref={spot}
      position={[-3.2, 4.2, 2.2]}
      angle={0.62}
      penumbra={0.25}
      intensity={95}
      decay={2}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-bias={-0.0004}
    />
  );
}

export default function NoirScene() {
  const still = useStillRef();
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [2, 3, 4], fov: 34, near: 0.05, far: 60 }}
      gl={{ antialias: true }}
      aria-label="A black DualShock 4 on a detective's desk at night, striped by light through window blinds; only its light bar glows blue"
      role="img"
    >
      <color attach="background" args={["#070707"]} />
      <fog attach="fog" args={["#070707", 5, 13]} />
      <ambientLight intensity={0.12} />
      <Blinds />
      <directionalLight position={[3, 2, -3]} intensity={0.35} color="#ffffff" />
      <Desk />
      <Suspense fallback={null}>
        <Suspect still={still} />
      </Suspense>
      <Camera still={still} />
    </Canvas>
  );
}
