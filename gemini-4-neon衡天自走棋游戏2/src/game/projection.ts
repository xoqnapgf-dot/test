import { BOARD_COLS, BOARD_ROWS } from '../data/characters';

/** arena_table.jpg 原生尺寸与实测石板/镶铜中线比例 */
export const ARENA_IMG_W = 1672;
export const ARENA_IMG_H = 941;

const Y_TOP = 0.072;
const Y_MID = 0.44; // 实测 y = 414 / 941 = 0.4400，贯穿全幅的水平镶铜中线
const Y_BOT = 0.916;

const S_MID = (Y_MID - Y_TOP) / (Y_BOT - Y_TOP);
const PERSP_K = (0.5 / S_MID - 1) * 2; // 使逻辑 y = 5.0 精确落在 Y_MID

const HALF_W_TOP = 0.258; // 远端石板安全半宽
const HALF_W_BOT = 0.305; // 近端石板安全半宽

export interface ArenaViewport {
  canvasW: number;
  canvasH: number;
  imgX: number;
  imgY: number;
  imgW: number;
  imgH: number;
  scale: number;
  avgCellW: number;
  avgCellH: number;
  midlineY: number;
}

export function computeArenaViewport(canvasW: number, canvasH: number): ArenaViewport {
  // 充分展开 10 行高度，同时确保窄横屏下石板左右不超出画布
  const scaleByH = canvasH / (ARENA_IMG_H * 0.94);
  const scaleByW = canvasW / (ARENA_IMG_W * 0.72);
  const scale = Math.min(scaleByH, scaleByW);

  const imgW = ARENA_IMG_W * scale;
  const imgH = ARENA_IMG_H * scale;
  const imgX = (canvasW - imgW) * 0.5;
  const imgY = (canvasH - imgH) * 0.48;

  const avgHalfW = (HALF_W_TOP + HALF_W_BOT) * 0.5;
  const avgCellW = (imgW * avgHalfW * 2) / BOARD_COLS;
  const avgCellH = (imgH * (Y_BOT - Y_TOP)) / BOARD_ROWS;
  const midlineY = imgY + imgH * Y_MID;

  return {
    canvasW,
    canvasH,
    imgX,
    imgY,
    imgW,
    imgH,
    scale,
    avgCellW,
    avgCellH,
    midlineY,
  };
}

/** 逻辑坐标 (x in [0..9], y in [0..10]) -> 画布像素坐标与透视缩放系数 */
export function boardToScreen(
  vp: ArenaViewport,
  bx: number,
  by: number,
): { sx: number; sy: number; depthScale: number; cellW: number; cellH: number } {
  const t = Math.max(-0.15, Math.min(1.15, by / BOARD_ROWS));
  const s = t / (1 + PERSP_K * (1 - t));
  const yNorm = Y_TOP + (Y_BOT - Y_TOP) * s;

  const halfW = HALF_W_TOP + (HALF_W_BOT - HALF_W_TOP) * s;
  const u = bx / BOARD_COLS;
  const xNorm = 0.5 + (u - 0.5) * (halfW * 2);

  const dsdt = (1 + PERSP_K) / Math.pow(1 + PERSP_K * (1 - t), 2);
  const cellW = (vp.imgW * halfW * 2) / BOARD_COLS;
  const cellH = (vp.imgH * (Y_BOT - Y_TOP) * dsdt) / BOARD_ROWS;

  // 克制自然的近大远小，确保远端第 0 排与近端第 9 排方形棋子都清晰等比
  const depthScale = 0.90 + 0.14 * Math.max(0, Math.min(1, s));

  return {
    sx: vp.imgX + vp.imgW * xNorm,
    sy: vp.imgY + vp.imgH * yNorm,
    depthScale,
    cellW,
    cellH,
  };
}

/** 画布像素坐标 -> 逻辑坐标（boardToScreen 精确解析逆变换） */
export function screenToBoard(
  vp: ArenaViewport,
  sx: number,
  sy: number,
): { bx: number; by: number; inside: boolean } {
  const yNorm = (sy - vp.imgY) / vp.imgH;
  const s = (yNorm - Y_TOP) / (Y_BOT - Y_TOP);
  const clampedS = Math.max(-0.2, Math.min(1.2, s));
  const t = (clampedS * (1 + PERSP_K)) / (1 + clampedS * PERSP_K);
  const by = t * BOARD_ROWS;

  const halfW = HALF_W_TOP + (HALF_W_BOT - HALF_W_TOP) * clampedS;
  const xNorm = (sx - vp.imgX) / vp.imgW;
  const u = (xNorm - 0.5) / (halfW * 2) + 0.5;
  const bx = u * BOARD_COLS;

  const inside = bx >= 0 && bx <= BOARD_COLS && by >= 0 && by <= BOARD_ROWS;
  return { bx, by, inside };
}

/** 逻辑坐标转换为整数格位 (col, row)，仅用于布阵防重叠，绝不在画面上画格子 */
export function screenToSlot(
  vp: ArenaViewport,
  sx: number,
  sy: number,
  allyOnly = true,
): { col: number; row: number } | null {
  const { bx, by } = screenToBoard(vp, sx, sy);
  if (bx < -0.25 || bx > BOARD_COLS + 0.25 || by < -0.25 || by > BOARD_ROWS + 0.25) {
    return null;
  }
  const col = Math.max(0, Math.min(BOARD_COLS - 1, Math.floor(bx)));
  const rowRaw = Math.floor(by);
  if (allyOnly) {
    if (by < 4.78 || by > BOARD_ROWS + 0.25) return null;
    const row = Math.max(5, Math.min(BOARD_ROWS - 1, rowRaw));
    return { col, row };
  }
  const row = Math.max(0, Math.min(BOARD_ROWS - 1, rowRaw));
  return { col, row };
}

/** arena_table.jpg 四角火盆归一化坐标 */
export const BRAZIER_ANCHORS = [
  { u: 0.184, v: 0.046, r: 0.034 },
  { u: 0.812, v: 0.048, r: 0.034 },
  { u: 0.115, v: 0.869, r: 0.046 },
  { u: 0.882, v: 0.869, r: 0.046 },
];
