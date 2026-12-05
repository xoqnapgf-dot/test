import ocean from "../assets/wallpapers/ocean.jpg";
import sakura from "../assets/wallpapers/sakura.jpg";
import cyberpunk from "../assets/wallpapers/cyberpunk.jpg";
import aurora from "../assets/wallpapers/aurora.jpg";
import fireplace from "../assets/wallpapers/fireplace.jpg";
import nebula from "../assets/wallpapers/nebula.jpg";
import koi from "../assets/wallpapers/koi.jpg";
import rainwindow from "../assets/wallpapers/rainwindow.jpg";
import forest from "../assets/wallpapers/forest.jpg";
import temple from "../assets/wallpapers/temple.jpg";

export type WallpaperId =
  | "ocean"
  | "sakura"
  | "cyberpunk"
  | "aurora"
  | "hearth"
  | "nebula"
  | "koi"
  | "rain"
  | "forest"
  | "temple";

export type AudioTheme =
  | "ocean"
  | "wind"
  | "rain"
  | "aurora"
  | "fire"
  | "drone"
  | "water"
  | "forest"
  | "snow";

export interface WallpaperDef {
  id: WallpaperId;
  title: string;
  locale: string;
  english: string;
  description: string;
  technique: string;
  image: string;
  accent: string;
  audio: AudioTheme;
  side: "left" | "right";
  bay: number;
}

export const WALLPAPERS: WallpaperDef[] = [
  {
    id: "ocean",
    title: "潮金",
    locale: "潮金",
    english: "Tidal Gold",
    description: "落日把海面烧成一条缓慢呼吸的金路。浪、闪点和天光都在实时演算。",
    technique: "水面域扭曲 · 太阳闪点 · 体积光",
    image: ocean,
    accent: "#e59a3c",
    audio: "ocean",
    side: "left",
    bay: 0,
  },
  {
    id: "cyberpunk",
    title: "霓虹雨",
    locale: "霓虹雨",
    english: "Neon Monsoon",
    description: "雨夜把整座城市写成霓虹。雨水、闪烁招牌和远处的雷光层层叠在一起。",
    technique: "雨幕粒子 · 霓虹闪烁 · 闪电",
    image: cyberpunk,
    accent: "#3ec8e0",
    audio: "rain",
    side: "right",
    bay: 0,
  },
  {
    id: "sakura",
    title: "花見",
    locale: "花見",
    english: "Hanami",
    description: "风从花隧道里穿过。花瓣按重力与气流落下，树冠随风轻轻摆动。",
    technique: "花瓣粒子 · 风力域扭曲 · 视差",
    image: sakura,
    accent: "#f0a8c4",
    audio: "wind",
    side: "left",
    bay: 1,
  },
  {
    id: "hearth",
    title: "炉心",
    locale: "炉心",
    english: "Hearth",
    description: "火把房间从里面点亮。热浪扭曲空气，火星沿烟道升起。",
    technique: "热畸变 · 余烬粒子 · 闪烁光照",
    image: fireplace,
    accent: "#ff6a24",
    audio: "fire",
    side: "right",
    bay: 1,
  },
  {
    id: "aurora",
    title: "极光幕",
    locale: "极光幕",
    english: "Polar Veil",
    description: "天空在雪原上呼吸。极光帘幕用分形噪声编织，星点随时间明灭。",
    technique: "极光帘幕 · 星点闪烁 · 飘雪",
    image: aurora,
    accent: "#4ae0a8",
    audio: "aurora",
    side: "left",
    bay: 2,
  },
  {
    id: "nebula",
    title: "深空花",
    locale: "深空花",
    english: "Abyss Bloom",
    description: "星云像一朵缓慢盛开的花。气体在域扭曲中漂移，星尘沿螺旋走动。",
    technique: "域扭曲气体 · 星尘 · 色相漂移",
    image: nebula,
    accent: "#c56cff",
    audio: "drone",
    side: "right",
    bay: 2,
  },
  {
    id: "koi",
    title: "锦鲤镜",
    locale: "锦鲤镜",
    english: "Koi Mirror",
    description: "池面是一面会呼吸的镜子。涟漪、焦散和浮叶让水面始终活着。",
    technique: "涟漪折射 · 焦散 · 浮叶",
    image: koi,
    accent: "#e87830",
    audio: "water",
    side: "left",
    bay: 3,
  },
  {
    id: "rain",
    title: "夜窗",
    locale: "夜窗",
    english: "Night Pane",
    description: "城市在雨滴里碎成光。每颗水珠都在折射窗外的夜，并慢慢顺玻璃滑落。",
    technique: "水珠折射 · 雨痕 · 散景脉动",
    image: rainwindow,
    accent: "#6ab0ff",
    audio: "rain",
    side: "right",
    bay: 3,
  },
  {
    id: "forest",
    title: "神林",
    locale: "神林",
    english: "Godwood",
    description: "光从树冠里倾泻而下。体积光轴随雾气呼吸，尘埃在光柱中浮游。",
    technique: "神光轴 · 尘埃 · 林木摆动",
    image: forest,
    accent: "#c6dc6c",
    audio: "forest",
    side: "left",
    bay: 4,
  },
  {
    id: "temple",
    title: "白雪",
    locale: "白雪",
    english: "Shirayuki",
    description: "雪落在灯笼上，时间变慢。多层降雪、灯火呼吸和远处的雾把庭院封进黄昏。",
    technique: "多层降雪 · 灯笼呼吸 · 寒雾",
    image: temple,
    accent: "#ffb060",
    audio: "snow",
    side: "right",
    bay: 4,
  },
];

export function wallpaperById(id: string) {
  return WALLPAPERS.find((w) => w.id === id) ?? null;
}
