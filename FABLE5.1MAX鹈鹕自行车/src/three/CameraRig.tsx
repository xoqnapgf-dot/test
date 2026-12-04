import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { rig, useApp } from "../state";

export interface Shot {
  name: string;
  zh: string;
  from: [number, number, number];
  to: [number, number, number];
  look: [number, number, number];
  lookTo?: [number, number, number];
  head?: boolean;
  dur: number;
  fov: number;
}

export const SHOTS: Shot[] = [
  { name: "Hero tracking", zh: "主镜头 · 侧面跟拍", from: [-0.7, 0.95, 3.7], to: [0.5, 1.05, 3.3], look: [0.1, 0.9, 0], lookTo: [0.15, 0.95, 0], dur: 9, fov: 38 },
  { name: "Low front quarter", zh: "低机位 · 前侧", from: [3.7, 0.35, 1.9], to: [3.0, 0.6, 2.3], look: [0.1, 0.85, 0], dur: 7, fov: 40 },
  { name: "Portrait", zh: "特写 · 面部", from: [1.3, 1.6, 1.0], to: [1.1, 1.5, 1.2], look: [0, -0.02, 0], head: true, dur: 7, fov: 30 },
  { name: "Pedal cam", zh: "踏板机位", from: [1.05, 0.3, 1.25], to: [0.7, 0.36, 1.35], look: [0.0, 0.42, 0.05], dur: 6, fov: 42 },
  { name: "Sun side", zh: "顺光 · 海侧高机位", from: [2.7, 1.9, -2.7], to: [1.8, 1.55, -3.1], look: [0, 0.85, 0], dur: 8, fov: 38 },
  { name: "Wide sunset", zh: "大全景 · 落日", from: [2.4, 1.45, 5.4], to: [-1.4, 1.2, 4.7], look: [0.0, 1.0, -1.5], dur: 9, fov: 46 },
  { name: "Rear quarter", zh: "后侧 45°", from: [-2.9, 1.15, 2.3], to: [-2.4, 1.0, 2.8], look: [0.1, 0.9, 0], dur: 7, fov: 40 },
  { name: "Wheel level", zh: "车轮高度", from: [-1.7, 0.26, 2.0], to: [-2.0, 0.32, 1.6], look: [-0.2, 0.42, 0], dur: 6, fov: 45 },
];

export const PRESETS: { key: string; label: string; pos: [number, number, number]; target: [number, number, number] }[] = [
  { key: "side", label: "侧面", pos: [0.2, 1.0, 3.6], target: [0.1, 0.9, 0] },
  { key: "front", label: "正面", pos: [3.6, 1.1, 0.9], target: [0.2, 0.9, 0] },
  { key: "face", label: "面部", pos: [1.3, 1.6, 1.0], target: [0.4, 1.45, 0] },
  { key: "rear", label: "后方", pos: [-3.2, 1.2, 1.4], target: [0, 0.9, 0] },
  { key: "top", label: "俯视", pos: [1.2, 4.2, 1.8], target: [0, 0.6, 0] },
  { key: "pedal", label: "踏板", pos: [0.9, 0.35, 1.3], target: [0, 0.42, 0.05] },
];

const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

export function CameraRig() {
  const controls = useRef<OrbitControlsImpl>(null);
  const st = useRef({
    idx: -1,
    start: 0,
    flyId: 0,
    fly: null as null | { from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; tTo: THREE.Vector3; start: number },
  }).current;
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() }), []);

  useFrame((state, dt) => {
    const app = useApp.getState();
    const cam = state.camera as THREE.PerspectiveCamera;
    const c = controls.current;
    const e = state.clock.elapsedTime;

    if (app.cameraMode === "cinematic") {
      if (st.idx !== app.shotIndex) {
        st.idx = app.shotIndex;
        st.start = e;
      }
      const shot = SHOTS[((st.idx % SHOTS.length) + SHOTS.length) % SHOTS.length];
      const local = e - st.start;
      if (local > shot.dur) {
        useApp.setState({ shotIndex: st.idx + 1 });
        return;
      }
      const u = ease(THREE.MathUtils.clamp(local / shot.dur, 0, 1));
      tmp.pos.fromArray(shot.from).lerp(tmp.a.fromArray(shot.to), u);
      if (shot.head) tmp.look.copy(rig.headWorld).add(tmp.a.fromArray(shot.look));
      else tmp.look.fromArray(shot.look).lerp(tmp.b.fromArray(shot.lookTo ?? shot.look), u);
      // subtle handheld drift
      tmp.pos.x += Math.sin(e * 0.9) * 0.012 + Math.sin(e * 2.3 + 1) * 0.004;
      tmp.pos.y += Math.sin(e * 1.3 + 2) * 0.008;
      tmp.pos.z += Math.cos(e * 0.7) * 0.01;
      tmp.look.y += Math.sin(e * 1.1) * 0.004;
      tmp.look.x += Math.cos(e * 0.8) * 0.004;
      cam.position.copy(tmp.pos);
      if (c) c.target.copy(tmp.look);
      cam.lookAt(tmp.look);
      cam.fov = THREE.MathUtils.damp(cam.fov, shot.fov, local < 0.05 ? 1000 : 4, dt);
      cam.updateProjectionMatrix();
    } else {
      const f = app.flyTo;
      if (f && f.id !== st.flyId) {
        st.flyId = f.id;
        st.fly = {
          from: cam.position.clone(),
          to: new THREE.Vector3().fromArray(f.pos),
          tFrom: c ? c.target.clone() : new THREE.Vector3(),
          tTo: new THREE.Vector3().fromArray(f.target),
          start: e,
        };
      }
      if (st.fly) {
        const u = THREE.MathUtils.clamp((e - st.fly.start) / 1.4, 0, 1);
        const k = ease(u);
        cam.position.lerpVectors(st.fly.from, st.fly.to, k);
        if (c) {
          c.target.lerpVectors(st.fly.tFrom, st.fly.tTo, k);
          cam.lookAt(c.target);
        }
        if (u >= 1) st.fly = null;
      }
      if (Math.abs(cam.fov - 40) > 0.01) {
        cam.fov = THREE.MathUtils.damp(cam.fov, 40, 4, dt);
        cam.updateProjectionMatrix();
      }
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={0.6}
      maxDistance={18}
      maxPolarAngle={Math.PI / 2 - 0.02}
      target={[0.1, 0.9, 0]}
      onStart={() => {
        st.fly = null;
        const s = useApp.getState();
        if (s.cameraMode !== "orbit") s.set({ cameraMode: "orbit" });
      }}
    />
  );
}
