// 参数化鹈鹕 + 自行车骨骼木偶。
// 局部坐标：原点 = 两轮接地点中点，+x 朝前（右），y 向下为正（鹈鹕在 y<0）。
// 同一套姿势交给各风格自己的绘制函数，换风格时动作保持连续。
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { TAU, rot as vrot } from '../kit/math';
import { smoothPts, ellipsePts, bez, fillPoly, strokePoly, jitterPts } from '../kit/brush';
import { WHEEL_R, K0 } from '../beat/timeline';

export interface PoseOpts {
  crank?: number; // 曲柄角（默认 TAU*t：一圈两拍）
  wheel?: number; // 车轮转角
  bobAmp?: number;
  salute?: number; // 0..1 壁画标准姿势：翅膀前举
  pouch?: number; // 0..1 喉囊装水
  eyeRoll?: number; // 0..1 翻白眼
  look?: number; // 0..1 转头看镜头（眼睛位置）
  flap?: number; // 翅膀额外扇动
  crestUp?: number; // 头冠竖起（受惊）
  headDip?: number;
}

export interface Pose {
  R: number;
  rear: V;
  front: V;
  wheelA: number;
  bb: V;
  crankA: number;
  pedalN: V;
  pedalF: V;
  seatC: V;
  seatTop: V;
  saddle: V[];
  headTop: V;
  headBot: V;
  stem: V;
  grip: V;
  hip: V;
  kneeN: V;
  kneeF: V;
  footN: V;
  footF: V;
  body: { c: V; rx: number; ry: number; rot: number };
  shoulder: V;
  wing: V[];
  tail: V[];
  neckC: V[]; // 颈中线贝塞尔四点
  head: V;
  headR: number;
  eye: V;
  eyeRoll: number;
  look: number;
  beakU: V[];
  pouch: V[];
  crest: V[];
  bob: number;
}

function ik(h: V, f: V, l1: number, l2: number): V {
  const dx = f[0] - h[0];
  const dy = f[1] - h[1];
  let d = Math.hypot(dx, dy);
  d = Math.min(d, l1 + l2 - 0.01);
  const base = Math.atan2(dy, dx);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const k1: V = [h[0] + Math.cos(base - a) * l1, h[1] + Math.sin(base - a) * l1];
  const k2: V = [h[0] + Math.cos(base + a) * l1, h[1] + Math.sin(base + a) * l1];
  return k1[0] > k2[0] ? k1 : k2; // 膝盖朝前
}

const add = (p: V, dx: number, dy: number): V => [p[0] + dx, p[1] + dy];

export function pose(t: number, o: PoseOpts = {}): Pose {
  const R = WHEEL_R;
  const crankA = o.crank ?? TAU * t;
  const wheelA = o.wheel ?? (300 * t) / (R * K0);
  const bob = Math.sin(crankA * 2) * 2.6 * (o.bobAmp ?? 1);
  const hb = bob + Math.sin(crankA * 2 - 0.7) * 2.2 * (o.bobAmp ?? 1) + (o.headDip ?? 0);
  const rear: V = [-96, -R];
  const front: V = [98, -R];
  const bb: V = [-8, -50];
  const cl = 21;
  const pedalN: V = [bb[0] + Math.cos(crankA) * cl, bb[1] + Math.sin(crankA) * cl];
  const pedalF: V = [bb[0] - Math.cos(crankA) * cl, bb[1] - Math.sin(crankA) * cl];
  const seatC: V = [-38, -146];
  const seatTop: V = [-46, -168];
  const saddle: V[] = [[-70, -171], [-30, -174], [-26, -167], [-64, -162]];
  const headTop: V = [74, -158];
  const headBot: V = [82, -126];
  const stem: V = [70, -178];
  const grip: V = [88, -186];
  const hip: V = [-42, -178 + bob * 0.5];
  const footN = pedalN;
  const footF = pedalF;
  const kneeN = ik(hip, footN, 78, 76);
  const kneeF = ik(hip, footF, 78, 76);
  const body = { c: [-22, -220 + bob] as V, rx: 76, ry: 51, rot: -0.16 };
  const shoulder: V = [6, -236 + bob];
  const sal = o.salute ?? 0;
  const flap = (o.flap ?? 0) * Math.sin(t * TAU * 4);
  const wingBase: V[] = [
    [-72, -238], [-26, -266], [28, -250], [60, -220], [grip[0] - 2, grip[1] + 2], [56, -202], [12, -208], [-52, -206],
  ];
  const wing = wingBase.map((p, i) => {
    let q: V = [p[0], p[1] + (i === 4 || i === 3 ? 0 : bob)];
    const ang = -sal * 1.05 + flap * 0.12;
    if (ang !== 0) {
      const rel = vrot([q[0] - shoulder[0], q[1] - shoulder[1]], ang * (i >= 2 && i <= 5 ? 1 : 0.4));
      q = [shoulder[0] + rel[0], shoulder[1] + rel[1]];
    }
    return q;
  });
  const tail: V[] = [[-90, -234 + bob], [-130, -240 + bob], [-126, -216 + bob], [-88, -210 + bob]];
  const neckC: V[] = [[30, -246 + bob], [80, -262 + bob], [6, -306 + hb], [46, -336 + hb]];
  const head: V = [52, -340 + hb];
  const headR = 21;
  const look = o.look ?? 0;
  const eye: V = [60 - look * 6, -345 + hb];
  const pf = o.pouch ?? 0;
  const sway = Math.sin(crankA * 2 - 1.3) * 3.5;
  const beakU: V[] = [[66, -354 + hb], [140, -340 + hb], [214, -322 + hb], [224, -316 + hb], [218, -309 + hb], [206, -313 + hb], [140, -326 + hb], [70, -334 + hb]];
  const pouch: V[] = [
    [70, -333 + hb],
    [102, -300 + hb + sway * 0.5 + pf * 26],
    [150, -284 + hb + sway + pf * 40],
    [196, -300 + hb + sway * 0.6 + pf * 18],
    [208, -312 + hb],
    [140, -325 + hb],
  ];
  const cu = o.crestUp ?? 0;
  const crest: V[] = [[38, -352 + hb], [22 - cu * 4, -366 + hb - cu * 14], [30, -356 + hb], [14 - cu * 2, -360 + hb - cu * 8], [34, -346 + hb]];
  return {
    R, rear, front, wheelA, bb, crankA, pedalN, pedalF, seatC, seatTop, saddle, headTop, headBot, stem, grip,
    hip, kneeN, kneeF, footN, footF, body, shoulder, wing, tail, neckC, head, headR, eye, eyeRoll: o.eyeRoll ?? 0, look, beakU, pouch, crest, bob,
  };
}

// ---------- 几何：各部件轮廓 ----------
export function neckPoly(p: Pose, w0 = 30, w1 = 19): V[] {
  const c = bez(p.neckC[0], p.neckC[1], p.neckC[2], p.neckC[3], 20);
  const L: V[] = [];
  const Rr: V[] = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(c.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * (i / (c.length - 1))) / 2;
    L.push([c[i][0] - (dy / l) * w, c[i][1] + (dx / l) * w]);
    Rr.push([c[i][0] + (dy / l) * w, c[i][1] - (dx / l) * w]);
  }
  return L.concat(Rr.reverse());
}

export const bodyPoly = (p: Pose): V[] => ellipsePts(p.body.c[0], p.body.c[1], p.body.rx, p.body.ry, p.body.rot, 40);
export const headPoly = (p: Pose): V[] => ellipsePts(p.head[0], p.head[1], p.headR * 1.08, p.headR, -0.2, 24);
export const wingPoly = (p: Pose): V[] => smoothPts(p.wing, 5, true);
export const tailPoly = (p: Pose): V[] => smoothPts(p.tail, 4, true);
export const beakPoly = (p: Pose): V[] => smoothPts(p.beakU, 3, true);
export const pouchPoly = (p: Pose): V[] => smoothPts(p.pouch, 5, true);
export const crestPoly = (p: Pose): V[] => p.crest;
export const footPoly = (f: V): V[] => [[f[0] - 6, f[1] - 5], [f[0] + 17, f[1] + 1], [f[0] + 9, f[1] + 6], [f[0] - 8, f[1] + 4]];

export function framePaths(p: Pose): V[][] {
  return [
    [p.rear, p.bb, p.seatC, p.rear],
    [p.seatC, p.seatTop],
    [p.seatC, p.headTop],
    [p.bb, p.headBot],
    [p.headTop, p.headBot, p.front],
    [p.headTop, p.stem, [p.stem[0] + 10, p.stem[1] - 4], p.grip],
  ];
}

// 所有轮廓线（线描风格：示波器、代码、白描）
export function outlinePaths(p: Pose, opts: { spokes?: number; wheelsN?: number } = {}): V[][] {
  const out: V[][] = [];
  const wn = opts.wheelsN ?? 40;
  for (const c of [p.rear, p.front]) {
    out.push(ellipsePts(c[0], c[1], p.R, p.R, 0, wn));
    const ns = opts.spokes ?? 0;
    for (let s = 0; s < ns; s++) {
      const a = p.wheelA + (s / ns) * Math.PI;
      out.push([[c[0] + Math.cos(a) * p.R * 0.92, c[1] + Math.sin(a) * p.R * 0.92], [c[0] - Math.cos(a) * p.R * 0.92, c[1] - Math.sin(a) * p.R * 0.92]]);
    }
  }
  out.push(...framePaths(p));
  out.push(p.saddle.concat([p.saddle[0]]));
  out.push([p.pedalN, p.bb, p.pedalF]);
  out.push([p.hip, p.kneeF, p.footF]);
  out.push(closeIt(tailPoly(p)));
  out.push(closeIt(bodyPoly(p)));
  out.push([p.hip, p.kneeN, p.footN]);
  out.push(closeIt(footPoly(p.footN)));
  out.push(closeIt(wingPoly(p)));
  out.push(closeIt(neckPoly(p)));
  out.push(closeIt(headPoly(p)));
  out.push(closeIt(pouchPoly(p)));
  out.push(closeIt(beakPoly(p)));
  out.push(ellipsePts(p.eye[0], p.eye[1], 3.5, 3.5, 0, 10));
  return out;
}
const closeIt = (a: V[]): V[] => a.concat([a[0]]);

// ---------- 通用风格化绘制 ----------
export type Part = 'body' | 'wing' | 'neck' | 'head' | 'beak' | 'pouch' | 'tail' | 'leg' | 'foot' | 'frame' | 'tire' | 'spoke' | 'crest' | 'saddle';

export interface PelStyle {
  body?: string | null;
  wing?: string | null;
  neck?: string | null;
  head?: string | null;
  beak?: string | null;
  pouch?: string | null;
  tail?: string | null;
  crest?: string | null;
  leg?: string | null;
  legFar?: string | null;
  foot?: string | null;
  frame?: string | null;
  frameFar?: string | null;
  tire?: string | null;
  rim?: string | null;
  spoke?: string | null;
  hub?: string | null;
  saddle?: string | null;
  stroke?: string | null;
  lw?: number;
  frameW?: number;
  tireW?: number;
  spokeW?: number;
  legW?: number;
  spokes?: number;
  eye?: 'dot' | 'egypt' | 'white' | 'cute' | 'none' | 'ring';
  eyeColor?: string;
  wingLines?: string | null;
  jitter?: number;
  seed?: number;
  line?: (g: Ctx, pts: V[], closed: boolean, w: number, color: string, part: Part) => void;
  fill?: (g: Ctx, pts: V[], color: string, part: Part) => void;
}

export function drawPelican(g: Ctx, p: Pose, st: PelStyle) {
  const J = (a: V[]) => (st.jitter ? jitterPts(a, st.jitter, st.seed ?? 0) : a);
  const lw = st.lw ?? 3;
  const stroke = st.stroke ?? null;
  const doFill = (pts: V[], color: string | null | undefined, part: Part) => {
    if (!color) return;
    if (st.fill) st.fill(g, pts, color, part);
    else fillPoly(g, pts, color);
  };
  const doLine = (pts: V[], closed: boolean, w: number, color: string | null | undefined, part: Part) => {
    if (!color || w <= 0) return;
    if (st.line) st.line(g, pts, closed, w, color, part);
    else strokePoly(g, pts, color, w, closed);
  };
  const shape = (pts: V[], color: string | null | undefined, part: Part) => {
    const q = J(pts);
    doFill(q, color, part);
    if (stroke) doLine(q, true, lw, stroke, part);
  };
  const legW = st.legW ?? 7;
  const frameW = st.frameW ?? 5;
  // 远侧腿
  doLine(J([p.hip, p.kneeF, p.footF]), false, legW, st.legFar ?? st.leg ?? null, 'leg');
  if (st.foot) shape(footPoly(p.footF), st.legFar ?? st.foot, 'foot');
  // 车轮
  for (const c of [p.rear, p.front]) {
    const ring = J(ellipsePts(c[0], c[1], p.R, p.R, 0, 36));
    doLine(ring, true, st.tireW ?? 6, st.tire, 'tire');
    if (st.rim) doLine(J(ellipsePts(c[0], c[1], p.R * 0.86, p.R * 0.86, 0, 30)), true, Math.max(1, (st.tireW ?? 6) * 0.3), st.rim, 'tire');
    const ns = st.spokes ?? 8;
    if (st.spoke && ns > 0) {
      for (let s = 0; s < ns; s++) {
        const a = p.wheelA + (s / ns) * Math.PI;
        doLine(
          [
            [c[0] + Math.cos(a) * p.R * 0.86, c[1] + Math.sin(a) * p.R * 0.86],
            [c[0] - Math.cos(a) * p.R * 0.86, c[1] - Math.sin(a) * p.R * 0.86],
          ],
          false,
          st.spokeW ?? 1.2,
          st.spoke,
          'spoke',
        );
      }
    }
    if (st.hub) {
      g.fillStyle = st.hub;
      g.beginPath();
      g.arc(c[0], c[1], 4.5, 0, TAU);
      g.fill();
    }
  }
  // 车架
  for (const fp of framePaths(p)) doLine(J(fp), false, frameW, st.frame, 'frame');
  doLine(J(ellipsePts(p.bb[0], p.bb[1], 12, 12, 0, 16)), true, Math.max(1, frameW * 0.5), st.frame, 'frame');
  doLine([p.pedalF, p.bb], false, Math.max(1.5, frameW * 0.7), st.frameFar ?? st.frame, 'frame');
  if (st.saddle) shape(p.saddle, st.saddle, 'saddle');
  // 鸟
  shape(tailPoly(p), st.tail ?? st.body, 'tail');
  shape(bodyPoly(p), st.body, 'body');
  doLine(J([p.hip, p.kneeN, p.footN]), false, legW, st.leg ?? null, 'leg');
  if (st.foot) shape(footPoly(p.footN), st.foot, 'foot');
  doLine([p.bb, p.pedalN], false, Math.max(1.5, frameW * 0.7), st.frame, 'frame');
  shape(wingPoly(p), st.wing ?? st.body, 'wing');
  if (st.wingLines) {
    const w = p.wing;
    for (let i = 0; i < 4; i++) {
      const a: V = [w[0][0] + 30 + i * 22, w[0][1] + 8 + i * 2];
      const b: V = [a[0] + 34, a[1] + 26 - i * 2];
      doLine([a, b], false, Math.max(1, lw * 0.6), st.wingLines, 'wing');
    }
  }
  shape(neckPoly(p), st.neck ?? st.body, 'neck');
  if (st.crest) shape(crestPoly(p), st.crest, 'crest');
  shape(headPoly(p), st.head ?? st.body, 'head');
  shape(pouchPoly(p), st.pouch ?? st.beak, 'pouch');
  shape(beakPoly(p), st.beak, 'beak');
  drawEye(g, p, st.eye ?? 'dot', st.eyeColor ?? '#111');
}

export function drawEye(g: Ctx, p: Pose, kind: PelStyle['eye'], color: string) {
  const [x, y] = p.eye;
  g.save();
  if (kind === 'dot') {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, 3.6, 0, TAU);
    g.fill();
  } else if (kind === 'cute') {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, 5, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(x + 1.6, y - 1.8, 1.8, 0, TAU);
    g.fill();
  } else if (kind === 'egypt') {
    g.strokeStyle = color;
    g.lineWidth = 2.6;
    g.fillStyle = '#f4efe2';
    g.beginPath();
    g.ellipse(x, y, 8, 4.2, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = color;
    g.beginPath();
    g.arc(x + 1, y, 3, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(x + 8, y);
    g.lineTo(x + 18, y - 1);
    g.moveTo(x - 4, y + 4);
    g.quadraticCurveTo(x - 6, y + 12, x - 2, y + 14);
    g.stroke();
  } else if (kind === 'white') {
    // 八大山人白眼：大眼眶，瞳仁顶到上沿
    g.strokeStyle = color;
    g.lineWidth = 2.8;
    g.beginPath();
    g.ellipse(x, y, 8.5, 7.5, 0, 0, TAU);
    g.stroke();
    const r = p.eyeRoll;
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x + 2 - r * 1, y - r * 4.5, 3.4, 3.4 - r * 1.2, 0, 0, TAU);
    g.fill();
  } else if (kind === 'ring') {
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, 4.5, 0, TAU);
    g.stroke();
    g.fillStyle = color;
    g.beginPath();
    g.arc(x + 0.5, y, 1.8, 0, TAU);
    g.fill();
  }
  g.restore();
}

// 在屏幕/世界位置放置鹈鹕（x,y 为接地点）
export function place(g: Ctx, x: number, y: number, k: number, fn: () => void, rot = 0, flip = false) {
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  g.scale(flip ? -k : k, k);
  fn();
  g.restore();
}
