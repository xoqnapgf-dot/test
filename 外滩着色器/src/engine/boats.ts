import * as THREE from "three";
import { PointBuilder, type StyleFn } from "./builder";
import { lin, scale, mulberry32, jitterCol } from "./math";
import { riverPolyline } from "./geo";
import type { RibbonSystem } from "./ribbons";
import type { Palette } from "./palette";

type BoatKind = "cruise" | "barge" | "ferry";

function buildBoat(kind: BoatKind, q: number, seed: number): THREE.BufferGeometry {
  const rnd = mulberry32(seed);
  const B = new PointBuilder(rnd, q);
  const hullPoly = (L: number, W: number): [number, number][] => [
    [-W / 2, -L / 2],
    [W / 2, -L / 2],
    [W / 2, L / 2 - W * 0.7],
    [0, L / 2],
    [-W / 2, L / 2 - W * 0.7],
  ];
  const f = (hex: string, e: string | null = null, m = 1, k = 1.4): StyleFn => () => ({
    c: jitterCol(lin(hex), rnd, 0.06),
    e: e ? scale(lin(e), k) : null,
    m,
  });
  const ledLine = (pts: [number, number, number][], hex: string, m = 3) => {
    for (let i = 0; i < pts.length; i++) B.line(pts[i], pts[(i + 1) % pts.length], 0.18, [0, 1, 0], () => ({ c: lin("#ffffff"), e: scale(lin(hex), 1.8), m, s: 0.85 }));
  };
  const outline = (L: number, W: number, y: number, hex: string) => {
    const p = hullPoly(L, W).map(([x, z]) => [x, y, z] as [number, number, number]);
    ledLine(p, hex);
  };
  if (kind === "cruise") {
    const L = 17;
    const W = 4.6;
    const led = rnd() < 0.5 ? "#ff4fb0" : "#4fc8ff";
    B.prism(0, 0, -0.6, 1.8, hullPoly(L, W), 0, 3, () => f("#f2f2f0", null), f("#d9c7a5"), 2);
    B.box(0, -1, 1.2, W - 0.8, L - 6, 1.8, 0, 3, () => (u, v) => {
      const win = v > 0.4 && v < 1.4 && (u % 1.1) < 0.7;
      return win ? { c: lin("#46607a"), e: scale(lin("#ffd28a"), 1.5), m: 1 } : { c: jitterCol(lin("#eef0f2"), rnd, 0.04) };
    }, f("#cfd6dc"), 2);
    B.box(0, -1.8, 3.0, W - 1.6, L - 9, 1.5, 0, 3, () => (u, v) => {
      const win = v > 0.3 && v < 1.1 && (u % 1.0) < 0.6;
      return win ? { c: lin("#46607a"), e: scale(lin("#ffe2a8"), 1.4), m: 1 } : { c: jitterCol(lin("#f4f4f4"), rnd, 0.04) };
    }, f("#cfd6dc"), 2);
    outline(L, W, 1.2, led);
    ledLine([[-(W - 0.8) / 2, 3.0, -1 - (L - 6) / 2], [(W - 0.8) / 2, 3.0, -1 - (L - 6) / 2], [(W - 0.8) / 2, 3.0, -1 + (L - 6) / 2], [-(W - 0.8) / 2, 3.0, -1 + (L - 6) / 2]], led);
    ledLine([[-(W - 1.6) / 2, 4.5, -1.8 - (L - 9) / 2], [(W - 1.6) / 2, 4.5, -1.8 - (L - 9) / 2], [(W - 1.6) / 2, 4.5, -1.8 + (L - 9) / 2], [-(W - 1.6) / 2, 4.5, -1.8 + (L - 9) / 2]], led === "#ff4fb0" ? "#ffd36b" : "#ff4fb0");
    B.line([0, 4.5, 2], [0, 7, 2], 0.2, [0, 1, 0], f("#dddddd", "#ffffff", 3, 2));
  } else if (kind === "barge") {
    const L = 22;
    const W = 4.2;
    B.prism(0, 0, -0.6, 1.4, hullPoly(L, W), 0, 2.4, () => f("#5a2f2a"), f("#3b3330"), 1.8);
    // cargo heap (sand / gravel)
    const N = Math.round(700 * q);
    for (let i = 0; i < N; i++) {
      const x = (rnd() - 0.5) * (W - 0.8);
      const z = -3 + (rnd() - 0.5) * (L - 8);
      const h = 0.8 + 0.9 * Math.cos((x / W) * Math.PI) * Math.cos(((z + 3) / (L - 8)) * Math.PI);
      B.add([x, h, z], [0, 1, 0], { c: jitterCol(lin("#b08a5f"), rnd, 0.12) });
    }
    B.box(0, -L / 2 + 1.8, 0.8, W - 1, 2.6, 2.2, 0, 3, () => (_u, v) => (v > 1 && v < 1.7 ? { c: lin("#3c4b5a"), e: scale(lin("#ffd08a"), 1.4), m: 1 } : { c: lin("#e8e2d6") }), f("#c9c2b6"), 2);
    B.sphere([-W / 2 + 0.2, 1.2, L / 2 - 3], 0.2, 30, f("#ff2020", "#ff2020", 3, 3));
    B.sphere([W / 2 - 0.2, 1.2, L / 2 - 3], 0.2, 30, f("#20ff60", "#20ff60", 3, 3));
    B.sphere([0, 3.6, -L / 2 + 1.8], 0.2, 30, f("#ffffff", "#ffffff", 3, 3));
  } else {
    const L = 11;
    const W = 4.2;
    B.prism(0, 0, -0.6, 1.6, hullPoly(L, W), 0, 3, () => f("#2c5e8f"), f("#d7d2c6"), 2);
    B.box(0, -0.5, 1.0, W - 0.6, L - 4, 2.0, 0, 3, () => (u, v) => {
      const win = v > 0.6 && v < 1.5 && (u % 1.2) < 0.8;
      return win ? { c: lin("#3c5068"), e: scale(lin("#ffe0a0"), 1.3), m: 1 } : { c: jitterCol(lin("#f2f2ef"), rnd, 0.04) };
    }, f("#c03c3c"), 2);
    outline(L, W, 1.0, "#ffe9a8");
  }
  return B.build();
}

interface Boat {
  obj: THREE.Points;
  s: number;
  dir: number;
  lane: number;
  speed: number;
  born: number;
  ribL: number;
  ribR: number;
  ribC: number;
  trL: Float32Array;
  trR: Float32Array;
  trC: Float32Array;
  len: number;
  seed: number;
}

export class BoatSystem {
  readonly group = new THREE.Group();
  private boats: Boat[] = [];
  private geos: Record<BoatKind, THREE.BufferGeometry>;
  private mat: THREE.ShaderMaterial;
  private path: { x: number; z: number }[];
  private cum: number[];
  private total: number;
  private rnd = mulberry32(999);
  private ribbons: RibbonSystem;
  ribbonsOn = true;
  max = 14;
  private foamA = new THREE.Color();
  private foamB = new THREE.Color();

  constructor(quality: number, material: THREE.ShaderMaterial, ribbons: RibbonSystem) {
    this.geos = {
      cruise: buildBoat("cruise", quality, 11),
      barge: buildBoat("barge", quality, 12),
      ferry: buildBoat("ferry", quality, 13),
    };
    this.mat = material;
    this.ribbons = ribbons;
    this.path = riverPolyline();
    this.cum = [0];
    for (let i = 1; i < this.path.length; i++) {
      this.cum.push(this.cum[i - 1] + Math.hypot(this.path[i].x - this.path[i - 1].x, this.path[i].z - this.path[i - 1].z));
    }
    this.total = this.cum[this.cum.length - 1];
  }

  get count() {
    return this.boats.length;
  }

  private sample(s: number, out: { x: number; z: number; tx: number; tz: number }) {
    s = Math.max(0, Math.min(this.total - 0.01, s));
    let lo = 0;
    let hi = this.cum.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (this.cum[mid] <= s) lo = mid;
      else hi = mid;
    }
    const a = this.path[lo];
    const b = this.path[hi];
    const seg = this.cum[hi] - this.cum[lo] || 1;
    const t = (s - this.cum[lo]) / seg;
    out.x = a.x + (b.x - a.x) * t;
    out.z = a.z + (b.z - a.z) * t;
    out.tx = (b.x - a.x) / seg;
    out.tz = (b.z - a.z) / seg;
    return out;
  }

  /** Spawn near world point (projected onto the river). */
  spawn(x: number | undefined, z: number | undefined, time: number): boolean {
    if (this.boats.length >= this.max) return false;
    let s = this.rnd() * this.total * 0.7;
    if (x !== undefined && z !== undefined) {
      let best = Infinity;
      for (let i = 0; i < this.path.length; i++) {
        const d = (this.path[i].x - x) ** 2 + (this.path[i].z - z) ** 2;
        if (d < best) {
          best = d;
          s = this.cum[i];
        }
      }
    }
    const kinds: BoatKind[] = ["cruise", "cruise", "barge", "ferry"];
    const kind = kinds[Math.floor(this.rnd() * kinds.length)];
    const obj = new THREE.Points(this.geos[kind], this.mat);
    obj.frustumCulled = false;
    obj.renderOrder = 3;
    this.group.add(obj);
    const dir = this.rnd() < 0.5 ? 1 : -1;
    const S = this.ribbons.S;
    const p = { x: 0, z: 0, tx: 0, tz: 0 };
    this.sample(s, p);
    const mk = () => {
      const a = new Float32Array(S * 3);
      for (let i = 0; i < S; i++) {
        a[i * 3] = p.x;
        a[i * 3 + 1] = 0.15;
        a[i * 3 + 2] = p.z;
      }
      return a;
    };
    this.boats.push({
      obj,
      s,
      dir,
      lane: dir * (7 + this.rnd() * 9),
      speed: kind === "barge" ? 3.5 + this.rnd() * 1.5 : 4.5 + this.rnd() * 3,
      born: time,
      ribL: this.ribbons.alloc(),
      ribR: this.ribbons.alloc(),
      ribC: this.ribbons.alloc(),
      trL: mk(),
      trR: mk(),
      trC: mk(),
      len: kind === "barge" ? 22 : kind === "cruise" ? 17 : 11,
      seed: this.rnd(),
    });
    return true;
  }

  removeNear(x: number, z: number, r: number) {
    let n = 0;
    this.boats = this.boats.filter((b) => {
      if ((b.obj.position.x - x) ** 2 + (b.obj.position.z - z) ** 2 < r * r) {
        this.kill(b);
        n++;
        return false;
      }
      return true;
    });
    return n;
  }

  private kill(b: Boat) {
    this.group.remove(b.obj);
    this.ribbons.release(b.ribL);
    this.ribbons.release(b.ribR);
    this.ribbons.release(b.ribC);
  }

  clear() {
    for (const b of this.boats) this.kill(b);
    this.boats = [];
  }

  update(dt: number, time: number, pal: Palette) {
    const S = this.ribbons.S;
    const p = { x: 0, z: 0, tx: 0, tz: 0 };
    const follow = 1 - Math.exp(-dt * 2.2);
    this.foamA.setRGB(1, 1, 1).lerp(pal.horizon, 0.25);
    this.foamB.copy(pal.waterShallow).lerp(pal.ribB, 0.35 * pal.night);
    for (const b of this.boats) {
      b.s += b.dir * b.speed * dt;
      // wrap: re-enter from the other end
      if (b.s > this.total - 5) b.s = 5;
      if (b.s < 5) b.s = this.total - 5;
      this.sample(b.s, p);
      const nx = -p.tz;
      const nz = p.tx;
      const x = p.x + nx * b.lane;
      const z = p.z + nz * b.lane;
      const fx = p.tx * b.dir;
      const fz = p.tz * b.dir;
      const jump = Math.hypot(x - b.obj.position.x, z - b.obj.position.z) > 30;
      b.obj.position.set(x, Math.sin(time * 1.3 + b.seed * 10) * 0.08, z);
      b.obj.rotation.set(Math.sin(time * 0.9 + b.seed * 7) * 0.015, Math.atan2(fx, fz), Math.sin(time * 1.1 + b.seed * 5) * 0.02);
      const appear = Math.min(1, (time - b.born) * 0.8);
      b.obj.scale.setScalar(Math.max(0.001, appear));
      const sternX = x - fx * b.len * 0.5;
      const sternZ = z - fz * b.len * 0.5;
      const rx = fz;
      const rz = -fx;
      const tr: [Float32Array, number, number][] = [
        [b.trL, sternX + rx * 1.6 + fx * b.len * 0.35, sternZ + rz * 1.6 + fz * b.len * 0.35],
        [b.trR, sternX - rx * 1.6 + fx * b.len * 0.35, sternZ - rz * 1.6 + fz * b.len * 0.35],
        [b.trC, sternX, sternZ],
      ];
      for (const [t, hx, hz] of tr) {
        t[0] = hx;
        t[1] = 0.25;
        t[2] = hz;
        for (let k = 1; k < S; k++) {
          const o = k * 3;
          if (jump) {
            t[o] = hx;
            t[o + 2] = hz;
          } else {
            t[o] += (t[o - 3] - t[o]) * follow;
            t[o + 2] += (t[o - 1] - t[o + 2]) * follow;
          }
          t[o + 1] = 0.25;
        }
      }
      const vis = this.ribbonsOn ? appear : 0;
      this.ribbons.write(b.ribL, b.trL, 0.9, b.seed, 1, 0.75 * vis, this.foamA, this.foamB);
      this.ribbons.write(b.ribR, b.trR, 0.9, b.seed + 0.5, 1, 0.75 * vis, this.foamA, this.foamB);
      this.ribbons.write(b.ribC, b.trC, 1.5, b.seed + 0.25, 1, 0.55 * vis, this.foamA, this.foamB);
    }
  }

  dispose() {
    this.clear();
    Object.values(this.geos).forEach((g) => g.dispose());
  }
}
