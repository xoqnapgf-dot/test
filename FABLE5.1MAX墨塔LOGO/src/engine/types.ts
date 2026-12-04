export interface Pt {
  x: number;
  y: number;
}

/** 笔头类型：湿笔(圆润洇墨) / 枯笔(飞白丝缕) / 细笔(勾线、留白) / 软笔(烘染、云雾) */
export type BrushKind = "wet" | "dry" | "fine" | "soft";

/** 粗细曲线：入笔收笔的变化方式 */
export type Profile =
  | "taper" // 两头尖，中间饱满（常规笔画）
  | "press" // 起笔重、收笔轻（枝干、树枝）
  | "flat" // 均匀（填墨、勾边）
  | "enso" // 圆相：起笔略细、中段饱满、末段飞白收细
  | "needle" // 由粗到针尖（松针、塔尖）
  | "grow" // 由细到粗
  | "dab"; // 点染：中间重两头轻

export type InkMode = "ink" | "erase";

export interface StrokeAction {
  kind: "stroke";
  chapter: string;
  pts: Pt[];
  width: number;
  brush: BrushKind;
  mode: InkMode;
  profile: Profile;
  alpha: number;
  speed: number; // logo px / second
  clip?: Pt[][];
  jitter: number; // 0..1 手部抖动强度
  dryEnd?: number; // 超过该进度后笔墨渐枯（飞白）
  seed: number;
}

export interface SplatterAction {
  kind: "splatter";
  chapter: string;
  origin: Pt;
  dir: Pt;
  count: number;
  spread: number;
  reach: number;
  size: number;
  dur: number;
  seed: number;
}

export interface StippleAction {
  kind: "stipple";
  chapter: string;
  poly: Pt[];
  count: number;
  size: number;
  alpha: number;
  dur: number;
  seed: number;
  mode: InkMode;
  falloff?: { from: Pt; to: Pt };
}

export interface SealAction {
  kind: "seal";
  chapter: string;
  x: number;
  y: number;
  size: number;
  dur: number;
}

export interface HoldAction {
  kind: "hold";
  chapter: string;
  dur: number;
  at?: Pt;
}

export type Action =
  | StrokeAction
  | SplatterAction
  | StippleAction
  | SealAction
  | HoldAction;

export interface Chapter {
  id: string;
  title: string;
  sub: string;
  focus: Pt;
  zoom: number;
  follow: number;
  /** 次要章节（如蘸墨）：不编号、不在开场列出 */
  minor?: boolean;
}

export interface Script {
  actions: Action[];
  chapters: Chapter[];
}

export interface BrushState {
  x: number;
  y: number;
  painting: boolean;
  lift: number; // 0 = 触纸, 1 = 完全抬起
  speed: number; // logo px / s
  width: number;
  mode: InkMode;
  resting: boolean;
  hidden: boolean;
  angle: number; // 运动方向
}
