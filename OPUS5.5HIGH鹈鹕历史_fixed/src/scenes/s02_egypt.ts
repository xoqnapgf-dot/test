// 02 古埃及墓室壁画（约前1300）：象形文字框“鹈鹕测试”，背景隐约可见打格底稿；第 2 小节定格，摆出壁画标准姿势
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { tile } from '../kit/canvas';
import { plaster } from '../kit/textures';
import { seg, smooth, TAU, freezeLag } from './_util';
import { fillPoly, strokePoly, ellipsePts } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { drawPelican } from '../rig/pelican';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const BLACK = '#1d1a14';
const RED = '#b8402a';
const BLUE = '#2f5e8c';
const GREEN = '#3d7a52';
const YEL = '#e2b54a';
const SKIN = '#a8502c';
const LINEN = '#f1ead8';

// 埃及人物：侧脸、正面躯干、侧面腿
function figure(g: Ctx, x: number, y: number, s: number, step: number, carry: number, sketch = false) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const ln = sketch ? RED : BLACK;
  const fl = (pts: V[], c: string) => {
    if (!sketch) fillPoly(g, pts, c);
    strokePoly(g, pts, ln, sketch ? 1.6 : 2.2, true, sketch ? 0.7 : 1);
  };
  const sw = Math.sin(step) * 0.5 + 0.5;
  fl([[-6, -100], [-14 - sw * 10, -4], [-24 - sw * 10, 0], [-6 - sw * 8, 0], [2, -96]], SKIN);
  fl([[2, -100], [14 + sw * 6, -4], [26 + sw * 6, 0], [8 + sw * 6, 0], [8, -96]], SKIN);
  fl([[-14, -112], [18, -112], [22, -60], [-16, -60]], LINEN); // 亚麻裙
  fl([[-20, -176], [22, -176], [14, -112], [-12, -112]], SKIN); // 正面躯干
  fl([[-20, -176], [22, -176], [16, -164], [-16, -164]], BLUE); // 项圈
  fl(ellipsePts(4, -196, 15, 18, 0, 18), SKIN);
  fl([[-12, -214], [18, -214], [20, -186], [-14, -176], [-16, -200]], BLACK); // 假发
  // 手臂托举供品
  strokePoly(g, [[18, -170], [36, -150], [40 + carry * 4, -186]], ln, 6);
  strokePoly(g, [[-18, -170], [-30, -140], [-24, -116]], ln, 6);
  if (!sketch) {
    fillPoly(g, ellipsePts(40, -196, 20, 8, 0, 14), YEL);
    fillPoly(g, ellipsePts(32, -206, 7, 7, 0, 10), RED);
    fillPoly(g, ellipsePts(46, -208, 7, 7, 0, 10), GREEN);
  }
  g.restore();
}

function lotus(g: Ctx, x: number, y: number, s: number) {
  strokePoly(g, [[x, y], [x + 2, y - 70 * s]], GREEN, 3);
  fillPoly(g, [[x - 14 * s, y - 70 * s], [x + 2, y - 104 * s], [x + 18 * s, y - 70 * s], [x + 2, y - 80 * s]], BLUE);
  strokePoly(g, [[x - 14 * s, y - 70 * s], [x + 2, y - 104 * s], [x + 18 * s, y - 70 * s]], BLACK, 1.5, true);
}

// 象形文字小图
function glyph(g: Ctx, kind: number, x: number, y: number) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = BLACK;
  g.fillStyle = BLACK;
  g.lineWidth = 2.6;
  if (kind === 0) {
    // 鹈鹕鸟形
    g.beginPath();
    g.ellipse(-4, 4, 14, 8, -0.2, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(6, -2);
    g.quadraticCurveTo(10, -16, 4, -18);
    g.lineTo(26, -12);
    g.stroke();
    g.beginPath();
    g.moveTo(-2, 12);
    g.lineTo(-4, 20);
    g.moveTo(4, 12);
    g.lineTo(6, 20);
    g.stroke();
  } else if (kind === 1) {
    // 车轮（城邑符号 niwt 的谐趣）
    g.beginPath();
    g.arc(0, 0, 14, 0, TAU);
    g.moveTo(-14, 0);
    g.lineTo(14, 0);
    g.moveTo(0, -14);
    g.lineTo(0, 14);
    g.stroke();
  } else if (kind === 2) {
    // 水纹
    g.beginPath();
    for (let i = 0; i <= 8; i++) g.lineTo(-18 + i * 4.5, i % 2 ? -4 : 4);
    g.stroke();
  } else {
    // 荷鲁斯之眼
    g.beginPath();
    g.ellipse(0, 0, 14, 7, 0, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 4, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(-4, 7);
    g.lineTo(-6, 18);
    g.moveTo(4, 7);
    g.quadraticCurveTo(10, 18, 16, 14);
    g.stroke();
  }
  g.restore();
}

export const egypt: Scene = {
  key: 'egypt',
  render(g, u, t) {
    // 定格：滞后正好 2 s（曲柄一圈 1 s，出画框时姿态与全局一致）
    const lag = freezeLag(u, 1.95, 0.25, 1.75);
    const tau = t - lag;
    const lu = u - lag;
    const speed = 200;
    const cam = speed * lu;
    tile(g, plaster(), 0, 0, W, H, cam);
    // 打格底稿（红色方格 + 半成品草图）
    g.save();
    g.strokeStyle = 'rgba(178,60,40,0.16)';
    g.lineWidth = 1.2;
    g.beginPath();
    const gs = 44;
    const off = ((cam % gs) + gs) % gs;
    for (let x = -off; x < W; x += gs) {
      g.moveTo(x, 190);
      g.lineTo(x, 830);
    }
    for (let y = 190; y <= 830; y += gs) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
    g.stroke();
    g.restore();
    // 檐口 kheker 饰带与分栏
    g.fillStyle = YEL;
    g.fillRect(0, 0, W, 120);
    for (let i = -1; i < W / 36 + 2; i++) {
      const x = i * 36 - (cam % 36);
      fillPoly(g, [[x, 120], [x + 6, 40], [x + 18, 20], [x + 30, 40], [x + 36, 120]], [RED, BLUE, GREEN][((i + Math.floor(cam / 36)) % 3 + 3) % 3]);
      strokePoly(g, [[x, 120], [x + 6, 40], [x + 18, 20], [x + 30, 40], [x + 36, 120]], BLACK, 1.5);
    }
    for (const [y, c] of [[128, BLUE], [144, RED], [160, BLUE], [836, BLUE], [852, RED], [868, YEL]] as [number, string][]) {
      g.fillStyle = c;
      g.fillRect(0, y, W, 14);
    }
    g.fillStyle = '#5a3a20';
    g.fillRect(0, 882, W, H - 882);

    // 上栏：供品行列（随定格一起停）
    const procOff = lu * 40;
    for (let i = 0; i < 9; i++) {
      const x = 260 + i * 330 + procOff - cam * 0.999;
      const wx = ((x % 2970) + 2970) % 2970 - 300;
      if (i % 4 === 3) figure(g, wx, 820, 1.25, 0, 0, true);
      else figure(g, wx, 820, 1.25, lu * 3 + i, i % 2);
      lotus(g, wx + 150, 820, 1.2);
    }

    // 象形文字框：“鹈鹕测试”
    const cx = 1260 - (cam - speed * 2.2) * 0.999;
    const ap = smooth(seg(u, 1.6, 2.1));
    if (cx > -200 && cx < W + 200) {
      g.save();
      g.globalAlpha = 0.25 + ap * 0.75;
      g.fillStyle = '#efe0b8';
      g.beginPath();
      g.roundRect(cx - 54, 200, 108, 520, 52);
      g.fill();
      g.strokeStyle = BLACK;
      g.lineWidth = 5;
      g.stroke();
      g.fillStyle = BLACK;
      g.fillRect(cx - 62, 724, 124, 12);
      g.font = font(60, F.serif, 900);
      g.textAlign = 'center';
      const txt = '鹈鹕测试';
      for (let i = 0; i < 4; i++) {
        glyph(g, i, cx, 252 + i * 118);
        g.fillText(txt[i], cx, 334 + i * 118 - 10);
      }
      g.restore();
    }

    // 鹈鹕：定格时摆出壁画标准姿势
    const sal = smooth(seg(u, 1.95, 2.3)) * (1 - smooth(seg(u, 4.0, 4.3)));
    const p = stdPose(tau, speed, { salute: sal, bobAmp: 1 - sal });
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    drawPelican(g, p, {
      body: LINEN, wing: BLUE, neck: LINEN, head: LINEN, beak: YEL, pouch: '#d9822b', tail: GREEN,
      leg: RED, legFar: '#8a3020', foot: RED, frame: BLUE, frameFar: '#22466a', tire: BLACK, rim: YEL, spoke: BLACK, spokes: 4, hub: RED,
      saddle: RED, stroke: BLACK, lw: 2.6, frameW: 7, tireW: 7, spokeW: 2.4, legW: 6, eye: 'egypt', wingLines: GREEN,
    });
    g.restore();
    // 定格时的红色校正线（画师打格）
    if (sal > 0.01) {
      g.save();
      g.globalAlpha = sal * 0.5;
      g.strokeStyle = RED;
      g.setLineDash([8, 6]);
      g.lineWidth = 1.5;
      g.strokeRect(P0.x - 150, P0.y - 345, 370, 345);
      g.beginPath();
      for (let k = 1; k < 8; k++) {
        g.moveTo(P0.x - 150, P0.y - k * 43);
        g.lineTo(P0.x + 220, P0.y - k * 43);
      }
      g.stroke();
      g.restore();
    }
    tile(g, plaster(), 0, 0, W, H, cam, 0.22, 'multiply');
    drawTitle(g, 1, u, 'egypt', 70, 200);
  },
};
