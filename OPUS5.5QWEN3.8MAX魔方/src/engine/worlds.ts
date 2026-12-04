import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { AIS } from "./data";
import { FACE_N, FACE_U, FACE_V } from "./cube";
import { softShadowGeo, softShadowTexture } from "./textures";

export const WORLD_DIST = 6.2;
export const GRID = 0.86;
export const TONES = ["#d97757", "#e9ece8", "#8d9cf0", "#3b3e48", "#4d6bfe", "#8b74f2"].map((c) => new THREE.Color(c));

// ---------- helpers ----------
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const GEO = new Map<string, THREE.BufferGeometry>();
export function geo<T extends THREE.BufferGeometry>(key: string, f: () => T): T {
  let g = GEO.get(key);
  if (!g) {
    g = f();
    GEO.set(key, g);
  }
  return g as T;
}
const unitCyl = (seg: number, top = 1) => geo(`cyl${seg}-${top}`, () => new THREE.CylinderGeometry(top, 1, 1, seg));
const unitBox = () => geo("box", () => new THREE.BoxGeometry(1, 1, 1));
const unitSph = () => geo("sph", () => new THREE.SphereGeometry(1, 20, 14));
const unitIco = () => geo("ico", () => new THREE.IcosahedronGeometry(1, 0));
const unitOct = () => geo("oct", () => new THREE.OctahedronGeometry(1, 0));

function mesh(g: THREE.BufferGeometry, m: THREE.Material, sx = 1, sy = 1, sz = 1, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(g, m);
  o.scale.set(sx, sy, sz);
  o.position.set(x, y, z);
  return o;
}

const skyVert = /* glsl */ `
varying vec3 vLocal; varying vec3 vNw; varying vec3 vVw;
void main(){
  vLocal = normalize(position);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vNw = normalize(mat3(modelMatrix) * normal);
  vVw = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const skyFrag = /* glsl */ `
uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uAur;
uniform float uFade; uniform float uPeak; uniform float uTime; uniform float uBack;
varying vec3 vLocal; varying vec3 vNw; varying vec3 vVw;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1.0,0.0)), f.x), mix(h21(i+vec2(0.0,1.0)), h21(i+vec2(1.0,1.0)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p *= 2.03; a *= 0.5; } return s; }
void main(){
  float h = vLocal.y;
  vec3 sky = h > 0.0 ? mix(uHor, uTop, smoothstep(0.0, 0.85, h)) : mix(uHor, uBot, smoothstep(0.0, -0.7, h));
  vec2 cp = vLocal.xz / (abs(vLocal.y) + 0.35) * 1.4 + vec2(uTime * 0.015, 0.0);
  float c = fbm(cp);
  float cloud = smoothstep(0.55, 0.85, c) * smoothstep(-0.05, 0.25, h) * (1.0 - smoothstep(0.75, 1.0, h));
  sky = mix(sky, mix(uHor, vec3(1.0), 0.5), cloud * 0.3);
  float ang = atan(vLocal.z, vLocal.x);
  float band = exp(-pow((h - 0.5 - 0.08 * sin(ang * 3.0 + uTime * 0.25)) * 7.0, 2.0));
  float curtain = 0.6 + 0.4 * sin(ang * 24.0 + uTime * 0.4 + sin(ang * 5.0) * 2.0);
  sky += uAur * band * curtain * uPeak * 0.3;
  float fres = pow(1.0 - abs(dot(normalize(vNw), normalize(vVw))), 2.2);
  float alpha;
  if (uBack > 0.5) alpha = (0.17 + 0.09 * smoothstep(0.0, 1.0, h)) * mix(0.45, 1.0, smoothstep(-0.5, 0.2, h));
  else alpha = 0.025 + 0.2 * fres;
  gl_FragColor = vec4(clamp(sky, 0.0, 1.0), alpha * uFade);
}`;

const wxVert = /* glsl */ `
uniform float uTime; uniform float uFade; uniform float uPx;
attribute vec4 aSeed; attribute float aType;
varying float vType; varying float vAlpha; varying float vRot;
void main(){
  float t = uTime;
  float ang = aSeed.x * 6.2831;
  float R = 1.75;
  float rad = sqrt(aSeed.y) * R;
  int ty = int(aType + 0.5);
  vec3 p; float size; float alpha;
  if (ty == 0){
    float h = fract(aSeed.z + t * 0.02);
    float a2 = ang + t * 0.05 + h * 2.0;
    p = vec3(cos(a2) * rad, 0.15 + h * 2.0, sin(a2) * rad);
    size = 4.0 + 3.0 * aSeed.w; alpha = 0.55 * sin(h * 3.14159);
  } else if (ty == 1){
    float h = 1.0 - fract(aSeed.z + t * 0.05 * (0.6 + aSeed.w));
    p = vec3(cos(ang) * rad + 0.05 * sin(t * 0.7 + aSeed.w * 10.0), 0.1 + h * 2.1, sin(ang) * rad);
    size = 3.5 + 2.5 * aSeed.w; alpha = 0.7 * smoothstep(0.0, 0.15, h) * smoothstep(1.0, 0.85, h);
  } else if (ty == 2){
    p = vec3(cos(ang) * rad * 1.05, 1.2 + aSeed.z * 1.0, sin(ang) * rad * 1.05);
    float tw = pow(0.5 + 0.5 * sin(t * (1.0 + aSeed.w * 2.0) + aSeed.z * 20.0), 6.0);
    size = 5.0 + 6.0 * tw; alpha = 0.15 + 0.6 * tw;
  } else if (ty == 3){
    float x = fract(aSeed.z + t * (0.25 + 0.2 * aSeed.w)) * 2.0 - 1.0;
    p = vec3(x * R, 0.3 + aSeed.y * 1.6, (aSeed.x * 2.0 - 1.0) * R * 0.9);
    size = 9.0; alpha = 0.45 * (1.0 - x * x);
  } else if (ty == 4){
    float h = fract(aSeed.z + t * 0.08 * (0.5 + aSeed.w));
    p = vec3(cos(ang) * rad + 0.04 * sin(t * 2.0 + aSeed.w * 30.0), 0.1 + h * 2.0, sin(ang) * rad);
    size = 4.0 + 5.0 * aSeed.w; alpha = 0.55 * sin(h * 3.14159);
  } else {
    float h = 1.0 - fract(aSeed.z + t * 0.04 * (0.6 + aSeed.w));
    p = vec3(cos(ang) * rad + 0.15 * sin(t * 0.8 + aSeed.w * 12.0), 0.1 + h * 2.1, sin(ang) * rad + 0.1 * cos(t * 0.6 + aSeed.w * 9.0));
    size = 6.0 + 3.0 * aSeed.w; alpha = 0.6 * smoothstep(0.0, 0.1, h) * smoothstep(1.0, 0.9, h);
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = size * uPx * (7.0 / max(-mv.z, 0.5));
  gl_Position = projectionMatrix * mv;
  vType = aType; vAlpha = alpha * uFade; vRot = aSeed.w * 6.28 + t * 0.5 * aSeed.w;
}`;
const wxFrag = /* glsl */ `
varying float vType; varying float vAlpha; varying float vRot;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  int ty = int(vType + 0.5);
  float m; vec3 col;
  if (ty == 0){ m = smoothstep(0.5, 0.0, length(c)); m *= m; col = vec3(1.0, 0.82, 0.6); }
  else if (ty == 1){ m = smoothstep(0.5, 0.2, length(c)); col = vec3(0.95, 0.98, 1.0); }
  else if (ty == 2){ vec2 a = abs(c) * 2.0; float s = pow(a.x + 1e-4, 0.5) + pow(a.y + 1e-4, 0.5); m = smoothstep(1.0, 0.6, s); col = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.75, 0.88), fract(vRot)); }
  else if (ty == 3){ m = smoothstep(0.06, 0.0, abs(c.y)) * smoothstep(0.5, 0.0, abs(c.x)); col = vec3(0.85, 0.88, 0.95); }
  else if (ty == 4){ float r = length(c); m = smoothstep(0.06, 0.0, abs(r - 0.33)) + smoothstep(0.1, 0.0, length(c - vec2(-0.12, 0.12))) * 0.6; col = vec3(0.7, 0.85, 1.0); }
  else { float cr = cos(vRot), sr = sin(vRot); vec2 q = vec2(cr * c.x - sr * c.y, sr * c.x + cr * c.y); m = smoothstep(0.5, 0.38, length(q * vec2(1.0, 2.2)) * 1.6); col = vec3(0.86, 0.76, 1.0); }
  float a = m * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(pow(col, vec3(2.2)), a);
}`;

interface Plot {
  home: number;
  ability: number;
  tile: THREE.Mesh;
  tileMat: THREE.MeshStandardMaterial;
  target: THREE.Color;
  piece: THREE.Group | null;
  grow: number;
  dying: { g: THREE.Group; k: number }[];
}

type Anim = (t: number, dt: number) => void;

export class World {
  ai: number;
  group = new THREE.Group();
  n: THREE.Vector3;
  u: THREE.Vector3;
  v: THREE.Vector3;
  mats: THREE.Material[] = [];
  cache = new Map<string, THREE.Material>();
  plots: Plot[] = [];
  heart!: THREE.Group;
  heartInner!: THREE.Group;
  heartShadow!: THREE.Mesh;
  skyU: Record<string, THREE.IUniform>;
  wxU: Record<string, THREE.IUniform>;
  wxType: THREE.BufferAttribute;
  inlays: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; on: number; target: number; a: number; b: number }[] = [];
  anims: Anim[] = [];
  peak = 0;
  complete = false;
  fade = 1;
  links = 0;
  color = new THREE.Color();
  colorTarget = new THREE.Color();
  homes: number[] = [];
  skyT = { top: new THREE.Color(), hor: new THREE.Color(), bot: new THREE.Color() };

  constructor(ai: number, pixelRatio: number) {
    this.ai = ai;
    const def = AIS[ai];
    this.n = FACE_N[ai].clone();
    this.u = FACE_U[ai].clone();
    this.v = FACE_V[ai].clone();
    const basis = new THREE.Matrix4().makeBasis(this.u, this.n, this.v.clone().negate());
    this.group.quaternion.setFromRotationMatrix(basis);
    this.group.position.copy(this.n).multiplyScalar(WORLD_DIST);
    this.color.copy(TONES[ai]);
    this.colorTarget.copy(TONES[ai]);

    // ---- island ----
    const walk = new THREE.Color(def.ground).lerp(new THREE.Color("#ffffff"), ai === 3 ? 0.1 : 0.3);
    const slab = mesh(
      geo("slab", () => new RoundedBoxGeometry(3.2, 0.18, 3.2, 3, 0.07)),
      this.mat("slab", () => new THREE.MeshStandardMaterial({ color: walk, roughness: 0.8, metalness: ai === 3 ? 0.4 : 0.0 })),
      1, 1, 1, 0, -0.09, 0
    );
    this.group.add(slab);
    const trim = mesh(
      geo("trim", () => new RoundedBoxGeometry(3.24, 0.05, 3.24, 2, 0.02)),
      this.mat("trim", () => new THREE.MeshStandardMaterial({ color: def.trim, roughness: 0.5, metalness: 0.2 })),
      1, 1, 1, 0, -0.17, 0
    );
    this.group.add(trim);
    const rockMat = this.mat("rock", () => new THREE.MeshStandardMaterial({ color: def.rock, roughness: 0.95, flatShading: true }));
    const r0 = rng(ai * 131 + 7);
    const root = this.rockGeo(ai, 1.58, 2.2, 10, 5, r0);
    this.group.add(mesh(root, rockMat, 1, 1, 1, 0, -0.2, 0));
    for (let i = 0; i < 2; i++) {
      const g2 = this.rockGeo(ai * 10 + i + 50, 0.6, 1.0, 7, 3, r0);
      const a = r0() * Math.PI * 2;
      this.group.add(mesh(g2, rockMat, 1, 1, 1, Math.cos(a) * 0.9, -0.3, Math.sin(a) * 0.9));
    }
    for (let i = 0; i < 4; i++) {
      const frag = mesh(unitIco(), rockMat, 0.07 + r0() * 0.07, 0.06 + r0() * 0.06, 0.07 + r0() * 0.07);
      const a0 = r0() * Math.PI * 2,
        rr = 1.7 + r0() * 0.4,
        y0 = -0.8 - r0() * 0.9,
        sp = 0.04 + r0() * 0.05;
      this.group.add(frag);
      this.anims.push((t) => {
        const a = a0 + t * sp;
        frag.position.set(Math.cos(a) * rr, y0 + Math.sin(t * 0.4 + a0) * 0.06, Math.sin(a) * rr);
        frag.rotation.set(t * 0.1 + a0, t * 0.13, 0);
      });
    }

    // ---- plots ----
    const tileGeo = geo("tile", () => new RoundedBoxGeometry(0.68, 0.06, 0.68, 2, 0.02));
    for (let i = 0; i < 9; i++) {
      const r = Math.floor(i / 3),
        c = i % 3;
      const tileMat = new THREE.MeshStandardMaterial({ color: def.ground, roughness: 0.75, metalness: ai === 3 ? 0.35 : 0.02 });
      tileMat.transparent = true;
      this.mats.push(tileMat);
      const tile = mesh(tileGeo, tileMat, 1, 1, 1, (c - 1) * GRID, 0.03, (r - 1) * GRID);
      this.group.add(tile);
      this.plots.push({ home: ai, ability: ai * 9 + i, tile, tileMat, target: new THREE.Color(def.ground), piece: null, grow: 1, dying: [] });
    }
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue;
      const p = this.plots[i];
      p.piece = this.buildPiece(ai, p.ability);
      p.piece.position.copy(p.tile.position).setY(0.06);
      this.attachShadow(p.piece, 0.4);
      this.group.add(p.piece);
    }
    this.heart = new THREE.Group();
    this.heartInner = this.buildHeart(ai);
    this.heart.add(this.heartInner);
    this.heart.position.set(0, 0.06, 0);
    this.group.add(this.heart);
    this.heartShadow = new THREE.Mesh(softShadowGeo(), this.ensureShadowMat());
    this.heartShadow.rotation.x = -Math.PI / 2;
    this.heartShadow.position.set(0, 0.0615, 0);
    this.heartShadow.scale.setScalar(0.62);
    this.heartShadow.renderOrder = -1;
    this.group.add(this.heartShadow);

    // ---- inlays (ground links between plots) ----
    const inGeo = geo("inlay", () => new THREE.BoxGeometry(1, 1, 1));
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) {
        const i = r * 3 + c;
        if (c < 2) this.addInlay(inGeo, i, i + 1, (c - 0.5) * GRID, (r - 1) * GRID, true);
        if (r < 2) this.addInlay(inGeo, i, i + 3, (c - 1) * GRID, (r - 0.5) * GRID, false);
      }

    // ---- sky bubble ----
    this.skyU = {
      uTop: { value: new THREE.Color(def.skyTop) },
      uHor: { value: new THREE.Color(def.skyHor) },
      uBot: { value: new THREE.Color(def.skyBot) },
      uAur: { value: new THREE.Color(def.aurora) },
      uFade: { value: 1 },
      uPeak: { value: 0 },
      uTime: { value: 0 },
      uBack: { value: 1 },
    };
    this.skyT.top.set(def.skyTop);
    this.skyT.hor.set(def.skyHor);
    this.skyT.bot.set(def.skyBot);
    const sg = geo("bubble", () => new THREE.SphereGeometry(2.55, 48, 32));
    const back = new THREE.ShaderMaterial({
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      uniforms: this.skyU,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const frontU = { ...this.skyU, uBack: { value: 0 } };
    const front = new THREE.ShaderMaterial({
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      uniforms: frontU,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const bb = new THREE.Mesh(sg, back);
    bb.position.y = 0.35;
    bb.renderOrder = 2;
    const bf = new THREE.Mesh(sg, front);
    bf.position.y = 0.35;
    bf.renderOrder = 4;
    this.group.add(bb, bf);

    // ---- weather ----
    const N = 150;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N * 4);
    const type = new Float32Array(N);
    const rw = rng(ai * 977 + 3);
    for (let i = 0; i < N; i++) {
      for (let k = 0; k < 4; k++) seed[i * 4 + k] = rw();
      type[i] = ai;
    }
    const wg = new THREE.BufferGeometry();
    wg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    wg.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    this.wxType = new THREE.BufferAttribute(type, 1);
    wg.setAttribute("aType", this.wxType);
    wg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
    this.wxU = { uTime: { value: 0 }, uFade: { value: 1 }, uPx: { value: pixelRatio } };
    const wm = new THREE.ShaderMaterial({
      vertexShader: wxVert,
      fragmentShader: wxFrag,
      uniforms: this.wxU,
      transparent: true,
      depthWrite: false,
    });
    const pts = new THREE.Points(wg, wm);
    pts.renderOrder = 3;
    pts.frustumCulled = false;
    this.group.add(pts);

    this.buildEggs(ai);
  }

  mat<M extends THREE.Material>(key: string, f: () => M): M {
    let m = this.cache.get(key) as M | undefined;
    if (!m) {
      m = f();
      m.transparent = true;
      this.cache.set(key, m);
      this.mats.push(m);
    }
    return m;
  }

  private rockGeo(seed: number, r: number, h: number, seg: number, hs: number, _r: () => number) {
    return geo(`rock-${seed}`, () => {
      const g = new THREE.ConeGeometry(r, h, seg, hs, true);
      g.rotateX(Math.PI);
      g.translate(0, -h / 2, 0);
      const p = g.attributes.position as THREE.BufferAttribute;
      const rr = rng(seed * 17 + 1);
      const jit = new Map<string, [number, number, number]>();
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        if (y > -0.01) continue;
        const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
        let j = jit.get(key);
        if (!j) {
          const k = Math.min(1, -y / h + 0.2) * r * 0.22;
          j = [(rr() - 0.5) * k, (rr() - 0.5) * 0.12, (rr() - 0.5) * k];
          jit.set(key, j);
        }
        p.setXYZ(i, x + j[0], y + j[1], z + j[2]);
      }
      g.computeVertexNormals();
      return g;
    });
  }

  private shadowMat: THREE.MeshBasicMaterial | null = null;
  private ensureShadowMat() {
    if (this.shadowMat) return this.shadowMat;
    const m = new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, opacity: 0.52, depthWrite: false, toneMapped: false });
    m.userData.flat = true;
    this.shadowMat = m;
    this.mats.push(m);
    return m;
  }
  /** soft grounding decal, added as a child so it grows and fades with its owner */
  private attachShadow(g: THREE.Group, size: number) {
    const m = new THREE.Mesh(softShadowGeo(), this.ensureShadowMat());
    m.rotation.x = -Math.PI / 2;
    m.scale.setScalar(size);
    m.position.y = 0.0014;
    m.renderOrder = -1;
    g.add(m);
  }

  private addInlay(g: THREE.BufferGeometry, a: number, b: number, x: number, z: number, alongX: boolean) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    this.mats.push(mat);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, 0.004, z);
    m.scale.set(alongX ? 0.2 : 0.018, 0.006, alongX ? 0.018 : 0.2);
    m.visible = false;
    this.group.add(m);
    this.inlays.push({ m, mat, on: 0, target: 0, a, b });
  }

  // ---------------- biome pieces ----------------
  buildPiece(home: number, ability: number): THREE.Group {
    const g = new THREE.Group();
    const R = rng(ability * 7919 + 13);
    const std = (key: string, color: string, rough = 0.8, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      this.mat(key, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));
    if (home === 0) {
      const mesa = std("c-mesa", "#b6603e", 0.9, 0, { flatShading: true });
      const cap = std("c-cap", "#ead2b0", 0.85);
      const n = 1 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) {
        const h = 0.14 + R() * 0.2,
          r = 0.08 + R() * 0.05;
        const x = (R() - 0.5) * 0.24,
          z = (R() - 0.5) * 0.24;
        g.add(mesh(unitCyl(7, 0.82), mesa, r, h, r, x, h / 2, z));
        g.add(mesh(unitCyl(7, 1), cap, r * 0.86, 0.025, r * 0.86, x, h + 0.012, z));
      }
      const shrub = std("c-shrub", "#7f8048", 0.9, 0, { flatShading: true });
      for (let i = 0; i < 2; i++) g.add(mesh(unitIco(), shrub, 0.045, 0.04, 0.045, (R() - 0.5) * 0.4, 0.035, (R() - 0.5) * 0.4));
      if (R() < 0.6) {
        const post = std("c-post", "#5a3324", 0.7);
        const lan = std("c-lan", "#ffd7a8", 0.6, 0, { emissive: new THREE.Color("#ff9f5a"), emissiveIntensity: 0.55 });
        const x = 0.2 * (R() < 0.5 ? -1 : 1),
          z = 0.2 * (R() < 0.5 ? -1 : 1);
        g.add(mesh(unitCyl(5), post, 0.006, 0.2, 0.006, x, 0.1, z));
        const l = mesh(unitSph(), lan, 0.028, 0.034, 0.028, x, 0.21, z);
        g.add(l);
      }
    } else if (home === 1) {
      const por = this.mat("g-por", () => new THREE.MeshPhysicalMaterial({ color: "#f3f4f0", roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2 }));
      const teal = std("g-teal", "#10a37f", 0.4, 0, { emissive: new THREE.Color("#10a37f"), emissiveIntensity: 0.55 });
      const n = 2 + Math.floor(R() * 2);
      const base = R() * Math.PI;
      for (let i = 0; i < n; i++) {
        const h = 0.18 + R() * 0.3;
        const a = base + (i / n) * Math.PI * 2;
        const x = Math.cos(a) * 0.13,
          z = Math.sin(a) * 0.13;
        const m = mesh(unitBox(), por, 0.075, h, 0.075, x, h / 2, z);
        m.rotation.y = a;
        g.add(m);
        if (i === 0) {
          const s = mesh(unitBox(), teal, 0.01, h * 0.7, 0.078, x, h * 0.5, z);
          s.rotation.y = a;
          g.add(s);
        }
      }
      g.add(mesh(unitSph(), por, 0.035, 0.035, 0.035, 0, 0.035, 0));
    } else if (home === 2) {
      const c1 = this.mat("m-c1", () => new THREE.MeshPhysicalMaterial({ color: "#c3cdff", roughness: 0.15, metalness: 0.25, iridescence: 1, iridescenceIOR: 1.35, flatShading: true }));
      const c2 = this.mat("m-c2", () => new THREE.MeshPhysicalMaterial({ color: "#f6c6dc", roughness: 0.15, metalness: 0.25, iridescence: 1, iridescenceIOR: 1.35, flatShading: true }));
      const h1 = 0.22 + R() * 0.16,
        h2 = 0.16 + R() * 0.14;
      const sp = 0.09 + R() * 0.04;
      const a = R() * Math.PI;
      g.add(mesh(unitOct(), c1, 0.06, h1, 0.06, Math.cos(a) * sp, h1, Math.sin(a) * sp));
      g.add(mesh(unitOct(), c2, 0.05, h2, 0.05, -Math.cos(a) * sp, h2, -Math.sin(a) * sp));
      const star = this.mat("m-star", () => new THREE.MeshStandardMaterial({ color: "#ffe1ef", emissive: new THREE.Color("#f2a2c8"), emissiveIntensity: 0.6 }));
      const s = mesh(unitOct(), star, 0.025, 0.04, 0.025, 0, 0.5, 0);
      g.add(s);
      const ph = R() * 6;
      this.anims.push((t) => {
        s.position.y = 0.48 + Math.sin(t * 0.9 + ph) * 0.04;
        s.rotation.y = t * 0.8;
      });
    } else if (home === 3) {
      const dark = std("k-dark", "#16171b", 0.35, 0.85);
      const led = std("k-led", "#ffffff", 0.3, 0, { emissive: new THREE.Color("#e8eeff"), emissiveIntensity: 0.9 });
      const h = 0.26 + R() * 0.26;
      const x = (R() - 0.5) * 0.12,
        z = (R() - 0.5) * 0.12;
      const ob = mesh(unitCyl(4, 0.7), dark, 0.09, h, 0.09, x, h / 2, z);
      ob.rotation.y = Math.PI / 4;
      g.add(ob);
      for (let i = 0; i < 2; i++) g.add(mesh(unitBox(), led, 0.016, 0.016, 0.016, x + 0.06, h * (0.3 + i * 0.3), z + 0.0));
      const sh = mesh(geo("tet", () => new THREE.TetrahedronGeometry(1)), dark, 0.07, 0.1, 0.07, -x - 0.12, 0.05, -z + 0.1);
      sh.rotation.set(R(), R(), R());
      g.add(sh);
    } else if (home === 4) {
      const water = std("d-water", "#3d6cf5", 0.08, 0.2, { emissive: new THREE.Color("#0b1f66"), emissiveIntensity: 0.5 });
      const rim = std("d-rim", "#e3ebff", 0.6);
      const kelp = std("d-kelp", "#3fb0c4", 0.7);
      const r = 0.16 + R() * 0.06;
      g.add(mesh(unitCyl(24), water, r, 0.02, r, 0, 0.012, 0));
      const tor = mesh(geo("torus", () => new THREE.TorusGeometry(1, 0.08, 6, 28)), rim, r, r, r, 0, 0.02, 0);
      tor.rotation.x = Math.PI / 2;
      g.add(tor);
      const n = 2 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) {
        const h = 0.14 + R() * 0.2;
        const a = R() * Math.PI * 2;
        const piv = new THREE.Group();
        piv.position.set(Math.cos(a) * (r + 0.07), 0, Math.sin(a) * (r + 0.07));
        piv.add(mesh(unitCyl(5, 0.4), kelp, 0.012, h, 0.012, 0, h / 2, 0));
        g.add(piv);
        const ph = R() * 6;
        this.anims.push((t) => {
          piv.rotation.z = Math.sin(t * 0.9 + ph) * 0.18;
          piv.rotation.x = Math.cos(t * 0.7 + ph) * 0.12;
        });
      }
    } else {
      const body = std("q-body", "#7a63e8", 0.55);
      const roof = std("q-roof", "#e8deff", 0.5);
      const fin = std("q-fin", "#efe6ff", 0.4, 0, { emissive: new THREE.Color("#b49cff"), emissiveIntensity: 0.6 });
      const lv = 2 + Math.floor(R() * 2);
      let y = 0;
      const x = (R() - 0.5) * 0.12,
        z = (R() - 0.5) * 0.12;
      for (let i = 0; i < lv; i++) {
        const r = 0.12 - i * 0.025;
        g.add(mesh(unitCyl(6), body, r, 0.08, r, x, y + 0.04, z));
        g.add(mesh(geo("hexroof", () => new THREE.ConeGeometry(1, 1, 6)), roof, r + 0.04, 0.05, r + 0.04, x, y + 0.105, z));
        y += 0.11;
      }
      g.add(mesh(unitSph(), fin, 0.018, 0.018, 0.018, x, y + 0.03, z));
      if (R() < 0.7) g.add(mesh(unitCyl(6), fin, 0.025, 0.05, 0.025, -x + 0.18 * (R() < 0.5 ? 1 : -1), 0.025, -z + 0.18));
    }
    return g;
  }

  // ---------------- landmark heart (center plot) ----------------
  buildHeart(ai: number): THREE.Group {
    const g = new THREE.Group();
    const std = (key: string, color: string, rough = 0.6, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      this.mat(key, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));
    const pedestal = std("h-ped", AIS[ai].trim, 0.6, 0.1);
    g.add(mesh(unitCyl(ai === 5 ? 6 : 24), pedestal, 0.16, 0.05, 0.16, 0, 0.025, 0));
    if (ai === 0) {
      const ray = std("h-cray", "#c96a48", 0.7);
      const core = std("h-ccore", "#f5e8d6", 0.5, 0, { emissive: new THREE.Color("#ffcf9e"), emissiveIntensity: 0.25 });
      const spark = new THREE.Group();
      spark.position.y = 0.32;
      spark.add(mesh(unitSph(), core, 0.05, 0.05, 0.05));
      const N = 14;
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const rr = Math.sqrt(1 - y * y);
        const th = i * 2.39996;
        const dir = new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr);
        const len = 0.14 + ((i * 37) % 7) * 0.012;
        const m = mesh(unitBox(), ray, 0.022, len, 0.022);
        m.position.copy(dir).multiplyScalar(len / 2 + 0.03);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        spark.add(m);
      }
      g.add(spark);
      this.anims.push((t) => {
        spark.rotation.y = t * 0.12;
        spark.rotation.x = Math.sin(t * 0.2) * 0.15;
      });
    } else if (ai === 1) {
      const por = this.mat("g-por", () => new THREE.MeshPhysicalMaterial({ color: "#f3f4f0", roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2 }));
      const knot = new THREE.Group();
      knot.position.y = 0.3;
      const tg = geo("hknot", () => new THREE.TorusGeometry(0.11, 0.018, 10, 36));
      for (let i = 0; i < 6; i++) {
        const piv = new THREE.Group();
        piv.rotation.z = (i * Math.PI) / 3;
        const tm = new THREE.Mesh(tg, por);
        tm.position.y = 0.075;
        tm.rotation.x = 0.5;
        piv.add(tm);
        knot.add(piv);
      }
      const teal = std("g-teal", "#10a37f", 0.4, 0, { emissive: new THREE.Color("#10a37f"), emissiveIntensity: 0.55 });
      knot.add(mesh(unitSph(), teal, 0.022, 0.022, 0.022));
      g.add(knot);
      this.anims.push((t) => {
        knot.rotation.y = t * 0.2;
      });
    } else if (ai === 2) {
      const s = new THREE.Shape();
      const r = 0.2;
      s.moveTo(0, r);
      s.quadraticCurveTo(0.02, 0.02, r, 0);
      s.quadraticCurveTo(0.02, -0.02, 0, -r);
      s.quadraticCurveTo(-0.02, -0.02, -r, 0);
      s.quadraticCurveTo(-0.02, 0.02, 0, r);
      const sg = geo("hstar", () => {
        const e = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 16 });
        e.center();
        return e;
      });
      const sm = this.mat("h-star", () => new THREE.MeshPhysicalMaterial({ color: "#b9c4ff", roughness: 0.12, metalness: 0.3, iridescence: 1, iridescenceIOR: 1.5, emissive: new THREE.Color("#4a3a9a"), emissiveIntensity: 0.25 }));
      const star = new THREE.Mesh(sg, sm);
      star.position.y = 0.34;
      g.add(star);
      const tw = std("h-tw", "#ffd6ea", 0.4, 0, { emissive: new THREE.Color("#f4a6c8"), emissiveIntensity: 0.5 });
      const tw2 = std("h-tw2", "#cfe0ff", 0.4, 0, { emissive: new THREE.Color("#8ab4ff"), emissiveIntensity: 0.5 });
      const a = mesh(unitSph(), tw, 0.025, 0.025, 0.025);
      const b = mesh(unitSph(), tw2, 0.025, 0.025, 0.025);
      g.add(a, b);
      this.anims.push((t) => {
        star.rotation.y = t * 0.35;
        star.position.y = 0.34 + Math.sin(t * 0.8) * 0.02;
        a.position.set(Math.cos(t * 0.9) * 0.26, 0.34 + Math.sin(t * 1.3) * 0.08, Math.sin(t * 0.9) * 0.26);
        b.position.set(-Math.cos(t * 0.9) * 0.26, 0.34 - Math.sin(t * 1.3) * 0.08, -Math.sin(t * 0.9) * 0.26);
      });
    } else if (ai === 3) {
      const dark = std("k-dark", "#16171b", 0.35, 0.85);
      const white = std("k-white", "#f2f4f8", 0.3, 0.2, { emissive: new THREE.Color("#dfe6ff"), emissiveIntensity: 0.35 });
      const emb = new THREE.Group();
      emb.position.y = 0.32;
      emb.add(new THREE.Mesh(geo("hring", () => new THREE.TorusGeometry(0.17, 0.03, 12, 48)), dark));
      emb.add(new THREE.Mesh(geo("hring2", () => new THREE.TorusGeometry(0.17, 0.006, 6, 48)), white));
      const slash = mesh(unitBox(), white, 0.03, 0.52, 0.045);
      slash.rotation.z = -0.75;
      emb.add(slash);
      g.add(emb);
      this.anims.push((t) => {
        emb.rotation.y = t * 0.25;
      });
    } else if (ai === 4) {
      const water = std("d-water", "#3d6cf5", 0.08, 0.2, { emissive: new THREE.Color("#0b1f66"), emissiveIntensity: 0.5 });
      g.add(mesh(unitCyl(28), water, 0.24, 0.02, 0.24, 0, 0.06, 0));
      const whale = this.makeWhale(1.0, "h-wbody", "#4d6bfe");
      g.add(whale);
      this.anims.push((t) => {
        const pk = this.peak;
        const sc = Math.max(1, this.heart.scale.x);
        const orbit = new THREE.Vector3(Math.cos(t * 0.25) * 1.0, 0.95, Math.sin(t * 0.25) * 1.0).multiplyScalar(1 / sc);
        const home = new THREE.Vector3(0, 0.32 + Math.sin(t * 0.8) * 0.03, 0);
        whale.position.copy(home).lerp(orbit, pk);
        // head is local -X: face along the orbit velocity
        whale.rotation.y = pk > 0.01 ? Math.PI / 2 - t * 0.25 : t * 0.15;
        whale.rotation.z = Math.sin(t * 0.8) * 0.06;
        const tail = whale.userData.tail as THREE.Object3D;
        tail.rotation.z = Math.sin(t * 2.2) * 0.35;
      });
    } else {
      const body = std("q-body", "#7a63e8", 0.55);
      const roof = std("q-roof", "#e8deff", 0.5);
      let y = 0.05;
      for (let i = 0; i < 4; i++) {
        const r = 0.14 - i * 0.025;
        g.add(mesh(unitCyl(6), body, r, 0.09, r, 0, y + 0.045, 0));
        g.add(mesh(geo("hexroof", () => new THREE.ConeGeometry(1, 1, 6)), roof, r + 0.045, 0.05, r + 0.045, 0, y + 0.115, 0));
        y += 0.12;
      }
      const fin = std("q-fin", "#efe6ff", 0.4, 0, { emissive: new THREE.Color("#b49cff"), emissiveIntensity: 0.6 });
      const ring = new THREE.Mesh(geo("hexring", () => new THREE.TorusGeometry(0.16, 0.01, 6, 6)), fin);
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
      this.anims.push((t) => {
        ring.position.y = y + 0.12 + Math.sin(t * 0.7) * 0.03;
        ring.rotation.z = t * 0.3;
      });
    }
    return g;
  }

  makeWhale(s: number, key: string, color: string) {
    const w = new THREE.Group();
    const body = this.mat(key, () => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1 }));
    const belly = this.mat("whale-belly", () => new THREE.MeshStandardMaterial({ color: "#e9f0ff", roughness: 0.5 }));
    w.add(mesh(unitSph(), body, 0.2 * s, 0.1 * s, 0.11 * s));
    w.add(mesh(unitSph(), belly, 0.17 * s, 0.06 * s, 0.09 * s, -0.02 * s, -0.045 * s, 0));
    const tail = new THREE.Group();
    tail.position.set(0.18 * s, 0.01 * s, 0);
    tail.add(mesh(unitSph(), body, 0.09 * s, 0.035 * s, 0.04 * s, 0.07 * s, 0.02 * s, 0));
    const f1 = mesh(unitBox(), body, 0.06 * s, 0.012 * s, 0.07 * s, 0.15 * s, 0.05 * s, 0.035 * s);
    f1.rotation.y = 0.5;
    const f2 = mesh(unitBox(), body, 0.06 * s, 0.012 * s, 0.07 * s, 0.15 * s, 0.05 * s, -0.035 * s);
    f2.rotation.y = -0.5;
    tail.add(f1, f2);
    w.add(tail);
    w.userData.tail = tail;
    return w;
  }

  // ---------------- easter eggs on corners ----------------
  private buildEggs(ai: number) {
    const std = (key: string, color: string, rough = 0.6, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      this.mat(key, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));
    const C = 1.49;
    if (ai === 1) {
      // strawberry: three berries, one flickers ("how many r's?")
      const leaf = std("e-leaf", "#3f8f4a", 0.8, 0, { flatShading: true });
      const red = std("e-berry", "#d9343f", 0.45);
      const plant = new THREE.Group();
      plant.position.set(C, 0, C);
      for (let i = 0; i < 4; i++) {
        const l = mesh(geo("cone4", () => new THREE.ConeGeometry(1, 1, 4)), leaf, 0.03, 0.08, 0.012, 0, 0.04, 0);
        l.rotation.set(0.5, (i * Math.PI) / 2, 0);
        plant.add(l);
      }
      const berries: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const b = mesh(geo("berry", () => new THREE.ConeGeometry(1, 1.4, 10)), red, 0.022, 0.03, 0.022, Math.cos(a) * 0.05, 0.03, Math.sin(a) * 0.05);
        b.rotation.x = Math.PI;
        plant.add(b);
        berries.push(b);
      }
      this.group.add(plant);
      this.anims.push((t) => {
        const k = 0.5 + 0.5 * Math.sin(t * 0.7);
        berries[2].scale.setScalar(0.03 * (k > 0.35 ? 1 : k / 0.35) + 0.0001);
      });
      // billboard with a softly cycling "ad"
      const post = std("e-post", "#8a8f8c", 0.5, 0.4);
      const scrM = new THREE.MeshBasicMaterial({ color: "#88ddc4", transparent: true });
      this.mats.push(scrM);
      const bb = new THREE.Group();
      bb.position.set(-C, 0, C);
      bb.rotation.y = Math.PI / 4;
      bb.add(mesh(unitCyl(6), post, 0.006, 0.2, 0.006, 0, 0.1, 0));
      bb.add(mesh(unitBox(), post, 0.17, 0.11, 0.012, 0, 0.24, 0));
      bb.add(mesh(unitBox(), scrM, 0.15, 0.09, 0.004, 0, 0.24, 0.008));
      this.group.add(bb);
      this.anims.push((t) => {
        scrM.color.setHSL((t * 0.03) % 1, 0.35, 0.55);
      });
    } else if (ai === 0) {
      // Golden Gate Claude
      const org = std("e-gg", "#c2402f", 0.5, 0.2);
      const br = new THREE.Group();
      br.position.set(C - 0.01, 0, -C + 0.01);
      br.rotation.y = -Math.PI / 4 + Math.PI / 2;
      br.add(mesh(unitBox(), org, 0.26, 0.006, 0.03, 0, 0.05, 0));
      for (const sx of [-0.07, 0.07]) {
        br.add(mesh(unitBox(), org, 0.008, 0.13, 0.008, sx, 0.065, 0.012));
        br.add(mesh(unitBox(), org, 0.008, 0.13, 0.008, sx, 0.065, -0.012));
        br.add(mesh(unitBox(), org, 0.008, 0.006, 0.03, sx, 0.12, 0));
      }
      for (const sz of [-0.012, 0.012]) {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 16; i++) {
          const x = -0.13 + (i / 16) * 0.26;
          const ax = Math.abs(x);
          const y = ax < 0.07 ? 0.075 + 0.045 * Math.pow(ax / 0.07, 2) : 0.12 - ((ax - 0.07) / 0.06) * 0.065;
          pts.push(new THREE.Vector3(x, y, sz));
        }
        br.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0018, 4), org));
      }
      this.group.add(br);
      // Project Vend: vending machine + tungsten cube
      const vm = std("e-vm", "#e9e2d6", 0.5, 0.1);
      const vf = std("e-vf", "#2b1c16", 0.4, 0, { emissive: new THREE.Color("#ffb87a"), emissiveIntensity: 0.35 });
      const tung = std("e-w", "#55585e", 0.3, 1.0);
      const v = new THREE.Group();
      v.position.set(C, 0, C);
      v.rotation.y = Math.PI / 4;
      v.add(mesh(unitBox(), vm, 0.07, 0.13, 0.05, 0, 0.065, 0));
      v.add(mesh(unitBox(), vf, 0.05, 0.08, 0.004, -0.004, 0.08, 0.026));
      v.add(mesh(unitBox(), tung, 0.032, 0.032, 0.032, 0.065, 0.016, 0.02));
      this.group.add(v);
      // no-ads: empty frame where GPT has a billboard
      const fr = std("e-frame", "#7a4a35", 0.6);
      const f = new THREE.Group();
      f.position.set(-C, 0, C);
      f.rotation.y = Math.PI / 4;
      f.add(mesh(unitCyl(6), fr, 0.006, 0.2, 0.006, 0, 0.1, 0));
      f.add(mesh(unitBox(), fr, 0.17, 0.01, 0.012, 0, 0.295, 0));
      f.add(mesh(unitBox(), fr, 0.17, 0.01, 0.012, 0, 0.185, 0));
      f.add(mesh(unitBox(), fr, 0.01, 0.11, 0.012, -0.08, 0.24, 0));
      f.add(mesh(unitBox(), fr, 0.01, 0.11, 0.012, 0.08, 0.24, 0));
      this.group.add(f);
      // Claude Plays Pokemon: a red/white ball hanging under the island
      const pr = std("e-pr", "#d8312d", 0.4);
      const pw = std("e-pw", "#f4f1ea", 0.4);
      const pk = std("e-pk", "#222222", 0.5);
      const ball = new THREE.Group();
      ball.add(new THREE.Mesh(geo("hemiT", () => new THREE.SphereGeometry(0.05, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), pr));
      ball.add(new THREE.Mesh(geo("hemiB", () => new THREE.SphereGeometry(0.05, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), pw));
      ball.add(mesh(geo("band", () => new THREE.TorusGeometry(0.05, 0.005, 6, 24)), pk, 1, 1, 1, 0, 0, 0));
      (ball.children[2] as THREE.Mesh).rotation.x = Math.PI / 2;
      ball.add(mesh(unitCyl(10), pw, 0.014, 0.01, 0.014, 0, 0, 0.05));
      (ball.children[3] as THREE.Mesh).rotation.x = Math.PI / 2;
      const thread = mesh(unitCyl(4), pk, 0.0015, 0.45, 0.0015, 0, 0.25, 0);
      const hang = new THREE.Group();
      hang.position.set(-1.2, -0.2, -1.2);
      ball.position.y = -0.47;
      thread.position.y = -0.225;
      hang.add(ball, thread);
      this.group.add(hang);
      this.anims.push((t) => {
        hang.rotation.z = Math.sin(t * 0.6) * 0.08;
        ball.rotation.y = t * 0.3;
      });
    } else if (ai === 2) {
      const yel = std("e-ban", "#f2cf4a", 0.5);
      const ban = mesh(geo("banana", () => new THREE.TorusGeometry(0.06, 0.016, 8, 16, 2.1)), yel, 1, 1, 1, C, 0.02, C);
      ban.rotation.set(Math.PI / 2, 0, 0.7);
      this.group.add(ban);
      const crust = std("e-crust", "#d9a35a", 0.7);
      const ched = std("e-ched", "#f3c45b", 0.6);
      const pep = std("e-pep", "#b8322a", 0.5);
      const pz = new THREE.Group();
      pz.position.set(-C, 0, C);
      pz.add(mesh(geo("wedge", () => new THREE.CylinderGeometry(0.09, 0.09, 0.01, 1, 1, false, 0, 0.7)), ched, 1, 1, 1, 0, 0.012, 0));
      pz.add(mesh(geo("wedgeC", () => new THREE.CylinderGeometry(0.095, 0.095, 0.014, 6, 1, true, 0, 0.7)), crust, 1, 1, 1, 0, 0.012, 0));
      pz.add(mesh(unitCyl(10), pep, 0.012, 0.004, 0.012, 0.03, 0.019, 0.05));
      pz.add(mesh(unitCyl(10), pep, 0.01, 0.004, 0.01, 0.015, 0.019, 0.025));
      const glue = std("e-glue", "#f7f7f2", 0.4);
      const cap = std("e-cap", "#e57a2c", 0.4);
      pz.add(mesh(unitCyl(10), glue, 0.016, 0.05, 0.016, -0.05, 0.025, 0.03));
      pz.add(mesh(geo("cone8", () => new THREE.ConeGeometry(1, 1, 8)), cap, 0.012, 0.02, 0.012, -0.05, 0.06, 0.03));
      this.group.add(pz);
      // telescope + little planet (JWST mix-up)
      const tel = std("e-tel", "#dfe3ef", 0.4, 0.4);
      const tg = new THREE.Group();
      tg.position.set(C, 0, -C);
      for (let i = 0; i < 3; i++) {
        const leg = mesh(unitCyl(4), tel, 0.003, 0.09, 0.003, 0, 0.04, 0);
        leg.rotation.set(0.3, (i * Math.PI * 2) / 3, 0);
        leg.position.set(Math.sin((i * Math.PI * 2) / 3) * 0.015, 0.04, Math.cos((i * Math.PI * 2) / 3) * 0.015);
        tg.add(leg);
      }
      const tube = mesh(unitCyl(10, 0.8), tel, 0.016, 0.11, 0.016, 0, 0.1, 0);
      tube.rotation.set(0.9, 0, 0.5);
      tg.add(tube);
      this.group.add(tg);
      const pl = std("e-planet", "#e9a07a", 0.7);
      const ringM = std("e-pring", "#f4d6b8", 0.6);
      const planet = new THREE.Group();
      planet.add(mesh(unitSph(), pl, 0.06, 0.06, 0.06));
      const rg = mesh(geo("pring", () => new THREE.TorusGeometry(0.1, 0.008, 4, 32)), ringM, 1, 1, 1);
      rg.rotation.x = 1.2;
      planet.add(rg);
      this.group.add(planet);
      this.anims.push((t) => {
        planet.position.set(Math.cos(t * 0.05) * 2.0, 1.7, Math.sin(t * 0.05) * 2.0);
        planet.rotation.y = t * 0.2;
      });
    } else if (ai === 3) {
      const peb = std("e-peb", "#c9ced8", 0.7, 0.2, { flatShading: true });
      const im = new THREE.InstancedMesh(unitIco(), peb, 42);
      const d = new THREE.Object3D();
      for (let i = 0; i < 42; i++) {
        const a = i * 0.55;
        const r = 0.012 + i * 0.0021;
        d.position.set(C + Math.cos(a) * r, 0.006, C + Math.sin(a) * r);
        d.scale.setScalar(0.007);
        d.rotation.set(i, i * 2, 0);
        d.updateMatrix();
        im.setMatrixAt(i, d.matrix);
      }
      this.group.add(im);
      // red roadster with a tiny starman
      const red = std("e-car", "#c8242b", 0.3, 0.6);
      const blk = std("e-carb", "#111111", 0.5);
      const wht = std("e-star", "#f4f4f4", 0.5);
      const car = new THREE.Group();
      car.add(mesh(unitBox(), red, 0.13, 0.025, 0.055, 0, 0, 0));
      car.add(mesh(unitBox(), red, 0.05, 0.02, 0.05, 0.035, 0.02, 0));
      car.add(mesh(unitSph(), wht, 0.013, 0.013, 0.013, -0.01, 0.035, 0));
      for (const [x, z] of [[0.045, 0.03], [-0.045, 0.03], [0.045, -0.03], [-0.045, -0.03]]) {
        const w = mesh(unitCyl(10), blk, 0.012, 0.01, 0.012, x, -0.012, z);
        w.rotation.x = Math.PI / 2;
        car.add(w);
      }
      this.group.add(car);
      this.anims.push((t) => {
        const a = t * 0.08;
        car.position.set(Math.cos(a) * 2.05, 1.5 + Math.sin(t * 0.3) * 0.1, Math.sin(a) * 2.05);
        car.rotation.set(t * 0.05, -a, t * 0.03);
      });
    } else if (ai === 4) {
      // copper still
      const cu = std("e-cu", "#c27a4a", 0.35, 0.9);
      const st = new THREE.Group();
      st.position.set(C, 0, C);
      st.add(mesh(unitSph(), cu, 0.05, 0.045, 0.05, 0, 0.045, 0));
      st.add(mesh(geo("cone8", () => new THREE.ConeGeometry(1, 1, 8)), cu, 0.025, 0.07, 0.025, 0, 0.12, 0));
      const coil = new THREE.Mesh(geo("coil", () => new THREE.TorusGeometry(0.025, 0.005, 6, 18)), cu);
      coil.position.set(-0.05, 0.05, -0.05);
      coil.rotation.x = Math.PI / 2;
      st.add(coil);
      const pipe = mesh(unitCyl(6), cu, 0.004, 0.1, 0.004, -0.03, 0.12, -0.03);
      pipe.rotation.set(0.9, 0, -0.6);
      st.add(pipe);
      this.group.add(st);
      // sputnik
      const sil = std("e-sil", "#d9dde6", 0.25, 1.0);
      const sp = new THREE.Group();
      sp.add(mesh(unitSph(), sil, 0.04, 0.04, 0.04));
      for (let i = 0; i < 4; i++) {
        const ant = mesh(unitCyl(4), sil, 0.002, 0.16, 0.002, 0, 0, 0);
        const a = (i / 4) * Math.PI * 2;
        ant.position.set(-0.07, Math.cos(a) * 0.02, Math.sin(a) * 0.02);
        ant.rotation.set(a, 0, Math.PI / 2 - 0.25);
        sp.add(ant);
      }
      this.group.add(sp);
      this.anims.push((t) => {
        const a = t * 0.11;
        sp.position.set(Math.cos(a) * 2.1, 1.3 + Math.sin(a) * 0.5, Math.sin(a) * 2.1);
        sp.rotation.y = -a;
      });
    } else if (ai === 5) {
      const lil = std("e-q", "#e9dcff", 0.4, 0, { emissive: new THREE.Color("#a58cff"), emissiveIntensity: 0.4 });
      const qm = new THREE.Group();
      qm.position.set(-1.2, 1.25, -1.2);
      const arc = new THREE.Mesh(geo("qarc", () => new THREE.TorusGeometry(0.06, 0.014, 8, 20, Math.PI * 1.4)), lil);
      arc.rotation.z = -Math.PI * 0.2;
      arc.position.y = 0.05;
      qm.add(arc);
      qm.add(mesh(unitCyl(8), lil, 0.014, 0.05, 0.014, 0.0, -0.03, 0));
      qm.add(mesh(unitSph(), lil, 0.017, 0.017, 0.017, 0, -0.1, 0));
      this.group.add(qm);
      this.anims.push((t) => {
        qm.rotation.y = t * 0.4;
        qm.position.y = 1.25 + Math.sin(t * 0.6) * 0.05;
      });
    }
  }

  // ---------------- composition ----------------
  setComposition(homes: number[], abilities: number[], links: { a: number; b: number; type: number; partnerColor: THREE.Color }[], complete: boolean) {
    this.homes = homes.slice();
    this.complete = complete;
    this.links = links.length;
    for (let i = 0; i < 9; i++) {
      const p = this.plots[i];
      p.target.set(AIS[homes[i]].ground);
      if (i === 4) continue;
      if (p.ability !== abilities[i]) {
        p.ability = abilities[i];
        p.home = homes[i];
        if (p.piece) p.dying.push({ g: p.piece, k: p.piece.scale.x });
        p.piece = this.buildPiece(homes[i], abilities[i]);
        p.piece.position.copy(p.tile.position).setY(0.06);
        p.piece.scale.setScalar(0.001);
        p.grow = 0;
        this.attachShadow(p.piece, 0.4);
        this.group.add(p.piece);
      }
    }
    // weather mix follows the plots (+ whatever visitors brought along)
    this.applyWeather();
    // sky + world tone
    const w = [0, 0, 0, 0, 0, 0];
    homes.forEach((h, i) => (w[h] += i === 4 ? 2 : 1));
    const top = new THREE.Color(0, 0, 0),
      hor = new THREE.Color(0, 0, 0),
      bot = new THREE.Color(0, 0, 0),
      tone = new THREE.Color(0, 0, 0);
    const tmp = new THREE.Color();
    for (let k = 0; k < 6; k++) {
      if (!w[k]) continue;
      const f = w[k] / 10;
      top.add(tmp.set(AIS[k].skyTop).multiplyScalar(f));
      hor.add(tmp.set(AIS[k].skyHor).multiplyScalar(f));
      bot.add(tmp.set(AIS[k].skyBot).multiplyScalar(f));
      tone.add(tmp.copy(TONES[k]).multiplyScalar(f));
    }
    this.skyT.top.copy(top);
    this.skyT.hor.copy(hor);
    this.skyT.bot.copy(bot);
    this.colorTarget.copy(tone);
    // inlays
    for (const inl of this.inlays) {
      const l = links.find((x) => (x.a === inl.a && x.b === inl.b) || (x.a === inl.b && x.b === inl.a));
      inl.target = l ? 1 : 0;
      if (l) {
        const c = new THREE.Color(AIS[homes[inl.a]].accent).lerp(l.partnerColor, 0.5);
        if (l.type === 1) c.set(AIS[homes[inl.a]].trim).lerp(new THREE.Color(AIS[homes[inl.a]].accent), 0.5);
        inl.mat.color.copy(c);
      }
    }
  }

  visitors: number[] = [];
  /** visitors carry a little of their home weather: each one converts 6 weather particles (max 48) */
  setVisitors(v: number[]) {
    const key = v.join(",");
    if (key === this.visitors.join(",")) return;
    this.visitors = v.slice();
    this.applyWeather();
  }
  private applyWeather() {
    const arr = this.wxType.array as Float32Array;
    const homes = this.homes.length ? this.homes : new Array(9).fill(this.ai);
    const vis = this.visitors.slice(0, 8);
    const start = arr.length - vis.length * 6;
    for (let j = 0; j < arr.length; j++) arr[j] = j >= start ? vis[Math.floor((j - start) / 6)] : homes[j % 9];
    this.wxType.needsUpdate = true;
  }

  update(dt: number, t: number, camDir: THREE.Vector3) {
    const k = Math.min(1, dt * 1.6);
    // fade when camera looks straight down this face's normal (keeps the cells readable)
    const d = camDir.dot(this.n);
    const occ = THREE.MathUtils.smoothstep(d, 0.9, 0.985);
    const fadeT = 1 - 0.62 * occ;
    this.fade += (fadeT - this.fade) * Math.min(1, dt * 4);
    for (const m of this.mats) {
      if (m.userData.flat) {
        m.opacity = (m === this.shadowMat ? 0.52 : 1) * this.fade;
        continue;
      }
      m.opacity = this.fade;
      m.depthWrite = this.fade > 0.97;
    }
    this.heartShadow.scale.setScalar(0.62 * (1 + 0.5 * this.peak));
    this.skyU.uFade.value = this.fade;
    this.wxU.uFade.value = this.fade;
    this.skyU.uTime.value = t;
    this.wxU.uTime.value = t;
    // peak
    const pt = this.complete ? 1 : 0;
    this.peak += (pt - this.peak) * Math.min(1, dt * (pt > this.peak ? 0.45 : 1.2));
    this.skyU.uPeak.value = this.peak;
    // sky colours
    (this.skyU.uTop.value as THREE.Color).lerp(this.skyT.top, k * 0.6);
    (this.skyU.uHor.value as THREE.Color).lerp(this.skyT.hor, k * 0.6);
    (this.skyU.uBot.value as THREE.Color).lerp(this.skyT.bot, k * 0.6);
    this.color.lerp(this.colorTarget, k * 0.5);
    // plots
    for (const p of this.plots) {
      p.tileMat.color.lerp(p.target, k);
      if (p.piece && p.grow < 1) {
        p.grow = Math.min(1, p.grow + dt * 1.1);
        const e = p.grow < 1 ? 1 - Math.pow(1 - p.grow, 3) * Math.cos(p.grow * 4.5) : 1;
        p.piece.scale.setScalar(Math.max(0.001, e));
      }
      for (let i = p.dying.length - 1; i >= 0; i--) {
        const dd = p.dying[i];
        dd.k -= dt * 2.2;
        if (dd.k <= 0) {
          this.group.remove(dd.g);
          p.dying.splice(i, 1);
        } else dd.g.scale.setScalar(dd.k);
      }
    }
    // inlays
    for (const inl of this.inlays) {
      inl.on += (inl.target - inl.on) * Math.min(1, dt * 2.5);
      inl.m.visible = inl.on > 0.01;
      inl.mat.opacity = inl.on * 0.75 * this.fade * (0.75 + 0.25 * Math.sin(t * 1.4 + inl.a));
    }
    // heart rises at peak
    const pk = this.peak;
    const s = 1 + 0.55 * pk;
    this.heart.scale.setScalar(s);
    this.heart.position.y = 0.06 + (this.ai === 4 ? 0 : 0.1 * pk);
    for (const a of this.anims) a(t, dt);
  }

  /** local walk-plane point -> world */
  toWorld(v: THREE.Vector3, out: THREE.Vector3) {
    return out.copy(v).applyQuaternion(this.group.quaternion).add(this.group.position);
  }
}
