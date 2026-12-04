// 基础数学：可复现随机数、2D 单纯形噪声、插值工具
export type Rng = () => number;

/** mulberry32：32 位种子的快速可复现随机数 */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (x: number, a: number, b: number) =>
  x < a ? a : x > b ? b : x;

/** 与 GLSL 一致的 smoothstep（支持 a > b 反向） */
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Stefan Gustavson 的 2D 单纯形噪声，带种子置换表，输出约 [-1, 1] */
export function createNoise2D(rng: Rng) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = p[i];
    p[i] = p[j];
    p[j] = t;
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const gx = [1, -1, 1, -1, 1, -1, 0, 0];
  const gy = [1, 1, -1, -1, 0, 0, 1, -1];
  const F2 = 0.5 * (Math.sqrt(3) - 1);
  const G2 = (3 - Math.sqrt(3)) / 6;

  return (xin: number, yin: number): number => {
    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const t = (i + j) * G2;
    const x0 = xin - (i - t);
    const y0 = yin - (j - t);
    const i1 = x0 > y0 ? 1 : 0;
    const j1 = x0 > y0 ? 0 : 1;
    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y2 = y0 - 1 + 2 * G2;
    const ii = i & 255;
    const jj = j & 255;
    let n = 0;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 > 0) {
      const g = perm[ii + perm[jj]] & 7;
      t0 *= t0;
      n += t0 * t0 * (gx[g] * x0 + gy[g] * y0);
    }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 > 0) {
      const g = perm[ii + i1 + perm[jj + j1]] & 7;
      t1 *= t1;
      n += t1 * t1 * (gx[g] * x1 + gy[g] * y1);
    }
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 > 0) {
      const g = perm[ii + 1 + perm[jj + 1]] & 7;
      t2 *= t2;
      n += t2 * t2 * (gx[g] * x2 + gy[g] * y2);
    }
    return 70 * n;
  };
}

/** Bridson 泊松盘采样（2D），在 [-half, half]² 内，accept 决定是否保留 */
export function poissonDisk(
  rng: Rng,
  half: number,
  minDist: number,
  accept: (x: number, z: number) => boolean,
  maxPoints = 100000,
  k = 24
): [number, number][] {
  const cell = minDist / Math.SQRT2;
  const gw = Math.ceil((half * 2) / cell);
  const grid = new Int32Array(gw * gw).fill(-1);
  const pts: [number, number][] = [];
  const active: number[] = [];
  const gi = (x: number, z: number) => {
    const cx = Math.floor((x + half) / cell);
    const cz = Math.floor((z + half) / cell);
    return [cx, cz];
  };
  const add = (x: number, z: number) => {
    pts.push([x, z]);
    const [cx, cz] = gi(x, z);
    grid[cz * gw + cx] = pts.length - 1;
    active.push(pts.length - 1);
  };
  // 多个种子点，保证覆盖整个区域
  for (let s = 0; s < 40; s++) {
    const x = (rng() * 2 - 1) * half;
    const z = (rng() * 2 - 1) * half;
    add(x, z);
  }
  while (active.length && pts.length < maxPoints) {
    const ai = Math.floor(rng() * active.length);
    const [px, pz] = pts[active[ai]];
    let found = false;
    for (let n = 0; n < k; n++) {
      const a = rng() * Math.PI * 2;
      const r = minDist * (1 + rng());
      const x = px + Math.cos(a) * r;
      const z = pz + Math.sin(a) * r;
      if (x < -half || x >= half || z < -half || z >= half) continue;
      const [cx, cz] = gi(x, z);
      let ok = true;
      for (let dz = -2; dz <= 2 && ok; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ux = cx + dx;
          const uz = cz + dz;
          if (ux < 0 || uz < 0 || ux >= gw || uz >= gw) continue;
          const id = grid[uz * gw + ux];
          if (id < 0) continue;
          const q = pts[id];
          if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < minDist * minDist) {
            ok = false;
            break;
          }
        }
      }
      if (ok) {
        add(x, z);
        found = true;
        break;
      }
    }
    if (!found) active.splice(ai, 1);
  }
  return pts.filter(([x, z]) => accept(x, z));
}
