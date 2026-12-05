// 05 宋代山水（约1000，致敬《溪山行旅图》）：巨峰之下，鹈鹕小到几乎看不见，镜头推近才找到它
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { memo, makeCanvas, ctx2d, tile } from '../kit/canvas';
import { silk } from '../kit/textures';
import { seg, smooth, easeInOut, noise1, rng, bump, lerp } from './_util';
import { inkStroke, fillPoly, dots, wash, smoothPts } from '../kit/brush';
import { fbm2 } from '../kit/math';
import { drawTitle } from '../kit/titlecard';
import { type Scene, stdPose, P0, K0, W, H, applyCam } from './common';
import { inkPelican } from './ink';

const INK = '#1a140e';
// 缓存图层覆盖的世界范围
const X0 = -4200;
const Y0 = -4600;
const X1 = 7400;
const Y1 = 1900;
const SC = 0.25;

function ridge(xl: number, xr: number, yb: number, yt: number, seed: number, rough = 1): V[] {
  // 顶天立地的主峰轮廓：陡峭两壁 + 圆浑多峰顶
  const pts: V[] = [[xl, yb]];
  const n = 90;
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const prof = Math.pow(Math.sin(Math.PI * s), 0.42);
    const sub = 0.12 * Math.sin(s * Math.PI * 3 + seed) + 0.06 * Math.sin(s * Math.PI * 7 + seed * 2);
    const y = yb + (yt - yb) * prof * (0.9 + sub * rough) + fbm2(s * 9, 1, 3, seed) * 140 * rough;
    pts.push([lerp(xl, xr, s) + fbm2(s * 5, 3, 2, seed + 7) * 60 * rough, y]);
  }
  pts.push([xr, yb]);
  return pts;
}
function ridgeOld(xl: number, xr: number, yb: number, yt: number, seed: number, rough = 1): V[] {
  const pts: V[] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const y = lerp(yb, yt, s);
    pts.push([xl + (xr - xl) * 0.18 * Math.pow(s, 1.4) + fbm2(s * 4, 0, 3, seed) * 160 * rough, y]);
  }
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const x = lerp(xl + (xr - xl) * 0.18, xr - (xr - xl) * 0.18, s);
    pts.push([x, yt - Math.sin(s * Math.PI) * 260 * rough + fbm2(s * 6, 2, 3, seed + 1) * 120 * rough]);
  }
  for (let i = 0; i <= n; i++) {
    const s = 1 - i / n;
    const y = lerp(yb, yt, s);
    pts.push([xr - (xr - xl) * 0.18 * Math.pow(s, 1.4) + fbm2(s * 4, 5, 3, seed + 2) * 160 * rough, y]);
  }
  return pts;
}

function tree(g: Ctx, x: number, y: number, h: number, seed: number, a = 1) {
  inkStroke(g, [[x, y], [x - h * 0.06, y - h * 0.5], [x + h * 0.04, y - h]], { w: h * 0.07, color: INK, seed, alpha: a });
  const r = rng(seed);
  g.save();
  g.fillStyle = INK;
  g.globalAlpha = 0.75 * a;
  for (let i = 0; i < 26; i++) {
    const yy = y - h * (0.35 + r() * 0.7);
    const xx = x + (r() - 0.5) * h * 0.6;
    g.beginPath();
    g.ellipse(xx, yy, h * 0.06, h * 0.035, -0.4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function rockShape(g: Ctx, x: number, y: number, w: number, h: number, seed: number) {
  const pts = smoothPts([[x, y], [x + w * 0.1, y - h * 0.7], [x + w * 0.4, y - h], [x + w * 0.75, y - h * 0.85], [x + w, y - h * 0.3], [x + w * 0.95, y]], 6, false);
  fillPoly(g, pts, '#cdb68c');
  wash(g, x + w * 0.5, y - h * 0.5, w * 0.45, h * 0.4, INK, 0.35, seed);
  inkStroke(g, pts, { w: Math.max(4, w * 0.025), color: INK, seed, dry: 0.3 });
  for (let i = 0; i < 6; i++) {
    const sx = x + w * (0.15 + i * 0.13);
    inkStroke(g, [[sx, y - h * 0.8], [sx - w * 0.05, y - h * 0.4], [sx + w * 0.02, y - h * 0.1]], { w: w * 0.015 + 2, color: INK, seed: seed + i, alpha: 0.6, dry: 0.6 });
  }
}

function mountainLayer() {
  return memo('song-mountain', () => {
    const c = makeCanvas((X1 - X0) * SC, (Y1 - Y0) * SC);
    const g = ctx2d(c);
    // 绢底
    const tx = silk();
    for (let x = 0; x < c.width; x += tx.width) for (let y = 0; y < c.height; y += tx.height) g.drawImage(tx, x, y);
    g.scale(SC, SC);
    g.translate(-X0, -Y0);
    // 远侧峰（淡墨）
    for (const [xl, xr, yt, s] of [[-3600, 400, -1500, 11], [2900, 6800, -1800, 12]] as [number, number, number, number][]) {
      const pp = ridge(xl, xr, 600, yt, s, 0.8);
      fillPoly(g, pp, '#b9a47c', 0.8);
      dots(g, pp, 9000, 9, INK, s, 0.22);
      inkStroke(g, pp.slice(30, 95), { w: 16, color: INK, alpha: 0.35, seed: s, dry: 0.4 });
    }
    // 主峰：顶天立地
    const main = ridge(-200, 3400, 900, -3900, 3, 1);
    fillPoly(g, main, '#a8926a');
    wash(g, 1600, -2000, 1500, 1700, INK, 0.45, 4, 6);
    dots(g, main, 42000, 10, INK, 5, 0.42);
    // 峰顶边缘更浓
    const top = ridge(0, 3200, -2600, -3900, 3, 1);
    dots(g, top, 16000, 9, INK, 6, 0.55);
    // 垂直崖壁皴线
    const r = rng(8);
    for (let i = 0; i < 70; i++) {
      const x = 300 + r() * 2800;
      const y = -3500 + r() * 2400;
      const L = 500 + r() * 1300;
      inkStroke(g, [[x, y], [x + (r() - 0.5) * 80, y + L * 0.5], [x + (r() - 0.5) * 60, y + L]], { w: 9 + r() * 10, color: INK, alpha: 0.45, seed: i, dry: 0.5 });
    }
    // 瀑布：留白细线
    g.save();
    g.strokeStyle = 'rgba(236,224,196,0.9)';
    g.lineWidth = 26;
    g.beginPath();
    g.moveTo(2500, -2500);
    g.bezierCurveTo(2520, -1900, 2490, -1500, 2510, -900);
    g.stroke();
    g.restore();
    // 峰顶密林
    for (let i = 0; i < 70; i++) {
      const s = i / 70;
      const x = lerp(250, 3150, s);
      const y = -3900 - Math.sin(s * Math.PI) * 260 + fbm2(s * 6, 2, 3, 4) * 120 + 30;
      tree(g, x, y + 60, 150 + (i % 4) * 30, 100 + i);
    }
    // 山腰云雾
    const mist = g.createLinearGradient(0, -400, 0, 500);
    mist.addColorStop(0, 'rgba(226,210,176,0)');
    mist.addColorStop(0.55, 'rgba(226,210,176,0.95)');
    mist.addColorStop(1, 'rgba(226,210,176,0.9)');
    g.fillStyle = mist;
    g.fillRect(X0, -400, X1 - X0, 900);
    // 中景丘陵与林木、寺顶
    const hill = ridge(-1200, 5200, 820, 120, 21, 0.4);
    fillPoly(g, hill, '#bea983', 0.95);
    dots(g, hill, 7000, 8, INK, 22, 0.3);
    for (let i = 0; i < 46; i++) tree(g, -900 + i * 130 + (i % 3) * 30, 520 + (i % 5) * 50, 240 + (i % 4) * 60, 300 + i);
    fillPoly(g, [[3900, 380], [4120, 300], [4340, 380], [4300, 395], [3940, 395]], INK, 0.8);
    // 前景溪水与巨石（下方）
    g.fillStyle = 'rgba(222,206,172,1)';
    g.fillRect(X0, 820, X1 - X0, Y1 - 820);
    {
      const rr = rng(77);
      let x = -3800;
      while (x < X1) {
        const w = 500 + rr() * 900;
        rockShape(g, x, 1550 + rr() * 300, w, 300 + rr() * 500, 400 + Math.floor(x));
        x += w * (0.7 + rr() * 0.6) + 200 * rr();
      }
    }
    for (let i = 0; i < 12; i++) {
      const y = 1000 + i * 60;
      inkStroke(g, [[X0, y], [X0 + 3000, y + 20], [X1, y - 10]], { w: 3, color: INK, alpha: 0.18, seed: 500 + i });
    }
    // 藏款（致敬范宽在树丛中的签名）
    g.fillStyle = INK;
    g.globalAlpha = 0.6;
    g.font = '40px serif';
    g.fillText('范宽', 5200, 700);
    return c;
  });
}

function mule(g: Ctx, x: number, y: number, s: number, ph: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  for (let i = 0; i < 4; i++) {
    const lx = [-26, -18, 18, 26][i];
    const a = Math.sin(ph * 6.28 + i * 1.6) * 6;
    inkStroke(g, [[lx, -34], [lx + a, 0]], { w: 3, color: INK, seed: i });
  }
  fillPoly(g, smoothPts([[-34, -50], [30, -54], [40, -36], [-30, -30]], 4, true), '#5a4a38');
  fillPoly(g, [[32, -50], [54, -70], [62, -62], [42, -40]], '#5a4a38');
  fillPoly(g, [[-20, -54], [16, -54], [12, -74], [-16, -72]], '#2b2218'); // 驮包
  g.restore();
}

export const song: Scene = {
  key: 'song',
  render(g, u, t) {
    const speed = 120;
    const pelX = 600 + speed * u;
    const zOut = easeInOut(seg(u, 0.3, 2.0));
    const zIn = easeInOut(seg(u, 3.85, 5.6));
    const ZMIN = 0.16;
    const w = zOut * (1 - zIn);
    const z = lerp(1, ZMIN, Math.pow(w, 0.6));
    const muleX = 1500 + 50 * u;
    const mis = bump(u - 4.55, 0.35) * (1 - zIn * 0.5);
    const fx = lerp(pelX, 1600, w) + mis * (muleX + 180 - pelX) * 0.6;
    const fy = lerp(P0.y, -1500, w);
    const cam = { fx, fy, sx: lerp(P0.x, W / 2, w), sy: lerp(P0.y, H / 2, w), z };
    g.save();
    g.fillStyle = '#d8c49a';
    g.fillRect(0, 0, W, H);
    applyCam(g, cam);
    g.drawImage(mountainLayer(), X0, Y0, X1 - X0, Y1 - Y0);
    // 近景（矢量，推近时清晰）
    rockShape(g, 120, P0.y + 10, 380, 300, 61);
    tree(g, 260, P0.y - 200, 420, 62);
    tree(g, 360, P0.y - 260, 520, 63);
    rockShape(g, 1900, P0.y + 6, 260, 160, 64);
    inkStroke(g, [[-400, P0.y + 4], [800, P0.y + 10], [2600, P0.y + 2]], { w: 6, color: INK, alpha: 0.5, seed: 65, dry: 0.4 });
    // 驮队（如《溪山行旅图》）
    for (let i = 0; i < 4; i++) mule(g, muleX + i * 90, P0.y, 0.9, t * 1.4 + i * 0.25);
    inkStroke(g, [[muleX - 40, P0.y - 70], [muleX - 34, P0.y]], { w: 5, color: INK, seed: 70 });
    // 鹈鹕（戴斗笠的行旅者）
    const p = stdPose(t, speed);
    g.save();
    g.translate(pelX, P0.y);
    g.scale(K0, K0);
    inkPelican(g, p, { w: 3.4, ink: INK, dry: 0.15, seed: 9, washCol: '#b08a5a', pouchCol: '#c98a4a', beakCol: '#c9a46a', paperCol: '#e2d2ae', feather: true });
    fillPoly(g, [[p.head[0] - 46, p.head[1] - 14], [p.head[0] + 2, p.head[1] - 46], [p.head[0] + 50, p.head[1] - 14]], '#6b5232');
    inkStroke(g, [[p.head[0] - 46, p.head[1] - 14], [p.head[0] + 2, p.head[1] - 46], [p.head[0] + 50, p.head[1] - 14]], { w: 3, color: INK, seed: 2 });
    g.restore();
    // 宽景时一道朱砂小圈（“鹈鹕在此”）
    const ring = smooth(seg(u, 2.6, 2.9)) * (1 - smooth(seg(u, 3.7, 3.9)));
    if (ring > 0) {
      g.save();
      g.globalAlpha = ring * 0.85;
      g.strokeStyle = '#b3261e';
      g.lineWidth = 6 / z;
      g.beginPath();
      g.ellipse(pelX + 40, P0.y - 150, 330, 260, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    g.restore();
    tile(g, silk(), 0, 0, W, H, fx * z, 0.25, 'multiply');
    drawTitle(g, 4, u, 'ink', 90, 70, { seal: '溪山行旅' });
    void noise1;
  },
};
