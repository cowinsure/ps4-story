"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useOrbitCamera } from "@/lib/camera";
import { lightBar, useController } from "@/lib/controller";
import { ps1Snap } from "@/lib/ps1";
import { blendAt, useStillRef } from "@/lib/story";
import { DUST, LOGS, P2, P3, P4, SIGNAL, STORM, wasteland } from "@/wasteland/chapters";

const N = LOGS.length;
const SLAB_TOP = 0.3;
const REST = SLAB_TOP + 0.34 * 0.8; // the controller (scaled 0.8) lies on a concrete slab
/** Internal frame width in pixels: a low-res render scaled up with hard edges, like a 1990s console. */
const PIXELS_ACROSS = 560;
const snap = ps1Snap(320, 240);

/** Repeatable pseudo-random numbers, so the level is the same on every visit. */
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Ground() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(80, 80, 44, 44).toNonIndexed();
    g.rotateX(-Math.PI / 2);
    const position = g.attributes.position;
    const colours: number[] = [];
    const sand = [new THREE.Color("#b98a55"), new THREE.Color("#a7784a"), new THREE.Color("#c99c64")];
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const r = Math.hypot(x, z);
      // dunes rise away from the clearing where the controller lies
      const dune = (Math.sin(x * 0.21) * 1.1 + Math.cos(z * 0.17 + x * 0.05) * 1.3 + Math.sin((x + z) * 0.4) * 0.35) * THREE.MathUtils.smoothstep(r, 4, 14);
      position.setY(i, dune - 0.02);
    }
    for (let f = 0; f < position.count; f += 3) {
      const c = sand[Math.floor(hash(f) * 3)];
      for (let k = 0; k < 3; k++) colours.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial vertexColors flatShading onBeforeCompile={snap} />
    </mesh>
  );
}

/** Ruined towers on the skyline: plain blocks, some tilted, each with a broken top piece. */
function Ruins() {
  const towers = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = -Math.PI * 0.95 + (i / 13) * Math.PI * 1.1 + hash(i) * 0.15;
        const radius = 16 + hash(i + 40) * 12;
        const h = 4 + hash(i + 80) * 9;
        const w = 1.6 + hash(i + 120) * 2.2;
        return { x: Math.sin(angle) * radius, z: -Math.abs(Math.cos(angle)) * radius - 4, h, w, tilt: (hash(i + 160) - 0.5) * 0.25, spin: hash(i + 200) * Math.PI };
      }),
    [],
  );
  return (
    <group>
      {towers.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} rotation={[0, t.spin, t.tilt]}>
          <mesh position={[0, t.h / 2 - 0.5, 0]}>
            <boxGeometry args={[t.w, t.h, t.w * 0.9]} />
            <meshLambertMaterial color={i % 3 ? "#6e655b" : "#5a5249"} flatShading onBeforeCompile={snap} />
          </mesh>
          <mesh position={[t.w * 0.2, t.h - 0.3, 0]} rotation={[0.3, 0.4, 0.5]}>
            <boxGeometry args={[t.w * 0.6, t.w * 0.5, t.w * 0.5]} />
            <meshLambertMaterial color="#5f574e" flatShading onBeforeCompile={snap} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** A dead power line: three pylons and sagging cable segments. */
function Pylons() {
  const spots: Array<[number, number]> = [
    [-11, -8],
    [-3, -12],
    [6, -15],
  ];
  return (
    <group>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, 0.5, i === 1 ? 0.12 : 0]}>
          {[-0.45, 0.45].map((dx) => (
            <mesh key={dx} position={[dx, 2.6, 0]} rotation={[0, 0, -dx * 0.12]}>
              <boxGeometry args={[0.12, 5.2, 0.12]} />
              <meshLambertMaterial color="#3d3a37" flatShading onBeforeCompile={snap} />
            </mesh>
          ))}
          <mesh position={[0, 4.9, 0]}>
            <boxGeometry args={[2.6, 0.12, 0.12]} />
            <meshLambertMaterial color="#3d3a37" flatShading onBeforeCompile={snap} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Wreck() {
  return (
    <group position={[-3.6, 0.28, 1.6]} rotation={[0.04, 0.7, 0.12]}>
      <mesh>
        <boxGeometry args={[2.4, 0.6, 1.1]} />
        <meshLambertMaterial color="#8a3f1c" flatShading onBeforeCompile={snap} />
      </mesh>
      <mesh position={[-0.15, 0.48, 0]}>
        <boxGeometry args={[1.2, 0.42, 1.0]} />
        <meshLambertMaterial color="#7a3618" flatShading onBeforeCompile={snap} />
      </mesh>
      {[-0.8, 0.8].flatMap((x) =>
        [-0.58, 0.58].map((z) => (
          <mesh key={`${x}${z}`} position={[x, -0.28, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 7]} />
            <meshLambertMaterial color="#1f1c1a" flatShading onBeforeCompile={snap} />
          </mesh>
        )),
      )}
    </group>
  );
}

function DeadTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.07, 0.14, 2.4, 5]} />
        <meshLambertMaterial color="#3b2c22" flatShading onBeforeCompile={snap} />
      </mesh>
      <mesh position={[0.35, 1.9, 0]} rotation={[0, 0, -0.9]}>
        <cylinderGeometry args={[0.03, 0.06, 1.0, 4]} />
        <meshLambertMaterial color="#3b2c22" flatShading onBeforeCompile={snap} />
      </mesh>
      <mesh position={[-0.28, 1.6, 0.1]} rotation={[0.2, 0, 0.8]}>
        <cylinderGeometry args={[0.03, 0.05, 0.8, 4]} />
        <meshLambertMaterial color="#3b2c22" flatShading onBeforeCompile={snap} />
      </mesh>
    </group>
  );
}

/** The scrap solar panel and the USB cable that charges the controller. */
function Solar() {
  const cable = useRef<THREE.Mesh>(null);
  const tube = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([new THREE.Vector3(1.75, 0.55, -1.0), new THREE.Vector3(1.4, 0.06, -0.9), new THREE.Vector3(0.6, 0.06, -0.85), new THREE.Vector3(0.05, REST - 0.05, -0.62)]),
        16,
        0.025,
        4,
      ),
    [],
  );
  useFrame(() => {
    if (cable.current) cable.current.visible = blendAt(wasteland.at, N, (i) => LOGS[i].cable) > 0.5;
  });
  return (
    <group>
      <group position={[2.1, 0, -1.2]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.75, 0]} rotation={[-0.75, 0, 0]}>
          <boxGeometry args={[1.3, 0.05, 0.9]} />
          <meshLambertMaterial color="#1e2a44" flatShading onBeforeCompile={snap} />
        </mesh>
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, 0.35, 0.12]}>
            <boxGeometry args={[0.05, 0.7, 0.05]} />
            <meshLambertMaterial color="#4a4542" flatShading onBeforeCompile={snap} />
          </mesh>
        ))}
      </group>
      <mesh ref={cable} geometry={tube}>
        <meshLambertMaterial color="#111" flatShading onBeforeCompile={snap} />
      </mesh>
    </group>
  );
}

/** Other players' light bars on the horizon: red, green and pink, players two to four. */
function Survivors() {
  const group = useRef<THREE.Group>(null);
  const beacons: Array<{ colour: string; at: [number, number, number] }> = [
    { colour: P2, at: [2.2, 1.7, -9] },
    { colour: P3, at: [5.4, 1.5, -12.5] },
    { colour: P4, at: [8.6, 1.9, -10] },
  ];
  useFrame((state) => {
    const level = blendAt(wasteland.at, N, (i) => LOGS[i].survivors);
    group.current?.children.forEach((beacon, i) => {
      const pulse = 0.75 + 0.25 * Math.sin(state.clock.elapsedTime * 2 + i * 2);
      beacon.scale.setScalar(Math.max(0.001, level * pulse));
    });
  });
  return (
    <group ref={group}>
      {beacons.map((b) => (
        <group key={b.colour} position={b.at}>
          {/* light cuts through the dust, so the beacons ignore the fog */}
          <mesh>
            <icosahedronGeometry args={[0.32, 0]} />
            <meshBasicMaterial color={b.colour} toneMapped={false} fog={false} />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.95, 0]} />
            <meshBasicMaterial color={b.colour} transparent opacity={0.22} depthWrite={false} toneMapped={false} fog={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Dust blowing across the waste, thicker in the storm. */
function Dust({ still }: { still: React.RefObject<boolean> }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) p.set([(hash(i) - 0.5) * 30, hash(i + 900) * 4, (hash(i + 1800) - 0.5) * 30], i * 3);
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  useFrame((_, dt) => {
    const pts = points.current;
    if (!pts || still.current) return;
    const storm = blendAt(wasteland.at, N, (i) => LOGS[i].storm);
    const position = pts.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      let x = position.getX(i) + dt * (2 + storm * 9);
      if (x > 15) x -= 30;
      position.setX(i, x);
    }
    position.needsUpdate = true;
    (pts.material as THREE.PointsMaterial).opacity = 0.25 + storm * 0.55;
  });
  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial color="#e2c08f" size={0.06} transparent opacity={0.3} depthWrite={false} />
    </points>
  );
}

function Controller() {
  const glow = useRef<THREE.PointLight>(null);
  const { node, rig } = useController((role, source) => {
    if (role === "lightbar") return new THREE.MeshLambertMaterial({ color: "#06080f", emissive: new THREE.Color(SIGNAL), emissiveIntensity: 0, flatShading: true, onBeforeCompile: snap } as THREE.MeshLambertMaterialParameters);
    if (role === "symbol") return new THREE.MeshLambertMaterial({ color: source.color, flatShading: true, onBeforeCompile: snap } as THREE.MeshLambertMaterialParameters);
    // scuffed by the dust: a warm dark grey rather than clean black
    return new THREE.MeshLambertMaterial({ color: role === "shell" ? "#3a3632" : "#2b2825", flatShading: true, onBeforeCompile: snap } as THREE.MeshLambertMaterialParameters);
  });
  useFrame((state) => {
    const level = blendAt(wasteland.at, N, (i) => LOGS[i].bar);
    // the first charge flickers before it holds
    const flicker = level > 0 && level < 0.6 && Math.sin(state.clock.elapsedTime * 23) > 0.3 ? 0.4 : 1;
    lightBar(rig.current, 3 * level * flicker);
    if (glow.current) glow.current.intensity = 6 * level * flicker;
  });
  return (
    <group position={[0, REST, 0]} rotation={[0, 0.35, 0]}>
      <group scale={0.8}>{node}</group>
      <pointLight ref={glow} color={SIGNAL} position={[0, 0.05, -0.55]} distance={5} decay={1.6} intensity={0} />
    </group>
  );
}

const CLEAR_SKY = new THREE.Color(DUST);
const STORM_SKY = new THREE.Color(STORM);

/** Fog and sky share one colour: dusty at noon, closing in brown during the storm. */
function Atmosphere() {
  useFrame((state) => {
    const s = blendAt(wasteland.at, N, (i) => LOGS[i].storm);
    const scene = state.scene;
    if (!(scene.fog instanceof THREE.Fog)) scene.fog = new THREE.Fog(DUST, 10, 60);
    const fog = scene.fog as THREE.Fog;
    fog.color.copy(CLEAR_SKY).lerp(STORM_SKY, s);
    fog.near = THREE.MathUtils.lerp(10, 0.5, s);
    fog.far = THREE.MathUtils.lerp(60, 9, s);
    if (scene.background instanceof THREE.Color) scene.background.copy(fog.color);
    else scene.background = fog.color.clone();
  });
  return null;
}

function Director({ still }: { still: React.RefObject<boolean> }) {
  useOrbitCamera(
    wasteland,
    LOGS.map((l) => l.shot),
    [0, REST, 0],
    still,
    2.2,
  );
  return null;
}

export default function WastelandScene() {
  const still = useStillRef();
  const [dpr] = useState(() => Math.min(1, PIXELS_ACROSS / window.innerWidth));
  return (
    <Canvas
      dpr={dpr}
      flat
      camera={{ position: [4, 3, 9], fov: 40, near: 0.1, far: 120 }}
      gl={{ antialias: false }}
      aria-label="A low-poly wasteland of dunes and ruined towers; a DualShock 4 lies on a concrete slab beside a scrap solar panel, its light bar glowing blue"
      role="img"
    >
      <Atmosphere />
      <hemisphereLight args={["#f3d2a2", "#5a3a24", 1.1]} />
      <directionalLight position={[-6, 9, 4]} intensity={2.2} color="#ffe2b0" />
      <mesh position={[-10, 9, -40]}>
        <circleGeometry args={[3.2, 10]} />
        <meshBasicMaterial color="#fff1cf" fog={false} />
      </mesh>
      <Ground />
      <mesh position={[0, SLAB_TOP / 2, 0]} rotation={[0, 0.2, 0.02]}>
        <boxGeometry args={[2.4, SLAB_TOP, 1.7]} />
        <meshLambertMaterial color="#8a8379" flatShading onBeforeCompile={snap} />
      </mesh>
      <Ruins />
      <Pylons />
      <Wreck />
      <DeadTree position={[4.5, 0, 2.5]} />
      <DeadTree position={[-7, 0, -4]} />
      <Solar />
      <Survivors />
      <Dust still={still} />
      <Suspense fallback={null}>
        <Controller />
      </Suspense>
      <Director still={still} />
    </Canvas>
  );
}
