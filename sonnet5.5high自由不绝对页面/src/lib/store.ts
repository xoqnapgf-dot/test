/**
 * “自由场”的共享状态：由滚动位置驱动，画布与仪表读取。
 *  c      —— 构念（网格）的围困程度 0..1
 *  broken —— 樊笼崩裂程度 0..1
 */
export const cage = { c: 0, broken: 0 };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** 自由刻度：随围困而下降，崩裂后回升 */
export const freedomOf = () => 1 - cage.c * (1 - cage.broken);
