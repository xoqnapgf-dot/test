import * as THREE from "three";
import type { Col } from "./math";

export type V3 = [number, number, number];

/** What a sampler callback returns for a surface sample (null = skip). */
export interface PStyle {
  c: Col; // daylight albedo (linear)
  e?: Col | null; // night emission colour (linear, can be > 1)
  w?: number; // window lit threshold (0..1.4); >= 1.5 / undefined = not a window
  m?: number; // emission mode 0 none,1 flood,2 LED sweep,3 twinkle,4 ring chase
  s?: number; // size multiplier
}

export type StyleFn = (u: number, v: number, p: V3, n: V3) => PStyle | null;

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export class PointBuilder {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  emi: number[] = [];
  aux: number[] = [];
  constructor(public rnd: () => number, public q: number) {}

  get count() {
    return this.pos.length / 3;
  }

  add(p: V3, n: V3, st: PStyle) {
    this.pos.push(p[0], p[1], p[2]);
    this.nor.push(n[0], n[1], n[2]);
    this.col.push(st.c[0], st.c[1], st.c[2]);
    const e = st.e;
    if (e) this.emi.push(e[0], e[1], e[2]);
    else this.emi.push(0, 0, 0);
    this.aux.push(this.rnd() * 1000, st.w ?? 2, e ? st.m ?? 1 : 0, st.s ?? 1);
  }

  /** Stratified jittered samples over a parallelogram o + U*u + V*v. */
  quad(o: V3, U: V3, lu: number, V: V3, lv: number, n: V3, d: number, fn: StyleFn) {
    const k = Math.sqrt(d * this.q);
    const cols = Math.max(1, Math.round(lu * k));
    const rows = Math.max(1, Math.round(lv * k));
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const u = ((i + 0.15 + this.rnd() * 0.7) / cols) * lu;
        const v = ((j + 0.15 + this.rnd() * 0.7) / rows) * lv;
        const p: V3 = [o[0] + U[0] * u + V[0] * v, o[1] + U[1] * u + V[1] * v, o[2] + U[2] * u + V[2] * v];
        const st = fn(u, v, p, n);
        if (st) this.add(p, n, st);
      }
    }
  }

  /** Vertical prism with an arbitrary polygon footprint (local coords, rotated by angle). */
  prism(
    cx: number,
    cz: number,
    y0: number,
    h: number,
    poly: [number, number][],
    angle: number,
    d: number,
    fn: (face: number) => StyleFn,
    cap: StyleFn | null = null,
    capDensity = 0.5,
  ) {
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const pts = poly.map(([x, z]) => [cx + x * ca - z * sa, cz + x * sa + z * ca] as [number, number]);
    let mx = 0;
    let mz = 0;
    for (const p of pts) {
      mx += p[0];
      mz += p[1];
    }
    mx /= pts.length;
    mz /= pts.length;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const ex = b[0] - a[0];
      const ez = b[1] - a[1];
      const len = Math.hypot(ex, ez);
      if (len < 0.01) continue;
      const U: V3 = [ex / len, 0, ez / len];
      let n: V3 = [U[2], 0, -U[0]];
      const midx = (a[0] + b[0]) / 2 - mx;
      const midz = (a[1] + b[1]) / 2 - mz;
      if (n[0] * midx + n[2] * midz < 0) n = [-n[0], 0, -n[2]];
      this.quad([a[0], y0, a[1]], U, len, [0, 1, 0], h, n, d, fn(i));
    }
    if (cap) {
      // rejection sample the polygon cap
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const p of pts) {
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
        z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]);
      }
      const inside = (x: number, z: number) => {
        let c = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, zi] = pts[i];
          const [xj, zj] = pts[j];
          if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
        }
        return c;
      };
      const n: V3 = [0, 1, 0];
      this.quad([x0, y0 + h, z0], [1, 0, 0], x1 - x0, [0, 0, 1], z1 - z0, n, capDensity, (u, v, p) =>
        inside(p[0], p[2]) ? cap(u, v, p, n) : null,
      );
    }
  }

  /** Axis-aligned or rotated box (front face = -z after rotation 0). */
  box(cx: number, cz: number, y0: number, w: number, dz: number, h: number, angle: number, d: number, fn: (face: number) => StyleFn, cap: StyleFn | null = null, capD = 0.5) {
    const hw = w / 2;
    const hd = dz / 2;
    this.prism(cx, cz, y0, h, [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]], angle, d, fn, cap, capD);
  }

  cylinder(cx: number, cz: number, y0: number, h: number, r: number, d: number, fn: StyleFn, rTop = r) {
    const circ = Math.PI * 2 * Math.max(r, rTop);
    const k = Math.sqrt(d * this.q);
    const cols = Math.max(6, Math.round(circ * k));
    const slant = Math.hypot(h, r - rTop);
    const rows = Math.max(1, Math.round(slant * k));
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = ((i + 0.15 + this.rnd() * 0.7) / cols) * Math.PI * 2;
        const tv = (j + 0.15 + this.rnd() * 0.7) / rows;
        const rr = r + (rTop - r) * tv;
        const y = y0 + tv * h;
        const p: V3 = [cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr];
        const ny = (r - rTop) / slant;
        const n = norm([Math.cos(a), ny, Math.sin(a)]);
        const st = fn(a * rr, y - y0, p, n);
        if (st) this.add(p, n, st);
      }
    }
  }

  /** Fibonacci sphere (optionally only y >= cy + yMin*r). */
  sphere(c: V3, r: number, d: number, fn: StyleFn, yMin = -1) {
    const N = Math.max(12, Math.round(4 * Math.PI * r * r * d * this.q));
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - ((i + 0.5) / N) * 2;
      if (y < yMin) continue;
      const rad = Math.sqrt(1 - y * y);
      const th = ga * i + this.rnd() * 0.3;
      const n: V3 = [Math.cos(th) * rad, y, Math.sin(th) * rad];
      const p: V3 = [c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r];
      const st = fn(th, y, p, n);
      if (st) this.add(p, n, st);
    }
  }

  /** Rectangular frustum (w0×d0 at y0 → w1×d1 at y0+h). Pyramid when w1=d1=0. */
  frustum(cx: number, cz: number, y0: number, h: number, w0: number, d0: number, w1: number, d1: number, d: number, fn: StyleFn) {
    const b = [[-w0 / 2, -d0 / 2], [w0 / 2, -d0 / 2], [w0 / 2, d0 / 2], [-w0 / 2, d0 / 2]];
    const t = [[-w1 / 2, -d1 / 2], [w1 / 2, -d1 / 2], [w1 / 2, d1 / 2], [-w1 / 2, d1 / 2]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const A: V3 = [cx + b[i][0], y0, cz + b[i][1]];
      const B: V3 = [cx + b[j][0], y0, cz + b[j][1]];
      const C: V3 = [cx + t[j][0], y0 + h, cz + t[j][1]];
      const D: V3 = [cx + t[i][0], y0 + h, cz + t[i][1]];
      let n = norm(cross(sub(B, A), sub(D, A)));
      const mid: V3 = [(A[0] + B[0]) / 2 - cx, 0, (A[2] + B[2]) / 2 - cz];
      if (n[0] * mid[0] + n[2] * mid[2] < 0) n = [-n[0], -n[1], -n[2]];
      if (n[1] < 0) n = [n[0], Math.abs(n[1]), n[2]];
      const lenB = Math.hypot(B[0] - A[0], B[2] - A[2]);
      const slant = Math.hypot(h, Math.hypot((C[0] + D[0]) / 2 - (A[0] + B[0]) / 2, (C[2] + D[2]) / 2 - (A[2] + B[2]) / 2));
      const N = Math.max(4, Math.round(lenB * slant * 0.75 * d * this.q));
      for (let k = 0; k < N; k++) {
        const u = this.rnd();
        const v = Math.sqrt(this.rnd()) * 0.999; // bias toward base (larger area)
        const vv = 1 - v;
        const bot: V3 = [A[0] + (B[0] - A[0]) * u, y0, A[2] + (B[2] - A[2]) * u];
        const top: V3 = [D[0] + (C[0] - D[0]) * u, y0 + h, D[2] + (C[2] - D[2]) * u];
        const p: V3 = [bot[0] + (top[0] - bot[0]) * vv, y0 + h * vv, bot[2] + (top[2] - bot[2]) * vv];
        const st = fn(u * lenB, vv * h, p, n);
        if (st) this.add(p, n, st);
      }
    }
  }

  line(a: V3, b: V3, spacing: number, n: V3, fn: StyleFn) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const N = Math.max(2, Math.round((len / spacing) * Math.sqrt(this.q)));
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      const st = fn(t * len, 0, p, n);
      if (st) this.add(p, n, st);
    }
  }

  ring(c: V3, r: number, spacing: number, fn: StyleFn) {
    const N = Math.max(8, Math.round(((Math.PI * 2 * r) / spacing) * Math.sqrt(this.q)));
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const n: V3 = [Math.cos(a), 0, Math.sin(a)];
      const p: V3 = [c[0] + n[0] * r, c[1], c[2] + n[2] * r];
      const st = fn(a * r, 0, p, n);
      if (st) this.add(p, n, st);
    }
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("aColor", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("aEmit", new THREE.Float32BufferAttribute(this.emi, 3));
    g.setAttribute("aAux", new THREE.Float32BufferAttribute(this.aux, 4));
    g.computeBoundingSphere();
    return g;
  }
}
