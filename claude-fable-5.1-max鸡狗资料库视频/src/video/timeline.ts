/* 时间轴：128 BPM，1 小节 = 1.875 s。所有场景边界落在小节线上，与配乐对齐。 */
export const BPM = 128;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const bar = (n: number, beat = 0) => (n * 4 + beat) * BEAT;

// The original score includes a 1.125s piano/reverb tail after the last full bar.
export const DURATION = 78;

export interface Chapter {
  id: string;
  title: string;
  start: number;
  end: number;
}

export const CHAPTERS: Chapter[] = [
  { id: 'open', title: '开场', start: bar(0), end: bar(3) },
  { id: 'title', title: '标题', start: bar(3), end: bar(6) },
  { id: 'numbers', title: '规模', start: bar(6), end: bar(11) },
  { id: 'tree', title: '目录树', start: bar(11), end: bar(15) },
  { id: 'mygo', title: 'MyGO!!!!!', start: bar(15), end: bar(19) },
  { id: 'mujica', title: 'Ave Mujica', start: bar(19), end: bar(23) },
  { id: 'features', title: '功能', start: bar(23), end: bar(29) },
  { id: 'web', title: '关系网', start: bar(29), end: bar(33) },
  { id: 'devices', title: '多端', start: bar(33), end: bar(36) },
  { id: 'end', title: '结尾', start: bar(36), end: DURATION },
];

export const chapterAt = (t: number) => CHAPTERS.find((c) => t >= c.start && t < c.end) ?? CHAPTERS[CHAPTERS.length - 1];

/* ---------- 缓动 ---------- */
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** 把 t 映射到 [a,b] 区间内的 0..1 进度 */
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const mixc = (p: number, from: number, to: number) => from + (to - from) * p;

export const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
export const easeInCubic = (p: number) => p * p * p;
export const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const easeOutQuart = (p: number) => 1 - Math.pow(1 - p, 4);
export const easeOutExpo = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
export const easeInExpo = (p: number) => (p <= 0 ? 0 : Math.pow(2, 10 * p - 10));
export const easeInOutQuint = (p: number) => (p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2);
/** 轻微过冲（像盖章 / 弹入） */
export const easeOutBack = (p: number, s = 1.4) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
/** 弹簧式落定 */
export const spring = (p: number) => (p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(10 * p));

/** 在 [a,b] 内进入、[c,d] 内退出，返回 0..1 的“存在度” */
export const window01 = (t: number, a: number, b: number, c: number, d: number) => Math.min(seg(t, a, b), 1 - seg(t, c, d));

/** 节拍相位：0..1，用于随音乐脉动 */
export const beatPhase = (t: number) => ((t / BEAT) % 1 + 1) % 1;
export const barPhase = (t: number) => ((t / BAR) % 1 + 1) % 1;
/** 节拍脉冲：每拍开始时为 1，指数衰减 */
export const beatPulse = (t: number, decay = 6) => Math.exp(-beatPhase(t) * decay);

/** 打字机：按字符数揭示 */
export const typed = (text: string, p: number) => text.slice(0, Math.round(clamp01(p) * text.length));

export const fmtTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};
