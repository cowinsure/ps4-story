"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Center, useGLTF } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CHAPTERS, type Pose } from "@/story/chapters";
import { progress } from "@/story/progress";

const MODEL = "/models/ds4.glb";
const SCALE = 10; // the model is in metres (0.163 m long); 10× makes it 1.63 scene units
const INK = "#111111";
const PRESS_DEPTH = 0.0016; // metres, how far a face button travels

// Three flat bands of light: the comic "print" look instead of smooth shading.
function toonRamp() {
  const data = new Uint8Array([45, 45, 45, 255, 120, 120, 120, 255, 255, 255, 255, 255]);
  const texture = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

// Inverted hull: a slightly inflated back-face copy drawn in black reads as an ink contour.
function inkMaterial(thickness: number) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { thickness: { value: thickness }, color: { value: new THREE.Color(INK) } },
    vertexShader: `
      uniform float thickness;
      void main() {
        vec3 p = position + normalize(normal) * thickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 color;
      void main() { gl_FragColor = vec4(color, 1.0); }`,
  });
}

type Rig = {
  bar: THREE.MeshToonMaterial | null;
  buttons: Record<string, { mesh: THREE.Object3D; rest: number }>;
};

function Controller() {
  const { scene } = useGLTF(MODEL);
  const rig = useRef<Rig>({ bar: null, buttons: {} });
  const model = useMemo(() => scene.clone(true), [scene]);

  useLayoutEffect(() => {
    const ramp = toonRamp();
    const ink = inkMaterial(0.00045);
    const meshes: THREE.Mesh[] = [];
    model.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) meshes.push(child as THREE.Mesh);
    });
    for (const mesh of meshes) {
      const source = mesh.material as THREE.MeshStandardMaterial;
      const toon = new THREE.MeshToonMaterial({ color: source.color.clone(), gradientMap: ramp, name: source.name });
      if (source.name === "MAT_LightBar") {
        toon.color.set("#0b1640");
        toon.emissive.set("#000000");
        rig.current.bar = toon;
      } else if (source.emissiveIntensity > 0 && source.emissive.getHex() !== 0) {
        // the coloured symbols on the face buttons stay saturated, like printed spot colour
        toon.emissive.copy(source.emissive).multiplyScalar(0.35);
      } else {
        // black plastic, inked: near-black shadows, a cool grey highlight band on the lit side
        toon.color.setRGB(0.1, 0.11, 0.135);
      }
      mesh.material = toon;
      const hull = new THREE.Mesh(mesh.geometry, ink);
      hull.name = `${mesh.name}-ink`;
      hull.raycast = () => {};
      mesh.add(hull);
    }
    for (const name of ["Triangle", "Circle", "Cross", "Square"]) {
      const node = model.getObjectByName(`Button_${name}`);
      if (node) rig.current.buttons[name] = { mesh: node, rest: node.position.y };
    }
  }, [model]);

  const clock = useRef(0);
  const barColor = useMemo(() => new THREE.Color(), []);
  const target = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    clock.current += dt;
    const { at, cover } = progress;
    const index = Math.min(CHAPTERS.length - 1, Math.max(0, Math.round(at)));
    const chapter = CHAPTERS[index];

    // light bar: off on the cover, then the chapter's colour (breathing while it charges)
    let level = cover ? 0 : 1;
    if (chapter.breathe) level *= 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(clock.current * 2.1));
    target.set(chapter.bar ?? "#000000").multiplyScalar(level * 2.2);
    barColor.lerp(target, 1 - Math.exp(-dt * 6));
    if (rig.current.bar) rig.current.bar.emissive.copy(barColor);

    // face buttons: pressed one after another on the "choices" page
    const order = chapter.press ?? [];
    const beat = Math.floor(clock.current / 0.42);
    for (const [name, { mesh, rest }] of Object.entries(rig.current.buttons)) {
      const down = order.length > 0 && order[beat % order.length] === name && clock.current % 0.42 < 0.2;
      const goal = rest - (down ? PRESS_DEPTH : 0);
      mesh.position.y += (goal - mesh.position.y) * (1 - Math.exp(-dt * 30));
    }
  });

  return (
    <group rotation={[0, -Math.PI / 2, 0]} scale={SCALE}>
      <Center>
        <primitive object={model} />
      </Center>
    </group>
  );
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const quat = (r: Pose["rotation"]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], "YXZ"));
const POSES = CHAPTERS.map((c) => ({ q: quat(c.pose.rotation), p: new THREE.Vector3(...c.pose.position), d: c.pose.distance }));
const COVER = { q: quat([0.55, 0.45, 0]), p: new THREE.Vector3(0, -0.1, 0), d: 3.3 };

function Stage() {
  const group = useRef<THREE.Group>(null);
  const still = useRef(false);
  const target = useRef({ q: new THREE.Quaternion(), p: new THREE.Vector3(), d: 3 });
  useLayoutEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      still.current = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const camera = state.camera;
    const goal = target.current;
    const { at, cover } = progress;
    if (cover) {
      goal.q.copy(COVER.q);
      goal.p.copy(COVER.p);
      goal.d = COVER.d;
    } else {
      const i = Math.min(CHAPTERS.length - 2, Math.max(0, Math.floor(at)));
      const t = smooth(Math.min(1, Math.max(0, at - i)));
      goal.q.slerpQuaternions(POSES[i].q, POSES[i + 1].q, t);
      goal.p.lerpVectors(POSES[i].p, POSES[i + 1].p, t);
      goal.d = POSES[i].d + (POSES[i + 1].d - POSES[i].d) * t;
    }
    const k = still.current ? 1 : 1 - Math.exp(-dt * 4.5);
    g.quaternion.slerp(goal.q, k);
    g.position.lerp(goal.p, k);
    const narrow = state.size.width < state.size.height;
    const distance = goal.d * (narrow ? 1.55 : 1);
    camera.position.z += (distance - camera.position.z) * k;
    camera.lookAt(0, 0, 0);

    // rumble: the whole controller shakes, strongest at the middle of its page
    const chapter = CHAPTERS[Math.min(CHAPTERS.length - 1, Math.max(0, Math.round(at)))];
    const centred = 1 - Math.min(1, Math.abs(at - Math.round(at)) * 2.5);
    const shake = cover || still.current ? 0 : (chapter.rumble ?? 0) * centred * 0.012;
    g.position.x += (Math.random() - 0.5) * shake;
    g.position.y += (Math.random() - 0.5) * shake;
  });

  return (
    <group ref={group}>
      <Controller />
    </group>
  );
}

export default function Scene() {
  return (
    <Canvas
      className="scene"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 3.3], fov: 32, near: 0.05, far: 50 }}
      gl={{ antialias: true, alpha: true }}
      aria-label="A 3D DualShock 4 controller drawn in a comic-book style, turning as you scroll"
      role="img"
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[-2.5, 4, 3]} intensity={2.6} />
      <directionalLight position={[3, 1.5, -3]} intensity={1.2} />
      <Suspense fallback={null}>
        <Stage />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL);
