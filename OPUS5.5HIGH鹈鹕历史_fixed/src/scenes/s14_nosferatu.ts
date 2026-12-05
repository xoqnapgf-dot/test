// 14 《诺斯费拉图》（1922）：楼梯墙上，鹈鹕骑车的影子缓缓爬上去；结尾影子“通电”
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { grainFrames } from '../kit/textures';
import { seg, smooth, TAU, noise1, rng, freezeLag, lerp, easeInOut } from './_util';
import { drawTitle } from '../kit/titlecard';
import { drawPelican, outlinePaths, type Pose } from '../rig/pelican';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const SH = 'rgba(8,8,8,0.92)';
// 楼梯：每级 踏面 66、踢面 30（坡度≈0.45）
const TREAD = 60;
const RISE = 30;
const S0 = 120; // 楼梯起点（世界 x）
const NSTEP = 12;

function climbY(x: number) {
  // 世界坐标：x 处楼梯上沿高度（台阶形）
  const steps = Math.floor(Math.max(0, x - S0) / TREAD) + (x >= S0 ? 1 : 0);
  return -Math.min(steps, NSTEP) * RISE;
}
const rideY = (x: number) => -RISE * Math.min(NSTEP, Math.max(0, (x - S0) / TREAD));

export function shadowTransform(u: number) {
  // 影子变形（拉长 + 前倾）在结尾回到标准形
  const k = 1 - easeInOut(seg(u, 4.9, 5.7));
  const k0 = smooth(seg(u, -0.5, 0.6));
  const m = k * k0;
  return { sy: 1 + 0.45 * m, skew: -0.42 * m };
}

export function glowPelican(g: Ctx, p: Pose, alpha: number, flicker = 1) {
  const paths = outlinePaths(p, { spokes: 3 });
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [w, a, c] of [[12, 0.08, '#3cff7a'], [5, 0.22, '#5cff90'], [1.8, 0.95, '#c8ffd8']] as [number, number, string][]) {
    g.strokeStyle = c;
    g.globalAlpha = a * alpha * flicker;
    g.lineWidth = w;
    g.beginPath();
    for (const pp of paths) {
      g.moveTo(pp[0][0], pp[0][1]);
      for (const q of pp) g.lineTo(q[0], q[1]);
    }
    g.stroke();
  }
  g.restore();
}

export const nosferatu: Scene = {
  key: 'nosferatu',
  render(g, u, t) {
    const lag = freezeLag(u, 2.0, 0.3, 0.7); // 第 2 小节放慢：爪影伸向门把
    const tau = t - lag;
    const lu = u - lag;
    const speed = 210;
    // 世界：影子 x 前进，y 沿楼梯爬升
    const wx = speed * lu;
    const wy = rideY(wx);
    // 胶片抖动（18 fps 门晃）
    const fr = Math.floor(t * 18);
    const gate = (rng(fr)() - 0.5) * 3;
    const flick = 0.92 + rng(fr + 7)() * 0.1;
    g.save();
    g.translate(0, gate);
    // 墙：低位光源打出的明暗
    g.fillStyle = '#6e6c66';
    g.fillRect(-10, -10, W + 20, H + 20);
    const lx = P0.x - 200;
    const lg = g.createRadialGradient(lx, P0.y + 200, 40, lx, P0.y - 100, 900);
    lg.addColorStop(0, '#d8d4c8');
    lg.addColorStop(0.5, '#a09c92');
    lg.addColorStop(1, '#3a3834');
    g.fillStyle = lg;
    g.fillRect(-10, -10, W + 20, H + 20);
    // 楼梯扶手与台阶的影子（随相机下移）
    const camX = wx - (P0.x - 0);
    const camY = wy;
    g.save();
    g.translate(-camX + 0, -camY);
    g.fillStyle = 'rgba(16,16,14,0.82)';
    g.beginPath();
    const x0 = Math.floor((camX - 400) / TREAD) * TREAD;
    g.moveTo(x0, 2000);
    for (let x = x0; x < camX + W + 400; x += TREAD) {
      const y = P0.y + climbY(x) + 6;
      g.lineTo(x, y);
      g.lineTo(x + TREAD, y);
    }
    g.lineTo(camX + W + 400, 2000);
    g.fill();
    // 扶手影（斜线）+ 栏杆影
    g.strokeStyle = 'rgba(14,14,12,0.75)';
    g.lineWidth = 16;
    g.beginPath();
    for (let x = x0; x < camX + W + 400; x += 20) {
      const y = P0.y + rideY(x) - 300;
      g.lineTo(x, y);
    }
    g.stroke();
    g.lineWidth = 9;
    for (let x = x0; x < camX + W + 400; x += TREAD) {
      const y = P0.y + climbY(x);
      g.beginPath();
      g.moveTo(x + 30, y);
      g.lineTo(x + 30, y - 300);
      g.stroke();
    }
    // 楼梯顶上的门与门把
    const dX = S0 + NSTEP * TREAD + 160;
    const dY = P0.y - NSTEP * RISE;
    g.strokeStyle = 'rgba(30,28,24,0.8)';
    g.lineWidth = 12;
    g.strokeRect(dX, dY - 520, 220, 520);
    g.fillStyle = 'rgba(20,20,18,0.9)';
    g.beginPath();
    g.arc(dX + 30, dY - 250, 12, 0, TAU);
    g.fill();
    g.restore();
    // 鹈鹕的影子
    const st = shadowTransform(u);
    const reach = smooth(seg(u, 2.0, 2.6)) * (1 - smooth(seg(u, 3.4, 4.0)));
    const p = stdPose(tau, speed, { flap: 0 });
    g.save();
    g.translate(P0.x, P0.y);
    g.transform(1, 0, st.skew, 1, 0, 0);
    g.scale(K0, K0 * st.sy);
    g.shadowColor = 'rgba(8,8,8,0.7)';
    g.shadowBlur = 8;
    drawPelican(g, p, {
      body: SH, wing: SH, neck: SH, head: SH, beak: SH, pouch: SH, tail: SH, leg: SH, legFar: SH, foot: SH, frame: SH, tire: SH, spoke: SH, spokes: 4, hub: SH,
      saddle: SH, frameW: 7, tireW: 8, spokeW: 2.5, legW: 7, eye: 'none',
    });
    // 爪影：细长的手指伸向前上方
    if (reach > 0.01) {
      g.strokeStyle = SH;
      g.lineCap = 'round';
      for (let f = 0; f < 4; f++) {
        const base: V = [p.grip[0], p.grip[1]];
        const len = 60 + reach * (220 + f * 30);
        const a = -0.55 - f * 0.12 + Math.sin(t * 3 + f) * 0.04;
        g.lineWidth = 9 - f;
        g.beginPath();
        g.moveTo(base[0], base[1]);
        const mid: V = [base[0] + Math.cos(a) * len * 0.55, base[1] + Math.sin(a) * len * 0.55 - 10];
        g.quadraticCurveTo(mid[0], mid[1], base[0] + Math.cos(a + 0.3) * len, base[1] + Math.sin(a + 0.3) * len);
        g.stroke();
      }
    }
    g.shadowBlur = 0;
    g.restore();
    // “通电”：影子轮廓变成示波器绿光（带余辉）
    const elec = seg(u, 5.0, 5.9);
    if (elec > 0) {
      const on = elec > 0.85 ? 1 : noise1(t * 40, 3) > 0.2 - elec ? 1 : 0.15;
      g.save();
      g.translate(P0.x, P0.y);
      g.transform(1, 0, st.skew, 1, 0, 0);
      g.scale(K0, K0 * st.sy);
      for (let k = 3; k >= 1; k--) glowPelican(g, stdPose(t - k * 0.03, speed), elec * (0.35 / k), on);
      glowPelican(g, p, elec, on);
      g.restore();
      // 电火花
      const r = rng(Math.floor(t * 30));
      g.strokeStyle = `rgba(200,255,220,${elec * 0.8})`;
      g.lineWidth = 2;
      for (let k = 0; k < 6 * elec; k++) {
        const x = P0.x - 120 + r() * 340;
        const y = P0.y - 330 + r() * 330;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40);
        g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 60);
        g.stroke();
      }
    }
    g.restore();
    // 胶片：颗粒、划痕、闪烁、暗角
    const gf = grainFrames();
    g.save();
    g.globalAlpha = 0.18;
    g.globalCompositeOperation = 'overlay';
    g.drawImage(gf[fr % gf.length], 0, 0, W, H);
    g.restore();
    const r = rng(fr * 3 + 1);
    g.strokeStyle = 'rgba(230,230,220,0.35)';
    g.lineWidth = 1.5;
    for (let k = 0; k < 2; k++) {
      if (r() > 0.55) continue;
      const x = r() * W;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (r() - 0.5) * 20, H);
      g.stroke();
    }
    g.fillStyle = 'rgba(20,20,20,0.6)';
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.arc(r() * W, r() * H, 1 + r() * 3, 0, TAU);
      g.fill();
    }
    g.fillStyle = `rgba(0,0,0,${(1 - flick) * 1.5})`;
    g.fillRect(0, 0, W, H);
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.85)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);
    // 灰度化
    g.save();
    g.globalCompositeOperation = 'saturation';
    g.fillStyle = '#808080';
    g.globalAlpha = 1 - seg(u, 5.0, 5.6) * 0.85;
    g.fillRect(0, 0, W, H);
    g.restore();
    drawTitle(g, 13, u, 'silent', 70, 70);
  },
};
