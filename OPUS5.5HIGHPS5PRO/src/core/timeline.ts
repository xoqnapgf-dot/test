import { create } from "zustand";

/* ------------------------------------------------------------------ */
/*  Master timeline (seconds). Every animated value in the film is a   */
/*  pure function of `time`, so the whole sequence can be scrubbed.    */
/* ------------------------------------------------------------------ */
export const T = {
  intro: [0, 4.5],
  internals: [4.5, 9.2],
  chassis: [9.2, 11.2],
  stripes: [11.2, 13.2],
  covers: [13.2, 17.4],
  stand: [17.4, 19.8],
  controller: [19.8, 29.4],
  led: [29.4, 30.6],
  boot: [30.6, 43.0],
  hero: [43.0, 52.0],
} as const;

export const DURATION = 52;

export type Chapter = {
  id: string;
  start: number;
  end: number;
  no: string;
  zh: string;
  en: string;
  lines: string[];
};

export const CHAPTERS: Chapter[] = [
  {
    id: "prologue",
    start: 0,
    end: T.internals[0],
    no: "01",
    zh: "序幕 · 解构",
    en: "PROLOGUE",
    lines: ["388 × 89 × 216 mm", "每一块面板，都为此刻而生"],
  },
  {
    id: "assembly",
    start: T.internals[0],
    end: T.stand[1],
    no: "02",
    zh: "精密组装",
    en: "ASSEMBLY",
    lines: ["GPU 计算单元 +67%", "内存速度 +28% · 渲染速度最高提升 45%"],
  },
  {
    id: "controller",
    start: T.controller[0],
    end: T.controller[1],
    no: "03",
    zh: "DualSense 无线控制器",
    en: "DUALSENSE",
    lines: ["触觉反馈 · 自适应扳机", "内置麦克风 · 光条指示"],
  },
  {
    id: "boot",
    start: T.led[0],
    end: T.boot[1],
    no: "04",
    zh: "启动",
    en: "POWER ON",
    lines: ["PSSR · AI 驱动的画面超分辨率", "进阶光线追踪"],
  },
  {
    id: "hero",
    start: T.hero[0],
    end: DURATION,
    no: "05",
    zh: "PS5 Pro",
    en: "PLAYSTATION 5 PRO",
    lines: ["2TB SSD · Wi‑Fi 7", "VRR · 8K 输出支持"],
  },
];

/* ----------------------------- math ------------------------------ */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = invLerp(a, b, v);
  return t * t * (3 - 2 * t);
};
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number) => t * t * t;
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);
export const easeInOutQuint = (t: number) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
/** decelerating settle with a tiny, physically plausible overshoot */
export const easeOutBack = (t: number, s = 1.2) => {
  const c3 = s + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
};
/** progress of `time` inside [a,b], eased */
export const seg = (time: number, a: number, b: number, ease: (t: number) => number = easeInOutCubic) =>
  ease(invLerp(a, b, time));

/* ----------------------------- store ----------------------------- */
export type Quality = "high" | "low";
type State = {
  time: number;
  playing: boolean;
  started: boolean;
  free: boolean; // free orbit camera
  quality: Quality;
  muted: boolean;
  ui: boolean;
  setTime: (t: number) => void;
  setPlaying: (p: boolean) => void;
  start: () => void;
  setFree: (f: boolean) => void;
  setQuality: (q: Quality) => void;
  setMuted: (m: boolean) => void;
};

const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
const initialTime = params.has("t") ? parseFloat(params.get("t") || "0") : 0;
const smallScreen = typeof window !== "undefined" && Math.min(window.innerWidth, window.innerHeight) < 560;

export const useTimeline = create<State>((set) => ({
  time: clamp(initialTime, 0, DURATION),
  playing: false,
  started: params.has("t") || params.has("autostart"),
  free: false,
  quality: (params.get("q") as Quality) || (smallScreen ? "low" : "high"),
  muted: params.has("mute"),
  ui: !params.has("noui"),
  setTime: (t) => set({ time: clamp(t, 0, DURATION) }),
  setPlaying: (p) => set({ playing: p }),
  start: () => set({ started: true, playing: true }),
  setFree: (f) => set({ free: f }),
  setQuality: (q) => set({ quality: q }),
  setMuted: (m) => set({ muted: m }),
}));

export const urlParams = params;

export const chapterAt = (t: number) => {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) if (t >= CHAPTERS[i].start) return i;
  return 0;
};

// debugging / automated frame checks
if (typeof window !== "undefined") {
  (window as unknown as Record<string, unknown>).__timeline = useTimeline;
}
