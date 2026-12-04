import { clamp, lerp, smooth } from './util'

/** era start times (s). era k lasts B[k]..B[k+1] */
export const B = [0, 13, 26, 39, 52, 64, 77, 93, 110]
export const DURATION = 110
export const TR = 2.0 // transition length, centred on each boundary
export const ERA_NAMES = ['charcoal', 'watercolor', 'woodcut', 'popart', 'crayon', 'pixel', 'glass', 'charcoal-night']
export const YEARS = ['1769', '1886', '1908', '1950s', '1970s', '1997', '2008', '']
/** which transition effect to use when entering era k (index k) */
export const TRANS = [0, 1, 0, 2, 1, 3, 1, 2]

export const eraAt = (t: number) => {
  for (let k = B.length - 2; k >= 0; k--) if (t >= B[k]) return k
  return 0
}

/** returns current pair of eras + mix progress */
export function transState(t: number): { a: number; b: number; m: number; type: number } {
  for (let k = 1; k < B.length - 1; k++) {
    const s = B[k] - TR / 2
    const e = B[k] + TR / 2
    if (t >= s && t < e) return { a: k - 1, b: k, m: (t - s) / TR, type: TRANS[k] }
  }
  const k = eraAt(t)
  return { a: k, b: k, m: 0, type: 0 }
}

/* ------------- scroll speed (px/s), integrated into a table ------------- */
function speed(t: number): number {
  const keys: [number, number][] = [
    [0, 0],
    [2.6, 0],
    [4.2, 70],
    [10.5, 70],
    [11.6, 0], // little bump into the wall
    [12.6, 0],
    [14, 120],
    [25, 130],
    [27, 160],
    [38, 170],
    [40, 220],
    [51, 230],
    [53, 260],
    [57, 200],
    [61, 40], // traffic grows
    [64, 10],
    [69.6, 0], // stuck in the jam
    [71.2, 0],
    [72.5, 280], // leaf: free again
    [77, 300],
    [86, 320],
    [92, 260],
    [96, 90],
    [99.5, 0], // parks beside the first car
    [110, 0],
  ]
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1]
      const [t1, v1] = keys[i]
      return lerp(v0, v1, smooth(clamp((t - t0) / (t1 - t0))))
    }
  }
  return 0
}

const HZ = 60
const TABLE: number[] = []
{
  let s = 0
  for (let i = 0; i <= (DURATION + 20) * HZ; i++) {
    TABLE.push(s)
    s += speed(i / HZ) / HZ
  }
}
export function scrollAt(t: number): number {
  const f = clamp(t, 0, DURATION + 19) * HZ
  const i = Math.floor(f)
  return lerp(TABLE[i], TABLE[i + 1] ?? TABLE[i], f - i)
}
export const speedAt = speed
