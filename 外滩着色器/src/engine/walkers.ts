import * as THREE from "three";
import { PEOPLE_VERT, POINT_FRAG } from "./shaders";
import { mulberry32 } from "./math";
import { WALK_AREAS, nearestArea, type WalkArea } from "./geo";
import type { RibbonSystem } from "./ribbons";
import type { Palette } from "./palette";

const CLOTHES = ["#d9534f", "#2f6690", "#f0c05a", "#3a7d44", "#e07a5f", "#81b29a", "#f2cc8f", "#5e548e", "#ef476f", "#118ab2", "#f4f1ea", "#2b2d42", "#c8553d", "#6a994e"].map(
  (h) => new THREE.Color(h),
);

interface Walker {
  x: number;
  z: number;
  tx: number;
  tz: number;
  heading: number;
  speed: number;
  curSpeed: number;
  phase: number;
  idle: number;
  area: WalkArea;
  color: THREE.Color;
  scale: number;
  seed: number;
  ribA: number;
  ribB: number;
  trailA: Float32Array;
  trailB: Float32Array;
  palIdx: number;
  born: number;
}

function buildTemplate(q: number) {
  const rnd = mulberry32(77);
  const pos: number[] = [];
  const nor: number[] = [];
  const part: number[] = [];
  const seed: number[] = [];
  const add = (x: number, y: number, z: number, nx: number, ny: number, nz: number, p: number) => {
    pos.push(x, y, z);
    const l = Math.hypot(nx, ny, nz) || 1;
    nor.push(nx / l, ny / l, nz / l);
    part.push(p);
    seed.push(rnd() * 1000);
  };
  const k = Math.max(0.55, Math.min(1.4, q));
  const cyl = (cx: number, y0: number, y1: number, rx: number, rz: number, n: number, p: number) => {
    for (let i = 0; i < n * k; i++) {
      const a = rnd() * Math.PI * 2;
      const y = y0 + rnd() * (y1 - y0);
      add(cx + Math.cos(a) * rx, y, Math.sin(a) * rz, Math.cos(a), 0, Math.sin(a), p);
    }
  };
  cyl(-0.11, 0.02, 0.98, 0.085, 0.09, 34, 1);
  cyl(0.11, 0.02, 0.98, 0.085, 0.09, 34, 2);
  cyl(0, 0.95, 1.56, 0.22, 0.13, 90, 0);
  cyl(-0.29, 0.92, 1.52, 0.055, 0.06, 22, 3);
  cyl(0.29, 0.92, 1.52, 0.055, 0.06, 22, 4);
  // shoulders cap
  for (let i = 0; i < 18 * k; i++) {
    const x = (rnd() - 0.5) * 0.56;
    const z = (rnd() - 0.5) * 0.24;
    add(x, 1.57, z, 0, 1, 0, 0);
  }
  for (let i = 0; i < 46 * k; i++) {
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(2 * rnd() - 1);
    const n: [number, number, number] = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
    const hair = n[1] > 0.25 || (n[2] < -0.3 && n[1] > -0.4);
    add(n[0] * 0.15, 1.75 + n[1] * 0.16, n[2] * 0.15, n[0], n[1], n[2], hair ? 6 : 5);
  }
  return { pos, nor, part, seed };
}

export class WalkerSystem {
  readonly points: THREE.Points;
  private geo: THREE.InstancedBufferGeometry;
  private walkers: Walker[] = [];
  private iOffset: Float32Array;
  private iHeading: Float32Array;
  private iPhase: Float32Array;
  private iColor: Float32Array;
  private iMove: Float32Array;
  private iScale: Float32Array;
  private rnd = mulberry32(4242);
  readonly max: number;
  ribbonsOn = true;
  private ribbons: RibbonSystem;
  private tmpA = new THREE.Color();
  private tmpB = new THREE.Color();

  constructor(max: number, quality: number, uniforms: Record<string, THREE.IUniform>, ribbons: RibbonSystem) {
    this.max = max;
    this.ribbons = ribbons;
    const t = buildTemplate(quality);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(t.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(t.nor, 3));
    g.setAttribute("aPart", new THREE.Float32BufferAttribute(t.part, 1));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(t.seed, 1));
    this.iOffset = new Float32Array(max * 3);
    this.iHeading = new Float32Array(max);
    this.iPhase = new Float32Array(max);
    this.iColor = new Float32Array(max * 3);
    this.iMove = new Float32Array(max);
    this.iScale = new Float32Array(max);
    const ia = (a: Float32Array, n: number) => {
      const at = new THREE.InstancedBufferAttribute(a, n);
      at.setUsage(THREE.DynamicDrawUsage);
      return at;
    };
    g.setAttribute("iOffset", ia(this.iOffset, 3));
    g.setAttribute("iHeading", ia(this.iHeading, 1));
    g.setAttribute("iPhase", ia(this.iPhase, 1));
    g.setAttribute("iColor", ia(this.iColor, 3));
    g.setAttribute("iMove", ia(this.iMove, 1));
    g.setAttribute("iScale", ia(this.iScale, 1));
    g.instanceCount = 0;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3000);
    this.geo = g;
    const mat = new THREE.ShaderMaterial({
      vertexShader: PEOPLE_VERT,
      fragmentShader: POINT_FRAG,
      uniforms: { ...uniforms, uSize: { value: 0.16 } },
      transparent: true,
      depthWrite: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.points = new THREE.Points(g, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
  }

  get count() {
    return this.walkers.length;
  }

  private randomIn(a: WalkArea) {
    return { x: a.x0 + this.rnd() * (a.x1 - a.x0), z: a.z0 + this.rnd() * (a.z1 - a.z0) };
  }

  private pickArea(): WalkArea {
    let r = this.rnd();
    for (const a of WALK_AREAS) {
      r -= a.weight;
      if (r <= 0) return a;
    }
    return WALK_AREAS[0];
  }

  spawn(x?: number, z?: number, time = 0): boolean {
    if (this.walkers.length >= this.max) return false;
    const area = x !== undefined && z !== undefined ? nearestArea(x, z) : this.pickArea();
    const p = x !== undefined && z !== undefined ? { x, z } : this.randomIn(area);
    const tgt = this.randomIn(area);
    const S = this.ribbons.S;
    const w: Walker = {
      x: p.x,
      z: p.z,
      tx: tgt.x,
      tz: tgt.z,
      heading: Math.atan2(tgt.x - p.x, tgt.z - p.z),
      speed: 1.0 + this.rnd() * 0.9,
      curSpeed: 0,
      phase: this.rnd() * 6.28,
      idle: 0,
      area,
      color: CLOTHES[Math.floor(this.rnd() * CLOTHES.length)],
      scale: 0.95 + this.rnd() * 0.22,
      seed: this.rnd(),
      ribA: this.ribbons.alloc(),
      ribB: this.rnd() < 0.7 ? this.ribbons.alloc() : -1,
      trailA: new Float32Array(S * 3),
      trailB: new Float32Array(S * 3),
      palIdx: Math.floor(this.rnd() * 3),
      born: time,
    };
    for (let i = 0; i < S; i++) {
      w.trailA[i * 3] = w.trailB[i * 3] = p.x;
      w.trailA[i * 3 + 1] = 1.5;
      w.trailB[i * 3 + 1] = 0.95;
      w.trailA[i * 3 + 2] = w.trailB[i * 3 + 2] = p.z;
    }
    this.walkers.push(w);
    return true;
  }

  removeNear(x: number, z: number, r: number) {
    let n = 0;
    this.walkers = this.walkers.filter((w) => {
      if ((w.x - x) ** 2 + (w.z - z) ** 2 < r * r) {
        this.ribbons.release(w.ribA);
        this.ribbons.release(w.ribB);
        n++;
        return false;
      }
      return true;
    });
    return n;
  }

  clear() {
    for (const w of this.walkers) {
      this.ribbons.release(w.ribA);
      this.ribbons.release(w.ribB);
    }
    this.walkers = [];
  }

  update(dt: number, time: number, pal: Palette) {
    const S = this.ribbons.S;
    const ribs = [pal.ribA, pal.ribB, pal.ribC];
    const follow = 1 - Math.exp(-dt * 7.5);
    for (let i = 0; i < this.walkers.length; i++) {
      const w = this.walkers[i];
      const dx = w.tx - w.x;
      const dz = w.tz - w.z;
      const d = Math.hypot(dx, dz);
      let target = w.speed;
      if (w.idle > 0) {
        w.idle -= dt;
        target = 0;
        if (w.idle <= 0) {
          const t = this.randomIn(w.area);
          w.tx = t.x;
          w.tz = t.z;
        }
      } else if (d < 0.6) {
        w.idle = this.rnd() < 0.45 ? 1 + this.rnd() * 5 : 0.01;
        target = 0;
      }
      w.curSpeed += (target - w.curSpeed) * (1 - Math.exp(-dt * 3));
      if (d > 0.01 && w.idle <= 0) {
        const want = Math.atan2(dx, dz);
        let diff = want - w.heading;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        w.heading += diff * (1 - Math.exp(-dt * 5));
      }
      const fx = Math.sin(w.heading);
      const fz = Math.cos(w.heading);
      w.x += fx * w.curSpeed * dt;
      w.z += fz * w.curSpeed * dt;
      w.phase += dt * w.curSpeed * 4.4;
      const appear = Math.min(1, (time - w.born) * 1.5);

      this.iOffset[i * 3] = w.x;
      this.iOffset[i * 3 + 1] = 0;
      this.iOffset[i * 3 + 2] = w.z;
      this.iHeading[i] = w.heading;
      this.iPhase[i] = w.phase;
      this.iColor[i * 3] = w.color.r;
      this.iColor[i * 3 + 1] = w.color.g;
      this.iColor[i * 3 + 2] = w.color.b;
      this.iMove[i] = Math.min(1, w.curSpeed / 1.2);
      this.iScale[i] = w.scale * appear;

      // ---- trailing brush ribbons: chain-follow from shoulder / hip anchors ----
      const rx = Math.cos(w.heading);
      const rz = -Math.sin(w.heading);
      const ax = w.x - fx * 0.28 * w.scale;
      const az = w.z - fz * 0.28 * w.scale;
      const trails: [Float32Array, number, number, number][] = [
        [w.trailA, ax, 1.48 * w.scale, az],
        [w.trailB, ax + rx * 0.18, 0.98 * w.scale, az + rz * 0.18],
      ];
      for (const [tr, hx, hy, hz] of trails) {
        tr[0] = hx;
        tr[1] = hy;
        tr[2] = hz;
        for (let k = 1; k < S; k++) {
          const o = k * 3;
          tr[o] += (tr[o - 3] - tr[o]) * follow;
          tr[o + 1] += (tr[o - 2] - tr[o + 1]) * follow + dt * 0.06 * (k / S);
          tr[o + 2] += (tr[o - 1] - tr[o + 2]) * follow;
        }
      }
      const moving = Math.min(1, w.curSpeed / 0.9);
      const vis = this.ribbonsOn ? (0.15 + 0.85 * moving) * appear : 0;
      this.tmpA.copy(ribs[w.palIdx]);
      this.tmpB.copy(ribs[(w.palIdx + 1) % 3]);
      this.ribbons.write(w.ribA, w.trailA, 0.5 * w.scale, w.seed, 0, 0.95 * vis, this.tmpA, this.tmpB);
      if (w.ribB >= 0) {
        this.tmpA.copy(ribs[(w.palIdx + 2) % 3]);
        this.tmpB.copy(ribs[w.palIdx]);
        this.ribbons.write(w.ribB, w.trailB, 0.3 * w.scale, w.seed + 0.37, 0, 0.75 * vis, this.tmpA, this.tmpB);
      }
    }
    this.geo.instanceCount = this.walkers.length;
    for (const k of ["iOffset", "iHeading", "iPhase", "iColor", "iMove", "iScale"]) {
      (this.geo.getAttribute(k) as THREE.InstancedBufferAttribute).needsUpdate = true;
    }
  }

  dispose() {
    this.geo.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}
