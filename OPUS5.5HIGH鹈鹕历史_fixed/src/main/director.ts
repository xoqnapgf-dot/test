// 主调度：版块切换、“穿过画框”转场、过框推镜、14→15 特殊“通电”转场
import type { Ctx } from '../kit/canvas';
import { makeCanvas, ctx2d } from '../kit/canvas';
import { seg, easeIn, easeOut, bump, clamp, lerp, TAU } from '../kit/math';
import { W, H, P0, INTRO, SCENE_LEN, N_SCENES, OUTRO_START, sceneStart, TOTAL } from '../beat/timeline';
import { SCENES } from '../scenes';
import { renderIntro } from './intro';
import { renderOutro } from './outro';
import { CRT, drawCRTBezel } from '../scenes/s15_scope';

const PRE = 0.75; // 画框提前出现
const POST = 0.32; // 过框后画框扩出屏幕
const ANCHOR = { x: 1300, y: 780 };
const S_START = 0.1;
const S_CROSS = 1 - P0.x / ANCHOR.x; // 画框左缘恰好经过鹈鹕时的比例

let overlay: HTMLCanvasElement | null = null;

// 每个版块的画框样式（外框色带，由内到外）
const FRAMES: { bands: [string, number][]; kind?: string }[] = [
  { bands: [['#5a2a14', 0.3], ['#a8643a', 0.5], ['#6a3a1c', 0.2]], kind: 'stone' },
  { bands: [['#1d1a14', 0.12], ['#2f5e8c', 0.25], ['#e2b54a', 0.2], ['#b8402a', 0.25], ['#1d1a14', 0.18]] },
  { bands: [['#ece6d8', 0.08], ['#0a0a0a', 0.3], ['#ece6d8', 0.06], ['#0a0a0a', 0.3], ['#e8e0cc', 0.26]] },
  { bands: [['#c8a860', 0.06], ['#2f4a5a', 0.5], ['#c8a860', 0.06], ['#d8ccb0', 0.38]], kind: 'mount' },
  { bands: [['#c8a860', 0.06], ['#3a4a3a', 0.5], ['#c8a860', 0.06], ['#d8ccb0', 0.38]], kind: 'mount' },
  { bands: [['#c8a860', 0.06], ['#5a3a2a', 0.5], ['#c8a860', 0.06], ['#d8ccb0', 0.38]], kind: 'mount' },
  { bands: [['#1b1610', 0.12], ['#a8321f', 0.4], ['#efe2c4', 0.48]] },
  { bands: [['#a8321f', 0.06], ['#22408a', 0.14], ['#d4af55', 0.5], ['#22408a', 0.1], ['#efe0b8', 0.2]] },
  { bands: [['#c8a860', 0.06], ['#4a4a44', 0.5], ['#c8a860', 0.06], ['#e0d6c0', 0.38]], kind: 'mount' },
  { bands: [['#1a0804', 0.3], ['#5a1208', 0.5], ['#1a0804', 0.2]] },
  { bands: [['#1c1a17', 0.06], ['#f2e8d0', 0.94]] },
  { bands: [['#3a2a10', 0.1], ['#d4a640', 0.3], ['#8a6420', 0.2], ['#f2d070', 0.2], ['#6a4a18', 0.2]], kind: 'gilt' },
  { bands: [['#3a2a10', 0.1], ['#c89a3a', 0.3], ['#7a5a1a', 0.2], ['#e8c868', 0.2], ['#5a3a10', 0.2]], kind: 'gilt' },
  { bands: [['#000', 1]], kind: 'film' },
  { bands: [['#1a1c1a', 1]] },
  { bands: [['#000', 0.2], ['#6a6a6a', 0.5], ['#3a3a3a', 0.3]] },
  { bands: [['#ece9d8', 0.2], ['#2f62c0', 0.8]], kind: 'window' },
  { bands: [['#3cf0ff', 0.18], ['#1a0640', 0.5], ['#ff3fd0', 0.32]], kind: 'neon' },
  { bands: [['#000', 0.75], ['#3a3a40', 0.25]], kind: 'phone' },
  { bands: [['#2a2f3d', 0.15], ['#151924', 0.85]], kind: 'editor' },
];

function drawFrame(g: Ctx, i: number, x: number, y: number, w: number, h: number, s: number) {
  const f = FRAMES[i];
  const T = 70 * s + 6;
  let o = 0;
  // 投影
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.beginPath();
  g.ellipse(x + w / 2, y + h + T * 0.6, w * 0.6, T * 0.5, 0, 0, TAU);
  g.fill();
  g.restore();
  for (const [c, fr] of f.bands) {
    const bw = T * fr;
    g.fillStyle = c;
    g.beginPath();
    g.rect(x - o - bw, y - o - bw, w + 2 * (o + bw), h + 2 * (o + bw));
    g.rect(x - o, y - o, w + 2 * o, h + 2 * o);
    g.fill('evenodd');
    o += bw;
  }
  const k = f.kind;
  if (k === 'film') {
    g.fillStyle = '#d8d4c8';
    const hs = Math.max(4, T * 0.22);
    for (let yy = y - T + hs; yy < y + h + T - hs; yy += hs * 2.2) {
      g.fillRect(x - T * 0.7, yy, hs, hs * 1.3);
      g.fillRect(x + w + T * 0.7 - hs, yy, hs, hs * 1.3);
    }
  } else if (k === 'gilt') {
    g.strokeStyle = 'rgba(255,240,180,0.6)';
    g.lineWidth = Math.max(1, T * 0.05);
    g.strokeRect(x - T * 0.55, y - T * 0.55, w + T * 1.1, h + T * 1.1);
  } else if (k === 'window') {
    g.fillStyle = '#e0503a';
    g.fillRect(x + w - T * 0.9, y - T * 0.75, T * 0.6, T * 0.5);
  } else if (k === 'neon') {
    g.save();
    g.shadowColor = '#ff3fd0';
    g.shadowBlur = T * 0.6;
    g.strokeStyle = '#ff7ae0';
    g.lineWidth = Math.max(1.5, T * 0.08);
    g.strokeRect(x - T, y - T, w + 2 * T, h + 2 * T);
    g.restore();
  } else if (k === 'editor') {
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, j) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x - T * 0.5 + T * 0.4 + j * T * 0.35, y - T * 0.5, T * 0.11, 0, TAU);
      g.fill();
    });
  } else if (k === 'mount') {
    g.strokeStyle = 'rgba(255,240,200,0.35)';
    g.lineWidth = Math.max(1, T * 0.02);
    for (let d = 0; d < 3; d++) g.strokeRect(x - T * (0.2 + d * 0.1), y - T * (0.2 + d * 0.1), w + T * (0.4 + d * 0.2), h + T * (0.4 + d * 0.2));
  } else if (k === 'stone') {
    g.fillStyle = 'rgba(40,16,6,0.4)';
    for (let j = 0; j < 30; j++) {
      const a = (j / 30) * TAU;
      g.beginPath();
      g.arc(x + w / 2 + Math.cos(a) * (w / 2 + T * 0.5), y + h / 2 + Math.sin(a) * (h / 2 + T * 0.5), T * 0.12, 0, TAU);
      g.fill();
    }
  }
}

function renderSection(g: Ctx, kind: 'intro' | 'scene' | 'outro', i: number, t: number) {
  if (kind === 'intro') renderIntro(g, t);
  else if (kind === 'outro') renderOutro(g, t - OUTRO_START);
  else {
    const u = t - sceneStart(i);
    SCENES[i].render(g, u, t);
  }
}

function baseTransform(g: Ctx, pw: number, t: number) {
  const s = pw / W;
  g.setTransform(s, 0, 0, s, 0, 0);
  // 过框推镜：每个版块边界处轻微推近
  let push = 0;
  for (let i = 0; i <= N_SCENES - 1; i++) push += bump(t - sceneStart(i), 0.24) * 0.05;
  if (push > 0.0005) {
    g.translate(P0.x, P0.y - 180);
    g.scale(1 + push, 1 + push);
    g.translate(-P0.x, -(P0.y - 180));
  }
}

export function renderAt(g: Ctx, tIn: number, pw: number, ph: number) {
  const t = clamp(tIn, 0, TOTAL - 1e-4);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#000';
  g.fillRect(0, 0, pw, ph);
  baseTransform(g, pw, t);
  // 当前段
  let cur: { kind: 'intro' | 'scene' | 'outro'; i: number };
  if (t < INTRO) cur = { kind: 'intro', i: -1 };
  else if (t >= OUTRO_START) cur = { kind: 'outro', i: -1 };
  else cur = { kind: 'scene', i: Math.min(N_SCENES - 1, Math.floor((t - INTRO) / SCENE_LEN)) };
  // 是否处于某个画框转场窗口
  let nextI = -1;
  for (let i = 0; i < N_SCENES; i++) {
    const b = sceneStart(i);
    if (t >= b - PRE && t < b + POST) nextI = i;
  }
  if (nextI < 0) {
    renderSection(g, cur.kind, cur.i, t);
    g.restore();
    return;
  }
  const b = sceneStart(nextI);
  const prev: { kind: 'intro' | 'scene'; i: number } = nextI === 0 ? { kind: 'intro', i: -1 } : { kind: 'scene', i: nextI - 1 };
  renderSection(g, prev.kind, prev.i, t);
  // 新版块渲染到离屏层
  if (!overlay || overlay.width !== pw || overlay.height !== ph) overlay = makeCanvas(pw, ph);
  const og = ctx2d(overlay);
  og.save();
  og.setTransform(1, 0, 0, 1, 0, 0);
  og.clearRect(0, 0, pw, ph);
  baseTransform(og, pw, t);
  renderSection(og, 'scene', nextI, t);
  og.restore();
  const cur2 = g.getTransform();
  if (nextI === 14) {
    // 14→15：影子“通电”后，示波器荧光屏以圆形扩开
    const r = t < b ? lerp(20, CRT.r, easeIn(seg(t, b - 0.5, b))) : lerp(CRT.r, 1300, easeOut(seg(t, b, b + POST)));
    if (t >= b - 0.5) {
      g.save();
      g.beginPath();
      g.arc(CRT.x, CRT.y, r, 0, TAU);
      g.clip();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(overlay, 0, 0);
      g.restore();
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(80,255,140,0.8)';
      g.shadowColor = '#3cff7a';
      g.shadowBlur = 30;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(CRT.x, CRT.y, r, 0, TAU);
      g.stroke();
      g.restore();
      if (t >= b) drawCRTBezel(g, CRT.x, CRT.y, Math.min(r, CRT.r), 1 - seg(t, b, b + POST));
    }
    g.restore();
    return;
  }
  // 画框：从路前方的小画升起、放大，经过鹈鹕（强拍）后扩出屏幕
  const s = t < b ? lerp(S_START, S_CROSS, easeIn(seg(t, b - PRE, b))) : lerp(S_CROSS, 1.0, easeOut(seg(t, b, b + POST)));
  const x0 = ANCHOR.x * (1 - s);
  const y0 = ANCHOR.y * (1 - s);
  const rw = W * s;
  const rh = H * s;
  drawFrame(g, nextI, x0, y0, rw, rh, s);
  g.save();
  g.beginPath();
  g.rect(x0, y0, rw, rh);
  g.clip();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(overlay, 0, 0);
  g.restore();
  g.setTransform(cur2);
  // 画框内缘的细阴影（纵深）
  g.save();
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 6 * s + 1;
  g.strokeRect(x0 + 2, y0 + 2, rw - 4, rh - 4);
  g.restore();
  g.restore();
}
