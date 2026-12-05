// 水墨共用渲染：宣纸底、墨色浓淡、飞白、晕染。各版块再用不同笔法调用。
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { inkStroke, fillPoly, wash, smoothPts } from '../kit/brush';
import { tile } from '../kit/canvas';
import { xuan, silk } from '../kit/textures';
import { W, H } from './common';
import {
  type Pose, bodyPoly, headPoly, wingPoly, neckPoly, beakPoly, pouchPoly, tailPoly, framePaths, footPoly, drawEye,
} from '../rig/pelican';
import { ellipsePts } from '../kit/brush';

export function paper(g: Ctx, scroll: number, kind: 'xuan' | 'silk' = 'xuan', alpha = 1) {
  tile(g, kind === 'xuan' ? xuan() : silk(), 0, 0, W, H, scroll, alpha);
}

export interface InkPelOpts {
  w: number; // 主线宽
  ink?: string;
  dry?: number;
  paperCol?: string;
  washCol?: string | null; // 淡彩
  pouchCol?: string | null;
  beakCol?: string | null;
  seed?: number;
  feather?: boolean;
  eye?: 'dot' | 'white';
  minimal?: boolean; // 写意：只画几笔
}

// 白描/界画/拓片之外的水墨鹈鹕
export function inkPelican(g: Ctx, p: Pose, o: InkPelOpts) {
  const ink = o.ink ?? '#15110d';
  const pc = o.paperCol ?? '#efe6d2';
  const sd = o.seed ?? 3;
  const L = (pts: V[], w: number, extra: Partial<Parameters<typeof inkStroke>[2]> = {}) =>
    inkStroke(g, pts, { w, color: ink, seed: sd + pts.length, dry: o.dry ?? 0, taperIn: 0.08, taperOut: 0.25, ...extra });
  // 车轮：一笔圆
  for (const c of [p.rear, p.front]) {
    const ring = ellipsePts(c[0], c[1], p.R, p.R, 0, 40, p.wheelA * 0.2, p.wheelA * 0.2 + Math.PI * 1.94);
    L(ring, o.w * 1.1, { taperIn: 0.04, taperOut: 0.12 });
    if (!o.minimal) {
      for (let s = 0; s < 4; s++) {
        const a = p.wheelA + (s / 4) * Math.PI;
        L([[c[0] + Math.cos(a) * p.R * 0.85, c[1] + Math.sin(a) * p.R * 0.85], [c[0] - Math.cos(a) * p.R * 0.85, c[1] - Math.sin(a) * p.R * 0.85]], o.w * 0.35, { dry: 0 });
      }
    }
  }
  for (const fp of framePaths(p)) L(fp, o.w * 0.8, { taperIn: 0.05, taperOut: 0.1 });
  L([p.hip, p.kneeF, p.footF], o.w * 0.8, { color: '#5a4a3a' } as never);
  // 填纸色遮挡
  const fills: [V[], string | null | undefined][] = [
    [tailPoly(p), null], [bodyPoly(p), o.washCol], [wingPoly(p), o.washCol], [neckPoly(p), null], [headPoly(p), null], [pouchPoly(p), o.pouchCol], [beakPoly(p), o.beakCol],
  ];
  for (const [pts] of fills.slice(0, 2)) fillPoly(g, pts, pc);
  if (o.washCol) wash(g, p.body.c[0] - 10, p.body.c[1] + 8, p.body.rx * 0.8, p.body.ry * 0.6, o.washCol, 0.35, sd);
  // 鸟身轮廓：分段墨线，浓淡不同
  const body = bodyPoly(p);
  L(body.slice(2, 22), o.w);
  if (!o.minimal) L(body.slice(22, 38), o.w * 0.7, { alpha: 0.85 } as never);
  L(smoothPts(p.tail, 4, false), o.w * 0.9);
  L([p.hip, p.kneeN, p.footN], o.w * 0.9);
  fillPoly(g, footPoly(p.footN), ink, 0.8);
  // 翅膀
  const wing = wingPoly(p);
  fillPoly(g, wing, pc);
  if (o.washCol) fillPoly(g, wing, o.washCol, 0.25);
  L(wing.slice(0, Math.floor(wing.length * 0.62)), o.w * 1.15, { dry: (o.dry ?? 0) + 0.25 });
  if (o.feather && !o.minimal) {
    for (let i = 0; i < 5; i++) {
      const a: V = [p.wing[0][0] + 20 + i * 18, p.wing[0][1] + 10 + i * 1.5];
      L([a, [a[0] + 26, a[1] + 14], [a[0] + 46, a[1] + 26]], o.w * 0.5);
    }
  }
  // 颈、头
  const neck = neckPoly(p);
  fillPoly(g, neck, pc);
  const half = neck.length / 2;
  L(neck.slice(0, half), o.w * 0.9);
  if (!o.minimal) L(neck.slice(half), o.w * 0.7);
  fillPoly(g, headPoly(p), pc);
  L(headPoly(p), o.w * 0.9);
  // 喉囊、喙
  const pouch = pouchPoly(p);
  fillPoly(g, pouch, pc);
  if (o.pouchCol) fillPoly(g, pouch, o.pouchCol, 0.55);
  L(pouch.slice(0, Math.floor(pouch.length * 0.7)), o.w * 0.8);
  const beak = beakPoly(p);
  fillPoly(g, beak, pc);
  if (o.beakCol) fillPoly(g, beak, o.beakCol, 0.6);
  L(beak.slice(0, Math.floor(beak.length * 0.6)), o.w * 0.95);
  drawEye(g, p, o.eye ?? 'dot', ink);
}

export function inkGround(g: Ctx, y: number, scroll: number, seed = 1, ink = '#2a221a') {
  // 地面：几道淡墨横皴 + 草点
  for (let i = -1; i < 6; i++) {
    const x0 = ((i * 420 - scroll) % (420 * 6) + 420 * 6) % (420 * 6) - 300;
    inkStroke(g, [[x0, y + 6], [x0 + 140, y + 2], [x0 + 300, y + 8]], { w: 5, color: ink, alpha: 0.35, dry: 0.5, seed: seed + i });
    inkStroke(g, [[x0 + 60, y + 20], [x0 + 70, y + 4]], { w: 3, color: ink, alpha: 0.5, seed: seed + i * 3 });
    inkStroke(g, [[x0 + 72, y + 20], [x0 + 88, y + 2]], { w: 3, color: ink, alpha: 0.5, seed: seed + i * 5 });
  }
}
