// Director: 12 shots, each a pure function of film time. Camera state also drives audio spatialisation.
import * as THREE from 'three';
import { clamp, lerp, easeInOut, easeOut, seg, smooth, noise1, fbm1, mix } from './math';
import { warp, carX, carLift, S_STOP, S_GO, GANTRY_X, tau } from './timeline';
import { crewPose } from './choreo';

const V3 = THREE.Vector3;

export interface CamState {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  roll: number;
  focus: number; // metres
  aperture: number; // 0 = pin-sharp .. 1 = very shallow
  shake: number;
  zoomBlur: number; // radial streak (speed)
}
export interface ShotDef {
  id: string;
  name: string;
  t0: number;
  t1: number;
}
export const SHOTS: ShotDef[] = [
  { id: 'A', name: 'PIT LANE · NIGHT', t0: 0, t1: 2.4 },
  { id: 'B', name: 'INBOUND · 80 KM/H', t0: 2.4, t1: 4.4 },
  { id: 'C', name: 'BRAKING ZONE', t0: 4.4, t1: 6.6 },
  { id: 'D', name: 'GUN ON NUT', t0: 6.6, t1: 9.0 },
  { id: 'E', name: 'WHEEL OFF', t0: 9.0, t1: 11.0 },
  { id: 'F', name: 'OVERHEAD · NEW TYRES ON', t0: 11.0, t1: 12.6 },
  { id: 'G', name: 'TIGHTEN', t0: 12.6, t1: 14.4 },
  { id: 'H', name: 'HANDS UP', t0: 14.4, t1: 15.4 },
  { id: 'I', name: 'JACKS DOWN · LIGHTS', t0: 15.4, t1: 17.5 },
  { id: 'J', name: 'LAUNCH · DRIVER POV', t0: 17.5, t1: 19.95 },
  { id: 'K', name: 'EXIT', t0: 19.95, t1: 22.9 },
  { id: 'L', name: 'CREW', t0: 22.9, t1: 30.01 },
];
export const shotAt = (t: number) => SHOTS.find((s) => t >= s.t0 && t < s.t1) ?? SHOTS[SHOTS.length - 1];

// impact kicks (film time of key events -> decaying shake)
const KICKS: [number, number, number][] = [
  [6.18, 0.9, 5], // car stops
  [7.3, 0.25, 7], // gun bites
  [10.5, 0.35, 6], // old wheel hits the ground
  [16.5, 0.4, 6], // jacks drop
  [17.75, 1.0, 4], // launch
];
function kick(t: number) {
  let k = 0;
  for (const [t0, a, d] of KICKS) {
    const dt = t - t0;
    if (dt > 0 && dt < 2.5) k += a * Math.exp(-dt * d) * Math.sin(dt * 50);
  }
  return k;
}

const mk = (): CamState => ({ pos: new V3(), target: new V3(), fov: 35, roll: 0, focus: 5, aperture: 0, shake: 0, zoomBlur: 0 });
const out = mk();

function v(x: number, y: number, z: number) {
  return new V3(x, y, z);
}
function lerpV(a: THREE.Vector3, b: THREE.Vector3, k: number) {
  return a.clone().lerp(b, k);
}

export function cameraAt(t: number, state: CamState = out): CamState {
  const shot = shotAt(t);
  const u = clamp((t - shot.t0) / (shot.t1 - shot.t0));
  const s = warp(t);
  const cx = carX(s);
  const cs = state;
  cs.roll = 0;
  cs.aperture = 0.25;
  cs.shake = 0.25;
  cs.zoomBlur = 0;
  cs.fov = 35;
  switch (shot.id) {
    case 'A': {
      // ultra-low telephoto down the lane, headlights-less car emerging from the dark
      const e = easeInOut(u);
      cs.pos.set(lerp(21, 15.5, e), 0.32, lerp(1.6, 1.1, e));
      cs.target.set(lerp(-40, -26, e), 1.0, lerp(0.2, 0.3, e));
      cs.fov = lerp(17, 21, e);
      cs.focus = lerp(16, 30, smooth(seg(u, 0.35, 0.95)));
      cs.aperture = 0.55;
      cs.shake = 0.18;
      break;
    }
    case 'B': {
      // trackside whip: camera on pit-wall side, pans with the car as it rushes past
      cs.pos.set(-15.5, 0.62, 3.8);
      const lead = lerp(7, 3, easeInOut(u));
      cs.target.set(cx + lead * 0.4, 0.55, 0.0);
      cs.fov = lerp(30, 24, u);
      cs.focus = Math.max(3, cs.pos.distanceTo(new V3(cx, 0.5, 0)));
      cs.aperture = 0.3;
      cs.shake = 0.5;
      break;
    }
    case 'C': {
      // low wide at the nose: car stops, lens kisses the front wing
      const e = easeOut(u);
      cs.pos.set(lerp(8.6, 6.4, e), lerp(0.24, 0.3, e), lerp(1.3, 0.75, e));
      cs.target.set(lerp(cx * 0.0 + 1.2, 1.2, 1), lerp(0.42, 0.5, e), 0.0);
      cs.target.x = Math.max(cx + 1.2, -2) + (1 - e) * 0.0;
      cs.fov = lerp(38, 46, e);
      cs.focus = Math.max(2.5, cs.pos.distanceTo(new V3(cx + 2.9, 0.3, 0)));
      cs.aperture = 0.45;
      cs.shake = 0.35;
      break;
    }
    case 'D': {
      // macro: front-right gun meets the centre-lock nut while the car lifts
      const e = easeInOut(u);
      const lift = carLift(s);
      cs.pos.set(lerp(2.75, 2.45, e), lerp(0.5, 0.58, e) + lift, lerp(2.15, 1.85, e));
      cs.target.set(1.75, 0.34 + lift, 0.98);
      cs.fov = lerp(30, 24, e);
      cs.focus = cs.pos.distanceTo(cs.target);
      cs.aperture = 0.9;
      cs.shake = 0.15;
      break;
    }
    case 'E': {
      // front-right: handler drags the old wheel off, it drops and rolls toward lens
      const e = easeInOut(u);
      cs.pos.set(lerp(4.1, 3.7, e), lerp(0.55, 0.75, e), lerp(3.6, 3.15, e));
      cs.target.set(lerp(1.9, 2.5, e), 0.38, lerp(1.2, 1.5, e));
      cs.fov = lerp(30, 38, e);
      cs.focus = cs.pos.distanceTo(cs.target);
      cs.aperture = 0.55;
      cs.shake = 0.2;
      break;
    }
    case 'F': {
      // overhead crane: eight bodies, four wheels, one choreography
      const e = easeInOut(u);
      cs.pos.set(lerp(-1.5, 1.2, e), lerp(10.5, 8.2, e), lerp(2.4, 1.2, e));
      cs.target.set(0.1, 0.0, 0.1);
      cs.fov = lerp(40, 34, e);
      cs.roll = lerp(-0.12, 0.06, e);
      cs.focus = cs.pos.distanceTo(cs.target);
      cs.aperture = 0.2;
      cs.shake = 0.1;
      break;
    }
    case 'G': {
      // rear-right gun tightens the nut; slow arc around the wheel
      const e = easeInOut(u);
      const ang = lerp(-0.2, -0.75, e);
      const r = lerp(1.7, 1.45, e);
      cs.pos.set(-1.8 + Math.sin(ang) * r - 0.4, lerp(0.45, 0.6, e), 0.78 + Math.cos(ang) * r + 0.2);
      cs.target.set(-1.8, 0.4 + carLift(s), 0.95);
      cs.fov = lerp(27, 22, e);
      cs.focus = cs.pos.distanceTo(cs.target);
      cs.aperture = 0.85;
      cs.shake = 0.16;
      break;
    }
    case 'H': {
      // low front wide: all four hands go up, ready
      const e = easeInOut(u);
      cs.pos.set(lerp(5.6, 4.6, e), lerp(0.42, 0.62, e), lerp(0.6, 0.2, e));
      cs.target.set(0.2, lerp(0.85, 1.05, e), 0.0);
      cs.fov = lerp(40, 36, e);
      cs.focus = cs.pos.distanceTo(new V3(1.8, 0.9, 1.9));
      cs.aperture = 0.5;
      cs.shake = 0.2;
      break;
    }
    case 'I': {
      // floor-level: jacks release, car settles, then tilt up to the release lights
      const e = easeInOut(u);
      const tiltU = smooth(seg(u, 0.35, 0.9));
      cs.pos.set(lerp(0.3, 1.5, e), lerp(0.16, 0.5, smooth(seg(u, 0.3, 1))), lerp(3.4, 4.0, e));
      cs.target.set(lerp(0.3, GANTRY_X - 0.5, tiltU), lerp(0.22, 2.7, tiltU), lerp(0.4, 0.2, tiltU));
      cs.fov = lerp(30, 34, e);
      cs.focus = tiltU < 0.6 ? cs.pos.distanceTo(new V3(0.3, 0.2, 0.4)) : cs.pos.distanceTo(new V3(GANTRY_X, 2.7, 0));
      cs.aperture = 0.8;
      cs.shake = 0.14;
      break;
    }
    case 'J': {
      // driver POV over the halo: the world tears away
      const accel = smooth(seg(s, S_GO, S_GO + 1.3));
      cs.pos.set(cx - 0.04, 0.8 + carLift(s), 0);
      cs.target.set(cx + 12, 0.78 + carLift(s) + 0.2 - 0.25 * accel + 0.05, 0.02);
      cs.fov = lerp(66, 78, accel);
      cs.focus = 9;
      cs.aperture = 0.1;
      cs.shake = 0.5 + accel * 1.2;
      cs.zoomBlur = accel * 0.9;
      break;
    }
    case 'K': {
      // exit: static low camera down-lane, car blasts past and away, camera whips with it
      const px = 36;
      cs.pos.set(px, 0.55, 3.0);
      const lead = clamp((cx - (px - 14)) / 14, 0, 1.3);
      cs.target.set(lerp(px - 12, cx + 6, smooth(seg(cx, px - 22, px + 4))), 0.55, 0);
      cs.target.x = Math.min(cs.target.x, cx + 2);
      void lead;
      cs.fov = lerp(26, 20, u);
      const dist = Math.max(3, Math.abs(cx - px));
      cs.focus = dist;
      cs.aperture = 0.35;
      cs.shake = 0.35;
      cs.zoomBlur = 0;
      break;
    }
    default: {
      // L: crane away from the cheering crew
      const e = easeInOut(u);
      cs.pos.set(lerp(10.5, 15.5, e), lerp(0.9, 3.4, e), lerp(-0.4, 1.0, e));
      cs.target.set(0.4, lerp(1.1, 1.3, e), 0.0);
      cs.fov = lerp(36, 28, e);
      cs.focus = cs.pos.distanceTo(cs.target);
      cs.aperture = lerp(0.35, 0.2, e);
      cs.shake = 0.1;
    }
  }
  // handheld micro-shake + impact kicks
  const sh = cs.shake;
  const kk = kick(t);
  const nx = fbm1(t * 1.7, 1) * 0.012 * sh + kk * 0.01;
  const ny = fbm1(t * 1.9, 2) * 0.012 * sh + kk * 0.012;
  const nz = fbm1(t * 1.5, 3) * 0.012 * sh;
  cs.pos.add(new V3(nx, ny, nz));
  cs.target.add(new V3(fbm1(t * 2.3, 4) * 0.02 * sh + kk * 0.03, fbm1(t * 2.1, 5) * 0.02 * sh + kk * 0.04, fbm1(t * 2.5, 6) * 0.02 * sh));
  cs.roll += fbm1(t * 1.1, 7) * 0.004 * sh + kk * 0.004;
  void mix;
  void noise1;
  void lerpV;
  void v;
  void S_STOP;
  void tau;
  void crewPose;
  return cs;
}

// camera-relative helpers for audio
export function camBasis(c: CamState) {
  const f = c.target.clone().sub(c.pos).normalize();
  const r = new V3().crossVectors(f, new V3(0, 1, 0)).normalize();
  return { f, r };
}
