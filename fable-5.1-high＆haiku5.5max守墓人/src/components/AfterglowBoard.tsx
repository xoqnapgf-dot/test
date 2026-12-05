import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { afterglowPhases, afterglowNote } from "../data/content";

/**
 * 「暮之墓」残光板（示意动画）
 *  - 三张预先绘制好的底图：白昼版（颜色收敛）、暮色版（颜色饱和、鳞云与落日）、晓版（东侧白光、放射光芒、海面反光）。
 *  - 一张缩小的光晕图，以加法混合叠加，模拟颜料在暗环境中自身发光。
 *  - 约 9000 个颗粒：提供沙的颗粒质感；终焉时飘散，晓时在东侧的白光中重新排列。
 */

type Gr = {
  u: number;
  v: number;
  du: number;
  dv: number;
  dl: number;
  tu: number;
  tv: number;
  tr: number;
  tg: number;
  tb: number;
  jt: number;
};

type Data = {
  grains: Gr[];
  cDay: Uint8ClampedArray;
  cDusk: Uint8ClampedArray;
  sparkle: number[];
  baseDay: HTMLCanvasElement;
  baseDusk: HTMLCanvasElement;
  baseDawn: HTMLCanvasElement;
  bloom: HTMLCanvasElement;
};

const A = 1.6; // 画板宽高比（宽 ÷ 高）
const HZ = 0.64; // 地平线（占高度的比例）
const SUN_U = 0.3; // 落日在西（左）
const DAWN_U = 0.72; // 晓光在东（右）
const N = 9000; // 颗粒数
const PW = 1200; // 底图分辨率（宽）
const PH = 750; // 底图分辨率（高）
const DURATION = 24000; // 「播放一夜」的时长（毫秒）

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (c1: number[], c2: number[], t: number): number[] => [
  lerp(c1[0], c2[0], t),
  lerp(c1[1], c2[1], t),
  lerp(c1[2], c2[2], t),
];
const c8 = (x: number) => (x < 0 ? 0 : x > 255 ? 255 : Math.round(x));
const lumOf = (c: number[]) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const satC = (c: number[], s: number): number[] => {
  const l = lumOf(c);
  return [c8(l + (c[0] - l) * s), c8(l + (c[1] - l) * s), c8(l + (c[2] - l) * s)];
};
const rgbS = (c: number[], a = 1) => `rgba(${c8(c[0])},${c8(c[1])},${c8(c[2])},${a})`;

const SKY: [number, number[]][] = [
  [0, [44, 36, 80]],
  [0.25, [88, 58, 110]],
  [0.5, [170, 92, 120]],
  [0.75, [224, 128, 88]],
  [0.92, [242, 186, 118]],
  [1, [250, 210, 146]],
];

function skyCol(k: number): number[] {
  for (let i = 1; i < SKY.length; i++) {
    const [k1, c1] = SKY[i - 1];
    const [k2, c2] = SKY[i];
    if (k <= k2) return mix3(c1, c2, (k - k1) / (k2 - k1));
  }
  return SKY[SKY.length - 1][1];
}

/** 可复现的伪随机数（mulberry32 变体） */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 鳞云的几何：一排排错落的圆顶（双方共享，保证白昼与暮色版的位置一致） */
type Cl = { u: number; v: number; ru: number; rv: number; L: number };
let cloudCache: Cl[] | null = null;
function clouds(): Cl[] {
  if (cloudCache) return cloudCache;
  const rnd = rng(20240607);
  const out: Cl[] = [];
  let row = 0;
  for (let v = 0.03; v < HZ - 0.01; v += 0.0135 + rnd() * 0.002) {
    let u = -0.05 + (row % 2) * 0.012 + rnd() * 0.01;
    while (u < 1.05) {
      const ru = 0.015 + rnd() * 0.009;
      const rv = 0.0058 + rnd() * 0.0035;
      if (rnd() > 0.08) {
        const cu = u + ru;
        // 落日附近的云被照亮
        const L = Math.exp(-(((cu - SUN_U) * A) ** 2 + ((v - HZ) * 1.6) ** 2) * 4);
        out.push({ u: cu, v, ru, rv, L });
      }
      u += ru * (1.7 + rnd() * 0.3);
    }
    row++;
  }
  cloudCache = out;
  return out;
}

/** 沙的颗粒质感：对底图的像素加入轻微噪声 */
function texture(ctx: CanvasRenderingContext2D) {
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 16;
    d[i] = c8(d[i] + n);
    d[i + 1] = c8(d[i + 1] + n);
    d[i + 2] = c8(d[i + 2] + n);
  }
  ctx.putImageData(img, 0, 0);
}

/** 暮色版（sat 越大越鲜艳）：天空、鳞云、落日、海面与反光 */
function drawDusk(ctx: CanvasRenderingContext2D, sat: number) {
  const sk = (k: number) => satC(skyCol(clamp(k)), sat);

  const g = ctx.createLinearGradient(0, 0, 0, HZ * PH);
  for (let i = 0; i <= 12; i++) {
    const k = i / 12;
    g.addColorStop(k, rgbS(sk(k)));
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);

  for (const cl of clouds()) {
    const x = cl.u * PW;
    const y = cl.v * PH;
    const rx = cl.ru * PW;
    const ry = cl.rv * PH * 1.6;
    const bc = sk(cl.v / HZ);
    const top = mix3(bc, [34, 26, 56], 0.6);
    const lit = mix3(bc, [255, 226, 172], 0.2 + 0.75 * cl.L);
    const gr = ctx.createLinearGradient(0, y - ry, 0, y);
    gr.addColorStop(0, rgbS(top));
    gr.addColorStop(1, rgbS(lit));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
  }

  const sx = SUN_U * PW;
  const sy = HZ * PH;
  const sr = 0.13 * PH;
  const halo = ctx.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 3.4);
  halo.addColorStop(0, `rgba(255,222,160,${sat > 1 ? 0.75 : 0.42})`);
  halo.addColorStop(0.4, "rgba(255,190,120,0.22)");
  halo.addColorStop(1, "rgba(255,170,110,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, PW, sy);

  const disc = ctx.createRadialGradient(sx, sy - sr * 0.35, sr * 0.1, sx, sy, sr);
  disc.addColorStop(0, "rgb(255,240,200)");
  disc.addColorStop(0.6, "rgb(255,196,118)");
  disc.addColorStop(1, "rgb(240,140,84)");
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.fill();

  const sea = ctx.createLinearGradient(0, sy, 0, PH);
  sea.addColorStop(0, rgbS(satC([92, 88, 124], sat)));
  sea.addColorStop(0.35, rgbS(satC([46, 48, 84], sat)));
  sea.addColorStop(1, rgbS(satC([14, 18, 32], sat)));
  ctx.fillStyle = sea;
  ctx.fillRect(0, sy, PW, PH - sy);

  const r2 = rng(99);
  for (let i = 0; i < 900; i++) {
    const gx = sx + (r2() + r2() + r2() - 1.5) * 0.26 * PW;
    const depth = Math.pow(r2(), 1.3);
    const gy = sy + depth * (PH - sy);
    const fall = Math.exp(-Math.abs(gx - sx) / (0.11 * PW));
    const len = (5 + r2() * 18) * (1 - depth * 0.6);
    ctx.fillStyle = `rgba(255,214,140,${(0.1 + 0.7 * fall * r2()).toFixed(3)})`;
    ctx.fillRect(gx - len / 2, gy, len, 1 + r2() * 1.6);
  }

  texture(ctx);
}

/** 晓版：夜空渐白，东侧（右）升起白金色的日，放射状的光芒，海面的反光 */
function drawDawn(ctx: CanvasRenderingContext2D) {
  const sx = DAWN_U * PW;
  const sy = HZ * PH;
  const sr = 0.13 * PH;

  const sky = ctx.createLinearGradient(0, 0, 0, sy);
  sky.addColorStop(0, "rgb(14,14,34)");
  sky.addColorStop(0.55, "rgb(52,46,84)");
  sky.addColorStop(0.9, "rgb(170,132,150)");
  sky.addColorStop(1, "rgb(250,222,190)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PW, sy);

  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 0.6 * PW);
  glow.addColorStop(0, "rgba(255,250,236,0.95)");
  glow.addColorStop(0.15, "rgba(255,236,190,0.7)");
  glow.addColorStop(0.5, "rgba(255,200,140,0.2)");
  glow.addColorStop(1, "rgba(255,200,140,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, PW, sy);

  const r3 = rng(31337);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 120; i++) {
    const ang = Math.PI + ((i + 0.5 + (r3() - 0.5) * 0.6) / 120) * Math.PI;
    const len = 0.7 * PW * (0.35 + r3() * 0.65);
    ctx.strokeStyle = `rgba(255,236,190,${(0.04 + r3() * 0.1).toFixed(3)})`;
    ctx.lineWidth = 0.8 + r3() * 2.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";

  ctx.fillStyle = "rgb(255,252,242)";
  ctx.beginPath();
  ctx.arc(sx, sy, sr, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  const sea = ctx.createLinearGradient(0, sy, 0, PH);
  sea.addColorStop(0, "rgb(170,178,196)");
  sea.addColorStop(0.25, "rgb(60,66,92)");
  sea.addColorStop(1, "rgb(16,20,34)");
  ctx.fillStyle = sea;
  ctx.fillRect(0, sy, PW, PH - sy);

  for (let i = 0; i < 160; i++) {
    const gx = sx + (r3() + r3() + r3() - 1.5) * 0.12 * PW;
    const depth = Math.pow(r3(), 1.2);
    const gy = sy + depth * (PH - sy);
    const fall = Math.exp(-Math.abs(gx - sx) / (0.07 * PW));
    ctx.fillStyle = `rgba(255,236,190,${(0.1 + 0.5 * fall * r3()).toFixed(3)})`;
    ctx.fillRect(gx - 1, gy, 2 + r3() * 4, 1 + r3() * 2);
  }

  texture(ctx);
}

/** 终焉之后，颗粒重新排列的目标：晓日（半圆）、放射状光芒、海面的反光 */
function dawnTarget(rnd: () => number) {
  const x = rnd();
  if (x < 0.34) {
    const ang = Math.PI + rnd() * Math.PI;
    const rr = 0.15 * Math.sqrt(rnd());
    const c = mix3([255, 250, 238], [255, 226, 160], rnd() * 0.5);
    return { u: DAWN_U + (Math.cos(ang) * rr) / A, v: HZ + Math.sin(ang) * rr, r: c[0], g: c[1], b: c[2] };
  }
  if (x < 0.8) {
    const ang = Math.PI + rnd() * Math.PI;
    const rr = 0.15 + Math.pow(rnd(), 1.5) * 0.55;
    const c = mix3([255, 236, 190], [250, 246, 232], clamp((rr - 0.15) / 0.55));
    return {
      u: DAWN_U + (Math.cos(ang) * rr) / A,
      v: HZ + Math.sin(ang) * rr * 0.8,
      r: c[0],
      g: c[1],
      b: c[2],
    };
  }
  const gx = (rnd() + rnd() + rnd() - 1.5) * 0.12;
  const vy = rnd() * 0.36;
  const c = mix3([200, 210, 226], [70, 80, 108], clamp(vy / 0.36));
  return { u: DAWN_U + gx, v: HZ + vy, r: c[0], g: c[1], b: c[2] };
}

function buildData(): Data {
  const mk = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  const baseDay = mk(PW, PH);
  const baseDusk = mk(PW, PH);
  const baseDawn = mk(PW, PH);
  const bloom = mk(160, 100);
  const dayCtx = baseDay.getContext("2d");
  const duskCtx = baseDusk.getContext("2d");
  const dawnCtx = baseDawn.getContext("2d");
  const bloomCtx = bloom.getContext("2d");
  if (!dayCtx || !duskCtx || !dawnCtx || !bloomCtx) {
    throw new Error("canvas 2d unavailable");
  }
  drawDusk(dayCtx, 0.72);
  drawDusk(duskCtx, 1.22);
  drawDawn(dawnCtx);
  bloomCtx.drawImage(baseDusk, 0, 0, 160, 100);

  const dayPx = dayCtx.getImageData(0, 0, PW, PH).data;
  const duskPx = duskCtx.getImageData(0, 0, PW, PH).data;

  const rnd = rng(4242);
  const grains: Gr[] = [];
  const cDay = new Uint8ClampedArray(N * 3);
  const cDusk = new Uint8ClampedArray(N * 3);
  const sparkle: number[] = [];
  for (let i = 0; i < N; i++) {
    const u = rnd();
    const v = rnd();
    const px = Math.min(PW - 1, Math.floor(u * PW));
    const py = Math.min(PH - 1, Math.floor(v * PH));
    const idx = (py * PW + px) * 4;
    const i3 = i * 3;
    cDay[i3] = dayPx[idx];
    cDay[i3 + 1] = dayPx[idx + 1];
    cDay[i3 + 2] = dayPx[idx + 2];
    cDusk[i3] = duskPx[idx];
    cDusk[i3 + 1] = duskPx[idx + 1];
    cDusk[i3 + 2] = duskPx[idx + 2];
    if (lumOf([duskPx[idx], duskPx[idx + 1], duskPx[idx + 2]]) > 196) sparkle.push(i);
    const tg = dawnTarget(rnd);
    grains.push({
      u,
      v,
      du: (rnd() - 0.5) * 0.24,
      dv: -(0.06 + rnd() * 0.32),
      dl: rnd() * 0.12,
      tu: tg.u,
      tv: tg.v,
      tr: tg.r,
      tg: tg.g,
      tb: tg.b,
      jt: (rnd() - 0.5) * 0.26,
    });
  }
  return { grains, cDay, cDusk, sparkle, baseDay, baseDusk, baseDawn, bloom };
}

function drawFrame(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, ms: number, D: Data) {
  const cssW = ctx.canvas.clientWidth || W;
  const dpr = W / cssW;

  // 环境的明暗：白昼为 1，夜里接近 0
  const env = 1 - 0.93 * smooth(0.04, 0.6, t);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.fillStyle = rgbS(mix3([38, 31, 25], [5, 4, 9], 1 - env));
  ctx.fillRect(0, 0, W, H);

  // 画板区域（宽高比固定为 A）
  const m = 0.04 * W;
  const bw = W - 2 * m;
  const bh = bw / A;
  const bx = m;
  const by = (H - bh) / 2;
  const pad = 0.012 * W;
  ctx.fillStyle = rgbS(mix3([92, 68, 46], [16, 12, 18], 1 - env));
  ctx.fillRect(bx - pad, by - pad, bw + 2 * pad, bh + 2 * pad);

  const duskA = smooth(0.02, 0.42, t); // 白昼 → 暮色
  const dissolve = smooth(0.7, 0.86, t); // 终焉：底图逐渐让位给飘散的颗粒
  const reA = smooth(0.88, 1, t); // 晓：东侧的光重新出现

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // 底图：白昼 → 暮色 → 晓
  ctx.globalAlpha = (1 - duskA) * (1 - dissolve);
  ctx.drawImage(D.baseDay, bx, by, bw, bh);
  ctx.globalAlpha = duskA * (1 - dissolve) * (1 - reA);
  ctx.drawImage(D.baseDusk, bx, by, bw, bh);
  ctx.globalAlpha = reA;
  ctx.drawImage(D.baseDawn, bx, by, bw, bh);
  ctx.globalAlpha = 1;

  // 残光：暗环境中，颜料自身的光晕（加法混合）
  const glowAmt = smooth(0.12, 0.45, t) * (1 - 0.9 * dissolve) * (1 - reA);
  if (glowAmt > 0.01) {
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.5 * glowAmt;
    ctx.drawImage(D.bloom, bx, by, bw, bh);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  // 颗粒：沙的质感；终焉时飘散；晓时重排
  const s = Math.max(1, dpr * 1.4);
  const { grains, cDay, cDusk } = D;
  for (let i = 0; i < N; i++) {
    const g = grains[i];
    const dd = smooth(0.7 + g.dl, 0.86 + g.dl, t);
    const uu = lerp(g.u + g.du * dd, g.tu, reA);
    const vv = lerp(g.v + g.dv * dd, g.tv, reA);
    const i3 = i * 3;
    const j = 1 + g.jt;
    let r = lerp(cDay[i3], cDusk[i3], duskA) * j;
    let gg = lerp(cDay[i3 + 1], cDusk[i3 + 1], duskA) * j;
    let b = lerp(cDay[i3 + 2], cDusk[i3 + 2], duskA) * j;
    r = lerp(r, g.tr, reA);
    gg = lerp(gg, g.tg, reA);
    b = lerp(b, g.tb, reA);
    const sz = s * (1 - 0.35 * dd);
    ctx.fillStyle = `rgb(${c8(r)},${c8(gg)},${c8(b)})`;
    ctx.fillRect(bx + uu * bw, by + vv * bh, sz, sz);
  }

  // 高光颗粒：暮色中向外放光
  const sparkA = glowAmt;
  if (sparkA > 0.02) {
    const pulse = 0.85 + 0.15 * Math.sin(ms / 800);
    ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < D.sparkle.length; k++) {
      const g = grains[D.sparkle[k]];
      const dd = smooth(0.7 + g.dl, 0.86 + g.dl, t);
      const uu = g.u + g.du * dd;
      const vv = g.v + g.dv * dd;
      const a = 0.18 * sparkA * pulse * (1 - dd);
      ctx.fillStyle = `rgba(255,200,120,${a.toFixed(3)})`;
      ctx.fillRect(bx + uu * bw - s, by + vv * bh - s, s * 3, s * 3);
    }
    ctx.globalCompositeOperation = "source-over";
  }

  // 东方的粉红（金星带）：暮色的后段，出现在右侧地平线附近
  const belt = smooth(0.18, 0.4, t) * (1 - smooth(0.82, 0.95, t));
  if (belt > 0.01) {
    const gx = bx + 0.93 * bw;
    const gy = by + HZ * bh;
    const rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 0.6 * bw);
    rg.addColorStop(0, `rgba(255,150,178,${(0.4 * belt).toFixed(3)})`);
    rg.addColorStop(1, "rgba(255,150,178,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(bx, by, bw, bh);
  }

  // 暗角
  const cx = W / 2;
  const cy = H / 2;
  const vg = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.35, cx, cy, Math.max(W, H) * 0.72);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, `rgba(0,0,0,${(0.25 + 0.35 * env).toFixed(3)})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

function phaseOf(t: number): number {
  let idx = 0;
  afterglowPhases.forEach((p, i) => {
    if (t + 1e-6 >= p.at) idx = i;
  });
  return idx;
}

export default function AfterglowBoard() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const cvsRef = useRef<HTMLCanvasElement | null>(null);
  const sliderRef = useRef<HTMLInputElement | null>(null);
  const tRef = useRef(0);
  const phaseRef = useRef(0);
  const playRef = useRef({ on: false, start: 0, from: 0 });
  const dataRef = useRef<Data | null>(null);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduce =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const wrap = wrapRef.current;
    const c = cvsRef.current;
    if (!wrap || !c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    if (!dataRef.current) dataRef.current = buildData();
    const data = dataRef.current;

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth;
      const h = Math.round(w / A);
      c.style.height = `${h}px`;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    };
    fit();
    const ro = new ResizeObserver(() => fit());
    ro.observe(wrap);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(c);

    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const pl = playRef.current;
      if (pl.on) {
        const nt = clamp(pl.from + (now - pl.start) / DURATION);
        tRef.current = nt;
        if (sliderRef.current) sliderRef.current.value = String(Math.round(nt * 1000));
        const p = phaseOf(nt);
        if (p !== phaseRef.current) {
          phaseRef.current = p;
          setPhase(p);
        }
        if (nt >= 1) {
          pl.on = false;
          setPlaying(false);
        }
      }
      if (!visible) return;
      drawFrame(ctx, c.width, c.height, tRef.current, now, data);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const onSlide = (e: ChangeEvent<HTMLInputElement>) => {
    const val = clamp(Number(e.target.value) / 1000);
    playRef.current.on = false;
    setPlaying(false);
    tRef.current = val;
    const p = phaseOf(val);
    phaseRef.current = p;
    setPhase(p);
  };

  const togglePlay = () => {
    const pl = playRef.current;
    if (pl.on) {
      pl.on = false;
      setPlaying(false);
      return;
    }
    if (tRef.current >= 1) tRef.current = 0;
    pl.on = true;
    pl.start = performance.now();
    pl.from = tRef.current;
    setPlaying(true);
  };

  const reset = () => {
    playRef.current.on = false;
    setPlaying(false);
    tRef.current = 0;
    phaseRef.current = 0;
    setPhase(0);
    if (sliderRef.current) sliderRef.current.value = "0";
  };

  const ph = afterglowPhases[phase];
  const last = afterglowPhases.length - 1;

  return (
    <div className="card overflow-hidden rounded-2xl">
      <div className="grid lg:grid-cols-[1fr_340px]">
        <div ref={wrapRef} className="relative bg-black/40">
          <canvas
            ref={cvsRef}
            className="block w-full"
            role="img"
            aria-label="暮色中的残光板：从日中到暮色、夜、终焉与黎明"
          />
        </div>

        <div className="flex flex-col gap-5 border-t border-sand/10 p-6 lg:border-l lg:border-t-0">
          <div>
            <div className="flex items-end justify-between gap-3">
              <span className="text-xs tracking-[0.3em] text-fog">时辰</span>
              <span className="ember-text text-4xl font-semibold">{ph.name}</span>
            </div>
            <span className="mt-3 inline-flex rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] tracking-widest text-gold">
              {ph.tag}
            </span>
            <p className="mt-4 text-[15px] leading-8 text-ash">{ph.text}</p>
          </div>

          <div>
            <input
              ref={sliderRef}
              type="range"
              min={0}
              max={1000}
              step={1}
              defaultValue={0}
              onChange={onSlide}
              className="ladder"
              aria-label="时辰滑块：从日中到黎明"
            />
            <div className="relative mt-3 h-5 text-[11px] tracking-wider text-fog">
              {afterglowPhases.map((p, i) => (
                <span
                  key={p.name}
                  className={`absolute whitespace-nowrap ${i === 0 ? "" : i === last ? "-translate-x-full" : "-translate-x-1/2"}`}
                  style={{ left: `${p.at * 100}%` }}
                >
                  {p.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            {!reduce && (
              <button
                type="button"
                onClick={togglePlay}
                className="flex-1 rounded-lg border border-gold/50 bg-gold/10 px-3 py-2 text-sm tracking-widest text-gold transition hover:bg-gold/20"
              >
                {playing ? "暂停" : "播放一夜"}
              </button>
            )}
            <button
              type="button"
              onClick={reset}
              className="rounded-lg border border-sand/20 px-3 py-2 text-sm tracking-widest text-ash transition hover:bg-white/5"
            >
              重来
            </button>
          </div>

          <p className="mt-auto text-[12px] leading-6 text-fog">{afterglowNote}</p>
        </div>
      </div>
    </div>
  );
}
