export const FILM_LENGTH = 60;

export type Beat = {
  at: number;
  end: number;
  chapter: string;
  title: string;
  line: string;
  eyebrow?: string;
};

export const BEATS: Beat[] = [
  { at: 0, end: 5.5, chapter: "引力", eyebrow: "OBJECT 01 · PERSONAL PLAY", title: "掌间，\n自有旷野。", line: "手机是屏幕。岚序，让它成为整片战场。" },
  { at: 5.5, end: 12.8, chapter: "展开", eyebrow: "ARC-LOCK / TELESCOPIC BRIDGE", title: "一弧，\n即刻就位。", line: "双弧锁桥缓缓延展，适配掌宽，也稳稳托住大屏。" },
  { at: 12.8, end: 20.4, chapter: "掌感", eyebrow: "PALM-SCULPT / CERAMIC GRIP", title: "顺着掌纹，\n长成形状。", line: "双区软触陶瓷与深弧握柄，把长时间游戏留给舒适。" },
  { at: 20.4, end: 28.2, chapter: "精确", eyebrow: "TWIN HALL / ZERO-DRIFT", title: "微行程，\n有回响。", line: "磁悬霍尔摇杆、低行程十字键，每次输入都清楚抵达。" },
  { at: 28.2, end: 36.8, chapter: "散热", eyebrow: "AEROFLOW / GRAPHITE LOOP", title: "热，顺着弧线离开。", line: "石墨导热回路与微涡轮散热腔，为手机留住稳定帧率。" },
  { at: 36.8, end: 45.2, chapter: "响应", eyebrow: "6 MS LINK / ADAPTIVE HAPTICS", title: "按下之前，\n已经响应。", line: "6 毫秒低延迟链路与双线性马达，触感先于下一帧。" },
  { at: 45.2, end: 53, chapter: "专属", eyebrow: "ONE-HAND MOBILE DOCK", title: "不是掌机。\n是你的手机。", line: "磁吸桥托住手机本身。熟悉的世界，长出全新的手感。" },
  { at: 53, end: 60.01, chapter: "岚序", eyebrow: "LÁN / ARC-01 · MADE FOR MOBILE", title: "让每一局，\n都由你掌弧。", line: "岚序 ARC-01。把掌心，留给下一段旅程。" },
];

export const FEATURES = [
  { at: 7, end: 12.8, code: "01 / ARC-LOCK", label: "双弧伸缩桥", detail: "42 mm 自适应行程" },
  { at: 13, end: 20.4, code: "02 / PALM-SCULPT", label: "掌纹陶瓷握区", detail: "双密度 · 低温亲肤" },
  { at: 20.4, end: 28.2, code: "03 / TWIN HALL", label: "磁悬霍尔摇杆", detail: "12 bit · 无接点漂移" },
  { at: 28.2, end: 36.8, code: "04 / AEROFLOW", label: "石墨回流散热", detail: "双腔微涡轮结构" },
  { at: 36.8, end: 45.2, code: "05 / INSTANT LINK", label: "6 ms 原生直连", detail: "双线性触觉反馈" },
  { at: 45.2, end: 53, code: "06 / MOBILE DOCK", label: "磁吸手机桥", detail: "独立伸缩 · 不挡镜头" },
];

export const CHAPTERS = BEATS.map((b) => ({ t: b.at, label: b.chapter }));

export function beatAt(t: number) {
  return BEATS.find((b) => t >= b.at && t < b.end) ?? BEATS[BEATS.length - 1];
}

export function featureAt(t: number) {
  return FEATURES.find((f) => t >= f.at && t < f.end) ?? null;
}

export function ease(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function ramp(t: number, a: number, b: number) {
  return ease((t - a) / (b - a));
}

export function mix(a: number, b: number, p: number) {
  return a + (b - a) * p;
}

export function timecode(value: number) {
  const t = Math.max(0, Math.min(FILM_LENGTH, value));
  const seconds = Math.floor(t);
  const frames = Math.floor((t - seconds) * 24);
  return `00:${String(seconds).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}