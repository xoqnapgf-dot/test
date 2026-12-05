// 15 示波器矢量图（1950s）：圆形绿色荧光屏，余辉拖尾与扫描抖动；一只手转错旋钮 → 李萨如图形 → 下一拍弹回
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { seg, smooth, TAU, rng, easeOut, clamp } from './_util';
import { drawTitle } from '../kit/titlecard';
import { outlinePaths } from '../rig/pelican';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H } from './common';

export const CRT = { x: 840, y: 540, r: 420 };

export function morphAmount(u: number) {
  if (u < 2.0) return 0;
  if (u < 2.5) return easeOut(seg(u, 2.0, 2.07));
  const d = u - 2.5;
  return clamp(Math.exp(-d * 9) * Math.cos(d * 26));
}

function glowPaths(g: Ctx, paths: V[][], alpha: number, core = true) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const passes: [number, number, string][] = core ? [[13, 0.07, '#2cff6a'], [5.5, 0.2, '#4cff86'], [1.9, 0.95, '#d2ffe0']] : [[3, 0.5, '#3cff7a']];
  for (const [w, a, c] of passes) {
    g.strokeStyle = c;
    g.globalAlpha = a * alpha;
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

function scopePaths(t: number, u: number, speed: number): V[][] {
  const p = stdPose(t, speed);
  const paths = outlinePaths(p, { spokes: 3, wheelsN: 36 });
  const m = morphAmount(u);
  if (m <= 0.001) return paths;
  let N = 0;
  for (const pp of paths) N += pp.length;
  let j = 0;
  const d = u * 3.0;
  return paths.map((pp) =>
    pp.map((q) => {
      const th = (j++ / N) * TAU;
      const tx = 30 + Math.sin(3 * th + d) * 200;
      const ty = -190 + Math.sin(2 * th) * 165;
      return [q[0] + (tx - q[0]) * m, q[1] + (ty - q[1]) * m] as V;
    }),
  );
}

function knob(g: Ctx, x: number, y: number, r: number, ang: number, label: string) {
  g.save();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
  gr.addColorStop(0, '#5a5a56');
  gr.addColorStop(1, '#141412');
  g.fillStyle = '#0c0c0b';
  g.beginPath();
  g.arc(x, y, r * 1.18, 0, TAU);
  g.fill();
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.strokeStyle = '#e8e2d0';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + Math.cos(ang) * r * 0.9, y + Math.sin(ang) * r * 0.9);
  g.stroke();
  // 刻度
  g.lineWidth = 1.5;
  for (let k = 0; k <= 10; k++) {
    const a = Math.PI * 0.75 + (k / 10) * Math.PI * 1.5;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 1.28, y + Math.sin(a) * r * 1.28);
    g.lineTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4);
    g.stroke();
  }
  g.fillStyle = '#e8e2d0';
  g.font = font(20, F.cinzel, 700);
  g.textAlign = 'center';
  g.fillText(label, x, y + r * 1.4 + 24);
  g.restore();
}

function hand(g: Ctx, x: number, y: number, twist: number) {
  g.save();
  g.translate(x, y);
  g.rotate(twist);
  // 衬衫袖口 + 西装袖
  g.fillStyle = '#3a3e44';
  g.fillRect(70, -46, 400, 92);
  g.fillStyle = '#f2f0ea';
  g.fillRect(40, -40, 40, 80);
  g.fillStyle = '#c8c0a8';
  g.beginPath();
  g.arc(60, 0, 5, 0, TAU);
  g.fill();
  // 手
  const sk = g.createLinearGradient(0, -40, 0, 40);
  sk.addColorStop(0, '#e8b896');
  sk.addColorStop(1, '#b8805e');
  g.fillStyle = sk;
  g.beginPath();
  g.moveTo(44, -34);
  g.bezierCurveTo(10, -44, -20, -40, -34, -26);
  g.lineTo(-40, 24);
  g.bezierCurveTo(-20, 40, 20, 40, 44, 32);
  g.closePath();
  g.fill();
  // 手指捏住旋钮
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    g.ellipse(-44 - k * 2, -18 + k * 16, 22, 8, 0.2, 0, TAU);
    g.fill();
  }
  g.beginPath();
  g.ellipse(-30, 32, 24, 9, -0.5, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(90,50,30,0.5)';
  g.lineWidth = 1.5;
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    g.moveTo(-50 - k * 2, -14 + k * 16);
    g.lineTo(-30 - k * 2, -16 + k * 16);
    g.stroke();
  }
  g.restore();
}

export function drawCRTBezel(g: Ctx, cx: number, cy: number, r: number, alpha = 1) {
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = '#1a1c1a';
  g.lineWidth = r * 0.09;
  g.beginPath();
  g.arc(cx, cy, r + r * 0.045, 0, TAU);
  g.stroke();
  g.strokeStyle = '#6a6e66';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, r + r * 0.09, 0, TAU);
  g.stroke();
  g.restore();
}

export const scope: Scene = {
  key: 'scope',
  render(g, u, t) {
    const speed = 260;
    // 机壳
    const cg = g.createLinearGradient(0, 0, 0, H);
    cg.addColorStop(0, '#4a5048');
    cg.addColorStop(1, '#2a2e28');
    g.fillStyle = cg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.03)';
    g.lineWidth = 1;
    g.beginPath();
    for (let y = 0; y < H; y += 3) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
    g.stroke();
    // 面板与旋钮
    const twistAng = smooth(seg(u, 1.98, 2.04)) - smooth(seg(u, 2.48, 2.54));
    g.fillStyle = '#23261f';
    g.fillRect(1330, 60, 400, 880);
    g.strokeStyle = '#6a6e66';
    g.lineWidth = 2;
    g.strokeRect(1330, 60, 400, 880);
    knob(g, 1430, 200, 42, -0.6 + Math.sin(t * 0.3) * 0.02, 'VOLTS/DIV');
    knob(g, 1630, 200, 42, 0.8, 'TIME/BASE');
    knob(g, 1430, 410, 34, -2.2, 'FOCUS');
    knob(g, 1630, 410, 34, -1.0, 'INTENS.');
    knob(g, 1430, 610, 34, -1.6, 'X-POS');
    knob(g, 1630, 610, 50, -1.2 + twistAng * 2.4, 'PHASE');
    // 指示灯
    g.fillStyle = '#ff5a3a';
    g.shadowColor = '#ff5a3a';
    g.shadowBlur = 16;
    g.beginPath();
    g.arc(1430, 790, 10, 0, TAU);
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = '#d8d2c0';
    g.font = font(18, F.cinzel, 700);
    g.fillText('POWER', 1460, 797);
    // 铭牌
    g.fillStyle = '#b8b29a';
    g.fillRect(1360, 850, 340, 70);
    g.fillStyle = '#1a1a16';
    g.font = font(22, F.serif, 900);
    g.fillText('鹈鹕电子 · PL-15 型', 1376, 880);
    g.font = font(18, F.vt, 400);
    g.fillText('CATHODE-RAY OSCILLOSCOPE  1953', 1376, 906);
    // CRT
    g.save();
    g.beginPath();
    g.arc(CRT.x, CRT.y, CRT.r, 0, TAU);
    g.clip();
    const sg = g.createRadialGradient(CRT.x, CRT.y, 20, CRT.x, CRT.y, CRT.r);
    sg.addColorStop(0, '#062a12');
    sg.addColorStop(1, '#010803');
    g.fillStyle = sg;
    g.fillRect(CRT.x - CRT.r, CRT.y - CRT.r, CRT.r * 2, CRT.r * 2);
    // 刻度网格
    g.strokeStyle = 'rgba(80,200,120,0.18)';
    g.lineWidth = 1.5;
    g.beginPath();
    for (let k = -5; k <= 5; k++) {
      g.moveTo(CRT.x + k * 80, CRT.y - CRT.r);
      g.lineTo(CRT.x + k * 80, CRT.y + CRT.r);
      g.moveTo(CRT.x - CRT.r, CRT.y + k * 80);
      g.lineTo(CRT.x + CRT.r, CRT.y + k * 80);
    }
    g.stroke();
    // 扫描抖动 + 基线
    const fr = Math.floor(t * 60);
    const rr = rng(fr);
    const jx = (rr() - 0.5) * 2.2;
    const jy = (rr() - 0.5) * 2.2;
    const base: V[] = [];
    for (let x = CRT.x - CRT.r; x <= CRT.x + CRT.r; x += 12) base.push([x, P0.y + 4 + Math.sin(x * 0.08 + t * 40) * 0.8]);
    const ticks: V[][] = [];
    for (let k = -2; k < 14; k++) {
      const x = CRT.x - CRT.r + ((k * 80 - speed * u) % 80 + 80) % 80 + k * 0;
      void x;
    }
    for (let k = 0; k < 14; k++) {
      const x = CRT.x - CRT.r + (((k * 70 - speed * u) % 980) + 980) % 980;
      ticks.push([[x, P0.y + 4], [x - 10, P0.y + 18]]);
    }
    glowPaths(g, [base, ...ticks], 0.7);
    // 余辉拖尾（P31 荧光粉）
    g.save();
    g.translate(P0.x + jx, P0.y + jy);
    g.scale(K0, K0);
    for (let k = 5; k >= 1; k--) glowPaths(g, scopePaths(t - k * 0.022, u - k * 0.022, speed), 0.5 ** k * 0.8, false);
    glowPaths(g, scopePaths(t, u, speed), 1);
    g.restore();
    // 玻璃反光
    const gl = g.createRadialGradient(CRT.x - 200, CRT.y - 240, 10, CRT.x - 160, CRT.y - 200, 320);
    gl.addColorStop(0, 'rgba(255,255,255,0.10)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl;
    g.fillRect(CRT.x - CRT.r, CRT.y - CRT.r, CRT.r * 2, CRT.r * 2);
    drawTitle(g, 14, u, 'scope', 540, 196);
    g.restore();
    drawCRTBezel(g, CRT.x, CRT.y, CRT.r);
    // 一只手转错旋钮
    const handIn = smooth(seg(u, 1.45, 1.92)) * (1 - smooth(seg(u, 3.0, 3.6)));
    if (handIn > 0.001) hand(g, 1630 + 56 + (1 - handIn) * 520, 610 + (1 - handIn) * 120, twistAng * 0.5 - 0.15);
    void W;
  },
};
