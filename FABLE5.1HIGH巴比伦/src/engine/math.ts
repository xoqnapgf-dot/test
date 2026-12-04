// ---------- deterministic random ----------
export class RNG {
  private s: number;
  constructor(seed: number) {
    this.s = seed >>> 0 || 1;
  }
  next(): number {
    // mulberry32
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number): number {
    return a + (b - a) * this.next();
  }
  int(a: number, b: number): number {
    return Math.floor(this.range(a, b + 1));
  }
  gauss(): number {
    let u = 0,
      v = 0;
    while (u === 0) u = this.next();
    while (v === 0) v = this.next();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }
  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  fork(): RNG {
    return new RNG(Math.floor(this.next() * 4294967295));
  }
}

// ---------- 1D value noise ----------
export class Noise1D {
  private vals: Float32Array;
  constructor(seed: number, size = 1024) {
    const r = new RNG(seed);
    this.vals = new Float32Array(size);
    for (let i = 0; i < size; i++) this.vals[i] = r.next() * 2 - 1;
  }
  at(x: number): number {
    const n = this.vals.length;
    const xi = Math.floor(x);
    const f = x - xi;
    const a = this.vals[((xi % n) + n) % n];
    const b = this.vals[(((xi + 1) % n) + n) % n];
    const t = f * f * (3 - 2 * f);
    return a + (b - a) * t;
  }
  fbm(x: number, oct = 3): number {
    let s = 0,
      amp = 1,
      fr = 1,
      norm = 0;
    for (let i = 0; i < oct; i++) {
      s += this.at(x * fr + i * 17.3) * amp;
      norm += amp;
      amp *= 0.5;
      fr *= 2.1;
    }
    return s / norm;
  }
}

// ---------- 2D value noise (for paper) ----------
export class Noise2D {
  private g: Float32Array;
  private n: number;
  constructor(seed: number, n = 256) {
    const r = new RNG(seed);
    this.n = n;
    this.g = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) this.g[i] = r.next();
  }
  at(x: number, y: number): number {
    const n = this.n;
    const xi = Math.floor(x),
      yi = Math.floor(y);
    const fx = x - xi,
      fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx),
      sy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % n) + n) % n,
      y0 = ((yi % n) + n) % n;
    const x1 = (x0 + 1) % n,
      y1 = (y0 + 1) % n;
    const a = this.g[y0 * n + x0],
      b = this.g[y0 * n + x1];
    const c = this.g[y1 * n + x0],
      d = this.g[y1 * n + x1];
    return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
  }
  fbm(x: number, y: number, oct = 4): number {
    let s = 0,
      amp = 1,
      fr = 1,
      norm = 0;
    for (let i = 0; i < oct; i++) {
      s += this.at(x * fr + i * 31.7, y * fr + i * 11.3) * amp;
      norm += amp;
      amp *= 0.5;
      fr *= 2;
    }
    return s / norm;
  }
}

// ---------- scalar helpers ----------
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number) => {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t: number) => Math.pow(clamp01(t), 3);

// ---------- 2D vectors / polylines ----------
export type P = [number, number];

export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function polylineLength(pts: P[]): number {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
  return L;
}

/** Resample polyline at ~step spacing (keeps endpoints). */
export function resample(pts: P[], step: number): P[] {
  if (pts.length < 2) return pts.slice();
  const out: P[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i];
    const d = dist(a, b);
    if (d === 0) continue;
    let s = step - carry;
    while (s < d) {
      const t = s / d;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      s += step;
    }
    carry = d - (s - step);
  }
  const last = pts[pts.length - 1];
  const l2 = out[out.length - 1];
  if (dist(last, l2) > step * 0.25) out.push(last);
  else out[out.length - 1] = last;
  return out;
}

/** Catmull-Rom smoothing through control points. */
export function catmull(pts: P[], seg = 8, closed = false): P[] {
  if (pts.length < 3) return pts.slice();
  const out: P[] = [];
  const n = pts.length;
  const get = (i: number) => (closed ? pts[((i % n) + n) % n] : pts[clamp(i, 0, n - 1)]);
  const count = closed ? n : n - 1;
  for (let i = 0; i < count; i++) {
    const p0 = get(i - 1),
      p1 = get(i),
      p2 = get(i + 1),
      p3 = get(i + 2);
    for (let j = 0; j < seg; j++) {
      const t = j / seg,
        t2 = t * t,
        t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

export function pointInPoly(x: number, y: number, poly: P[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0],
      yi = poly[i][1],
      xj = poly[j][0],
      yj = poly[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function bbox(pts: P[]): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of pts) {
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1];
    if (p[1] > y1) y1 = p[1];
  }
  return { x0, y0, x1, y1 };
}

export function polyArea(pts: P[]): number {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  return Math.abs(a) / 2;
}

export function centroid(pts: P[]): P {
  let x = 0,
    y = 0;
  for (const p of pts) {
    x += p[0];
    y += p[1];
  }
  return [x / pts.length, y / pts.length];
}

/** Subdivide polygon edges so that no edge is longer than maxLen. */
export function densify(poly: P[], maxLen: number): P[] {
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    const d = dist(a, b);
    const n = Math.max(1, Math.ceil(d / maxLen));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

/**
 * Watercolour polygon deformation (Tyler Hobbs style):
 * each edge's midpoint is displaced along the edge normal by a gaussian amount,
 * recursively. `vars` is a per-vertex variance array (0..1) that controls how wild that edge may get.
 */
export function deformPoly(poly: P[], vars: number[], depth: number, amount: number, rng: RNG): { pts: P[]; vars: number[] } {
  let pts = poly,
    vs = vars;
  for (let d = 0; d < depth; d++) {
    const np: P[] = [],
      nv: number[] = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i],
        b = pts[(i + 1) % n];
      const va = vs[i],
        vb = vs[(i + 1) % n];
      const mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2;
      const ex = b[0] - a[0],
        ey = b[1] - a[1];
      const len = Math.hypot(ex, ey) || 1;
      const nx = -ey / len,
        ny = ex / len;
      const v = (va + vb) / 2;
      const disp = rng.gauss() * amount * len * v;
      const along = rng.gauss() * amount * 0.35 * len * v;
      np.push(a, [mx + nx * disp + (ex / len) * along, my + ny * disp + (ey / len) * along]);
      nv.push(va, v * (0.7 + rng.next() * 0.6));
    }
    pts = np;
    vs = nv;
  }
  return { pts, vars: vs };
}

// ---------- colour ----------
export type RGB = [number, number, number];
export const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mixRGB = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const scaleRGB = (c: RGB, k: number): RGB => [clamp(c[0] * k, 0, 255), clamp(c[1] * k, 0, 255), clamp(c[2] * k, 0, 255)];
