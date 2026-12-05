// Outro：新闻发布会（12 秒）。展墙 7×3，前 20 格定格各时代鹈鹕，第 21 格是空着的发布会席位
import type { Ctx } from '../kit/canvas';
import { makeCanvas, ctx2d, memo } from '../kit/canvas';
import { seg, smooth, easeInOut, lerp, TAU, clamp, rng } from '../kit/math';
import { F, font } from '../kit/fonts';
import { W, H, N_SCENES, sceneStart, P0 } from '../beat/timeline';
import { SCENES } from '../scenes';
import { pose } from '../rig/pelican';
import { refinedPelican } from '../scenes/s20_code';

const GAP = 16;
const WALLW = W * 0.9;
export const CW = (WALLW - GAP * 6) / 7;
export const CH = (CW * 9) / 16;
const X0 = (W - WALLW) / 2;
const Y0 = 236;
export const cellRect = (i: number) => {
  const r = Math.floor(i / 7);
  const c = i % 7;
  return { x: X0 + c * (CW + GAP), y: Y0 + r * (CH + GAP), w: CW, h: CH };
};
export const THUMB_U = (i: number) => (i === N_SCENES - 1 ? 6.0 : 3.05);

const TW = 640;
const TH = 360;
export function thumb(i: number) {
  return memo(`thumb-${i}`, () => {
    const c = makeCanvas(TW, TH);
    const g = ctx2d(c);
    g.setTransform(TW / W, 0, 0, TH / H, 0, 0);
    const u = THUMB_U(i);
    SCENES[i].render(g, u, sceneStart(i) + u);
    return c;
  });
}
export function warmThumbs(onStep?: (i: number) => void) {
  for (let i = 0; i < N_SCENES; i++) {
    thumb(i);
    onStep?.(i);
  }
}

// 发布会席位（在 W×H 设计空间内绘制，镜头推近时依旧清晰）
export function pressRoom(g: Ctx, u: number) {
  // 背景板
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1c2c4c');
  bg.addColorStop(1, '#0e1628');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.save();
  g.globalAlpha = 0.22;
  g.strokeStyle = '#c8d4f0';
  g.fillStyle = '#c8d4f0';
  g.lineWidth = 3;
  g.font = font(26, F.serif, 700);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
    const x = 90 + c * 230 + (r % 2) * 115;
    const y = 90 + r * 150;
    g.beginPath();
    g.arc(x - 30, y, 22, 0, TAU);
    g.arc(x + 30, y, 22, 0, TAU);
    g.stroke();
    g.fillText('鹈鹕测试', x - 52, y + 60);
  }
  g.restore();
  // 空椅子
  g.fillStyle = '#16181e';
  g.beginPath();
  g.roundRect(W / 2 - 150, 250, 300, 420, 40);
  g.fill();
  const chg = g.createLinearGradient(W / 2 - 150, 0, W / 2 + 150, 0);
  chg.addColorStop(0, 'rgba(255,255,255,0.0)');
  chg.addColorStop(0.3, 'rgba(255,255,255,0.10)');
  chg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = chg;
  g.beginPath();
  g.roundRect(W / 2 - 150, 250, 300, 420, 40);
  g.fill();
  // 鹈鹕从席位后方一闪而过（头也不回）
  const z = seg(u, 10.45, 10.85);
  if (z > 0 && z < 1) {
    const x = lerp(-500, W + 500, z);
    for (let k = 6; k >= 0; k--) {
      g.save();
      g.globalAlpha = k === 0 ? 1 : 0.12;
      g.translate(x - k * 50, 660);
      g.scale(0.95, 0.95);
      refinedPelican(g, pose(125 + u, { wheel: u * 40 }), 99, true);
      g.restore();
    }
  }
  // 桌子
  g.fillStyle = '#e8e6e0';
  g.fillRect(260, 640, W - 520, 40);
  const sk = g.createLinearGradient(0, 680, 0, H);
  sk.addColorStop(0, '#f2f0ea');
  sk.addColorStop(1, '#bcb8ae');
  g.fillStyle = sk;
  g.fillRect(280, 680, W - 560, H - 680);
  g.strokeStyle = 'rgba(0,0,0,0.12)';
  g.lineWidth = 2;
  for (let x = 320; x < W - 300; x += 46) {
    g.beginPath();
    g.moveTo(x, 690);
    g.lineTo(x + 6, H);
    g.stroke();
  }
  // 麦克风（无任何标志）
  const mics = ['#2a2a2e', '#b83a3a', '#3a5aa8', '#4a4a50', '#2a8a6a', '#d8d8d8', '#6a4aa8', '#1a1a1a'];
  mics.forEach((c, k) => {
    const bx = W / 2 - 330 + k * 94;
    const tx = W / 2 - 245 + k * 70;
    const ty = 560 + Math.abs(k - 3.5) * 6;
    g.strokeStyle = '#222';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(bx, 640);
    g.quadraticCurveTo(bx, 600, tx, ty + 22);
    g.stroke();
    g.fillStyle = '#111';
    g.beginPath();
    g.ellipse(bx, 640, 26, 8, 0, 0, TAU);
    g.fill();
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(tx, ty, 15, 22, (k - 3.5) * 0.08, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath();
    g.ellipse(tx - 5, ty - 7, 4, 8, 0, 0, TAU);
    g.fill();
  });
  // 水杯与瓶
  g.fillStyle = 'rgba(200,230,255,0.5)';
  g.fillRect(W / 2 + 330, 560, 40, 80);
  g.fillStyle = 'rgba(180,220,255,0.35)';
  g.fillRect(W / 2 + 390, 520, 36, 120);
  // 席卡
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(W / 2 - 190, 640);
  g.lineTo(W / 2 + 190, 640);
  g.lineTo(W / 2 + 170, 560);
  g.lineTo(W / 2 - 170, 560);
  g.closePath();
  g.fill();
  g.strokeStyle = '#999';
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#111';
  g.font = font(54, F.serif, 900);
  g.textAlign = 'center';
  g.fillText('鹈鹕（本人）', W / 2, 622);
  g.textAlign = 'left';
}

export function renderOutro(g: Ctx, u: number) {
  // 镜头：第 1 小节从第 20 格全屏拉远 → 全景 → 推向第 21 格
  const c20 = cellRect(19);
  const c21 = cellRect(20);
  const zo = easeInOut(seg(u, 0.0, 1.8));
  const zi = easeInOut(seg(u, 4.0, 7.6));
  let z: number;
  let fx: number;
  let fy: number;
  const fullZ = W / CW;
  if (u < 4.0) {
    z = Math.exp(lerp(Math.log(fullZ), 0, zo));
    const k = (fullZ - z) / (fullZ - 1 || 1);
    fx = lerp(c20.x, 0, k);
    fy = lerp(c20.y, 0, k);
  } else {
    const zT = (0.66 * W) / CW;
    z = Math.exp(lerp(0, Math.log(zT), zi));
    const k = (z - 1) / (zT - 1);
    const tx = c21.x + c21.w / 2 - W / 2 / zT;
    const ty = c21.y + c21.h / 2 - (H * 0.42) / zT;
    fx = lerp(0, tx, k);
    fy = lerp(0, ty, k);
  }
  g.save();
  g.scale(z, z);
  g.translate(-fx, -fy);
  // 展墙
  const wg = g.createLinearGradient(0, 0, 0, H);
  wg.addColorStop(0, '#2a2620');
  wg.addColorStop(0.5, '#3a352c');
  wg.addColorStop(1, '#1e1b16');
  g.fillStyle = wg;
  g.fillRect(-W, -H, W * 3, H * 3);
  for (let i = 0; i < 21; i++) {
    const r = cellRect(i);
    const sp = g.createRadialGradient(r.x + r.w / 2, r.y - 30, 10, r.x + r.w / 2, r.y + r.h / 2, r.w);
    sp.addColorStop(0, 'rgba(255,236,200,0.20)');
    sp.addColorStop(1, 'rgba(255,236,200,0)');
    g.fillStyle = sp;
    g.fillRect(r.x - 40, r.y - 60, r.w + 80, r.h + 100);
  }
  for (let i = 0; i < 21; i++) {
    const r = cellRect(i);
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(r.x + 3, r.y + 5, r.w, r.h);
    if (i < 20) g.drawImage(thumb(i), r.x, r.y, r.w, r.h);
    else {
      g.save();
      g.beginPath();
      g.rect(r.x, r.y, r.w, r.h);
      g.clip();
      g.translate(r.x, r.y);
      g.scale(r.w / W, r.h / H);
      pressRoom(g, u);
      // 闪光灯（强拍）
      for (const ft of [6.0, 6.5, 7.0, 7.25]) {
        const f = u > ft ? Math.exp(-(u - ft) * 14) : 0;
        if (f > 0.01) {
          const rr = rng(Math.floor(ft * 100));
          const fxp = 200 + rr() * (W - 400);
          const fyp = 650 + rr() * 300;
          const fg = g.createRadialGradient(fxp, fyp, 4, fxp, fyp, 900);
          fg.addColorStop(0, `rgba(255,255,255,${f})`);
          fg.addColorStop(0.15, `rgba(255,255,255,${f * 0.6})`);
          fg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = fg;
          g.fillRect(0, 0, W, H);
        }
      }
      g.restore();
    }
    g.strokeStyle = i === 20 ? '#c8a860' : '#14120e';
    g.lineWidth = 3;
    g.strokeRect(r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3);
    g.fillStyle = 'rgba(230,220,200,0.55)';
    g.font = font(13, F.serif, 700);
    g.fillText(i < 20 ? String(i + 1).padStart(2, '0') : '21 · 待提交', r.x, r.y + r.h + 14);
  }
  g.restore();
  // 全屏闪光余波
  for (const ft of [6.0, 6.5, 7.0, 7.25]) {
    const f = u > ft ? Math.exp(-(u - ft) * 18) : 0;
    if (f > 0.01) {
      g.fillStyle = `rgba(255,255,255,${f * 0.35})`;
      g.fillRect(0, 0, W, H);
    }
  }
  // 字幕（下方居中）
  const cap = (s: string, a: number) => {
    if (a <= 0) return;
    g.save();
    g.globalAlpha = a;
    g.font = font(46, F.serif, 900);
    g.textAlign = 'center';
    const w = g.measureText(s).width;
    g.fillStyle = 'rgba(0,0,0,0.55)';
    g.fillRect(W / 2 - w / 2 - 30, 856, w + 60, 76);
    g.fillStyle = '#f4ecd8';
    g.fillText(s, W / 2, 910);
    g.restore();
  };
  cap('截至目前，人类共提交了 20 份答卷。', smooth(seg(u, 1.4, 1.9)) * (1 - smooth(seg(u, 4.6, 5.1))));
  cap('鹈鹕本人对此尚未发表评论。', smooth(seg(u, 8.0, 8.4)));
  void clamp;
  void P0;
}
