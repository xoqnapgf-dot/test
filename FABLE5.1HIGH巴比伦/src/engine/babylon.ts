import { Camera, SceneBuilder, V3, W, H, StrokeStyle, RegionOpts } from "./core";
import { P, RGB, hex, mixRGB, clamp, RNG, catmull, scaleRGB } from "./math";

// ------------------------------------------------------------
//  Palette (watercolour pigments)
// ------------------------------------------------------------
interface Mat {
  lit: RGB;
  shade: RGB;
}
const BRICK: Mat = { lit: hex("#d7a06c"), shade: hex("#9a6846") };
const GLAZE: Mat = { lit: hex("#3b6cae"), shade: hex("#223f78") };
const MUD: Mat = { lit: hex("#dbbd88"), shade: hex("#a98a5c") };
const STONE: Mat = { lit: hex("#dcc7a3"), shade: hex("#a48a66") };
const DARKWOOD: Mat = { lit: hex("#8c6a4a"), shade: hex("#5e4330") };
const PAPER: RGB = hex("#f4ecdc");
const SAND: RGB = hex("#ddc28f");
const SAND_SHADE: RGB = hex("#c6a56f");
const SAND_FAR: RGB = hex("#e6d2a8");
const WATER_FAR: RGB = hex("#8eacb0");
const WATER_NEAR: RGB = hex("#5b8690");
const WATER_DEEP: RGB = hex("#3f6b78");
const GREEN_D: RGB = hex("#4a6b37");
const GREEN_M: RGB = hex("#6d8c45");
const GREEN_L: RGB = hex("#9bb05c");
const GREEN_FAR: RGB = hex("#8a9a6e");
const GOLD: RGB = hex("#d9a63f");
const CREAM: RGB = hex("#f1e6c8");
const INK: RGB = hex("#3a2a22");
const INK_BLUE: RGB = hex("#1e3358");
const SHADOW: RGB = hex("#6b5a78");
const RED_SEAL: RGB = hex("#b8322a");
const SKY_TOP: RGB = hex("#7d9ec6");
const SKY_MID: RGB = hex("#c8c9c0");
const SKY_HOR: RGB = hex("#ecc99a");
const SUN_GLOW: RGB = hex("#f5d9a2");

// light from upper left, slightly in front
const LIGHT = norm3({ x: -0.55, y: 0.72, z: -0.42 });
function norm3(v: V3): V3 {
  const l = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / l, y: v.y / l, z: v.z / l };
}
function faceColor(m: Mat, n: V3): RGB {
  const d = clamp(n.x * LIGHT.x + n.y * LIGHT.y + n.z * LIGHT.z, 0, 1);
  return mixRGB(m.shade, m.lit, 0.18 + 0.82 * d);
}

// ------------------------------------------------------------
//  Scene geometry constants
// ------------------------------------------------------------
export const cam = new Camera(11, 4, 60);
export const HORIZON = cam.horizon;

const riverNear = (x: number) => 48 - 0.09 * x;
const riverFar = (x: number) => 150 - 0.09 * x;

// Etemenanki
const ZX = -75,
  ZZC = 565; // centre
const TIERS: [number, number][] = [
  [91, 33],
  [78, 18],
  [60, 6],
  [51, 6],
  [42, 6],
  [33, 6],
  [24, 15],
];
// Ishtar gate
const GX0 = 25,
  GX1 = 65,
  GZ = 190;
// Hanging gardens
const HX0 = -124,
  HX1 = -58,
  HZ = 222;

export interface BuiltScene {
  builder: SceneBuilder;
  sunScreen: P;
}

export function buildBabylon(): BuiltScene {
  const b = new SceneBuilder(cam, 20240521);
  const rng = new RNG(99);
  const pr = (x: number, y: number, z: number): P => cam.project(x, y, z);
  const sun: P = [640, 112];
  const palmRegions: { poly: P[]; color: RGB; o?: RegionOpts }[] = [];
  const boatRegions: { poly: P[]; color: RGB }[] = [];
  const figureStrokes: P[][] = [];
  const figureFills: { poly: P[]; color: RGB }[] = [];
  const quayRegions: { poly: P[]; color: RGB; o?: RegionOpts }[] = [];
  const ROBES: RGB[] = [CREAM, hex("#c89a5a"), hex("#3f5578"), hex("#a85a3c"), hex("#ece1cb")];
  /** robed figure silhouette at a 3D point */
  const figure = (x: number, y: number, z: number, opts: { staff?: boolean; jar?: boolean } = {}) => {
    const s = cam.scale(z);
    const [bx, by] = pr(x, y, z);
    const lean = rng.range(-0.06, 0.06) * s;
    const robe: P[] = [
      [bx - 0.24 * s, by],
      [bx + 0.24 * s, by],
      [bx + 0.17 * s + lean, by - 0.9 * s],
      [bx + 0.21 * s + lean, by - 1.32 * s],
      [bx + 0.07 * s + lean, by - 1.42 * s],
      [bx - 0.07 * s + lean, by - 1.42 * s],
      [bx - 0.21 * s + lean, by - 1.32 * s],
      [bx - 0.17 * s + lean, by - 0.9 * s],
    ];
    const head = catmull(blob(bx + lean, by - 1.58 * s, 0.14 * s, 0.16 * s, 8, 0.08), 3, true);
    figureStrokes.push([...robe, robe[0]], head);
    figureFills.push({ poly: robe, color: rng.pick(ROBES) });
    if (opts.staff) figureStrokes.push([[bx + 0.36 * s, by - 1.95 * s], [bx + 0.3 * s, by + 0.02 * s]]);
    if (opts.jar) {
      const jp = blob(bx - 0.2 * s + lean, by - 1.78 * s, 0.17 * s, 0.22 * s, 8, 0.1);
      figureStrokes.push(catmull(jp, 3, true));
      figureFills.push({ poly: jp, color: hex("#b9814a") });
    }
  };
  const jar = (x: number, z: number, r = 0.32) => {
    const s = cam.scale(z);
    const [cx, cy] = pr(x, 0, z);
    const body = blob(cx, cy - r * 1.3 * s, r * s, r * 1.35 * s, 10, 0.06);
    b.stroke(catmull(body, 4, true), { width: 1.3, alpha: 0.7, depth: z, occludable: false });
    b.stroke([[cx - r * 0.45 * s, cy - r * 2.7 * s], [cx - r * 0.4 * s, cy - r * 3.1 * s], [cx + r * 0.4 * s, cy - r * 3.1 * s], [cx + r * 0.45 * s, cy - r * 2.7 * s]], { width: 1.2, alpha: 0.65, depth: z, occludable: false });
    quayRegions.push({ poly: body, color: hex("#b9814a"), o: { layers: 10, alpha: 0.07, variance: 0.12, lift: 0.75, costMul: 0.4 } });
    figureStrokes.push(catmull(body, 4, true));
  };

  // ------------------------------------------------------------
  // helpers
  // ------------------------------------------------------------
  type FacePoly = { pts: V3[]; n: V3 };

  function boxFaces(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, topChain?: V3[]): FacePoly[] {
    const f: FacePoly[] = [];
    // front
    const front: V3[] = topChain
      ? [{ x: x0, y: y0, z: z0 }, { x: x1, y: y0, z: z0 }, ...topChain]
      : [
          { x: x0, y: y0, z: z0 },
          { x: x1, y: y0, z: z0 },
          { x: x1, y: y1, z: z0 },
          { x: x0, y: y1, z: z0 },
        ];
    f.push({ pts: front, n: { x: 0, y: 0, z: -1 } });
    if (x0 > 0)
      f.push({
        pts: [
          { x: x0, y: y0, z: z0 },
          { x: x0, y: y1, z: z0 },
          { x: x0, y: y1, z: z1 },
          { x: x0, y: y0, z: z1 },
        ],
        n: { x: -1, y: 0, z: 0 },
      });
    if (x1 < 0)
      f.push({
        pts: [
          { x: x1, y: y0, z: z0 },
          { x: x1, y: y0, z: z1 },
          { x: x1, y: y1, z: z1 },
          { x: x1, y: y1, z: z0 },
        ],
        n: { x: 1, y: 0, z: 0 },
      });
    if (cam.camY > y1)
      f.push({
        pts: [
          { x: x0, y: y1, z: z0 },
          { x: x1, y: y1, z: z0 },
          { x: x1, y: y1, z: z1 },
          { x: x0, y: y1, z: z1 },
        ],
        n: { x: 0, y: 1, z: 0 },
      });
    return f;
  }

  const edgeKeys = new Set<string>();
  function edgeKey(a: V3, b: V3) {
    const ka = `${a.x.toFixed(2)},${a.y.toFixed(2)},${a.z.toFixed(2)}`;
    const kb = `${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)}`;
    return ka < kb ? ka + "|" + kb : kb + "|" + ka;
  }

  interface BoxOpts {
    sketch?: boolean;
    paint?: boolean;
    occlude?: boolean;
    width?: number;
    alpha?: number;
    doubled?: boolean;
    style?: StrokeStyle;
    lift?: number;
    layers?: number;
    palpha?: number;
    variance?: number;
    mat?: Mat;
    topChain?: V3[];
    depth?: number;
    front?: V3[]; // custom front polygon (e.g. with arch notch)
    skipFrontEdges?: boolean;
  }

  /** draws box edges (sketch) / registers occluder / returns faces */
  function sketchBox(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: BoxOpts = {}): FacePoly[] {
    const faces = boxFaces(x0, x1, y0, y1, z0, z1, o.topChain);
    if (o.front) faces[0].pts = o.front;
    const depth = o.depth ?? z0;
    if (o.sketch !== false) {
      for (let fi = 0; fi < faces.length; fi++) {
        const f = faces[fi];
        if (fi === 0 && o.skipFrontEdges) continue;
        const pts = f.pts;
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i],
            bb = pts[(i + 1) % pts.length];
          const k = edgeKey(a, bb);
          if (edgeKeys.has(k)) continue;
          edgeKeys.add(k);
          b.stroke3([a, bb], {
            width: o.width ?? 1.5,
            alpha: o.alpha ?? 0.75,
            doubled: o.doubled ?? false,
            style: o.style ?? "pencil",
            depth,
          });
        }
      }
    }
    if (o.occlude !== false) {
      b.addOccluder(
        faces.map((f) => f.pts.map((p) => pr(p.x, p.y, p.z))),
        depth
      );
    }
    return faces;
  }

  function paintFaces(faces: FacePoly[], mat: Mat, o: RegionOpts = {}) {
    for (const f of faces) {
      b.region3(f.pts, faceColor(mat, f.n), { lift: 0.8, layers: 20, alpha: 0.055, variance: 0.22, edge: 0.03, ...o });
    }
  }

  /** zigzag merlon chain along a top edge from A to B (3D), returned in order A→B */
  function merlonChain(a: V3, bb: V3, h = 1.3, w = 1.4, gap = 1.1): V3[] {
    const dx = bb.x - a.x,
      dz = bb.z - a.z;
    const len = Math.hypot(dx, dz);
    const ux = dx / len,
      uz = dz / len;
    const out: V3[] = [];
    const at = (s: number, dy: number): V3 => ({ x: a.x + ux * s, y: a.y + dy, z: a.z + uz * s });
    out.push(at(0, 0));
    let s = gap * 0.5;
    while (s + w < len - gap * 0.3) {
      out.push(at(s, 0), at(s, h), at(s + w, h), at(s + w, 0));
      s += w + gap;
    }
    out.push(at(len, 0));
    return out;
  }

  /** hatch strokes clipped to a screen polygon */
  function hatch(poly: P[], angleDeg: number, spacing: number, o: { width?: number; alpha?: number; style?: StrokeStyle; depth?: number; color?: RGB; jitter?: number } = {}) {
    const ang = (angleDeg * Math.PI) / 180;
    const ca = Math.cos(ang),
      sa = Math.sin(ang);
    // rotate into hatch space: u along line, v across
    const rot = poly.map((p) => [p[0] * ca + p[1] * sa, -p[0] * sa + p[1] * ca] as P);
    let v0 = Infinity,
      v1 = -Infinity;
    for (const p of rot) {
      v0 = Math.min(v0, p[1]);
      v1 = Math.max(v1, p[1]);
    }
    const jit = o.jitter ?? 0.3;
    for (let v = v0 + spacing * rng.range(0.3, 0.9); v < v1; v += spacing * rng.range(1 - jit, 1 + jit)) {
      const xs: number[] = [];
      for (let i = 0; i < rot.length; i++) {
        const a = rot[i],
          c = rot[(i + 1) % rot.length];
        if (a[1] > v !== c[1] > v) {
          const t = (v - a[1]) / (c[1] - a[1]);
          xs.push(a[0] + (c[0] - a[0]) * t);
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const ua = xs[i] + rng.range(0, 2),
          ub = xs[i + 1] - rng.range(0, 2);
        if (ub - ua < 3) continue;
        const pa: P = [ua * ca - v * sa, ua * sa + v * ca];
        const pb: P = [ub * ca - v * sa, ub * sa + v * ca];
        b.stroke([pa, pb], { width: o.width ?? 1.1, alpha: o.alpha ?? 0.35, style: o.style ?? "soft", depth: o.depth, color: o.color, occludable: false });
      }
    }
  }

  /** ellipse-ish blob polygon (screen) */
  function blob(cx: number, cy: number, rx: number, ry: number, n = 14, wob = 0.18, rot = 0): P[] {
    const out: P[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + rng.gauss() * wob;
      const x = Math.cos(a) * rx * k,
        y = Math.sin(a) * ry * k;
      out.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    return out;
  }

  // animal silhouettes (unit box, facing left, y up)
  const BULL: P[] = [
    [0.0, 0.46], [0.05, 0.62], [0.1, 0.8], [0.13, 0.66], [0.2, 0.7], [0.3, 0.68], [0.5, 0.7], [0.72, 0.72], [0.9, 0.66], [1.0, 0.5], [0.98, 0.3],
    [0.94, 0.22], [0.9, 0.06], [0.9, 0.0], [0.84, 0.0], [0.82, 0.2], [0.76, 0.26], [0.7, 0.1], [0.7, 0.0], [0.64, 0.0], [0.62, 0.26], [0.42, 0.26],
    [0.4, 0.1], [0.4, 0.0], [0.34, 0.0], [0.32, 0.22], [0.26, 0.28], [0.24, 0.08], [0.24, 0.0], [0.18, 0.0], [0.16, 0.3], [0.08, 0.3], [0.02, 0.36],
  ];
  const DRAGON: P[] = [
    [0.0, 0.62], [0.06, 0.72], [0.14, 0.7], [0.12, 0.6], [0.16, 0.5], [0.22, 0.4], [0.3, 0.36], [0.5, 0.38], [0.7, 0.38], [0.86, 0.46], [0.96, 0.66],
    [1.0, 0.76], [0.98, 0.6], [0.92, 0.42], [0.88, 0.3], [0.84, 0.1], [0.84, 0.0], [0.78, 0.0], [0.76, 0.18], [0.7, 0.26], [0.6, 0.26], [0.58, 0.08],
    [0.58, 0.0], [0.52, 0.0], [0.5, 0.24], [0.34, 0.26], [0.32, 0.06], [0.32, 0.0], [0.26, 0.0], [0.24, 0.26], [0.18, 0.3], [0.1, 0.42], [0.06, 0.5],
  ];
  const LION: P[] = [
    [0.0, 0.5], [0.04, 0.66], [0.14, 0.78], [0.3, 0.8], [0.42, 0.7], [0.62, 0.68], [0.82, 0.7], [0.92, 0.62], [0.98, 0.78], [1.0, 0.72], [0.94, 0.48],
    [0.9, 0.3], [0.88, 0.04], [0.88, 0.0], [0.82, 0.0], [0.8, 0.22], [0.74, 0.3], [0.7, 0.08], [0.7, 0.0], [0.64, 0.0], [0.62, 0.3], [0.44, 0.3],
    [0.42, 0.06], [0.42, 0.0], [0.36, 0.0], [0.34, 0.3], [0.26, 0.32], [0.24, 0.06], [0.24, 0.0], [0.18, 0.0], [0.16, 0.34], [0.08, 0.34], [0.02, 0.4],
  ];

  /** place a silhouette on a vertical plane (3D face), facing direction along +u */
  function animal3(shape: P[], origin: V3, u: V3, len: number, h: number, color: RGB, flip: boolean, o: RegionOpts = {}) {
    const pts = shape.map(([sx, sy]) => {
      const uu = flip ? 1 - sx : sx;
      return { x: origin.x + u.x * uu * len, y: origin.y + sy * h, z: origin.z + u.z * uu * len };
    });
    b.region3(pts, color, { layers: 5, alpha: 0.32, variance: 0.08, depthDeform: 1, lift: 0.5, edge: 0.0, jitter: 0.4, ...o });
  }

  // ------------------------------------------------------------
  //  ACT: construct (guide lines)
  // ------------------------------------------------------------
  b.group("c-horizon", "construct", { rest: 0.5, speed: 1.6 });
  b.stroke([[-30, HORIZON], [1000, HORIZON + 2]], { style: "construction", width: 1.3, alpha: 0.45, occludable: false, waver: 2.2 });
  b.stroke([[980, HORIZON + 2], [1950, HORIZON - 1]], { style: "construction", width: 1.3, alpha: 0.45, occludable: false, waver: 2.2 });
  // vanishing point cross
  b.stroke([[W / 2 - 14, HORIZON], [W / 2 + 14, HORIZON]], { style: "construction", width: 1.2, alpha: 0.5, occludable: false });
  b.stroke([[W / 2, HORIZON - 14], [W / 2, HORIZON + 14]], { style: "construction", width: 1.2, alpha: 0.5, occludable: false });

  b.group("c-river", "construct", { rest: 0.4, speed: 1.5 });
  {
    const near: P[] = [],
      far: P[] = [];
    for (let x = -420; x <= 420; x += 30) {
      near.push(pr(x, 0, riverNear(x)));
      far.push(pr(x, 0, riverFar(x)));
    }
    b.stroke(near, { style: "construction", width: 1.3, alpha: 0.42, occludable: false, waver: 2 });
    b.stroke(far.reverse(), { style: "construction", width: 1.3, alpha: 0.42, occludable: false, waver: 2 });
  }

  b.group("c-masses", "construct", { rest: 0.5, speed: 1.4 });
  {
    // ziggurat envelope: base line, apex guides
    const w0 = TIERS[0][0];
    const zf = ZZC - w0 / 2;
    const totalH = TIERS.reduce((s, t) => s + t[1], 0);
    const bl = pr(ZX - w0 / 2, 0, zf),
      br = pr(ZX + w0 / 2, 0, zf);
    const apexL = pr(ZX - 12, totalH, zf),
      apexR = pr(ZX + 12, totalH, zf);
    b.stroke([bl, br], { style: "construction", alpha: 0.45, occludable: false, waver: 2 });
    b.stroke([bl, apexL], { style: "construction", alpha: 0.45, occludable: false, waver: 2 });
    b.stroke([br, apexR], { style: "construction", alpha: 0.45, occludable: false, waver: 2 });
    b.stroke([apexL, apexR], { style: "construction", alpha: 0.45, occludable: false, waver: 2 });
    // centre axis
    b.stroke([pr(ZX, 0, zf), pr(ZX, totalH + 10, zf)], { style: "construction", alpha: 0.35, occludable: false, waver: 2.5 });
    // gate envelope
    const g0 = pr(GX0 - 2, 0, GZ),
      g1 = pr(GX1 + 2, 0, GZ),
      g2 = pr(GX1 + 2, 24, GZ),
      g3 = pr(GX0 - 2, 24, GZ);
    b.stroke([g0, g1, g2, g3, g0], { style: "construction", alpha: 0.45, occludable: false, waver: 2 });
    // gardens envelope
    const h0 = pr(HX0, 0, HZ),
      h1 = pr(HX1 + 12, 0, HZ),
      h2 = pr(HX1 + 12, 26, HZ),
      h3 = pr(HX0, 26, HZ);
    b.stroke([h0, h1, h2, h3, h0], { style: "construction", alpha: 0.45, occludable: false, waver: 2 });
    // palm axis & crown circle (left big palm)
    const pb = pr(-13, 0, 34),
      pc = pr(-13 + 1.6, 15.5, 34);
    b.stroke([pb, pc], { style: "construction", alpha: 0.35, occludable: false, waver: 2.5 });
    b.stroke(catmull(blob(pc[0], pc[1] - 10, 230, 175, 18, 0.05), 6, true), { style: "construction", alpha: 0.32, occludable: false, waver: 2.5, step: 7 });
  }

  // ------------------------------------------------------------
  //  ACT: ziggurat (Etemenanki)
  // ------------------------------------------------------------
  const zigFaces: { faces: FacePoly[]; mat: Mat }[] = [];
  {
    let y = 0;
    for (let i = 0; i < TIERS.length; i++) {
      const [w, h] = TIERS[i];
      b.group(`z-tier-${i}`, "ziggurat", { rest: 0.25, speed: 1.1 });
      const x0 = ZX - w / 2,
        x1 = ZX + w / 2,
        z0 = ZZC - w / 2,
        z1 = ZZC + w / 2;
      const mat = i === TIERS.length - 1 ? GLAZE : BRICK;
      const faces = sketchBox(x0, x1, y, y + h, z0, z1, { width: 1.6, alpha: 0.78, doubled: i < 2, depth: z0 - 0.01 * i });
      zigFaces.push({ faces, mat });
      if (i === TIERS.length - 1) {
        // temple: door + horn-like finials
        const dz = z0;
        const cx = ZX;
        b.stroke3(
          [
            { x: cx - 2.2, y, z: dz },
            { x: cx - 2.2, y: y + 7, z: dz },
            { x: cx + 2.2, y: y + 7, z: dz },
            { x: cx + 2.2, y, z: dz },
          ],
          { width: 1.4, alpha: 0.7, depth: z0 - 1 }
        );
        b.stroke3(
          [
            { x: x0 - 1, y: y + h, z: dz },
            { x: x0 - 1, y: y + h + 3, z: dz },
            { x: x0 + 2, y: y + h, z: dz },
          ],
          { width: 1.4, alpha: 0.7, depth: z0 - 1 }
        );
        b.stroke3(
          [
            { x: x1 + 1, y: y + h, z: dz },
            { x: x1 + 1, y: y + h + 3, z: dz },
            { x: x1 - 2, y: y + h, z: dz },
          ],
          { width: 1.4, alpha: 0.7, depth: z0 - 1 }
        );
      }
      y += h;
    }
    // central stair ramp (projects forward from first tier)
    b.group("z-stairs", "ziggurat", { rest: 0.4, speed: 1.1 });
    const h1 = TIERS[0][1];
    const zf = ZZC - TIERS[0][0] / 2;
    const sx0 = ZX - 5,
      sx1 = ZX + 5,
      zs = zf - 30;
    const rampTop: V3[] = [
      { x: sx0, y: 0, z: zs },
      { x: sx1, y: 0, z: zs },
      { x: sx1, y: h1, z: zf },
      { x: sx0, y: h1, z: zf },
    ];
    const rampSide: V3[] = [
      { x: sx1, y: 0, z: zs },
      { x: sx1, y: 0, z: zf },
      { x: sx1, y: h1, z: zf },
    ];
    for (let i = 0; i < 4; i++) b.stroke3([rampTop[i], rampTop[(i + 1) % 4]], { width: 1.5, alpha: 0.75, depth: zs });
    b.stroke3([rampSide[0], rampSide[1]], { width: 1.5, alpha: 0.75, depth: zs });
    b.stroke3([rampSide[1], rampSide[2]], { width: 1.5, alpha: 0.75, depth: zs });
    b.addOccluder([rampTop.map((p) => pr(p.x, p.y, p.z)), rampSide.map((p) => pr(p.x, p.y, p.z))], zs);
    // steps on the ramp
    for (let s = 0.08; s < 1; s += 0.085) {
      const y = h1 * s,
        z = zs + (zf - zs) * s;
      b.stroke3([{ x: sx0, y, z }, { x: sx1, y, z }], { width: 1, alpha: 0.5, style: "soft", depth: zs - 1 });
    }
    // lateral stairs on the front face (two diagonals each side)
    const x0 = ZX - TIERS[0][0] / 2,
      x1 = ZX + TIERS[0][0] / 2;
    for (const [xa, xb] of [
      [x0 + 2, sx0],
      [x1 - 2, sx1],
    ]) {
      b.stroke3([{ x: xa, y: 0, z: zf - 0.5 }, { x: xb, y: h1, z: zf - 0.5 }], { width: 1.3, alpha: 0.65, depth: zf - 1 });
      b.stroke3([{ x: xa + (xa < xb ? 4 : -4), y: 0, z: zf - 0.5 }, { x: xb + (xa < xb ? 3 : -3), y: h1 - 2, z: zf - 0.5 }], { width: 1.2, alpha: 0.55, depth: zf - 1 });
    }
    // right (shadow) side hatch of first two tiers
    b.group("z-hatch", "ziggurat", { rest: 0.6, speed: 1.5 });
    for (let i = 0; i < 3; i++) {
      const f = zigFaces[i].faces.find((f) => f.n.x === 1);
      if (f) hatch(f.pts.map((p) => pr(p.x, p.y, p.z)), 62, 7, { alpha: 0.3, width: 1 });
    }
    // brick course hints on tier 1 front
    const f0 = zigFaces[0].faces[0];
    const fp = f0.pts.map((p) => pr(p.x, p.y, p.z));
    for (let k = 0; k < 5; k++) {
      const yy = k * 6.4 + 3;
      const a = pr(x0 + 3 + k * 2, yy, zf),
        c = pr(x0 + 24 + k * 5, yy, zf);
      b.stroke([a, c], { width: 1, alpha: 0.4, style: "soft", depth: zf - 1 });
    }
    void fp;
  }

  // ------------------------------------------------------------
  //  ACT: gate (Ishtar gate + walls)
  // ------------------------------------------------------------
  const gateFaces: { faces: FacePoly[]; mat: Mat; o?: RegionOpts }[] = [];
  const wallFaces: { faces: FacePoly[]; mat: Mat }[] = [];
  {
    const TW = 10,
      TH = 23,
      TD = 12,
      WH = 17; // tower width/height/depth, gate wall height
    const z0 = GZ,
      z1 = GZ + TD;
    // rear (inner) gate: taller
    b.group("g-rear", "gate", { rest: 0.3, speed: 1.2 });
    const rz0 = GZ + TD + 3,
      rz1 = rz0 + 14;
    const rTH = 29,
      rWH = 22;
    const rl = sketchBox(GX0 - 1, GX0 + TW + 1, 0, rTH, rz0, rz1, { topChain: merlonChain({ x: GX0 + TW + 1, y: rTH, z: rz0 }, { x: GX0 - 1, y: rTH, z: rz0 }), width: 1.4, alpha: 0.7 });
    const rr = sketchBox(GX1 - TW - 1, GX1 + 1, 0, rTH, rz0, rz1, { topChain: merlonChain({ x: GX1 + 1, y: rTH, z: rz0 }, { x: GX1 - TW - 1, y: rTH, z: rz0 }), width: 1.4, alpha: 0.7 });
    const rm = sketchBox(GX0 + TW + 1, GX1 - TW - 1, 0, rWH, rz0, rz1, { topChain: merlonChain({ x: GX1 - TW - 1, y: rWH, z: rz0 }, { x: GX0 + TW + 1, y: rWH, z: rz0 }), width: 1.4, alpha: 0.7, front: archFront(GX0 + TW + 1, GX1 - TW - 1, 0, rWH, rz0, 38, 52, 15.5) });
    gateFaces.push({ faces: rl, mat: GLAZE }, { faces: rr, mat: GLAZE }, { faces: rm, mat: GLAZE });

    // front towers
    b.group("g-tower-l", "gate", { rest: 0.3, speed: 1.1 });
    const tl = sketchBox(GX0, GX0 + TW, 0, TH, z0, z1, { topChain: merlonChain({ x: GX0 + TW, y: TH, z: z0 }, { x: GX0, y: TH, z: z0 }), width: 1.7, alpha: 0.8, doubled: true });
    b.group("g-tower-r", "gate", { rest: 0.3, speed: 1.1 });
    const tr = sketchBox(GX1 - TW, GX1, 0, TH, z0, z1, { topChain: merlonChain({ x: GX1, y: TH, z: z0 }, { x: GX1 - TW, y: TH, z: z0 }), width: 1.7, alpha: 0.8, doubled: true });
    b.group("g-wall", "gate", { rest: 0.35, speed: 1.1 });
    const archF = archFront(GX0 + TW, GX1 - TW, 0, WH, z0, 39.5, 50.5, 12.5);
    const tm = sketchBox(GX0 + TW, GX1 - TW, 0, WH, z0, z1, { topChain: merlonChain({ x: GX1 - TW, y: WH, z: z0 }, { x: GX0 + TW, y: WH, z: z0 }), width: 1.7, alpha: 0.8, front: archF, doubled: true });
    gateFaces.push({ faces: tl, mat: GLAZE }, { faces: tr, mat: GLAZE }, { faces: tm, mat: GLAZE });
    // arch inner line (depth of the passage)
    b.stroke3(
      [
        { x: 39.5, y: 0, z: z1 },
        { x: 39.5, y: 7, z: z1 },
      ],
      { width: 1.2, alpha: 0.5, style: "soft", depth: z0 + 0.1, occludable: false }
    );
    // cornice band lines on towers
    for (const [xa, xb] of [
      [GX0, GX0 + TW],
      [GX1 - TW, GX1],
    ]) {
      b.stroke3([{ x: xa, y: TH - 3.2, z: z0 - 0.01 }, { x: xb, y: TH - 3.2, z: z0 - 0.01 }], { width: 1.1, alpha: 0.55, style: "soft", depth: z0 - 1 });
      b.stroke3([{ x: xa, y: TH - 4.4, z: z0 - 0.01 }, { x: xb, y: TH - 4.4, z: z0 - 0.01 }], { width: 1.1, alpha: 0.45, style: "soft", depth: z0 - 1 });
    }

    // city walls
    b.group("g-walls", "gate", { rest: 0.4, speed: 1.3 });
    const WHt = 12.5,
      WT = 6;
    // left segment along z=190 from gate to x=-30
    const wl = sketchBox(-30, GX0, 0, WHt, z0, z0 + WT, { topChain: merlonChain({ x: GX0, y: WHt, z: z0 }, { x: -30, y: WHt, z: z0 }, 1.4, 1.6, 1.3), width: 1.4, alpha: 0.7 });
    // corner going back
    const wc = sketchBox(-36, -30, 0, WHt, z0 + WT, 250, { width: 1.4, alpha: 0.7, topChain: merlonChain({ x: -30, y: WHt, z: z0 + WT }, { x: -36, y: WHt, z: z0 + WT }, 1.4, 1.6, 1.3) });
    // far left segment along z=250
    const wf = sketchBox(-330, -30, 0, WHt, 250, 256, { topChain: merlonChain({ x: -30, y: WHt, z: 250 }, { x: -330, y: WHt, z: 250 }, 1.4, 1.6, 1.3), width: 1.3, alpha: 0.6 });
    // right segment
    const wr = sketchBox(GX1, 330, 0, WHt, z0, z0 + WT, { topChain: merlonChain({ x: 330, y: WHt, z: z0 }, { x: GX1, y: WHt, z: z0 }, 1.4, 1.6, 1.3), width: 1.4, alpha: 0.7 });
    wallFaces.push({ faces: wl, mat: MUD }, { faces: wc, mat: MUD }, { faces: wf, mat: MUD }, { faces: wr, mat: MUD });
    // towers along the right wall
    for (const tx of [110, 170, 240]) {
      const t = sketchBox(tx, tx + 7, 0, 15.5, z0 - 1.5, z0 + WT + 1.5, { topChain: merlonChain({ x: tx + 7, y: 15.5, z: z0 - 1.5 }, { x: tx, y: 15.5, z: z0 - 1.5 }, 1.2, 1.3, 1.1), width: 1.3, alpha: 0.65 });
      wallFaces.push({ faces: t, mat: MUD });
    }
    for (const tx of [-110, -180, -260]) {
      const t = sketchBox(tx, tx + 7, 0, 15.5, 250 - 1.5, 256 + 1.5, { topChain: merlonChain({ x: tx + 7, y: 15.5, z: 248.5 }, { x: tx, y: 15.5, z: 248.5 }, 1.2, 1.3, 1.1), width: 1.2, alpha: 0.55 });
      wallFaces.push({ faces: t, mat: MUD });
    }

    // processional way walls (lion walls) between bridge end and gate
    b.group("g-way", "gate", { rest: 0.4, speed: 1.2 });
    const pw1 = sketchBox(36, 38, 0, 6.5, 150, GZ, { width: 1.3, alpha: 0.65 });
    const pw2 = sketchBox(52, 54, 0, 6.5, 150, GZ, { width: 1.3, alpha: 0.65 });
    wallFaces.push({ faces: pw1, mat: GLAZE }, { faces: pw2, mat: GLAZE });
    // paving lines of the way
    for (let z = 152; z < GZ; z += 6) b.stroke3([{ x: 38.5, y: 0, z }, { x: 51.5, y: 0, z }], { width: 1, alpha: 0.35, style: "soft", depth: z - 1 });

    // shadow hatch on gate side faces
    b.group("g-hatch", "gate", { rest: 0.6, speed: 1.6 });
    for (const gf of [tl, tr, tm, rl]) {
      const f = gf.find((f) => f.n.x === -1);
      if (f) hatch(f.pts.map((p) => pr(p.x, p.y, p.z)), 70, 6, { alpha: 0.32 });
    }
    // hatch inside arch (dark passage)
    const archPoly = archF.slice(1, -1); // approximate
    void archPoly;
    const inner: P[] = [];
    const arcPts = archFront(GX0 + TW, GX1 - TW, 0, WH, z0, 39.5, 50.5, 12.5).slice(1, 1 + 2 + 13);
    for (const p of arcPts) inner.push(pr(p.x, p.y, p.z));
    hatch(inner, 80, 5, { alpha: 0.45, width: 1.2 });
  }

  function archFront(x0: number, x1: number, y0: number, y1: number, z: number, ox0: number, ox1: number, ah: number): V3[] {
    const r = (ox1 - ox0) / 2;
    const cx = (ox0 + ox1) / 2;
    const spring = ah - r;
    const pts: V3[] = [{ x: x0, y: y0, z }, { x: ox0, y: y0, z }, { x: ox0, y: spring, z }];
    for (let i = 1; i < 12; i++) {
      const a = Math.PI - (i / 12) * Math.PI;
      pts.push({ x: cx + Math.cos(a) * r, y: spring + Math.sin(a) * r, z });
    }
    pts.push({ x: ox1, y: spring, z }, { x: ox1, y: y0, z }, { x: x1, y: y0, z });
    // merlons from x1 to x0
    const chain = merlonChain({ x: x1, y: y1, z }, { x: x0, y: y1, z });
    pts.push(...chain);
    return pts;
  }

  // ------------------------------------------------------------
  //  ACT: gardens + river + bridge
  // ------------------------------------------------------------
  const gardenFaces: { faces: FacePoly[]; mat: Mat }[] = [];
  const gardenGreens: P[][] = [];
  const gardenTopZ: number[] = [];
  {
    const tiers = [
      [HX0, HX1, 0, 7, HZ, HZ + 52],
      [HX0 + 7, HX1 - 2, 7, 13, HZ + 9, HZ + 48],
      [HX0 + 15, HX1 - 5, 13, 19, HZ + 18, HZ + 44],
      [HX0 + 24, HX1 - 9, 19, 25, HZ + 27, HZ + 40],
    ];
    for (let i = 0; i < tiers.length; i++) {
      const [x0, x1, y0, y1, z0, z1] = tiers[i];
      b.group(`h-tier-${i}`, "gardens", { rest: 0.25, speed: 1.1 });
      const f = sketchBox(x0, x1, y0, y1, z0, z1, { width: 1.5, alpha: 0.75, doubled: i === 0 });
      gardenFaces.push({ faces: f, mat: STONE });
      gardenTopZ.push(z0);
      // arcade on the front face
      const n = Math.floor((x1 - x0) / 5.5);
      const aw = (x1 - x0) / n;
      for (let k = 0; k < n; k++) {
        const ax0 = x0 + k * aw + 1,
          ax1 = x0 + (k + 1) * aw - 1;
        const r = (ax1 - ax0) / 2;
        const pts: V3[] = [{ x: ax0, y: y0, z: z0 }, { x: ax0, y: y1 - 1.6 - r, z: z0 }];
        for (let j = 0; j <= 8; j++) {
          const a = Math.PI - (j / 8) * Math.PI;
          pts.push({ x: (ax0 + ax1) / 2 + Math.cos(a) * r, y: y1 - 1.6 - r + Math.sin(a) * r, z: z0 });
        }
        pts.push({ x: ax1, y: y0, z: z0 });
        b.stroke3(pts, { width: 1.2, alpha: 0.6, depth: z0 - 1, smooth: false });
      }
    }
    // vegetation scribbles on each terrace edge
    b.group("h-green", "gardens", { rest: 0.4, speed: 1.4 });
    for (let i = 0; i < tiers.length; i++) {
      const [x0, x1, , y1, z0] = tiers[i];
      const n = Math.floor((x1 - x0) / 4);
      for (let k = 0; k < n; k++) {
        const x = x0 + (k + 0.5) * ((x1 - x0) / n) + rng.range(-1, 1);
        const c = pr(x, y1 + 0.5, z0 + rng.range(-1, 2));
        const s = cam.scale(z0);
        const rx = s * rng.range(1.6, 2.6),
          ry = s * rng.range(1.5, 2.6);
        const poly = blob(c[0], c[1] - ry * 0.6, rx, ry, 10, 0.25);
        gardenGreens.push(poly);
        // scribble stroke
        const sc: P[] = [];
        for (let j = 0; j < 14; j++) {
          const a = j * 2.3;
          sc.push([c[0] + Math.cos(a) * rx * rng.range(0.3, 1), c[1] - ry * 0.6 + Math.sin(a) * ry * rng.range(0.3, 1)]);
        }
        b.stroke(sc, { width: 1.1, alpha: 0.5, style: "soft", depth: z0 - 2, smooth: true, occludable: false });
      }
    }
    // hanging vines over terrace fronts
    for (let i = 0; i < tiers.length; i++) {
      const [x0, x1, , y1, z0] = tiers[i];
      for (let k = 0; k < 6; k++) {
        const x = rng.range(x0 + 2, x1 - 2);
        const top = pr(x, y1, z0 - 0.2);
        const len = cam.scale(z0) * rng.range(2, 4.5);
        const pts: P[] = [];
        for (let j = 0; j <= 5; j++) pts.push([top[0] + Math.sin(j * 1.3 + k) * 3, top[1] + (len * j) / 5]);
        b.stroke(pts, { width: 1, alpha: 0.45, style: "soft", depth: z0 - 2, smooth: true, occludable: false });
      }
    }
    // small palms on terraces
    for (const [x, tier] of [
      [HX0 + 10, 0],
      [HX1 - 8, 1],
      [HX0 + 30, 2],
      [HX1 - 16, 3],
      [HX0 + 40, 0],
    ]) {
      const [, , , y1, z0] = tiers[tier];
      palm(x, y1, z0 + 4, rng.range(6, 8), rng.range(0.1, 0.4), { fronds: 8, width: 1.1, alpha: 0.55, mini: true });
    }
  }

  // river banks (refined) & bridge & boats
  const riverPoly: P[] = [];
  let bridgeFaces: { deck: FacePoly[]; piers: FacePoly[][] } | null = null;
  {
    b.group("r-banks", "gardens", { rest: 0.3, speed: 1.3 });
    const near: P[] = [],
      far: P[] = [];
    for (let x = -460; x <= 460; x += 20) {
      near.push(pr(x, 0, riverNear(x) + Math.sin(x / 37) * 2.5));
      far.push(pr(x, 0, riverFar(x) + Math.cos(x / 51) * 3));
    }
    b.stroke(near, { width: 1.4, alpha: 0.6, style: "soft", occludable: false, smooth: true });
    b.stroke(far, { width: 1.2, alpha: 0.5, style: "soft", occludable: false, smooth: true });
    riverPoly.push(...near, ...far.slice().reverse());
    // reeds on near bank (clusters)
    for (let k = 0; k < 26; k++) {
      const x = rng.range(-120, 110);
      const z = riverNear(x) - rng.range(1, 6);
      const base = pr(x, 0, z);
      const s = cam.scale(z);
      for (let j = 0; j < 5; j++) {
        const hgt = s * rng.range(1.4, 2.6);
        const dx = rng.range(-s * 0.9, s * 0.9);
        b.stroke([[base[0] + dx, base[1]], [base[0] + dx + rng.range(-6, 6), base[1] - hgt]], { width: 1, alpha: 0.45, style: "soft", occludable: false, waver: 1.6 });
      }
    }

    // stone quay along the near bank
    b.group("r-quay", "gardens", { rest: 0.3, speed: 1.2 });
    {
      const qx0 = -46,
        qx1 = 30;
      const zb = (x: number) => riverNear(x) - 0.9;
      const qf: P[] = [pr(qx0, 0, zb(qx0)), pr(qx1, 0, zb(qx1)), pr(qx1, 1, zb(qx1)), pr(qx0, 1, zb(qx0))];
      const qt: P[] = [pr(qx0, 1, zb(qx0)), pr(qx1, 1, zb(qx1)), pr(qx1, 1, zb(qx1) + 0.7), pr(qx0, 1, zb(qx0) + 0.7)];
      b.stroke([qf[3], qf[2]], { width: 1.5, alpha: 0.75, doubled: true, occludable: false });
      b.stroke([qf[0], qf[1]], { width: 1.3, alpha: 0.6, occludable: false });
      b.stroke([qt[3], qt[2]], { width: 1.3, alpha: 0.6, occludable: false });
      for (let x = qx0 + 1.5; x < qx1; x += 2.4) {
        b.stroke([pr(x, 0, zb(x)), pr(x, 1, zb(x))], { width: 1, alpha: 0.45, style: "soft", occludable: false });
      }
      quayRegions.push({ poly: qf, color: faceColor(STONE, { x: 0, y: 0, z: -1 }), o: { layers: 12, alpha: 0.06, variance: 0.15, lift: 0.8 } });
      quayRegions.push({ poly: qt, color: faceColor(STONE, { x: 0, y: 1, z: 0 }), o: { layers: 10, alpha: 0.06, variance: 0.15, lift: 0.8 } });
      b.addOccluder([qf, qt], zb(0));
      // mooring posts
      for (const x of [-30, -8, 14]) {
        b.stroke([pr(x, 1, zb(x) + 0.3), pr(x, 2.2, zb(x) + 0.3)], { width: 1.4, alpha: 0.7, occludable: false });
      }
      // jars stacked on the quay
      jar(-24, 41);
      jar(-22.6, 41.6, 0.3);
      jar(-23.4, 39.6, 0.34);
      jar(6, 40.5, 0.3);
    }

    // bridge
    b.group("r-bridge", "gardens", { rest: 0.35, speed: 1.1 });
    const bx0 = 41,
      bx1 = 49;
    const deck = sketchBox(bx0, bx1, 4.2, 5.2, 76, 150, { width: 1.5, alpha: 0.75, doubled: true });
    const piers: FacePoly[][] = [];
    for (let z = 84; z < 150; z += 10.5) {
      const p = sketchBox(bx0 + 1, bx1 - 1, 0, 4.2, z, z + 7, { width: 1.3, alpha: 0.7 });
      piers.push(p);
      // pointed cutwater
      b.stroke3([{ x: bx0 + 1, y: 0, z }, { x: 45, y: 0, z: z - 3 }, { x: bx1 - 1, y: 0, z }], { width: 1.2, alpha: 0.6, depth: z - 3 });
      b.stroke3([{ x: 45, y: 0, z: z - 3 }, { x: 45, y: 4.2, z: z - 3 }], { width: 1.2, alpha: 0.6, depth: z - 3 });
    }
    // parapet lines
    b.stroke3([{ x: bx0, y: 6.2, z: 76 }, { x: bx0, y: 6.2, z: 150 }], { width: 1.1, alpha: 0.55, style: "soft", depth: 75 });
    b.stroke3([{ x: bx1, y: 6.2, z: 76 }, { x: bx1, y: 6.2, z: 150 }], { width: 1.1, alpha: 0.55, style: "soft", depth: 75 });
    bridgeFaces = { deck, piers };

    // boats
    b.group("r-boats", "gardens", { rest: 0.4, speed: 1.1 });
    boat(-4, 54.5, 9.5, 0.08); // moored at the quay
    boat(-62, 103, 7.5, 0.1);
    boat(-18, 122, 6.5, -0.05);
    boat(14, 96, 8, 0.2);
    coracle(-90, 112, 2.4);
    coracle(-38, 95, 2.6);
  }

  // ------------------------------------------------------------
  //  ACT: foreground (palms, groves, figures, birds)
  // ------------------------------------------------------------

  interface PalmOpts {
    fronds?: number;
    width?: number;
    alpha?: number;
    mini?: boolean;
  }
  function palm(x: number, y0: number, z: number, h: number, lean: number, o: PalmOpts = {}) {
    const s = cam.scale(z);
    const n = o.fronds ?? 13;
    const seed = rng.fork();
    // trunk in 3D: slight curve
    const trunk: V3[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      trunk.push({ x: x + lean * h * t * t + Math.sin(t * 5 + x) * 0.15, y: y0 + h * t, z: z - t * 0.5 });
    }
    const top = trunk[trunk.length - 1];
    const rBase = o.mini ? 0.22 : 0.45,
      rTop = o.mini ? 0.15 : 0.3;
    const left: P[] = [],
      right: P[] = [];
    for (let i = 0; i < trunk.length; i++) {
      const r = rBase + (rTop - rBase) * (i / 8);
      left.push(pr(trunk[i].x - r, trunk[i].y, trunk[i].z));
      right.push(pr(trunk[i].x + r, trunk[i].y, trunk[i].z));
    }
    const w = o.width ?? 1.6,
      al = o.alpha ?? 0.78;
    b.stroke(left, { width: w, alpha: al, depth: z, doubled: !o.mini, smooth: true });
    b.stroke(right, { width: w, alpha: al, depth: z, doubled: !o.mini, smooth: true });
    const trunkPoly = [...left, ...right.slice().reverse()];
    palmRegions.push({ poly: trunkPoly, color: mixRGB(DARKWOOD.lit, DARKWOOD.shade, 0.45), o: { layers: 18, alpha: 0.07, variance: 0.12, lift: 0.7, jitter: 1 } });
    if (!o.mini) {
      b.addOccluder([trunkPoly], z);
      // trunk scale marks
      for (let i = 1; i < 8; i++) {
        const t = i / 8;
        const q = trunk[i];
        const r = rBase + (rTop - rBase) * t;
        for (const side of [-1, 1]) {
          const a = pr(q.x + side * r * 0.9, q.y - 0.3, q.z),
            c = pr(q.x + side * r * 0.1, q.y + 0.35, q.z);
          b.stroke([a, c], { width: 1, alpha: 0.4, style: "soft", depth: z - 1, occludable: false });
        }
      }
    }
    // fronds
    for (let k = 0; k < n; k++) {
      const ang = (k / n) * Math.PI * 2 + seed.range(-0.2, 0.2) + 0.3;
      const L = h * (o.mini ? 0.5 : 0.3) * seed.range(0.85, 1.15);
      const droop = seed.range(0.35, 0.8);
      const rise = seed.range(0.1, 0.3);
      const spine: V3[] = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const reach = L * t;
        const hh = rise * L * Math.sin(t * Math.PI) - droop * L * t * t;
        spine.push({ x: top.x + Math.cos(ang) * reach, y: top.y + hh + 0.3, z: top.z + Math.sin(ang) * reach * 0.9 });
      }
      const sp = spine.map((p) => pr(p.x, p.y, p.z));
      b.stroke(sp, { width: w * 0.95, alpha: al, depth: z, smooth: true });
      if (!o.mini) {
        // leaflets: sawtooth each side
        for (const side of [-1, 1]) {
          const saw: P[] = [];
          for (let i = 1; i < sp.length; i++) {
            const a = sp[i - 1],
              c = sp[i];
            let nx = -(c[1] - a[1]),
              ny = c[0] - a[0];
            const nl = Math.hypot(nx, ny) || 1;
            nx /= nl;
            ny /= nl;
            const lw = s * 0.36 * (1 - (i / sp.length) * 0.6);
            const m: P = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
            saw.push(a, [m[0] + nx * lw * side + (c[0] - a[0]) * 0.3, m[1] + ny * lw * side + (c[1] - a[1]) * 0.3]);
          }
          saw.push(sp[sp.length - 1]);
          b.stroke(saw, { width: 1, alpha: 0.48, style: "soft", depth: z - 1, step: 4, waver: 0.5, occludable: false });
        }
      }
      // frond polygon with serrated (leaflet) edges
      const lp: P[] = [],
        rp: P[] = [];
      const dense = catmull(sp, o.mini ? 2 : 3);
      for (let i = 0; i < dense.length; i++) {
        const a = dense[Math.max(0, i - 1)],
          c = dense[Math.min(dense.length - 1, i + 1)];
        let nx = -(c[1] - a[1]),
          ny = c[0] - a[0];
        const nl = Math.hypot(nx, ny) || 1;
        nx /= nl;
        ny /= nl;
        const t = i / (dense.length - 1);
        const serr = i % 2 === 0 ? 1 : 0.42;
        const lw = s * (o.mini ? 0.4 : 0.36) * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5) * (1 - t * 0.45) * serr + 0.5;
        lp.push([dense[i][0] + nx * lw, dense[i][1] + ny * lw]);
        rp.push([dense[i][0] - nx * lw, dense[i][1] - ny * lw]);
      }
      const poly = [...lp, ...rp.reverse()];
      const facing = Math.sin(ang) < 0 ? 1 : 0; // fronds towards viewer slightly darker
      const col = mixRGB(GREEN_L, GREEN_D, 0.35 + 0.45 * facing + seed.range(-0.15, 0.15));
      palmRegions.push({ poly, color: col, o: { layers: 14, alpha: 0.065, variance: 0.18, lift: 0.55, depthDeform: 2, jitter: 1 } });
    }
    if (!o.mini) {
      // date clusters
      for (const side of [-1, 1]) {
        const c = pr(top.x + side * 0.7, top.y - 0.7, top.z);
        palmRegions.push({ poly: blob(c[0], c[1], s * 0.3, s * 0.48, 10, 0.2), color: hex("#c2792f"), o: { layers: 8, alpha: 0.07, variance: 0.3, lift: 0.4 } });
        b.stroke(catmull(blob(c[0], c[1], s * 0.28, s * 0.45, 8, 0.25), 4, true), { width: 1, alpha: 0.5, style: "soft", depth: z - 1, occludable: false });
      }
    }
  }

  function boat(x: number, z: number, len: number, tilt: number) {
    const s = cam.scale(z);
    const c = pr(x, 0, z);
    const hull: P[] = [];
    const n = 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      hull.push([c[0] + (t - 0.5) * len * s, c[1] - 0.35 * s + Math.pow(Math.abs(t - 0.5) * 2, 2.2) * -1.3 * s * (1 + tilt * (t - 0.5))]);
    }
    const bottom: P[] = [];
    for (let i = n; i >= 0; i--) {
      const t = i / n;
      bottom.push([c[0] + (t - 0.5) * len * s * 0.82, c[1] + 0.25 * s * Math.sin(t * Math.PI)]);
    }
    b.stroke(hull, { width: 1.4, alpha: 0.72, depth: z, smooth: true });
    b.stroke(bottom, { width: 1.3, alpha: 0.68, depth: z, smooth: true });
    boatRegions.push({ poly: [...hull, ...bottom], color: hex("#a8803f") });
    // rower figure + pole
    const fx = c[0] - len * s * 0.1;
    figureStrokes.push([[fx, c[1] - 0.3 * s], [fx + 0.1 * s, c[1] - 1.9 * s]]);
    figureStrokes.push([[fx + 0.4 * s, c[1] - 1.2 * s], [fx - 0.6 * s, c[1] + 0.4 * s]]);
    // cargo bundle
    const bx = c[0] + len * s * 0.2;
    b.stroke(catmull(blob(bx, c[1] - 0.8 * s, 1.1 * s, 0.6 * s, 8, 0.2), 4, true), { width: 1, alpha: 0.5, style: "soft", depth: z - 1 });
  }
  function coracle(x: number, z: number, r: number) {
    const s = cam.scale(z);
    const c = pr(x, 0, z);
    const pts: P[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (i / 10) * Math.PI;
      pts.push([c[0] + Math.cos(a) * r * s, c[1] - 0.2 * s - Math.sin(a) * r * s * 0.55]);
    }
    const rim: P[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      rim.push([c[0] + Math.cos(a) * r * s, c[1] - 0.2 * s + Math.sin(a) * r * s * 0.22]);
    }
    b.stroke(rim, { width: 1.2, alpha: 0.65, depth: z, smooth: true });
    b.stroke(pts, { width: 1.2, alpha: 0.6, depth: z, smooth: true });
    boatRegions.push({ poly: [...pts], color: hex("#9c7a45") });
    figureStrokes.push([[c[0], c[1] - 0.4 * s], [c[0] + 0.05 * s, c[1] - 1.7 * s]]);
  }

  {
    b.group("f-palm-main", "foreground", { rest: 0.3, speed: 1.0 });
    palm(-13, 0, 34, 15, 0.12);
    b.group("f-palm-2", "foreground", { rest: 0.3, speed: 1.1 });
    palm(-25, 0, 40, 11.5, -0.08, { fronds: 11 });
    b.group("f-palm-right", "foreground", { rest: 0.3, speed: 1.2 });
    palm(16, 0, 30, 8, 0.08, { fronds: 11 });
    palm(19.5, 0, 35, 7, -0.06, { fronds: 10 });

    // far groves (behind walls / along far bank)
    b.group("f-groves", "foreground", { rest: 0.4, speed: 1.6 });
    const grovePalms: [number, number, number][] = [];
    for (let x = -480; x <= 480; x += 9) {
      if (x > 18 && x < 80) continue; // keep the processional way clear
      const z = riverFar(x) + rng.range(6, 22);
      if (x > HX0 - 8 && x < HX1 + 12 && z > HZ - 10) continue;
      grovePalms.push([x + rng.range(-3, 3), z, rng.range(7, 11)]);
    }
    for (let x = -700; x <= 700; x += 11) {
      grovePalms.push([x + rng.range(-3, 3), rng.range(700, 820), rng.range(8, 12)]);
    }
    for (const [x, z, h] of grovePalms) {
      const base = pr(x, 0, z),
        top = pr(x, h, z);
      if (base[0] < -40 || base[0] > W + 40) continue;
      const s = cam.scale(z);
      b.stroke([base, top], { width: 1.1, alpha: 0.5, style: "soft", depth: z, waver: 0.8 });
      for (let k = 0; k < 5; k++) {
        const a = Math.PI * 0.12 + (k / 4) * Math.PI * 0.76;
        const fr: P[] = [top, [top[0] + Math.cos(a) * s * 1.5, top[1] - Math.sin(a) * s * 0.9], [top[0] + Math.cos(a) * s * 2.9, top[1] + s * 0.9]];
        b.stroke(fr, { width: 1, alpha: 0.45, style: "soft", depth: z - 1, step: 3, waver: 0.5, smooth: true });
      }
      palmRegions.push({ poly: blob(top[0], top[1] + s * 0.3, s * 2.8, s * 1.7, 9, 0.25), color: mixRGB(GREEN_FAR, GREEN_M, z < 400 ? 0.5 : 0.1), o: { layers: 8, alpha: 0.07, variance: 0.35, lift: 0.3 } });
    }

    // figures: bridge, way, quay
    b.group("f-figures", "foreground", { rest: 0.4, speed: 1.3 });
    const nStatic = figureStrokes.length;
    for (let i = 0; i < 9; i++) figure(rng.range(42, 48), 5.2, rng.range(80, 146), { staff: rng.next() < 0.3 });
    for (let i = 0; i < 10; i++) figure(rng.range(40, 50), 0, rng.range(152, 186));
    // quay crowd: nearest first so later outlines overlap naturally
    const quayFolk: [number, number, { staff?: boolean; jar?: boolean }][] = [
      [-34, 44.5, { staff: true }],
      [-29, 42.3, {}],
      [-14, 45.2, { jar: true }],
      [-11.5, 43.0, {}],
      [-6, 46.0, { jar: true }],
      [-1, 44.0, {}],
      [3.5, 46.2, { staff: true }],
      [13, 42.5, {}],
      [19, 44.8, { jar: true }],
      [-40, 40.5, {}],
      [10, 39.6, {}],
    ];
    for (const [x, z, o] of quayFolk) figure(x, 0, z, o);
    for (let i = nStatic; i < figureStrokes.length; i++) b.stroke(figureStrokes[i], { width: 1.3, alpha: 0.7, occludable: false, step: 3, waver: 0.4 });
    for (let i = 0; i < nStatic; i++) b.stroke(figureStrokes[i], { width: 1.3, alpha: 0.7, occludable: false, step: 3, waver: 0.4 });

    // birds
    b.group("f-birds", "foreground", { rest: 0.5, speed: 1.3 });
    for (const [bx, by, sc] of [
      [1240, 200, 1.0],
      [1300, 175, 0.8],
      [1190, 240, 0.7],
      [860, 150, 0.9],
      [920, 175, 0.6],
    ]) {
      const w = 14 * sc;
      b.stroke([[bx - w, by + 4 * sc], [bx - w * 0.4, by - 2 * sc], [bx, by + 3 * sc], [bx + w * 0.4, by - 2 * sc], [bx + w, by + 4 * sc]], { width: 1.2, alpha: 0.6, occludable: false, smooth: true, step: 3 });
    }
  }

  // ------------------------------------------------------------
  //  WASH: sky
  // ------------------------------------------------------------
  {
    b.group("w-sky", "wash-sky", { rest: 0.6 });
    const skyPoly: P[] = [];
    for (let x = -60; x <= W + 60; x += 70) skyPoly.push([x, -60]);
    for (let x = W + 60; x >= -60; x -= 60) skyPoly.push([x, HORIZON + 10 + Math.sin(x / 200) * 4]);
    b.region(skyPoly, SKY_MID, { layers: 34, alpha: 0.05, variance: 0.12, depthDeform: 2, grad: { from: [0, 0], to: [0, HORIZON], c0: SKY_TOP, c1: SKY_HOR }, edge: 0.0, jitter: 4, costMul: 1.4 });
    // warm horizon bands (soft gradient by nesting)
    b.group("w-sky-warm", "wash-sky", { rest: 0.4 });
    for (let k = 0; k < 5; k++) {
      const top = HORIZON - 170 + k * 34;
      const poly: P[] = [];
      for (let x = -60; x <= W + 60; x += 80) poly.push([x, top + Math.sin(x / 150 + k) * 10]);
      poly.push([W + 60, HORIZON + 12], [-60, HORIZON + 12]);
      b.region(poly, mixRGB(SKY_HOR, hex("#f1b982"), k / 5), { layers: 8, alpha: 0.035, variance: 0.25, depthDeform: 2, edge: 0, jitter: 3 });
    }
    // sun halo + sun disc lift
    b.group("w-sun", "wash-sky", { rest: 0.4 });
    b.region(blob(sun[0], sun[1], 230, 190, 16, 0.08), SUN_GLOW, { layers: 12, alpha: 0.05, variance: 0.3, depthDeform: 3, edge: 0, jitter: 5 });
    b.region(blob(sun[0], sun[1], 120, 105, 14, 0.06), hex("#f9e3b4"), { layers: 10, alpha: 0.06, variance: 0.25, edge: 0, jitter: 3 });
    b.region(blob(sun[0], sun[1], 46, 46, 14, 0.04), PAPER, { layers: 12, alpha: 0.22, variance: 0.12, edge: 0, jitter: 1.5, lift: 0 });
    // clouds: lifts
    b.group("w-clouds", "wash-sky", { rest: 0.6 });
    const clouds: [number, number, number, number, number][] = [
      [260, 150, 230, 36, -0.05],
      [1020, 105, 300, 40, 0.03],
      [1380, 185, 280, 34, -0.04],
      [1700, 100, 180, 26, 0.02],
      [1150, 320, 260, 22, -0.02],
      [480, 330, 200, 20, 0.03],
      [1560, 380, 300, 18, -0.02],
    ];
    for (const [cx, cy, rx, ry, rot] of clouds) {
      b.region(blob(cx, cy, rx, ry, 16, 0.22, rot), PAPER, { layers: 10, alpha: 0.14, variance: 0.5, depthDeform: 3, edge: 0, jitter: 4 });
      b.region(blob(cx + rx * 0.2, cy + ry * 0.6, rx * 0.8, ry * 0.6, 14, 0.25, rot), mixRGB(SKY_TOP, hex("#9a8ca0"), 0.5), { layers: 6, alpha: 0.035, variance: 0.5, depthDeform: 3, edge: 0, jitter: 4 });
    }
  }

  // ------------------------------------------------------------
  //  WASH: ground + river
  // ------------------------------------------------------------
  {
    b.group("w-far-ground", "wash-ground", { rest: 0.4 });
    const far: P[] = [];
    for (let x = -60; x <= W + 60; x += 80) far.push([x, HORIZON - 2 + Math.sin(x / 90) * 1.5]);
    for (let x = 460; x >= -460; x -= 20) far.push(pr(x, 0, riverFar(x) + Math.cos(x / 51) * 3));
    b.region(far, SAND_FAR, { layers: 18, alpha: 0.05, variance: 0.2, edge: 0.01, grad: { from: [0, HORIZON], to: [0, 800], c0: mixRGB(SAND_FAR, SKY_HOR, 0.5), c1: SAND }, jitter: 3 });
    // far groves band (hazy green)
    b.group("w-far-green", "wash-ground", { rest: 0.3 });
    {
      const band: P[] = [];
      for (let x = -700; x <= 700; x += 50) band.push(pr(x, 9 + rng.range(-1.5, 2), 760));
      for (let x = 700; x >= -700; x -= 50) band.push(pr(x, 0, 690));
      b.region(band, GREEN_FAR, { layers: 10, alpha: 0.05, variance: 0.3, edge: 0, jitter: 3 });
      const band2: P[] = [];
      for (let x = -460; x <= 460; x += 25) band2.push(pr(x, 7 + rng.range(-1.5, 2.5), riverFar(x) + 24));
      for (let x = 460; x >= -460; x -= 25) band2.push(pr(x, 0, riverFar(x) + 3));
      b.region(band2, mixRGB(GREEN_FAR, GREEN_M, 0.4), { layers: 10, alpha: 0.055, variance: 0.3, edge: 0.01, jitter: 3 });
    }
    // river
    b.group("w-river", "wash-ground", { rest: 0.5 });
    b.region(riverPoly, WATER_NEAR, { layers: 26, alpha: 0.05, variance: 0.12, grad: { from: [0, HORIZON + 60], to: [0, 1000], c0: WATER_FAR, c1: WATER_NEAR }, edge: 0.02, jitter: 3, costMul: 1.2 });
    // reflections of sky light (warm streaks) and deeper tone strips
    for (let k = 0; k < 6; k++) {
      const x0 = rng.range(-300, 250),
        z = rng.range(88, 140),
        len = rng.range(40, 120);
      const poly = [pr(x0, 0, z + 2), pr(x0 + len, 0, z + 2.5), pr(x0 + len + 8, 0, z - 1.5), pr(x0 - 4, 0, z - 2)];
      b.region(poly, k % 2 ? WATER_DEEP : mixRGB(SKY_HOR, PAPER, 0.4), { layers: 8, alpha: 0.05, variance: 0.3, edge: 0, jitter: 2 });
    }
    // near bank
    b.group("w-near-ground", "wash-ground", { rest: 0.4 });
    const near: P[] = [];
    for (let x = -460; x <= 460; x += 20) near.push(pr(x, 0, riverNear(x) + Math.sin(x / 37) * 2.5));
    near.push([W + 60, H + 60], [-60, H + 60]);
    b.region(near, SAND, { layers: 20, alpha: 0.05, variance: 0.18, edge: 0.01, grad: { from: [0, 820], to: [0, H], c0: SAND, c1: SAND_SHADE }, jitter: 3 });
    // reed/grass strip on near bank
    const reeds: P[] = [];
    for (let x = -200; x <= 160; x += 15) reeds.push(pr(x, 1.6 + rng.range(-0.5, 0.8), riverNear(x) - 2));
    for (let x = 160; x >= -200; x -= 15) reeds.push(pr(x, 0, riverNear(x) - 9 + rng.range(-2, 2)));
    b.region(reeds, mixRGB(GREEN_M, SAND, 0.3), { layers: 10, alpha: 0.05, variance: 0.4, edge: 0, jitter: 3 });
    // processional way ground (paved, warm)
    const way = [pr(38.5, 0.05, 150), pr(51.5, 0.05, 150), pr(51.5, 0.05, GZ + 40), pr(38.5, 0.05, GZ + 40)];
    b.region(way, mixRGB(SAND_SHADE, BRICK.lit, 0.4), { layers: 10, alpha: 0.06, variance: 0.15, edge: 0.01 });
  }

  // ------------------------------------------------------------
  //  WASH: buildings
  // ------------------------------------------------------------
  {
    b.group("w-zig", "wash-buildings", { rest: 0.4 });
    for (const zf of zigFaces) paintFaces(zf.faces, zf.mat, { layers: 18, alpha: 0.06 });
    // ramp
    {
      const h1 = TIERS[0][1];
      const zf = ZZC - TIERS[0][0] / 2;
      const zs = zf - 30;
      b.region3(
        [
          { x: ZX - 5, y: 0, z: zs },
          { x: ZX + 5, y: 0, z: zs },
          { x: ZX + 5, y: h1, z: zf },
          { x: ZX - 5, y: h1, z: zf },
        ],
        mixRGB(BRICK.lit, PAPER, 0.25),
        { lift: 0.8, layers: 14, alpha: 0.06, variance: 0.2 }
      );
      b.region3(
        [
          { x: ZX + 5, y: 0, z: zs },
          { x: ZX + 5, y: 0, z: zf },
          { x: ZX + 5, y: h1, z: zf },
        ],
        BRICK.shade,
        { lift: 0.8, layers: 14, alpha: 0.06, variance: 0.2 }
      );
    }
    b.group("w-gardens", "wash-buildings", { rest: 0.4 });
    for (const gf of gardenFaces) paintFaces(gf.faces, gf.mat, { layers: 16, alpha: 0.06 });
    for (let i = 0; i < gardenGreens.length; i++) {
      const g = gardenGreens[i];
      b.region(g, mixRGB(GREEN_D, GREEN_L, rng.range(0.2, 0.8)), { layers: 10, alpha: 0.07, variance: 0.35, lift: 0.6, edge: 0.02, costMul: 0.5 });
    }
    b.group("w-walls", "wash-buildings", { rest: 0.4 });
    for (const wf of wallFaces) paintFaces(wf.faces, wf.mat, { layers: 14, alpha: 0.06 });
    b.group("w-gate", "wash-buildings", { rest: 0.5 });
    for (const gf of gateFaces) paintFaces(gf.faces, gf.mat, { layers: 22, alpha: 0.06, ...gf.o });
    // dark passage inside arch
    {
      const arc = archFront(GX0 + 10, GX1 - 10, 0, 17, GZ, 39.5, 50.5, 12.5).slice(1, 16);
      b.region3(arc, hex("#2b2a3a"), { layers: 10, alpha: 0.08, variance: 0.12, lift: 0.5 });
    }
    // bridge
    b.group("w-bridge", "wash-buildings", { rest: 0.4 });
    if (bridgeFaces) {
      paintFaces(bridgeFaces.deck, STONE, { layers: 14, alpha: 0.06 });
      for (const p of bridgeFaces.piers) paintFaces(p, STONE, { layers: 10, alpha: 0.06 });
    }
  }

  // ------------------------------------------------------------
  //  WASH: foreground
  // ------------------------------------------------------------
  {
    b.group("w-shadows", "wash-foreground", { rest: 0.3 });
    // cast shadows on ground: palms (towards right/back since light from left-front)
    for (const [x, z, h] of [
      [-13, 34, 15],
      [-25, 40, 11.5],
      [16, 30, 8],
      [19.5, 35, 7],
    ]) {
      const ex = x + h * 0.77,
        ez = z + h * 0.58;
      const poly = [pr(x - 0.45, 0, z - 0.3), pr(x + 0.45, 0, z + 0.3), pr(ex + 0.6, 0, ez), pr(ex - 0.6, 0, ez)];
      b.region(poly, SHADOW, { layers: 6, alpha: 0.04, variance: 0.3, edge: 0, jitter: 2 });
      const crown: V3[] = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rr = h * 0.27 * (0.8 + 0.4 * Math.abs(Math.sin(a * 3)));
        crown.push({ x: ex + Math.cos(a) * rr, y: 0.02, z: ez + Math.sin(a) * rr });
      }
      b.region3(crown, SHADOW, { layers: 6, alpha: 0.04, variance: 0.4, edge: 0, jitter: 3 });
    }
    // gate shadow on the ground (to the right)
    b.region3(
      [
        { x: GX1, y: 0.05, z: GZ - 1 },
        { x: GX1 + 14, y: 0.05, z: GZ - 1 },
        { x: GX1 + 20, y: 0.05, z: GZ + 10 },
        { x: GX1, y: 0.05, z: GZ + 10 },
      ],
      SHADOW,
      { layers: 6, alpha: 0.05, variance: 0.3, edge: 0 }
    );
    b.group("w-palms", "wash-foreground", { rest: 0.4 });
    for (const r of palmRegions) b.region(r.poly, r.color, { ...(r.o ?? {}), costMul: 0.45 });
    b.group("w-quay", "wash-foreground", { rest: 0.3 });
    for (const r of quayRegions) b.region(r.poly, r.color, { ...(r.o ?? {}), costMul: 0.6 });
    b.group("w-boats", "wash-foreground", { rest: 0.4 });
    for (const r of boatRegions) b.region(r.poly, r.color, { layers: 10, alpha: 0.07, variance: 0.15, lift: 0.7, costMul: 0.6 });
    b.group("w-figures", "wash-foreground", { rest: 0.4 });
    for (const r of figureFills) b.region(r.poly, r.color, { layers: 6, alpha: 0.1, variance: 0.1, depthDeform: 1, lift: 0.7, jitter: 0.6, costMul: 0.3 });
    // ground texture: soft streaks on the sand
    for (let k = 0; k < 9; k++) {
      const x0 = rng.range(-70, 40),
        z = rng.range(24, 44),
        len = rng.range(10, 30);
      b.region([pr(x0, 0, z + 0.6), pr(x0 + len, 0, z + 0.8), pr(x0 + len + 3, 0, z - 0.4), pr(x0 - 2, 0, z - 0.6)], SAND_SHADE, { layers: 5, alpha: 0.04, variance: 0.35, edge: 0, jitter: 2, costMul: 0.4 });
    }
  }

  // ------------------------------------------------------------
  //  DETAIL: gate glaze, animals, rosettes, lions
  // ------------------------------------------------------------
  {
    b.group("d-gate-glaze", "detail-gate", { rest: 0.4 });
    // deepen blue on front faces (second glaze)
    for (const gf of gateFaces) {
      const f = gf.faces[0];
      b.region3(f.pts, mixRGB(GLAZE.lit, INK_BLUE, 0.35), { layers: 8, alpha: 0.05, variance: 0.15, edge: 0.03 });
    }
    b.group("d-gate-animals", "detail-gate", { rest: 0.4 });
    const rows: { y: number; shape: P[]; color: RGB }[] = [
      { y: 2.2, shape: BULL, color: GOLD },
      { y: 6.4, shape: DRAGON, color: CREAM },
      { y: 10.6, shape: BULL, color: GOLD },
      { y: 14.8, shape: DRAGON, color: CREAM },
      { y: 19.0, shape: BULL, color: GOLD },
    ];
    const towers: [number, number, number][] = [
      [GX0 + 0.6, GX0 + 10 - 0.6, 23],
      [GX1 - 10 + 0.6, GX1 - 0.6, 23],
    ];
    for (const [x0, x1, th] of towers) {
      for (const r of rows) {
        if (r.y + 2.4 > th - 4.4) continue;
        for (let x = x0; x + 2.4 <= x1; x += 3.1) {
          animal3(r.shape, { x, y: r.y, z: GZ - 0.05 }, { x: 1, y: 0, z: 0 }, 2.4, 1.6, r.color, x0 > 45);
        }
      }
    }
    // gate wall rows above the arch
    for (const r of rows) {
      if (r.y < 13.2 || r.y + 2 > 17) continue;
      for (let x = GX0 + 10.6; x + 2.4 <= GX1 - 10.6; x += 3.1) animal3(r.shape, { x, y: r.y, z: GZ - 0.05 }, { x: 1, y: 0, z: 0 }, 2.4, 1.6, r.color, x > 45);
    }
    // rear gate rows
    const rz0 = GZ + 15;
    for (const [x0, x1] of [
      [GX0 - 1, GX0 + 11],
      [GX1 - 11, GX1 + 1],
    ]) {
      for (const r of rows) {
        if (r.y + 2.4 > 29 - 4) continue;
        for (let x = x0 + 0.8; x + 2.6 <= x1; x += 3.4) animal3(r.shape, { x, y: r.y + 1.2, z: rz0 - 0.05 }, { x: 1, y: 0, z: 0 }, 2.6, 1.7, r.color, x0 > 45);
      }
    }
    // rosette bands between rows (gouache dots) on front towers
    b.group("d-gate-rosettes", "detail-gate", { rest: 0.4 });
    for (const [x0, x1] of [
      [GX0, GX0 + 10],
      [GX1 - 10, GX1],
    ]) {
      for (const yy of [4.6, 8.8, 13.0, 17.2]) {
        for (let x = x0 + 0.7; x < x1 - 0.3; x += 1.25) {
          const c = pr(x, yy, GZ - 0.05);
          const s = cam.scale(GZ);
          b.region(blob(c[0], c[1], 0.32 * s, 0.32 * s, 7, 0.1), CREAM, { layers: 3, alpha: 0.45, variance: 0.05, depthDeform: 1, lift: 0.2, edge: 0, jitter: 0.3, costMul: 0.2 });
        }
      }
      // gold band at cornice
      b.region3(
        [
          { x: x0, y: 19.9, z: GZ - 0.05 },
          { x: x1, y: 19.9, z: GZ - 0.05 },
          { x: x1, y: 20.7, z: GZ - 0.05 },
          { x: x0, y: 20.7, z: GZ - 0.05 },
        ],
        GOLD,
        { layers: 5, alpha: 0.2, variance: 0.08, depthDeform: 1, edge: 0 }
      );
    }
    // lions on processional way walls (visible faces x=36 and x=52)
    b.group("d-lions", "detail-gate", { rest: 0.4 });
    for (const wx of [36, 52]) {
      for (let z = 153; z + 3 < GZ - 2; z += 4.2) {
        animal3(LION, { x: wx - 0.05, y: 2.2, z }, { x: 0, y: 0, z: 1 }, 3, 1.9, mixRGB(CREAM, GOLD, 0.35), false, { layers: 5, alpha: 0.32 });
      }
    }
    // ink: brick courses on gate towers & merlon shading
    b.group("d-gate-ink", "detail-gate", { rest: 0.5, speed: 1.4 });
    for (const [x0, x1] of [
      [GX0, GX0 + 10],
      [GX1 - 10, GX1],
    ]) {
      for (let yy = 1; yy < 22; yy += 1.05) {
        if (rng.next() < 0.35) continue;
        const a = pr(x0 + rng.range(0, 1.5), yy, GZ - 0.1),
          c = pr(x1 - rng.range(0, 1.5), yy, GZ - 0.1);
        b.stroke([a, c], { width: 0.8, alpha: 0.28, style: "inkLight", color: INK_BLUE, occludable: false, waver: 0.4 });
      }
    }
    // ink outline for arch
    {
      const pts = archFront(GX0 + 10, GX1 - 10, 0, 17, GZ, 39.5, 50.5, 12.5).slice(1, 16).map((p) => pr(p.x, p.y, p.z - 0.1));
      b.stroke(pts, { width: 1.4, alpha: 0.7, style: "ink", color: INK, occludable: false, smooth: true });
    }
  }

  // ------------------------------------------------------------
  //  DETAIL: left side (ziggurat, gardens, river)
  // ------------------------------------------------------------
  {
    b.group("d-zig-shade", "detail-left", { rest: 0.4 });
    // shadow strips under each tier edge (on the front face of the tier below)
    let y = 0;
    for (let i = 0; i < TIERS.length - 1; i++) {
      const [w, h] = TIERS[i];
      const [w2] = TIERS[i + 1];
      y += h;
      const z0 = ZZC - w / 2;
      const zz = ZZC - w2 / 2;
      // the setback top surface is above camera, so paint a dark band at the base of the upper tier
      b.region3(
        [
          { x: ZX - w2 / 2, y, z: zz - 0.1 },
          { x: ZX + w2 / 2, y, z: zz - 0.1 },
          { x: ZX + w2 / 2, y: y + 1.2, z: zz - 0.1 },
          { x: ZX - w2 / 2, y: y + 1.2, z: zz - 0.1 },
        ],
        BRICK.shade,
        { layers: 6, alpha: 0.07, variance: 0.1, edge: 0 }
      );
      void z0;
    }
    // ink brick courses on tier 1 and 2 lit faces
    b.group("d-zig-ink", "detail-left", { rest: 0.4, speed: 1.4 });
    {
      let yb = 0;
      for (let i = 0; i < 2; i++) {
        const [w, h] = TIERS[i];
        const x0 = ZX - w / 2,
          x1 = ZX + w / 2,
          z0 = ZZC - w / 2;
        for (let yy = yb + 1.5; yy < yb + h - 1; yy += 2.6) {
          if (rng.next() < 0.3) continue;
          const xa = x0 + rng.range(0, 12),
            xb = x1 - rng.range(0, 12);
          b.stroke([pr(xa, yy, z0 - 0.1), pr(xb, yy, z0 - 0.1)], { width: 0.8, alpha: 0.3, style: "inkLight", color: hex("#7a4a30"), occludable: true, depth: z0 - 1, waver: 0.5 });
        }
        yb += h;
      }
      // temple gold door & glaze highlights
      const yTop = TIERS.slice(0, 6).reduce((s, t) => s + t[1], 0);
      const zt = ZZC - 12;
      b.region3(
        [
          { x: ZX - 2, y: yTop, z: zt - 0.1 },
          { x: ZX + 2, y: yTop, z: zt - 0.1 },
          { x: ZX + 2, y: yTop + 6.5, z: zt - 0.1 },
          { x: ZX - 2, y: yTop + 6.5, z: zt - 0.1 },
        ],
        GOLD,
        { layers: 6, alpha: 0.2, variance: 0.1, edge: 0 }
      );
    }
    // gardens: flowers, arcade shadows
    b.group("d-gardens", "detail-left", { rest: 0.4 });
    for (const g of gardenGreens) {
      const c = g[0];
      for (let k = 0; k < 3; k++) {
        const col = rng.pick([hex("#c84b4b"), hex("#e39a3c"), hex("#d86aa0"), hex("#f0e08a")]);
        b.region(blob(c[0] + rng.range(-10, 10), c[1] + rng.range(-6, 8), 2.2, 2.2, 6, 0.1), col, { layers: 3, alpha: 0.5, variance: 0.05, depthDeform: 1, edge: 0, lift: 0.3, costMul: 0.15 });
      }
    }
    for (let i = 0; i < gardenFaces.length; i++) {
      const f = gardenFaces[i].faces[0];
      const p = f.pts;
      const x0 = p[0].x,
        x1 = p[1].x,
        y0 = p[0].y,
        y1 = p[2].y,
        z0 = p[0].z;
      const n = Math.floor((x1 - x0) / 5.5);
      const aw = (x1 - x0) / n;
      for (let k = 0; k < n; k++) {
        const ax0 = x0 + k * aw + 1,
          ax1 = x0 + (k + 1) * aw - 1;
        const r = (ax1 - ax0) / 2;
        const pts: V3[] = [{ x: ax0, y: y0, z: z0 - 0.1 }];
        for (let j = 0; j <= 8; j++) {
          const a = Math.PI - (j / 8) * Math.PI;
          pts.push({ x: (ax0 + ax1) / 2 + Math.cos(a) * r, y: y1 - 1.6 - r + Math.sin(a) * r, z: z0 - 0.1 });
        }
        pts.push({ x: ax1, y: y0, z: z0 - 0.1 });
        b.region3(pts, hex("#4a3b3a"), { layers: 6, alpha: 0.08, variance: 0.1, edge: 0 });
      }
    }
    // river reflections (ink light vertical wobbles) under the gate & gardens & palms
    b.group("d-reflections", "detail-left", { rest: 0.4, speed: 1.3 });
    const refl = (x: number, zBank: number, len: number, color: RGB, count: number) => {
      for (let k = 0; k < count; k++) {
        const xx = x + rng.range(-6, 6);
        const pts: P[] = [];
        const z0 = zBank - rng.range(2, 8);
        for (let j = 0; j <= 6; j++) {
          const z = z0 - (len * j) / 6;
          const p = pr(xx + Math.sin(j * 1.7 + k) * 0.6, 0, Math.max(z, riverNear(xx) + 1));
          pts.push(p);
        }
        b.stroke(pts, { width: 1.2, alpha: 0.35, style: "inkLight", color, occludable: false, smooth: true, waver: 0.8 });
      }
    };
    refl(30, riverFar(30), 22, INK_BLUE, 5);
    refl(58, riverFar(58), 22, INK_BLUE, 5);
    refl(-90, riverFar(-90), 16, GREEN_D, 6);
    refl(-20, riverFar(-20), 12, GREEN_D, 3);
    refl(45, riverFar(45), 30, hex("#7a6a50"), 4);
    // water ripples
    for (let k = 0; k < 24; k++) {
      const x = rng.range(-300, 300),
        z = rng.range(84, 142);
      const a = pr(x, 0, z),
        c = pr(x + rng.range(6, 18), 0, z + rng.range(-0.4, 0.4));
      b.stroke([a, c], { width: 1, alpha: 0.3, style: "inkLight", color: WATER_DEEP, occludable: false, waver: 0.6 });
    }
  }

  // ------------------------------------------------------------
  //  DETAIL: foreground — ink figures, boats, palms, highlights
  // ------------------------------------------------------------
  {
    b.group("d-figures", "detail-fore", { rest: 0.3, speed: 1.3 });
    for (const f of figureStrokes) b.stroke(f, { width: 1.5, alpha: 0.85, style: "ink", color: INK, occludable: false, step: 3, waver: 0.3 });
    b.group("d-boats-ink", "detail-fore", { rest: 0.3, speed: 1.2 });
    for (const r of boatRegions) b.stroke([...r.poly, r.poly[0]], { width: 1.3, alpha: 0.7, style: "ink", color: INK, occludable: false, smooth: true });
    b.group("d-palm-ink", "detail-fore", { rest: 0.3, speed: 1.3 });
    // trunk texture: short dark chevrons on main palm
    {
      const s = cam.scale(34);
      for (let i = 0; i < 14; i++) {
        const t = (i + 0.5) / 14;
        const q = { x: -13 + 0.12 * 15 * t * t, y: 15 * t, z: 34 - t * 0.5 };
        for (const side of [-1, 1]) {
          const a = pr(q.x + side * 0.42, q.y - 0.25, q.z),
            c = pr(q.x + side * 0.05, q.y + 0.3, q.z);
          b.stroke([a, c], { width: 1.2, alpha: 0.55, style: "ink", color: hex("#4a3425"), occludable: false, waver: 0.3 });
        }
      }
      void s;
    }
    b.group("d-highlights", "detail-fore", { rest: 0.4 });
    // gouache sparkles on water
    for (let k = 0; k < 70; k++) {
      const x = rng.range(-320, 300),
        z = rng.range(84, 146);
      const c = pr(x, 0, z);
      const s = cam.scale(z);
      b.region(blob(c[0], c[1], s * rng.range(0.18, 0.5), s * 0.05 + 0.5, 6, 0.1), hex("#fbf4df"), { layers: 2, alpha: 0.6, variance: 0.05, depthDeform: 1, edge: 0, jitter: 0.3, costMul: 0.15 });
    }
    // highlights on merlons tops (gate) and gold edge glints
    for (const [x0, x1] of [
      [GX0, GX0 + 10],
      [GX1 - 10, GX1],
    ]) {
      const c = merlonChain({ x: x1, y: 23, z: GZ }, { x: x0, y: 23, z: GZ });
      for (let i = 2; i + 1 < c.length; i += 4) {
        const a = c[i],
          d = c[i + 1];
        b.region3(
          [a, d, { x: d.x, y: d.y - 0.35, z: d.z }, { x: a.x, y: a.y - 0.35, z: a.z }].map((p) => ({ x: p.x, y: p.y, z: p.z - 0.1 })),
          hex("#fff3d6"),
          { layers: 2, alpha: 0.45, variance: 0.05, depthDeform: 1, edge: 0, costMul: 0.15 }
        );
      }
    }
    // final ink accents on main palm fronds (midribs)
    b.group("d-birds-ink", "detail-fore", { rest: 0.5, speed: 1.2 });
    for (const [bx, by, sc] of [
      [1240, 200, 1.0],
      [1300, 175, 0.8],
      [860, 150, 0.9],
    ]) {
      const w = 14 * sc;
      b.stroke([[bx - w, by + 4 * sc], [bx - w * 0.4, by - 2 * sc], [bx, by + 3 * sc], [bx + w * 0.4, by - 2 * sc], [bx + w, by + 4 * sc]], { width: 1.4, alpha: 0.75, style: "ink", color: INK, occludable: false, smooth: true, step: 3 });
    }
  }

  // ------------------------------------------------------------
  //  FINALE: seal (red cartouche with cuneiform-like wedges KÁ.DINGIR.RA)
  // ------------------------------------------------------------
  {
    b.group("x-seal", "finale", { rest: 0.3 });
    const sx = 1790,
      sy = 950,
      sw = 64,
      sh = 92;
    const frame: P[] = [
      [sx, sy],
      [sx + sw, sy],
      [sx + sw, sy + sh],
      [sx, sy + sh],
    ];
    b.region(frame, RED_SEAL, { layers: 6, alpha: 0.22, variance: 0.06, depthDeform: 2, edge: 0, jitter: 1, lift: 0 });
    // wedges (paper-colour lifts) — stylised, three signs stacked
    const wedge = (x: number, y: number, len: number, ang: number, head = 5) => {
      const ca = Math.cos(ang),
        sa = Math.sin(ang);
      const pts: P[] = [
        [x + -sa * head * 0.6, y + ca * head * 0.6],
        [x + sa * head * 0.6, y - ca * head * 0.6],
        [x + ca * len, y + sa * len],
      ];
      b.region(pts, PAPER, { layers: 3, alpha: 0.6, variance: 0.03, depthDeform: 1, edge: 0, jitter: 0.3, lift: 0, costMul: 0.3 });
    };
    // sign 1 (KÁ): a box of wedges
    wedge(sx + 12, sy + 14, 40, 0);
    wedge(sx + 12, sy + 26, 40, 0);
    wedge(sx + 14, sy + 10, 20, Math.PI / 2);
    wedge(sx + 50, sy + 10, 20, Math.PI / 2);
    // sign 2 (DINGIR): star-like
    wedge(sx + 32, sy + 52, 22, 0);
    wedge(sx + 10, sy + 52, 22, 0);
    wedge(sx + 32, sy + 40, 24, Math.PI / 2);
    wedge(sx + 32, sy + 52, 16, Math.PI / 4);
    wedge(sx + 32, sy + 52, 16, (3 * Math.PI) / 4);
    // sign 3 (RA)
    wedge(sx + 10, sy + 72, 44, 0);
    wedge(sx + 20, sy + 66, 16, Math.PI / 2);
    wedge(sx + 40, sy + 66, 16, Math.PI / 2);
  }

  b.applyOcclusion();
  return { builder: b, sunScreen: sun };
}

export const PALETTE = { PAPER, INK, GOLD, RED_SEAL, GLAZE: GLAZE.lit };
export { scaleRGB };
