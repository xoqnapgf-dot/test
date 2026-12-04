import { Region, Stroke } from "./core";
import { P, RGB, RNG, Noise1D, Noise2D, deformPoly, densify, polyArea, rgba, clamp, lerp } from "./math";

export const PAPER_RGB: RGB = [244, 236, 220];
const GRAPHITE: RGB = [52, 48, 60];

// ------------------------------------------------------------------
// paper
// ------------------------------------------------------------------
export function makePaper(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  // low-res fibre field
  const lw = Math.max(64, Math.round(w / 3)),
    lh = Math.max(36, Math.round(h / 3));
  const low = document.createElement("canvas");
  low.width = lw;
  low.height = lh;
  const lctx = low.getContext("2d")!;
  const img = lctx.createImageData(lw, lh);
  const n = new Noise2D(7);
  const n2 = new Noise2D(13);
  const d = img.data;
  for (let y = 0; y < lh; y++) {
    for (let x = 0; x < lw; x++) {
      const u = x / lw,
        v = y / lh;
      const f = n.fbm(x / 38, y / 38, 4); // 0..1 mottling
      const fib = n2.fbm(x / 3 + f * 6, y / 1.4, 2); // fine directional fibres
      let l = 0.965 + (f - 0.5) * 0.06 + (fib - 0.5) * 0.045;
      // soft vignette: slightly darker toward edges
      const vx = (u - 0.5) * 2,
        vy = (v - 0.5) * 2;
      l -= Math.pow(vx * vx + vy * vy, 1.6) * 0.045;
      const i = (y * lw + x) * 4;
      d[i] = clamp(PAPER_RGB[0] * l, 0, 255);
      d[i + 1] = clamp(PAPER_RGB[1] * l * (1 - (f - 0.5) * 0.02), 0, 255);
      d[i + 2] = clamp(PAPER_RGB[2] * l * (1 - (f - 0.5) * 0.05), 0, 255);
      d[i + 3] = 255;
    }
  }
  lctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(low, 0, 0, w, h);
  // fine grain + speckles
  const g = makeGrainTile(96, 0.09, 3);
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = ctx.createPattern(g, "repeat")!;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  const r = new RNG(31);
  for (let i = 0; i < (w * h) / 9000; i++) {
    ctx.fillStyle = `rgba(120,100,80,${r.range(0.03, 0.12)})`;
    ctx.beginPath();
    ctx.arc(r.range(0, w), r.range(0, h), r.range(0.5, 1.6), 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

/** tile of random dark dots (alpha=strength) */
export function makeGrainTile(size: number, strength: number, seed: number, color: RGB = [70, 60, 55]): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const r = new RNG(seed);
  for (let i = 0; i < size * size; i++) {
    const a = Math.pow(r.next(), 2.2) * strength;
    img.data[i * 4] = color[0];
    img.data[i * 4 + 1] = color[1];
    img.data[i * 4 + 2] = color[2];
    img.data[i * 4 + 3] = a * 255;
  }
  ctx.putImageData(img, 0, 0);
  // white where no dot (for multiply usage): composite over white
  const out = document.createElement("canvas");
  out.width = size;
  out.height = size;
  const o = out.getContext("2d")!;
  o.fillStyle = "#fff";
  o.fillRect(0, 0, size, size);
  o.drawImage(c, 0, 0);
  return out;
}

/** graphite pattern: transparent tile with noisy dark dots (used as strokeStyle) */
export function makeGraphitePattern(ctx: CanvasRenderingContext2D, scale: number): CanvasPattern {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  const img = g.createImageData(size, size);
  const r = new RNG(77);
  const n = new Noise2D(5, 64);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const tooth = n.fbm(x / 4.5, y / 4.5, 2); // paper tooth
      const a = clamp(0.35 + r.next() * 0.65 * (0.4 + tooth), 0, 1);
      img.data[i] = GRAPHITE[0];
      img.data[i + 1] = GRAPHITE[1];
      img.data[i + 2] = GRAPHITE[2];
      img.data[i + 3] = a * 255;
    }
  g.putImageData(img, 0, 0);
  const pat = ctx.createPattern(c, "repeat")!;
  const m = new DOMMatrix();
  m.a = Math.max(0.6, scale * 0.8);
  m.d = Math.max(0.6, scale * 0.8);
  pat.setTransform(m);
  return pat;
}

// ------------------------------------------------------------------
// strokes
// ------------------------------------------------------------------
const pressureNoise = new Noise1D(4242);

function pressure(s: Stroke, len: number): number {
  const u = len / s.len;
  const inE = Math.min(1, u / 0.08);
  const outE = Math.min(1, (1 - u) / 0.1);
  const taper = Math.sqrt(Math.max(0, Math.min(inE, outE)));
  const wob = 0.8 + 0.2 * pressureNoise.fbm(s.seed * 3.1 + len / 40, 2);
  return (0.25 + 0.75 * taper) * wob;
}

export interface StrokeCtx {
  ctx: CanvasRenderingContext2D;
  scale: number; // world→layer pixels
  graphite: CanvasPattern;
}

/** point on stroke at arc length */
export function pointAt(s: Stroke, len: number): P {
  const cum = s.cum;
  if (len <= 0) return s.pts[0];
  if (len >= s.len) return s.pts[s.pts.length - 1];
  let lo = 0,
    hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= len) lo = mid;
    else hi = mid;
  }
  const t = (len - cum[lo]) / (cum[hi] - cum[lo] || 1);
  const a = s.pts[lo],
    b = s.pts[hi];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** draw the part of a stroke between arc lengths [from,to] */
export function drawStrokePart(sc: StrokeCtx, s: Stroke, from: number, to: number) {
  if (to <= from) return;
  const { ctx, scale } = sc;
  const cum = s.cum;
  // find starting index
  let i = 0;
  let lo = 0,
    hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= from) lo = mid;
    else hi = mid;
  }
  i = lo;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const ink = s.style === "ink" || s.style === "inkLight";
  const color = s.color ?? GRAPHITE;
  let baseW = s.width;
  let baseA = s.alpha;
  if (s.style === "construction") {
    baseW *= 0.85;
    baseA *= 0.8;
  } else if (s.style === "soft") {
    baseW *= 1.15;
    baseA *= 0.85;
  }
  const passes = s.doubled ? 2 : 1;
  for (let pass = 0; pass < passes; pass++) {
    // the second pass is a lighter, slightly offset re-trace (sketchy double line)
    const off = pass === 0 ? 0 : 1.6;
    const offA = pass === 0 ? 1 : 0.45;
    const nx = Math.sin(s.seed * 1.3) * off,
      ny = Math.cos(s.seed * 2.1) * off;
    let prev = pointAt(s, from);
    let l = from;
    let k = i + 1;
    while (l < to && k < cum.length) {
      const nextL = Math.min(cum[k], to);
      const p = nextL >= cum[k] ? s.pts[k] : pointAt(s, nextL);
      const pr = pressure(s, (l + nextL) / 2);
      const w = Math.max(0.35, baseW * (ink ? 0.55 + 0.45 * pr : 0.6 + 0.6 * pr));
      const a = clamp(baseA * (ink ? 0.7 + 0.3 * pr : 0.55 + 0.45 * pr) * offA, 0, 1);
      ctx.lineWidth = w;
      if (ink) {
        ctx.strokeStyle = rgba(color, a);
        ctx.beginPath();
        ctx.moveTo(prev[0] + nx, prev[1] + ny);
        ctx.lineTo(p[0] + nx, p[1] + ny);
        ctx.stroke();
      } else {
        // graphite: grain pattern + thin dark core
        ctx.globalAlpha = a;
        ctx.strokeStyle = sc.graphite;
        ctx.beginPath();
        ctx.moveTo(prev[0] + nx, prev[1] + ny);
        ctx.lineTo(p[0] + nx, p[1] + ny);
        ctx.stroke();
        ctx.globalAlpha = a * 0.55;
        ctx.lineWidth = w * 0.45;
        ctx.strokeStyle = rgba(GRAPHITE, 1);
        ctx.beginPath();
        ctx.moveTo(prev[0] + nx + 0.2, prev[1] + ny);
        ctx.lineTo(p[0] + nx + 0.2, p[1] + ny);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      prev = p;
      l = nextL;
      if (nextL >= cum[k]) k++;
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------
// watercolour regions
// ------------------------------------------------------------------
export function prepareRegion(r: Region) {
  if (r.prepared) return;
  const rng = new RNG(r.seed);
  const area = polyArea(r.poly);
  const size = Math.sqrt(area);
  const maxLen = clamp(size / 7, 6, 60);
  const base = densify(r.poly, maxLen);
  const vars = base.map(() => r.variance * (0.55 + rng.next() * 0.9));
  const seed = deformPoly(base, vars, Math.min(r.depthDeform, 3), 0.28, rng);
  const out: P[][] = [];
  const jitter = r.jitter;
  for (let k = 0; k < r.layers; k++) {
    const d = deformPoly(seed.pts, seed.vars, 2, 0.14 + rng.next() * 0.12, rng);
    const ox = rng.gauss() * jitter,
      oy = rng.gauss() * jitter;
    out.push(d.pts.map((p) => [p[0] + ox, p[1] + oy] as P));
  }
  r.prepared = out;
}

export interface RegionCtx {
  ctx: CanvasRenderingContext2D;
  scale: number;
}

function tracePoly(ctx: CanvasRenderingContext2D, poly: P[]) {
  ctx.beginPath();
  ctx.moveTo(poly[0][0], poly[0][1]);
  for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
  ctx.closePath();
}

/** draw layers [from, to) of a region */
export function drawRegionLayers(rc: RegionCtx, r: Region, from: number, to: number) {
  prepareRegion(r);
  const { ctx, scale } = rc;
  const layers = r.prepared!;
  const rng = new RNG(r.seed ^ 0x5bd1e995);
  // advance rng deterministically to layer `from`
  for (let i = 0; i < from * 4; i++) rng.next();
  ctx.save();
  ctx.scale(scale, scale);
  if (from === 0 && r.lift > 0) {
    ctx.fillStyle = rgba(PAPER_RGB, r.lift);
    tracePoly(ctx, layers[0]);
    ctx.fill();
  }
  for (let k = from; k < to && k < layers.length; k++) {
    const poly = layers[k];
    const cj = rng.gauss() * 7;
    const aj = 0.8 + rng.next() * 0.4;
    const a = clamp(r.alpha * aj, 0, 1);
    rng.next();
    rng.next();
    if (r.grad) {
      const g = ctx.createLinearGradient(r.grad.from[0], r.grad.from[1], r.grad.to[0], r.grad.to[1]);
      g.addColorStop(0, rgba(jit(r.grad.c0, cj), a));
      g.addColorStop(1, rgba(jit(r.grad.c1, cj), a));
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = rgba(jit(r.color, cj), a);
    }
    tracePoly(ctx, poly);
    ctx.fill();
    if (r.edge > 0) {
      // pigment settling at the edge (back-run)
      ctx.strokeStyle = rgba(jit(r.color, cj - 10), r.edge);
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function jit(c: RGB, d: number): RGB {
  return [clamp(c[0] + d, 0, 255), clamp(c[1] + d * 0.8, 0, 255), clamp(c[2] + d * 0.6, 0, 255)];
}

export { lerp };
