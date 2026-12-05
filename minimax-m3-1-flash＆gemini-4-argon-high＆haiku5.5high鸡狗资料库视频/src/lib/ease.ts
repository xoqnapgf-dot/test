/** 缓动与区间工具 —— 宣传片动画的全部节奏都由这里控制。 */

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 把 v 从 [a,b] 映射到 [c,d]，并夹紧。 */
export const mapRange = (v: number, a: number, b: number, c: number, d: number) =>
  c + (d - c) * clamp((v - a) / (b - a || 1));

/** 归一化的局部进度：t 在 [a,b] 之间时返回 0→1。 */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a || 1));

export const smoothstep = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - clamp(t), 4);
export const easeInOutQuart = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
};
export const easeOutExpo = (t: number) => {
  const x = clamp(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
};
export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeOutElastic = (t: number) => {
  const x = clamp(t);
  if (x === 0 || x === 1) return x;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
};

/** 脉冲：0→1→0，中心在 c，半宽 w。 */
export const pulse = (t: number, c: number, w: number) => {
  const d = Math.abs(t - c) / w;
  return d >= 1 ? 0 : Math.pow(1 - d, 2);
};

export const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

/** 秒 → mm:ss */
export const fmtTime = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${pad2(Math.floor(t / 60))}:${pad2(t % 60)}`;
};

/** 数字千分位 */
export const fmtNum = (n: number) => n.toLocaleString('en-US');
