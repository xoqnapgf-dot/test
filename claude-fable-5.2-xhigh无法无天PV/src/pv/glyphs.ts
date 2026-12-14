/**
 * 无法体 / WUFA DISPLAY
 * -------------------------------------------------------------
 * 手工坐标字形：每一笔都是一个多边形，画在 1000 × 1000 的字框里（y 轴向下）。
 * 没有字体文件，没有贝塞尔曲线，只有刀切出来的直边。
 *
 * 造字规矩（只有三条，其余全部作废）：
 *   1. 横画一律切成 “/” 斜口的平行四边形，长横右端带一根上挑的刺。
 *   2. 撇是刀：从粗到一个尖。捺、点、钩是楔子：从细到一只重脚。
 *   3. 允许出框。法的竖是一根旗杆，天的顶被敲掉一块。
 */

export type Pt = [number, number];

export interface Stroke {
  id: string;
  zh: string;
  pts: Pt[];
  /** centroid, filled in at module init */
  c: Pt;
}

export interface Glyph {
  char: string;
  code: string;
  pinyin: string;
  en: string;
  strokes: Stroke[];
}

const s = (id: string, zh: string, pts: Pt[]): Stroke => ({ id, zh, pts, c: [0, 0] });

export const WU: Glyph = {
  char: "无",
  code: "U+65E0",
  pinyin: "wú",
  en: "NO",
  strokes: [
    s("h1", "横", [[170, 120], [835, 120], [800, 248], [135, 248]]),
    s("h2", "横", [[55, 395], [900, 395], [978, 322], [942, 523], [20, 523]]),
    s("pie", "撇", [[435, 120], [568, 120], [568, 560], [38, 968], [435, 500]]),
    s("gou", "竖弯钩", [[628, 395], [758, 395], [758, 812], [862, 812], [862, 690], [980, 582], [980, 945], [628, 945]]),
  ],
};

export const FA: Glyph = {
  char: "法",
  code: "U+6CD5",
  pinyin: "fǎ",
  en: "LAW",
  strokes: [
    s("d1", "点", [[58, 92], [200, 66], [300, 236], [186, 276]]),
    s("d2", "点", [[22, 384], [164, 358], [268, 522], [150, 562]]),
    s("ti", "提", [[18, 962], [104, 782], [296, 652], [214, 962]]),
    s("h1", "横", [[425, 225], [905, 225], [872, 347], [392, 347]]),
    s("shu", "竖", [[590, 44], [722, -30], [722, 560], [590, 560]]),
    s("h2", "横", [[345, 465], [912, 465], [988, 394], [952, 590], [312, 590]]),
    s("zhe", "撇折", [[575, 590], [722, 590], [560, 812], [850, 795], [872, 958], [335, 958]]),
    s("d3", "点", [[745, 655], [868, 612], [992, 958], [872, 958]]),
  ],
};

export const TIAN: Glyph = {
  char: "天",
  code: "U+5929",
  pinyin: "tiān",
  en: "HEAVEN",
  strokes: [
    s("h1a", "横", [[185, 135], [690, 135], [655, 262], [150, 262]]),
    s("h1b", "横·碎", [[742, 92], [858, 92], [823, 219], [707, 219]]),
    s("h2", "横", [[60, 410], [905, 410], [980, 338], [946, 538], [25, 538]]),
    s("pie", "撇", [[435, 135], [568, 135], [568, 575], [30, 968], [435, 515]]),
    s("na", "捺", [[470, 538], [592, 468], [1016, 866], [1016, 962], [822, 962]]),
  ],
};

export const GLYPHS: Glyph[] = [WU, FA, TIAN];
/** 无 法 无 天 */
export const LOCKUP: Glyph[] = [WU, FA, WU, TIAN];
/** index into GLYPHS / SDF atlas cells for every lockup slot */
export const LOCKUP_IDX = [0, 1, 0, 2];

// ---- normalise winding (so one nonzero fill unions every stroke) + centroids
for (const g of GLYPHS) {
  for (const st of g.strokes) {
    let area = 0;
    let cx = 0;
    let cy = 0;
    const n = st.pts.length;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = st.pts[i];
      const [x1, y1] = st.pts[(i + 1) % n];
      area += x0 * y1 - x1 * y0;
      cx += x0;
      cy += y0;
    }
    if (area < 0) st.pts.reverse();
    st.c = [cx / n, cy / n];
  }
}

export const STATS = {
  glyphs: GLYPHS.length,
  strokes: GLYPHS.reduce((a, g) => a + g.strokes.length, 0),
  vertices: GLYPHS.reduce((a, g) => a + g.strokes.reduce((b, st) => b + st.pts.length, 0), 0),
};

/**
 * 标志「圈无」— 一个圆（天），四笔（无），笔画把圆捅穿。
 * 圆环是两个不同心的圆相减：一侧厚、一侧薄，像一笔甩出来的。
 * 所有数值都是 1000 单位的标志框坐标。
 */
export const MARK = {
  o1: [500, 500] as Pt,
  r1: 452,
  o2: [524, 482] as Pt,
  r2: 362,
  /** blade cut through the thin side of the ring */
  slit: { at: -1.86, tilt: 0.5, half: 14, len: 170 },
  /** where the 无 em-box sits inside the mark box */
  gx: 106,
  gy: 76,
  gs: 780,
};

type Ctx = CanvasRenderingContext2D;

export function strokePath(ctx: Ctx, st: Stroke) {
  const p = st.pts;
  ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
  ctx.closePath();
}

export function glyphPath(ctx: Ctx, g: Glyph) {
  for (const st of g.strokes) strokePath(ctx, st);
}

/** fill a glyph whose em-box top-left is (x, y) and whose em is `size` px */
export function fillGlyph(ctx: Ctx, g: Glyph, x: number, y: number, size: number) {
  const k = size / 1000;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.beginPath();
  glyphPath(ctx, g);
  ctx.fill();
  ctx.restore();
}

/** the slit quad of the mark, in mark units */
export function markSlitQuad(): Pt[] {
  const { o1, r1, r2, slit } = MARK;
  const rm = (r1 + r2) / 2 + 8;
  const px = o1[0] + Math.cos(slit.at) * rm;
  const py = o1[1] + Math.sin(slit.at) * rm;
  const a = slit.at + slit.tilt;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy * slit.half;
  const ny = dx * slit.half;
  const L = slit.len;
  return [
    [px - dx * L + nx, py - dy * L + ny],
    [px + dx * L + nx, py + dy * L + ny],
    [px + dx * L - nx, py + dy * L - ny],
    [px - dx * L - nx, py - dy * L - ny],
  ];
}

/** fill the full mark inside a box whose top-left is (x, y), side `size` px */
export function fillMark(ctx: Ctx, x: number, y: number, size: number, ring: string, glyph: string, gap?: string) {
  const k = size / 1000;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  // ring, minus the slit
  ctx.save();
  const q = markSlitQuad();
  ctx.beginPath();
  ctx.rect(-4000, -4000, 9000, 9000);
  ctx.moveTo(q[0][0], q[0][1]);
  for (let i = 1; i < 4; i++) ctx.lineTo(q[i][0], q[i][1]);
  ctx.closePath();
  ctx.clip("evenodd");
  ctx.beginPath();
  ctx.arc(MARK.o1[0], MARK.o1[1], MARK.r1, 0, Math.PI * 2);
  ctx.moveTo(MARK.o2[0] + MARK.r2, MARK.o2[1]);
  ctx.arc(MARK.o2[0], MARK.o2[1], MARK.r2, 0, Math.PI * 2);
  ctx.fillStyle = ring;
  ctx.fill("evenodd");
  ctx.restore();
  // glyph
  ctx.translate(MARK.gx, MARK.gy);
  ctx.scale(MARK.gs / 1000, MARK.gs / 1000);
  ctx.beginPath();
  glyphPath(ctx, WU);
  if (gap) {
    ctx.strokeStyle = gap;
    ctx.lineWidth = 30;
    ctx.lineJoin = "miter";
    ctx.stroke();
  }
  ctx.fillStyle = glyph;
  ctx.fill();
  ctx.restore();
}

/** SVG path data for a glyph (used by the DOM HUD + favicon) */
export function glyphSvgPath(g: Glyph): string {
  return g.strokes.map((st) => "M" + st.pts.map((p) => p.join(",")).join("L") + "Z").join("");
}
