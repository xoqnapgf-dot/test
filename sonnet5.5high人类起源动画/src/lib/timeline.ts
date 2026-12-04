import { clamp, easeInOut, easeOut, lerp, seg, backOut, win } from './core'
import type { P } from './core'

/** time (s) at which the camera arrives at each station */
export const A = [0, 7, 12.4, 17.8, 23.2, 28.6, 34, 39.4, 44.8, 50.2, 68, 86]
export const PAN = 2.1
export const DURATION = 108
export const GROUND = 700
export const HUMAN_X = 480
export const STATION_W = 1600
export const X = (i: number) => i * STATION_W

export const ERA_YEARS = ['−300 000', '', '−10 000', '−3 200', '1440', '1769', '1879', '1969', '1991', '', '', '']

export function camX(t: number): number {
  for (let i = 1; i < A.length; i++) {
    if (t < A[i]) {
      const s = A[i] - PAN
      if (t >= s) return X(i - 1) + STATION_W * easeInOut(seg(t, s, A[i]))
      return X(i - 1)
    }
  }
  return X(A.length - 1)
}
export const stationF = (t: number) => camX(t) / STATION_W
export const camSpeed = (t: number) => (camX(t + 0.03) - camX(t - 0.03)) / 0.06

/* ---------- per station look ---------- */
export const SKY_TOP = ['#ffcfb8', '#4b3b7a', '#9fd8ef', '#86cfe6', '#8fc9ee', '#b7c3d2', '#222858', '#0d1235', '#121a45', '#16193f', '#2a2a68', '#d9c3f2']
export const SKY_BOT = ['#fff0cf', '#f4a06c', '#fff3d4', '#ffe8b5', '#fdf1de', '#f0e4d2', '#6a4c93', '#2c2f6b', '#2d4a8a', '#4a3a7a', '#c0779a', '#ffe7cf']
export const GROUND_COL = ['#b8dc8f', '#7f9c72', '#c9de8a', '#f2d596', '#a8d9a0', '#9bb88c', '#4c7a78', '#3e5f78', '#385b86', '#3d5f7a', '#6a8a9a', '#b8e0a0']
export const NIGHT = [0, 0.35, 0, 0, 0, 0.05, 0.85, 1, 1, 1, 0.8, 0]
export const SUN_Y = [250, 560, 220, 190, 220, 260, 980, 980, 980, 980, 980, 330]
export const SUN_WARM = [0.25, 1, 0, 0, 0, 0.15, 0.6, 0, 0, 0, 0, 0.45]
export const MOON_OP = [0, 0, 0, 0, 0, 0, 1, 0, 0.9, 0.8, 0.9, 0]

/* ---------- spark (the thread through history) ---------- */
export const FLOWER: P = [980, 540]
export const EGG_HOVER: P = [900, 410]
export const EGG_REST: P = [900, 585]
export const NEST2: P = [1180, 585]

const hover = (t: number): P => [HUMAN_X + 112 + Math.sin(t * 1.7) * 10, 498 + Math.cos(t * 2.3) * 12]

export function sparkPos(t: number): P {
  const lt9 = t - A[9]
  if (t < 3.7) return FLOWER
  if (t < 5.4) {
    const p = easeInOut(seg(t, 3.7, 5.4))
    const h = hover(t)
    return [lerp(FLOWER[0], h[0], p), lerp(FLOWER[1], h[1], p) - Math.sin(Math.PI * p) * 110]
  }
  if (lt9 < 1) return hover(t)
  if (lt9 < 3.4) {
    const p = easeInOut(seg(lt9, 1, 3.4))
    const h = hover(t)
    return [lerp(h[0], EGG_HOVER[0], p), lerp(h[1], EGG_HOVER[1], p) - Math.sin(Math.PI * p) * 90]
  }
  const e = easeInOut(seg(lt9, 3.4, 6.2))
  return [EGG_HOVER[0], lerp(EGG_HOVER[1], EGG_REST[1], e)]
}
export function sparkScale(t: number): number {
  const lt9 = t - A[9]
  const born = backOut(seg(t, 3.7, 4.3))
  let count = 0
  for (let i = 1; i <= 8; i++) if (t > A[i] + 2.7) count++
  const grow = 1 + count * 0.06 + 1.5 * easeInOut(seg(lt9, 3.4, 5.2))
  return born * grow
}
export function sparkAlpha(t: number): number {
  const lt9 = t - A[9]
  return 1 - seg(lt9, 5.0, 6.0)
}

/* orbit of the collected glyphs */
export function orbitR(t: number): number {
  const lt9 = t - A[9]
  const base = 44
  const up = 66 * easeInOut(seg(lt9, 1, 3.4))
  return (base + up) * (1 - easeInOut(seg(lt9, 4.4, 6.0)))
}
export function orbitAng(t: number): number {
  const lt9 = t - A[9]
  return t * 1.3 + 7 * easeInOut(seg(lt9, 1.5, 6))
}

/** where each picked-up glyph comes from, in screen space at the station's dwell */
export function rocketLift(lt: number): number {
  return lt < 1.5 ? 0 : 1100 * Math.pow(clamp((lt - 1.5) / 2.3), 2.2)
}
export function pickSource(idx: number, t: number): P {
  switch (idx) {
    case 0: return [900, 628]
    case 1: return [960, 640]
    case 2: return [930, 560]
    case 3: return [700, 612]
    case 4: return [1160, 640]
    case 5: return [776, 472]
    case 6: return [1020, 566 - rocketLift(t - A[7])]
    default: return [1080, 452]
  }
}
export const pickT0 = (idx: number) => A[idx + 1] + 1.7
export const pickT1 = (idx: number) => A[idx + 1] + 2.7

/* ---------- buddy (baby ai -> grown ai) ---------- */
export const T_HATCH1 = A[9] + 11.6
export const T_HATCH2 = A[11] + 4.2
export const GROW_T = [A[10] + 2.2, A[10] + 5.4, A[10] + 8.6, A[10] + 11.8]
const GROW_INC = [0.2, 0.25, 0.25, 0.2]
export const BUDDY_X = 780

export function growthStage(t: number): number {
  let s = 0
  for (let k = 0; k < 4; k++) s += easeOut(seg(t, GROW_T[k], GROW_T[k] + 0.9))
  return s
}
export function buddyScale(t: number): number {
  let s = 1
  for (let k = 0; k < 4; k++) s += GROW_INC[k] * backOut(seg(t, GROW_T[k], GROW_T[k] + 0.9))
  return s
}
export const GROW_SCALES = [1.2, 1.45, 1.7, 1.9]
export function buddyX(t: number): number {
  const lt9 = t - A[9]
  return lerp(900, BUDDY_X, easeInOut(seg(lt9, 13.4, 16.2)))
}
/** egg #2 carried over mama, then placed in the nest */
export function egg2Pos(t: number): { x: number; y: number; s: number; a: number } {
  const lt10 = t - A[10]
  const bx = BUDDY_X
  const hoverY = GROUND - 138 * 1.9 - 78 + Math.sin(t * 2) * 6
  const a = easeOut(seg(lt10, 12.6, 14.2))
  if (a <= 0) return { x: bx, y: hoverY, s: 0, a: 0 }
  const s0 = lerp(0.1, 0.38, easeOut(seg(lt10, 12.6, 14.4)))
  const p = easeInOut(seg(t, A[11] - PAN, A[11] + 1.5))
  const y0 = lerp(GROUND - 80 * 1.9, hoverY, easeOut(seg(lt10, 12.6, 14.4)))
  return {
    x: lerp(bx, NEST2[0], p),
    y: lerp(y0, NEST2[1], p) - Math.sin(Math.PI * p) * 120,
    s: lerp(s0, 1, p),
    a: 1,
  }
}

/* ---------- human pose windows ---------- */
export function humanArms(t: number): number {
  const W: [number, number, number][] = [
    [A[1] + 0.8, A[1] + 3.4, 0.45],
    [A[2] + 1, A[2] + 3, 0.25],
    [A[3] + 1.8, A[3] + 3.2, 0.8],
    [A[4] + 1.5, A[4] + 3.2, 0.7],
    [A[5] + 1, A[5] + 3, 0.6],
    [A[6] + 1.2, A[6] + 3.2, 0.5],
    [A[7] + 1.2, A[7] + 3.4, 1],
    [A[8] + 1.4, A[8] + 3.2, 0.7],
    [A[9] + 3.5, A[9] + 11, 0.25],
    [T_HATCH1, A[9] + 14.5, 1],
    [A[10] + 12.8, A[10] + 15.5, 0.5],
    [T_HATCH2, T_HATCH2 + 4, 1],
  ]
  let v = 0
  for (const [a, b, h] of W) v = Math.max(v, win(t, a, a + 0.5, b - 0.5, b) * h)
  // gentle wave at the very end
  v = Math.max(v, win(t, A[11] + 15, A[11] + 15.8, A[11] + 22, A[11] + 22.5) * 0.35)
  return v
}
export function humanHop(t: number): number {
  const hops = [T_HATCH1, T_HATCH2, GROW_T[3]]
  let h = 0
  for (const th of hops) {
    const s = t - th
    if (s > 0 && s < 2.2) h = Math.max(h, Math.abs(Math.sin(s * 6.5)) * 34 * (1 - s / 2.2))
  }
  return h
}
export function humanLook(t: number): P {
  // x : -1 left .. 1 right, y: -1 up .. 1 down
  const up = win(t, A[7] + 0.9, A[7] + 1.6, A[7] + 3.4, A[7] + 3.9)
  const back = win(t, T_HATCH1 + 1.4, T_HATCH1 + 2, A[9] + 15, A[9] + 16)
  return [0.7 - 0.1 * up - 1.7 * 0, -up * 1 + back * 0.2]
}
export const bump = (t: number, a: number, b: number) => win(t, a, a + (b - a) * 0.3, a + (b - a) * 0.6, b)
