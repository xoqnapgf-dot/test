// 03 汉画像石拓片（约100）：黑底白线，车马出行队列里混进一辆鹈鹕自行车；榜题“此鹈鹕也”
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { tile } from '../kit/canvas';
import { rubbing, xuan } from '../kit/textures';
import { seg, smooth, TAU, noise1 } from './_util';
import { fillPoly, strokePoly, ellipsePts, wobble, resample, smoothPts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican } from '../rig/pelican';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const WL = '#ece6d8';
const BK = '#070707';

function cut(g: Ctx, pts: V[], lw = 2.6, closed = false, seed = 0) {
  const q = wobble(resample(closed ? pts.concat([pts[0]]) : pts, 5), 1.1, 0.08, seed);
  g.save();
  g.strokeStyle = WL;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  // 石面断续：偶尔断笔
  let pen = false;
  for (let i = 0; i < q.length; i++) {
    const on = noise1(i * 0.21 + seed * 3.3, seed) > -0.72;
    if (on) {
      if (!pen) g.moveTo(q[i][0], q[i][1]);
      else g.lineTo(q[i][0], q[i][1]);
    }
    pen = on;
  }
  g.stroke();
  g.restore();
}
const shape = (g: Ctx, pts: V[], seed: number, lw = 2.6) => {
  fillPoly(g, pts, BK);
  cut(g, pts, lw, true, seed);
};

function horse(g: Ctx, x: number, y: number, s: number, ph: number, look: number, seed: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  // 腿（小跑）
  const legs: [number, number][] = [[46, 0], [34, 2.6], [-46, 1.3], [-58, 3.9]];
  for (const [lx, o] of legs) {
    const a = Math.sin(ph * TAU + o) * 0.45;
    const k: V = [lx + Math.sin(a) * 26, -36];
    const f: V = [k[0] + Math.sin(a * 1.6 + 0.3) * 30, 0];
    shape(g, [[lx - 6, -72], [lx + 6, -72], [k[0] + 4, k[1]], [f[0] + 4, f[1]], [f[0] - 4, f[1]], [k[0] - 4, k[1]]], seed + lx);
  }
  // 躯干：挺胸、细腰、圆臀
  const body = smoothPts([[70, -96], [40, -116], [-40, -112], [-78, -100], [-80, -74], [-50, -62], [40, -64], [74, -76]], 4, true);
  shape(g, body, seed);
  // 翘尾
  cut(g, [[-78, -100], [-104, -126], [-116, -118], [-100, -96]], 3, false, seed + 2);
  // 颈与头（回头）
  const hx = 104 - look * 70;
  const hy = -170 - look * 6;
  shape(g, [[52, -104], [70, -150], [hx, hy], [hx + (look > 0.5 ? -30 : 30), hy + 22], [hx + (look > 0.5 ? -24 : 22), hy + 34], [86, -110], [74, -84]], seed + 3);
  // 鬃毛刻线
  for (let i = 0; i < 4; i++) cut(g, [[60 + i * 8 - look * 10, -140 + i * 8], [52 + i * 8 - look * 10, -148 + i * 8]], 2, false, seed + i);
  cut(g, [[-30, -100], [30, -100]], 1.6, false, seed + 9);
  g.restore();
}

function rider(g: Ctx, x: number, y: number, s: number, seed: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  shape(g, [[-12, -40], [16, -40], [20, 0], [-16, 0]], seed);
  shape(g, ellipsePts(4, -52, 11, 12, 0, 14), seed + 1);
  shape(g, [[-6, -64], [14, -64], [18, -76], [-2, -78]], seed + 2); // 冠
  cut(g, [[12, -30], [44, -38]], 2.4, false, seed + 3);
  g.restore();
}

function chariot(g: Ctx, x: number, y: number, s: number, wheelA: number, seed: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  // 伞盖
  cut(g, [[-10, -60], [-10, -230]], 3, false, seed);
  shape(g, [[-90, -214], [-10, -250], [70, -214], [50, -206], [-10, -224], [-70, -206]], seed + 1);
  for (let i = 0; i < 5; i++) cut(g, [[-80 + i * 36, -208], [-80 + i * 36, -192]], 2, false, seed + i);
  // 车厢与乘者
  shape(g, [[-60, -64], [40, -64], [40, -110], [-60, -110]], seed + 2);
  cut(g, [[-50, -76], [30, -76]], 1.6, false, seed + 3);
  rider(g, -20, -110, 0.9, seed + 4);
  rider(g, 16, -110, 0.85, seed + 5);
  // 车辕
  cut(g, [[40, -70], [150, -100], [170, -96]], 3, false, seed + 6);
  // 车轮
  const R = 62;
  fillPoly(g, ellipsePts(-10, -R + 6, R, R, 0, 30), BK);
  cut(g, ellipsePts(-10, -R + 6, R, R, 0, 40), 3.2, false, seed + 7);
  for (let i = 0; i < 8; i++) {
    const a = wheelA + (i / 8) * Math.PI;
    cut(g, [[-10 + Math.cos(a) * R, -R + 6 + Math.sin(a) * R], [-10 - Math.cos(a) * R, -R + 6 - Math.sin(a) * R]], 1.8, false, seed + 8 + i);
  }
  g.restore();
}

function cloudScroll(g: Ctx, x: number, y: number, s: number, seed: number) {
  const pts: V[] = [];
  for (let i = 0; i < 40; i++) {
    const a = i * 0.32;
    const r = 6 + i * 1.1;
    pts.push([x + Math.cos(a) * r * s + i * 3 * s, y + Math.sin(a) * r * s * 0.7]);
  }
  cut(g, pts, 2.2, false, seed);
}

export const han: Scene = {
  key: 'han',
  render(g, u, t) {
    const speed = 300;
    const cam = speed * u;
    tile(g, rubbing(), 0, 0, W, H, cam);
    // 纸边与纹饰带
    tile(g, xuan(), 0, 0, W, 36, cam);
    tile(g, xuan(), 0, H - 36, W, 36, cam);
    g.fillStyle = BK;
    g.fillRect(0, 36, W, 76);
    g.fillRect(0, H - 112, W, 76);
    // 菱形纹（上）
    const s1 = ((cam % 60) + 60) % 60;
    g.save();
    g.strokeStyle = WL;
    g.lineWidth = 2;
    g.beginPath();
    for (let x = -s1 - 60; x < W + 60; x += 60) {
      g.moveTo(x, 74);
      g.lineTo(x + 30, 46);
      g.lineTo(x + 60, 74);
      g.lineTo(x + 30, 102);
      g.closePath();
    }
    g.stroke();
    g.restore();
    cut(g, [[0, 40], [W, 40]], 2);
    cut(g, [[0, 108], [W, 108]], 2);
    cut(g, [[0, H - 108], [W, H - 108]], 2);
    cut(g, [[0, H - 40], [W, H - 40]], 2);
    // 云气纹（下）
    for (let i = -1; i < 12; i++) cloudScroll(g, i * 170 - (cam % 170), H - 74, 0.9, i + Math.floor(cam / 170));
    // 天空：飞鸟与云气（视差 0.5）
    for (let i = -1; i < 8; i++) {
      const x = i * 300 - ((cam * 0.5) % 300);
      cloudScroll(g, x, 200 + (i % 3) * 50, 1.3, 30 + i);
      if (i % 2) cut(g, [[x + 120, 330], [x + 140, 318], [x + 160, 328], [x + 180, 316]], 2.4, false, i);
    }
    // 地平线
    cut(g, [[0, P0.y + 4], [W, P0.y + 4]], 3, false, 4);
    for (let i = -1; i < 20; i++) {
      const x = i * 110 - (cam % 110);
      cut(g, [[x, P0.y + 22], [x + 16, P0.y + 12], [x + 30, P0.y + 22]], 2, false, i);
    }
    // 车马出行（比鹈鹕略慢，被慢慢超过）
    const rel = -40 * u;
    const ph = t * 1.6;
    const look = smooth(seg(u, 2.05, 2.4)) * (1 - smooth(seg(u, 3.9, 4.3)));
    chariot(g, P0.x - 520 + rel, P0.y, 1.05, (speed * t) / 60, 50);
    horse(g, P0.x - 300 + rel, P0.y, 1.0, ph, 0, 60);
    horse(g, P0.x + 520 + rel, P0.y, 1.0, ph + 0.3, look, 70);
    rider(g, P0.x + 520 + rel, P0.y - 108, 1.05, 71);
    horse(g, P0.x + 860 + rel, P0.y, 1.0, ph + 0.55, 0, 80);
    rider(g, P0.x + 860 + rel, P0.y - 108, 1.05, 81);
    chariot(g, P0.x + 1250 + rel, P0.y, 1.05, (speed * t) / 60, 90);
    horse(g, P0.x + 1470 + rel, P0.y, 1.0, ph + 0.2, 0, 95);

    // 鹈鹕 + 伞盖
    const p = stdPose(t, speed);
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    cut(g, [[-50, -170], [-56, -470]], 3, false, 7);
    shape(g, [[-160, -450], [-56, -496], [48, -450], [22, -442], [-56, -466], [-134, -442]], 8);
    drawPelican(g, p, {
      body: BK, wing: BK, neck: BK, head: BK, beak: BK, pouch: BK, tail: BK, leg: WL, legFar: '#9a958a', foot: BK,
      frame: WL, tire: WL, spoke: WL, spokes: 4, stroke: WL, lw: 2.8, frameW: 3.2, tireW: 3.6, spokeW: 1.6, legW: 3, eye: 'dot', eyeColor: WL,
      wingLines: WL, line: (gg, pts, closed, w, color) => {
        void color;
        cut(gg, pts, w, closed, pts.length);
      },
    });
    g.restore();

    // 榜题：此鹈鹕也
    const bt = smooth(seg(u, 2.0, 2.35)) * (1 - smooth(seg(u, 4.5, 4.9)));
    if (bt > 0) {
      g.save();
      g.globalAlpha = bt;
      const bx = P0.x + 250;
      const by = 280;
      g.fillStyle = BK;
      g.fillRect(bx, by, 60, 230);
      cut(g, [[bx, by], [bx + 60, by], [bx + 60, by + 230], [bx, by + 230]], 2.6, true, 3);
      g.fillStyle = WL;
      g.font = font(44, F.serif, 900);
      g.textAlign = 'center';
      '此鹈鹕也'.split('').forEach((c, i) => g.fillText(c, bx + 30, by + 50 + i * 52));
      cut(g, [[bx + 30, by + 230], [P0.x + 140, P0.y - 300]], 1.6, false, 5);
      g.restore();
    }
    // 拓墨不匀
    tile(g, rubbing(), 0, 0, W, H, cam * 1.0 + 300, 0.22);
    drawTitle(g, 2, u, 'rubbing', 70, 150);
  },
};
