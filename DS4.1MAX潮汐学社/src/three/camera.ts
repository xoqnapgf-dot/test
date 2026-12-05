import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { FILM_DURATION } from "../data/chapters";

export type CameraMode = "cinematic" | "orbit" | "walk";

type Key = {
  t: number;
  p: [number, number, number];
  tg: [number, number, number];
  fov: number;
  roll?: number;
};

const KEYS: Key[] = [
  { t: 0.0, p: [64, 13.5, 104], tg: [-2, 8.2, 0], fov: 30, roll: -0.002 },
  { t: 0.055, p: [56, 9.5, 92], tg: [-1, 8.2, 0], fov: 31, roll: 0.001 },
  { t: 0.11, p: [58, 10.0, 92], tg: [0, 8.0, 0], fov: 31, roll: 0.002 },
  { t: 0.16, p: [30, 4.6, 74], tg: [0, 7.8, 0], fov: 33, roll: 0 },
  { t: 0.21, p: [14, 9.0, 86], tg: [0, 8.2, 0], fov: 31, roll: -0.002 },
  { t: 0.28, p: [-44, 26.0, 104], tg: [-4, 8.2, 0], fov: 28, roll: 0.002 },
  { t: 0.35, p: [-78, 20.0, 74], tg: [-8, 7.8, 0], fov: 29, roll: -0.002 },
  { t: 0.42, p: [-64, 32.0, 52], tg: [-4, 8.2, 0], fov: 28, roll: 0 },
  { t: 0.49, p: [-6, 38.0, 82], tg: [0, 8.4, 0], fov: 27, roll: 0.002 },
  { t: 0.56, p: [70, 22.0, 64], tg: [14, 7.2, 0], fov: 29, roll: 0 },
  { t: 0.62, p: [62, 11.0, 42], tg: [22, 6.8, 2], fov: 33, roll: -0.002 },
  { t: 0.675, p: [34, 6.0, 46], tg: [4, 6.8, 3], fov: 36, roll: 0 },
  { t: 0.72, p: [18, 4.6, 38], tg: [0, 6.0, 4], fov: 39, roll: 0.002 },
  { t: 0.76, p: [1.2, 3.0, 18.0], tg: [-2, 5.4, 2], fov: 43, roll: 0 },
  { t: 0.795, p: [-1.4, 3.1, 10.2], tg: [-9, 5.8, -3], fov: 44, roll: -0.002 },
  { t: 0.825, p: [-4.6, 4.2, 6.4], tg: [-13, 6.2, -4], fov: 43, roll: 0.002 },
  { t: 0.865, p: [-18, 3.4, 14], tg: [3, 6.0, 3], fov: 41, roll: 0 },
  { t: 0.91, p: [-26, 8.4, 40], tg: [0, 7.6, 4], fov: 36, roll: 0 },
  { t: 0.95, p: [-18, 4.0, 44], tg: [0, 6.8, 2], fov: 37, roll: 0.002 },
  { t: 0.98, p: [30, 12.0, 92], tg: [-1, 8.4, 0], fov: 31, roll: 0 },
  { t: 1.0, p: [86, 28.0, 132], tg: [-2, 8.8, 0], fov: 27, roll: 0 },
];

function catmull(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

export function sampleCamera(time: number) {
  const u = THREE.MathUtils.clamp(time / FILM_DURATION, 0, 1);
  let i = 0;
  for (let k = 0; k < KEYS.length - 1; k++) {
    if (u >= KEYS[k].t && u <= KEYS[k + 1].t) {
      i = k;
      break;
    }
    if (u > KEYS[KEYS.length - 1].t) i = KEYS.length - 2;
  }
  const k0 = KEYS[i];
  const k1 = KEYS[i + 1];
  const before = KEYS[Math.max(0, i - 1)];
  const after = KEYS[Math.min(KEYS.length - 1, i + 2)];
  const localRaw = (u - k0.t) / Math.max(1e-6, k1.t - k0.t);
  const local = localRaw * localRaw * (3 - 2 * localRaw);
  const p = new THREE.Vector3(
    catmull(before.p[0], k0.p[0], k1.p[0], after.p[0], local),
    catmull(before.p[1], k0.p[1], k1.p[1], after.p[1], local),
    catmull(before.p[2], k0.p[2], k1.p[2], after.p[2], local),
  );
  const target = new THREE.Vector3(
    catmull(before.tg[0], k0.tg[0], k1.tg[0], after.tg[0], local),
    catmull(before.tg[1], k0.tg[1], k1.tg[1], after.tg[1], local),
    catmull(before.tg[2], k0.tg[2], k1.tg[2], after.tg[2], local),
  );
  const fov = THREE.MathUtils.lerp(k0.fov, k1.fov, local);
  const roll = THREE.MathUtils.lerp(k0.roll ?? 0, k1.roll ?? 0, local);
  return { position: p, target, fov, roll };
}

export class CameraRig {
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  mode: CameraMode = "cinematic";
  private dom: HTMLElement;
  private smoothPos = new THREE.Vector3(62, 11.5, 68);
  private smoothTarget = new THREE.Vector3(0, 7, 2);
  private pointer = new THREE.Vector2();
  private drag = { active: false, x: 0, y: 0 };
  private keys = new Set<string>();
  private yaw = 0;
  private pitch = 0;
  initialized = false;
  private listeners: (() => void)[] = [];

  constructor(camera: THREE.PerspectiveCamera, dom: HTMLElement) {
    this.camera = camera;
    this.dom = dom;
    this.controls = new OrbitControls(camera, dom);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.minDistance = 7;
    this.controls.maxDistance = 170;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minPolarAngle = 0.08;
    this.controls.target.set(0, 6, 0);
    this.controls.enabled = false;
    this.controls.update();

    const onMove = (e: PointerEvent) => {
      const rect = this.dom.getBoundingClientRect();
      this.pointer.set(
        (e.clientX - rect.left) / Math.max(1, rect.width) * 2 - 1,
        (e.clientY - rect.top) / Math.max(1, rect.height) * 2 - 1,
      );
      if (this.mode === "walk" && this.drag.active) {
        this.yaw -= (e.clientX - this.drag.x) * 0.0032;
        this.pitch -= (e.clientY - this.drag.y) * 0.0028;
        this.pitch = THREE.MathUtils.clamp(this.pitch, -1.35, 1.3);
        this.drag.x = e.clientX;
        this.drag.y = e.clientY;
      }
    };
    const onDown = (e: PointerEvent) => {
      if (this.mode !== "walk") return;
      if (e.button === 0 && e.target === this.dom) {
        this.drag.active = true;
        this.drag.x = e.clientX;
        this.drag.y = e.clientY;
        this.dom.setPointerCapture?.(e.pointerId);
      }
    };
    const onUp = (e: PointerEvent) => {
      this.drag.active = false;
      this.dom.releasePointerCapture?.(e.pointerId);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (this.mode !== "walk") return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "q", "e", "shift", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        this.keys.add(k);
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      this.keys.delete(e.key.toLowerCase());
    };
    window.addEventListener("pointermove", onMove);
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    this.listeners.push(
      () => window.removeEventListener("pointermove", onMove),
      () => dom.removeEventListener("pointerdown", onDown),
      () => window.removeEventListener("pointerup", onUp),
      () => window.removeEventListener("keydown", onKeyDown),
      () => window.removeEventListener("keyup", onKeyUp),
    );
  }

  setMode(mode: CameraMode, filmTime: number) {
    this.mode = mode;
    this.controls.enabled = mode === "orbit";
    if (mode === "orbit") {
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      const t = this.camera.position.clone().addScaledVector(dir, 26);
      t.y = THREE.MathUtils.clamp(t.y, 2, 9);
      this.controls.target.copy(t);
      this.controls.update();
    } else if (mode === "walk") {
      const e = new THREE.Euler().setFromQuaternion(this.camera.quaternion, "YXZ");
      this.yaw = e.y;
      this.pitch = e.x;
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      this.controls.target.copy(this.camera.position.clone().addScaledVector(dir, 10));
    } else {
      const sample = sampleCamera(filmTime);
      this.smoothPos.copy(sample.position);
      this.smoothTarget.copy(sample.target);
    }
  }

  update(dt: number, elapsed: number, filmTime: number) {
    if (this.mode === "orbit") {
      this.controls.update();
      return;
    }
    if (this.mode === "walk") {
      const euler = new THREE.Euler(this.pitch, this.yaw, 0, "YXZ");
      this.camera.quaternion.setFromEuler(euler);
      const speed = (this.keys.has("shift") ? 24 : 10) * Math.min(0.05, dt);
      const forward = new THREE.Vector3(0, 0, -1).applyEuler(euler);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3(1, 0, 0).applyEuler(euler);
      right.y = 0;
      right.normalize();
      if (this.keys.has("w") || this.keys.has("arrowup")) this.camera.position.addScaledVector(forward, speed);
      if (this.keys.has("s") || this.keys.has("arrowdown")) this.camera.position.addScaledVector(forward, -speed);
      if (this.keys.has("d") || this.keys.has("arrowright")) this.camera.position.addScaledVector(right, speed);
      if (this.keys.has("a") || this.keys.has("arrowleft")) this.camera.position.addScaledVector(right, -speed);
      if (this.keys.has("e")) this.camera.position.y += speed;
      if (this.keys.has("q")) this.camera.position.y -= speed;
      this.camera.position.y = THREE.MathUtils.clamp(this.camera.position.y, 0.8, 60);
      this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -220, 220);
      this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -180, 280);
      this.camera.fov = 52;
      this.camera.updateProjectionMatrix();
      return;
    }

    const sample = sampleCamera(filmTime);
    const damp = this.initialized ? 1 - Math.exp(-dt * 4.6) : 1;
    this.initialized = true;
    this.smoothPos.lerp(sample.position, damp);
    this.smoothTarget.lerp(sample.target, damp);
    const drift = new THREE.Vector3(
      Math.sin(elapsed * 0.23) * 0.09 + this.pointer.x * 0.22,
      Math.sin(elapsed * 0.31 + 1) * 0.06 - this.pointer.y * 0.1,
      Math.cos(elapsed * 0.19) * 0.08,
    );
    this.camera.position.copy(this.smoothPos).add(drift);
    const aim = this.smoothTarget.clone();
    aim.x += this.pointer.x * 0.7;
    aim.y += -this.pointer.y * 0.45;
    this.camera.up.set(Math.sin(sample.roll), Math.cos(sample.roll), 0);
    this.camera.lookAt(aim);
    if (Math.abs(this.camera.fov - sample.fov) > 0.01) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, sample.fov, damp);
      this.camera.updateProjectionMatrix();
    }
  }

  heading() {
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    return (Math.atan2(dir.x, -dir.z) * 180) / Math.PI;
  }

  dispose() {
    this.listeners.forEach((fn) => fn());
    this.controls.dispose();
  }
}
