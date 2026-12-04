import * as THREE from "three";
import { FIRE_VERT, FIRE_FRAG, CAR_VERT, POINT_FRAG } from "./shaders";
import { mulberry32 } from "./math";

const additive = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
} as const;

/* ------------------------------------------------------------------ */
/* Fireworks pool                                                      */
/* ------------------------------------------------------------------ */
const PALETTES = [
  ["#ff4f6d", "#ffd36b"],
  ["#4fd6ff", "#ffffff"],
  ["#ffb347", "#ff6a3a"],
  ["#c77dff", "#ff8fd8"],
  ["#7dffb0", "#e9ff7d"],
  ["#ffe08a", "#ffb347"],
].map((p) => p.map((h) => new THREE.Color(h)));

export class Fireworks {
  readonly points: THREE.Points;
  private geo: THREE.BufferGeometry;
  private readonly BURSTS = 28;
  private readonly DIRS = 150;
  private readonly LAGS = 3;
  private readonly ROCKET = 5;
  private per: number;
  private slot = 0;
  private rnd = mulberry32(31337);
  private origin: Float32Array;
  private vel: Float32Array;
  private info: Float32Array;
  private color: Float32Array;

  constructor(uniforms: Record<string, THREE.IUniform>) {
    this.per = (this.DIRS + this.ROCKET) * this.LAGS;
    const N = this.per * this.BURSTS;
    this.origin = new Float32Array(N * 3);
    this.vel = new Float32Array(N * 3);
    this.info = new Float32Array(N * 4);
    this.color = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) this.info[i * 4] = -1000;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const dyn = (a: Float32Array, n: number) => new THREE.BufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("aOrigin", dyn(this.origin, 3));
    g.setAttribute("aVel", dyn(this.vel, 3));
    g.setAttribute("aInfo", dyn(this.info, 4));
    g.setAttribute("aColor", dyn(this.color, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5000);
    this.geo = g;
    const mat = new THREE.ShaderMaterial({ vertexShader: FIRE_VERT, fragmentShader: FIRE_FRAG, uniforms, ...additive });
    this.points = new THREE.Points(g, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 8;
  }

  launch(x: number, z: number, time: number, height?: number) {
    const b = this.slot;
    this.slot = (this.slot + 1) % this.BURSTS;
    const by = height ?? 48 + this.rnd() * 34;
    const pal = PALETTES[Math.floor(this.rnd() * PALETTES.length)];
    const type = this.rnd();
    const speed = 11 + this.rnd() * 8;
    const start = time + 1.1;
    const tilt = (this.rnd() - 0.5) * 0.8;
    let i = b * this.per;
    for (let d = 0; d < this.DIRS + this.ROCKET; d++) {
      const rocket = d >= this.DIRS;
      let vx = 0, vy = 0, vz = 0;
      if (!rocket) {
        if (type < 0.55) {
          // peony – fibonacci sphere
          const y = 1 - ((d + 0.5) / this.DIRS) * 2;
          const r = Math.sqrt(1 - y * y);
          const th = d * 2.39996;
          vx = Math.cos(th) * r; vy = y; vz = Math.sin(th) * r;
        } else if (type < 0.8) {
          // ring
          const th = (d / this.DIRS) * Math.PI * 2;
          vx = Math.cos(th); vy = Math.sin(th) * Math.sin(tilt) * 0.6; vz = Math.sin(th) * Math.cos(tilt);
          vy += Math.sin(th) * 0.3;
        } else {
          // willow – slower, droopier
          const y = 1 - ((d + 0.5) / this.DIRS) * 2;
          const r = Math.sqrt(1 - y * y);
          const th = d * 2.39996;
          vx = Math.cos(th) * r * 0.7; vy = y * 0.7 + 0.2; vz = Math.sin(th) * r * 0.7;
        }
      }
      const jit = 0.85 + this.rnd() * 0.3;
      const c = pal[d % 2 === 0 ? 0 : 1];
      for (let l = 0; l < this.LAGS; l++) {
        this.origin[i * 3] = x;
        this.origin[i * 3 + 1] = by;
        this.origin[i * 3 + 2] = z;
        this.vel[i * 3] = vx * speed * jit;
        this.vel[i * 3 + 1] = vy * speed * jit;
        this.vel[i * 3 + 2] = vz * speed * jit;
        this.info[i * 4] = start;
        this.info[i * 4 + 1] = rocket ? 1 : 0;
        this.info[i * 4 + 2] = l * 0.05 + (rocket ? (d - this.DIRS) * 0.02 : 0);
        this.info[i * 4 + 3] = this.rnd() * 100;
        this.color[i * 3] = c.r;
        this.color[i * 3 + 1] = c.g;
        this.color[i * 3 + 2] = c.b;
        i++;
      }
    }
    for (const k of ["aOrigin", "aVel", "aInfo", "aColor"]) (this.geo.getAttribute(k) as THREE.BufferAttribute).needsUpdate = true;
  }

  dispose() {
    this.geo.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}

/* ------------------------------------------------------------------ */
/* Cars (shader-driven light streams on Zhongshan East 1st Rd)          */
/* ------------------------------------------------------------------ */
export function buildCars(uniforms: Record<string, THREE.IUniform>, quality: number) {
  const rnd = mulberry32(555);
  const lanes = [
    { z: 28.6, dir: 1 },
    { z: 30.5, dir: 1 },
    { z: 33.0, dir: -1 },
    { z: 34.9, dir: -1 },
  ];
  const bodyCols = ["#e8e6e1", "#2b2d33", "#b03a2e", "#2e5c8a", "#c9c3b5", "#f2c14e", "#6c7a89"].map((h) => new THREE.Color(h));
  const car: number[] = [];
  const local: number[] = [];
  const color: number[] = [];
  const seed: number[] = [];
  const pos: number[] = [];
  const perLane = Math.round(15 * Math.min(1.3, quality));
  for (const ln of lanes) {
    for (let c = 0; c < perLane; c++) {
      const x0 = (c / perLane) * 250 + rnd() * 8;
      const speed = 7 + rnd() * 4;
      const bc = bodyCols[Math.floor(rnd() * bodyCols.length)];
      const push = (lx: number, ly: number, lz: number, type: number, col: THREE.Color) => {
        car.push(ln.z, ln.dir, speed, x0);
        local.push(lx, ly, lz, type);
        color.push(col.r, col.g, col.b);
        seed.push(rnd() * 100);
        pos.push(0, 0, 0);
      };
      for (let i = 0; i < 26; i++) push((rnd() - 0.5) * 2.4, 0.3 + rnd() * (Math.abs(i % 3) === 0 ? 0.9 : 0.45), (rnd() - 0.5) * 1.1, 0, bc);
      push(1.25, 0.45, -0.38, 1, bc);
      push(1.25, 0.45, 0.38, 1, bc);
      push(-1.25, 0.5, -0.38, 2, bc);
      push(-1.25, 0.5, 0.38, 2, bc);
      for (let k = 0; k < 10; k++) push(-1.5 - k * 0.8, 0.48, (k % 2 ? -0.38 : 0.38), 3, bc);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aCar", new THREE.Float32BufferAttribute(car, 4));
  g.setAttribute("aLocal", new THREE.Float32BufferAttribute(local, 4));
  g.setAttribute("aColor", new THREE.Float32BufferAttribute(color, 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3000);
  const mat = new THREE.ShaderMaterial({
    vertexShader: CAR_VERT,
    fragmentShader: POINT_FRAG,
    uniforms: { ...uniforms, uSize: { value: 0.32 } },
    ...additive,
    depthWrite: false,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 4;
  return pts;
}
