import { P, RGB, RNG, Noise1D, dist, pointInPoly, polyArea, resample, catmull, bbox } from "./math";

export const W = 1920;
export const H = 1080;

// ---------- camera ----------
export interface V3 {
  x: number;
  y: number;
  z: number;
}

export class Camera {
  f: number;
  cy: number;
  constructor(public camY: number, public pitchDeg: number, fovDeg: number) {
    this.f = W / 2 / Math.tan((fovDeg * Math.PI) / 360);
    this.cy = H / 2;
  }
  /** screen y of the horizon (consistent with project()) */
  get horizon(): number {
    return this.cy - this.f * Math.tan((this.pitchDeg * Math.PI) / 180);
  }
  /** project world (x right, y up, z forward) → screen */
  project(x: number, y: number, z: number): P {
    const p = (this.pitchDeg * Math.PI) / 180;
    const dy = y - this.camY;
    // rotate around x axis by pitch (camera looks down by pitch)
    const yz = dy * Math.cos(p) + z * Math.sin(p);
    const zz = -dy * Math.sin(p) + z * Math.cos(p);
    const sx = W / 2 + (this.f * x) / zz;
    const sy = this.cy - (this.f * yz) / zz;
    return [sx, sy];
  }
  scale(z: number): number {
    return this.f / z;
  }
}

// ---------- stroke / region model ----------
export type StrokeStyle = "construction" | "pencil" | "soft" | "ink" | "inkLight" | "gouache";

export interface Stroke {
  kind: "stroke";
  pts: P[];
  cum: number[];
  len: number;
  width: number;
  alpha: number;
  style: StrokeStyle;
  color?: RGB;
  depth: number;
  occludable: boolean;
  doubled: boolean;
  group: Group;
  t0: number;
  t1: number;
  cost: number;
  seed: number;
}

export interface Region {
  kind: "region";
  poly: P[];
  color: RGB;
  grad?: { from: P; to: P; c0: RGB; c1: RGB };
  layers: number;
  alpha: number;
  variance: number;
  depthDeform: number;
  lift: number;
  edge: number;
  group: Group;
  t0: number;
  t1: number;
  cost: number;
  seed: number;
  prepared?: P[][];
  bb: { x0: number; y0: number; x1: number; y1: number };
  jitter: number;
}

export type Item = Stroke | Region;

export interface Group {
  id: string;
  act: string;
  items: Item[];
  cost: number;
  t0: number;
  t1: number;
  /** pause (s) after group – the hand lifting */
  rest: number;
  /** cost multiplier → drawing speed inside act */
  speed: number;
}

export interface Occluder {
  polys: P[][];
  z: number;
  bb: { x0: number; y0: number; x1: number; y1: number };
}

export interface StrokeOpts {
  width?: number;
  alpha?: number;
  style?: StrokeStyle;
  color?: RGB;
  depth?: number;
  occludable?: boolean;
  doubled?: boolean;
  waver?: number; // hand waver amplitude in px
  smooth?: boolean; // catmull smoothing through control pts
  step?: number;
}

export interface RegionOpts {
  layers?: number;
  alpha?: number;
  variance?: number;
  depthDeform?: number;
  lift?: number;
  edge?: number;
  grad?: { from: P; to: P; c0: RGB; c1: RGB };
  jitter?: number;
  costMul?: number;
}

// ---------- builder ----------
export class SceneBuilder {
  groups: Group[] = [];
  occluders: Occluder[] = [];
  rng: RNG;
  private cur: Group | null = null;
  private waverNoise: Noise1D;
  private strokeCounter = 0;

  constructor(public cam: Camera, seed = 1234) {
    this.rng = new RNG(seed);
    this.waverNoise = new Noise1D(seed * 7 + 1);
  }

  group(id: string, act: string, opts: { rest?: number; speed?: number } = {}): Group {
    const g: Group = { id, act, items: [], cost: 0, t0: 0, t1: 0, rest: opts.rest ?? 0.25, speed: opts.speed ?? 1 };
    this.groups.push(g);
    this.cur = g;
    return g;
  }

  /** screen-space stroke */
  stroke(pts: P[], o: StrokeOpts = {}): Stroke | null {
    if (!this.cur) throw new Error("no group");
    if (pts.length < 2) return null;
    let src = o.smooth ? catmull(pts, 6) : pts;
    const step = o.step ?? 5;
    let rs = resample(src, step);
    if (rs.length < 2) return null;
    const style = o.style ?? "pencil";
    const waver = o.waver ?? (style === "construction" ? 1.6 : style === "ink" || style === "inkLight" ? 0.5 : 1.1);
    const seed = this.strokeCounter++;
    // hand waver: low frequency perpendicular displacement + tiny high frequency
    if (waver > 0 && rs.length > 2) {
      const off = seed * 13.7;
      const out: P[] = [];
      for (let i = 0; i < rs.length; i++) {
        const p = rs[i];
        const a = rs[Math.max(0, i - 1)],
          b = rs[Math.min(rs.length - 1, i + 1)];
        let nx = -(b[1] - a[1]),
          ny = b[0] - a[0];
        const nl = Math.hypot(nx, ny) || 1;
        nx /= nl;
        ny /= nl;
        const s = i * step;
        const d = this.waverNoise.fbm(off + s / 90, 2) * waver + this.waverNoise.at(off * 3 + s / 9) * waver * 0.25;
        // endpoints stay closer to intended position
        const endF = Math.min(1, i / 3, (rs.length - 1 - i) / 3);
        out.push([p[0] + nx * d * (0.4 + 0.6 * endF), p[1] + ny * d * (0.4 + 0.6 * endF)]);
      }
      rs = out;
    }
    const cum = [0];
    for (let i = 1; i < rs.length; i++) cum.push(cum[i - 1] + dist(rs[i - 1], rs[i]));
    const len = cum[cum.length - 1];
    if (len < 1) return null;
    const s: Stroke = {
      kind: "stroke",
      pts: rs,
      cum,
      len,
      width: o.width ?? 1.6,
      alpha: o.alpha ?? 0.8,
      style,
      color: o.color,
      depth: o.depth ?? 1e9,
      occludable: o.occludable ?? true,
      doubled: o.doubled ?? false,
      group: this.cur,
      t0: 0,
      t1: 0,
      cost: len,
      seed,
    };
    this.cur.items.push(s);
    this.cur.cost += s.cost;
    return s;
  }

  /** 3D polyline stroke */
  stroke3(pts: V3[], o: StrokeOpts = {}): Stroke | null {
    const sp = pts.map((p) => this.cam.project(p.x, p.y, p.z));
    const depth = o.depth ?? Math.min(...pts.map((p) => p.z));
    return this.stroke(sp, { ...o, depth });
  }

  region(poly: P[], color: RGB, o: RegionOpts = {}): Region | null {
    if (!this.cur) throw new Error("no group");
    if (poly.length < 3) return null;
    const area = polyArea(poly);
    if (area < 4) return null;
    const layers = o.layers ?? 24;
    const r: Region = {
      kind: "region",
      poly,
      color,
      grad: o.grad,
      layers,
      alpha: o.alpha ?? 0.05,
      variance: o.variance ?? 0.5,
      depthDeform: o.depthDeform ?? 3,
      lift: o.lift ?? 0,
      edge: o.edge ?? 0.02,
      group: this.cur,
      t0: 0,
      t1: 0,
      // perceptual cost: sqrt(area) (brush travel) + per-layer overhead
      cost: (Math.sqrt(area) * 0.9 + 40) * (o.costMul ?? 1),
      seed: this.rng.int(1, 1e9),
      bb: bbox(poly),
      jitter: o.jitter ?? 2,
    };
    this.cur.items.push(r);
    this.cur.cost += r.cost;
    return r;
  }

  region3(pts: V3[], color: RGB, o: RegionOpts = {}): Region | null {
    return this.region(
      pts.map((p) => this.cam.project(p.x, p.y, p.z)),
      color,
      o
    );
  }

  addOccluder(polys: P[][], z: number) {
    const all = polys.flat();
    if (all.length === 0) return;
    this.occluders.push({ polys, z, bb: bbox(all) });
  }

  /** Remove stroke parts hidden behind nearer occluders (splits strokes). Call once after building. */
  applyOcclusion() {
    for (const g of this.groups) {
      const newItems: Item[] = [];
      let cost = 0;
      for (const it of g.items) {
        if (it.kind !== "stroke" || !it.occludable) {
          newItems.push(it);
          cost += it.cost;
          continue;
        }
        const occ = this.occluders.filter((o) => o.z < it.depth - 0.5 && overlaps(o.bb, bbox(it.pts)));
        if (occ.length === 0) {
          newItems.push(it);
          cost += it.cost;
          continue;
        }
        // mark hidden points
        const vis = it.pts.map((p) => {
          for (const o of occ) {
            if (p[0] < o.bb.x0 || p[0] > o.bb.x1 || p[1] < o.bb.y0 || p[1] > o.bb.y1) continue;
            for (const poly of o.polys) if (pointInPoly(p[0], p[1], poly)) return false;
          }
          return true;
        });
        // split into runs
        let run: P[] = [];
        const flush = () => {
          if (run.length >= 2) {
            const cum = [0];
            for (let i = 1; i < run.length; i++) cum.push(cum[i - 1] + dist(run[i - 1], run[i]));
            const len = cum[cum.length - 1];
            if (len > 3) {
              const s: Stroke = { ...it, pts: run, cum, len, cost: len };
              newItems.push(s);
              cost += len;
            }
          }
          run = [];
        };
        for (let i = 0; i < it.pts.length; i++) {
          if (vis[i]) run.push(it.pts[i]);
          else flush();
        }
        flush();
      }
      g.items = newItems;
      g.cost = cost;
    }
  }
}

function overlaps(a: { x0: number; y0: number; x1: number; y1: number }, b: { x0: number; y0: number; x1: number; y1: number }) {
  return !(a.x1 < b.x0 || b.x1 < a.x0 || a.y1 < b.y0 || b.y1 < a.y0);
}
