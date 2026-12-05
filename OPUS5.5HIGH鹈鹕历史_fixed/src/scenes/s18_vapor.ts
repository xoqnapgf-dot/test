// 18 蒸汽波（2010s）：粉紫青渐变、透视网格、低多边形棕榈树、古典大理石胸像旁观；第 2 小节“跳针”
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { seg, smooth, TAU, rng, clamp } from './_util';
import { drawPelican } from '../rig/pelican';
import { drawTitle } from '../kit/titlecard';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H } from './common';
import bustUrl from '../assets/bust.png';

const HOR = 560;
let bustImg: HTMLImageElement | null = null;
export function loadBust() {
  if (bustImg) return Promise.resolve();
  return new Promise<void>((res) => {
    const im = new Image();
    im.onload = () => {
      bustImg = im;
      res();
    };
    im.onerror = () => res();
    im.src = bustUrl;
  });
}

// 视觉跳针：与音频一致——截取半拍循环 4 次，之后在第 3 小节追回时间
export function vaporTime(u: number) {
  const a = 2.0;
  const loopLen = 0.25;
  if (u < a) return u;
  if (u < a + loopLen * 4) return a + ((u - a) % loopLen);
  // u ∈ [3.0, 5.5]：以 1.3 倍速追回 0.75 s 的滞后
  const lag0 = 0.75;
  const k = clamp((u - 3.0) / 2.5);
  return u - lag0 * (1 - k);
}

function palm(g: Ctx, x: number, y: number, s: number, seed: number, sway: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  // 分段树干
  let px = 0;
  let py = 0;
  for (let i = 0; i < 7; i++) {
    const nx = px + 6 + sway * i * 1.2;
    const ny = py - 52;
    g.fillStyle = i % 2 ? '#7a3a9a' : '#9a4ab8';
    g.beginPath();
    g.moveTo(px - 13, py);
    g.lineTo(px + 13, py);
    g.lineTo(nx + 11, ny);
    g.lineTo(nx - 11, ny);
    g.fill();
    px = nx;
    py = ny;
  }
  // 平面着色的三角叶
  const r = rng(seed);
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI + (k / 6) * Math.PI + (r() - 0.5) * 0.2 + sway * 0.05;
    const L = 130 + r() * 40;
    const tip: V = [px + Math.cos(a) * L, py + Math.sin(a) * L * 0.6 + 40];
    const mid: V = [px + Math.cos(a) * L * 0.5, py + Math.sin(a) * L * 0.5 - 16];
    g.fillStyle = k % 2 ? '#1ad8c8' : '#14a8b0';
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(mid[0], mid[1]);
    g.lineTo(tip[0], tip[1]);
    g.fill();
    g.fillStyle = k % 2 ? '#0e8890' : '#0a6878';
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(tip[0], tip[1]);
    g.lineTo(mid[0] + 10, mid[1] + 26);
    g.fill();
  }
  g.restore();
}

export const vapor: Scene = {
  key: 'vapor',
  render(g, u, t) {
    const vu = vaporTime(u);
    const vt = t - (u - vu);
    const speed = 260;
    const cam = speed * u;
    const stut = u > 2.0 && u < 3.0;
    // 天空
    const sk = g.createLinearGradient(0, 0, 0, HOR);
    sk.addColorStop(0, '#1a0640');
    sk.addColorStop(0.45, '#7a2a9a');
    sk.addColorStop(0.8, '#ff6ad5');
    sk.addColorStop(1, '#ffc0e8');
    g.fillStyle = sk;
    g.fillRect(0, 0, W, HOR);
    // 星点
    const r = rng(4);
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 80; i++) {
      g.globalAlpha = 0.3 + r() * 0.6;
      g.fillRect(r() * W, r() * 300, 2, 2);
    }
    g.globalAlpha = 1;
    // 切片太阳
    const sx = 1000;
    const sy = 420;
    const sr = 230;
    const sg = g.createLinearGradient(0, sy - sr, 0, sy + sr);
    sg.addColorStop(0, '#fff27a');
    sg.addColorStop(0.5, '#ff9a5a');
    sg.addColorStop(1, '#ff3fa4');
    g.save();
    g.beginPath();
    g.arc(sx, sy, sr, 0, TAU);
    g.clip();
    g.fillStyle = sg;
    g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    g.fillStyle = '#ff6ad5';
    for (let k = 0; k < 9; k++) {
      const y = sy + 10 + k * 26 + ((u * 20) % 26);
      g.fillRect(sx - sr, y, sr * 2, 3 + k * 1.6);
    }
    g.restore();
    // 透视网格地面（侧向平移视差）
    const gg = g.createLinearGradient(0, HOR, 0, H);
    gg.addColorStop(0, '#2a0a4a');
    gg.addColorStop(1, '#100224');
    g.fillStyle = gg;
    g.fillRect(0, HOR, W, H - HOR);
    g.save();
    g.strokeStyle = '#ff3fd0';
    g.shadowColor = '#ff3fd0';
    g.shadowBlur = 10;
    g.lineWidth = 2;
    const f = 400;
    const camH = 260;
    g.beginPath();
    for (let z = 1; z < 40; z += 1) {
      const zz = 0.6 + z * 0.5;
      const y = HOR + (camH * f) / (zz * f) * 1.2;
      if (y > H) continue;
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
    const gs = 140;
    const X0 = Math.floor((cam - 4000) / gs) * gs;
    for (let X = X0; X < cam + 4000; X += gs) {
      const xn = W / 2 + (X - cam) * 1.0;
      const xf = W / 2 + (X - cam) * 0.02;
      g.moveTo(xf, HOR);
      g.lineTo(xn, H + 300);
    }
    g.stroke();
    g.restore();
    // 棕榈树（视差）
    for (let i = 0; i < 8; i++) {
      const x = ((i * 420 - cam * 0.7) % 3360 + 3360) % 3360 - 300;
      palm(g, x, HOR + 60 + (i % 2) * 20, 0.9 + (i % 3) * 0.15, i, Math.sin(t * 1.5 + i) * 0.6);
    }
    // 大理石胸像（缓慢视差）+ 霓虹轮廓光
    const bx = 1320 - cam * 0.08;
    if (bustImg) {
      const bh = 560;
      const bw = (bustImg.width / bustImg.height) * bh;
      g.save();
      g.drawImage(bustImg, bx, 180, bw, bh);
      g.globalCompositeOperation = 'source-atop';
      g.restore();
      // 着色：粉青边光（叠加）
      g.save();
      g.globalCompositeOperation = 'soft-light';
      const tint = g.createLinearGradient(bx, 0, bx + bw, 0);
      tint.addColorStop(0, 'rgba(0,240,255,0.55)');
      tint.addColorStop(1, 'rgba(255,60,200,0.55)');
      g.fillStyle = tint;
      g.fillRect(bx, 180, bw, bh);
      g.restore();
    }
    // 竖排日文
    g.save();
    g.font = font(46, F.sans, 900);
    g.fillStyle = '#3cf0ff';
    g.shadowColor = '#ff3fd0';
    g.shadowBlur = 12;
    'ペリカン'.split('').forEach((c, i) => g.fillText(c, 1700, 240 + i * 56));
    g.restore();
    // 鹈鹕：铬色渐变 + 霓虹描边 + 色差
    const p = stdPose(vt, speed);
    const chrome = (y0: number, y1: number) => {
      const c = g.createLinearGradient(0, y0, 0, y1);
      c.addColorStop(0, '#ffffff');
      c.addColorStop(0.45, '#ffc8f0');
      c.addColorStop(0.5, '#8a5ad8');
      c.addColorStop(1, '#3cf0ff');
      return c;
    };
    for (const [dx, col, op] of [[-6, '#00f0ff', 'screen'], [6, '#ff2ad0', 'screen'], [0, '', 'source-over']] as [number, string, GlobalCompositeOperation][]) {
      g.save();
      g.globalCompositeOperation = op;
      g.translate(P0.x + dx + (stut ? (rng(Math.floor(u * 40))() - 0.5) * 20 : 0), P0.y);
      g.scale(K0, K0);
      if (col) {
        g.globalAlpha = 0.55;
        drawPelican(g, p, { body: col, wing: col, neck: col, head: col, beak: col, pouch: col, tail: col, leg: col, foot: col, frame: col, tire: col, spoke: null, frameW: 6, tireW: 7, legW: 6, eye: 'none' });
      } else {
        g.shadowColor = '#3cf0ff';
        g.shadowBlur = 14;
        const ch = chrome(-370, -150) as unknown as string;
        drawPelican(g, p, {
          body: ch, wing: chrome(-270, -180) as unknown as string, neck: ch, head: ch, beak: '#ffd23a', pouch: '#ff8ad8', tail: '#8a5ad8',
          leg: '#ff3fa4', foot: '#ff3fa4', frame: '#3cf0ff', tire: '#1a0640', rim: '#ff3fd0', spoke: '#ff3fd0', spokes: 6, hub: '#3cf0ff',
          stroke: '#1a0640', lw: 2.4, frameW: 6, tireW: 8, spokeW: 1.6, legW: 6, eye: 'dot', saddle: '#1a0640',
        });
      }
      g.restore();
    }
    // VHS：扫描线、跟踪噪条、播放字样
    g.fillStyle = 'rgba(0,0,0,0.13)';
    for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.6);
    const ty = ((u * 260) % (H + 200)) - 100;
    g.fillStyle = 'rgba(255,255,255,0.06)';
    g.fillRect(0, ty, W, 30);
    if (stut) {
      const rr = rng(Math.floor(u * 24));
      for (let k = 0; k < 6; k++) {
        g.fillStyle = `rgba(255,255,255,${0.1 + rr() * 0.25})`;
        g.fillRect(0, rr() * H, W, 2 + rr() * 10);
      }
    }
    g.save();
    g.font = font(44, F.vt);
    g.fillStyle = '#ffffff';
    g.shadowColor = '#000';
    g.shadowBlur = 4;
    g.fillText(stut ? '◀◀ ▶ SKIP' : '▶ PLAY', W - 330, H - 120);
    g.fillText('SP  0:' + String(Math.floor(18 + vu)).padStart(2, '0') + ':' + String(Math.floor((vu % 1) * 60)).padStart(2, '0'), W - 330, H - 74);
    g.fillText('AM 03:12  JUL.17 1987', 70, H - 74);
    g.restore();
    drawTitle(g, 17, u, 'vapor', 70, 70);
    void smooth;
    void seg;
  },
};
