import vo from "../data/vo.json";

export type Word = { t: number; d: number; w: string };
export type Line = { i: number; scene: string; k: number; text: string; start: number; dur: number; words: Word[] };
export const VO = vo as unknown as { voice: string; total: number; scenes: Record<string, { start: number; end: number }>; lines: Line[] };

export const TOTAL = VO.total;
export const SCENE_ORDER = [
  "prologue", "moxu", "layers", "book", "cities", "wuzi", "laws", "pillars",
  "beings", "levels", "eras", "suiling", "nianjie", "now", "finale",
] as const;
export type SceneId = (typeof SCENE_ORDER)[number];

export const CHAPTERS: { id: SceneId; no: string; name: string }[] = [
  { id: "prologue", no: "序", name: "天不造物" },
  { id: "moxu", no: "一", name: "墨序" },
  { id: "layers", no: "二", name: "五层" },
  { id: "book", no: "三", name: "摊开的账册" },
  { id: "cities", no: "四", name: "十三京" },
  { id: "wuzi", no: "五", name: "无字京" },
  { id: "laws", no: "六", name: "三律" },
  { id: "pillars", no: "七", name: "四柱" },
  { id: "beings", no: "八", name: "众生" },
  { id: "levels", no: "九", name: "九阶 · 五问" },
  { id: "eras", no: "十", name: "七账期" },
  { id: "suiling", no: "十一", name: "岁令" },
  { id: "nianjie", no: "十二", name: "年结" },
  { id: "now", no: "十三", name: "今纪 · 未结" },
  { id: "finale", no: "终", name: "账不平，天不活" },
];

// 场景时间：第一场从 0 起；相邻场景重叠 OVER 秒用于转场
export const OVER = 1.1;
export function sceneRange(id: SceneId) {
  const s = VO.scenes[id];
  return { start: id === "prologue" ? 0 : s.start, end: s.end };
}

export function line(scene: SceneId, k: number): Line {
  return VO.lines.find((l) => l.scene === scene && l.k === k)!;
}
const characterTimes = new Map<number, number[]>();
export function charTimes(l: Line): number[] {
  const cached = characterTimes.get(l.i);
  if (cached) return cached;
  const times = new Array(l.text.length).fill(NaN) as number[];
  let cursor = 0;
  for (const word of l.words) {
    const at = l.text.indexOf(word.w, cursor);
    if (at < 0) continue;
    for (let j = 0; j < word.w.length; j++) times[at + j] = word.t + word.d * j / word.w.length;
    cursor = at + word.w.length;
  }
  let previous = l.start;
  for (let i = 0; i < times.length; i++) {
    if (!Number.isFinite(times[i])) times[i] = previous;
    else previous = times[i];
  }
  characterTimes.set(l.i, times);
  return times;
}

/** Compound words may span multiple TTS boundaries; match the original character offset. */
export function W(scene: SceneId, k: number, w: string, nth = 0): number {
  const L = line(scene, k);
  let cursor = 0, idx = -1;
  for (let i = 0; i <= nth; i++) { idx = L.text.indexOf(w, cursor); if (idx < 0) return L.start; cursor = idx + w.length; }
  return charTimes(L)[idx] ?? L.start;
}
export function lineStart(scene: SceneId, k: number) { return line(scene, k).start; }
export function lineEnd(scene: SceneId, k: number) { const l = line(scene, k); return l.start + l.dur; }

export function sceneAt(t: number): SceneId {
  let cur: SceneId = "prologue";
  for (const id of SCENE_ORDER) if (t >= sceneRange(id).start) cur = id;
  return cur;
}
export function lineAt(t: number): Line | null {
  for (const l of VO.lines) if (t >= l.start - 0.15 && t <= l.start + l.dur + 0.35) return l;
  return null;
}
export function speakingAt(t: number) {
  for (const l of VO.lines) if (t >= l.start - 0.1 && t <= l.start + l.dur + 0.1) return true;
  return false;
}

export type Caption = { id: string; text: string; times: number[]; start: number; end: number };
export const CAPTIONS: Caption[] = VO.lines.flatMap((l) => {
  const times = charTimes(l), cuts = [0];
  let from = 0;
  for (let i = 0; i < l.text.length; i++) {
    const length = i - from + 1, char = l.text[i];
    if ((/[。？！；]/.test(char) && length >= 4) || (/[，、：]/.test(char) && length >= 12) || length >= 25) {
      let end = i + 1;
      while (end < l.text.length && /[，。？！；：「」]/.test(l.text[end])) end++;
      if (end < l.text.length) { cuts.push(end); from = end; i = end - 1; }
    }
  }
  cuts.push(l.text.length);
  return cuts.slice(0, -1).map((start, i) => ({
    id: `${l.i}-${i}`, text: l.text.slice(start, cuts[i + 1]), times: times.slice(start, cuts[i + 1]),
    start: i === 0 ? l.start - 0.15 : times[start] - 0.09,
    end: cuts[i + 1] < l.text.length ? times[cuts[i + 1]] - 0.09 : l.start + l.dur + 0.28,
  }));
});
export function captionAt(t: number): Caption | null {
  return CAPTIONS.find((c) => t >= c.start && t < c.end) ?? null;
}

// —— 数学与缓动（非匀速） ——
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t: number, a: number, b: number) => clamp((t - a) / Math.max(1e-6, b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const eo3 = (p: number) => 1 - Math.pow(1 - p, 3);
export const eo5 = (p: number) => 1 - Math.pow(1 - p, 5);
export const ei3 = (p: number) => p * p * p;
export const eio = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const eio5 = (p: number) => (p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2);
export const back = (p: number, s = 1.6) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
/** 落印：先放大后砸下，带一次回弹 */
export const stamp = (p: number) => {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return p < 0.55 ? eio(p / 0.55) : 1 + Math.sin(((p - 0.55) / 0.45) * Math.PI) * 0.06 * (1 - (p - 0.55) / 0.45);
};
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function fmt(t: number) {
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** 当前场景内的镜头“情绪参数”，驱动 WebGL 底层 */
export type Mood = { ink: number; gold: number; red: number; light: number; fog: number };
export const MOODS: Record<SceneId, Mood> = {
  prologue: { ink: 0.9, gold: 0.25, red: 0.0, light: 0.35, fog: 0.5 },
  moxu: { ink: 0.7, gold: 0.75, red: 0.05, light: 0.5, fog: 0.3 },
  layers: { ink: 0.8, gold: 0.4, red: 0.15, light: 0.35, fog: 0.6 },
  book: { ink: 0.5, gold: 0.9, red: 0.05, light: 0.45, fog: 0.2 },
  cities: { ink: 0.5, gold: 0.8, red: 0.1, light: 0.45, fog: 0.25 },
  wuzi: { ink: 0.9, gold: 0.2, red: 0.0, light: 0.3, fog: 0.9 },
  laws: { ink: 0.6, gold: 0.45, red: 0.6, light: 0.4, fog: 0.25 },
  pillars: { ink: 0.6, gold: 0.7, red: 0.15, light: 0.45, fog: 0.25 },
  beings: { ink: 0.75, gold: 0.35, red: 0.1, light: 0.4, fog: 0.55 },
  levels: { ink: 0.6, gold: 0.75, red: 0.2, light: 0.45, fog: 0.3 },
  eras: { ink: 0.85, gold: 0.4, red: 0.35, light: 0.35, fog: 0.45 },
  suiling: { ink: 0.55, gold: 0.8, red: 0.2, light: 0.45, fog: 0.3 },
  nianjie: { ink: 0.8, gold: 0.5, red: 0.45, light: 0.4, fog: 0.5 },
  now: { ink: 0.85, gold: 0.4, red: 0.3, light: 0.35, fog: 0.6 },
  finale: { ink: 0.7, gold: 0.85, red: 0.5, light: 0.5, fog: 0.3 },
};
