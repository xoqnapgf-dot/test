export type ChapterId =
  | "landfall"
  | "tectonics"
  | "envelope"
  | "anatomy"
  | "material"
  | "bluehour";

export interface Chapter {
  id: ChapterId;
  index: string;
  title: string;
  titleZh: string;
  caption: string;
  captionZh: string;
  start: number;
  end: number;
  sunTime: number;
  weather: number;
  note: string;
}

export const FILM_DURATION = 108;

export const CHAPTERS: Chapter[] = [
  {
    id: "landfall",
    index: "01",
    title: "Landfall",
    titleZh: "登陆",
    caption: "First light crosses the headland",
    captionZh: "晨光掠过海岬，潮线退去",
    start: 0,
    end: 18,
    sunTime: 6.05,
    weather: 0.42,
    note: "SITE / 18°04′N 109°41′E · TIDE +0.4 m",
  },
  {
    id: "tectonics",
    index: "02",
    title: "Tectonics",
    titleZh: "结构生长",
    caption: "A concrete core, six bays, one long span",
    captionZh: "核心筒、六跨柱网、一次长向悬挑",
    start: 18,
    end: 38,
    sunTime: 7.55,
    weather: 0.32,
    note: "STRUCTURE / 6 × 6.4 m BAY · 24 m CLEAR SPAN",
  },
  {
    id: "envelope",
    index: "03",
    title: "Envelope",
    titleZh: "表皮围合",
    caption: "Timber lattice closes against the sea air",
    captionZh: "木构格栅收拢，抵御海风盐雾",
    start: 38,
    end: 56,
    sunTime: 9.35,
    weather: 0.22,
    note: "ENVELOPE / 2.4 m MODULE · 0.9 W/m²K",
  },
  {
    id: "anatomy",
    index: "04",
    title: "Anatomy",
    titleZh: "构造剖解",
    caption: "Section through structure and interior",
    captionZh: "剖切结构，显露室内与动线",
    start: 56,
    end: 74,
    sunTime: 12.2,
    weather: 0.18,
    note: "SECTION / A–A′ · 1:100 · CLIP x = −2.4 m",
  },
  {
    id: "material",
    index: "05",
    title: "Material Light",
    titleZh: "材质之光",
    caption: "Board-form concrete, oak, oxidised steel",
    captionZh: "清水模板、白橡木与耐候钢",
    start: 74,
    end: 90,
    sunTime: 17.35,
    weather: 0.14,
    note: "MATERIAL / IOR 1.52 · ROUGHNESS 0.28–0.82",
  },
  {
    id: "bluehour",
    index: "06",
    title: "Blue Hour",
    titleZh: "蓝调觉醒",
    caption: "The pavilion wakes as the sea turns violet",
    captionZh: "海色转紫，建筑次第点亮",
    start: 90,
    end: FILM_DURATION,
    sunTime: 19.62,
    weather: 0.24,
    note: "LIGHTING / 2700 K · CRI 97 · 22:00 CURFEW",
  },
];

export interface Hotspot {
  id: string;
  label: string;
  labelZh: string;
  spec: string;
  anchor: [number, number, number];
  chapters: ChapterId[];
  align: "left" | "right";
}

export const HOTSPOTS: Hotspot[] = [
  {
    id: "roof",
    label: "Timber diagrid",
    labelZh: "胶合木格栅屋面",
    spec: "GL28h · 180 × 420 mm · 24 m clear span",
    anchor: [4.2, 13.2, 5.5],
    chapters: ["envelope", "anatomy", "material", "bluehour"],
    align: "left",
  },
  {
    id: "facade",
    label: "Unitised glazing",
    labelZh: "单元式玻璃幕墙",
    spec: "6/16/6 low-iron · IOR 1.52 · U 0.9 W/m²K",
    anchor: [14.4, 7.2, 10.9],
    chapters: ["envelope", "material"],
    align: "right",
  },
  {
    id: "core",
    label: "Board-formed core",
    labelZh: "清水混凝土核心筒",
    spec: "C50/60 · 2400 × 1200 formwork · 50 mm reveal",
    anchor: [-14.4, 6.4, 6.2],
    chapters: ["tectonics", "anatomy"],
    align: "left",
  },
  {
    id: "pool",
    label: "Reflecting basin",
    labelZh: "镜面水池",
    spec: "300 mm depth · 64 m length · 12 hrs thermal lag",
    anchor: [16, 0.18, 21],
    chapters: ["landfall", "bluehour"],
    align: "right",
  },
];

export function chapterAt(time: number) {
  const t = ((time % FILM_DURATION) + FILM_DURATION) % FILM_DURATION;
  return CHAPTERS.find((c) => t >= c.start && t < c.end) ?? CHAPTERS[CHAPTERS.length - 1];
}

export function chapterIndexAt(time: number) {
  return Math.max(
    0,
    CHAPTERS.findIndex((c) => time >= c.start && time < c.end),
  );
}

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.min(FILM_DURATION, seconds));
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function formatSunTime(hours: number) {
  const h = Math.max(0, Math.min(24, hours));
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm === 60 ? 0 : mm).padStart(2, "0")}`;
}
