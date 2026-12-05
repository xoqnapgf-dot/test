// 09 八大山人写意（约1690）：寥寥几笔，大片留白，鹈鹕翻着标志性的白眼
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { seg, smooth, TAU, freezeLag } from './_util';
import { inkStroke, wash, fillPoly, ellipsePts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { type Pose, bodyPoly, neckPoly, beakPoly, pouchPoly, drawEye } from '../rig/pelican';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H } from './common';
import { paper } from './ink';

const INK = '#100d0a';
const PAPER = '#efe7d6';

function badaPelican(g: Ctx, p: Pose) {
  // 车：两圈枯笔 + 三笔车架
  for (const c of [p.rear, p.front]) {
    inkStroke(g, ellipsePts(c[0], c[1], p.R, p.R, 0, 44, p.wheelA * 0.15 + 0.4, p.wheelA * 0.15 + 0.4 + TAU * 0.93), { w: 7, color: INK, dry: 0.75, seed: 3 + c[0], taperIn: 0.02, taperOut: 0.3 });
  }
  inkStroke(g, [p.rear, p.bb, p.headBot, p.front], { w: 5, color: INK, dry: 0.5, seed: 11, alpha: 0.85 });
  inkStroke(g, [p.seatTop, p.bb], { w: 4, color: INK, seed: 12, alpha: 0.8 });
  inkStroke(g, [p.headTop, p.stem, p.grip], { w: 4, color: INK, seed: 13, alpha: 0.8 });
  // 腿：两笔细线
  inkStroke(g, [p.hip, p.kneeF, p.footF], { w: 3, color: '#4a4038', seed: 14 });
  // 身：一团浓墨，泼写
  const b = p.body;
  fillPoly(g, bodyPoly(p), PAPER);
  wash(g, b.c[0] - 6, b.c[1] + 4, b.rx * 0.95, b.ry * 0.85, INK, 0.95, 21, 4);
  wash(g, b.c[0] + 10, b.c[1] - 12, b.rx * 0.5, b.ry * 0.4, '#3a3530', 0.6, 22, 3);
  // 翅：一笔大枯笔横扫
  inkStroke(g, [[p.wing[0][0], p.wing[0][1]], [p.wing[2][0] - 10, p.wing[2][1] - 6], [p.wing[3][0], p.wing[3][1]], p.wing[4]], { w: 26, color: '#2a2622', dry: 0.85, seed: 23, taperIn: 0.05, taperOut: 0.5 });
  // 尾：两笔
  inkStroke(g, [p.tail[0], p.tail[1]], { w: 9, color: INK, seed: 24, dry: 0.3 });
  inkStroke(g, [p.tail[3], p.tail[2]], { w: 7, color: INK, seed: 25, dry: 0.3 });
  inkStroke(g, [p.hip, p.kneeN, p.footN], { w: 3.2, color: INK, seed: 26 });
  // 颈：一笔 S 形淡墨
  const nk = neckPoly(p, 26, 16);
  fillPoly(g, nk, PAPER);
  inkStroke(g, nk.slice(0, nk.length / 2), { w: 6, color: INK, seed: 27, taperOut: 0.1 });
  inkStroke(g, nk.slice(nk.length / 2), { w: 2.5, color: '#5a524a', seed: 28 });
  // 头：一点
  wash(g, p.head[0] - 3, p.head[1] + 1, 22, 19, INK, 0.9, 29, 3);
  // 喙与喉囊：两笔一染
  fillPoly(g, pouchPoly(p), '#c8bca8', 0.55);
  const bk = beakPoly(p);
  inkStroke(g, bk.slice(0, Math.floor(bk.length * 0.5)), { w: 5, color: INK, seed: 30, taperIn: 0.02 });
  const pc = pouchPoly(p);
  inkStroke(g, pc.slice(0, Math.floor(pc.length * 0.75)), { w: 3, color: INK, seed: 31 });
  // 白眼：在墨团上留出眼白
  g.fillStyle = PAPER;
  g.beginPath();
  g.ellipse(p.eye[0], p.eye[1], 9, 8, 0, 0, TAU);
  g.fill();
  drawEye(g, p, 'white', INK);
}

function badaFish(g: Ctx, x: number, y: number, s: number, roll: number, sw: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.rotate(Math.sin(sw) * 0.05);
  const body: V[] = [[-70, 0], [-30, -24], [30, -18], [70, 0], [30, 14], [-30, 20]];
  inkStroke(g, [body[0], body[1], body[2], body[3]], { w: 6, color: INK, seed: 41 });
  inkStroke(g, [body[3], body[4], body[5], body[0]], { w: 4, color: INK, seed: 42, alpha: 0.8 });
  wash(g, -10, -4, 50, 12, '#3a3530', 0.4, 43, 3);
  inkStroke(g, [[-70, 0], [-100, -22 + Math.sin(sw * 2) * 6], [-96, 0], [-104, 22 + Math.sin(sw * 2) * 6], [-70, 0]], { w: 5, color: INK, seed: 44, dry: 0.4 });
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.ellipse(44, -6, 8, 7, 0, 0, TAU);
  g.stroke();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(46, -6 - roll * 4.5, 3, 0, TAU);
  g.fill();
  g.restore();
}

export const bada: Scene = {
  key: 'bada',
  render(g, u, t) {
    // 第 2 小节：停车（滞后 1 s），白眼向人
    const lag = freezeLag(u, 2.0, 0.25, 0.75);
    const tau = t - lag;
    const lu = u - lag;
    const speed = 110;
    const cam = speed * lu;
    paper(g, cam, 'xuan');
    // 一块孤石（右）+ 一笔地面
    const rx = 1500 - cam * 0.9;
    wash(g, rx, P0.y - 60, 120, 90, INK, 0.75, 51, 4);
    inkStroke(g, [[rx - 120, P0.y - 40], [rx - 60, P0.y - 140], [rx + 40, P0.y - 150], [rx + 110, P0.y - 50]], { w: 10, color: INK, dry: 0.7, seed: 52 });
    inkStroke(g, [[rx - 200, P0.y + 6], [rx + 200, P0.y + 10]], { w: 6, color: INK, dry: 0.8, seed: 53, alpha: 0.6 });
    inkStroke(g, [[-100 - cam * 0.2, P0.y + 8], [500 - cam * 0.2, P0.y + 4]], { w: 5, color: INK, dry: 0.85, seed: 54, alpha: 0.5 });
    // 悬空之鱼（八大名作意象）
    const roll = smooth(seg(u, 2.15, 2.4)) * (1 - smooth(seg(u, 4.0, 4.3)));
    badaFish(g, 1240 - cam * 0.5, 300 + Math.sin(u * 1.4) * 8, 1.15, roll, u * 2);
    // 鹈鹕
    const p = stdPose(tau, speed, { eyeRoll: roll, look: roll });
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    badaPelican(g, p);
    g.restore();
    // 落款“八大山人”（连笔，形似“哭之”“笑之”）+ 印
    const sig = smooth(seg(u, 2.4, 2.9));
    if (sig > 0) {
      g.save();
      g.globalAlpha = sig;
      g.fillStyle = INK;
      g.font = font(54, F.brush, 400);
      const sx = 1640 - Math.max(0, cam - speed * 2) * 0.5;
      '八大山人'.split('').forEach((c, i) => g.fillText(c, sx, 200 + i * 62));
      g.fillStyle = '#b3261e';
      g.fillRect(sx + 4, 470, 46, 46);
      g.fillStyle = PAPER;
      g.font = font(19, F.serif, 900);
      g.fillText('山人', sx + 6, 500);
      g.restore();
    }
    drawTitle(g, 8, u, 'ink', 90, 70, { seal: '白眼向人' });
    void H;
    void W;
  },
};
