// 08 莫卧儿细密画（约1600）：金色花边框，宫廷花园里宾客从多个视角同时围观
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { seg, smooth, TAU, noise1 } from './_util';
import { fillPoly, strokePoly, ellipsePts, smoothPts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican } from '../rig/pelican';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const GOLD = '#d4af55';
const LAPIS = '#22408a';
const MAL = '#3c8a5a';
const VERM = '#c8402a';
const LN = '#3a2414';
const IVORY = '#f3ead2';

function courtier(g: Ctx, x: number, y: number, s: number, face: number, robe: string, turban: string, wow: number, seed: number, halo = false) {
  g.save();
  g.translate(x, y);
  g.scale(s * face, s);
  if (halo) {
    const hg = g.createRadialGradient(4, -84, 4, 4, -84, 34);
    hg.addColorStop(0, 'rgba(255,230,140,0.95)');
    hg.addColorStop(1, 'rgba(230,170,60,0.0)');
    g.fillStyle = hg;
    g.beginPath();
    g.arc(4, -84, 34, 0, TAU);
    g.fill();
    strokePoly(g, ellipsePts(4, -84, 26, 26, 0, 30), GOLD, 2, true);
  }
  // 长袍（jama）
  const skirt: V[] = [[-10, -60], [12, -60], [26, 0], [-22, 0]];
  fillPoly(g, skirt, robe);
  strokePoly(g, skirt, LN, 1.3, true);
  for (let i = 0; i < 5; i++) strokePoly(g, [[-14 + i * 9, -20], [-16 + i * 10, -2]], LN, 0.7, false, 0.6);
  fillPoly(g, [[-6, -62], [8, -62], [6, -54], [-4, -54]], GOLD); // 腰带
  fillPoly(g, [[-9, -86], [10, -86], [12, -60], [-10, -60]], robe);
  strokePoly(g, [[-9, -86], [10, -86], [12, -60], [-10, -60]], LN, 1.3, true);
  // 头（侧脸）+ 头巾
  fillPoly(g, ellipsePts(3, -96, 8, 10, 0, 14), '#d9a77a');
  strokePoly(g, [[10, -98], [14, -94], [10, -91]], LN, 1.2);
  fillPoly(g, ellipsePts(1, -106, 11, 7, -0.2, 14), turban);
  strokePoly(g, ellipsePts(1, -106, 11, 7, -0.2, 14), LN, 1, true);
  fillPoly(g, ellipsePts(6, -114, 2, 5, 0.3, 8), IVORY); // 羽饰
  fillPoly(g, ellipsePts(6, -97, 1.6, 1.6, 0, 6), LN);
  // 手：惊叹指向
  const up = smooth(wow);
  strokePoly(g, [[8, -80], [18, -70 - up * 14], [26 + up * 6, -76 - up * 22]], LN, 2.6);
  g.restore();
}

function cypress(g: Ctx, x: number, y: number, h: number) {
  const pts = smoothPts([[x, y], [x - h * 0.13, y - h * 0.4], [x - h * 0.06, y - h * 0.8], [x, y - h], [x + h * 0.06, y - h * 0.8], [x + h * 0.13, y - h * 0.4]], 5, true);
  fillPoly(g, pts, '#1f4a32');
  strokePoly(g, pts, '#10281a', 1.4, true);
  for (let i = 0; i < 10; i++) strokePoly(g, [[x, y - h * (0.1 + i * 0.08)], [x + h * 0.08, y - h * (0.15 + i * 0.08)]], '#2f6a46', 1, false);
}

function blossomTree(g: Ctx, x: number, y: number, h: number, seed: number) {
  strokePoly(g, [[x, y], [x - 6, y - h * 0.5], [x + 4, y - h * 0.8]], '#5a3a22', 6);
  for (let i = 0; i < 46; i++) {
    const a = noise1(i * 1.3, seed) * Math.PI;
    const r = h * 0.3 * Math.abs(noise1(i * 2.1, seed + 1));
    const bx = x + Math.cos(a * 2) * r;
    const by = y - h * 0.75 + Math.sin(a * 2) * r * 0.8;
    g.fillStyle = i % 3 ? '#f2b8c6' : '#fff2f2';
    g.beginPath();
    g.arc(bx, by, 4.5, 0, TAU);
    g.fill();
  }
}

function border(g: Ctx, t: number) {
  const B = 64;
  g.save();
  g.fillStyle = '#efe0b8';
  g.beginPath();
  g.rect(0, 0, W, H);
  g.rect(B, B, W - 2 * B, H - 2 * B);
  g.fill('evenodd');
  // 金色藤蔓花纹
  g.strokeStyle = GOLD;
  g.lineWidth = 2;
  const vine = (x0: number, y0: number, x1: number, y1: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / L;
    const uy = (y1 - y0) / L;
    g.beginPath();
    for (let s = 0; s <= L; s += 8) {
      const o = Math.sin(s * 0.06) * 12;
      const x = x0 + ux * s - uy * o;
      const y = y0 + uy * s + ux * o;
      if (s === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    for (let s = 26; s < L; s += 52) {
      const o = Math.sin(s * 0.06) * 12;
      const x = x0 + ux * s - uy * o;
      const y = y0 + uy * s + ux * o;
      g.fillStyle = GOLD;
      g.beginPath();
      g.ellipse(x, y, 7, 3.5, s * 0.1, 0, TAU);
      g.fill();
      g.fillStyle = VERM;
      g.beginPath();
      g.arc(x + 6, y - 6, 3, 0, TAU);
      g.fill();
    }
  };
  vine(10, B / 2, W - 10, B / 2);
  vine(10, H - B / 2, W - 10, H - B / 2);
  vine(B / 2, 10, B / 2, H - 10);
  vine(W - B / 2, 10, W - B / 2, H - 10);
  // 内衬色线
  const lines: [number, string, number][] = [[B - 2, GOLD, 4], [B - 8, LAPIS, 3], [B - 13, VERM, 2]];
  for (const [o, c, w] of lines) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.strokeRect(o, o, W - 2 * o, H - 2 * o);
  }
  g.restore();
  void t;
}

export const mughal: Scene = {
  key: 'mughal',
  render(g, u, t) {
    const speed = 170;
    const cam = speed * u;
    // 金色天空 + 中国式卷云（波斯-莫卧儿传统）
    const sk = g.createLinearGradient(0, 0, 0, 260);
    sk.addColorStop(0, '#e9c36a');
    sk.addColorStop(1, '#f6e3a8');
    g.fillStyle = sk;
    g.fillRect(0, 0, W, 260);
    for (let i = -1; i < 6; i++) {
      const x = i * 380 - ((cam * 0.3) % 380);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 3;
      g.beginPath();
      for (let k = 0; k < 30; k++) {
        const a = k * 0.4;
        g.lineTo(x + k * 6 + Math.cos(a) * (10 + k * 0.6), 120 + Math.sin(a) * (8 + k * 0.4));
      }
      g.stroke();
    }
    // 花园（倾斜平面视角）
    g.fillStyle = MAL;
    g.fillRect(0, 250, W, H - 250);
    for (let i = 0; i < 260; i++) {
      const wx = (i * 97.3) % 3600;
      const x = ((wx - cam) % 3600 + 3600) % 3600 - 200;
      const y = 300 + ((i * 53.7) % 640);
      g.fillStyle = ['#f2d14a', '#fff', '#e4607a', '#f29a4a'][i % 4];
      g.beginPath();
      g.arc(x, y, 3.2, 0, TAU);
      g.fill();
      strokePoly(g, [[x, y + 3], [x, y + 12]], '#2a6a40', 1.2);
    }
    // 围墙 + 阳台（jharokha）上的观众
    g.fillStyle = '#c98a5a';
    g.fillRect(0, 230, W, 70);
    g.strokeStyle = LN;
    g.lineWidth = 1.4;
    g.strokeRect(-2, 230, W + 4, 70);
    const wow = smooth(seg(u, 1.95, 2.3)) * (1 - smooth(seg(u, 4.2, 4.6)));
    for (let i = -1; i < 9; i++) {
      const x = i * 260 - ((cam * 0.6) % 260) + 80;
      fillPoly(g, [[x - 40, 300], [x + 40, 300], [x + 40, 240], [x, 210], [x - 40, 240]], IVORY);
      strokePoly(g, [[x - 40, 300], [x + 40, 300], [x + 40, 240], [x, 210], [x - 40, 240]], LN, 1.4, true);
      courtier(g, x, 300, 0.75, x < P0.x ? 1 : -1, ['#e8e0d0', '#f29a4a', '#9ab06a'][((i % 3) + 3) % 3], VERM, wow, i);
    }
    // 水渠
    g.fillStyle = '#9fc4d4';
    g.fillRect(0, 870, W, 50);
    g.strokeStyle = IVORY;
    g.lineWidth = 4;
    g.strokeRect(-4, 870, W + 8, 50);
    for (let i = 0; i < 30; i++) {
      const x = ((i * 90 - cam) % 2700 + 2700) % 2700 - 100;
      strokePoly(g, [[x, 890], [x + 14, 884], [x + 28, 890]], '#ffffff', 1.6);
    }
    // 柏树与花树
    for (let i = 0; i < 12; i++) {
      const wx = i * 300;
      const x = ((wx - cam) % 3600 + 3600) % 3600 - 200;
      if (i % 2) cypress(g, x, 640, 300);
      else blossomTree(g, x, 650, 260, i);
    }
    // 亭阁（立面视角）+ 头顶光环的君主
    const px = 1500 - cam * 0.9 + 400;
    if (px > -500 && px < W + 400) {
      fillPoly(g, [[px - 180, 720], [px + 180, 720], [px + 180, 470], [px - 180, 470]], IVORY);
      strokePoly(g, [[px - 180, 720], [px + 180, 720], [px + 180, 470], [px - 180, 470]], LN, 2, true);
      fillPoly(g, ellipsePts(px, 470, 110, 90, 0, 30, Math.PI, TAU), IVORY);
      strokePoly(g, ellipsePts(px, 470, 110, 90, 0, 30, Math.PI, TAU), LN, 2);
      fillPoly(g, [[px - 4, 380], [px + 4, 380], [px, 340]], GOLD);
      for (let k = 0; k < 3; k++) {
        const ax = px - 120 + k * 120;
        fillPoly(g, [[ax - 44, 710], [ax + 44, 710], [ax + 44, 560], [ax, 520], [ax - 44, 560]], '#8a3a2a');
        strokePoly(g, [[ax - 44, 710], [ax + 44, 710], [ax + 44, 560], [ax, 520], [ax - 44, 560]], GOLD, 2, true);
      }
      fillPoly(g, [[px - 70, 700], [px + 70, 700], [px + 60, 660], [px - 60, 660]], VERM);
      courtier(g, px, 690, 1.2, -1, '#f6efe0', '#e8c060', wow, 99, true);
      courtier(g, px + 100, 708, 1.05, -1, '#a8c0e0', '#f0f0f0', wow, 98);
    }
    // 树上偷看的少年、渠边宾客（多视角）
    const kx = 1100 - cam * 0.95;
    courtier(g, kx, 520, 0.8, -1, '#f29a4a', '#3a6aa0', wow, 70);
    for (let k = 0; k < 4; k++) {
      const x = 300 + k * 520 - cam * 0.95 + 1200;
      courtier(g, x, 860, 1.1, x < P0.x + 120 ? 1 : -1, ['#e8e0d0', '#c8e0a0', '#f2c0c0', '#d0c0f0'][k], [VERM, LAPIS, GOLD, MAL][k], wow, 80 + k);
    }
    // 鹈鹕：白羽金纹，头巾配羽饰，镀金车架
    const p = stdPose(t, speed);
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    drawPelican(g, p, {
      body: '#fbf6ea', wing: '#e6ddc8', neck: '#fbf6ea', head: '#fbf6ea', beak: '#e8b04a', pouch: '#f0a050', tail: '#d8cdb4',
      leg: '#e08a3a', legFar: '#a8642a', foot: '#e08a3a', frame: GOLD, frameFar: '#9a7a30', tire: LN, rim: GOLD, spoke: GOLD, spokes: 8, hub: VERM,
      saddle: VERM, stroke: LN, lw: 1.6, frameW: 4.5, tireW: 5, spokeW: 1.2, legW: 5, eye: 'dot', wingLines: GOLD,
    });
    const hx = p.head[0];
    const hy = p.head[1];
    fillPoly(g, ellipsePts(hx - 2, hy - 18, 24, 13, -0.15, 20), VERM);
    strokePoly(g, ellipsePts(hx - 2, hy - 18, 24, 13, -0.15, 20), GOLD, 2, true);
    fillPoly(g, [[hx + 4, hy - 28], [hx + 18, hy - 64], [hx + 12, hy - 26]], IVORY);
    fillPoly(g, ellipsePts(hx + 4, hy - 26, 4, 4, 0, 8), '#3a8adf');
    g.restore();
    border(g, t);
    drawTitle(g, 7, u, 'mughal', 90, 330);
  },
};
