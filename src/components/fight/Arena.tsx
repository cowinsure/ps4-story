"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Center, useGLTF } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BOSS, P1, ROUNDS, SUPER } from "@/fight/rounds";
import { fight } from "@/fight/state";

const MODEL = "/models/ds4.glb";
const SCALE = 10;
const HOVER = 0.42; // controller height above the arena floor
const PRESS_DEPTH = 0.0016;
const SPARKS = 90;

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Blend a numeric field of the two rounds either side of the scroll position. */
function blend(at: number, pick: (i: number) => number) {
  const i = Math.min(ROUNDS.length - 2, Math.max(0, Math.floor(at)));
  const t = smooth(clamp01(at - i));
  return pick(i) + (pick(i + 1) - pick(i)) * t;
}

function useStill() {
  const still = useRef(false);
  useLayoutEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      still.current = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return still;
}

function Controller({ still }: { still: React.RefObject<boolean> }) {
  const { scene } = useGLTF(MODEL);
  const model = useMemo(() => scene.clone(true), [scene]);
  const rig = useRef<{ bar: THREE.MeshStandardMaterial | null; glow: THREE.PointLight | null; buttons: Record<string, { mesh: THREE.Object3D; rest: number }> }>({
    bar: null,
    glow: null,
    buttons: {},
  });
  const holder = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);

  useLayoutEffect(() => {
    model.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const source = mesh.material as THREE.MeshStandardMaterial;
      const next = new THREE.MeshStandardMaterial({ name: source.name, roughness: 0.42, metalness: 0.12 });
      if (source.name === "MAT_LightBar") {
        next.color.set("#0a0f1e");
        next.toneMapped = false;
        rig.current.bar = next;
      } else if (source.emissive && source.emissive.getHex() !== 0) {
        next.color.copy(source.color);
        next.emissive.copy(source.emissive).multiplyScalar(0.6);
        next.roughness = 0.3;
      } else {
        next.color.setRGB(0.028, 0.03, 0.036);
        if (source.name === "MAT_GlossShell") next.roughness = 0.28;
      }
      mesh.material = next;
    });
    for (const name of ["Triangle", "Circle", "Cross", "Square"]) {
      const node = model.getObjectByName(`Button_${name}`);
      if (node) rig.current.buttons[name] = { mesh: node, rest: node.position.y };
    }
  }, [model]);

  const colour = useMemo(() => new THREE.Color(), []);
  const want = useMemo(() => new THREE.Color(), []);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const at = fight.at;
    const index = Math.round(at);
    const round = ROUNDS[Math.min(ROUNDS.length - 1, Math.max(0, index))];

    // light bar: the round's colour, flaring white for a moment on every hit
    const flare = still.current ? 0 : Math.exp(-(t - fight.lastHit) * 9);
    want.set(round.bar).lerp(new THREE.Color("#ffffff"), flare * 0.6).multiplyScalar(2.4 + flare * 3);
    colour.lerp(want, 1 - Math.exp(-dt * 10));
    if (rig.current.bar) rig.current.bar.emissive.copy(colour);
    if (glow.current) {
      glow.current.color.copy(colour).multiplyScalar(0.35);
      glow.current.intensity = 1.6 + flare * 4;
    }

    // face buttons follow the combo string, one press per landed hit
    const combo = round.combo ?? [];
    const pressed = combo.length ? combo[fight.hits % combo.length] : null;
    const hitAge = t - fight.lastHit;
    for (const [name, { mesh, rest }] of Object.entries(rig.current.buttons)) {
      const goal = rest - (name === pressed && hitAge < 0.09 ? PRESS_DEPTH : 0);
      mesh.position.y += (goal - mesh.position.y) * (1 - Math.exp(-dt * 40));
    }

    // hover, spin on the select screen, lean toward the camera
    const g = holder.current;
    if (g) {
      const spinWeight = clamp01(1 - at * 1.6);
      const tilt = blend(at, (i) => ROUNDS[i].shot.tilt);
      g.position.y = HOVER + (still.current ? 0 : Math.sin(t * 1.6) * 0.025);
      // select screen: a three-quarter hero pose facing the camera, swaying gently
      const sway = THREE.MathUtils.degToRad(25) + (still.current ? 0 : Math.sin(t * 0.55) * 0.35);
      g.rotation.set(tilt, spinWeight * sway, 0, "YXZ");
    }
  });

  return (
    <group ref={holder} position={[0, HOVER, 0]}>
      <group rotation={[0, -Math.PI / 2, 0]} scale={SCALE}>
        <Center>
          <primitive object={model} />
        </Center>
      </group>
      {/* the light bar sits on the front edge, which faces -z in this orientation */}
      <pointLight ref={glow} position={[0, 0.05, -0.55]} distance={3} decay={2} />
    </group>
  );
}

function Floor() {
  const halves = useMemo(
    () => [
      { colour: P1, rotation: Math.PI / 2 },
      { colour: BOSS, rotation: -Math.PI / 2 },
    ],
    [],
  );
  const pad = useRef<THREE.MeshBasicMaterial>(null);
  const padTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.35, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);
  const posts = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2 + Math.PI / 10), []);

  useFrame(() => {
    const round = ROUNDS[Math.min(ROUNDS.length - 1, Math.max(0, Math.round(fight.at)))];
    if (pad.current) pad.current.color.lerp(new THREE.Color(round.bar), 0.08);
  });

  return (
    <group>
      {/* stage: a dark machined disc with a raised lip */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.7, 2.85, 0.16, 96]} />
        <meshStandardMaterial color="#0c0e13" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <ringGeometry args={[1.05, 1.07, 96]} />
        <meshBasicMaterial color="#2a2f3c" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <ringGeometry args={[1.9, 1.915, 96]} />
        <meshBasicMaterial color="#2a2f3c" />
      </mesh>
      {/* the ring: your half blue, the boss's half red */}
      {halves.map(({ colour, rotation }) => (
        <mesh key={colour} rotation={[-Math.PI / 2, 0, rotation]} position={[0, 0.01, 0]}>
          <torusGeometry args={[2.62, 0.02, 8, 96, Math.PI]} />
          <meshBasicMaterial color={colour} toneMapped={false} />
        </mesh>
      ))}
      {/* glow pad under the hovering controller */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <planeGeometry args={[1.9, 1.9]} />
        <meshBasicMaterial ref={pad} map={padTexture} transparent opacity={0.55} depthWrite={false} color={P1} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* arena light posts */}
      {posts.map((angle, i) => (
        <group key={angle} position={[Math.sin(angle) * 5.2, 0, Math.cos(angle) * 5.2]}>
          <mesh position={[0, 0.9, 0]}>
            <boxGeometry args={[0.06, 1.8, 0.06]} />
            <meshStandardMaterial color="#14171f" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <boxGeometry args={[0.07, 0.9, 0.07]} />
            <meshBasicMaterial color={Math.cos(angle) > 0 ? P1 : BOSS} toneMapped={false} />
          </mesh>
          {i % 2 === 0 && <pointLight position={[0, 1.4, 0]} color={Math.cos(angle) > 0 ? P1 : BOSS} intensity={0.9} distance={4} decay={2} />}
        </group>
      ))}
      <gridHelper args={[30, 60, "#1b1f2a", "#11141b"]} position={[0, -0.161, 0]} />
    </group>
  );
}

/** A burst of hit sparks that falls under gravity and fades in under half a second. */
class SparkBurst {
  position = new Float32Array(SPARKS * 3);
  velocity = new Float32Array(SPARKS * 3);
  born = -10;
  seen = 0;
  geometry = new THREE.BufferGeometry();
  material = new THREE.PointsMaterial({ color: SUPER, size: 0.035, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  points = new THREE.Points(this.geometry, this.material);

  constructor() {
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.position, 3));
    this.points.frustumCulled = false;
  }

  update(t: number, dt: number, still: boolean) {
    if (fight.hits !== this.seen && !still) {
      this.seen = fight.hits;
      this.born = t;
      // burst from a point on the controller's top face, toward the camera side
      const origin = new THREE.Vector3((Math.random() - 0.5) * 0.6, HOVER + 0.15, (Math.random() - 0.2) * 0.4);
      for (let i = 0; i < SPARKS; i++) {
        this.position.set([origin.x, origin.y, origin.z], i * 3);
        const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.1, Math.random() - 0.5).normalize().multiplyScalar(1.2 + Math.random() * 2.2);
        this.velocity.set([v.x, v.y, v.z], i * 3);
      }
    }
    const age = t - this.born;
    this.material.opacity = age < 0.45 ? 1 - age / 0.45 : 0;
    if (this.material.opacity === 0) return;
    for (let i = 0; i < SPARKS; i++) {
      this.velocity[i * 3 + 1] -= 6 * dt;
      this.position[i * 3] += this.velocity[i * 3] * dt;
      this.position[i * 3 + 1] += this.velocity[i * 3 + 1] * dt;
      this.position[i * 3 + 2] += this.velocity[i * 3 + 2] * dt;
    }
    this.geometry.attributes.position.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

function Sparks({ still }: { still: React.RefObject<boolean> }) {
  const group = useRef<THREE.Group>(null);
  const burst = useRef<SparkBurst | null>(null);
  useLayoutEffect(() => {
    const host = group.current;
    const sparks = new SparkBurst();
    host?.add(sparks.points);
    burst.current = sparks;
    return () => {
      host?.remove(sparks.points);
      sparks.dispose();
    };
  }, []);
  useFrame((state, dt) => burst.current?.update(state.clock.elapsedTime, dt, Boolean(still.current)));
  return <group ref={group} />;
}

function Director({ still }: { still: React.RefObject<boolean> }) {
  const timer = useRef(0);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const at = fight.at;
    const index = Math.round(at);
    const round = ROUNDS[Math.min(ROUNDS.length - 1, Math.max(0, index))];

    // hits land while a fighting round is centred on screen
    const centred = Math.abs(at - index) < 0.3;
    if (round.hitRate && centred) {
      timer.current += dt;
      if (timer.current >= 1 / round.hitRate) {
        timer.current = 0;
        fight.lastHit = t;
        fight.hits += 1;
      }
    } else timer.current = 0;

    // camera orbits the arena between rounds, and kicks on every hit
    const orbit = THREE.MathUtils.degToRad(blend(at, (i) => ROUNDS[i].shot.orbit));
    const height = blend(at, (i) => ROUNDS[i].shot.height);
    const narrow = state.size.width < state.size.height;
    const distance = blend(at, (i) => ROUNDS[i].shot.distance) * (narrow ? 1.5 : 1);
    const goal = new THREE.Vector3(Math.sin(orbit) * distance, HOVER + height, Math.cos(orbit) * distance);
    const k = still.current ? 1 : 1 - Math.exp(-dt * 3.5);
    const cam = state.camera;
    cam.position.lerp(goal, k);
    const kick = still.current ? 0 : Math.exp(-(t - fight.lastHit) * 16) * 0.035;
    cam.position.x += (Math.random() - 0.5) * kick;
    cam.position.y += (Math.random() - 0.5) * kick;
    cam.lookAt(0, HOVER + 0.05, 0);
  });
  return null;
}

export default function Arena() {
  const still = useStill();
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [1.4, 1.4, 3.2], fov: 35, near: 0.05, far: 80 }}
      gl={{ antialias: true }}
      aria-label="A DualShock 4 controller hovering over a fighting-game arena, lit blue on your side and red on the boss's side"
      role="img"
    >
      <color attach="background" args={["#05060a"]} />
      <fog attach="fog" args={["#05060a", 5, 14]} />
      <hemisphereLight args={["#8fa8ff", "#1a0d12", 0.35]} />
      <spotLight position={[-2.5, 4.5, 2.5]} angle={0.5} penumbra={0.6} intensity={38} color="#dfe8ff" />
      <directionalLight position={[3, 1.2, -2.5]} intensity={2.2} color={BOSS} />
      <directionalLight position={[-3, 0.8, 2]} intensity={1.4} color={P1} />
      <directionalLight position={[0.5, 2.2, 4]} intensity={1.1} color="#cfd8ff" />
      <Floor />
      <Suspense fallback={null}>
        <Controller still={still} />
      </Suspense>
      <Sparks still={still} />
      <Director still={still} />
    </Canvas>
  );
}

useGLTF.preload(MODEL);
