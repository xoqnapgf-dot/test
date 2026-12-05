// 13 蒙克《呐喊》（1893）：骑过那座桥，呐喊者变成被吓到的路人
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { tile } from '../kit/canvas';
import { canvasWeave } from '../kit/textures';
import { seg, smooth, TAU, noise1 } from './_util';
import { strokePoly, smoothPts, wobble, resample } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican } from '../rig/pelican';
import { type Scene, stdPose, P0, K0, W, H } from './common';

function band(g: Ctx, y0: number, amp: number, ph: number, col: string, lw: number, freq = 0.006) {
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.beginPath();
  for (let x = -20; x <= W + 20; x += 18) {
    const y = y0 + Math.sin(x * freq + ph) * amp + Math.sin(x * freq * 2.3 - ph * 0.7) * amp * 0.4;
    if (x === -20) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
}

function screamer(g: Ctx, x: number, y: number, s: number, scare: number, t: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const sway = Math.sin(t * 3) * 6 * (1 + scare * 2);
  // 扭动的身体
  const body = smoothPts([[-50, 0], [-40 + sway * 0.3, -120], [-26 + sway, -230], [26 + sway, -230], [40 + sway * 0.3, -120], [60, 0]], 6, true);
  g.fillStyle = '#1f2a3a';
  g.beginPath();
  g.moveTo(body[0][0], body[0][1]);
  for (const q of body) g.lineTo(q[0], q[1]);
  g.fill();
  g.strokeStyle = '#3a4a6a';
  g.lineWidth = 5;
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.moveTo(-30 + k * 14, -10);
    g.quadraticCurveTo(-26 + k * 12 + sway, -120, -16 + k * 8 + sway, -220);
    g.stroke();
  }
  // 头：头骨形，受惊时转向镜头
  const hx = sway + 4;
  const hy = -290;
  g.fillStyle = '#d8c28a';
  g.beginPath();
  g.ellipse(hx, hy, 34 + scare * 4, 50 + scare * 8, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#6a5a3a';
  g.lineWidth = 3;
  g.stroke();
  // 眼、口
  g.fillStyle = '#3a2a1a';
  g.beginPath();
  g.ellipse(hx - 12, hy - 10, 6 + scare * 3, 9 + scare * 4, 0, 0, TAU);
  g.ellipse(hx + 12, hy - 10, 6 + scare * 3, 9 + scare * 4, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(hx, hy + 24, 6 + scare * 6, 4 + scare * 14, 0, 0, TAU);
  g.fill();
  // 双手：受惊时捂脸
  g.fillStyle = '#d8c28a';
  for (const sd of [-1, 1]) {
    const hand: V = [hx + sd * (60 - scare * 26), hy + 60 - scare * 50];
    g.strokeStyle = '#1f2a3a';
    g.lineWidth = 16;
    g.beginPath();
    g.moveTo(sd * 24 + sway, -200);
    g.quadraticCurveTo(sd * 60, -160, hand[0], hand[1] + 20);
    g.stroke();
    g.beginPath();
    g.ellipse(hand[0], hand[1], 12, 22, sd * 0.2, 0, TAU);
    g.fill();
  }
  g.restore();
}

export const scream: Scene = {
  key: 'scream',
  render(g, u, t) {
    const speed = 240;
    const cam = speed * u;
    const scare = smooth(seg(u, 2.0, 2.2)) * (1 - smooth(seg(u, 4.2, 4.8)));
    const ph = u * 0.9 + scare * Math.sin(u * 14) * 0.3;
    // 血色天空波带
    g.fillStyle = '#d8642a';
    g.fillRect(0, 0, W, 520);
    const sk = ['#c8401e', '#e8782a', '#f2a03a', '#e8c25a', '#d85a2a', '#a8381e', '#f0b04a'];
    for (let i = 0; i < 26; i++) band(g, 10 + i * 18, 14 + scare * 26, ph + i * 0.35, sk[i % sk.length], 14, 0.004 + (i % 3) * 0.001);
    // 峡湾：蓝黑漩涡
    g.fillStyle = '#1f3050';
    g.beginPath();
    g.moveTo(0, 480);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, 470 + Math.sin((x + cam * 0.3) * 0.005) * 30);
    g.lineTo(W, 760);
    g.lineTo(0, 760);
    g.fill();
    const fj = ['#2a4a7a', '#14243a', '#3a5a8a', '#1a3050'];
    for (let i = 0; i < 12; i++) band(g, 500 + i * 22, 18 + scare * 10, ph * 0.6 + i * 0.5 + cam * 0.002, fj[i % 4], 10, 0.005);
    // 远岸（绿赭）
    g.fillStyle = '#4a6a3a';
    g.beginPath();
    g.moveTo(0, 520);
    for (let x = 0; x <= 600; x += 20) g.lineTo(x, 500 + Math.sin(x * 0.01 + cam * 0.001) * 20);
    g.lineTo(600, 700);
    g.lineTo(0, 700);
    g.fill();
    // 桥面
    g.fillStyle = '#b06a3a';
    g.fillRect(0, P0.y - 70, W, H - P0.y + 70);
    for (let i = 0; i < 16; i++) band(g, P0.y - 50 + i * 16, 4, cam * 0.004 + i, i % 2 ? '#c8804a' : '#8a4a2a', 9, 0.01);
    // 栏杆：透视斜线（左低右高）
    g.strokeStyle = '#5a2a14';
    g.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      g.lineWidth = 14 - k * 3;
      g.beginPath();
      g.moveTo(-20, 760 - k * 36);
      g.lineTo(W + 20, 600 - k * 30);
      g.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const x = ((i * 160 - cam) % 2240 + 2240) % 2240 - 100;
      const yTop = 760 - (x / W) * 160 - 72;
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(x, yTop);
      g.lineTo(x, yTop + 90);
      g.stroke();
    }
    // 远处两位礼帽路人
    for (let k = 0; k < 2; k++) {
      const x = 380 + k * 70 - cam * 0.2;
      g.fillStyle = '#1a1a24';
      g.fillRect(x, 560, 22, 70);
      g.beginPath();
      g.arc(x + 11, 552, 11, 0, TAU);
      g.fill();
      g.fillRect(x - 4, 534, 30, 6);
      g.fillRect(x + 2, 518, 18, 16);
    }
    // 呐喊者（路人）：鹈鹕经过时被吓到
    const sx = 1250 - cam * 0.35;
    screamer(g, sx, H + 40, 1.45, scare, t);
    // 惊吓线
    if (scare > 0.1) {
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * 0.35;
        const pts = resample([[sx + Math.cos(a) * 130, H - 420 + Math.sin(a) * 130], [sx + Math.cos(a) * 220, H - 420 + Math.sin(a) * 220]], 6);
        strokePoly(g, wobble(pts, 6, 0.1, k + Math.floor(t * 12)), '#f2e0a0', 4, false, scare);
      }
    }
    // 鹈鹕：摇晃的轮廓
    const p = stdPose(t, speed);
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    drawPelican(g, p, {
      body: '#f2e6c0', wing: '#c8b890', neck: '#f2e6c0', head: '#f2e6c0', beak: '#e8a040', pouch: '#e87a3a', tail: '#8a7a5a',
      leg: '#d0702a', legFar: '#904a1a', foot: '#d0702a', frame: '#2a3a5a', tire: '#1a1a2a', spoke: '#1a1a2a', spokes: 6, hub: '#1a1a2a',
      stroke: '#1f2a4a', lw: 4, frameW: 6, tireW: 7, spokeW: 2, legW: 6, eye: 'dot',
      line: (gg, pts, closed, w, c) => strokePoly(gg, wobble(resample(closed ? pts.concat([pts[0]]) : pts, 6), 2.2, 0.05, Math.floor(t * 8)), c, w),
    });
    g.restore();
    tile(g, canvasWeave(), 0, 0, W, H, 0, 0.12, 'overlay');
    drawTitle(g, 12, u, 'munch', 1100, 80);
    void noise1;
  },
};
