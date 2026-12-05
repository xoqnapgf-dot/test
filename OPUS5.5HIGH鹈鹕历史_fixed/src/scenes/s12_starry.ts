// 12 梵高《星月夜》（1889）：漩涡星空随车轮一起转；厚涂短笔触流场
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { tile } from '../kit/canvas';
import { canvasWeave } from '../kit/textures';
import { seg, smooth, TAU, noise2, rng } from './_util';
import { strokePoly, smoothPts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican, type Part } from '../rig/pelican';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const SKY = ['#13286a', '#1e3f8f', '#2f5fb0', '#5a86c8', '#8fb3dc', '#c8dbe6', '#e6d77a', '#f2c94c'];
const VORT: [number, number, number, number][] = [
  // x, y, 半径, 方向
  [880, 300, 230, 1],
  [1180, 250, 170, -1],
  [560, 180, 150, 1],
];
const STARS: [number, number, number][] = [[300, 120, 26], [700, 90, 20], [1000, 140, 24], [1420, 120, 22], [420, 340, 18], [1320, 380, 20], [1560, 300, 18], [160, 260, 16]];

function flowAngle(x: number, y: number, spin: number) {
  let ax = 1;
  let ay = Math.sin(x * 0.004 + y * 0.01) * 0.25;
  for (const [cx, cy, r, d] of VORT) {
    const dx = x - cx;
    const dy = y - cy;
    const dd = Math.hypot(dx, dy);
    const w = Math.exp(-((dd / (r * 1.2)) ** 2)) * 3;
    ax += (-dy / (dd + 1)) * d * w;
    ay += (dx / (dd + 1)) * d * w;
  }
  return Math.atan2(ay, ax) + noise2(x * 0.01, y * 0.01, 3) * 0.3 + spin * 0;
}

export const starry: Scene = {
  key: 'starry',
  render(g, u, t) {
    const speed = 200;
    const cam = speed * u;
    const p = stdPose(t, speed);
    const gag = smooth(seg(u, 1.95, 2.3)) * (1 - smooth(seg(u, 4.0, 4.4)));
    // 漩涡与车轮同步旋转（差速）；第 2 小节加速
    const spin = p.wheelA * (0.12 + gag * 0.25);
    g.fillStyle = '#16307a';
    g.fillRect(0, 0, W, H);
    // 天空笔触：按颜色分桶批量绘制
    const buckets: [number, number, number, number][][] = SKY.map(() => []);
    const r = rng(12);
    const SP = 22;
    for (let gy = 0; gy < 660; gy += SP) {
      for (let gx = -40; gx < W + 40; gx += SP) {
        let x = gx + (r() - 0.5) * SP;
        let y = gy + (r() - 0.5) * SP;
        // 漩涡内的点绕中心转动
        for (const [cx, cy, rr, d] of VORT) {
          const dx = x - cx;
          const dy = y - cy;
          const dd = Math.hypot(dx, dy);
          if (dd < rr * 1.3) {
            const a = spin * d * (1 - dd / (rr * 1.3)) * 1.5;
            const c = Math.cos(a);
            const s = Math.sin(a);
            x = cx + dx * c - dy * s;
            y = cy + dx * s + dy * c;
          }
        }
        const a = flowAngle(x, y, spin);
        const L = 14 + r() * 10;
        let ci = Math.floor(2 + noise2(x * 0.006, y * 0.006, 5) * 2.2 + r() * 1.5);
        for (const [cx, cy, rr] of VORT) if (Math.hypot(x - cx, y - cy) < rr * 0.9) ci = Math.min(SKY.length - 1, ci + 2);
        for (const [sx, sy, sr] of STARS) if (Math.hypot(x - sx, y - sy) < sr * 2.6) ci = 6 + (r() > 0.5 ? 1 : 0);
        ci = Math.max(0, Math.min(SKY.length - 1, ci));
        buckets[ci].push([x - Math.cos(a) * L * 0.5, y - Math.sin(a) * L * 0.5, x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5]);
      }
    }
    g.lineCap = 'round';
    g.lineWidth = 7;
    buckets.forEach((b, i) => {
      g.strokeStyle = SKY[i];
      g.beginPath();
      for (const [x0, y0, x1, y1] of b) {
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
      }
      g.stroke();
    });
    // 星与光晕环（环随车轮转）
    for (const [sx, sy, sr] of STARS) {
      for (let k = 3; k >= 1; k--) {
        g.strokeStyle = k === 1 ? '#fff6c8' : k === 2 ? '#f2d860' : '#c9c27a';
        g.lineWidth = 5;
        g.setLineDash([10, 7]);
        g.lineDashOffset = -spin * 30 * k;
        g.beginPath();
        g.arc(sx, sy, sr * k * 0.75 * (1 + Math.sin(t * 3 + sx) * 0.04), 0, TAU);
        g.stroke();
      }
      g.setLineDash([]);
      g.fillStyle = '#fffbe0';
      g.beginPath();
      g.arc(sx, sy, sr * 0.35, 0, TAU);
      g.fill();
    }
    // 月亮
    g.fillStyle = '#f6c83a';
    g.beginPath();
    g.arc(1620, 110, 50, 0, TAU);
    g.fill();
    g.fillStyle = '#e6a020';
    g.beginPath();
    g.arc(1640, 96, 40, 0, TAU);
    g.fill();
    for (let k = 1; k < 4; k++) {
      g.strokeStyle = 'rgba(246,220,110,0.7)';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(1620, 110, 50 + k * 18, 0, TAU);
      g.stroke();
    }
    // 山丘与村庄（视差 0.35）
    const hc = cam * 0.35;
    const hill: V[] = [[0, H]];
    for (let x = 0; x <= W; x += 20) hill.push([x, 600 + Math.sin((x + hc) * 0.004) * 40 + Math.sin((x + hc) * 0.011) * 16]);
    hill.push([W, H]);
    g.fillStyle = '#23407a';
    g.beginPath();
    g.moveTo(hill[0][0], hill[0][1]);
    for (const q of hill) g.lineTo(q[0], q[1]);
    g.fill();
    g.strokeStyle = '#4a6fb0';
    g.lineWidth = 6;
    for (let k = 0; k < 6; k++) {
      g.beginPath();
      for (let x = 0; x <= W; x += 30) g.lineTo(x, 620 + k * 24 + Math.sin((x + hc) * 0.004 + k) * 30);
      g.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const x = ((i * 130 - hc) % 2080 + 2080) % 2080 - 150;
      const y = 680 + (i % 3) * 14;
      g.fillStyle = '#2a3a5a';
      g.fillRect(x, y - 36, 70, 40);
      g.fillStyle = '#1a2440';
      g.beginPath();
      g.moveTo(x - 6, y - 36);
      g.lineTo(x + 35, y - 62);
      g.lineTo(x + 76, y - 36);
      g.fill();
      g.fillStyle = '#f2d050';
      g.fillRect(x + 14, y - 24, 10, 10);
      g.fillRect(x + 44, y - 24, 10, 10);
      if (i === 7) {
        g.fillStyle = '#1a2440';
        g.beginPath();
        g.moveTo(x + 28, y - 36);
        g.lineTo(x + 35, y - 170);
        g.lineTo(x + 42, y - 36);
        g.fill();
      }
    }
    // 路（前景笔触）
    g.fillStyle = '#3a5a3a';
    g.fillRect(0, P0.y - 10, W, H - P0.y + 10);
    const rr = rng(7);
    g.lineWidth = 8;
    for (let i = 0; i < 260; i++) {
      const x = ((rr() * 2600 - cam) % 2600 + 2600) % 2600 - 200;
      const y = P0.y + rr() * 200;
      g.strokeStyle = ['#c9a04a', '#8a7a3a', '#5a7a4a', '#e0c070'][i % 4];
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 26, y + (rr() - 0.5) * 8);
      g.stroke();
    }
    // 柏树：火焰般的笔触（视差 0.6）
    const cx = 260 - cam * 0.6;
    if (cx > -300) {
      const shape = smoothPts([[cx - 90, H], [cx - 70, 600], [cx - 50, 300], [cx - 10, 60], [cx + 20, 240], [cx + 60, 500], [cx + 90, H]], 6, false);
      g.fillStyle = '#10241a';
      g.beginPath();
      g.moveTo(shape[0][0], shape[0][1]);
      for (const q of shape) g.lineTo(q[0], q[1]);
      g.fill();
      g.lineWidth = 7;
      for (let k = 0; k < 40; k++) {
        const y0 = 80 + k * 22;
        const w = Math.min(90, 20 + k * 3);
        g.strokeStyle = k % 3 ? '#2a4a2a' : '#4a6a3a';
        g.beginPath();
        g.moveTo(cx - w * 0.6 + Math.sin(k + t * 2) * 6, y0 + 30);
        g.quadraticCurveTo(cx + Math.sin(k * 1.7) * 20, y0, cx + w * 0.5, y0 - 26);
        g.stroke();
      }
    }
    // 鹈鹕：厚涂短笔触填色
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    const paintFill = (gg: Ctx, pts: V[], c: string, part: Part) => {
      gg.fillStyle = c;
      gg.beginPath();
      gg.moveTo(pts[0][0], pts[0][1]);
      for (const q of pts) gg.lineTo(q[0], q[1]);
      gg.closePath();
      gg.fill();
      if (part === 'body' || part === 'wing' || part === 'neck') {
        gg.save();
        gg.clip();
        gg.lineWidth = 5;
        gg.lineCap = 'round';
        const rr2 = rng(part.length * 13);
        for (let i = 0; i < 70; i++) {
          const x = -140 + rr2() * 260;
          const y = -380 + rr2() * 220;
          const a = part === 'neck' ? -1.2 : -0.25 + Math.sin(x * 0.03) * 0.3;
          gg.strokeStyle = ['#ffffff', '#d9e4f2', '#f2e6b0', '#a8bcd8'][i % 4];
          gg.beginPath();
          gg.moveTo(x, y);
          gg.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16);
          gg.stroke();
        }
        gg.restore();
      }
    };
    drawPelican(g, p, {
      body: '#e8eef6', wing: '#9ab4d8', neck: '#eef2f8', head: '#eef2f8', beak: '#f2b440', pouch: '#e88a3a', tail: '#5a7ab0',
      leg: '#e0902a', legFar: '#a06020', foot: '#e0902a', frame: '#c83a2a', frameFar: '#8a2a1e', tire: '#10183a', spoke: gag > 0.3 ? '#f2d860' : '#10183a', spokes: 8, hub: '#f2c94c',
      stroke: '#10183a', lw: 4, frameW: 6, tireW: 7, spokeW: 2.6, legW: 6, eye: 'dot', fill: paintFill,
    });
    g.restore();
    tile(g, canvasWeave(), 0, 0, W, H, 0, 0.12, 'overlay');
    drawTitle(g, 11, u, 'oil', 70, 760);
    void strokePoly;
  },
};
