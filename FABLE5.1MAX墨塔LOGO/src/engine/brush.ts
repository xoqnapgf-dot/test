import type { BrushKind, Profile, StrokeAction } from "./types";
import { mulberry32, hash1, noise1 } from "./rng";
import { PathSampler, TAU, smoothstep } from "./geometry";

export const SPRITE = 128;
const DISC = 102; // sprite 中墨点的直径（像素）
const R = DISC / 2;
const C = SPRITE / 2;

function mk(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = SPRITE;
  c.height = SPRITE;
  return [c, c.getContext("2d")!];
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.1, r), 0, TAU);
  ctx.fill();
}

/** 湿笔：圆润但边缘不规则，带细小缺口 */
function makeWet(seed: number) {
  const [c, ctx] = mk();
  const rng = mulberry32(seed);
  ctx.fillStyle = "#000";
  for (let i = 0; i < 16; i++) {
    const a = rng() * TAU;
    const d = rng() * R * 0.2;
    const rr = R * (0.7 + rng() * 0.28);
    ctx.globalAlpha = 0.5 + rng() * 0.5;
    circle(ctx, C + Math.cos(a) * d, C + Math.sin(a) * d, rr);
  }
  ctx.globalAlpha = 1;
  circle(ctx, C, C, R * 0.64);
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 46; i++) {
    const a = rng() * TAU;
    const d = R * (0.74 + rng() * 0.36);
    ctx.globalAlpha = 0.25 + rng() * 0.75;
    circle(ctx, C + Math.cos(a) * d, C + Math.sin(a) * d, 0.8 + rng() * 4);
  }
  return c;
}

/** 枯笔：顺着运笔方向的丝缕（飞白） */
function makeDry(seed: number) {
  const [c, ctx] = mk();
  const rng = mulberry32(seed);
  ctx.save();
  ctx.beginPath();
  ctx.arc(C, C, R, 0, TAU);
  ctx.clip();
  ctx.fillStyle = "#000";
  const nb = 30;
  for (let i = 0; i < nb; i++) {
    const y = C + (rng() * 2 - 1) * R * 0.96;
    const th = 0.7 + rng() * 3.4;
    const half = Math.sqrt(Math.max(0, R * R - (y - C) * (y - C)));
    const x0 = C - half * (0.55 + rng() * 0.45);
    const x1 = C + half * (0.55 + rng() * 0.45);
    ctx.globalAlpha = 0.3 + rng() * 0.7;
    ctx.fillRect(x0, y - th / 2, x1 - x0, th);
  }
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.ellipse(C, C, R * 0.92, R * 0.34, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  return c;
}

/** 细笔：实心、轻微毛边 */
function makeFine(seed: number) {
  const [c, ctx] = mk();
  const rng = mulberry32(seed);
  const g = ctx.createRadialGradient(C, C, 0, C, C, R);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.8, "rgba(0,0,0,1)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  circle(ctx, C, C, R);
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 10; i++) {
    const a = rng() * TAU;
    const d = R * (0.8 + rng() * 0.25);
    ctx.globalAlpha = 0.5 + rng() * 0.5;
    circle(ctx, C + Math.cos(a) * d, C + Math.sin(a) * d, 1 + rng() * 3);
  }
  return c;
}

/** 软笔：高斯羽化 */
function makeSoft() {
  const [c, ctx] = mk();
  const g = ctx.createRadialGradient(C, C, 0, C, C, R);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.35, "rgba(0,0,0,0.85)");
  g.addColorStop(0.7, "rgba(0,0,0,0.35)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  circle(ctx, C, C, R);
  return c;
}

function makeBleed() {
  const [c, ctx] = mk();
  const g = ctx.createRadialGradient(C, C, 0, C, C, R);
  g.addColorStop(0, "rgba(0,0,0,0.9)");
  g.addColorStop(0.55, "rgba(0,0,0,0.5)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  circle(ctx, C, C, R);
  return c;
}

export class BrushKit {
  sprites: Record<BrushKind, HTMLCanvasElement[]>;
  bleed: HTMLCanvasElement;
  constructor() {
    const v = (f: (s: number) => HTMLCanvasElement, n: number) =>
      Array.from({ length: n }, (_, i) => f(100 + i * 37));
    this.sprites = {
      wet: v(makeWet, 7),
      dry: v(makeDry, 7),
      fine: v(makeFine, 5),
      soft: [makeSoft()],
    };
    this.bleed = makeBleed();
  }
}

export function profile(p: Profile, u: number): number {
  switch (p) {
    case "flat":
      return 1;
    case "taper":
      return (
        (0.12 + 0.88 * smoothstep(0, 0.13, u)) *
        (1 - 0.74 * smoothstep(0.68, 1, u))
      );
    case "press":
      return 1 - 0.78 * Math.pow(u, 1.4);
    case "needle":
      return Math.max(0.04, 1 - 0.97 * u);
    case "grow":
      return 0.32 + 0.68 * u;
    case "enso":
      if (u < 0.06) return 0.55 + 0.45 * (u / 0.06);
      if (u > 0.8) return 1 - 0.52 * ((u - 0.8) / 0.2);
      return 1;
    case "dab":
      return 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, u));
  }
}

/** 运笔速度曲线：进度 → 已画弧长比例 */
export function strokeEase(p: Profile, t: number): number {
  if (p === "flat") return t; // 填墨来回扫，匀速
  if (p === "press" || p === "needle") return 1 - Math.pow(1 - t, 1.7);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export interface StrokeRuntime {
  sampler: PathSampler;
  spacing: number;
  nextIndex: number;
}

export function makeRuntime(a: StrokeAction): StrokeRuntime {
  const sampler = new PathSampler(a.pts);
  const spacing = Math.max(0.8, a.width * 0.1);
  return { sampler, spacing, nextIndex: 0 };
}

/**
 * 把一段笔画（弧长 0..toLen）盖章到墨层。
 * ctx 的坐标系：logo 坐标 × scale。
 */
export function drawStamps(
  ctx: CanvasRenderingContext2D,
  scale: number,
  kit: BrushKit,
  a: StrokeAction,
  rt: StrokeRuntime,
  toLen: number,
) {
  const { sampler, spacing } = rt;
  const total = sampler.total;
  const variants = kit.sprites[a.brush];
  const dryVariants = kit.sprites.dry;
  const erase = a.mode === "erase";
  ctx.globalCompositeOperation = erase ? "destination-out" : "source-over";
  const round = a.brush === "wet" || a.brush === "fine";

  let i = rt.nextIndex;
  const limit = Math.min(toLen, total);
  while (i * spacing <= limit) {
    const s = i * spacing;
    const u = total > 0 ? s / total : 0;
    const pt = sampler.at(s);
    const wn = 1 + 0.16 * (noise1(s / 22, a.seed) - 0.5) * 2 * a.jitter;
    const w = Math.max(0.5, a.width * profile(a.profile, u) * wn);
    const jit = (noise1(s / 37, a.seed + 99) - 0.5) * 2 * (a.width * 0.07 + 0.4) * a.jitter;
    const nx = -Math.sin(pt.angle),
      ny = Math.cos(pt.angle);
    const x = pt.x + nx * jit,
      y = pt.y + ny * jit;

    let alpha = a.alpha;
    let sprite = variants[(i * 7 + a.seed) % variants.length];
    let rot = pt.angle;
    let dry = 0;
    if (a.dryEnd !== undefined && u > a.dryEnd) {
      dry = (u - a.dryEnd) / (1 - a.dryEnd);
      if (hash1(i + a.seed * 13) < dry * 0.95 + 0.05)
        sprite = dryVariants[(i * 5 + a.seed) % dryVariants.length];
      alpha *= 1 - 0.5 * dry;
    }
    if (round) rot += (hash1(i * 3 + a.seed) - 0.5) * 0.8;

    const k = scale;
    if (a.brush === "wet" && !erase && dry < 0.35 && w > 3) {
      // 洇墨光晕
      const sw = ((w * 1.55) / DISC) * k;
      const c = Math.cos(rot) * sw,
        sn = Math.sin(rot) * sw;
      ctx.setTransform(c, sn, -sn, c, x * k, y * k);
      ctx.globalAlpha = 0.013 * (1 - dry / 0.35);
      ctx.drawImage(kit.bleed, -C, -C);
    }
    const sw = (w / DISC) * k;
    const c = Math.cos(rot) * sw,
      sn = Math.sin(rot) * sw;
    ctx.setTransform(c, sn, -sn, c, x * k, y * k);
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, -C, -C);
    i++;
  }
  rt.nextIndex = i;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
