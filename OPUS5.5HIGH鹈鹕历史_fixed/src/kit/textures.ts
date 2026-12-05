// 程序化底材纹理（可水平平铺）。全部确定性生成并缓存。
import { pixelTex, memo, makeCanvas, ctx2d } from './canvas';
import { fbm2, noise2, rng, clamp } from './math';

const TW = 1024;
const TH = 576;

function addFibers(c: HTMLCanvasElement, seed: number, n: number, col: string, len = 60, lw = 0.6) {
  const g = ctx2d(c);
  const r = rng(seed);
  g.strokeStyle = col;
  g.lineWidth = lw;
  for (let i = 0; i < n; i++) {
    let x = r() * c.width;
    let y = r() * c.height;
    let a = r() * Math.PI * 2;
    g.globalAlpha = 0.15 + r() * 0.35;
    g.beginPath();
    g.moveTo(x, y);
    const L = len * (0.3 + r());
    for (let s = 0; s < L; s += 4) {
      a += (r() - 0.5) * 0.5;
      x += Math.cos(a) * 4;
      y += Math.sin(a) * 4;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  return c;
}

// 宣纸：暖白、纤维、轻微云状浓淡
export const xuan = () =>
  memo('tex-xuan', () => {
    const P = 8;
    const c = pixelTex('tex-xuan-base', TW, TH, (x, y) => {
      const n = fbm2((x / TW) * P, (y / TW) * P, 5, 3, P) * 0.5 + fbm2((x / TW) * 60, (y / TW) * 60, 2, 9, 60) * 0.12;
      const v = 236 + n * 16;
      return [v, v - 6, v - 20];
    });
    return addFibers(addFibers(c, 11, 900, 'rgba(255,255,250,0.9)', 50, 0.7), 12, 500, 'rgba(150,130,100,0.5)', 30, 0.5);
  });

// 绢本：发黄老绢，带细密经纬
export const silk = () =>
  memo('tex-silk', () => {
    const P = 6;
    return pixelTex('tex-silk-base', TW, TH, (x, y) => {
      const n = fbm2((x / TW) * P, (y / TW) * P, 5, 21, P);
      const weave = ((x % 3 === 0 ? 1 : 0) + (y % 3 === 0 ? 1 : 0)) * 3;
      const stain = Math.max(0, fbm2((x / TW) * 3, (y / TW) * 3, 3, 40, 3)) * 40;
      return [212 + n * 18 - weave - stain, 188 + n * 16 - weave - stain * 1.1, 142 + n * 12 - weave - stain * 1.3];
    });
  });

// 羊皮纸 / 书页（Intro）
export const parchment = () =>
  memo('tex-parch', () => {
    const P = 5;
    const c = pixelTex('tex-parch-base', TW, TH, (x, y) => {
      const n = fbm2((x / TW) * P, (y / TW) * P, 5, 5, P);
      const fox = Math.max(0, noise2((x / TW) * 40, (y / TW) * 40, 77, 40) - 0.72) * 260;
      const v = 232 + n * 14;
      return [v - fox * 0.3, v - 8 - fox * 0.6, v - 26 - fox];
    });
    return addFibers(c, 5, 300, 'rgba(120,90,60,0.35)', 24, 0.5);
  });

// 撒哈拉砂岩：层理、裂隙、风化斑
export const rock = () =>
  memo('tex-rock', () => {
    const P = 4;
    return pixelTex('tex-rock-base', TW, TH, (x, y) => {
      const nx = (x / TW) * P;
      const ny = y / TW * P;
      const warp = fbm2(nx * 1.5, ny * 1.5, 4, 8, P * 1.5);
      const strata = Math.sin((ny * 9 + warp * 2.2) * Math.PI) * 0.5 + 0.5;
      const grain = noise2((x / TW) * 300, (y / TW) * 300, 3, 300) * 0.5;
      const crack = Math.abs(fbm2(nx * 2.2, ny * 2.2, 4, 31, P * 2.2)) < 0.025 ? 1 : 0;
      const patch = clamp(fbm2(nx * 0.8, ny * 0.8, 3, 55, P * 0.8) * 2 + 0.2);
      let r = 196 + strata * 22 + grain * 14 - patch * 26;
      let g = 140 + strata * 16 + grain * 12 - patch * 28;
      let b = 96 + strata * 10 + grain * 10 - patch * 22;
      if (crack) {
        r -= 60;
        g -= 50;
        b -= 40;
      }
      return [r, g, b];
    });
  });

// 埃及灰泥墙
export const plaster = () =>
  memo('tex-plaster', () => {
    const P = 6;
    return pixelTex('tex-plaster-base', TW, TH, (x, y) => {
      const n = fbm2((x / TW) * P, (y / TW) * P, 5, 15, P);
      const crack = Math.abs(fbm2((x / TW) * 10, (y / TW) * 10, 4, 61, 10)) < 0.018 ? 1 : 0;
      const g = noise2((x / TW) * 260, (y / TW) * 260, 2, 260) * 6;
      const v = 222 + n * 20 + g - crack * 50;
      return [v, v - 22, v - 70];
    });
  });

// 拓片：黑地上纸纹透白
export const rubbing = () =>
  memo('tex-rubbing', () => {
    const P = 10;
    return pixelTex('tex-rubbing-base', TW, TH, (x, y) => {
      const n = fbm2((x / TW) * P, (y / TW) * P, 4, 71, P);
      const fleck = noise2((x / TW) * 220, (y / TW) * 220, 72, 220);
      const pore = fleck > 0.62 ? (fleck - 0.62) * 300 : 0;
      const v = clamp(34 + n * 22 + pore, 0, 255);
      return [v, v, v + 2];
    });
  });

// 玛雅树皮纸 + 石灰涂层
export const bark = () =>
  memo('tex-bark', () => {
    const P = 7;
    return pixelTex('tex-bark-base', TW, TH, (x, y) => {
      const n = fbm2((x / TW) * P, (y / TW) * P, 5, 91, P);
      const flake = fbm2((x / TW) * 14, (y / TW) * 14, 3, 92, 14) > 0.42 ? 1 : 0;
      const fib = noise2((x / TW) * 6, (y / TW) * 180, 93, 6) * 6;
      const v = 236 + n * 14 + fib;
      return flake ? [214 + n * 14, 192 + n * 12, 150 + n * 10] : [v, v - 10, v - 34];
    });
  });

// 和纸（浮世绘）
export const washi = () =>
  memo('tex-washi', () => {
    const P = 6;
    const c = pixelTex('tex-washi-base', TW, TH, (x, y) => {
      const n = fbm2((x / TW) * P, (y / TW) * P, 4, 101, P);
      const v = 240 + n * 10;
      return [v, v - 6, v - 18];
    });
    return addFibers(c, 102, 600, 'rgba(160,140,110,0.35)', 40, 0.6);
  });

// 油画布纹
export const canvasWeave = () =>
  memo('tex-canvas', () =>
    pixelTex('tex-canvas-base', 512, 512, (x, y) => {
      const w = (Math.sin(x * 1.9) * Math.sin(y * 1.9)) * 18 + noise2(x * 0.3, y * 0.3, 111, 1e6) * 10;
      return [128 + w, 128 + w, 128 + w];
    }),
  );

// 胶片颗粒（多帧）
export const grainFrames = () =>
  memo('tex-grain', () => {
    const frames: HTMLCanvasElement[] = [];
    for (let f = 0; f < 6; f++) {
      const c = makeCanvas(320, 180);
      const g = ctx2d(c);
      const img = g.createImageData(320, 180);
      const r = rng(900 + f);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = r() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      frames.push(c);
    }
    return frames;
  });

// 预热全部纹理
export function warmTextures() {
  xuan();
  silk();
  parchment();
  rock();
  plaster();
  rubbing();
  bark();
  washi();
  canvasWeave();
  grainFrames();
}
