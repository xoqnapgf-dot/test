// Pit crew choreography — pure functions of sim time s. 8 crew: 4 wheel-gun operators (0..3)
// and 4 wheel handlers (4..7). Each handler removes the old wheel AND fits the new one.
import * as THREE from 'three';
import { CORNERS, Corner, cornerTimes, carX, carLift, tau, S_STOP, LIFT_H, T_GO, GARAGE_Z } from './timeline';
import { clamp, lerp, seg, smooth, easeInOut, hash1 } from './math';

type V = THREE.Vector3;
const V3 = THREE.Vector3;
const UP = new V3(0, 1, 0);

export const rdOf = (c: Corner) => (c.front ? 1 : -1); // old wheel rolls this way (x)
export const ndOf = (c: Corner) => -rdOf(c); // inboard direction: new wheel & handler side
const outV = (c: Corner) => new V3(0, 0, c.side);

export const nutReach = (c: Corner) => (c.w / 2) * 0.78 + 0.045;
export const Wstat = (c: Corner, s: number) => new V3(c.ax, c.r + carLift(s), c.az);
export const Wattached = (c: Corner, s: number) => new V3(carX(s) + c.ax, c.r + carLift(s), c.az);
const spinAtt = (c: Corner, s: number) => (-carX(s) / c.r) * c.side;

// ------------------------------------------------------------------ wheels
export interface WheelState {
  pos: V;
  spin: number;
  fall: number; // 0..1 fallen flat
  tilt: number;
  visible: boolean;
  attached: boolean;
  rolling: boolean;
}
const NEW_STAGE = (c: Corner) => new V3(c.ax + ndOf(c) * 1.35, c.r, c.az + c.side * 1.25);
const DROP = (c: Corner) => new V3(c.ax + rdOf(c) * 0.78, c.r, c.az + c.side * 1.0);
const V_ROLL = 2.7;
const K_ROLL = 1.05;

export function oldWheel(c: Corner, s: number): WheelState {
  const t = tau(s);
  const T = cornerTimes(c);
  const out = outV(c);
  if (t < T.pullA) return { pos: Wattached(c, s), spin: spinAtt(c, s), fall: 0, tilt: 0, visible: true, attached: true, rolling: false };
  const Wl = new V3(c.ax, c.r + LIFT_H, c.az);
  const pM = Wl.clone().addScaledVector(out, 0.36);
  const D = DROP(c);
  if (t < T.pullB) {
    const u = easeInOut(seg(t, T.pullA, T.pullB));
    return { pos: Wl.clone().lerp(pM, u), spin: 0, fall: 0, tilt: 0, visible: true, attached: false, rolling: false };
  }
  if (t < T.dropT) {
    const u = seg(t, T.pullB, T.dropT);
    const p = new V3(lerp(pM.x, D.x, smooth(u)), lerp(pM.y, D.y, u * u), lerp(pM.z, D.z, smooth(u)));
    return { pos: p, spin: 0, fall: 0, tilt: 0, visible: true, attached: false, rolling: false };
  }
  const dt = t - T.dropT;
  const dist = rdOf(c) * (V_ROLL / K_ROLL) * (1 - Math.exp(-K_ROLL * dt));
  const tf = Math.log(V_ROLL / 0.75) / K_ROLL;
  const fall = smooth(seg(dt, tf, tf + 0.6));
  const extra = rdOf(c) * 0.25 * fall;
  const p = new V3(D.x + dist + extra, lerp(c.r, c.w / 2 + 0.01, fall), D.z + c.side * 0.12 * fall);
  const spin = (-(dist) / c.r) * c.side;
  return { pos: p, spin, fall, tilt: c.side * fall * (Math.PI / 2), visible: true, attached: false, rolling: true };
}

export function newWheel(c: Corner, s: number): WheelState {
  const t = tau(s);
  const T = cornerTimes(c);
  const out = outV(c);
  const N = NEW_STAGE(c);
  const Wl = new V3(c.ax, c.r + LIFT_H, c.az);
  if (t < T.grabA) return { pos: N, spin: 0.7, fall: 0, tilt: 0, visible: true, attached: false, rolling: false };
  const H = Wl.clone().addScaledVector(out, 0.34);
  if (t < T.grabB) {
    const u = easeInOut(seg(t, T.grabA, T.grabB));
    const p = N.clone().lerp(H, u);
    p.y += Math.sin(u * Math.PI) * 0.06;
    return { pos: p, spin: 0.7, fall: 0, tilt: 0, visible: true, attached: false, rolling: false };
  }
  if (t < T.fitB) {
    const u = easeInOut(seg(t, T.fitA, T.fitB));
    return { pos: H.clone().lerp(Wl, u), spin: 0.7, fall: 0, tilt: 0, visible: true, attached: false, rolling: false };
  }
  return { pos: Wattached(c, s), spin: 0.7 + spinAtt(c, s), fall: 0, tilt: 0, visible: true, attached: true, rolling: false };
}

// nut angles (radians) — old nut unscrews, new nut tightens
export function oldNutAngle(c: Corner, s: number) {
  const T = cornerTimes(c);
  const u = seg(tau(s), T.loosenA, T.loosenB);
  return 15 * Math.pow(u, 1.15) * c.side;
}
export function newNutAngle(c: Corner, s: number) {
  const T = cornerTimes(c);
  const u = seg(tau(s), T.tightA, T.tightB);
  return -16 * Math.pow(u, 0.9) * c.side + 3;
}
export function nutSpinning(c: Corner, s: number): 0 | 1 | -1 {
  const T = cornerTimes(c);
  const t = tau(s);
  if (t >= T.loosenA && t < T.loosenB) return 1;
  if (t >= T.tightA && t < T.tightB) return -1;
  return 0;
}

// ------------------------------------------------------------------ guns
export interface GunState {
  tip: V;
  axis: V; // from tip toward the rear of the gun
  engaged: boolean;
  spin: number; // -1 tighten, 0, +1 loosen
  green: number;
  rearGrip: V;
  frontGrip: V;
}
function gunGap(c: Corner, t: number) {
  const T = cornerTimes(c);
  return (
    0.34 * (1 - smooth(seg(t, T.seatA, T.seatB))) +
    0.34 * smooth(seg(t, T.loosenB, T.loosenB + 0.1)) * (1 - smooth(seg(t, T.tightA - 0.14, T.tightA))) +
    0.3 * smooth(seg(t, T.tightB, T.tightB + 0.08))
  );
}
function gunWorkTip(c: Corner, s: number) {
  const t = tau(s);
  const g = gunGap(c, t);
  const W = Wstat(c, s);
  const tip = W.clone();
  tip.z += c.side * (nutReach(c) + g);
  return { tip, g };
}

// ------------------------------------------------------------------ crew poses
export interface Pose {
  pelvis: V;
  face: V; // horizontal unit
  lean: number;
  handL: V;
  handR: V;
  footL: V;
  footR: V;
  look: V;
  cheer: number;
  crouch: number;
  speed: number;
}
export const CREW_COUNT = 8;
const ARRIVE = (i: number) => 3.0 + 0.09 * i;
const garageSpot = (i: number) => new V3(-1.6 + i * 0.62, 0, GARAGE_Z + 0.5);

interface Raw {
  pelvis: V;
  face: V;
  lean: number;
  handL: V;
  handR: V;
  look: V;
  gripped: boolean;
}

const rightOf = (f: V) => new V3().crossVectors(f, UP).normalize();

function gripPoints(wc: V, c: Corner) {
  const R = c.r * 0.82;
  const nd = ndOf(c);
  const z = c.side * (c.w / 2 + 0.03);
  const mk = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return new V3(wc.x + nd * R * Math.cos(a), wc.y + R * Math.sin(a), wc.z + z);
  };
  return [mk(22), mk(72)];
}

// body pose while working, before the run/after the cheer overrides are mixed in
function gunnerRaw(c: Corner, s: number): Raw {
  const T = cornerTimes(c);
  const t = tau(s);
  const out = outV(c);
  const { tip } = gunWorkTip(c, s);
  const pelvis = tip.clone().addScaledVector(out, 0.72);
  pelvis.x += ndOf(c) * 0.12;
  pelvis.y = 0.44 + 0.02 * Math.sin(s * 5 + c.idx);
  const face = out.clone().multiplyScalar(-1);
  face.x += ndOf(c) * 0.1;
  face.normalize();
  const rear = tip.clone().addScaledVector(out, 0.31).add(new V3(0, -0.1, 0));
  const front = tip.clone().addScaledVector(out, 0.15).add(new V3(0, -0.07, 0));
  // done signal: free (left) hand up
  const done = smooth(seg(t, T.doneT, T.doneT + 0.12)) * (1 - smooth(seg(t, T_GO + 0.1, T_GO + 0.45)));
  const raised = pelvis.clone().add(new V3(0, 0.98, 0)).addScaledVector(out, -0.12).addScaledVector(face, 0.12);
  const handL = front.clone().lerp(raised, done);
  return { pelvis, face, lean: 0.86 - 0.3 * done, handL, handR: rear, look: tip.clone(), gripped: true };
}

function handlerHold(c: Corner, s: number): { center: V; grips: V[]; w: number } {
  const T = cornerTimes(c);
  const t = tau(s);
  const o = oldWheel(c, s);
  const nw = newWheel(c, s);
  const D = DROP(c);
  const N = NEW_STAGE(c);
  if (t < T.pullA) {
    const wc = Wstat(c, s);
    return { center: wc, grips: gripPoints(wc, c), w: 1 };
  }
  if (t < T.dropT) return { center: o.pos, grips: gripPoints(o.pos, c), w: 1 };
  if (t < T.grabA) {
    const u = smooth(seg(t, T.dropT, T.grabA));
    const g1 = gripPoints(D, c);
    const g2 = gripPoints(N, c);
    const arc = Math.sin(u * Math.PI) * 0.16;
    const g = g1.map((p, k) => p.clone().lerp(g2[k], u).add(new V3(0, arc, 0)));
    return { center: D.clone().lerp(N, u), grips: g, w: 1 };
  }
  if (t < T.fitB + 0.04) return { center: nw.pos, grips: gripPoints(nw.pos, c), w: 1 };
  const wc = new V3(c.ax, c.r + LIFT_H, c.az);
  const rel = smooth(seg(t, T.fitB + 0.04, T.fitB + 0.3));
  return { center: wc, grips: gripPoints(wc, c), w: 1 - rel };
}
function handlerRaw(c: Corner, s: number): Raw {
  const T = cornerTimes(c);
  const t = tau(s);
  const nd = ndOf(c);
  const hold = handlerHold(c, s);
  const gm = hold.grips[0].clone().add(hold.grips[1]).multiplyScalar(0.5);
  const work = gm.clone().add(new V3(nd * 0.5, -0.1, c.side * 0.56));
  work.y = clamp(work.y, 0.42, 0.7);
  const rest = new V3(c.ax + nd * 0.95, 0.95, c.az + c.side * 1.55);
  const move = smooth(seg(t, T.fitB + 0.1, T.fitB + 0.55));
  const pelvis = work.clone().lerp(rest, move);
  pelvis.y = lerp(work.y, 0.95, move);
  const wcNow = hold.center;
  const face = new V3(-nd * 0.55 + 0, 0, -c.side * 0.84).normalize();
  const lookAt = wcNow.clone();
  const relaxedL = pelvis.clone().add(new V3(0, 0.55, 0)).addScaledVector(face, 0.28).addScaledVector(rightOf(face), -0.2);
  const relaxedR = pelvis.clone().add(new V3(0, 0.55, 0)).addScaledVector(face, 0.28).addScaledVector(rightOf(face), 0.2);
  // which hand takes which grip: choose by facing
  const g0 = hold.grips[0];
  const g1 = hold.grips[1];
  const r = rightOf(face);
  const d0 = g0.clone().sub(pelvis).dot(r);
  const d1 = g1.clone().sub(pelvis).dot(r);
  const gR = d0 > d1 ? g0 : g1;
  const gL = d0 > d1 ? g1 : g0;
  const handL = relaxedL.clone().lerp(gL, hold.w);
  const handR = relaxedR.clone().lerp(gR, hold.w);
  return { pelvis, face, lean: 0.6 * hold.w + 0.15 * (1 - hold.w), handL, handR, look: lookAt, gripped: hold.w > 0.5 };
}

function rawOf(i: number, s: number): Raw {
  const c = CORNERS[i % 4];
  return i < 4 ? gunnerRaw(c, s) : handlerRaw(c, s);
}

// run-in from the garage + post-stop cheer layered over the raw working pose
interface RunInfo {
  s0: number;
  s1: number;
  from: V;
  len: number;
}
const runCache: RunInfo[] = [];
function runInfo(i: number): RunInfo {
  if (runCache[i]) return runCache[i];
  const arr = ARRIVE(i);
  const to = rawOf(i, arr).pelvis;
  const from = garageSpot(i);
  const len = Math.hypot(to.x - from.x, to.z - from.z);
  const dur = len / 4.9 + 0.35;
  runCache[i] = { s0: arr - dur, s1: arr, from, len };
  return runCache[i];
}

const CHEER_T = 2.7; // tau when the crew celebrates

function gaitFeet(p: V, face: V, phase: number, A: number) {
  const r = rightOf(face);
  const mk = (ph: number, sd: number) => {
    const off = -Math.cos(ph * Math.PI * 2) * A;
    const lift = Math.max(0, Math.sin(ph * Math.PI * 2)) * 0.2;
    return new V3(p.x, 0.05 + lift, p.z).addScaledVector(face, off).addScaledVector(r, 0.11 * sd);
  };
  return [mk(phase, -1), mk(phase + 0.5, 1)];
}

function stanceFeet(p: V, face: V, crouch: number) {
  const r = rightOf(face);
  const a = new V3(p.x, 0.05, p.z).addScaledVector(r, -0.2).addScaledVector(face, 0.1 + 0.25 * crouch);
  const b = new V3(p.x, 0.05, p.z).addScaledVector(r, 0.2).addScaledVector(face, -0.05 - 0.1 * crouch);
  return [a, b];
}

// discrete stepping anchors per crew member (foot planting while working)
function anchorTimes(i: number): number[] {
  const c = CORNERS[i % 4];
  const T = cornerTimes(c);
  const arr = ARRIVE(i);
  const base = S_STOP;
  if (i < 4) return [arr, base + T.seatB + 0.05, base + T.loosenB + 0.02, base + T.tightA - 0.2, base + T.tightB + 0.05, base + T_GO + 0.3];
  return [arr, base + T.dropT - 0.12, base + T.grabB - 0.14, base + T.fitB + 0.12, base + T.fitB + 0.5];
}
function plantedFeet(i: number, s: number, p: V, face: V, crouch: number) {
  const times = anchorTimes(i);
  let ref = stanceFeet(rawOf(i, times[0] + 0.2).pelvis, face, crouch);
  let prevA = ref[0].clone();
  let prevB = ref[1].clone();
  let curA = prevA.clone();
  let curB = prevB.clone();
  for (let k = 1; k < times.length; k++) {
    const tk = times[k];
    const pe = rawOf(i, Math.min(tk + 0.22, 14));
    const f = pe.face;
    const target = stanceFeet(pe.pelvis, f, crouch);
    if (s >= tk) {
      prevA = target[0];
      prevB = target[1];
      curA = prevA.clone();
      curB = prevB.clone();
    } else {
      const uA = seg(s, tk - 0.0, tk + 0.0);
      void uA;
      break;
    }
  }
  // current step in progress
  for (let k = 1; k < times.length; k++) {
    const tk = times[k];
    if (s >= tk - 0.001 && s < tk + 0.24) {
      const pe = rawOf(i, tk + 0.22);
      const target = stanceFeet(pe.pelvis, pe.face, crouch);
      const prevPe = rawOf(i, times[k - 1] + 0.22);
      const from = stanceFeet(prevPe.pelvis, prevPe.face, crouch);
      const uA = smooth(seg(s, tk, tk + 0.13));
      const uB = smooth(seg(s, tk + 0.08, tk + 0.21));
      const a = from[0].clone().lerp(target[0], uA);
      const b = from[1].clone().lerp(target[1], uB);
      a.y += Math.sin(uA * Math.PI) * 0.1 * (uA > 0 && uA < 1 ? 1 : 0);
      b.y += Math.sin(uB * Math.PI) * 0.1 * (uB > 0 && uB < 1 ? 1 : 0);
      return [a, b];
    }
  }
  void p;
  return [curA, curB];
}

export function crewPose(i: number, s: number): Pose {
  const raw = rawOf(i, s);
  const run = runInfo(i);
  const c = CORNERS[i % 4];
  const t = tau(s);
  let pelvis = raw.pelvis.clone();
  let face = raw.face.clone();
  let lean = raw.lean;
  let handL = raw.handL.clone();
  let handR = raw.handR.clone();
  let look = raw.look.clone();
  let crouch = i < 4 ? 1 : 0.8;
  let feet: V[];
  let speed = 0;
  let cheer = 0;

  if (s < run.s1) {
    // running in from the garage
    const u = clamp((s - run.s0) / (run.s1 - run.s0));
    const ease = smooth(Math.min(1, u * 1.35)) * 0.55 + u * 0.45;
    const to = rawOf(i, run.s1).pelvis;
    const px = lerp(run.from.x, to.x, ease);
    const pz = lerp(run.from.z, to.z, ease);
    const dir = new V3(to.x - run.from.x, 0, to.z - run.from.z).normalize();
    const dist = ease * run.len;
    const phase = dist / 2.1;
    const crouchU = smooth(seg(u, 0.78, 1));
    const standY = 0.95 + 0.04 * Math.abs(Math.sin(phase * Math.PI * 2));
    const y = lerp(standY, to.y, crouchU);
    const faceRun = dir.clone();
    const faceW = faceRun.clone().lerp(raw.face, smooth(seg(u, 0.72, 1))).normalize();
    pelvis = new V3(px, y, pz);
    face = faceW;
    lean = lerp(0.18, raw.lean, crouchU);
    const r = rightOf(face);
    const sw = Math.sin(phase * Math.PI * 2);
    const sh = pelvis.clone().add(new V3(0, 0.5, 0));
    const runL = sh.clone().addScaledVector(r, -0.3).addScaledVector(face, 0.3 * sw).add(new V3(0, -0.2 + 0.2 * Math.max(0, sw), 0));
    const runR = sh.clone().addScaledVector(r, 0.3).addScaledVector(face, -0.3 * sw).add(new V3(0, -0.2 + 0.2 * Math.max(0, -sw), 0));
    const w = smooth(seg(u, 0.8, 1));
    handL = runL.lerp(raw.handL, w);
    handR = runR.lerp(raw.handR, w);
    look = pelvis.clone().addScaledVector(face, 3).add(new V3(0, 1.1, 0));
    look.lerp(raw.look, w);
    const gf = gaitFeet(pelvis, face, phase, 0.55);
    const st = stanceFeet(raw.pelvis, raw.face, crouch);
    const fw = smooth(seg(u, 0.85, 1));
    feet = [gf[0].lerp(st[0], fw), gf[1].lerp(st[1], fw)];
    speed = (1 - fw) * 4.9;
    crouch = crouchU;
  } else {
    feet = plantedFeet(i, s, pelvis, face, crouch);
  }

  // celebration: stand tall, both arms up, step back and face camera-ish (+x)
  const ch = smooth(seg(t, CHEER_T + hash1(i * 3.1) * 0.35, CHEER_T + 0.6 + hash1(i * 3.1) * 0.35));
  if (ch > 0) {
    cheer = ch;
    const out = outV(c);
    const stand = pelvis.clone();
    stand.x = lerp(pelvis.x, c.ax + (i < 4 ? ndOf(c) * 0.25 : ndOf(c) * 0.95), ch);
    stand.z = lerp(pelvis.z, c.az + c.side * (i < 4 ? 1.7 : 1.7), ch);
    stand.y = lerp(pelvis.y, 0.96, ch);
    pelvis = stand;
    const fc = new V3(1, 0, 0.35 * c.side * -1).normalize();
    face = face.clone().lerp(fc, ch).normalize();
    lean = lerp(lean, -0.05, ch);
    const r = rightOf(face);
    const wob = Math.sin(s * 9 + i * 1.7) * 0.06 * ch;
    const hl = pelvis.clone().add(new V3(0, 1.28 + wob, 0)).addScaledVector(r, -0.34).addScaledVector(face, 0.1);
    const hr = pelvis.clone().add(new V3(0, 1.28 - wob, 0)).addScaledVector(r, 0.34).addScaledVector(face, 0.1);
    handL = handL.clone().lerp(hl, ch);
    handR = handR.clone().lerp(hr, ch);
    look = look.clone().lerp(pelvis.clone().add(new V3(6, 1.7, 0)), ch);
    const st = stanceFeet(pelvis, face, 0);
    feet = [feet[0].clone().lerp(st[0], ch), feet[1].clone().lerp(st[1], ch)];
    crouch = lerp(crouch, 0, ch);
    void out;
  }
  return { pelvis, face, lean, handL, handR, footL: feet[0], footR: feet[1], look, cheer, crouch, speed };
}

export function gunState(c: Corner, s: number): GunState {
  const T = cornerTimes(c);
  const t = tau(s);
  const i = c.idx;
  const out = outV(c);
  const run = runInfo(i);
  const { tip: workTip } = gunWorkTip(c, s);
  const pose = crewPose(i, s);
  // while running / after celebrating the gun hangs in the right hand
  const carry = 1 - smooth(seg(s, run.s1 - 0.5, run.s1));
  const hang = smooth(seg(t, T_GO + 0.15, T_GO + 0.5));
  const axisWork = out.clone();
  const gunDown = new V3(0, -0.1, 0);
  void gunDown;
  const rearOf = (tip: V, axis: V) => tip.clone().addScaledVector(axis, 0.31).add(new V3(0, -0.1, 0));
  const hangAxis = new V3(0, 1, 0).addScaledVector(pose.face, -0.25).normalize();
  const carryAxis = pose.face.clone().multiplyScalar(-1).add(new V3(0, 0.55, 0)).normalize();
  let axis = axisWork.clone();
  let tip = workTip.clone();
  if (hang > 0 || carry > 0) {
    const hr = pose.handR;
    const a = carry > 0 ? carryAxis : hangAxis;
    const tipFromHand = hr.clone().addScaledVector(a, -0.31).add(new V3(0, 0.1, 0));
    const w = carry > 0 ? carry : hang;
    axis = axis.lerp(a, w).normalize();
    tip = tip.lerp(tipFromHand, w);
  }
  const engaged = !(hang > 0) && carry === 0 && ((t >= T.seatB - 0.02 && t < T.loosenB + 0.05) || (t >= T.tightA - 0.1 && t < T.tightB + 0.05));
  const spin = nutSpinning(c, s);
  const green = smooth(seg(t, T.tightB, T.tightB + 0.05));
  const rearGrip = rearOf(tip, axis);
  const frontGrip = tip.clone().addScaledVector(axis, 0.15).add(new V3(0, -0.07, 0));
  return { tip, axis, engaged, spin, green, rearGrip, frontGrip };
}
export function hoseAnchor(c: Corner) {
  return new V3(c.ax * 0.9 + ndOf(c) * 0.4, 3.0, c.az + c.side * 3.3);
}

// useful for FX/audio: ground impact points
export function wheelDropPoint(c: Corner) {
  return DROP(c).clone().setY(0.02);
}
export { rightOf };
