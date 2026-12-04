/**
 * 龙环巷 107 号 —— 手稿数据模型
 * -------------------------------------------------
 * 坐标系：米制，原点在平面左上角（西北角），x 向东（右），y 向南（下），与手稿页面方向一致。
 * 手稿没有标注尺寸，外轮廓按 113 m² / 117 m² 与页面比例反推为 9.0 m × 12.6 m。
 * 二楼多出的面积由西侧凸出的阳台补足。
 */

export type Vec2 = [number, number];

export type OpeningKind = "door" | "double" | "window" | "glass";
export interface Opening {
  /** 沿墙轴向的绝对坐标（水平墙为 x，竖直墙为 y） */
  start: number;
  end: number;
  kind: OpeningKind;
  /** 门扇开启方向：水平墙 +1 → +y（南），竖直墙 +1 → +x（东） */
  swing?: 1 | -1;
}

export interface Wall {
  from: Vec2;
  to: Vec2;
  /** 厚度（m） */
  t: number;
  exterior?: boolean;
  /** 护栏（低矮，不算墙） */
  railing?: boolean;
  openings?: Opening[];
}

export type RoomKind =
  | "kitchen"
  | "bath"
  | "bedroom"
  | "living"
  | "dining"
  | "study"
  | "office"
  | "entry"
  | "balcony"
  | "stairs"
  | "hall";

export interface Room {
  id: string;
  /** 精绘名称 */
  name: string;
  /** 手稿原文 */
  sketchName: string;
  en: string;
  kind: RoomKind;
  poly: Vec2[];
  /** 无实体墙的功能分区 */
  zone?: boolean;
  label: Vec2;
  vertical?: boolean;
  desc: string;
  features: string[];
  color: string;
}

export type FurnitureKind =
  | "sofa"
  | "table"
  | "chair"
  | "desk"
  | "tv"
  | "rug"
  | "stairs"
  | "hatch"
  | "coffee"
  | "bed"
  | "plant"
  | "counter"
  | "fridge"
  | "toilet"
  | "sink"
  | "bathtub"
  | "shower"
  | "bookshelf"
  | "wardrobe";

export interface Furniture {
  id: string;
  kind: FurnitureKind;
  /** 中心点 */
  x: number;
  y: number;
  /** 宽（垂直于朝向）与深（沿朝向）；朝向 rot=0 时正面朝 +y（南），角度顺时针 */
  w: number;
  d: number;
  rot?: number;
  /** 手稿标注文字 */
  label?: string;
  /** 手稿未绘、由复原推测补全 */
  inferred?: boolean;
}

export interface Annotation {
  id: string;
  text: string;
  x: number;
  y: number;
  font?: "hand" | "latin";
  size?: number;
  vertical?: boolean;
  rot?: number;
}

export interface FloorData {
  id: "f1" | "f2";
  index: number;
  name: string;
  short: string;
  page: number;
  area: number;
  sketchTitle: string;
  margin: string;
  outline: Vec2[];
  /** 楼板洞口（楼梯） */
  holes?: Vec2[][];
  /** 额外楼板（阳台） */
  extraSlabs?: Vec2[][];
  walls: Wall[];
  rooms: Room[];
  furniture: Furniture[];
  annotations: Annotation[];
}

/* ------------------------------------------------------------------ */
/* 几何工具                                                            */
/* ------------------------------------------------------------------ */

export const rectPoly = (x: number, y: number, w: number, h: number): Vec2[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

export function polyArea(poly: Vec2[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}

export function polyBounds(poly: Vec2[]) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const [x, y] of poly) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

export function pointInPoly(px: number, py: number, poly: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export const isHorizontal = (w: Wall) => w.from[1] === w.to[1];

export interface WallPiece {
  a: Vec2;
  b: Vec2;
  h0: number;
  h1: number;
  kind: "solid" | "glass";
}

export const DOOR_H = 2.1;
export const SILL_H = 0.9;
export const HEAD_H = 2.2;

/** 把一面墙按门窗洞口切分为 3D 用的实体/玻璃片段 */
export function wallPieces(w: Wall, H: number): WallPiece[] {
  const horiz = isHorizontal(w);
  const axis = horiz ? 0 : 1;
  const fixed = horiz ? w.from[1] : w.from[0];
  const lo = Math.min(w.from[axis], w.to[axis]);
  const hi = Math.max(w.from[axis], w.to[axis]);
  const pt = (v: number): Vec2 => (horiz ? [v, fixed] : [fixed, v]);
  const ext = w.t / 2;
  const pieces: WallPiece[] = [];
  const openings = [...(w.openings ?? [])].sort((p, q) => p.start - q.start);
  let cursor = lo - ext;
  for (const o of openings) {
    if (o.start > cursor) pieces.push({ a: pt(cursor), b: pt(o.start), h0: 0, h1: H, kind: "solid" });
    if (o.kind === "window") {
      const sill = Math.min(SILL_H, H);
      const head = Math.min(HEAD_H, H);
      pieces.push({ a: pt(o.start), b: pt(o.end), h0: 0, h1: sill, kind: "solid" });
      if (head > sill) pieces.push({ a: pt(o.start), b: pt(o.end), h0: sill, h1: head, kind: "glass" });
      if (H > head) pieces.push({ a: pt(o.start), b: pt(o.end), h0: head, h1: H, kind: "solid" });
    } else {
      const top = Math.min(DOOR_H, H);
      if (H > top) pieces.push({ a: pt(o.start), b: pt(o.end), h0: top, h1: H, kind: "solid" });
    }
    cursor = o.end;
  }
  if (hi + ext > cursor) pieces.push({ a: pt(cursor), b: pt(hi + ext), h0: 0, h1: H, kind: "solid" });
  return pieces;
}

/* ------------------------------------------------------------------ */
/* 配色                                                                */
/* ------------------------------------------------------------------ */

export const ROOM_COLORS: Record<RoomKind, string> = {
  kitchen: "#F0D8B2",
  bath: "#CBE1E4",
  bedroom: "#E9D3D5",
  living: "#F1E7D4",
  dining: "#EEDFC5",
  study: "#DCE3D2",
  office: "#D3DEC8",
  entry: "#E4DCCD",
  balcony: "#CFE0CB",
  stairs: "#D9D3C8",
  hall: "#F1E9DB",
};

export const ROOM_KIND_LABEL: Record<RoomKind, string> = {
  kitchen: "厨房",
  bath: "卫浴",
  bedroom: "卧室",
  living: "起居",
  dining: "餐区",
  study: "工作",
  office: "办公",
  entry: "玄关",
  balcony: "阳台",
  stairs: "交通",
  hall: "起居",
};

const R = (
  id: string,
  kind: RoomKind,
  name: string,
  sketchName: string,
  en: string,
  poly: Vec2[],
  label: Vec2,
  desc: string,
  features: string[],
  extra: Partial<Room> = {}
): Room => ({ id, kind, name, sketchName, en, poly, label, desc, features, color: ROOM_COLORS[kind], ...extra });

const chair = (id: string, x: number, y: number, rot: number, inferred = false): Furniture => ({
  id,
  kind: "chair",
  x,
  y,
  w: 0.45,
  d: 0.45,
  rot,
  inferred,
});

/* ------------------------------------------------------------------ */
/* 一楼 —— Page 30                                                     */
/* ------------------------------------------------------------------ */

export const F1: FloorData = {
  id: "f1",
  index: 1,
  name: "一楼",
  short: "1F",
  page: 30,
  area: 113,
  sketchTitle: "龙环巷107号（一楼）113m²",
  margin: "（其实并没有什么意义……）",
  outline: rectPoly(0, 0, 9, 12.6),
  walls: [
    { from: [0, 0], to: [9, 0], t: 0.24, exterior: true, openings: [{ start: 4.3, end: 5.5, kind: "window" }] },
    {
      from: [9, 0],
      to: [9, 12.6],
      t: 0.24,
      exterior: true,
      openings: [
        { start: 1.1, end: 2.5, kind: "double", swing: -1 },
        { start: 7.0, end: 8.4, kind: "window" },
      ],
    },
    { from: [0, 12.6], to: [9, 12.6], t: 0.24, exterior: true, openings: [{ start: 2.6, end: 4.6, kind: "window" }] },
    {
      from: [0, 0],
      to: [0, 12.6],
      t: 0.24,
      exterior: true,
      openings: [
        { start: 2.1, end: 2.7, kind: "window" },
        { start: 4.5, end: 5.9, kind: "window" },
      ],
    },
    { from: [3, 0], to: [3, 2.8], t: 0.12, openings: [{ start: 1.6, end: 2.4, kind: "door", swing: -1 }] },
    { from: [0, 2.8], to: [3, 2.8], t: 0.12 },
    { from: [1.6, 2.8], to: [1.6, 6.6], t: 0.12, openings: [{ start: 3.2, end: 4.0, kind: "door", swing: -1 }] },
    { from: [0, 6.6], to: [1.6, 6.6], t: 0.12 },
    { from: [0, 9.5], to: [2.3, 9.5], t: 0.12 },
    { from: [2.3, 9.5], to: [2.3, 12.6], t: 0.12, openings: [{ start: 10.2, end: 11.0, kind: "door", swing: -1 }] },
  ],
  rooms: [
    R(
      "f1-kitchen",
      "kitchen",
      "厨房",
      "厨房",
      "Kitchen",
      rectPoly(0, 0, 3, 2.8),
      [1.5, 1.4],
      "位于西北角，紧邻玄关。手稿在西墙标注了一扇窗（window ←）。",
      ["西墙开窗", "东墙开门通向玄关", "推测补全：橱柜、冰箱"]
    ),
    R(
      "f1-bath",
      "bath",
      "卫生间",
      "卫生间",
      "Bathroom",
      rectPoly(0, 2.8, 1.6, 3.8),
      [0.8, 4.7],
      "厨房正下方，狭长布局，西墙一扇窗，手稿用箭头特意指了出来。",
      ["西墙开窗（手稿：window ↘）", "推测补全：浴缸、马桶、洗手盆"],
      { vertical: true }
    ),
    R(
      "f1-bedroom",
      "bedroom",
      "房间",
      "房间",
      "Bedroom",
      rectPoly(0, 9.5, 2.3, 3.1),
      [1.15, 11.05],
      "西南角的小房间，手稿只写了「房间」二字。",
      ["手稿未标注窗", "推测补全：床、衣柜"]
    ),
    R(
      "f1-entry",
      "entry",
      "玄关",
      "",
      "Entry",
      rectPoly(7.5, 0, 1.5, 2.9),
      [8.25, 1.45],
      "大门开在东墙北段，进门即是玄关，脚下就是那条虚线地毯的起点。",
      ["大门（东墙，双扇）", "虚线地毯由此铺向沙发"],
      { zone: true, vertical: true }
    ),
    R(
      "f1-living",
      "living",
      "客厅",
      "",
      "Living",
      [
        [3, 0],
        [7.5, 0],
        [7.5, 2.9],
        [9, 2.9],
        [9, 11.6],
        [6, 11.6],
        [6, 9.5],
        [5.6, 9.5],
        [5.6, 6.6],
        [1.6, 6.6],
        [1.6, 2.8],
        [3, 2.8],
      ],
      [6.6, 9.6],
      "全屋核心的开放空间：沙发、地毯、电视，以及东墙边的地窖入口。",
      ["北墙开窗", "东墙开窗（电视后方）", "地窖入口（东墙）", "虚线为地毯范围"],
      { zone: true }
    ),
    R(
      "f1-dining",
      "dining",
      "餐区",
      "",
      "Dining",
      rectPoly(0, 6.6, 5.6, 2.9),
      [0.75, 7.15],
      "一张大桌子，围了八把椅子——手稿用「○」表示椅子，还特意在旁边写了注。",
      ["桌子 × 1", "椅子 × 8（○）"],
      { zone: true }
    ),
    R(
      "f1-study",
      "study",
      "工作区",
      "",
      "Study",
      rectPoly(2.3, 9.5, 3.7, 3.1),
      [4.15, 10.15],
      "办公桌靠南墙放置，正对南窗。",
      ["南墙开窗", "办公桌"],
      { zone: true }
    ),
    R(
      "f1-stairs",
      "stairs",
      "楼梯",
      "",
      "Stairs",
      rectPoly(6, 11.6, 3, 1),
      [7.5, 12.1],
      "东南角的楼梯，向西上行通往二楼。",
      ["通往二楼", "共 15 级（推测）"],
      { zone: true }
    ),
  ],
  furniture: [
    { id: "f1-rug", kind: "rug", x: 5.4, y: 4.35, w: 4.0, d: 6.1, label: "地毯" },
    { id: "f1-sofa", kind: "sofa", x: 3.85, y: 5.25, w: 2.3, d: 0.9, rot: 0, label: "沙发" },
    { id: "f1-table", kind: "table", x: 2.75, y: 8.0, w: 2.5, d: 1.6, label: "桌子" },
    chair("f1-c1", 2.0, 6.75, 0),
    chair("f1-c2", 2.75, 6.75, 0),
    chair("f1-c3", 3.5, 6.75, 0),
    chair("f1-c4", 2.0, 9.25, 180),
    chair("f1-c5", 2.75, 9.25, 180),
    chair("f1-c6", 3.5, 9.25, 180),
    chair("f1-c7", 1.05, 8.0, 270),
    chair("f1-c8", 4.45, 8.0, 90),
    { id: "f1-tv", kind: "tv", x: 8.4, y: 7.7, w: 1.2, d: 0.45, rot: 90, label: "TV" },
    { id: "f1-hatch", kind: "hatch", x: 8.35, y: 4.65, w: 1.1, d: 1.5, label: "地窖\n入口" },
    { id: "f1-desk", kind: "desk", x: 4.1, y: 11.9, w: 2.4, d: 0.8, rot: 0, label: "办公桌" },
    chair("f1-deskchair", 4.1, 11.15, 0, true),
    { id: "f1-stairs", kind: "stairs", x: 7.5, y: 12.1, w: 1.0, d: 3.0, rot: 90, label: "楼梯" },
    // —— 推测补全 ——
    { id: "f1-counter", kind: "counter", x: 1.4, y: 0.42, w: 2.6, d: 0.6, rot: 0, inferred: true },
    { id: "f1-fridge", kind: "fridge", x: 0.36, y: 1.2, w: 0.6, d: 0.65, rot: 270, inferred: true },
    { id: "f1-bathtub", kind: "bathtub", x: 0.42, y: 5.2, w: 0.75, d: 1.7, rot: 0, inferred: true },
    { id: "f1-toilet", kind: "toilet", x: 1.15, y: 6.2, w: 0.4, d: 0.65, rot: 90, inferred: true },
    { id: "f1-sink", kind: "sink", x: 0.32, y: 3.35, w: 0.55, d: 0.45, rot: 270, inferred: true },
    { id: "f1-bed", kind: "bed", x: 0.85, y: 11.35, w: 1.5, d: 2.0, rot: 0, inferred: true },
    { id: "f1-wardrobe", kind: "wardrobe", x: 1.15, y: 9.85, w: 1.8, d: 0.6, rot: 0, inferred: true },
  ],
  annotations: [
    { id: "a0", text: "大门", x: 8.75, y: 1.8, font: "hand", size: 0.5, vertical: true },
    { id: "a1", text: "↗window", x: 4.9, y: -0.55, font: "latin" },
    { id: "a2", text: "window", x: -1.05, y: 2.05, font: "latin" },
    { id: "a2b", text: "←", x: -0.75, y: 2.5, font: "latin" },
    { id: "a3", text: "window", x: -1.05, y: 4.35, font: "latin" },
    { id: "a3b", text: "↘", x: -0.9, y: 4.9, font: "latin" },
    { id: "a4", text: "window", x: 10.0, y: 7.05, font: "latin" },
    { id: "a5", text: "window", x: 3.6, y: 13.35, font: "latin" },
    { id: "a6", text: "虚线为\n地毯\n范围", x: 9.85, y: 3.75, font: "hand", size: 0.55 },
    { id: "a7", text: "□→☺ 椅子……", x: 5.25, y: 10.4, font: "hand", size: 0.5 },
  ],
};

/* ------------------------------------------------------------------ */
/* 二楼 —— Page 31                                                     */
/* ------------------------------------------------------------------ */

export const F2: FloorData = {
  id: "f2",
  index: 2,
  name: "二楼",
  short: "2F",
  page: 31,
  area: 117,
  sketchTitle: "龙王不巷107号（二楼）117m²",
  margin: "（这个也是……）",
  outline: rectPoly(0, 0, 9, 12.6),
  holes: [rectPoly(6, 11.6, 3, 1)],
  extraSlabs: [rectPoly(-1.2, 7.5, 1.2, 2.3)],
  walls: [
    { from: [0, 0], to: [9, 0], t: 0.24, exterior: true, openings: [{ start: 0.4, end: 1.4, kind: "window" }] },
    {
      from: [9, 0],
      to: [9, 12.6],
      t: 0.24,
      exterior: true,
      openings: [
        { start: 0.25, end: 1.45, kind: "window" },
        { start: 6.4, end: 7.9, kind: "window" },
      ],
    },
    { from: [0, 12.6], to: [9, 12.6], t: 0.24, exterior: true, openings: [{ start: 1.6, end: 2.6, kind: "window" }] },
    {
      from: [0, 0],
      to: [0, 12.6],
      t: 0.24,
      exterior: true,
      openings: [
        { start: 6.5, end: 7.3, kind: "window" },
        { start: 8.0, end: 9.2, kind: "glass", swing: -1 },
      ],
    },
    {
      from: [0, 3.2],
      to: [9, 3.2],
      t: 0.12,
      openings: [
        { start: 3.2, end: 4.0, kind: "door", swing: -1 },
        { start: 7.3, end: 8.1, kind: "door", swing: -1 },
      ],
    },
    { from: [4.4, 0], to: [4.4, 3.2], t: 0.12 },
    { from: [0, 4.2], to: [1.7, 4.2], t: 0.12 },
    { from: [1.7, 4.2], to: [1.7, 7.4], t: 0.12, openings: [{ start: 4.6, end: 5.4, kind: "door", swing: -1 }] },
    { from: [0, 7.4], to: [1.7, 7.4], t: 0.12 },
    { from: [5, 8], to: [9, 8], t: 0.12 },
    { from: [5, 8], to: [5, 10.9], t: 0.12, openings: [{ start: 8.6, end: 9.4, kind: "door", swing: 1 }] },
    { from: [5, 10.9], to: [9, 10.9], t: 0.12 },
    { from: [0, 9.8], to: [3.8, 9.8], t: 0.12, openings: [{ start: 2.6, end: 3.4, kind: "door", swing: 1 }] },
    { from: [3.8, 9.8], to: [3.8, 12.6], t: 0.12 },
    // 护栏
    { from: [-1.2, 7.5], to: [-1.2, 9.8], t: 0.06, railing: true },
    { from: [-1.2, 7.5], to: [0, 7.5], t: 0.06, railing: true },
    { from: [-1.2, 9.8], to: [0, 9.8], t: 0.06, railing: true },
    { from: [6, 11.6], to: [9, 11.6], t: 0.06, railing: true },
  ],
  rooms: [
    R(
      "f2-room-nw",
      "bedroom",
      "房间（西北）",
      "房间",
      "Bedroom NW",
      rectPoly(0, 0, 4.4, 3.2),
      [2.2, 1.6],
      "北侧两间房之一，西北角开了一扇窗。",
      ["北墙开窗", "推测补全：床、衣柜"]
    ),
    R(
      "f2-room-ne",
      "bedroom",
      "房间（东北）",
      "房间",
      "Bedroom NE",
      rectPoly(4.4, 0, 4.6, 3.2),
      [6.7, 1.6],
      "北侧较大的一间，东北角开窗——手稿在窗边画了一团涂鸦，权且复原为一盆植物。",
      ["东墙开窗", "推测：窗边盆栽", "推测补全：床"]
    ),
    R(
      "f2-wc",
      "bath",
      "卫生间",
      "WC",
      "WC",
      rectPoly(0, 4.2, 1.7, 3.2),
      [0.85, 5.8],
      "手稿直接写了「WC」，西墙下方一扇小窗。",
      ["西墙开窗", "推测补全：淋浴、马桶、洗手盆"],
      { vertical: true }
    ),
    R(
      "f2-balcony",
      "balcony",
      "阳台",
      "阳台",
      "Balcony",
      rectPoly(-1.2, 7.5, 1.2, 2.3),
      [-0.6, 8.65],
      "手稿里凸出在西墙之外的小方块——二楼比一楼多出的那几平米就在这里。",
      ["西墙玻璃门", "室外护栏"],
      { vertical: true }
    ),
    R(
      "f2-office",
      "office",
      "办公室",
      "办公室",
      "Office",
      rectPoly(5, 8, 4, 2.9),
      [7, 9.45],
      "东南侧独立的办公室，与一楼的办公桌上下呼应。",
      ["西墙开门", "推测补全：书桌、书架"]
    ),
    R(
      "f2-room-sw",
      "bedroom",
      "房间（西南）",
      "房间",
      "Bedroom SW",
      rectPoly(0, 9.8, 3.8, 2.8),
      [1.9, 11.2],
      "南侧的房间，南墙开窗。",
      ["南墙开窗", "推测补全：床"]
    ),
    R(
      "f2-stairs",
      "stairs",
      "楼梯",
      "楼梯",
      "Stairs",
      rectPoly(6, 11.6, 3, 1),
      [7.5, 12.1],
      "楼梯洞口，与一楼楼梯位置上下对齐。",
      ["通往一楼", "洞口护栏"],
      { zone: true }
    ),
    R(
      "f2-hall",
      "hall",
      "起居厅",
      "",
      "Living Hall",
      [
        [0, 3.2],
        [9, 3.2],
        [9, 8],
        [5, 8],
        [5, 10.9],
        [9, 10.9],
        [9, 11.6],
        [6, 11.6],
        [6, 12.6],
        [3.8, 12.6],
        [3.8, 9.8],
        [0, 9.8],
        [0, 7.4],
        [1.7, 7.4],
        [1.7, 4.2],
        [0, 4.2],
      ],
      [7.2, 7.2],
      "两张相对的沙发夹着茶几，右侧一张长桌配四把椅子，电视靠东墙。",
      ["沙发 × 2 + 茶几", "桌子 + 椅子 × 4", "TV（东墙）", "东墙开窗"],
      { zone: true }
    ),
  ],
  furniture: [
    { id: "f2-sofa-a", kind: "sofa", x: 3.5, y: 4.45, w: 2.2, d: 0.9, rot: 0, label: "沙发" },
    { id: "f2-coffee", kind: "coffee", x: 3.5, y: 5.65, w: 1.2, d: 0.7, label: "茶几" },
    { id: "f2-sofa-b", kind: "sofa", x: 3.5, y: 6.85, w: 2.2, d: 0.9, rot: 180, label: "沙发" },
    { id: "f2-table", kind: "table", x: 5.9, y: 5.2, w: 1.2, d: 2.4, label: "桌子" },
    chair("f2-c1", 5.9, 3.65, 0),
    chair("f2-c2", 5.05, 4.6, 270),
    chair("f2-c3", 5.05, 5.8, 270),
    chair("f2-c4", 5.9, 6.75, 180),
    { id: "f2-tv", kind: "tv", x: 8.7, y: 5.25, w: 1.5, d: 0.45, rot: 90, label: "TV" },
    // —— 推测补全 ——
    { id: "f2-plant-ne", kind: "plant", x: 8.55, y: 0.5, w: 0.5, d: 0.5, inferred: true },
    { id: "f2-bed-nw", kind: "bed", x: 1.2, y: 1.6, w: 1.5, d: 2.0, rot: 270, inferred: true },
    { id: "f2-wardrobe-nw", kind: "wardrobe", x: 3.95, y: 1.4, w: 1.8, d: 0.6, rot: 90, inferred: true },
    { id: "f2-bed-ne", kind: "bed", x: 6.2, y: 1.1, w: 1.5, d: 2.0, rot: 0, inferred: true },
    { id: "f2-bed-sw", kind: "bed", x: 1.1, y: 11.2, w: 1.5, d: 2.0, rot: 270, inferred: true },
    { id: "f2-desk", kind: "desk", x: 7.0, y: 8.45, w: 1.6, d: 0.7, rot: 0, inferred: true },
    chair("f2-deskchair", 7.0, 9.25, 180, true),
    { id: "f2-shelf", kind: "bookshelf", x: 8.8, y: 9.9, w: 1.4, d: 0.35, rot: 90, inferred: true },
    { id: "f2-toilet", kind: "toilet", x: 0.4, y: 6.95, w: 0.4, d: 0.65, rot: 270, inferred: true },
    { id: "f2-sink", kind: "sink", x: 0.4, y: 4.65, w: 0.55, d: 0.45, rot: 270, inferred: true },
    { id: "f2-shower", kind: "shower", x: 1.2, y: 6.9, w: 0.75, d: 0.75, rot: 0, inferred: true },
    { id: "f2-plant-b1", kind: "plant", x: -0.6, y: 7.9, w: 0.45, d: 0.45, inferred: true },
    { id: "f2-plant-b2", kind: "plant", x: -0.6, y: 9.4, w: 0.45, d: 0.45, inferred: true },
  ],
  annotations: [
    { id: "b1", text: "window", x: 0.9, y: -0.62, font: "latin" },
    { id: "b1b", text: "↓", x: 1.55, y: -0.25, font: "latin" },
    { id: "b2", text: "window", x: 9.85, y: -0.55, font: "latin" },
    { id: "b2b", text: "↓", x: 9.85, y: -0.1, font: "latin" },
    { id: "b3", text: "win\ndow", x: -0.85, y: 6.55, font: "latin", size: 0.42 },
    { id: "b4", text: "window", x: 9.95, y: 6.85, font: "latin" },
    { id: "b5", text: "window", x: 2.1, y: 13.35, font: "latin" },
  ],
};

export const FLOORS: FloorData[] = [F1, F2];

export const HOUSE = {
  name: "龙环巷 107 号",
  nameEn: "No.107 Longhuan Lane",
  date: "10.24",
  pages: "30–31",
  width: 9,
  depth: 12.6,
  floorHeight: 3.0,
  slab: 0.28,
};

/* ------------------------------------------------------------------ */
/* 统计                                                                */
/* ------------------------------------------------------------------ */

export function floorStats(f: FloorData) {
  const rooms = f.rooms.filter((r) => !r.zone).length;
  const windows = f.walls.reduce((n, w) => n + (w.openings ?? []).filter((o) => o.kind === "window").length, 0);
  const doors = f.walls.reduce((n, w) => n + (w.openings ?? []).filter((o) => o.kind !== "window").length, 0);
  const chairs = f.furniture.filter((x) => x.kind === "chair" && !x.inferred).length;
  const sketched = f.furniture.filter((x) => !x.inferred).length;
  return { rooms, windows, doors, chairs, sketched };
}

export function roomArea(r: Room) {
  return Math.round(polyArea(r.poly) * 10) / 10;
}

export function findRoomAt(f: FloorData, x: number, y: number): Room | undefined {
  // 先找实体房间，再找分区
  return f.rooms.find((r) => !r.zone && pointInPoly(x, y, r.poly)) ?? f.rooms.find((r) => r.zone && pointInPoly(x, y, r.poly));
}
