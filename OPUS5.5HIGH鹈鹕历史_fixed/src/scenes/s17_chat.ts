// 17 早期聊天窗口（2000s）：虚构聊天软件里发来一张鹈鹕骑车动图（低帧数、256 色抖动）；强拍“窗口抖动”，顶部“对方正在输入…”
import type { Ctx } from '../kit/canvas';
import { makeCanvas, ctx2d, memo } from '../kit/canvas';
import { seg, smooth, easeInOut, TAU, lerp } from './_util';
import { drawPelican } from '../rig/pelican';
import { drawTitle } from '../kit/titlecard';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H, quant } from './common';

// 动图在桌面上的位置（16:9）
export const GIF = { x: 360, y: 250, w: 640, h: 360 };
const GW = 200;
const GH = 112;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function gifFrame(t: number) {
  const tq = quant(t, 8);
  const key = `gif-${tq.toFixed(3)}`;
  const c = memo('gif-buf', () => makeCanvas(GW, GH));
  const last = memo('gif-last', () => ({ k: '' }));
  if (last.k === key) return c;
  last.k = key;
  const g = ctx2d(c);
  g.save();
  g.setTransform(GW / W, 0, 0, GH / H, 0, 0);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#9fd8ff');
  gr.addColorStop(1, '#fff6d8');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const cam = tq * 300;
  g.fillStyle = '#ffffff';
  for (let i = -1; i < 5; i++) {
    const x = i * 500 - ((cam * 0.3) % 500);
    g.beginPath();
    g.ellipse(x + 200, 200, 120, 50, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = '#6ac04a';
  g.fillRect(0, P0.y + 4, W, H);
  g.fillStyle = '#4a9a3a';
  for (let i = 0; i < 30; i++) g.fillRect(((i * 90 - cam) % 2700 + 2700) % 2700 - 100, P0.y + 30, 40, 14);
  const p = stdPose(tq, 300);
  g.translate(P0.x, P0.y);
  g.scale(K0, K0);
  drawPelican(g, p, {
    body: '#ffffff', wing: '#c8d0e0', neck: '#ffffff', head: '#ffffff', beak: '#ffc23a', pouch: '#ff9a4a', tail: '#9aa4b8',
    leg: '#ff7a2a', foot: '#ff7a2a', frame: '#e8203a', tire: '#202020', spoke: '#808080', spokes: 4, hub: '#202020', saddle: '#202020',
    stroke: '#202020', lw: 6, frameW: 9, tireW: 10, spokeW: 3, legW: 8, eye: 'cute',
  });
  g.restore();
  g.save();
  g.font = font(16, F.sans, 900);
  g.fillStyle = '#ff2a6a';
  g.fillText('LOL', 8, 18);
  g.restore();
  // 256 色（3-3-2）+ 有序抖动
  const img = g.getImageData(0, 0, GW, GH);
  const d = img.data;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = (y * GW + x) * 4;
    const th = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5);
    const q = (v: number, levels: number) => Math.max(0, Math.min(levels - 1, Math.round((v / 255) * (levels - 1) + th))) * (255 / (levels - 1));
    d[i] = q(d[i], 8);
    d[i + 1] = q(d[i + 1], 8);
    d[i + 2] = q(d[i + 2], 4);
  }
  g.putImageData(img, 0, 0);
  return c;
}

function winBtn(g: Ctx, x: number, y: number, kind: number) {
  g.fillStyle = kind === 2 ? '#e0503a' : '#4a7ad8';
  g.beginPath();
  g.roundRect(x, y, 30, 26, 4);
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 2.5;
  g.beginPath();
  if (kind === 0) {
    g.moveTo(x + 8, y + 18);
    g.lineTo(x + 22, y + 18);
  } else if (kind === 1) g.rect(x + 8, y + 7, 14, 12);
  else {
    g.moveTo(x + 9, y + 7);
    g.lineTo(x + 21, y + 19);
    g.moveTo(x + 21, y + 7);
    g.lineTo(x + 9, y + 19);
  }
  g.stroke();
}

export const chat: Scene = {
  key: 'chat',
  render(g, u, t) {
    // 相机：开头/结尾推进到动图里（鹈鹕在标准位置），中间拉开看到整个桌面
    const out = easeInOut(seg(u, 0.25, 1.35)) * (1 - easeInOut(seg(u, 4.85, 5.85)));
    const zFull = W / GIF.w;
    const z = lerp(zFull, 1, out);
    const fx = lerp(GIF.x, 0, out);
    const fy = lerp(GIF.y, 0, out);
    // 窗口抖动（强拍 u=2.0）
    const nud = u > 2.0 && u < 2.6 ? Math.exp(-(u - 2.0) * 6) : 0;
    const sx = Math.sin(u * 90) * 18 * nud;
    const sy = Math.cos(u * 70) * 10 * nud;
    g.save();
    g.scale(z, z);
    g.translate(-fx, -fy);
    // 桌面（原创风景壁纸）
    const sk = g.createLinearGradient(0, 0, 0, H);
    sk.addColorStop(0, '#3a7ad8');
    sk.addColorStop(0.6, '#9cd0f4');
    sk.addColorStop(1, '#d8f0ff');
    g.fillStyle = sk;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#5aa83a';
    g.beginPath();
    g.moveTo(0, 760);
    g.quadraticCurveTo(600, 560, 1200, 700);
    g.quadraticCurveTo(1500, 760, W, 640);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.fill();
    // 任务栏
    const tb = g.createLinearGradient(0, H - 52, 0, H);
    tb.addColorStop(0, '#3a6ad0');
    tb.addColorStop(1, '#1e48a8');
    g.fillStyle = tb;
    g.fillRect(0, H - 52, W, 52);
    g.fillStyle = '#3aa83a';
    g.beginPath();
    g.roundRect(0, H - 52, 150, 52, [0, 18, 18, 0]);
    g.fill();
    g.fillStyle = '#fff';
    g.font = font(26, F.sans, 900, 'italic');
    g.fillText('开始', 40, H - 16);
    g.font = font(22, F.sans, 500);
    g.fillText('13:37', W - 90, H - 18);
    // 聊天窗口
    g.save();
    g.translate(sx, sy);
    const X = 240;
    const Y = 60;
    const WW = 1260;
    const HH = 820;
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(X + 10, Y + 12, WW, HH);
    g.fillStyle = '#ece9d8';
    g.fillRect(X, Y, WW, HH);
    const tg = g.createLinearGradient(0, Y, 0, Y + 44);
    tg.addColorStop(0, '#5a8ef0');
    tg.addColorStop(1, '#1e56c8');
    g.fillStyle = tg;
    g.beginPath();
    g.roundRect(X, Y, WW, 44, [10, 10, 0, 0]);
    g.fill();
    g.fillStyle = '#fff';
    g.font = font(22, F.sans, 700);
    g.fillText('与 鹈鹕本鹕 聊天中 - 鹈信 2005', X + 56, Y + 30);
    g.fillStyle = '#ffd23a';
    g.beginPath();
    g.arc(X + 28, Y + 22, 12, 0, TAU);
    g.fill();
    winBtn(g, X + WW - 110, Y + 9, 0);
    winBtn(g, X + WW - 76, Y + 9, 1);
    winBtn(g, X + WW - 42, Y + 9, 2);
    g.fillStyle = '#222';
    g.font = font(19, F.sans, 500);
    ['文件(F)', '编辑(E)', '查看(V)', '动作(A)', '帮助(H)'].forEach((m, i) => g.fillText(m, X + 16 + i * 96, Y + 72));
    // 对方正在输入…
    const typing = u > 2.55 && u < 4.4;
    g.fillStyle = '#4a4a4a';
    g.font = font(20, F.sans, 500);
    if (typing) g.fillText('对方正在输入' + '.'.repeat(1 + (Math.floor(u * 4) % 3)), X + 20, Y + 104);
    // 历史面板
    g.fillStyle = '#fff';
    g.fillRect(X + 16, Y + 116, 880, 520);
    g.strokeStyle = '#7f9db9';
    g.lineWidth = 1.5;
    g.strokeRect(X + 16, Y + 116, 880, 520);
    g.font = font(20, F.sans, 700);
    g.fillStyle = '#1e56c8';
    g.fillText('鹈鹕本鹕 (12:01:07):', X + 30, Y + 146);
    g.fillStyle = '#111';
    g.font = font(22, F.sans, 500);
    g.fillText('给你看个好东西 (^_^)', X + 44, Y + 176);
    // 动图本体
    const gif = gifFrame(t);
    g.imageSmoothingEnabled = false;
    g.drawImage(gif, GIF.x, GIF.y, GIF.w, GIF.h);
    g.imageSmoothingEnabled = true;
    g.strokeStyle = '#7f9db9';
    g.strokeRect(GIF.x, GIF.y, GIF.w, GIF.h);
    if (u > 2.0) {
      g.fillStyle = '#c03030';
      g.font = font(20, F.sans, 700);
      g.fillText('鹈鹕本鹕 给您发送了一个窗口抖动。', X + 30, Y + 590);
    }
    if (u > 3.2) {
      g.fillStyle = '#2a8a2a';
      g.font = font(20, F.sans, 700);
      g.fillText('我 (12:01:21):', X + 30, Y + 622);
      g.fillStyle = '#111';
      g.font = font(22, F.sans, 500);
      g.fillText('哈哈哈哈哈 它怎么够得着脚踏 :D', X + 190, Y + 622);
    }
    // 头像
    g.fillStyle = '#fff';
    g.fillRect(X + 920, Y + 116, 320, 300);
    g.strokeRect(X + 920, Y + 116, 320, 300);
    const ga = gifFrame(t);
    g.imageSmoothingEnabled = false;
    g.drawImage(ga, 60, 40, 80, 80, X + 940, Y + 136, 280, 260);
    g.imageSmoothingEnabled = true;
    g.fillStyle = '#ece9d8';
    g.fillRect(X + 920, Y + 440, 320, 300);
    g.strokeRect(X + 920, Y + 440, 320, 300);
    g.fillStyle = '#8ab0e0';
    g.beginPath();
    g.arc(X + 1080, Y + 560, 70, 0, TAU);
    g.fill();
    g.fillRect(X + 990, Y + 640, 180, 90);
    // 输入区与按钮
    g.fillStyle = '#dde6f4';
    g.fillRect(X + 16, Y + 650, 880, 36);
    g.fillStyle = '#222';
    g.font = font(18, F.sans, 500);
    ['A 字体', ':) 表情', '抖一抖', '图片'].forEach((m, i) => g.fillText(m, X + 30 + i * 120, Y + 675));
    g.fillStyle = '#fff';
    g.fillRect(X + 16, Y + 690, 760, 110);
    g.strokeRect(X + 16, Y + 690, 760, 110);
    if (u > 4.4) {
      g.fillStyle = '#111';
      g.font = font(22, F.sans, 500);
      g.fillText('这是第 17 个时代了吧' + (Math.floor(u * 3) % 2 ? '|' : ''), X + 30, Y + 726);
    }
    g.fillStyle = '#f4f2e8';
    g.beginPath();
    g.roundRect(X + 790, Y + 720, 106, 50, 6);
    g.fill();
    g.stroke();
    g.fillStyle = '#111';
    g.font = font(22, F.sans, 700);
    g.fillText('发送(S)', X + 800, Y + 754);
    g.restore();
    g.restore();
    // 标题卡：右下角系统通知
    drawTitle(g, 16, u, 'chat', W - 520, 690);
    void smooth;
  },
};
