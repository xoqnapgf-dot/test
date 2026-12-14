/**
 * 时间轴 / timeline — 150 BPM，一拍 0.4 秒，一小节 1.6 秒，全片 36 小节。
 * 所有画面与声音都是时间 t 的纯函数，所以可以任意拖动。
 */
import { LOCKUP } from "./glyphs";

export const BPM = 150;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const STEP = BEAT / 4;

export type SceneId = "law" | "slam" | "spray" | "bands" | "spec" | "riot" | "end";

export interface SceneDef {
  id: SceneId;
  zh: string;
  en: string;
  tech: string;
  startBar: number;
  bars: number;
}

export const SCENES: SceneDef[] = [
  { id: "law", zh: "条文", en: "THE LAW", tech: "CANVAS 排版", startBar: 0, bars: 4 },
  { id: "slam", zh: "破", en: "BREAK", tech: "手写多边形", startBar: 4, bars: 4 },
  { id: "spray", zh: "喷", en: "SPRAY", tech: "SDF 喷漆", startBar: 8, bars: 4 },
  { id: "bands", zh: "传单", en: "LEAFLETS", tech: "动态排版", startBar: 12, bars: 4 },
  { id: "spec", zh: "字样", en: "SPECIMEN", tech: "构造图", startBar: 16, bars: 4 },
  { id: "riot", zh: "暴动", en: "RIOT", tech: "GLSL × 4", startBar: 20, bars: 8 },
  { id: "end", zh: "落款", en: "MARK", tech: "LOGO", startBar: 28, bars: 8 },
];

export const TOTAL_BARS = 36;
export const DURATION = TOTAL_BARS * BAR;

export function sceneIndexAt(t: number): number {
  const bar = t / BAR;
  for (let i = SCENES.length - 1; i >= 0; i--) if (bar >= SCENES[i].startBar) return i;
  return 0;
}

// ---------- maths
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeInCubic = (x: number) => x * x * x;
export const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

// ---------- lockup layout, in "P space": origin at screen centre, screen height = 1, y down
export interface GT {
  x: number;
  y: number;
  s: number;
  r: number;
}
/** advance between glyphs, in em */
export const ADV = 0.99;
export const HIDDEN: GT = { x: 99, y: 99, s: 1, r: 0 };

export function rowLayout(size: number, cx: number, cy: number, rot: number): GT[] {
  const out: GT[] = [];
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  for (let i = 0; i < 4; i++) {
    const dx = (i - 1.5) * size * ADV;
    out.push({ x: cx + c * dx, y: cy + s * dx, s: size, r: rot });
  }
  return out;
}

export function gridLayout(size: number, cx: number, cy: number, rot: number): GT[] {
  const out: GT[] = [];
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  for (let i = 0; i < 4; i++) {
    const dx = ((i % 2) - 0.5) * size * ADV;
    const dy = (Math.floor(i / 2) - 0.5) * size * 1.03;
    out.push({ x: cx + c * dx - s * dy, y: cy + s * dx + c * dy, s: size, r: rot });
  }
  return out;
}

// ---------- impacts → post-fx envelopes
interface Hit {
  t: number;
  shake?: number;
  rgb?: number;
  glitch?: number;
  flash?: number;
  punch?: number;
}

const at = (bar: number, beat = 0) => bar * BAR + beat * BEAT;
const HITS: Hit[] = [];

// 条文：盖章
HITS.push({ t: at(3, 2), shake: 0.55, punch: 0.6, rgb: 0.6 });
// 破：每一笔砸下来，第三拍一刀
for (let g = 0; g < 4; g++) {
  const n = LOCKUP[g].strokes.length;
  for (let i = 0; i < n; i++) {
    HITS.push({
      t: at(4 + g) + (i * 0.8) / n,
      shake: i === 0 ? 1 : 0.5,
      punch: i === 0 ? 1 : 0.4,
      rgb: i === 0 ? 1.3 : 0.35,
    });
  }
  HITS.push({ t: at(4 + g, 2), shake: 1.1, rgb: 1.7, glitch: 0.7, punch: 0.8 });
}
// 喷：每个字起喷
for (let i = 0; i < 4; i++) HITS.push({ t: at(8) + i * 3 * BEAT, shake: 0.22, rgb: 0.5 });
// 传单
for (let b = 12; b < 16; b++) {
  for (let k = 0; k < 4; k++) {
    HITS.push({
      t: at(b, k),
      punch: k % 2 === 0 ? 0.7 : 0.3,
      shake: k === 0 ? 0.5 : 0.12,
      rgb: k === 0 ? 1 : 0.3,
      glitch: k === 0 ? 0.5 : 0,
    });
  }
}
// 字样
HITS.push({ t: at(17, 2), shake: 0.6, punch: 0.7, rgb: 0.9 });
for (let k = 0; k < 4; k++) HITS.push({ t: at(19, k), shake: 0.5, punch: 0.6, rgb: 0.6 });
// 暴动
for (let b = 20; b < 28; b++) {
  for (let k = 0; k < 4; k++) {
    HITS.push({
      t: at(b, k),
      punch: 0.6,
      shake: k === 0 ? 0.9 : 0.35,
      rgb: k === 0 ? 1.4 : 0.6,
      glitch: k === 0 ? 0.8 : b >= 26 ? 0.55 : 0,
    });
  }
}
for (let k = 0; k < 8; k++) HITS.push({ t: at(26) + k * 0.2, glitch: 0.7, rgb: 1.2, shake: 0.45 });
HITS.push({ t: at(20), flash: 0.8 });
HITS.push({ t: at(22), flash: 0.3 });
HITS.push({ t: at(24), flash: 0.45 });
// 落款
HITS.push({ t: at(28), flash: 1, shake: 1.3, rgb: 2, glitch: 0.6, punch: 1 });
HITS.push({ t: at(29), shake: 0.8, punch: 0.8, rgb: 1 });
for (let k = 0; k < 4; k++) HITS.push({ t: at(30, k), shake: 0.45, punch: 0.5, rgb: 0.6 });
HITS.push({ t: at(31), punch: 0.4, rgb: 0.5 });
HITS.push({ t: at(32), punch: 0.3 });

export interface Fx {
  shake: number;
  rgb: number;
  glitch: number;
  flash: number;
  punch: number;
}

export function fxAt(t: number): Fx {
  let shake = 0;
  let rgb = 0.14;
  let glitch = 0;
  let flash = 0;
  let punch = 0;
  for (const h of HITS) {
    const dt = t - h.t;
    if (dt < 0 || dt > 1.6) continue;
    if (h.shake) shake = Math.max(shake, h.shake * Math.exp(-dt * 9));
    if (h.rgb) rgb = Math.max(rgb, h.rgb * Math.exp(-dt * 7));
    if (h.glitch) glitch = Math.max(glitch, h.glitch * Math.exp(-dt * 11));
    if (h.flash) flash = Math.max(flash, h.flash * Math.exp(-dt * 7));
    if (h.punch) punch = Math.max(punch, h.punch * Math.exp(-dt * 10));
  }
  return { shake, rgb, glitch, flash, punch };
}
