/* 程序化舆图笔法：确定性随机 + 海岸 + 波 + 云 + 山 */

export type Pt = [number, number];

export function rng(seed: number) {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const f = (v: number) => Math.round(v * 10) / 10;

/** 闭合/开放 Catmull-Rom → 三次贝塞尔 */
export function spline(p: Pt[], closed = true, tension = 0.5): string {
  const n = p.length;
  if (n < 2) return "";
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  const lim = closed ? n : n - 1;
  for (let i = 0; i < lim; i++) {
    const p0 = closed ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = closed ? p[(i + 1) % n] : p[Math.min(n - 1, i + 1)];
    const p3 = closed ? p[(i + 2) % n] : p[Math.min(n - 1, i + 2)];
    const t = tension / 3;
    const c1x = p1[0] + (p2[0] - p0[0]) * t;
    const c1y = p1[1] + (p2[1] - p0[1]) * t;
    const c2x = p2[0] - (p3[0] - p1[0]) * t;
    const c2y = p2[1] - (p3[1] - p1[1]) * t;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

/** 有机海岸线点集 */
export function coastPts(
  cx: number, cy: number, rx: number, ry: number, seed: number,
  o: { n?: number; wob?: number; lobes?: number; rough?: number } = {}
): Pt[] {
  const n = o.n ?? 56, wob = o.wob ?? 0.22, lb = o.lobes ?? 3, rough = o.rough ?? 0.06;
  const R = rng(seed);
  const ph = [R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28];
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k =
      1 +
      wob * (0.55 * Math.sin(lb * a + ph[0]) + 0.3 * Math.sin((lb * 2 + 1) * a + ph[1]) + 0.15 * Math.sin(11 * a + ph[2])) +
      rough * (R() - 0.5) + 0.04 * Math.sin(23 * a + ph[3]);
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}
export function coast(cx: number, cy: number, rx: number, ry: number, seed: number, o: Parameters<typeof coastPts>[5] = {}) {
  return spline(coastPts(cx, cy, rx, ry, seed, o));
}

/** 轮廓等距内缩（近似：向质心缩放） */
export function shrink(pts: Pt[], k: number): Pt[] {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
}

/** 圆 */
export function circle(cx: number, cy: number, r: number) {
  return `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
}

/** 圆被两条水平线所截之带 */
export function circleBand(cx: number, cy: number, r: number, y0: number, y1: number) {
  const hw = (y: number) => Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)));
  const a = Math.max(y0, cy - r + 0.01), b = Math.min(y1, cy + r - 0.01);
  const w0 = hw(a), w1 = hw(b);
  const top = a <= cy - r + 0.5;
  const bot = b >= cy + r - 0.5;
  let d = `M${f(cx - w0)} ${f(a)}`;
  d += top ? ` A${r} ${r} 0 0 1 ${f(cx + w0)} ${f(a)}` : ` L${f(cx + w0)} ${f(a)}`;
  d += ` A${r} ${r} 0 0 1 ${f(cx + w1)} ${f(b)}`;
  d += bot ? ` A${r} ${r} 0 0 1 ${f(cx - w1)} ${f(b)}` : ` L${f(cx - w1)} ${f(b)}`;
  d += ` A${r} ${r} 0 0 1 ${f(cx - w0)} ${f(a)}Z`;
  return d;
}

/** 青海波：一排排鳞状弧线 */
export function waveRows(x: number, y: number, w: number, h: number, step = 26, seed = 1) {
  const R = rng(seed);
  let d = "";
  let row = 0;
  for (let yy = y; yy < y + h; yy += step * 0.55, row++) {
    const off = row % 2 ? step / 2 : 0;
    for (let xx = x - off; xx < x + w; xx += step) {
      const r = step / 2;
      if (R() < 0.08) continue;
      d += `M${f(xx)} ${f(yy)}a${f(r)} ${f(r * 0.9)} 0 0 1 ${f(step)} 0`;
    }
  }
  return d;
}

/** 海水纹（长波线） */
export function swellLines(x: number, y: number, w: number, h: number, gap = 22, seed = 3) {
  const R = rng(seed);
  let d = "";
  for (let yy = y; yy < y + h; yy += gap) {
    const amp = 3 + R() * 4, len = 34 + R() * 20;
    d += `M${f(x)} ${f(yy + R() * 4)}`;
    for (let xx = x; xx < x + w; xx += len) d += ` q${f(len / 2)} ${f(-amp * 2)} ${f(len)} 0`;
  }
  return d;
}

/** 祥云卷 */
export function cloudScroll(x: number, y: number, s = 1, flip = false) {
  const k = flip ? -1 : 1;
  const X = (v: number) => f(x + v * s * k), Y = (v: number) => f(y + v * s);
  return (
    `M${X(-60)} ${Y(0)} C${X(-60)} ${Y(-22)} ${X(-30)} ${Y(-30)} ${X(-18)} ${Y(-14)}` +
    ` C${X(-14)} ${Y(-40)} ${X(22)} ${Y(-46)} ${X(30)} ${Y(-18)}` +
    ` C${X(44)} ${Y(-30)} ${X(66)} ${Y(-18)} ${X(60)} ${Y(0)} Z` +
    ` M${X(-18)} ${Y(-14)} C${X(-10)} ${Y(-4)} ${X(4)} ${Y(-8)} ${X(2)} ${Y(-18)} C${X(0)} ${Y(-24)} ${X(-8)} ${Y(-22)} ${X(-8)} ${Y(-16)}` +
    ` M${X(30)} ${Y(-18)} C${X(36)} ${Y(-8)} ${X(48)} ${Y(-12)} ${X(46)} ${Y(-20)}` +
    ` M${X(-80)} ${Y(6)} H${X(84)}`
  );
}

/** 山峦（线描，含皴线） */
export function peaks(x: number, y: number, n: number, sc: number, seed: number) {
  const R = rng(seed);
  let outline = "", hatch = "";
  for (let i = 0; i < n; i++) {
    const px = x + i * 26 * sc + R() * 8 * sc;
    const h = (26 + R() * 30) * sc;
    const w = (18 + R() * 9) * sc;
    const by = y + (i % 2 ? 7 * sc : 0);
    const tx = px + (R() - 0.5) * 6 * sc;
    outline += `M${f(px - w)} ${f(by)} Q${f(px - w * 0.45)} ${f(by - h * 0.55)} ${f(tx)} ${f(by - h)} Q${f(px + w * 0.4)} ${f(by - h * 0.5)} ${f(px + w)} ${f(by)}`;
    for (let j = 1; j < 4; j++) {
      const t = j / 4;
      hatch += `M${f(tx + 1 * sc)} ${f(by - h + h * t * 0.7)} q${f(w * 0.25)} ${f(h * 0.15)} ${f(w * 0.5 * (1 - t * 0.3))} ${f(h * 0.3)}`;
    }
  }
  return { outline, hatch };
}

/** 星点 */
export function starField(x: number, y: number, w: number, h: number, n: number, seed: number) {
  const R = rng(seed);
  const out: { x: number; y: number; r: number; o: number }[] = [];
  for (let i = 0; i < n; i++) out.push({ x: x + R() * w, y: y + R() * h, r: 0.5 + R() * R() * 2.6, o: 0.15 + R() * 0.65 });
  return out;
}

/** 散点（在多边形内，拒绝采样） */
export function inPoly(pt: Pt, poly: Pt[]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
export function scatter(poly: Pt[], n: number, seed: number, minDist = 0) {
  const R = rng(seed);
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const out: Pt[] = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 60) {
    const p: Pt = [x0 + R() * (x1 - x0), y0 + R() * (y1 - y0)];
    if (!inPoly(p, poly)) continue;
    if (minDist && out.some((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < minDist * minDist)) continue;
    out.push(p);
  }
  return out;
}

/** 河流（开放曲线） */
export function riverPath(pts: Pt[]) {
  return spline(pts, false, 0.6);
}

/** 正多边形 / 星形 */
export function star(cx: number, cy: number, r1: number, r2: number, n: number, rot = -Math.PI / 2) {
  const p: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1, a = rot + (i * Math.PI) / n;
    p.push(`${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`);
  }
  return "M" + p.join("L") + "Z";
}

/** 扇形 */
export function sector(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const P = (r: number, a: number) => `${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${P(r0, a0)} L${P(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${P(r1, a1)} L${P(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${P(r0, a0)}Z`;
}
