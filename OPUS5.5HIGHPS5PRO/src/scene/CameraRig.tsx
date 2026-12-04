import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitImpl } from "three-stdlib";
import { useTimeline, smoothstep, clamp } from "../core/timeline";

type Key = { t: number; p: [number, number, number]; l: [number, number, number]; fov: number; f?: [number, number, number]; hold?: boolean };

/* shot list – see the camera script in README */
const KEYS: Key[] = [
  { t: 0, p: [4.3, 3.4, 4.4], l: [2.6, 2.9, 0.3], fov: 26, f: [2.95, 2.9, 0.4], hold: true },
  { t: 2.2, p: [3.6, 3.6, 7.6], l: [1.1, 2.8, 0], fov: 30, f: [2.2, 2.8, 0] },
  { t: 4.5, p: [0.9, 3.6, 9.8], l: [0, 2.75, 0], fov: 32, f: [0, 2.7, 0] },
  { t: 6.6, p: [2.2, 3.6, 5.6], l: [0, 2.75, 0.2], fov: 33, f: [0, 2.8, 0.3] },
  { t: 8.6, p: [2.6, 5.0, 4.6], l: [0, 2.8, 0], fov: 33, f: [0, 2.9, 0.2] },
  { t: 10.4, p: [4.8, 3.2, 5.2], l: [0, 2.6, 0], fov: 32, f: [0, 2.6, 0.4] },
  { t: 12.4, p: [5.4, 3.4, 3.6], l: [0.3, 2.75, 0], fov: 32, f: [0.6, 2.7, 0.3] },
  { t: 14.6, p: [6.2, 3.7, 6.6], l: [0, 2.6, 0], fov: 32, f: [0.3, 2.6, 0] },
  { t: 16.8, p: [2.0, 2.8, 7.5], l: [0, 2.4, 0], fov: 32, f: [0, 2.4, 0.6] },
  { t: 19.0, p: [-3.6, 1.2, 6.6], l: [0, 1.75, 0], fov: 32, f: [0, 1.8, 0.4] },
  { t: 20.6, p: [-1.4, 1.8, 8.6], l: [1.2, 1.4, 1.0], fov: 34, f: [0.2, 1.6, 0.4] },
  { t: 22.4, p: [3.6, 1.7, 7.6], l: [3.0, 0.7, 2.6], fov: 32, f: [3.1, 0.6, 2.6] },
  { t: 24.0, p: [5.0, 1.55, 5.5], l: [2.35, 0.3, 2.0], fov: 30, f: [2.3, 0.3, 2.05] },
  { t: 25.6, p: [3.85, 1.95, 4.3], l: [2.3, 0.28, 2.05], fov: 28, f: [2.45, 0.32, 2.0] },
  { t: 27.3, p: [3.5, 1.5, 4.6], l: [2.0, 0.4, 1.6], fov: 30, f: [2.3, 0.3, 2.05] },
  { t: 29.2, p: [1.4, 1.9, 6.6], l: [0.4, 1.9, 0], fov: 32, f: [0.1, 1.9, 1.1] },
  { t: 30.6, p: [0.8, 2.3, 8.6], l: [0.0, 2.4, -1.5], fov: 32, f: [0, 2.2, 1.0] },
  { t: 33.0, p: [-1.2, 3.6, 11.8], l: [0, 3.9, -3.0], fov: 33, f: [0, 3.0, -2.0] },
  { t: 36.8, p: [-2.8, 4.8, 13.6], l: [0, 4.5, -4.4], fov: 32, f: [0, 4.5, -4.4] },
  { t: 39.5, p: [-3.1, 5.0, 11.0], l: [0, 4.55, -4.4], fov: 30, f: [0, 4.55, -4.4] },
  { t: 42.5, p: [-3.0, 3.8, 10.6], l: [0.3, 3.3, -2], fov: 32, f: [0, 2.4, 0] },
  { t: 45.5, p: [-5.8, 2.4, 7.0], l: [0.6, 2.0, 0], fov: 32, f: [0, 2.1, 0.4] },
  { t: 48.5, p: [-3.6, 4.6, 9.4], l: [0.6, 2.4, -0.4], fov: 32, f: [0.2, 2.2, 0.3] },
  { t: 52, p: [-5.2, 3.0, 8.8], l: [0.6, 2.3, 0], fov: 33, f: [0.2, 2.2, 0.3], hold: true },
];

/** shared with the DOF effect */
export const camShared = { focus: new THREE.Vector3(0, 2, 0), focusDist: 8 };

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
function hermite(t: number, field: "p" | "l" | "f", out: THREE.Vector3) {
  const n = KEYS.length;
  if (t <= KEYS[0].t) return out.fromArray(KEYS[0][field] ?? KEYS[0].l);
  if (t >= KEYS[n - 1].t) return out.fromArray(KEYS[n - 1][field] ?? KEYS[n - 1].l);
  let i = 0;
  while (i < n - 2 && t > KEYS[i + 1].t) i++;
  const k0 = KEYS[Math.max(0, i - 1)], k1 = KEYS[i], k2 = KEYS[i + 1], k3 = KEYS[Math.min(n - 1, i + 2)];
  const g = (k: Key, v: THREE.Vector3) => v.fromArray(k[field] ?? k.l);
  const P0 = g(k0, _a), P1 = g(k1, _b), P2 = g(k2, _c), P3 = g(k3, _d);
  const h = k2.t - k1.t;
  const u = (t - k1.t) / h;
  // time‑aware tangents (C1 continuous in time); holds have zero velocity
  const m1 = k1.hold ? new THREE.Vector3() : P2.clone().sub(P0).multiplyScalar(h / Math.max(1e-3, k2.t - k0.t));
  const m2 = k2.hold ? new THREE.Vector3() : P3.clone().sub(P1).multiplyScalar(h / Math.max(1e-3, k3.t - k1.t));
  const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return out
    .copy(P1).multiplyScalar(h00)
    .addScaledVector(m1, h10)
    .addScaledVector(P2, h01)
    .addScaledVector(m2, h11);
}
function fovAt(t: number) {
  const n = KEYS.length;
  if (t <= KEYS[0].t) return KEYS[0].fov;
  if (t >= KEYS[n - 1].t) return KEYS[n - 1].fov;
  let i = 0;
  while (i < n - 2 && t > KEYS[i + 1].t) i++;
  return KEYS[i].fov + (KEYS[i + 1].fov - KEYS[i].fov) * smoothstep(KEYS[i].t, KEYS[i + 1].t, t);
}

export function CameraRig() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const controls = useRef<OrbitImpl>(null);
  const free = useTimeline((s) => s.free);
  const blend = useRef(1);
  const fromPos = useRef(new THREE.Vector3());
  const fromTgt = useRef(new THREE.Vector3());
  const pos = useRef(new THREE.Vector3());
  const tgt = useRef(new THREE.Vector3());
  const lastTgt = useRef(new THREE.Vector3(0, 2.4, 0));

  useEffect(() => {
    if (free && controls.current) {
      controls.current.target.copy(lastTgt.current);
      controls.current.update();
    }
    if (!free) {
      // returning from free orbit → blend back onto the rail
      fromPos.current.copy(cam.position);
      fromTgt.current.copy(lastTgt.current);
      blend.current = 0;
    }
  }, [free, cam]);

  useFrame((_, dt) => {
    const t = useTimeline.getState().time;
    const aspect = size.width / size.height;
    if (free) {
      if (controls.current) {
        lastTgt.current.copy(controls.current.target);
        camShared.focus.copy(controls.current.target);
      }
      camShared.focusDist = cam.position.distanceTo(camShared.focus);
      return;
    }
    hermite(t, "p", pos.current);
    hermite(t, "l", tgt.current);
    hermite(t, "f", camShared.focus);
    // handheld micro drift (very subtle, keeps every frame alive)
    const n = 0.012;
    pos.current.x += Math.sin(t * 0.63) * n + Math.sin(t * 1.37) * n * 0.4;
    pos.current.y += Math.sin(t * 0.81 + 1.3) * n * 0.7;
    tgt.current.y += Math.sin(t * 0.52 + 0.4) * n * 0.4;

    // portrait / narrow screens: back off so the hero objects stay framed
    if (aspect < 1.5) {
      const k = clamp((1.5 - aspect) / 0.95, 0, 1);
      const dir = _a.copy(pos.current).sub(tgt.current);
      pos.current.copy(tgt.current).addScaledVector(dir, 1 + k * 0.85);
    }

    blend.current = Math.min(1, blend.current + dt / 1.2);
    const b = blend.current * blend.current * (3 - 2 * blend.current);
    if (b < 1) {
      pos.current.lerpVectors(fromPos.current, pos.current, b);
      tgt.current.lerpVectors(fromTgt.current, tgt.current, b);
    }
    cam.position.copy(pos.current);
    cam.lookAt(tgt.current);
    lastTgt.current.copy(tgt.current);
    const fov = fovAt(t);
    const wanted = aspect < 1.5 ? fov * (1 + clamp((1.5 - aspect) / 0.95, 0, 1) * 0.25) : fov;
    if (Math.abs(cam.fov - wanted) > 0.01) {
      cam.fov = wanted;
      cam.updateProjectionMatrix();
    }
    camShared.focusDist = cam.position.distanceTo(camShared.focus);
  });

  return free ? (
    <OrbitControls
      ref={controls as never}
      enableDamping
      dampingFactor={0.06}
      minDistance={3}
      maxDistance={18}
      maxPolarAngle={Math.PI / 2 - 0.04}
      autoRotate
      autoRotateSpeed={0.35}
      makeDefault
    />
  ) : null;
}
