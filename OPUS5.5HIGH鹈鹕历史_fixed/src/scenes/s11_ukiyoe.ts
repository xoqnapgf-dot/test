// 11 浮世绘（1830s，广重东海道风格）：骑行在东海道上；第 2 小节突降“白雨”，喉囊接满雨水
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { tile } from '../kit/canvas';
import { washi } from '../kit/textures';
import { seg, smooth, TAU, noise1, rng, lerp } from './_util';
import { fillPoly, strokePoly, ellipsePts, smoothPts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican, pouchPoly } from '../rig/pelican';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const KEY = '#1c1a17';
const PRUSSIAN = '#1f3f7a';
const OFF: V = [2.2, 1.6]; // 套色错位

const fillOff = (g: Ctx, pts: V[], c: string, a = 1) => fillPoly(g, pts.map(([x, y]) => [x + OFF[0], y + OFF[1]] as V), c, a);
const line = (g: Ctx, pts: V[], w = 2.4, closed = true) => strokePoly(g, pts, KEY, w, closed);

function pine(g: Ctx, x: number, y: number, h: number, bend: number, seed: number) {
  const trunk: V[] = smoothPts([[x, y], [x + 12 + bend * 10, y - h * 0.4], [x - 10 + bend * 30, y - h * 0.75], [x + 20 + bend * 50, y - h]], 5, false);
  for (let i = 0; i < trunk.length; i++) void i;
  strokePoly(g, trunk, '#4a3020', 14);
  strokePoly(g, trunk, KEY, 2.2);
  const r = rng(seed);
  for (let k = 0; k < 6; k++) {
    const ti = trunk[Math.floor(trunk.length * (0.45 + k * 0.09)) % trunk.length];
    const w = 70 + r() * 50;
    const cx = ti[0] + (k % 2 ? 1 : -1) * w * 0.4 + bend * 20;
    const cy = ti[1] - 6;
    const pts = smoothPts([[cx - w, cy + 8], [cx - w * 0.5, cy - 18], [cx, cy - 22], [cx + w * 0.6, cy - 16], [cx + w, cy + 8], [cx, cy + 14]], 4, true);
    fillOff(g, pts, k % 2 ? '#2f5a3a' : '#3d6e46');
    line(g, pts, 2);
    for (let n = 0; n < 7; n++) strokePoly(g, [[cx - w * 0.7 + n * w * 0.22, cy + 6], [cx - w * 0.7 + n * w * 0.22 + 6, cy - 12]], KEY, 1.2);
  }
}

function traveler(g: Ctx, x: number, y: number, s: number, run: number, ph: number, seed: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const sp = ph * (1 + run * 1.5);
  const lean = run * 0.3;
  g.rotate(lean);
  for (let i = 0; i < 2; i++) {
    const a = Math.sin(sp * TAU + i * Math.PI) * (0.4 + run * 0.4);
    strokePoly(g, [[0, -50], [Math.sin(a) * 26, 0]], KEY, 4);
  }
  const robe: V[] = [[-14, -92], [14, -92], [20, -44], [-18, -44]];
  fillOff(g, robe, seed % 2 ? '#3a5f8a' : '#8a6a3a');
  line(g, robe, 2);
  fillOff(g, ellipsePts(0, -100, 9, 10, 0, 12), '#e8cfa8');
  line(g, ellipsePts(0, -100, 9, 10, 0, 12), 1.6);
  // 斗笠
  const hat: V[] = [[-34, -102], [0, -126], [34, -102], [0, -96]];
  fillOff(g, hat, '#c8a860');
  line(g, hat, 2);
  strokePoly(g, [[14, -80], [40, -30 + run * 20], [44, 0]], KEY, 2.4);
  g.restore();
}

export const ukiyoe: Scene = {
  key: 'ukiyoe',
  render(g, u, t) {
    const speed = 230;
    const cam = speed * u;
    const rain = smooth(seg(u, 1.95, 2.2)) * (1 - smooth(seg(u, 4.0, 4.4)));
    // 天空 bokashi：顶部普鲁士蓝
    tile(g, washi(), 0, 0, W, H, cam * 0.2);
    const sk = g.createLinearGradient(0, 0, 0, 420);
    sk.addColorStop(0, rain > 0 ? `rgba(60,64,70,${0.6 + rain * 0.4})` : PRUSSIAN);
    sk.addColorStop(0.18, rain > 0 ? `rgba(110,114,118,${0.5 + rain * 0.3})` : 'rgba(80,120,170,0.8)');
    sk.addColorStop(0.55, 'rgba(240,228,205,0)');
    g.fillStyle = sk;
    g.fillRect(0, 0, W, 420);
    if (rain < 1) {
      g.fillStyle = `rgba(31,63,122,${1 - rain})`;
      g.fillRect(0, 0, W, 52);
      g.fillStyle = `rgba(200,80,60,${0.25 * (1 - rain)})`;
      g.fillRect(0, 380, W, 30);
    }
    // 富士山（远）
    const fx = 1300 - cam * 0.08;
    const fuji: V[] = [[fx - 360, 560], [fx - 70, 300], [fx + 70, 300], [fx + 360, 560]];
    fillOff(g, fuji, lerp(0, 1, rain) > 0.5 ? '#8a96a4' : '#5a7ab0', 1 - rain * 0.6);
    fillOff(g, [[fx - 110, 345], [fx - 70, 300], [fx + 70, 300], [fx + 110, 345], [fx + 60, 335], [fx + 20, 352], [fx - 30, 336]], '#f6f2ea', 1 - rain * 0.6);
    line(g, fuji, 2, false);
    // 远山
    for (let L = 0; L < 2; L++) {
      const par = 0.25 + L * 0.2;
      const pts: V[] = [[0, H]];
      for (let x = 0; x <= W; x += 30) pts.push([x, 560 + L * 60 + noise1((x + cam * par) * 0.003, 7 + L) * 50]);
      pts.push([W, H]);
      fillOff(g, pts, L ? '#6a9a5a' : '#8ab07a', 1);
      line(g, pts.slice(1, -1), 2, false);
    }
    // 东海道路面
    const road: V[] = [[-10, P0.y - 40], [W + 10, P0.y - 40], [W + 10, H + 10], [-10, H + 10]];
    fillOff(g, road, '#e2c88e');
    line(g, [[-10, P0.y - 40], [W + 10, P0.y - 40]], 2.4, false);
    for (let i = 0; i < 24; i++) {
      const x = ((i * 97 - cam) % 2300 + 2300) % 2300 - 100;
      strokePoly(g, [[x, P0.y + 30 + (i % 3) * 30], [x + 30, P0.y + 30 + (i % 3) * 30]], '#b89a5a', 2);
    }
    // 行旅（雨中奔跑）
    for (let k = 0; k < 4; k++) {
      const x = 1150 + k * 260 - cam * 0.55 + k * 40;
      traveler(g, ((x % 2400) + 2400) % 2400 - 200, P0.y - 10 + (k % 2) * 30, 1.25, rain, t * 0.9 + k * 0.3, k);
    }
    // 松并木（前景）
    for (let i = 0; i < 7; i++) {
      const x = ((i * 520 - cam * 1.15) % 3640 + 3640) % 3640 - 300;
      pine(g, x, P0.y - 30, 520, rain * 0.8 + Math.sin(t * 3 + i) * 0.05, i + 3);
    }
    // 鹈鹕（喉囊接雨水）
    const pf = rain > 0 ? smooth(seg(u, 2.1, 3.6)) : 0;
    const drain = 1 - smooth(seg(u, 4.4, 5.6));
    const fill = Math.max(pf, smooth(seg(u, 2.1, 3.6)) * drain);
    const p = stdPose(t, speed, { pouch: fill });
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    drawPelican(g, p, {
      body: '#f4efe4', wing: '#c8d0d8', neck: '#f4efe4', head: '#f4efe4', beak: '#e0a848', pouch: '#e8b06a', tail: '#9aa4b0',
      leg: '#d07a3a', legFar: '#9a5a2a', foot: '#d07a3a', frame: '#9a2a1e', frameFar: '#6a1e14', tire: KEY, spoke: KEY, spokes: 6, hub: KEY,
      saddle: KEY, stroke: KEY, lw: 2.4, frameW: 5, tireW: 6, spokeW: 1.4, legW: 5, eye: 'dot', wingLines: KEY,
      fill: (gg, pts, c) => fillOff(gg, pts, c),
    });
    if (fill > 0.05) {
      // 喉囊里的水面
      const pp = pouchPoly(p);
      g.save();
      g.beginPath();
      g.moveTo(pp[0][0], pp[0][1]);
      for (const q of pp) g.lineTo(q[0], q[1]);
      g.clip();
      const wl = -300 - fill * 10 + p.bob;
      g.fillStyle = 'rgba(70,110,170,0.75)';
      g.fillRect(60, wl + Math.sin(t * 8) * 3, 170, 120);
      strokePoly(g, [[70, wl + Math.sin(t * 8) * 3], [220, wl - Math.sin(t * 8) * 3]], '#dfe8f4', 2);
      g.restore();
    }
    if (u > 4.4 && u < 5.8) {
      // 漏水滴答
      for (let d = 0; d < 3; d++) {
        const ph = ((u * 3 + d / 3) % 1);
        g.fillStyle = '#4a7ab8';
        g.beginPath();
        g.ellipse(200, -306 + ph * 280, 3, 5, 0, 0, TAU);
        g.fill();
      }
    }
    g.restore();
    // 白雨：斜向黑灰雨线
    if (rain > 0.01) {
      const r = rng(77);
      g.save();
      g.globalAlpha = rain;
      g.lineWidth = 1.4;
      for (let i = 0; i < 420; i++) {
        const sx = r() * (W + 400);
        const sy = r() * H;
        const L = 80 + r() * 140;
        const x = ((sx - u * 900 * 0.35) % (W + 400) + (W + 400)) % (W + 400) - 200;
        const y = ((sy + u * 1600) % (H + 200)) - 100;
        g.strokeStyle = i % 3 ? 'rgba(30,28,26,0.75)' : 'rgba(110,110,110,0.7)';
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - L * 0.35, y + L);
        g.stroke();
      }
      g.restore();
    }
    tile(g, washi(), 0, 0, W, H, cam * 0.2, 0.25, 'multiply');
    drawTitle(g, 10, u, 'ukiyo', W - 160, 70);
  },
};
