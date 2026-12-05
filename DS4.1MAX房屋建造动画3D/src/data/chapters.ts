export interface Chapter {
  index: number;
  number: string;
  zh: string;
  en: string;
  subtitle: string;
  start: number;
  end: number;
}

export const FILM_DURATION = 118;

export const CHAPTERS: Chapter[] = [
  { index: 0, number: "00", zh: "序幕", en: "FIRST LIGHT", subtitle: "场地与光的切入", start: 0, end: 10 },
  { index: 1, number: "01", zh: "结构生长", en: "TECTONIC GROWTH", subtitle: "柱网 / 梁系 / 核心筒", start: 10, end: 24 },
  { index: 2, number: "02", zh: "表皮围合", en: "ENVELOPE", subtitle: "幕墙 / 百叶 / 悬浮屋面", start: 24, end: 38 },
  { index: 3, number: "03", zh: "剖切透视", en: "SECTIONED", subtitle: "空间层高与构造分解", start: 38, end: 50 },
  { index: 4, number: "04", zh: "材质日照", en: "MATERIAL LIGHT", subtitle: "微距材质与太阳轨迹", start: 50, end: 64 },
  { index: 5, number: "05", zh: "蓝调时刻", en: "BLUE HOUR", subtitle: "建筑点亮与一镜到底", start: 64, end: 86 },
  { index: 6, number: "06", zh: "终章", en: "TIDELINE", subtitle: "山水与灯火的全景", start: 86, end: 118 },
];

export function chapterAt(time: number): Chapter {
  return CHAPTERS.find((c) => time >= c.start && time < c.end) ?? CHAPTERS[CHAPTERS.length - 1];
}

export function minutesSeconds(seconds: number) {
  const clamped = Math.max(0, seconds);
  const m = Math.floor(clamped / 60);
  const s = Math.floor(clamped % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function timeOfDayLabel(hours: number) {
  const h = Math.floor(hours) % 24;
  const m = Math.floor((hours - Math.floor(hours)) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function solarPhase(hours: number) {
  if (hours < 5.4) return "夜间";
  if (hours < 6.6) return "晨曦";
  if (hours < 10.5) return "上午";
  if (hours < 13.8) return "正午";
  if (hours < 16.8) return "下午";
  if (hours < 18.15) return "金时";
  if (hours < 19.3) return "蓝调";
  return "夜幕";
}
