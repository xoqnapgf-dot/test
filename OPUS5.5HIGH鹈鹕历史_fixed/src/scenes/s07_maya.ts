// 07 玛雅抄本（约1200）：折页书的一页，猴子书吏用玛雅点横数字记录踏板圈数
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { tile } from '../kit/canvas';
import { bark } from '../kit/textures';
import { seg, smooth, TAU, easeOutBack } from './_util';
import { fillPoly, strokePoly, ellipsePts, smoothPts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican } from '../rig/pelican';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const BK = '#1b1610';
const RED = '#a8321f';
const BLUE = '#3f93a8';
const YEL = '#d9a441';
const GRN = '#4f8a4a';
const CREAM = '#efe2c4';

export function mayaNumber(g: Ctx, n: number, x: number, y: number, s: number, pop = 0) {
  // 0 = 贝壳；点 = 1；横 = 5（自下而上：横在下，点在上）
  g.save();
  g.translate(x, y);
  g.scale(s * (1 + pop * 0.25), s * (1 + pop * 0.25));
  g.lineWidth = 3;
  g.strokeStyle = BK;
  if (n === 0) {
    fillPoly(g, ellipsePts(0, -18, 30, 16, 0, 20), CREAM);
    strokePoly(g, ellipsePts(0, -18, 30, 16, 0, 20), BK, 3, true);
    for (let i = -2; i <= 2; i++) strokePoly(g, [[i * 9, -30], [i * 7, -6]], BK, 2);
  } else {
    const bars = Math.floor(n / 5);
    const ds = n % 5;
    for (let b = 0; b < bars; b++) {
      g.fillStyle = RED;
      g.beginPath();
      g.roundRect(-40, -18 - b * 22, 80, 16, 6);
      g.fill();
      g.stroke();
    }
    for (let d = 0; d < ds; d++) {
      g.fillStyle = BLUE;
      g.beginPath();
      g.arc((d - (ds - 1) / 2) * 20, -bars * 22 - 14, 8, 0, TAU);
      g.fill();
      g.stroke();
    }
  }
  g.restore();
}

function glyphBlock(g: Ctx, x: number, y: number, s: number, k: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const fill = [YEL, BLUE, CREAM, RED, GRN][k % 5];
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(-34, -30, 68, 60, 16);
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = BK;
  g.stroke();
  // 抽象面孔/符号
  g.lineWidth = 2.4;
  g.beginPath();
  if (k % 3 === 0) {
    g.arc(-8, -4, 8, 0, TAU);
    g.moveTo(14, -10);
    g.arc(10, -10, 4, 0, TAU);
    g.moveTo(-24, 14);
    g.quadraticCurveTo(0, 26, 24, 12);
  } else if (k % 3 === 1) {
    g.moveTo(-20, -16);
    g.lineTo(20, -16);
    g.moveTo(-14, 0);
    g.arc(-14, 0, 5, 0, TAU);
    g.moveTo(6, 0);
    g.arc(6, 0, 5, 0, TAU);
    g.moveTo(-20, 16);
    g.lineTo(20, 16);
  } else {
    g.ellipse(0, 0, 18, 14, 0, 0, TAU);
    g.moveTo(-6, -2);
    g.arc(-6, -2, 3, 0, TAU);
    g.moveTo(-22, 20);
    g.lineTo(-6, 10);
  }
  g.stroke();
  g.restore();
}

function monkeyScribe(g: Ctx, x: number, y: number, s: number, write: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const L = (p: V[], c: string) => {
    fillPoly(g, p, c);
    strokePoly(g, p, BK, 3, true);
  };
  // 卷尾
  const tail: V[] = [];
  for (let i = 0; i < 30; i++) {
    const a = i * 0.32;
    tail.push([-60 - i * 3 + Math.cos(a) * (30 - i), -30 + Math.sin(a) * (30 - i)]);
  }
  strokePoly(g, tail, BK, 6);
  L(smoothPts([[-50, 0], [-60, -70], [-20, -120], [20, -100], [30, -40], [20, 0]], 4, true), '#9a5a34'); // 坐姿身体
  L(smoothPts([[-10, -0], [60, -6], [70, 10], [-20, 12]], 3, true), '#7a4024'); // 腿
  L([[-30, -120], [20, -110], [10, -98], [-34, -104]], RED); // 腰布/项圈
  L(ellipsePts(10, -150, 34, 30, 0, 24), '#9a5a34');
  L(ellipsePts(24, -146, 18, 16, 0, 18), '#e9c99a'); // 猴脸
  fillPoly(g, ellipsePts(28, -152, 5, 5, 0, 10), BK);
  // 头饰：书吏的笔插在头上
  strokePoly(g, [[-6, -176], [-30, -220]], BK, 4);
  fillPoly(g, ellipsePts(-32, -224, 6, 10, 0.5, 10), GRN);
  // 执笔的手
  const a = Math.sin(write * TAU * 2) * 0.25;
  const hand: V = [60 + Math.cos(a) * 20, -80 + Math.sin(a) * 14];
  strokePoly(g, [[10, -96], [40, -86], hand], '#7a4024', 9);
  strokePoly(g, [hand, [hand[0] + 26, hand[1] + 30]], BK, 3);
  g.restore();
}

export const maya: Scene = {
  key: 'maya',
  render(g, u, t) {
    const speed = 210;
    const cam = speed * u;
    tile(g, bark(), 0, 0, W, H, cam);
    // 折页折痕
    for (let i = -1; i < 5; i++) {
      const x = i * 560 - (cam % 560);
      const sh = g.createLinearGradient(x - 26, 0, x + 26, 0);
      sh.addColorStop(0, 'rgba(80,50,20,0)');
      sh.addColorStop(0.5, 'rgba(80,50,20,0.35)');
      sh.addColorStop(1, 'rgba(255,240,210,0)');
      g.fillStyle = sh;
      g.fillRect(x - 26, 0, 52, H);
      g.fillStyle = RED;
      g.fillRect(x + 40, 60, 4, H - 120);
    }
    // 红色栏线
    g.fillStyle = RED;
    g.fillRect(0, 60, W, 6);
    g.fillRect(0, 300, W, 5);
    g.fillRect(0, P0.y + 30, W, 6);
    g.fillRect(0, H - 66, W, 6);
    // 上栏：字符块
    for (let i = -1; i < 26; i++) {
      const x = i * 90 - (cam % 90) + 40;
      const k = i + Math.floor(cam / 90);
      glyphBlock(g, x, 140 + ((k & 1) ? 0 : 0), 1, ((k % 7) + 7) % 7);
      glyphBlock(g, x, 226, 1, ((k * 3 + 1) % 7 + 7) % 7);
    }
    // 车辙“足迹”（抄本中表示行进的符号）
    g.fillStyle = BK;
    for (let i = 0; i < 40; i++) {
      const wx = Math.floor((cam - 600) / 46) * 46 + i * 46;
      const x = wx - cam + P0.x - 900;
      if (x > P0.x - 160) continue;
      g.beginPath();
      g.ellipse(x, P0.y + 12, 12, 5, 0, 0, TAU);
      g.fill();
    }
    // 猴子书吏 + 点横计数
    const sx = 1380 - Math.max(0, cam - speed * 1.2) * 0.25;
    monkeyScribe(g, sx, P0.y + 20, 1.25, u);
    const revs = Math.max(0, Math.floor(u + 1e-6));
    const pop = Math.exp(-((u % 1) * 8));
    g.save();
    g.fillStyle = CREAM;
    g.strokeStyle = RED;
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(sx + 80, 360, 220, 240, 18);
    g.fill();
    g.stroke();
    mayaNumber(g, revs, sx + 190, 540, 1.4, pop);
    g.fillStyle = BK;
    g.font = font(30, F.serif, 900);
    g.textAlign = 'center';
    g.fillText('踏板圈数', sx + 190, 410);
    g.font = font(22, F.cinzel, 700);
    g.fillText(`PEDAL · ${revs}`, sx + 190, 586);
    g.restore();
    // 第 2 小节：书吏把总数也写出来——自创世起的圈数（长纪年 13.0.0.0.0 致敬）
    const gag = smooth(seg(u, 2.0, 2.35)) * (1 - smooth(seg(u, 4.3, 4.7)));
    if (gag > 0) {
      g.save();
      g.globalAlpha = gag;
      const gx = sx - 420;
      g.fillStyle = CREAM;
      g.strokeStyle = BK;
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(gx, 330, 300, 300, 18);
      g.fill();
      g.stroke();
      const nums = [13, 0, 0, 0, 0];
      nums.forEach((n, i) => mayaNumber(g, n, gx + 90, 390 + i * 50, 0.5, 0));
      g.fillStyle = BK;
      g.font = font(24, F.serif, 900);
      g.fillText('长纪年', gx + 160, 380);
      g.font = font(20, F.serif, 700);
      g.fillText('13.0.0.0.0', gx + 160, 420);
      g.fillText('自创世以来', gx + 160, 470);
      g.fillText('累计踏板', gx + 160, 500);
      g.fillText('（待核）', gx + 160, 530);
      g.restore();
    }
    // 鹈鹕：粗黑轮廓 + 玛雅蓝 + 绿咬鹃羽冠
    const p = stdPose(t, speed);
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    const hx = p.head[0];
    const hy = p.head[1];
    for (let i = 0; i < 4; i++) {
      const a = -2.2 + i * 0.22;
      const pl: V[] = [[hx - 6, hy - 14], [hx - 6 + Math.cos(a) * 60, hy - 14 + Math.sin(a) * 60 + Math.sin(t * 6 + i) * 4], [hx - 6 + Math.cos(a) * 110, hy - 14 + Math.sin(a) * 100]];
      strokePoly(g, pl, BK, 12);
      strokePoly(g, pl, i % 2 ? GRN : '#6fb06a', 8);
    }
    drawPelican(g, p, {
      body: CREAM, wing: BLUE, neck: CREAM, head: CREAM, beak: YEL, pouch: RED, tail: GRN, leg: RED, legFar: '#7a2414', foot: RED,
      frame: RED, frameFar: '#7a2414', tire: BK, rim: YEL, spoke: BK, spokes: 4, hub: YEL, saddle: BLUE,
      stroke: BK, lw: 4, frameW: 8, tireW: 9, spokeW: 3, legW: 7, eye: 'ring', wingLines: BK,
    });
    // 耳饰
    fillPoly(g, ellipsePts(hx - 6, hy + 10, 7, 7, 0, 10), GRN);
    strokePoly(g, ellipsePts(hx - 6, hy + 10, 7, 7, 0, 10), BK, 2.4, true);
    g.restore();
    tile(g, bark(), 0, 0, W, H, cam, 0.18, 'multiply');
    drawTitle(g, 6, u, 'maya', 70, 330);
    void easeOutBack;
  },
};
