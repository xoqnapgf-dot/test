/**
 * 6 张 1 费卡（含小悟空分身与御兔狂暴形态）在 2:3 竖幅立绘中的精准「方形头部/半身」裁切参数
 * cx / cy: 裁切中心在原图宽高中的归一化比例 (0..1)
 * scaleW:  正方形边长占原图宽度的比例 (0..1)
 */
export interface SquareCropSpec {
  src: string;
  cx: number;
  cy: number;
  scaleW: number;
}

export const SQUARE_CROPS: Record<string, SquareCropSpec> = {
  wukong: {
    src: './images/card_wukong.jpg',
    cx: 0.48,
    cy: 0.21,
    scaleW: 0.54,
  },
  wukong_clone: {
    src: './images/card_wukong_clone.jpg',
    cx: 0.51,
    cy: 0.36,
    scaleW: 0.56,
  },
  throne: {
    src: './images/card_throne.jpg',
    cx: 0.54,
    cy: 0.17,
    scaleW: 0.62,
  },
  izanagi: {
    src: './images/card_izanagi.jpg',
    cx: 0.50,
    cy: 0.11,
    scaleW: 0.42,
  },
  yutu: {
    src: './images/card_yutu.jpg',
    cx: 0.45,
    cy: 0.44,
    scaleW: 0.65,
  },
  yutu_rage: {
    src: './images/card_yutu_rage.jpg',
    cx: 0.69,
    cy: 0.24,
    scaleW: 0.54,
  },
  pangu: {
    src: './images/card_pangu.jpg',
    cx: 0.54,
    cy: 0.25,
    scaleW: 0.48,
  },
  tianshi: {
    src: './images/card_tianshi.jpg',
    cx: 0.50,
    cy: 0.15,
    scaleW: 0.50,
  },
};

/** 计算 Canvas drawImage 的源矩形 (sx, sy, side, side) */
export function computeSquareCropRect(
  artKey: string,
  natW: number,
  natH: number,
): { sx: number; sy: number; side: number } {
  const spec = SQUARE_CROPS[artKey];
  if (!spec) {
    const side = Math.min(natW, natH);
    return { sx: (natW - side) * 0.5, sy: 0, side };
  }
  const side = Math.min(natW, natH, natW * spec.scaleW);
  const sx = Math.max(0, Math.min(natW - side, natW * spec.cx - side * 0.5));
  const sy = Math.max(0, Math.min(natH - side, natH * spec.cy - side * 0.5));
  return { sx, sy, side };
}

/** 计算 DOM 正方形容器内 <img> 的精确绝对定位（基于原图 2:3 比例） */
export function computeSquareImgStyle(artKey: string): {
  src: string;
  width: string;
  left: string;
  top: string;
} {
  const spec = SQUARE_CROPS[artKey] ?? {
    src: './images/card_back.jpg',
    cx: 0.5,
    cy: 0.5,
    scaleW: 1.0,
  };
  const ratioH = 1.5; // 768x1152 => H/W = 1.5
  const bf = spec.scaleW;
  const x0 = Math.max(0, Math.min(1 - bf, spec.cx - bf * 0.5));
  const y0 = Math.max(0, Math.min(ratioH - bf, ratioH * spec.cy - bf * 0.5));
  return {
    src: spec.src,
    width: `${((1 / bf) * 100).toFixed(2)}%`,
    left: `${(-(x0 / bf) * 100).toFixed(2)}%`,
    top: `${(-(y0 / bf) * 100).toFixed(2)}%`,
  };
}
