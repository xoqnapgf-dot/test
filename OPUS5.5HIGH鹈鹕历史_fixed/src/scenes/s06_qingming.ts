// 06 清明上河图（约1100，水墨淡彩）：骑过虹桥，桥上路人纷纷回头围观；桥下大船正在放倒桅杆
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { seg, smooth, TAU, noise1, rng } from './_util';
import { inkStroke, fillPoly, strokePoly, ellipsePts, wash } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican } from '../rig/pelican';
import { type Scene, stdPose, P0, K0, W, H } from './common';
import { paper } from './ink';

const INK = '#2a2118';
const ROBES = ['#8aa0a8', '#c9a56c', '#e8dcc0', '#9c7b5a', '#7d8f7a', '#b7c4c4'];
const BX = 1420;
const SPAN = 640;
const HH = 175;

export const deckY = (x: number) => {
  const d = (x - BX) / SPAN;
  if (Math.abs(d) >= 1) return P0.y;
  return P0.y - HH * Math.cos((d * Math.PI) / 2) ** 2;
};

function person(g: Ctx, x: number, y: number, s: number, face: number, seed: number, wow: number, load: number) {
  g.save();
  g.translate(x, y);
  g.scale(s * face, s);
  const robe = ROBES[seed % ROBES.length];
  const sw = Math.sin(seed + x * 0.05) * 4;
  strokePoly(g, [[-3, -30], [-6 + sw, 0]], INK, 2.4);
  strokePoly(g, [[3, -30], [6 - sw, 0]], INK, 2.4);
  const body: V[] = [[-11, -62], [10, -62], [14, -24], [-14, -22]];
  fillPoly(g, body, robe);
  strokePoly(g, body, INK, 1.4, true);
  fillPoly(g, ellipsePts(1, -70, 7, 8, 0, 12), '#ead8b8');
  strokePoly(g, ellipsePts(1, -70, 7, 8, 0, 12), INK, 1.2, true);
  fillPoly(g, [[-7, -76], [7, -78], [6, -84], [-6, -84]], '#1d1712'); // 幞头
  strokePoly(g, [[-6, -80], [-16, -76]], '#1d1712', 1.6);
  // 手臂：惊讶时抬手指
  const up = smooth(wow);
  strokePoly(g, [[6, -56], [16, -44 - up * 20], [22 + up * 6, -40 - up * 34]], INK, 2);
  if (load > 0.5) {
    strokePoly(g, [[-30, -60], [30, -64]], INK, 2.4);
    fillPoly(g, ellipsePts(-30, -50, 9, 9, 0, 10), '#a88c5c');
    fillPoly(g, ellipsePts(30, -54, 9, 9, 0, 10), '#a88c5c');
  }
  g.restore();
}

function building(g: Ctx, x: number, y: number, w: number, h: number, seed: number) {
  // 界画：尺规直线的屋宇
  g.save();
  g.lineWidth = 1.4;
  g.strokeStyle = INK;
  g.fillStyle = '#d9c7a2';
  g.fillRect(x, y - h, w, h);
  g.strokeRect(x, y - h, w, h);
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(x + (w * i) / 4, y - h);
    g.lineTo(x + (w * i) / 4, y);
    g.stroke();
  }
  // 屋顶
  fillPoly(g, [[x - 24, y - h], [x + w + 24, y - h], [x + w - 10, y - h - h * 0.55], [x + 10, y - h - h * 0.55]], '#6f6a5c');
  strokePoly(g, [[x - 24, y - h], [x + w + 24, y - h], [x + w - 10, y - h - h * 0.55], [x + 10, y - h - h * 0.55]], INK, 1.4, true);
  g.beginPath();
  for (let i = 0; i < 14; i++) {
    const xx = x - 18 + ((w + 36) * i) / 13;
    g.moveTo(xx, y - h);
    g.lineTo(x + 12 + ((w - 24) * i) / 13, y - h - h * 0.55);
  }
  g.globalAlpha = 0.5;
  g.stroke();
  g.restore();
  // 酒旗
  if (seed % 3 === 0) {
    strokePoly(g, [[x + w - 10, y - h - h * 0.5], [x + w - 10, y - h - h * 1.3]], INK, 2);
    fillPoly(g, [[x + w - 10, y - h - h * 1.3], [x + w + 30, y - h - h * 1.25], [x + w + 26, y - h - h * 0.9], [x + w - 10, y - h - h * 0.95]], '#c9b48a');
  }
}

function willow(g: Ctx, x: number, y: number, s: number, seed: number) {
  inkStroke(g, [[x, y], [x - 10 * s, y - 120 * s], [x + 6 * s, y - 220 * s]], { w: 9 * s, color: INK, seed });
  for (let i = 0; i < 16; i++) {
    const bx = x + (i - 8) * 9 * s;
    const by = y - 210 * s + Math.abs(i - 8) * 6 * s;
    inkStroke(g, [[bx, by], [bx + 4 * s, by + 60 * s], [bx + 2 * s, by + 120 * s]], { w: 1.6, color: '#556b4a', alpha: 0.7, seed: seed + i });
  }
}

export const qingming: Scene = {
  key: 'qingming',
  render(g, u, t) {
    const speed = 220;
    const cam = speed * u;
    paper(g, cam, 'silk');
    // 远岸淡彩
    g.save();
    g.fillStyle = 'rgba(150,170,150,0.25)';
    g.beginPath();
    g.moveTo(0, 520);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, 520 + noise1((x + cam * 0.4) * 0.004, 3) * 30);
    g.lineTo(W, 620);
    g.lineTo(0, 620);
    g.fill();
    g.restore();
    // 两岸屋宇
    for (let i = 0; i < 14; i++) {
      const wx = -400 + i * 260 + (i % 2) * 40;
      if (wx > BX - SPAN - 120 && wx < BX + SPAN - 60) continue;
      const x = wx - cam * 0.85;
      if (x < -300 || x > W + 100) continue;
      building(g, x, 640, 170, 90 + (i % 3) * 20, i);
      if (i % 2) willow(g, x + 200, 660, 1, i);
    }
    // 河
    g.fillStyle = 'rgba(160,178,170,0.55)';
    g.fillRect(0, 700, W, H - 700);
    for (let i = 0; i < 22; i++) {
      const y = 720 + i * 13;
      const x = ((i * 137 - cam * (0.6 + i * 0.01)) % (W + 400) + W + 400) % (W + 400) - 200;
      inkStroke(g, [[x, y], [x + 60, y - 3], [x + 120, y]], { w: 1.6, color: INK, alpha: 0.35, seed: i });
    }
    // 桥下大船：船夫正放倒桅杆（原画名场面）
    const bxs = BX - cam;
    const bt = seg(u, 1.4, 3.6);
    g.save();
    g.translate(bxs - 140, 900);
    fillPoly(g, [[-260, -40], [260, -50], [220, 10], [-220, 14]], '#8a6a44');
    strokePoly(g, [[-260, -40], [260, -50], [220, 10], [-220, 14]], INK, 2, true);
    fillPoly(g, [[-160, -40], [140, -46], [130, -110], [-150, -104]], '#c4ab7c');
    strokePoly(g, [[-160, -40], [140, -46], [130, -110], [-150, -104]], INK, 1.6, true);
    const mastA = -Math.PI / 2 + smooth(bt) * 1.1;
    strokePoly(g, [[0, -110], [Math.cos(mastA) * 360, -110 + Math.sin(mastA) * 360]], INK, 5);
    for (let k = 0; k < 4; k++) person(g, -120 + k * 70, -110, 0.9, 1, 20 + k, 0, 0);
    g.restore();
    // 虹桥：木拱结构
    const left = BX - SPAN - 40 - cam;
    const pts: V[] = [];
    for (let x = BX - SPAN - 60; x <= BX + SPAN + 60; x += 20) pts.push([x - cam, deckY(x)]);
    const under: V[] = pts.map(([x, y]) => [x, y + 34]);
    fillPoly(g, pts.concat(under.slice().reverse()), '#9c7a52');
    // 拱骨
    for (let k = 0; k < 6; k++) {
      const arc: V[] = [];
      for (let x = BX - SPAN; x <= BX + SPAN; x += 24) {
        const d = (x - BX) / SPAN;
        arc.push([x - cam, deckY(x) + 34 + k * 26 * (1 - d * d) + (1 - Math.cos(d * Math.PI / 2) ** 2) * 60]);
      }
      strokePoly(g, arc, INK, 2.2, false, 0.85);
    }
    for (let x = BX - SPAN + 30; x < BX + SPAN; x += 60) strokePoly(g, [[x - cam, deckY(x) + 34], [x - cam + 20, deckY(x) + 170 - Math.abs(x - BX) * 0.18]], INK, 1.4, false, 0.6);
    strokePoly(g, pts, INK, 2.6);
    strokePoly(g, under, INK, 2);
    // 栏杆
    for (let x = BX - SPAN; x <= BX + SPAN; x += 40) strokePoly(g, [[x - cam, deckY(x)], [x - cam, deckY(x) - 34]], INK, 2);
    strokePoly(g, pts.map(([x, y]) => [x, y - 34] as V), INK, 2);
    void left;
    // 桥上摊棚与行人：鹈鹕经过时纷纷回头
    const pelW = P0.x + cam;
    const r = rng(3);
    for (let k = 0; k < 18; k++) {
      const wx = BX - SPAN + 60 + k * ((SPAN * 2 - 120) / 17) + (r() - 0.5) * 20;
      const x = wx - cam;
      if (x < -60 || x > W + 60) continue;
      const near = Math.abs(wx - pelW);
      const face = wx > pelW ? -1 : 1;
      const turned = near < 520 || (u > 2 && u < 4.3) ? face : k % 2 ? 1 : -1;
      const wow = (u > 1.9 && u < 4.4 ? 1 : 0) * smooth(1 - near / 700);
      if (k % 5 === 2) {
        strokePoly(g, [[x, deckY(wx) - 4], [x, deckY(wx) - 120]], INK, 2);
        fillPoly(g, ellipsePts(x, deckY(wx) - 120, 60, 18, 0, 20, Math.PI, TAU), '#d8c8a0');
        strokePoly(g, ellipsePts(x, deckY(wx) - 120, 60, 18, 0, 20, Math.PI, TAU), INK, 1.4);
      }
      person(g, x + (k % 2) * 14, deckY(wx) - 2, 1.05, turned, k, wow, k % 4 === 1 ? 1 : 0);
    }
    // 鹈鹕骑上拱桥
    const y = deckY(pelW);
    const slope = (deckY(pelW + 6) - deckY(pelW - 6)) / 12;
    const p = stdPose(t, speed);
    g.save();
    g.translate(P0.x, y);
    g.rotate(Math.atan(slope));
    g.scale(K0, K0);
    drawPelican(g, p, {
      body: '#f4ecda', wing: '#d8d2c0', neck: '#f4ecda', head: '#f4ecda', beak: '#d8b070', pouch: '#e6a868', tail: '#bdb39a',
      leg: '#c9864a', legFar: '#9b6a3e', foot: '#c9864a', frame: '#5b4a3a', tire: INK, spoke: INK, spokes: 6, hub: INK,
      stroke: INK, lw: 1.8, frameW: 3.4, tireW: 4, spokeW: 1, legW: 4, eye: 'dot', saddle: '#5b4a3a', wingLines: INK,
      line: (gg, pp, closed, w, c) => inkStroke(gg, closed ? pp.concat([pp[0]]) : pp, { w: w * 1.1, color: c, taperIn: 0.05, taperOut: 0.05, seed: pp.length }),
    });
    g.restore();
    wash(g, W * 0.5, H * 0.95, W * 0.6, 60, '#7a8a80', 0.12, 4);
    drawTitle(g, 5, u, 'ink', 90, 60, { seal: '上河虹桥' });
  },
};
