// ---------------------------------------------------------------------------
// Tiny timeline / easing toolkit. Everything in the piece is a pure function of
// the master clock `t` (seconds) so scrubbing, looping and recording all match.
// ---------------------------------------------------------------------------

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** normalized progress of t inside [a,b], clamped to 0..1 */
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a || 1e-6));
/** un-clamped progress (useful for overshoot / continuous motion) */
export const progRaw = (t: number, a: number, b: number) => (t - a) / (b - a || 1e-6);

export const inRange = (t: number, a: number, b: number) => t >= a && t < b;

// --- easing ----------------------------------------------------------------
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeInCubic = (x: number) => x * x * x;
export const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);
export const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const easeInExpo = (x: number) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10));
export const easeOutBack = (x: number, s = 1.7) =>
  1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
export const easeOutElastic = (x: number, p = 0.34) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c = (2 * Math.PI) / p;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c) + 1;
};
/** snappy "slam" curve: fast arrival + tiny settle */
export const easeSlam = (x: number) => {
  const e = easeOutExpo(clamp(x));
  return e + Math.sin(clamp(x) * Math.PI) * 0.035 * (1 - clamp(x));
};
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a || 1e-6));
  return t * t * (3 - 2 * t);
};

/** ramp up then back down (a→b in, c→d out) — the workhorse for shot timing */
export const window2 = (t: number, a: number, b: number, c: number, d: number) =>
  Math.min(smoothstep(a, b, t), 1 - smoothstep(c, d, t));

// --- deterministic noise ---------------------------------------------------
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** value noise, smooth, period-free */
export const noise1 = (x: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i), hash(i + 1), u) * 2 - 1;
};

// --- musical grid ----------------------------------------------------------
export const BPM = 125;
export const BEAT = 60 / BPM; // 0.48s
export const BAR = BEAT * 4; // 1.92s
export const DURATION = 25.0;

/** 0..1 saw that resets every beat — for pulses locked to the track */
export const beatPhase = (t: number, div = 1) => {
  const p = (t / (BEAT * div)) % 1;
  return p < 0 ? p + 1 : p;
};
/** decaying thump on every beat */
export const beatPulse = (t: number, div = 1, decay = 7) =>
  Math.exp(-beatPhase(t, div) * decay);

// --- shot list -------------------------------------------------------------
export type Shot = {
  id: string;
  label: string;
  start: number;
  end: number;
};

const S = (id: string, label: string, start: number, end: number): Shot => ({
  id,
  label,
  start,
  end,
});

export const SHOTS: Shot[] = [
  S("hook", "Hook", 0.0, BAR * 1), // 0.00 – 1.92
  S("title", "Title", BAR * 1, BAR * 3), // 1.92 – 5.76
  S("heist", "Heist", BAR * 3, BAR * 5), // 5.76 – 9.60
  S("cars", "Vehicles", BAR * 5, BAR * 7), // 9.60 – 13.44
  S("district", "District", BAR * 7, BAR * 9), // 13.44 – 17.28
  S("quick", "Also In", BAR * 9, BAR * 11), // 17.28 – 21.12
  S("end", "End card", BAR * 11, DURATION), // 21.12 – 25.00
];

export const shotAt = (t: number) =>
  SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];

/** local time inside a shot */
export const local = (t: number, s: Shot) => t - s.start;

export const fmtTime = (t: number) => {
  const s = Math.floor(t);
  const f = Math.floor((t - s) * 25);
  return `${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
};
