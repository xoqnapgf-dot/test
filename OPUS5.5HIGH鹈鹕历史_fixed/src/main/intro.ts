// Intro：一本正经地胡说（约 5 秒）——纸张、衬线字、素描插图“图一”
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { tile } from '../kit/canvas';
import { parchment } from '../kit/textures';
import { seg, smooth, easeOut, easeOutBack, clamp } from '../kit/math';
import { roughLine, hatch } from '../kit/brush';
import { F, font } from '../kit/fonts';
import { drawPelican, pose, bodyPoly, wingPoly, type Pose } from '../rig/pelican';
import { W, H, P0, K0 } from '../beat/timeline';

const GRAPH = '#3b3833';

export function sketchPelican(g: Ctx, p: Pose, seed: number) {
  drawPelican(g, p, {
    body: '#ebe1ca', wing: '#e4d9c0', neck: '#ebe1ca', head: '#ebe1ca', beak: '#e6dcc4', pouch: '#e6dcc4', tail: '#e4d9c0',
    leg: GRAPH, foot: '#e6dcc4', frame: GRAPH, tire: GRAPH, spoke: GRAPH, spokes: 6, saddle: '#e6dcc4',
    stroke: GRAPH, lw: 2, frameW: 2.2, tireW: 2.6, spokeW: 0.8, legW: 2.2, eye: 'dot', eyeColor: GRAPH,
    line: (gg, pts, closed, w, c) => roughLine(gg, closed ? pts.concat([pts[0]]) : pts, w, c, 1.3, seed + pts.length, 2, 0.85),
  });
  hatch(g, wingPoly(p), -0.9, 7, 0.9, GRAPH, 0.45, seed);
  hatch(g, bodyPoly(p).slice(18, 40), -0.9, 9, 0.8, GRAPH, 0.3, seed + 1);
}

export function renderIntro(g: Ctx, t: number) {
  tile(g, parchment(), 0, 0, W, H, 0);
  // 页眉/页脚
  g.save();
  g.strokeStyle = 'rgba(60,40,20,0.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(110, 96);
  g.lineTo(W - 110, 96);
  g.moveTo(110, 102);
  g.lineTo(W - 110, 102);
  g.stroke();
  g.fillStyle = 'rgba(60,40,20,0.75)';
  g.font = font(22, F.serif, 600);
  g.fillText('卷一 · 绪论', 112, 80);
  g.textAlign = 'right';
  g.fillText('鹈鹕骑行艺术通史', W - 112, 80);
  g.textAlign = 'center';
  g.fillText('— 三 —', W / 2, H - 46);
  g.restore();
  // 图一（右上角素描）
  const px = 1190;
  const py = 136;
  const pw = 480;
  const ph = 330;
  g.save();
  g.strokeStyle = 'rgba(60,40,20,0.7)';
  g.lineWidth = 1.6;
  g.strokeRect(px, py, pw, ph);
  g.lineWidth = 0.8;
  g.strokeRect(px + 8, py + 8, pw - 16, ph - 16);
  g.restore();
  const p0 = pose(0.32, { wheel: 0.4 });
  g.save();
  g.translate(px + 210, py + 296);
  g.scale(0.72, 0.72);
  sketchPelican(g, p0, 3);
  // 标注线
  g.strokeStyle = GRAPH;
  g.lineWidth = 1.2;
  g.font = font(22, F.serif, 600);
  g.fillStyle = GRAPH;
  const notes: [V, V, string][] = [[[214, -318], [250, -380], '喙'], [[98, -58], [190, -20], '轮'], [[-22, -220], [-160, -330], '鹕']];
  for (const [a, b, s] of notes) {
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
    g.fillText(s, b[0] + 4, b[1] - 4);
  }
  g.restore();
  g.fillStyle = 'rgba(40,28,16,0.9)';
  g.font = font(26, F.serif, 700);
  g.textAlign = 'center';
  g.fillText('图一　鹈鹕骑行图（摹本）', px + pw / 2, py + ph + 40);
  g.textAlign = 'left';
  // 字幕
  const a1 = smooth(seg(t, 0.2, 0.7));
  g.save();
  g.globalAlpha = a1;
  g.fillStyle = '#211710';
  g.font = font(54, F.serif, 900);
  g.fillText('人类自古以来就痴迷于画鹈鹕骑自行车。', 130, 300 + (1 - easeOut(seg(t, 0.2, 0.8))) * 14);
  g.restore();
  const k2 = seg(t, 2.0, 2.18);
  if (k2 > 0) {
    g.save();
    g.globalAlpha = clamp(k2 * 1.5);
    const sc = 1.06 - 0.06 * easeOutBack(seg(t, 2.0, 2.3));
    g.translate(130, 400);
    g.scale(sc, sc);
    g.fillStyle = '#7a1c12';
    g.font = font(54, F.serif, 900);
    g.fillText('——早在自行车被发明之前。', 0, 0);
    g.restore();
  }
  const a3 = smooth(seg(t, 2.6, 3.0));
  g.save();
  g.globalAlpha = a3 * 0.85;
  g.fillStyle = '#3a2a1a';
  g.font = font(26, F.serif, 600, 'italic');
  g.fillText('——《鹈鹕骑行艺术通史》，卷一（虚构书名）', 160, 462);
  g.restore();
  // 铅笔路（被画出来）+ 骑入
  const lp = easeOut(seg(t, 2.9, 4.0));
  if (lp > 0) roughLine(g, [[0, P0.y + 4], [W * lp, P0.y + 4]], 2.2, GRAPH, 1.2, 9, 2, 0.8);
  const s = seg(t, 3.55, 5.0);
  if (s > 0) {
    const x = P0.x - 1150 * (1 - s) * (1 - s);
    g.save();
    g.translate(x, P0.y);
    g.scale(K0, K0);
    sketchPelican(g, pose(t, { wheel: (300 * t) / (58 * K0) }), Math.floor(t * 8));
    g.restore();
    // 速度线
    g.save();
    g.globalAlpha = (1 - s) * 0.6;
    for (let k = 0; k < 4; k++) roughLine(g, [[x - 260 - k * 30, P0.y - 120 - k * 50], [x - 170 - k * 30, P0.y - 120 - k * 50]], 1.5, GRAPH, 1, k, 1, 0.7);
    g.restore();
  }
}
