// 20 代码美学（2020s，大模型时代）：深色编辑器，SVG 代码逐行写出，鹈鹕被一笔笔画出来——全片最精致的一份答卷
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { seg, smooth, easeInOut, TAU, lerp, clamp } from './_util';
import { type Pose, bodyPoly, wingPoly, neckPoly, headPoly, beakPoly, pouchPoly, tailPoly, framePaths, footPoly, drawEye } from '../rig/pelican';
import { ellipsePts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H } from './common';

export const PREV = { x: 1010, y: 96, w: 720, h: 405 };

const CODE: string[] = [
  '<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">',
  '  <defs>',
  '    <linearGradient id="plume" x1="0" y1="0" x2="0" y2="1">',
  '      <stop offset="0" stop-color="#ffffff"/>',
  '      <stop offset="1" stop-color="#d9e2f0"/>',
  '    </linearGradient>',
  '  </defs>',
  '  <!-- 阴影：先让它落地 -->',
  '  <ellipse class="shadow" cx="500" cy="802" rx="190" ry="14"/>',
  '  <!-- 车轮：一圈两拍 -->',
  '  <circle class="wheel" cx="404" cy="742" r="58"/>',
  '  <circle class="wheel" cx="598" cy="742" r="58"/>',
  '  <path class="frame" d="M404 742 L492 750 L462 654 Z"/>',
  '  <path class="leg" d="M458 622 L520 700 L514 772"/>',
  '  <path class="tail" d="M410 566 L370 560 L374 584 Z"/>',
  '  <ellipse class="body" cx="478" cy="580" rx="76" ry="51"/>',
  '  <path class="wing" d="M428 562 C474 534 528 550 588 614"/>',
  '  <path class="neck" d="M530 554 C580 538 506 494 546 464"/>',
  '  <circle class="head" cx="552" cy="460" r="21"/>',
  '  <path class="pouch" d="M570 467 Q650 516 708 488"/>',
  '  <path class="beak" d="M566 446 L714 478 L724 484 Z"/>',
  '  <circle class="eye" cx="560" cy="455" r="3.6"/>',
  '  <!-- 第 20 份答卷 -->',
  '</svg>',
];
// 每个部件在第几行写完后“精修”
const PART_LINE: Record<string, number> = { shadow: 8, wheel: 11, frame: 12, leg: 13, tail: 14, body: 15, wing: 16, neck: 17, head: 18, pouch: 19, beak: 20, eye: 21, gloss: 22 };
const CPS = 260;
const T0 = 0.55;
const lineEnds: number[] = [];
{
  let acc = 0;
  for (const l of CODE) {
    acc += l.length + 1;
    lineEnds.push(acc);
  }
}
const lineDoneAt = (i: number) => T0 + lineEnds[i] / CPS;
const partR = (u: number, k: string) => smooth(seg(u, lineDoneAt(PART_LINE[k]), lineDoneAt(PART_LINE[k]) + 0.35));

function tokens(line: string): [string, string][] {
  const out: [string, string][] = [];
  const re = /(<!--.*?-->|"[^"]*"|<\/?[a-zA-Z]+|[a-zA-Z-]+(?==)|\/?>)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push([line.slice(last, m.index), '#c8d0e0']);
    const s = m[0];
    const c = s.startsWith('<!--') ? '#6a7390' : s.startsWith('"') ? '#a8e07a' : s.startsWith('<') || s.endsWith('>') ? '#ff7ab6' : '#8fd3ff';
    out.push([s, c]);
    last = m.index + s.length;
  }
  if (last < line.length) out.push([line.slice(last), '#c8d0e0']);
  return out;
}

function lg(g: Ctx, y0: number, y1: number, stops: [number, string][]) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
}

// 最精致的鹈鹕：线框 → 渐变填色 → 高光
export function refinedPelican(g: Ctx, p: Pose, u: number, all = false) {
  const R = (k: string) => (all ? 1 : partR(u, k));
  const wire = '#5ad8ff';
  const ink = '#1d2433';
  const shape = (pts: V[], fill: string | CanvasGradient, k: string, lw = 2.2) => {
    const r = R(k);
    g.save();
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const q of pts) g.lineTo(q[0], q[1]);
    g.closePath();
    if (r > 0) {
      g.globalAlpha = r;
      g.fillStyle = fill;
      g.fill();
    }
    g.globalAlpha = 1;
    g.strokeStyle = r > 0.5 ? ink : wire;
    g.lineWidth = r > 0.5 ? lw : 1.4;
    g.stroke();
    g.restore();
  };
  const line = (pts: V[], w: number, col: string, k: string) => {
    const r = R(k);
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = r > 0.5 ? col : wire;
    g.lineWidth = lerp(1.4, w, r);
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const q of pts) g.lineTo(q[0], q[1]);
    g.stroke();
    g.restore();
  };
  // 地面阴影
  const rs = R('shadow');
  if (rs > 0) {
    const sh = g.createRadialGradient(0, 2, 10, 0, 2, 200);
    sh.addColorStop(0, `rgba(0,0,0,${0.45 * rs})`);
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.beginPath();
    g.ellipse(0, 2, 200, 16, 0, 0, TAU);
    g.fill();
  }
  line([p.hip, p.kneeF, p.footF], 7, '#d0703a', 'leg');
  for (const c of [p.rear, p.front]) {
    const r = R('wheel');
    line(ellipsePts(c[0], c[1], p.R, p.R, 0, 40), 8, '#232a3a', 'wheel');
    if (r > 0.3) {
      g.save();
      g.globalAlpha = r;
      g.strokeStyle = '#8aa0c0';
      g.lineWidth = 1.2;
      for (let s = 0; s < 16; s++) {
        const a = p.wheelA + (s / 16) * TAU;
        g.beginPath();
        g.moveTo(c[0] + Math.cos(a) * 6, c[1] + Math.sin(a) * 6);
        g.lineTo(c[0] + Math.cos(a + 0.3) * p.R * 0.9, c[1] + Math.sin(a + 0.3) * p.R * 0.9);
        g.stroke();
      }
      g.strokeStyle = 'rgba(255,255,255,0.35)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(c[0], c[1], p.R - 1, -2.6, -1.6);
      g.stroke();
      g.fillStyle = '#e8eef8';
      g.beginPath();
      g.arc(c[0], c[1], 5, 0, TAU);
      g.fill();
      g.restore();
    }
  }
  for (const fp of framePaths(p)) line(fp, 6.5, '#2ab8a8', 'frame');
  line([p.pedalF, p.bb, p.pedalN], 4, '#3a4458', 'frame');
  shape(p.saddle, '#2a3040', 'frame', 1.6);
  shape(tailPoly(p), lg(g, -240, -205, [[0, '#c9d4e6'], [1, '#8a98b4']]), 'tail');
  shape(bodyPoly(p), lg(g, -272, -168, [[0, '#ffffff'], [0.6, '#eef2f8'], [1, '#c8d2e4']]), 'body');
  line([p.hip, p.kneeN, p.footN], 7, '#f08a4a', 'leg');
  shape(footPoly(p.footN), '#f08a4a', 'leg', 1.4);
  shape(wingPoly(p), lg(g, -266, -186, [[0, '#f4f7fc'], [0.5, '#d4dcea'], [1, '#9eacc6']]), 'wing');
  if (R('wing') > 0.5) {
    g.save();
    g.globalAlpha = R('wing');
    g.strokeStyle = 'rgba(80,96,130,0.5)';
    g.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(-40 + i * 18, -238 + i * 2);
      g.quadraticCurveTo(-10 + i * 18, -222, 10 + i * 18, -206);
      g.stroke();
    }
    g.restore();
  }
  shape(neckPoly(p), lg(g, -340, -240, [[0, '#ffffff'], [1, '#dde4f0']]), 'neck');
  shape(headPoly(p), lg(g, -362, -318, [[0, '#ffffff'], [1, '#e2e8f2']]), 'head');
  shape(pouchPoly(p), lg(g, -330, -282, [[0, '#ffb070'], [1, '#e8743a']]), 'pouch');
  shape(beakPoly(p), lg(g, -356, -308, [[0, '#ffe08a'], [1, '#f2a83a']]), 'beak');
  if (R('eye') > 0.3) drawEye(g, p, 'cute', '#1d2433');
  // 高光
  const rg = R('gloss');
  if (rg > 0) {
    g.save();
    g.globalAlpha = rg * 0.8;
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath();
    g.ellipse(p.body.c[0] + 10, p.body.c[1] - 32, 30, 8, -0.2, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(p.head[0] - 4, p.head[1] - 12, 7, 3, -0.4, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.8)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(80, -350 + p.bob);
    g.lineTo(200, -324 + p.bob);
    g.stroke();
    g.restore();
  }
}

export const code: Scene = {
  key: 'code',
  render(g, u, t) {
    const out = easeInOut(seg(u, 0.25, 1.35)) * (1 - easeInOut(seg(u, 4.9, 5.85)));
    const zFull = W / PREV.w;
    const z = lerp(zFull, 1, out);
    const fx = lerp(PREV.x, 0, out);
    const fy = lerp(PREV.y, 0, out);
    g.save();
    g.scale(z, z);
    g.translate(-fx, -fy);
    // 编辑器外壳
    g.fillStyle = '#0d0f15';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#12151d';
    g.fillRect(0, 0, 60, H);
    g.fillStyle = '#151924';
    g.fillRect(60, 0, 230, H);
    g.fillStyle = '#7f8aa6';
    g.font = font(16, F.sans, 700);
    g.fillText('资源管理器', 80, 40);
    g.font = font(18, F.mono, 400);
    ['▾ pelican-test', '   pelican.svg', '   bicycle.ts', '   history/', '   README.md'].forEach((f, i) => {
      g.fillStyle = i === 1 ? '#e6edf7' : '#8a94ac';
      if (i === 1) {
        g.fillStyle = 'rgba(90,150,255,0.18)';
        g.fillRect(60, 56 + i * 32, 230, 30);
        g.fillStyle = '#e6edf7';
      }
      g.fillText(f, 72, 78 + i * 32);
    });
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i === 0 ? '#c8d4f0' : '#4a5470';
      g.fillRect(18, 24 + i * 58, 24, 24);
    }
    // 标签栏
    g.fillStyle = '#10131a';
    g.fillRect(290, 0, 710, 44);
    g.fillStyle = '#0d0f15';
    g.fillRect(290, 0, 170, 44);
    g.fillStyle = '#ff7ab6';
    g.fillRect(290, 0, 170, 2);
    g.fillStyle = '#e6edf7';
    g.font = font(17, F.mono, 500);
    g.fillText('pelican.svg', 312, 28);
    // 代码
    const typed = Math.max(0, (u - T0) * CPS);
    let acc = 0;
    const LH = 31;
    g.font = font(17, F.mono, 400);
    let cur: [number, number] = [0, 0];
    for (let i = 0; i < CODE.length; i++) {
      const y = 82 + i * LH;
      g.fillStyle = '#3a4258';
      g.textAlign = 'right';
      g.fillText(String(i + 1), 338, y);
      g.textAlign = 'left';
      const n = clamp(typed - acc, 0, CODE[i].length);
      acc += CODE[i].length + 1;
      if (n <= 0) continue;
      let x = 356;
      let left = n;
      for (const [s, c] of tokens(CODE[i])) {
        if (left <= 0) break;
        const part = s.slice(0, left);
        g.fillStyle = c;
        g.fillText(part, x, y);
        x += g.measureText(part).width;
        left -= s.length;
      }
      cur = [x, y];
    }
    if (Math.floor(t * 2.5) % 2 === 0 || typed < acc) {
      g.fillStyle = '#e6edf7';
      g.fillRect(cur[0] + 2, cur[1] - 17, 2, 22);
    }
    // 预览面板
    g.fillStyle = '#10131a';
    g.fillRect(PREV.x - 10, 0, W - PREV.x + 10, 44);
    g.fillStyle = '#8a94ac';
    g.font = font(17, F.sans, 600);
    g.fillText('预览 · pelican.svg  ·  100%', PREV.x + 8, 28);
    g.save();
    g.beginPath();
    g.rect(PREV.x, PREV.y, PREV.w, PREV.h);
    g.clip();
    g.translate(PREV.x, PREV.y);
    g.scale(PREV.w / W, PREV.h / H);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1b2030');
    bg.addColorStop(1, '#121620');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(120,150,220,0.08)';
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x < W; x += 60) {
      g.moveTo(x, 0);
      g.lineTo(x, H);
    }
    for (let y = 0; y < H; y += 60) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
    g.stroke();
    // 地平线
    g.strokeStyle = 'rgba(160,190,255,0.35)';
    g.lineWidth = 2;
    g.setLineDash([16, 14]);
    g.lineDashOffset = u * 260;
    g.beginPath();
    g.moveTo(0, P0.y + 6);
    g.lineTo(W, P0.y + 6);
    g.stroke();
    g.setLineDash([]);
    const p = stdPose(t, 260);
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    refinedPelican(g, p, u);
    g.restore();
    // 第 2 小节：精修扫光
    const sw = seg(u, 2.0, 2.6);
    if (sw > 0 && sw < 1) {
      const x = lerp(-300, W + 300, sw);
      const gr = g.createLinearGradient(x - 200, 0, x + 200, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(0.5, 'rgba(255,255,255,0.22)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    }
    g.restore();
    g.strokeStyle = 'rgba(140,170,255,0.25)';
    g.lineWidth = 1.5;
    g.strokeRect(PREV.x, PREV.y, PREV.w, PREV.h);
    // AI 对话面板（“鹈鹕骑自行车”正是大模型时代的经典测试题）
    const cx = PREV.x;
    const cy = 530;
    g.fillStyle = '#121620';
    g.beginPath();
    g.roundRect(cx, cy, PREV.w, 400, 12);
    g.fill();
    g.fillStyle = '#7f8aa6';
    g.font = font(16, F.sans, 700);
    g.fillText('助手', cx + 20, cy + 32);
    const bubble = (y: number, text: string, me: boolean, a: number, typedN = 999) => {
      if (a <= 0) return;
      g.save();
      g.globalAlpha = a;
      g.font = font(21, F.sans, 500);
      const s = text.slice(0, typedN);
      const w = Math.min(PREV.w - 60, g.measureText(text).width + 36);
      const x = me ? cx + PREV.w - 20 - w : cx + 20;
      g.fillStyle = me ? '#2a5ad8' : '#1e2433';
      g.beginPath();
      g.roundRect(x, y, w, 46, 14);
      g.fill();
      g.fillStyle = '#eef3fb';
      g.fillText(s, x + 18, y + 30);
      g.restore();
    };
    bubble(cy + 56, '画一只骑自行车的鹈鹕（SVG）', true, smooth(seg(u, 0.2, 0.45)));
    bubble(cy + 118, '好的，这是第 20 份答卷。', false, smooth(seg(u, 0.7, 0.9)), Math.floor((u - 0.7) * 30));
    bubble(cy + 180, '再精致一点。', true, smooth(seg(u, 1.95, 2.15)));
    bubble(cy + 242, '已加入渐变、阴影、高光，以及一点点自信。', false, smooth(seg(u, 2.45, 2.65)), Math.floor((u - 2.45) * 26));
    bubble(cy + 304, '✓ pelican.svg 已保存', false, smooth(seg(u, 4.2, 4.4)));
    // 状态栏
    g.fillStyle = '#2a5ad8';
    g.fillRect(0, H - 30, W, 30);
    g.fillStyle = '#fff';
    g.font = font(16, F.mono, 500);
    g.fillText('⎇ main   ✓ 0 problems', 16, H - 9);
    g.fillText(`Ln ${Math.min(CODE.length, Math.floor(typed / 40) + 1)}, Col 7   UTF-8   SVG`, W - 360, H - 9);
    g.restore();
    drawTitle(g, 19, u, 'code', 330, 796);
  },
};
