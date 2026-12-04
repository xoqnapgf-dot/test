import * as THREE from "three";

/* ---------------------------------------------------------------
 *  ITTF-accurate dimensions (metres) + aerodynamic constants
 *  Drag:   a = -KD |v| v      (Cd≈0.40, ρ=1.2, r=20mm, m=2.7g)
 *  Magnus: a =  KM (ω × v)    (Nakashima-style constant coefficient)
 *  Table:  e = 0.98 - 0.02|vy| (buckling-adjusted restitution),
 *          Coulomb friction with rolling/sliding regimes (hollow sphere I = 2/3 m r²)
 * ------------------------------------------------------------- */
export const TABLE_Y = 0.76;
export const HALF_L = 1.37;
export const HALF_W = 0.7625;
export const NET_H = 0.1525;
export const NET_HALF = 0.915;
export const R = 0.02;
export const G = 9.81;
export const KD = 0.112;
export const KM = 0.0034;
export const MU_TABLE = 0.25;
export const DT = 1 / 240;

export type Side = "P" | "A";

export interface BallState {
  p: THREE.Vector3;
  v: THREE.Vector3;
  w: THREE.Vector3;
}

export type PhysEvent =
  | { type: "table"; side: Side; pos: THREE.Vector3; speed: number }
  | { type: "net"; cord: boolean; pos: THREE.Vector3; speed: number }
  | { type: "floor"; pos: THREE.Vector3; speed: number };

export function cloneBall(b: BallState): BallState {
  return { p: b.p.clone(), v: b.v.clone(), w: b.w.clone() };
}

const _a = new THREE.Vector3();
const _m = new THREE.Vector3();

function accel(v: THREE.Vector3, w: THREE.Vector3, out: THREE.Vector3) {
  const s = v.length();
  out.set(0, -G, 0);
  out.addScaledVector(v, -KD * s);
  _m.crossVectors(w, v).multiplyScalar(KM);
  out.add(_m);
  return out;
}

/** Pure flight integration (no collisions) – used by the solver */
function flightStep(b: BallState, dt: number) {
  accel(b.v, b.w, _a);
  b.v.addScaledVector(_a, dt);
  b.p.addScaledVector(b.v, dt);
}

export function tableBounce(b: BallState) {
  const vy = b.v.y;
  const e = THREE.MathUtils.clamp(0.98 - 0.02 * Math.abs(vy), 0.76, 0.95);
  b.v.y = -e * vy;
  // contact-point velocity
  const vcx = b.v.x + b.w.z * R;
  const vcz = b.v.z - b.w.x * R;
  let jx = -vcx / 2.5;
  let jz = -vcz / 2.5;
  const jMax = MU_TABLE * (1 + e) * Math.abs(vy);
  const jm = Math.hypot(jx, jz);
  if (jm > jMax && jm > 0) {
    jx *= jMax / jm;
    jz *= jMax / jm;
  }
  b.v.x += jx;
  b.v.z += jz;
  b.w.x += (-1.5 * jz) / R;
  b.w.z += (1.5 * jx) / R;
  b.w.y *= 0.92;
}

/** Full physics step with collisions. Pushes events. */
export function stepBall(b: BallState, dt: number, events?: PhysEvent[]) {
  const px = b.p.x,
    py = b.p.y,
    pz = b.p.z;
  flightStep(b, dt);
  b.w.multiplyScalar(1 - 0.12 * dt);

  // ---- net ----
  if ((pz > 0 && b.p.z <= 0) || (pz < 0 && b.p.z >= 0)) {
    const t = pz / (pz - b.p.z || 1e-6);
    const cy = py + (b.p.y - py) * t;
    const cx = px + (b.p.x - px) * t;
    const top = TABLE_Y + NET_H;
    if (Math.abs(cx) < NET_HALF + R && cy - R < top && cy > TABLE_Y - 0.02) {
      const speed = b.v.length();
      if (cy > top - R * 0.35) {
        // net cord: ball pops over losing pace
        b.v.z *= 0.42;
        b.v.x *= 0.7;
        b.v.y = Math.abs(b.v.y) * 0.4 + 0.55;
        b.w.multiplyScalar(0.5);
        events?.push({ type: "net", cord: true, pos: new THREE.Vector3(cx, top, 0), speed });
      } else {
        const dir = Math.sign(pz) || 1;
        b.p.z = dir * (R + 0.002);
        b.p.x = cx;
        b.v.z = -b.v.z * 0.12;
        b.v.x *= 0.3;
        b.v.y *= 0.3;
        b.w.multiplyScalar(0.2);
        events?.push({ type: "net", cord: false, pos: new THREE.Vector3(cx, cy, 0), speed });
      }
    }
  }

  // ---- table top ----
  if (
    b.v.y < 0 &&
    b.p.y - R < TABLE_Y &&
    py - R >= TABLE_Y - 0.004 &&
    Math.abs(b.p.x) <= HALF_W + R * 0.5 &&
    Math.abs(b.p.z) <= HALF_L + R * 0.5
  ) {
    const speed = Math.abs(b.v.y);
    b.p.y = TABLE_Y + R;
    if (speed < 0.25) {
      // resting / rolling contact – no audible bounce
      b.v.y = 0;
      b.v.x *= 1 - 1.5 * dt;
      b.v.z *= 1 - 1.5 * dt;
    } else {
      tableBounce(b);
      events?.push({ type: "table", side: b.p.z > 0 ? "P" : "A", pos: b.p.clone(), speed });
    }
  }

  // ---- floor ----
  if (b.p.y < R && b.v.y < 0) {
    const speed = Math.abs(b.v.y);
    b.p.y = R;
    b.v.y = -b.v.y * 0.72;
    b.v.x *= 0.85;
    b.v.z *= 0.85;
    b.w.multiplyScalar(0.6);
    if (Math.abs(b.v.y) < 0.15) b.v.y = 0;
    if (speed > 0.3) events?.push({ type: "floor", pos: b.p.clone(), speed });
  }
  if (b.p.y <= R + 1e-4 && b.v.y === 0) {
    b.v.x *= 1 - 1.2 * dt;
    b.v.z *= 1 - 1.2 * dt;
  }
}

export interface ShotSolution {
  v: THREE.Vector3;
  netClear: number; // metres above the net tape at crossing (negative = into net)
  crossX: number;
}

/**
 * Shooting-method solver: find launch velocity so that the ball (with drag+Magnus)
 * reaches `target` (on the table surface) after exactly T seconds.
 */
export function solveShot(
  p0: THREE.Vector3,
  target: THREE.Vector3,
  T: number,
  w: THREE.Vector3
): ShotSolution {
  const v = new THREE.Vector3()
    .subVectors(target, p0)
    .addScaledVector(new THREE.Vector3(0, -G, 0), -0.5 * T * T)
    .divideScalar(T);
  const b: BallState = { p: new THREE.Vector3(), v: new THREE.Vector3(), w: new THREE.Vector3() };
  const n = Math.max(4, Math.round(T / DT));
  const dt = T / n;
  let netClear = 1;
  let crossX = 0;
  for (let it = 0; it < 6; it++) {
    b.p.copy(p0);
    b.v.copy(v);
    b.w.copy(w);
    netClear = 1;
    for (let i = 0; i < n; i++) {
      const pz = b.p.z;
      const py = b.p.y;
      const px = b.p.x;
      flightStep(b, dt);
      if ((pz > 0 && b.p.z <= 0) || (pz < 0 && b.p.z >= 0)) {
        const t = pz / (pz - b.p.z || 1e-6);
        netClear = py + (b.p.y - py) * t - R - (TABLE_Y + NET_H);
        crossX = px + (b.p.x - px) * t;
      }
    }
    const ex = target.x - b.p.x,
      ey = target.y - b.p.y,
      ez = target.z - b.p.z;
    v.x += ex / T;
    v.y += ey / T;
    v.z += ez / T;
    if (ex * ex + ey * ey + ez * ez < 1e-6) break;
  }
  return { v, netClear, crossX };
}

/** Solve with automatic arc raising to clear the net */
export function solveClearShot(
  p0: THREE.Vector3,
  target: THREE.Vector3,
  T: number,
  w: THREE.Vector3,
  minClear: number,
  maxIter = 10
): ShotSolution & { T: number } {
  let tt = T;
  let sol = solveShot(p0, target, tt, w);
  for (let i = 0; i < maxIter && sol.netClear < minClear; i++) {
    tt *= 1.08;
    sol = solveShot(p0, target, tt, w);
  }
  return { ...sol, T: tt };
}

/**
 * Serve solver: the ball must bounce on own half first, then land on the target.
 * dir = -1 when serving towards the AI (negative z), +1 towards player.
 */
export function solveServe(
  p0: THREE.Vector3,
  target: THREE.Vector3,
  w: THREE.Vector3,
  dir: number,
  power: number
): THREE.Vector3 {
  const ownZ = -dir * (HALF_L - 0.3 - (1 - power) * 0.25);
  const b1 = new THREE.Vector3(p0.x + (target.x - p0.x) * 0.3, TABLE_Y + R, ownZ);
  let best: THREE.Vector3 | null = null;
  let bestErr = Infinity;
  for (let T1 = 0.1; T1 <= 0.5; T1 += 0.016) {
    const sol = solveShot(p0, b1, T1, w);
    const b: BallState = { p: p0.clone(), v: sol.v.clone(), w: w.clone() };
    const ev: PhysEvent[] = [];
    let landed: THREE.Vector3 | null = null;
    let tableHits = 0;
    let netHit = false;
    for (let i = 0; i < 480; i++) {
      ev.length = 0;
      stepBall(b, DT, ev);
      for (const e of ev) {
        if (e.type === "net") netHit = true;
        if (e.type === "table") {
          tableHits++;
          if (tableHits === 2) landed = e.pos;
        }
      }
      if (landed || b.p.y < TABLE_Y - 0.1) break;
    }
    let err = landed ? landed.distanceTo(target) : 5;
    if (netHit) err += 3;
    if (landed && Math.sign(landed.z) !== Math.sign(dir)) err += 4;
    if (err < bestErr) {
      bestErr = err;
      best = sol.v;
    }
  }
  return best ?? new THREE.Vector3(0, 1, dir * 4);
}

export interface Crossing {
  t: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  landed: boolean; // bounced on the expected side
  out: boolean;
}

/**
 * Predict where a ball heading to `side` will be at its hittable point
 * (after bouncing on that side). Returns null if it never becomes hittable.
 */
export function predictHittable(
  ball: BallState,
  side: Side,
  hitZ: number,
  alreadyBounced: boolean
): Crossing | null {
  const b = cloneBall(ball);
  const ev: PhysEvent[] = [];
  let bounced = alreadyBounced;
  const s = side === "P" ? 1 : -1;
  for (let i = 0; i < 720; i++) {
    ev.length = 0;
    stepBall(b, DT, ev);
    for (const e of ev) {
      if (e.type === "table") {
        if (e.side === side && !bounced) bounced = true;
        else return { t: (i + 1) * DT, pos: b.p.clone(), vel: b.v.clone(), landed: false, out: true };
      }
      if (e.type === "floor") {
        return bounced
          ? null
          : { t: (i + 1) * DT, pos: b.p.clone(), vel: b.v.clone(), landed: false, out: true };
      }
    }
    if (bounced) {
      const falling = b.v.y < 0 && b.p.y < TABLE_Y + 0.16;
      if (s * b.p.z >= Math.abs(hitZ) || falling) {
        return { t: (i + 1) * DT, pos: b.p.clone(), vel: b.v.clone(), landed: true, out: false };
      }
    }
  }
  return null;
}

export function gauss() {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
