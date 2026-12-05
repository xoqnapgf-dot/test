// 16 8-bit 像素游戏（1980s）：横版过关、有限调色板，像素鹈鹕跳过坑洞吃金币，强拍弹出“1UP”
import type { Ctx } from '../kit/canvas';
import { makeCanvas, ctx2d, memo } from '../kit/canvas';
import { seg, smooth, TAU, clamp } from './_util';
import { drawPelican } from '../rig/pelican';
import { drawTitle } from '../kit/titlecard';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H, quant } from './common';

const LW = 320;
const LH = 180;
const PAL = ['#000000', '#fcfcfc', '#5c94fc', '#0058f8', '#f83800', '#f87858', '#ac7c00', '#fca044', '#f8b800', '#00a800', '#58d854', '#b8f818', '#7c7c7c', '#bcbcbc', '#d82800', '#fce0a8', '#503000', '#e45c10'];
const PALRGB = PAL.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const BLOCK = 89; // 世界单位/砖块（=16 低清像素）
// 坑洞（世界 x，以鹈鹕起点为 0）
const PITS: [number, number][] = [[540, 2], [1440, 2]];
const JUMPS: [number, number][] = [[1.45, 2.35], [4.05, 4.85]];

function jumpH(u: number) {
  for (const [a, b] of JUMPS) if (u > a && u < b) {
    const s = (u - a) / (b - a);
    return 4 * s * (1 - s) * 230;
  }
  return 0;
}

function quantize(c: HTMLCanvasElement) {
  const g = ctx2d(c);
  const img = g.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const cache = new Map<number, number>();
  for (let i = 0; i < d.length; i += 4) {
    const key = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
    let best = cache.get(key);
    if (best === undefined) {
      let bd = 1e9;
      best = 0;
      for (let k = 0; k < PALRGB.length; k++) {
        const dr = d[i] - PALRGB[k][0];
        const dg = d[i + 1] - PALRGB[k][1];
        const db = d[i + 2] - PALRGB[k][2];
        const dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        if (dd < bd) {
          bd = dd;
          best = k;
        }
      }
      cache.set(key, best);
    }
    d[i] = PALRGB[best][0];
    d[i + 1] = PALRGB[best][1];
    d[i + 2] = PALRGB[best][2];
    d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

function brick(g: Ctx, x: number, y: number, s: number) {
  g.fillStyle = '#e45c10';
  g.fillRect(x, y, s, s);
  g.fillStyle = '#000';
  g.fillRect(x, y + s / 2 - 4, s, 6);
  g.fillRect(x + s / 2 - 3, y, 6, s / 2);
  g.fillRect(x, y + s / 2, 6, s / 2);
  g.fillStyle = '#fca044';
  g.fillRect(x + 4, y + 4, s - 8, 5);
}

function qblock(g: Ctx, x: number, y: number, s: number, used: boolean, t: number) {
  g.fillStyle = used ? '#ac7c00' : ['#f8b800', '#fca044', '#ac7c00'][Math.floor(t * 6) % 3];
  g.fillRect(x, y, s, s);
  g.fillStyle = '#000';
  g.fillRect(x, y + s - 6, s, 6);
  g.fillRect(x + s - 6, y, 6, s);
  if (!used) {
    g.font = font(s * 0.8, F.pixel);
    g.fillStyle = '#fcfcfc';
    g.textAlign = 'center';
    g.fillText('?', x + s / 2, y + s * 0.85);
    g.textAlign = 'left';
  }
}

export const pixel: Scene = {
  key: 'pixel',
  render(g, u, t) {
    const tq = quant(t, 10);
    const uq = quant(u, 10);
    const speed = 300;
    const cam = speed * u;
    const buf = memo('pixel-buf', () => makeCanvas(LW, LH));
    const b = ctx2d(buf);
    b.save();
    b.imageSmoothingEnabled = false;
    b.setTransform(LW / W, 0, 0, LH / H, 0, 0);
    const camS = Math.round(cam / (W / LW)) * (W / LW);
    b.fillStyle = '#5c94fc';
    b.fillRect(0, 0, W, H);
    // 远山 / 云（视差）
    for (let i = -1; i < 6; i++) {
      const x = i * 520 - ((camS * 0.5) % 520);
      b.fillStyle = '#00a800';
      b.beginPath();
      b.moveTo(x, P0.y + 10);
      b.lineTo(x + 160, P0.y - 150);
      b.lineTo(x + 320, P0.y + 10);
      b.fill();
      b.fillStyle = '#000';
      b.fillRect(x + 140, P0.y - 110, 12, 30);
      b.fillRect(x + 180, P0.y - 110, 12, 30);
      const cx = i * 640 - ((camS * 0.25) % 640) + 200;
      b.fillStyle = '#fcfcfc';
      b.beginPath();
      b.ellipse(cx, 230, 90, 34, 0, 0, TAU);
      b.ellipse(cx + 60, 210, 60, 36, 0, 0, TAU);
      b.ellipse(cx - 50, 220, 50, 28, 0, 0, TAU);
      b.fill();
    }
    // 地面砖块与坑
    const first = Math.floor((camS - 200) / BLOCK);
    for (let k = first; k < first + 26; k++) {
      const wx = k * BLOCK;
      const rel = wx - P0.x;
      let pit = false;
      for (const [px, n] of PITS) if (rel >= px && rel < px + n * BLOCK) pit = true;
      if (pit) continue;
      const x = wx - camS;
      brick(b, x, P0.y + 6, BLOCK);
      brick(b, x, P0.y + 6 + BLOCK, BLOCK);
    }
    // 问号块 + 金币
    const coinsGot = [u > 1.92, u > 4.48];
    PITS.forEach(([px], i) => {
      const cx = P0.x + px + BLOCK - camS;
      qblock(b, cx - BLOCK * 1.5, P0.y - 400, BLOCK, coinsGot[i], tq);
      qblock(b, cx + BLOCK * 0.5, P0.y - 400, BLOCK, false, tq + 0.3);
      if (!coinsGot[i]) {
        const sq = Math.abs(Math.sin(tq * 5)) * 0.8 + 0.2;
        b.fillStyle = '#f8b800';
        b.beginPath();
        b.ellipse(cx, P0.y - 280, 30 * sq, 40, 0, 0, TAU);
        b.fill();
        b.fillStyle = '#fce0a8';
        b.fillRect(cx - 4 * sq, P0.y - 300, 8 * sq, 40);
      } else {
        const gu = u - (i === 0 ? 1.92 : 4.48);
        if (gu < 0.5) {
          b.fillStyle = '#fce0a8';
          for (let s = 0; s < 4; s++) {
            const a = s * (TAU / 4) + gu * 8;
            b.fillRect(cx + Math.cos(a) * gu * 260, P0.y - 280 + Math.sin(a) * gu * 260, 18, 18);
          }
        }
      }
    });
    // 鹈鹕
    const p = stdPose(tq, speed);
    p.wheelA = Math.floor(p.wheelA / (TAU / 8)) * (TAU / 8);
    const jh = jumpH(uq);
    b.save();
    b.translate(P0.x, P0.y - jh);
    b.scale(K0, K0);
    if (jh > 0) b.rotate(-0.08);
    drawPelican(b, p, {
      body: '#fcfcfc', wing: '#bcbcbc', neck: '#fcfcfc', head: '#fcfcfc', beak: '#f8b800', pouch: '#fca044', tail: '#7c7c7c',
      leg: '#f83800', legFar: '#d82800', foot: '#f83800', frame: '#0058f8', frameFar: '#0058f8', tire: '#000', spoke: '#7c7c7c', spokes: 2, hub: '#fcfcfc',
      saddle: '#000', stroke: '#000', lw: 7, frameW: 12, tireW: 14, spokeW: 6, legW: 10, eye: 'dot',
    });
    b.restore();
    // 1UP（强拍 u=2.0）
    const up = seg(uq, 2.0, 2.9);
    if (up > 0 && up < 1) {
      b.font = font(70, F.pixel);
      b.fillStyle = Math.floor(tq * 8) % 2 ? '#58d854' : '#fcfcfc';
      b.fillText('1UP', P0.x - 40, P0.y - 470 - up * 120);
    }
    // HUD
    const score = 4200 + (coinsGot[0] ? 200 : 0) + (coinsGot[1] ? 200 : 0) + (up > 0 ? 1000 : 0);
    const coins = 6 + (coinsGot[0] ? 1 : 0) + (coinsGot[1] ? 1 : 0);
    b.font = font(52, F.pixel);
    b.fillStyle = '#fcfcfc';
    b.fillText('PELICAN', 120, 110);
    b.fillText(String(score).padStart(6, '0'), 120, 175);
    b.fillText(`o×${String(coins).padStart(2, '0')}`, 640, 175);
    b.fillText('WORLD', 980, 110);
    b.fillText(' 1-6', 980, 175);
    b.fillText('TIME', 1400, 110);
    b.fillText(String(Math.max(0, 300 - Math.floor(tq * 2.5))).padStart(4, ' '), 1400, 175);
    b.restore();
    quantize(buf);
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(buf, 0, 0, W, H);
    g.restore();
    // CRT 扫描线
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < H; y += H / LH) g.fillRect(0, y, W, (H / LH) * 0.35);
    drawTitle(g, 15, u, 'pixel', 70, 220);
    void smooth;
    void clamp;
  },
};
