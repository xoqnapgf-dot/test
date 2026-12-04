import type { Pt } from "./types";

export const TAU = Math.PI * 2;
export const P = (x: number, y: number): Pt => ({ x, y });
export const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const deg = (d: number) => (d * Math.PI) / 180;
export const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 2.2);
export const easeIn = (t: number) => t * t * t;

export function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 16): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const mt = 1 - t;
    const a = mt * mt * mt;
    const b = 3 * mt * mt * t;
    const c = 3 * mt * t * t;
    const d = t * t * t;
    out.push(
      P(
        a * p0.x + b * p1.x + c * p2.x + d * p3.x,
        a * p0.y + b * p1.y + c * p2.y + d * p3.y,
      ),
    );
  }
  return out;
}

export function arc(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  n = 40,
): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * (i / n);
    out.push(P(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  return out;
}

/** 螺旋：半径从 r0 线性增至 r1，转 turns 圈 */
export function spiral(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  turns: number,
  n = 48,
  a0 = 0,
): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = a0 + t * turns * TAU;
    const r = r0 + (r1 - r0) * t;
    out.push(P(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  return out;
}

/** Catmull-Rom 平滑 */
export function smooth(pts: Pt[], closed = false, segs = 6): Pt[] {
  const n = pts.length;
  if (n < 3) return pts.slice();
  const out: Pt[] = [];
  const get = (i: number) =>
    closed ? pts[((i % n) + n) % n] : pts[clamp(i, 0, n - 1)];
  const count = closed ? n : n - 1;
  for (let i = 0; i < count; i++) {
    const p0 = get(i - 1),
      p1 = get(i),
      p2 = get(i + 1),
      p3 = get(i + 2);
    for (let j = 0; j < segs; j++) {
      const t = j / segs,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        P(
          0.5 *
            (2 * p1.x +
              (-p0.x + p2.x) * t +
              (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
              (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
          0.5 *
            (2 * p1.y +
              (-p0.y + p2.y) * t +
              (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
              (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
        ),
      );
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

export function rect(x0: number, y0: number, x1: number, y1: number): Pt[] {
  return [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
}

/** 毛边椭圆（用正弦叠加保证闭合连续） */
export function blob(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n = 36,
  rough = 0.1,
  seed = 1,
): Pt[] {
  const out: Pt[] = [];
  const ph = seed * 1.7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const r =
      1 +
      rough *
        (0.55 * Math.sin(3 * a + ph) +
          0.35 * Math.sin(5 * a + ph * 2.3) +
          0.25 * Math.sin(7 * a + 1.3 + ph) +
          0.15 * Math.sin(11 * a + 0.4 * ph));
    out.push(P(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r));
  }
  return out;
}

export function bbox(pts: Pt[]) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

export function centroid(pts: Pt[]): Pt {
  let x = 0,
    y = 0;
  for (const p of pts) {
    x += p.x;
    y += p.y;
  }
  return P(x / pts.length, y / pts.length);
}

export function pointInPoly(p: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x,
      yi = poly[i].y,
      xj = poly[j].x,
      yj = poly[j].y;
    const hit =
      yi > p.y !== yj > p.y &&
      p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

/** 在多边形内部生成来回扫描的填墨路径（像用宽笔一行行刷满） */
export function scanFill(
  polygon: Pt[],
  spacing: number,
  pad: number,
  angleDeg = 0,
): Pt[] {
  const a = deg(angleDeg);
  const cos = Math.cos(a),
    sin = Math.sin(a);
  const rot = polygon.map((p) => P(p.x * cos + p.y * sin, -p.x * sin + p.y * cos));
  const bb = bbox(rot);
  const out: Pt[] = [];
  let dir = 1;
  const h = bb.maxY - bb.minY;
  const n = Math.max(1, Math.ceil(h / spacing));
  for (let i = 0; i <= n; i++) {
    const y = bb.minY + h * (i / n);
    const yy = i === 0 ? y + 0.02 : i === n ? y - 0.02 : y;
    const xs: number[] = [];
    for (let j = 0; j < rot.length; j++) {
      const p = rot[j],
        q = rot[(j + 1) % rot.length];
      if ((p.y <= yy && q.y > yy) || (q.y <= yy && p.y > yy)) {
        xs.push(p.x + ((yy - p.y) * (q.x - p.x)) / (q.y - p.y));
      }
    }
    if (xs.length < 2) continue;
    xs.sort((u, v) => u - v);
    const x0 = xs[0] - pad,
      x1 = xs[xs.length - 1] + pad;
    if (dir === 1) out.push(P(x0, y), P(x1, y));
    else out.push(P(x1, y), P(x0, y));
    dir = -dir;
  }
  return out.map((p) => P(p.x * cos - p.y * sin, p.x * sin + p.y * cos));
}

/** 沿折线按弧长取样 */
export class PathSampler {
  readonly pts: Pt[];
  readonly cum: number[];
  readonly total: number;
  constructor(pts: Pt[]) {
    // 去掉重复点
    const clean: Pt[] = [];
    for (const p of pts) {
      const l = clean[clean.length - 1];
      if (!l || Math.abs(l.x - p.x) > 1e-4 || Math.abs(l.y - p.y) > 1e-4)
        clean.push(p);
    }
    if (clean.length === 1) clean.push(P(clean[0].x + 0.01, clean[0].y));
    this.pts = clean;
    this.cum = [0];
    for (let i = 1; i < clean.length; i++)
      this.cum.push(this.cum[i - 1] + dist(clean[i - 1], clean[i]));
    this.total = this.cum[this.cum.length - 1];
  }
  at(s: number): { x: number; y: number; angle: number } {
    const pts = this.pts,
      cum = this.cum;
    if (s <= 0) {
      const a = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      return { x: pts[0].x, y: pts[0].y, angle: a };
    }
    if (s >= this.total) {
      const n = pts.length - 1;
      const a = Math.atan2(pts[n].y - pts[n - 1].y, pts[n].x - pts[n - 1].x);
      return { x: pts[n].x, y: pts[n].y, angle: a };
    }
    let lo = 0,
      hi = cum.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= s) lo = mid;
      else hi = mid;
    }
    const segLen = cum[hi] - cum[lo] || 1;
    const t = (s - cum[lo]) / segLen;
    const a = pts[lo],
      b = pts[hi];
    return {
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      angle: Math.atan2(b.y - a.y, b.x - a.x),
    };
  }
}
