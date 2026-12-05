// 10 爪哇皮影戏 Wayang Kulit（约1800）：镂空皮影鹈鹕和自行车，能看到操纵杆，车轮动得一顿一顿
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { seg, smooth, TAU, noise1 } from './_util';
import { fillPoly, strokePoly, ellipsePts, smoothPts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { type Pose, bodyPoly, wingPoly, neckPoly, headPoly, beakPoly, pouchPoly, tailPoly, framePaths, footPoly } from '../rig/pelican';
import { type Scene, stdPose, P0, K0, W, H, quant } from './common';

const SHADOW = 'rgba(28,12,4,0.93)';
const HOLE = 'rgba(255,214,140,0.9)';

function holes(g: Ctx, cx: number, cy: number, rx: number, ry: number, n: number, size: number, seed: number) {
  g.fillStyle = HOLE;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU * 3.0 + seed;
    const r = 0.25 + ((i * 0.618) % 0.65);
    const x = cx + Math.cos(a) * rx * r;
    const y = cy + Math.sin(a) * ry * r;
    g.beginPath();
    if (i % 3 === 0) g.ellipse(x, y, size * 1.6, size * 0.7, a, 0, TAU);
    else g.arc(x, y, size * 0.75, 0, TAU);
    g.fill();
  }
}

function puppetPelican(g: Ctx, p: Pose, armUp: number) {
  const S = (pts: V[]) => fillPoly(g, pts, SHADOW);
  // 车轮：镂空圆盘（花瓣孔）
  for (const c of [p.rear, p.front]) {
    g.fillStyle = SHADOW;
    g.beginPath();
    g.arc(c[0], c[1], p.R + 4, 0, TAU);
    g.fill();
    g.fillStyle = HOLE;
    for (let s = 0; s < 8; s++) {
      const a = p.wheelA + (s / 8) * TAU;
      g.beginPath();
      g.ellipse(c[0] + Math.cos(a) * p.R * 0.55, c[1] + Math.sin(a) * p.R * 0.55, p.R * 0.3, p.R * 0.11, a, 0, TAU);
      g.fill();
    }
    g.beginPath();
    g.arc(c[0], c[1], p.R * 0.12, 0, TAU);
    g.fill();
  }
  g.strokeStyle = SHADOW;
  g.lineCap = 'round';
  for (const fp of framePaths(p)) {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(fp[0][0], fp[0][1]);
    for (const q of fp) g.lineTo(q[0], q[1]);
    g.stroke();
  }
  g.lineWidth = 7;
  for (const leg of [[p.hip, p.kneeF, p.footF], [p.hip, p.kneeN, p.footN]] as V[][]) {
    g.beginPath();
    g.moveTo(leg[0][0], leg[0][1]);
    for (const q of leg) g.lineTo(q[0], q[1]);
    g.stroke();
  }
  S(footPoly(p.footN));
  S(tailPoly(p));
  S(bodyPoly(p));
  S(neckPoly(p, 22, 14));
  S(headPoly(p));
  S(pouchPoly(p));
  S(beakPoly(p));
  // 宝冠（makutha）
  const hx = p.head[0];
  const hy = p.head[1];
  S([[hx - 22, hy - 12], [hx - 18, hy - 46], [hx - 6, hy - 34], [hx + 2, hy - 60], [hx + 10, hy - 32], [hx + 22, hy - 40], [hx + 18, hy - 10]]);
  // 镂空纹样
  holes(g, p.body.c[0], p.body.c[1], p.body.rx * 0.85, p.body.ry * 0.75, 34, 4, 1);
  holes(g, hx, hy, 14, 12, 6, 2.6, 2);
  holes(g, hx, hy - 34, 12, 14, 5, 2.4, 3);
  g.fillStyle = HOLE;
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    g.beginPath();
    g.arc(110 + t * 90, -326 + t * 14, 2.2, 0, TAU);
    g.fill();
  }
  g.beginPath();
  g.arc(p.eye[0], p.eye[1], 4, 0, TAU);
  g.fill();
  // 翅膀单独关节（臂杆操纵）
  g.save();
  g.translate(p.shoulder[0], p.shoulder[1]);
  g.rotate(-armUp * 1.3);
  g.translate(-p.shoulder[0], -p.shoulder[1]);
  const wp = wingPoly(p);
  S(wp);
  holes(g, p.wing[2][0] - 10, p.wing[2][1] + 30, 40, 16, 12, 3, 4);
  // 臂杆（tuding）
  g.strokeStyle = 'rgba(28,12,4,0.85)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(p.grip[0], p.grip[1]);
  g.lineTo(p.grip[0] + 40, p.grip[1] + 420);
  g.stroke();
  g.restore();
  // 主杆（gapit）
  g.strokeStyle = 'rgba(28,12,4,0.9)';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(p.head[0] - 10, p.head[1] - 40);
  g.lineTo(p.body.c[0], p.body.c[1]);
  g.lineTo(p.body.c[0] - 30, 420);
  g.stroke();
}

function gunungan(g: Ctx, x: number, y: number, s: number, sway: number) {
  g.save();
  g.translate(x, y);
  g.rotate(sway);
  g.scale(s, s);
  const pts = smoothPts([[0, -460], [90, -340], [150, -170], [130, -40], [0, 0], [-130, -40], [-150, -170], [-90, -340]], 6, true);
  fillPoly(g, pts, SHADOW);
  // 生命之树
  g.fillStyle = HOLE;
  for (let i = 0; i < 70; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt(i / 70) * 110;
    const px = Math.cos(a) * r * 0.9;
    const py = -220 + Math.sin(a) * r * 1.4;
    g.beginPath();
    g.ellipse(px, py, 5, 2.4, a, 0, TAU);
    g.fill();
  }
  fillPoly(g, [[-40, -40], [40, -40], [30, -110], [-30, -110]], HOLE);
  fillPoly(g, [[-26, -50], [26, -50], [20, -100], [-20, -100]], SHADOW);
  g.strokeStyle = SHADOW;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 400);
  g.stroke();
  g.restore();
}

function ksatria(g: Ctx, x: number, y: number, s: number, bow: number) {
  g.save();
  g.translate(x, y);
  g.scale(-s, s);
  g.rotate(bow * 0.25);
  const S = (pts: V[]) => fillPoly(g, pts, SHADOW);
  S([[-20, 0], [24, 0], [16, -120], [-12, -120]]);
  S([[-14, -120], [14, -120], [10, -190], [-8, -190]]);
  S(ellipsePts(4, -210, 16, 20, 0, 16));
  S([[10, -214], [46, -206], [12, -200]]); // 尖鼻
  S([[-14, -226], [-6, -270], [8, -250], [16, -276], [22, -224]]);
  g.strokeStyle = SHADOW;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(8, -180);
  g.lineTo(60, -120 - bow * 40);
  g.lineTo(80, -40 - bow * 80);
  g.stroke();
  holes(g, 0, -80, 14, 50, 10, 3, 9);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(0, -150);
  g.lineTo(-10, 420);
  g.stroke();
  g.restore();
}

export const wayang: Scene = {
  key: 'wayang',
  render(g, u, t) {
    // 灯光幕布
    const flick = 1 + noise1(t * 9, 3) * 0.04;
    const lg = g.createRadialGradient(W * 0.5, H * 0.15, 30, W * 0.5, H * 0.45, W * 0.75 * flick);
    lg.addColorStop(0, '#fff3d0');
    lg.addColorStop(0.4, '#f6c47a');
    lg.addColorStop(0.8, '#b8662a');
    lg.addColorStop(1, '#4a1e0a');
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H);
    // 布纹
    g.strokeStyle = 'rgba(120,60,20,0.06)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 0; x < W; x += 6) {
      g.moveTo(x, 0);
      g.lineTo(x, H);
    }
    g.stroke();
    // 幕布上下红黑边（plangitan）
    g.fillStyle = '#5a1208';
    g.fillRect(0, 0, W, 34);
    g.fillStyle = '#1a0804';
    g.fillRect(0, 34, W, 10);
    // 时间量化（10 次/秒），镜头平移连续
    const tq = quant(t, 10);
    const uq = quant(u, 10);
    const speed = 200;
    const cam = speed * u;
    // 香蕉树干（gedebog）
    g.fillStyle = '#2a1206';
    g.fillRect(0, P0.y + 60, W, H - P0.y - 60);
    g.fillStyle = '#3a1c0a';
    for (let i = -1; i < 20; i++) {
      const x = i * 120 - (cam % 120);
      g.fillRect(x, P0.y + 64, 3, 120);
    }
    // 地面（皮影支架影）
    g.fillStyle = SHADOW;
    g.fillRect(0, P0.y + 2, W, 10);
    // 开场山形（gunungan）+ 对面骑士在第 2 小节鞠躬
    const gx = 260 - cam * 1.0;
    if (gx > -300) gunungan(g, gx, P0.y + 20, 1, Math.sin(uq * 2) * 0.02);
    const gx2 = 2500 - cam;
    gunungan(g, gx2, P0.y + 20, 1.05, 0);
    const bow = smooth(seg(uq, 2.0, 2.5)) * (1 - smooth(seg(uq, 3.6, 4.1)));
    ksatria(g, 1450 - cam * 0.35, P0.y, 1.3, bow);
    // 鹈鹕皮影：顿挫的车轮（8 格一转）
    const p = stdPose(tq, speed);
    p.wheelA = Math.floor(p.wheelA / (TAU / 16)) * (TAU / 16);
    const armUp = smooth(seg(uq, 2.0, 2.3)) * (1 - smooth(seg(uq, 3.7, 4.0))) * (0.6 + 0.4 * Math.sin(uq * TAU * 2));
    const blur = 1.6 + noise1(t * 7, 5) * 0.8;
    g.save();
    g.shadowColor = 'rgba(28,12,4,0.6)';
    g.shadowBlur = blur * 3;
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    g.rotate(Math.sin(uq * TAU * 1) * 0.015);
    puppetPelican(g, p, armUp);
    g.restore();
    // 灯焰阴影晕边
    const vg = g.createRadialGradient(W / 2, H * 0.4, H * 0.3, W / 2, H * 0.5, H);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(30,8,0,0.55)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);
    drawTitle(g, 9, u, 'wayang', 80, 80);
  },
};
