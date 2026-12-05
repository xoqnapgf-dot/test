// 04 唐代白描（约750，“吴带当风”）：纯墨线，鹈鹕的羽毛和飘带随风翻飞
import type { Ctx } from '../kit/canvas';
import type { V } from '../kit/math';
import { seg, smooth, TAU, noise1, rng } from './_util';
import { inkStroke, fillPoly } from '../kit/brush';
import { drawTitle } from '../kit/titlecard';
import { type Scene, stdPose, P0, K0, W, H } from './common';
import { paper, inkPelican, inkGround } from './ink';

const INK = '#17120d';

// 飘带：两条边线 + 纸色填充，带扭转
function ribbon(g: Ctx, root: V, len: number, amp: number, ph: number, wid: number, seed: number, lift = 0) {
  const n = 40;
  const c: V[] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const x = root[0] - s * len;
    const y = root[1] + s * 30 - lift * s * s * 120 + Math.sin(s * 7 - ph) * amp * s + noise1(s * 3 + ph * 0.3, seed) * 14 * s;
    c.push([x, y]);
  }
  const L: V[] = [];
  const R: V[] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(n, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const w = wid * Math.cos(s * 5 - ph * 0.8) * (1 - s * 0.4);
    L.push([c[i][0] - (dy / l) * w, c[i][1] + (dx / l) * w]);
    R.push([c[i][0] + (dy / l) * w, c[i][1] - (dx / l) * w]);
  }
  fillPoly(g, L.concat(R.slice().reverse()), '#efe6d2');
  inkStroke(g, L, { w: 3.2, color: INK, seed, taperIn: 0.05, taperOut: 0.4 });
  inkStroke(g, R, { w: 2.2, color: INK, seed: seed + 1, taperIn: 0.05, taperOut: 0.4 });
}

function cloud(g: Ctx, x: number, y: number, s: number, seed: number) {
  // 祥云：卷曲线
  const pts: V[] = [];
  for (let i = 0; i < 46; i++) {
    const a = -i * 0.28;
    const r = 4 + i * 1.2;
    pts.push([x + Math.cos(a) * r * s + i * 2.6 * s, y + Math.sin(a) * r * 0.6 * s]);
  }
  inkStroke(g, pts, { w: 3 * s, color: INK, seed, alpha: 0.55, taperIn: 0.3, taperOut: 0.2 });
  const tail: V[] = [];
  for (let i = 0; i < 20; i++) tail.push([x + 120 * s + i * 14 * s, y + 20 * s + Math.sin(i * 0.4) * 10 * s]);
  inkStroke(g, tail, { w: 2.4 * s, color: INK, seed: seed + 3, alpha: 0.45 });
}

export const tang: Scene = {
  key: 'tang',
  render(g, u, t) {
    const speed = 260;
    const cam = speed * u;
    paper(g, cam * 0.5, 'xuan');
    // 远处祥云
    for (let i = -1; i < 7; i++) {
      const x = i * 340 - ((cam * 0.35) % 340);
      cloud(g, x, 230 + (i % 3) * 70, 1 + (i % 2) * 0.3, 10 + ((i + Math.floor(cam * 0.35 / 340)) % 5));
    }
    inkGround(g, P0.y, cam, 3, INK);
    const gust = smooth(seg(u, 1.95, 2.45)) * (1 - smooth(seg(u, 3.9, 4.6)));
    // 风线 + 花瓣
    if (gust > 0.01) {
      const r = rng(5);
      for (let i = 0; i < 14; i++) {
        const y = 150 + r() * 600;
        const x = W + 200 - ((u - 1.95) * (900 + r() * 600) + r() * 1600) % (W + 900);
        const pts: V[] = [];
        for (let k = 0; k < 16; k++) pts.push([x + k * 30, y + Math.sin(k * 0.5 + u * 6 + i) * 10]);
        inkStroke(g, pts, { w: 2.2, color: INK, alpha: 0.4 * gust, seed: 40 + i, taperIn: 0.5, taperOut: 0.5 });
        const px = x + 60;
        const py = y + 30 + Math.sin(u * 7 + i) * 20;
        g.save();
        g.translate(px, py);
        g.rotate(u * 5 + i);
        inkStroke(g, [[-8, 0], [0, -5], [8, 0], [0, 5], [-8, 0]], { w: 1.4, color: INK, alpha: gust, seed: i });
        g.restore();
      }
    }
    const p = stdPose(t, speed, { crestUp: gust });
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    // 飘带（吴带当风）：先画在身后
    const len = 240 + gust * 620;
    const amp = 26 + gust * 70;
    ribbon(g, [p.shoulder[0] - 10, p.shoulder[1] + 6], len, amp, t * 7 + gust * 4, 12 + gust * 6, 21, gust * 0.6);
    ribbon(g, [p.head[0] - 16, p.head[1] - 6], len * 0.75, amp * 0.8, t * 8 + 1.3, 7 + gust * 4, 31, gust * 0.9);
    inkPelican(g, p, { w: 3.6, ink: INK, dry: 0, seed: 7, feather: true, paperCol: '#efe6d2' });
    // 羽毛翻飞：胸前与翅上的细长莼菜条
    for (let i = 0; i < 7; i++) {
      const bx = p.body.c[0] - 60 + i * 14;
      const by = p.body.c[1] + 26 + Math.sin(i) * 6;
      const fl = Math.sin(t * 9 + i) * (6 + gust * 18);
      inkStroke(g, [[bx, by], [bx - 18, by + 10 + fl * 0.3], [bx - 34 - gust * 30, by + 6 + fl]], { w: 2, color: INK, seed: 60 + i, taperIn: 0.2, taperOut: 0.6 });
    }
    g.restore();
    // 墨色印章签名
    drawTitle(g, 3, u, 'ink', 90, 70, { seal: '吴带当风' });
    void TAU;
    void H;
  },
};
