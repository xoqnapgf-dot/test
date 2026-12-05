// 笔触工具包：墨线（粗细起伏、飞白）、粗糙线、晕染、点皴、排线
import type { Ctx } from './canvas';
import type { V } from './math';
import { noise1, noise2, rng, clamp, lerp } from './math';

export function resample(pts: V[], step: number): V[] {
  if (pts.length < 2) return pts.slice();
  const out: V[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let d = step - carry;
    while (d <= L) {
      const t = d / L;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      d += step;
    }
    carry = L - (d - step);
  }
  const last = pts[pts.length - 1];
  const pl = out[out.length - 1];
  if (Math.hypot(last[0] - pl[0], last[1] - pl[1]) > step * 0.25) out.push(last);
  return out;
}

export function bez(p0: V, p1: V, p2: V, p3: V, n = 24): V[] {
  const o: V[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const m = 1 - t;
    o.push([
      m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
      m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return o;
}

export function quad(p0: V, p1: V, p2: V, n = 16): V[] {
  const o: V[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const m = 1 - t;
    o.push([m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0], m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1]]);
  }
  return o;
}

// Catmull-Rom 平滑
export function smoothPts(pts: V[], n = 6, closed = false): V[] {
  if (pts.length < 3) return pts.slice();
  const out: V[] = [];
  const L = pts.length;
  const get = (i: number) => (closed ? pts[((i % L) + L) % L] : pts[clamp(i, 0, L - 1)]);
  const segs = closed ? L : L - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  if (!closed) out.push(pts[L - 1]);
  return out;
}

// 沿法线方向的噪声抖动
export function wobble(pts: V[], amp: number, freq = 0.05, seed = 0): V[] {
  const out: V[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(b[1] - a[1]);
    let ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l;
    ny /= l;
    const n = noise2(pts[i][0] * freq, pts[i][1] * freq, seed);
    out.push([pts[i][0] + nx * n * amp, pts[i][1] + ny * n * amp]);
  }
  return out;
}

export function jitterPts(pts: V[], amp: number, seed = 0, freq = 0.04): V[] {
  if (!amp) return pts;
  return pts.map((p) => [p[0] + noise2(p[0] * freq, p[1] * freq, seed) * amp, p[1] + noise2(p[0] * freq + 31.7, p[1] * freq, seed + 5) * amp] as V);
}

export interface InkOpts {
  w: number;
  color?: string;
  taperIn?: number;
  taperOut?: number;
  press?: (s: number) => number;
  dry?: number; // 0..1 飞白程度
  seed?: number;
  alpha?: number;
  wobble?: number;
  minW?: number;
}

// 墨线：粗细起伏的多边形；dry>0 时用多根“笔毫”线模拟飞白
export function inkStroke(g: Ctx, raw: V[], o: InkOpts) {
  if (raw.length < 2) return;
  const color = o.color ?? '#141210';
  const seed = o.seed ?? 1;
  const step = Math.max(1.5, o.w * 0.45);
  let pts = resample(raw, step);
  if (o.wobble) pts = wobble(pts, o.wobble, 0.03, seed);
  if (pts.length < 2) return;
  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1] || 1;
  const ti = o.taperIn ?? 0.12;
  const to = o.taperOut ?? 0.3;
  const minW = o.minW ?? 0.12;
  const widthAt = (i: number) => {
    const s = cum[i] / L;
    let p = 1;
    if (s < ti) p = lerp(minW, 1, Math.sqrt(s / ti));
    if (s > 1 - to) p = Math.min(p, lerp(minW, 1, Math.sqrt((1 - s) / to)));
    const pr = o.press ? o.press(s) : 1;
    return o.w * p * pr * (0.88 + 0.24 * noise1(cum[i] * 0.04 + seed * 3.1, seed));
  };
  const nrm = (i: number): V => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  g.save();
  g.globalAlpha = o.alpha ?? 1;
  const dry = o.dry ?? 0;
  if (dry <= 0) {
    const left: V[] = [];
    const right: V[] = [];
    for (let i = 0; i < pts.length; i++) {
      const n = nrm(i);
      const w = widthAt(i) / 2;
      left.push([pts[i][0] + n[0] * w, pts[i][1] + n[1] * w]);
      right.push([pts[i][0] - n[0] * w, pts[i][1] - n[1] * w]);
    }
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) g.lineTo(left[i][0], left[i][1]);
    for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
    g.closePath();
    g.fill();
    // 圆头起笔
    const w0 = widthAt(0) / 2;
    if (w0 > 0.8) {
      g.beginPath();
      g.arc(pts[0][0], pts[0][1], w0, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    const nb = clamp(Math.round(o.w / 1.3), 4, 16);
    g.strokeStyle = color;
    g.lineCap = 'round';
    for (let b = 0; b < nb; b++) {
      const off = b / (nb - 1) - 0.5;
      g.lineWidth = Math.max(0.6, (o.w / nb) * 1.9);
      g.beginPath();
      let pen = false;
      for (let i = 0; i < pts.length; i++) {
        const s = cum[i] / L;
        const thr = -0.6 + dry * 1.4 * s * s + Math.abs(off) * dry * 0.9;
        const on = noise1(cum[i] * 0.09 + b * 13.7, seed + b) > thr;
        const n = nrm(i);
        const w = widthAt(i);
        const x = pts[i][0] + n[0] * off * w;
        const y = pts[i][1] + n[1] * off * w;
        if (on) {
          if (!pen) g.moveTo(x, y);
          else g.lineTo(x, y);
          pen = true;
        } else pen = false;
      }
      g.stroke();
    }
  }
  g.restore();
}

// 简单粗糙线（铅笔、刻线）
export function roughLine(g: Ctx, pts: V[], lw: number, color: string, amp = 1.2, seed = 0, passes = 1, alpha = 1) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.globalAlpha = alpha;
  for (let p = 0; p < passes; p++) {
    const q = wobble(resample(pts, 6), amp, 0.06, seed + p * 7);
    g.beginPath();
    g.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]);
    g.stroke();
  }
  g.restore();
}

// 墨晕：多层不规则低透明度斑块
export function wash(g: Ctx, x: number, y: number, rx: number, ry: number, color: string, alpha: number, seed = 0, layers = 5) {
  const r = rng(seed);
  g.save();
  g.fillStyle = color;
  for (let l = 0; l < layers; l++) {
    g.globalAlpha = alpha / layers * (1.4 - l / layers);
    g.beginPath();
    const n = 28;
    const sc = 1 - l * 0.12;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + 0.22 * noise2(Math.cos(a) * 1.5 + l, Math.sin(a) * 1.5, seed + l);
      const px = x + Math.cos(a) * rx * sc * k + (r() - 0.5) * 2;
      const py = y + Math.sin(a) * ry * sc * k;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.fill();
  }
  g.restore();
}

// 雨点皴 / 苔点
export function dots(g: Ctx, poly: V[], count: number, size: number, color: string, seed = 0, alpha = 0.8) {
  let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
  for (const p of poly) {
    minx = Math.min(minx, p[0]);
    maxx = Math.max(maxx, p[0]);
    miny = Math.min(miny, p[1]);
    maxy = Math.max(maxy, p[1]);
  }
  const r = rng(seed);
  g.save();
  g.beginPath();
  g.moveTo(poly[0][0], poly[0][1]);
  for (const p of poly) g.lineTo(p[0], p[1]);
  g.closePath();
  g.clip();
  g.fillStyle = color;
  g.globalAlpha = alpha;
  g.beginPath();
  for (let i = 0; i < count; i++) {
    const x = lerp(minx, maxx, r());
    const y = lerp(miny, maxy, r());
    const s = size * (0.5 + r());
    g.moveTo(x + s, y);
    g.ellipse(x, y, s, s * 0.55, -0.6 + r() * 0.4, 0, Math.PI * 2);
  }
  g.fill();
  g.restore();
}

export function hatch(g: Ctx, poly: V[], angle: number, spacing: number, lw: number, color: string, alpha = 1, seed = 0) {
  let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
  for (const p of poly) {
    minx = Math.min(minx, p[0]);
    maxx = Math.max(maxx, p[0]);
    miny = Math.min(miny, p[1]);
    maxy = Math.max(maxy, p[1]);
  }
  const cx = (minx + maxx) / 2;
  const cy = (miny + maxy) / 2;
  const R = Math.hypot(maxx - minx, maxy - miny) / 2 + 2;
  g.save();
  g.beginPath();
  g.moveTo(poly[0][0], poly[0][1]);
  for (const p of poly) g.lineTo(p[0], p[1]);
  g.closePath();
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.globalAlpha = alpha;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  g.beginPath();
  for (let d = -R; d <= R; d += spacing) {
    const j = noise1(d * 0.3, seed) * spacing * 0.3;
    g.moveTo(cx + ca * -R - sa * (d + j), cy + sa * -R + ca * (d + j));
    g.lineTo(cx + ca * R - sa * (d + j), cy + sa * R + ca * (d + j));
  }
  g.stroke();
  g.restore();
}

export function fillPoly(g: Ctx, pts: V[], color: string, alpha = 1) {
  if (pts.length < 3) return;
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
  g.restore();
}

export function strokePoly(g: Ctx, pts: V[], color: string, lw: number, closed = false, alpha = 1) {
  if (pts.length < 2) return;
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  if (closed) g.closePath();
  g.stroke();
  g.restore();
}

export function ellipsePts(cx: number, cy: number, rx: number, ry: number, rot = 0, n = 36, a0 = 0, a1 = Math.PI * 2): V[] {
  const o: V[] = [];
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * (i / n);
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    o.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return o;
}
