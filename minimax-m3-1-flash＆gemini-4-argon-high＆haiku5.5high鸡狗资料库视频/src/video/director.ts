import { audio } from '../lib/audio';
import { clamp, lerp } from '../lib/ease';

/* ------------------------------------------------------------------ *
 * 10 幕分镜总表 —— 控制全片起止时间、章节标题、着色器材质状态与配乐情绪。
 * ------------------------------------------------------------------ */

export type Chapter = {
  id: string;
  start: number;
  end: number;
  label: string;
  title: string;
};

export const CHAPTERS: Chapter[] = [
  { id: 'overture', start: 0, end: 11, label: '01 · 序章', title: '雨夜与写下来的台词' },
  { id: 'title', start: 11, end: 24, label: '02 · 标题', title: 'MyGO!!!!! × Ave Mujica 资料库' },
  { id: 'site', start: 24, end: 41, label: '03 · 界面', title: '左边文件树，点开就能读' },
  { id: 'stats', start: 41, end: 53, label: '04 · 规模', title: '144 个文件 · 19 个目录的星图' },
  { id: 'castA', start: 53, end: 67, label: '05 · MyGO!!!!!', title: 'Live House RiNG · 迷子的五人' },
  { id: 'castB', start: 67, end: 81, label: '06 · Ave Mujica', title: '假面交响与武道馆揭面' },
  { id: 'dual', start: 81, end: 94, label: '07 · 双视角', title: '祥子视角 × 睦与墨缇丝视角' },
  { id: 'depth', start: 94, end: 105, label: '08 · 纵深', title: '从第一话到 prima aurora' },
  { id: 'feature', start: 105, end: 115, label: '09 · 功能', title: '为一个资料库做的一切' },
  { id: 'finale', start: 115, end: 126, label: '10 · 终章', title: '开始阅读 · 步入档案回廊' },
];

export const DURATION = CHAPTERS[CHAPTERS.length - 1].end;

type Look = {
  mood: number;
  shafts: number;
  motes: number;
  bokeh: number;
  lines: number;
  scroll: number;
  vig: number;
  grain: number;
  zoom: number;
  intensity: number;
  rain: number;
  facet: number;
  wave: number;
};

const KEYS: { t: number; look: Partial<Look> }[] = [
  {
    t: 0,
    look: {
      mood: 0.08,
      shafts: 0.45,
      motes: 0.42,
      bokeh: 0.35,
      lines: 0.1,
      scroll: 0.02,
      vig: 0.92,
      grain: 0.038,
      zoom: 1.08,
      intensity: 0.28,
      rain: 0.88,
      facet: 0.0,
      wave: 0.15,
    },
  },
  {
    t: 11,
    look: {
      mood: 0.18,
      shafts: 0.85,
      motes: 0.65,
      bokeh: 0.45,
      lines: 0.32,
      scroll: 0.05,
      vig: 0.82,
      zoom: 1.02,
      intensity: 0.56,
      rain: 0.25,
      facet: 0.08,
      wave: 0.85,
    },
  },
  {
    t: 24,
    look: {
      mood: 0.24,
      shafts: 0.52,
      motes: 0.5,
      bokeh: 0.4,
      lines: 0.58,
      scroll: 0.035,
      vig: 0.8,
      zoom: 0.98,
      intensity: 0.46,
      rain: 0.1,
      facet: 0.0,
      wave: 0.25,
    },
  },
  {
    t: 41,
    look: {
      mood: 0.34,
      shafts: 0.62,
      motes: 0.68,
      bokeh: 0.52,
      lines: 0.42,
      scroll: 0.05,
      vig: 0.78,
      zoom: 1.02,
      intensity: 0.54,
      rain: 0.0,
      facet: 0.2,
      wave: 0.6,
    },
  },
  {
    t: 53,
    look: {
      mood: 0.08,
      shafts: 0.92,
      motes: 0.76,
      bokeh: 0.75,
      lines: 0.12,
      scroll: 0.02,
      vig: 0.68,
      zoom: 1.04,
      intensity: 0.74,
      rain: 0.32,
      facet: 0.0,
      wave: 0.5,
    },
  },
  {
    t: 67,
    look: {
      mood: 0.92,
      shafts: 0.72,
      motes: 0.82,
      bokeh: 0.42,
      lines: 0.2,
      scroll: 0.05,
      vig: 0.9,
      zoom: 1.05,
      intensity: 0.78,
      rain: 0.0,
      facet: 0.82,
      wave: 0.35,
    },
  },
  {
    t: 81,
    look: {
      mood: 0.76,
      shafts: 0.64,
      motes: 0.74,
      bokeh: 0.48,
      lines: 0.36,
      scroll: 0.04,
      vig: 0.86,
      zoom: 1.01,
      intensity: 0.66,
      rain: 0.18,
      facet: 0.9,
      wave: 0.48,
    },
  },
  {
    t: 94,
    look: {
      mood: 0.52,
      shafts: 0.68,
      motes: 0.62,
      bokeh: 0.5,
      lines: 0.45,
      scroll: 0.035,
      vig: 0.82,
      zoom: 1.0,
      intensity: 0.58,
      rain: 0.0,
      facet: 0.25,
      wave: 0.52,
    },
  },
  {
    t: 105,
    look: {
      mood: 0.4,
      shafts: 0.64,
      motes: 0.58,
      bokeh: 0.52,
      lines: 0.5,
      scroll: 0.03,
      vig: 0.8,
      zoom: 0.99,
      intensity: 0.56,
      rain: 0.0,
      facet: 0.15,
      wave: 0.45,
    },
  },
  {
    t: 115,
    look: {
      mood: 0.48,
      shafts: 0.88,
      motes: 0.78,
      bokeh: 0.6,
      lines: 0.34,
      scroll: 0.04,
      vig: 0.76,
      zoom: 1.04,
      intensity: 0.7,
      rain: 0.12,
      facet: 0.32,
      wave: 0.92,
    },
  },
  {
    t: 126,
    look: {
      mood: 0.45,
      shafts: 0.76,
      motes: 0.7,
      bokeh: 0.55,
      lines: 0.38,
      scroll: 0.03,
      vig: 0.78,
      zoom: 1.0,
      intensity: 0.6,
      rain: 0.1,
      facet: 0.25,
      wave: 0.8,
    },
  },
];

const FLASHES = [
  { t: 10.9, w: 0.5, a: 0.78 },
  { t: 66.9, w: 0.65, a: 0.58 },
  { t: 75.5, w: 0.55, a: 0.52 }, // 武道馆揭面瞬间闪光
  { t: 81.0, w: 0.55, a: 0.48 },
  { t: 115.0, w: 0.75, a: 0.7 },
];

const ZERO: Look = {
  mood: 0.2,
  shafts: 0.5,
  motes: 0.5,
  bokeh: 0.3,
  lines: 0.2,
  scroll: 0.03,
  vig: 0.85,
  grain: 0.032,
  zoom: 1,
  intensity: 0.4,
  rain: 0.2,
  facet: 0,
  wave: 0.3,
};

export function lookAt(t: number): Look {
  if (t <= KEYS[0].t) return { ...ZERO, ...KEYS[0].look };
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i];
    const b = KEYS[i + 1];
    if (t >= a.t && t <= b.t) {
      const p = (t - a.t) / (b.t - a.t || 1);
      const s = p * p * (3 - 2 * p);
      const out: Look = { ...ZERO };
      (Object.keys(ZERO) as (keyof Look)[]).forEach((k) => {
        const av = (a.look[k] ?? ZERO[k]) as number;
        const bv = (b.look[k] ?? ZERO[k]) as number;
        out[k] = lerp(av, bv, s);
      });
      return out;
    }
  }
  return { ...ZERO, ...KEYS[KEYS.length - 1].look };
}

export function flashAt(t: number) {
  let f = 0;
  for (const fl of FLASHES) {
    const d = Math.abs(t - fl.t);
    if (d < fl.w) {
      const p = 1 - d / fl.w;
      f = Math.max(f, p * p * fl.a);
    }
  }
  return clamp(f);
}

export function chapterIndexAt(t: number) {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (t >= CHAPTERS[i].start) return i;
  }
  return 0;
}

export function posterLook() {
  const bd = (window as unknown as { __backdrop?: { set: (p: Record<string, number>) => void } }).__backdrop;
  if (bd) {
    bd.set({
      mood: 0.18,
      shafts: 0.9,
      motes: 0.72,
      bokeh: 0.62,
      lines: 0.26,
      scroll: 0.05,
      vig: 0.74,
      grain: 0.028,
      zoom: 1.04,
      rain: 0.42,
      facet: 0.18,
      wave: 0.72,
      flash: 0,
    });
  }
  audio.setMood(0.18);
  audio.setIntensity(0.36);
}

export function direct(t: number) {
  const look = lookAt(t);
  const flash = flashAt(t);
  const bd = (window as unknown as { __backdrop?: { set: (p: Record<string, number>) => void } }).__backdrop;
  if (bd) {
    bd.set({
      mood: look.mood,
      shafts: look.shafts,
      motes: look.motes,
      bokeh: look.bokeh,
      lines: look.lines,
      scroll: look.scroll,
      vig: look.vig,
      grain: look.grain,
      zoom: look.zoom,
      rain: look.rain,
      facet: look.facet,
      wave: look.wave,
      flash,
    });
  }
  audio.setMood(look.mood);
  audio.setIntensity(look.intensity);
}
