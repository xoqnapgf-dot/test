// 共用数学工具：缓动、确定性随机、周期值噪声
export type V = [number, number];
export const TAU = Math.PI * 2;

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
export const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
export const smoother = (x: number) => {
  const t = clamp(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const easeIn = (x: number) => clamp(x) ** 3;
export const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 3;
export const easeInOut = (x: number) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};
export const easeOutBack = (x: number, s = 1.70158) => {
  const t = clamp(x) - 1;
  return 1 + t * t * ((s + 1) * t + s);
};
export const easeOutElastic = (x: number) => {
  const t = clamp(x);
  if (t === 0 || t === 1) return t;
  return 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1;
};
export const bump = (x: number, w = 1) => Math.exp(-((x / w) ** 2));
export const pulse = (u: number, at: number, decay = 6) => (u < at ? 0 : Math.exp(-(u - at) * decay));
export const fract = (x: number) => x - Math.floor(x);
export const mix = lerp;

export function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash1(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
export function hash2(x: number, y: number, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}

export function noise1(x: number, seed = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash2(i, 0, seed), hash2(i + 1, 0, seed), u) * 2 - 1;
}

// 周期值噪声（px 为水平周期，用于可平铺纹理）
export function noise2(x: number, y: number, seed = 0, px = 1 << 20) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const w = (i: number) => ((i % px) + px) % px;
  const a = hash2(w(ix), iy, seed);
  const b = hash2(w(ix + 1), iy, seed);
  const c = hash2(w(ix), iy + 1, seed);
  const d = hash2(w(ix + 1), iy + 1, seed);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}

export function fbm2(x: number, y: number, oct = 4, seed = 0, px = 1 << 20) {
  let s = 0;
  let amp = 0.5;
  let f = 1;
  let p = px;
  for (let i = 0; i < oct; i++) {
    s += amp * noise2(x * f, y * f, seed + i * 17, p);
    f *= 2;
    p *= 2;
    amp *= 0.5;
  }
  return s;
}

// 慢动作/定格：返回累积“滞后”秒数。rate 在 a 处降到 0，保持 hold，再恢复。
export function freezeLag(u: number, a: number, ramp: number, hold: number) {
  // rate 从 1 线性降到 0（ramp），保持 0（hold），再线性升到 1（ramp）
  const b = a + ramp;
  const c = b + hold;
  const d = c + ramp;
  if (u <= a) return 0;
  if (u <= b) {
    const x = u - a;
    return (x * x) / (2 * ramp);
  }
  if (u <= c) return ramp / 2 + (u - b);
  if (u <= d) {
    const x = u - c;
    return ramp / 2 + hold + x - (x * x) / (2 * ramp);
  }
  return ramp + hold;
}

export const dist = (a: V, b: V) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const vlerp = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const rot = (p: V, a: number): V => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
