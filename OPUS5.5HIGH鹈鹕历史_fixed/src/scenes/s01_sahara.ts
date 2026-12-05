// 01 撒哈拉岩画（约前4000，塔西里放牧期风格）：赭石颜料画在岩壁上，牧人和牛群停下来围观
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { tile } from '../kit/canvas';
import { rock } from '../kit/textures';
import { seg, smooth, jitter, noise1, TAU } from './_util';
import { fillPoly, strokePoly, ellipsePts, jitterPts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican } from '../rig/pelican';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const RED = '#8e3018';
const OCH = '#b8642a';
const WHITE = '#efe3cc';
const DARK = '#4a1c10';

function cow(g: Ctx, x: number, y: number, s: number, walk: number, look: number, seed: number, piebald: boolean) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const J = (p: V[]) => jitterPts(p, 2.2, seed);
  // 腿
  for (let i = 0; i < 4; i++) {
    const lx = [-46, -30, 34, 50][i];
    const ph = walk * TAU + i * 1.7;
    const sw = Math.sin(ph) * 9;
    strokePoly(g, J([[lx, -40], [lx + sw * 0.5, -18], [lx + sw, 0]]), i % 2 ? DARK : RED, 6);
  }
  const body = J(ellipsePts(0, -58, 68, 28, 0.02, 30));
  fillPoly(g, body, piebald ? WHITE : RED);
  if (piebald) {
    fillPoly(g, J(ellipsePts(-20, -62, 22, 16, 0.3, 16)), RED);
    fillPoly(g, J(ellipsePts(28, -52, 16, 12, -0.2, 14)), RED);
  } else {
    fillPoly(g, J(ellipsePts(10, -50, 26, 10, 0, 14)), WHITE, 0.8);
  }
  // 尾
  strokePoly(g, J([[-64, -66], [-78, -48], [-76, -20]]), RED, 4);
  // 颈+头：look=1 时回头
  const hx = 70 - look * 18;
  const hy = -78 - look * 16;
  fillPoly(g, J([[48, -76], [hx, hy - 8], [hx + 6, hy + 10], [52, -48]]), piebald ? WHITE : RED);
  g.save();
  g.translate(hx, hy);
  g.scale(1 - look * 2, 1);
  fillPoly(g, J([[0, -10], [26, -4], [30, 8], [6, 12]]), RED);
  // 竖琴形长角
  strokePoly(g, [[4, -10], [-6, -34], [8, -52], [20, -46]], DARK, 4.5);
  strokePoly(g, [[10, -10], [16, -36], [34, -48], [44, -40]], DARK, 4.5);
  g.restore();
  g.restore();
}

function herder(g: Ctx, x: number, y: number, s: number, pose: number, seed: number, wow: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const J = (p: V[]) => jitterPts(p, 1.6, seed);
  fillPoly(g, J(ellipsePts(0, -150, 12, 14, 0, 14)), DARK);
  fillPoly(g, J([[-8, -136], [9, -136], [7, -70], [-7, -70]]), RED);
  strokePoly(g, J([[-4, -72], [-14, -36], [-18, 0]]), RED, 7);
  strokePoly(g, J([[4, -72], [12, -36], [18, 0]]), RED, 7);
  // 手臂：wow 时双手举起
  const up = smooth(wow);
  strokePoly(g, J([[-6, -128], [-26, -110 + -40 * up], [-30 + pose * 4, -92 - 70 * up]]), RED, 5);
  strokePoly(g, J([[6, -128], [26, -110 - 40 * up], [32, -92 - 70 * up]]), RED, 5);
  // 牧杖
  if (up < 0.5) strokePoly(g, J([[30, -96], [44, 0]]), DARK, 3.5);
  // 白色点饰腰带
  g.fillStyle = WHITE;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(-4 + i * 3, -100 + i * 6, 2.2, 0, TAU);
    g.fill();
  }
  g.restore();
}

export const sahara: Scene = {
  key: 'sahara',
  render(g, u, t) {
    const speed = 240;
    const cam = speed * u;
    tile(g, rock(), 0, 0, W, H, cam);
    // 岩棚阴影（上方）与暖色日光
    const sh = g.createLinearGradient(0, 0, 0, 260);
    sh.addColorStop(0, 'rgba(40,16,6,0.75)');
    sh.addColorStop(1, 'rgba(40,16,6,0)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, 260);
    g.fillStyle = 'rgba(30,10,4,0.85)';
    g.beginPath();
    g.moveTo(0, 0);
    for (let x = 0; x <= W; x += 30) g.lineTo(x, 40 + noise1((x + cam * 0.9) * 0.008, 4) * 26 + noise1((x + cam * 0.9) * 0.04, 6) * 8);
    g.lineTo(W, 0);
    g.fill();
    const sun = g.createRadialGradient(W * 0.75, H * 0.3, 50, W * 0.6, H * 0.5, W * 0.8);
    sun.addColorStop(0, 'rgba(255,214,150,0.22)');
    sun.addColorStop(1, 'rgba(90,30,10,0.25)');
    g.fillStyle = sun;
    g.fillRect(0, 0, W, H);

    // 远古褪色旧画：长颈鹿、手印、羚羊
    g.save();
    g.globalAlpha = 0.33;
    const gx = 420 - cam * 1;
    fillPoly(g, jitterPts([[gx, 560], [gx + 90, 520], [gx + 120, 360], [gx + 136, 350], [gx + 130, 530], [gx + 150, 600], [gx + 20, 600]], 3, 9), OCH);
    for (let i = 0; i < 5; i++) {
      const hx = 1300 + i * 520 - cam;
      fillPoly(g, jitterPts(ellipsePts(hx, 200 + (i % 2) * 40, 18, 24, 0, 14), 2, i), i % 2 ? WHITE : RED);
      for (let f = 0; f < 5; f++) strokePoly(g, [[hx - 14 + f * 7, 182 + (i % 2) * 40], [hx - 20 + f * 10, 160 + (i % 2) * 40 - (f === 2 ? 8 : 0)]], i % 2 ? WHITE : RED, 6);
    }
    g.restore();

    // 牛群与牧人：第 2 小节停步回头
    const halt = smooth(seg(u, 1.9, 2.3)) * (1 - smooth(seg(u, 4.1, 4.5)));
    const walkT = u - 0.9 * Math.min(Math.max(u - 2.1, 0), 2.1);
    const look = halt;
    const herd: [number, number, number, boolean][] = [
      [1400, 760, 1.0, true], [1620, 790, 1.15, false], [1860, 750, 0.95, true], [2080, 785, 1.1, true], [2330, 770, 1.0, false], [2600, 790, 1.2, true],
    ];
    herd.forEach(([wx, y, s, pb], i) => {
      const x = wx + walkT * 55 - cam;
      if (x < -200 || x > W + 200) return;
      cow(g, x, y - 40, s * 0.9, walkT * 0.9 + i * 0.3, look * (i % 3 === 1 ? 0.6 : 1), 20 + i, pb);
    });
    const hs: [number, number][] = [[1250, 790], [1990, 800], [2480, 795]];
    hs.forEach(([wx, y], i) => {
      const x = wx + walkT * 55 - cam;
      herder(g, x, y - 30, 1.15, i, 40 + i, seg(u, 2.0 + i * 0.12, 2.35 + i * 0.12) * (1 - seg(u, 4.0, 4.4)));
    });

    // 涂绘的地面（赭石点线）
    g.fillStyle = OCH;
    for (let i = 0; i < 80; i++) {
      const x = ((i * 38 - cam) % (38 * 80) + 38 * 80) % (38 * 80) - 200;
      g.globalAlpha = 0.7;
      g.beginPath();
      g.ellipse(x, P0.y + 6 + noise1(i * 0.7, 2) * 3, 12, 4, 0, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    // 鹈鹕：赭红身体、白色高岭土点饰
    const p = stdPose(t, speed);
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    drawPelican(g, p, {
      body: RED, wing: OCH, neck: RED, head: RED, beak: DARK, pouch: WHITE, tail: DARK,
      leg: DARK, legFar: RED, foot: DARK, frame: DARK, tire: DARK, spoke: DARK, spokes: 3, hub: DARK,
      frameW: 6, tireW: 8, spokeW: 3, legW: 7, eye: 'dot', eyeColor: WHITE, jitter: 2.6, seed: Math.floor(t * 6),
    });
    // 白点饰
    g.fillStyle = WHITE;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      const x = p.body.c[0] + Math.cos(a) * p.body.rx * 0.62 + jitter(i) * 4;
      const y = p.body.c[1] + Math.sin(a) * p.body.ry * 0.5;
      g.beginPath();
      g.arc(x, y, 3.4, 0, TAU);
      g.fill();
    }
    g.restore();

    // 岩石颗粒压在颜料上
    tile(g, rock(), 0, 0, W, H, cam, 0.28, 'overlay');
    drawTitle(g, 0, u, 'rock', 76, 92);
  },
};
