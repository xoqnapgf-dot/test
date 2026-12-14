/**
 * 距离场图集 / signed distance field atlas
 * 把手写多边形字形栅格化，再用 Felzenszwalb 的线性时间欧氏距离变换
 * 算出每个像素到笔画边缘的有符号距离。着色器里所有的喷漆、等距线、
 * 隧道回声、燃烧，都只是在读这张图。
 */
import { GLYPHS, glyphPath } from "./glyphs";

export const SDF_CELL = 640;
export const SDF_EM = 400;
/** padding around the em box, in em units */
export const SDF_PAD = (SDF_CELL - SDF_EM) / 2 / SDF_EM;

const INF = 1e20;

function edt1d(
  grid: Float64Array,
  offset: number,
  stride: number,
  length: number,
  f: Float64Array,
  v: Uint16Array,
  z: Float64Array,
) {
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  f[0] = grid[offset];
  for (let q = 1, k = 0, s = 0; q < length; q++) {
    f[q] = grid[offset + q * stride];
    const q2 = q * q;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < length; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    const qr = q - r;
    grid[offset + q * stride] = f[r] + qr * qr;
  }
}

function edt(data: Float64Array, n: number, f: Float64Array, v: Uint16Array, z: Float64Array) {
  for (let x = 0; x < n; x++) edt1d(data, x, n, n, f, v, z);
  for (let y = 0; y < n; y++) edt1d(data, y * n, 1, n, f, v, z);
}

export interface SdfAtlas {
  data: Float32Array;
  size: number;
}

/** 2 × 2 cells: 无 / 法 / 天 / (empty). Values are signed distance in em units, negative inside. */
export function buildSdfAtlas(): SdfAtlas {
  const n = SDF_CELL;
  const size = n * 2;
  const out = new Float32Array(size * size).fill(1);
  const cv = document.createElement("canvas");
  cv.width = n;
  cv.height = n;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  const outer = new Float64Array(n * n);
  const inner = new Float64Array(n * n);
  const f = new Float64Array(n);
  const z = new Float64Array(n + 1);
  const v = new Uint16Array(n);
  const padPx = (n - SDF_EM) / 2;

  GLYPHS.forEach((g, gi) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, n, n);
    ctx.translate(padPx, padPx);
    ctx.scale(SDF_EM / 1000, SDF_EM / 1000);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    glyphPath(ctx, g);
    ctx.fill();
    const img = ctx.getImageData(0, 0, n, n).data;
    for (let i = 0; i < n * n; i++) {
      const a = img[i * 4 + 3] / 255;
      if (a <= 0) {
        outer[i] = INF;
        inner[i] = 0;
      } else if (a >= 1) {
        outer[i] = 0;
        inner[i] = INF;
      } else {
        const d = 0.5 - a;
        outer[i] = d > 0 ? d * d : 0;
        inner[i] = d < 0 ? d * d : 0;
      }
    }
    edt(outer, n, f, v, z);
    edt(inner, n, f, v, z);
    const ox = (gi % 2) * n;
    const oy = Math.floor(gi / 2) * n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = y * n + x;
        out[(oy + y) * size + ox + x] = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / SDF_EM;
      }
    }
  });
  return { data: out, size };
}
