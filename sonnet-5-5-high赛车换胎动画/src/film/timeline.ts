// Master timeline. "t" = film time (0..30 s). "s" = simulation time (the real-world clock of the
// pit stop). The film speed-ramps between the two through a monotone time warp.
// All scene state, audio and cameras are pure functions of t (so seeking / replay is exact).
import { clamp, makePchip, smooth, seg } from './math';

export const DURATION = 30;

// ---- time warp (film -> sim) -------------------------------------------------------------
const KT = [0, 3.4, 5.0, 6.2, 8.6, 12.0, 15.0, 17.0, 17.7, 18.6, 19.5, 20.5, 30];
const KS = [0, 3.4, 4.45, 5.0, 5.3, 5.95, 6.45, 6.78, 6.9, 7.15, 7.85, 8.85, 17.85];
const warpFn = makePchip(KT, KS);
export const warp = (t: number) => warpFn(clamp(t, 0, DURATION + 1));
export const slope = (t: number) => (warp(t + 0.02) - warp(t - 0.02)) / 0.04;
export function unwarp(s: number): number {
  let lo = 0;
  let hi = DURATION + 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (warp(mid) < s) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// ---- key sim moments ---------------------------------------------------------------------
export const S_STOP = 5.0; // car comes to rest
export const T_GREEN = 1.78; // release light turns green (tau)
export const T_GO = 1.9; // car moves again  -> official stationary time
export const S_GO = S_STOP + T_GO;
export const tau = (s: number) => s - S_STOP;
export const STOP_TIME = T_GO;

// ---- car kinematics ----------------------------------------------------------------------
const V0 = 22.2; // 80 km/h pit-lane limit
const A_BRAKE = 30;
export const BRAKE_T = V0 / A_BRAKE;
const BRAKE_D = (V0 * V0) / (2 * A_BRAKE);
const SB = S_STOP - BRAKE_T;
const A_LAUNCH = 15.5;
const T_ACC = V0 / A_LAUNCH;
export const NOSE_X = 2.9; // car local
export const CAR_START_X = -BRAKE_D - V0 * SB;

export function carX(s: number): number {
  if (s <= SB) return -BRAKE_D - V0 * (SB - s);
  if (s < S_STOP) {
    const u = s - SB;
    return -BRAKE_D + V0 * u - 0.5 * A_BRAKE * u * u;
  }
  if (s < S_GO) return 0;
  const u = s - S_GO;
  if (u < T_ACC) return 0.5 * A_LAUNCH * u * u;
  return 0.5 * A_LAUNCH * T_ACC * T_ACC + V0 * (u - T_ACC);
}
export function carSpeed(s: number): number {
  if (s <= SB) return V0;
  if (s < S_STOP) return V0 - A_BRAKE * (s - SB);
  if (s < S_GO) return 0;
  const u = s - S_GO;
  return Math.min(V0, A_LAUNCH * u);
}
export function carAccel(s: number): number {
  if (s <= SB) return 0;
  if (s < S_STOP) return -A_BRAKE;
  if (s < S_GO) return 0;
  return s - S_GO < T_ACC ? A_LAUNCH : 0;
}
// pitch about +z (positive = nose up). Dive under braking, rebound, squat on launch.
export function carPitch(s: number): number {
  let p = 0;
  const ramp = smooth(seg(s, SB, SB + 0.22));
  if (s < S_STOP) p = -0.034 * ramp;
  else {
    const u = s - S_STOP;
    p = -0.034 * Math.exp(-u * 6.5) * Math.cos(u * 15);
  }
  if (s >= S_GO) {
    const u = s - S_GO;
    p += 0.045 * smooth(seg(u, 0, 0.12)) * (1 - smooth(seg(u, 0.5, 1.4)));
  }
  // a tiny settle when the jacks drop the car
  const d = s - (S_STOP + 1.7);
  if (d > 0) p += 0.006 * Math.exp(-d * 9) * Math.sin(d * 28);
  return p;
}
// jack lift (m)
export const LIFT_H = 0.095;
export function carLift(s: number): number {
  const t = tau(s);
  const up = smooth(seg(t, 0.1, 0.33));
  const down = smooth(seg(t, 1.52, 1.7));
  return LIFT_H * up * (1 - down);
}
// thermal state of brakes 0..1
export function brakeTemp(s: number): number {
  const heat = smooth(seg(s, SB - 0.2, S_STOP));
  const cool = Math.exp(-Math.max(0, s - S_STOP) * 0.18);
  return heat * (0.55 + 0.45 * cool);
}
export function lightsGreen(s: number): boolean {
  return tau(s) >= T_GREEN;
}

// ---- wheel corners -----------------------------------------------------------------------
export type CornerId = 'FL' | 'FR' | 'RL' | 'RR';
export interface Corner {
  id: CornerId;
  idx: number;
  front: boolean;
  side: 1 | -1; // +1 = right (+z) / -1 = left (-z)
  ax: number; // car-local axle x
  az: number; // car-local wheel centre z
  r: number;
  w: number;
  off: number; // per-corner timing offset (s)
}
export const CORNERS: Corner[] = [
  { id: 'FL', idx: 0, front: true, side: -1, ax: 1.8, az: -0.8, r: 0.33, w: 0.305, off: 0.0 },
  { id: 'FR', idx: 1, front: true, side: 1, ax: 1.8, az: 0.8, r: 0.33, w: 0.305, off: 0.04 },
  { id: 'RL', idx: 2, front: false, side: -1, ax: -1.8, az: -0.78, r: 0.36, w: 0.405, off: 0.08 },
  { id: 'RR', idx: 3, front: false, side: 1, ax: -1.8, az: 0.78, r: 0.36, w: 0.405, off: 0.02 },
];

export interface CornerTimes {
  seatA: number; seatB: number;
  loosenA: number; loosenB: number;
  pullA: number; pullB: number; dropT: number;
  grabA: number; grabB: number;
  fitA: number; fitB: number;
  tightA: number; tightB: number;
  doneT: number;
}
export function cornerTimes(c: Corner): CornerTimes {
  const o = c.off;
  return {
    seatA: -0.12, seatB: 0.1,
    loosenA: 0.12 + o, loosenB: 0.4 + o,
    pullA: 0.42 + o, pullB: 0.58 + o, dropT: 0.66 + o,
    grabA: 0.68 + o, grabB: 0.82 + o,
    fitA: 0.82 + o, fitB: 0.99 + o,
    tightA: 1.0 + o, tightB: 1.29 + o,
    doneT: 1.33 + o,
  };
}

export const LANE_Z0 = 0; // car centre line
export const GARAGE_Z = -4.6;
export const WALL_Z = 5.2;
export const GANTRY_X = 5.4;

// formatted stopwatch (stationary time, in sim seconds)
export function stopwatch(s: number): number {
  return clamp(tau(s), 0, T_GO);
}
