// Fully procedural Formula-1 style car: lofted carbon/paint body, aero, halo, suspension,
// brake discs, centre-lock wheels, release gantry & jacks. No external assets.
import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { CORNERS, Corner, brakeTemp, carLift, carPitch, carX, lightsGreen, tau, S_STOP, GANTRY_X } from './timeline';
import { clamp, smooth, seg } from './math';

const V3 = THREE.Vector3;

// ---------------------------------------------------------------- canvas textures
function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}
function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function carbonTexture() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#16171a';
  g.fillRect(0, 0, 128, 128);
  const n = 16;
  const s = 128 / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = (x + y) % 2 === 0;
      const gr = g.createLinearGradient(x * s, y * s, (x + 1) * s, (y + 1) * s);
      gr.addColorStop(0, a ? '#2a2c31' : '#0d0e10');
      gr.addColorStop(1, a ? '#0f1012' : '#2b2d33');
      g.fillStyle = gr;
      g.fillRect(x * s, y * s, s, s);
      g.strokeStyle = 'rgba(0,0,0,.55)';
      g.lineWidth = 0.6;
      g.strokeRect(x * s, y * s, s, s);
    }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}
function numberDecal(num: string) {
  const [c, g] = canvas(512, 256);
  g.clearRect(0, 0, 512, 256);
  g.font = 'italic 900 220px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 22;
  g.strokeStyle = '#ff5a14';
  g.strokeText(num, 256, 136);
  g.fillStyle = '#f5f7fa';
  g.fillText(num, 256, 136);
  return tex(c);
}
function sponsorDecal(text: string, color = '#f1f3f6', bg = 'rgba(0,0,0,0)') {
  const [c, g] = canvas(1024, 160);
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 160);
  g.fillStyle = color;
  g.font = 'italic 800 118px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 512, 86);
  return tex(c);
}
function helmetTexture() {
  const [c, g] = canvas(512, 256);
  g.fillStyle = '#f2f4f7';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#ff5a14';
  g.fillRect(0, 98, 512, 38);
  g.fillStyle = '#0a1530';
  g.fillRect(0, 140, 512, 26);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = i % 2 ? '#0a1530' : '#ff5a14';
    g.beginPath();
    g.moveTo(i * 64, 0);
    g.lineTo(i * 64 + 40, 0);
    g.lineTo(i * 64 + 10, 90);
    g.lineTo(i * 64 - 18, 90);
    g.fill();
  }
  return tex(c);
}
function rimFaceTexture() {
  const [c, g] = canvas(512, 512);
  const R = 256;
  const bg = g.createRadialGradient(R, R, 20, R, R, R);
  bg.addColorStop(0, '#3a3d44');
  bg.addColorStop(0.55, '#23252a');
  bg.addColorStop(1, '#111215');
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 512);
  // cooling slots
  g.save();
  g.translate(R, R);
  for (let i = 0; i < 12; i++) {
    g.rotate((Math.PI * 2) / 12);
    g.fillStyle = '#050506';
    g.beginPath();
    g.moveTo(-14, -110);
    g.lineTo(14, -110);
    g.lineTo(26, -222);
    g.lineTo(-26, -222);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(160,170,190,.35)';
    g.lineWidth = 2;
    g.stroke();
  }
  g.restore();
  g.strokeStyle = 'rgba(190,200,220,.5)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(R, R, 240, 0, 7);
  g.stroke();
  g.strokeStyle = '#ff5a14';
  g.lineWidth = 9;
  g.beginPath();
  g.arc(R, R, 96, 0, 7);
  g.stroke();
  g.fillStyle = '#1a1b1f';
  g.beginPath();
  g.arc(R, R, 88, 0, 7);
  g.fill();
  return tex(c);
}
function sidewallTexture(label: string, color: string, worn: boolean) {
  const [c, g] = canvas(512, 512);
  const R = 256;
  g.fillStyle = worn ? '#1a1a1c' : '#0d0d0f';
  g.fillRect(0, 0, 512, 512);
  // compound ring
  g.strokeStyle = color;
  g.lineWidth = 26;
  g.beginPath();
  g.arc(R, R, 200, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.18)';
  g.lineWidth = 2;
  for (let r = 150; r < 230; r += 16) {
    g.beginPath();
    g.arc(R, R, r, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = '#f4f6f8';
  g.font = '900 54px Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.save();
  g.translate(R, R);
  g.rotate(-Math.PI / 2);
  g.fillText(label, 0, -150);
  g.restore();
  if (worn) {
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(${150 + Math.random() * 60},${150 + Math.random() * 60},${150 + Math.random() * 60},${Math.random() * 0.08})`;
      g.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 6, 1 + Math.random() * 3);
    }
  }
  return tex(c);
}
function discGlowTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#000';
  g.fillRect(0, 0, 256, 256);
  const R = 128;
  const gr = g.createRadialGradient(R, R, 40, R, R, R);
  gr.addColorStop(0, 'rgba(255,90,10,0.0)');
  gr.addColorStop(0.45, 'rgba(255,110,20,1)');
  gr.addColorStop(0.8, 'rgba(255,170,60,1)');
  gr.addColorStop(1, 'rgba(255,120,20,0.4)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(R, R, R, 0, 7);
  g.arc(R, R, 46, 0, 7, true);
  g.fill();
  g.fillStyle = '#000';
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    for (let r = 66; r < 120; r += 12) {
      g.beginPath();
      g.arc(R + Math.cos(a + r * 0.01) * r, R + Math.sin(a + r * 0.01) * r, 2.6, 0, 7);
      g.fill();
    }
  }
  return tex(c);
}

// ---------------------------------------------------------------- geometry helpers
export interface Station {
  x: number;
  cz?: number;
  hw: number;
  top: number;
  bot: number;
  p?: number;
}
const sgnp = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
function loft(
  st: Station[],
  seg = 28,
  color?: (x: number, y: number, z: number) => THREE.Color,
  capFront = true,
  capBack = true
) {
  const pos: number[] = [];
  const col: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const ringCenters: THREE.Vector3[] = [];
  const x0 = st[st.length - 1].x;
  for (let i = 0; i < st.length; i++) {
    const s = st[i];
    const p = s.p ?? 2.4;
    const yc = (s.top + s.bot) / 2;
    const ht = (s.top - s.bot) / 2;
    ringCenters.push(new V3(s.x, yc, s.cz ?? 0));
    for (let k = 0; k < seg; k++) {
      const th = (k / seg) * Math.PI * 2;
      const c = Math.cos(th);
      const sn = Math.sin(th);
      const e = 2 / p;
      const x = s.x;
      const y = yc + ht * sgnp(sn, e);
      const z = (s.cz ?? 0) + s.hw * sgnp(c, e);
      pos.push(x, y, z);
      uv.push((x - x0) * 1.2, (k / seg) * 3);
      if (color) {
        const cc = color(x, y, z - (s.cz ?? 0) * 0);
        col.push(cc.r, cc.g, cc.b);
      }
    }
  }
  for (let i = 0; i < st.length - 1; i++)
    for (let k = 0; k < seg; k++) {
      const a = i * seg + k;
      const b = i * seg + ((k + 1) % seg);
      const c2 = (i + 1) * seg + k;
      const d = (i + 1) * seg + ((k + 1) % seg);
      idx.push(a, c2, b, b, c2, d);
    }
  const addCap = (i: number, flip: boolean) => {
    const base = pos.length / 3;
    const cc = ringCenters[i];
    pos.push(cc.x, cc.y, cc.z);
    uv.push(0, 0);
    if (color) {
      const q = color(cc.x, cc.y, cc.z);
      col.push(q.r, q.g, q.b);
    }
    for (let k = 0; k < seg; k++) {
      const a = i * seg + k;
      const b = i * seg + ((k + 1) % seg);
      if (flip) idx.push(base, b, a);
      else idx.push(base, a, b);
    }
  };
  if (capFront) addCap(0, false);
  if (capBack) addCap(st.length - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (color) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // make sure winding points outward (check first ring against ring centre)
  const n = g.getAttribute('normal');
  const mid = Math.floor(st.length / 2);
  const vi = mid * seg; // k=0 vertex of ring: points to +z side
  const outward = new V3(pos[vi * 3] - ringCenters[mid].x, pos[vi * 3 + 1] - ringCenters[mid].y, pos[vi * 3 + 2] - ringCenters[mid].z);
  const nn = new V3(n.getX(vi), n.getY(vi), n.getZ(vi));
  if (nn.dot(outward) < 0) {
    const ix = g.getIndex()!;
    for (let i = 0; i < ix.count; i += 3) {
      const t = ix.getX(i + 1);
      ix.setX(i + 1, ix.getX(i + 2));
      ix.setX(i + 2, t);
    }
    g.computeVertexNormals();
  }
  return g;
}

// downforce airfoil, leading edge at x=0, trailing edge toward -x, extruded along z (centered)
function airfoil(chord: number, thick: number, camber: number, span: number) {
  const N = 14;
  const up: THREE.Vector2[] = [];
  const lo: THREE.Vector2[] = [];
  for (let i = 0; i <= N; i++) {
    const xn = Math.pow(i / N, 1.6);
    const yt = 5 * thick * (0.2969 * Math.sqrt(xn) - 0.126 * xn - 0.3516 * xn * xn + 0.2843 * xn ** 3 - 0.1015 * xn ** 4);
    const yc = camber * 4 * xn * (1 - xn);
    up.push(new THREE.Vector2(-xn * chord, yc + yt));
    lo.push(new THREE.Vector2(-xn * chord, yc - yt));
  }
  const sh = new THREE.Shape();
  sh.moveTo(up[0].x, up[0].y);
  for (let i = 1; i <= N; i++) sh.lineTo(up[i].x, up[i].y);
  for (let i = N; i >= 0; i--) sh.lineTo(lo[i].x, lo[i].y);
  const g = new THREE.ExtrudeGeometry(sh, { depth: span, bevelEnabled: false, steps: 1 });
  g.translate(0, 0, -span / 2);
  return g;
}
function plateGeo(points: [number, number][], depth: number) {
  const sh = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
  g.translate(0, 0, -depth / 2);
  return g;
}

// strut between two points (cylinder along Y scaled)
export class Strut {
  mesh: THREE.Mesh;
  constructor(mat: THREE.Material, public r: number) {
    this.mesh = new THREE.Mesh(STRUT_GEO, mat);
    this.mesh.castShadow = true;
  }
  set(a: THREE.Vector3, b: THREE.Vector3) {
    const d = new V3().subVectors(b, a);
    const len = d.length();
    this.mesh.position.copy(a).addScaledVector(d, 0.5);
    this.mesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    this.mesh.scale.set(this.r, len, this.r);
  }
}
const STRUT_GEO = new THREE.CylinderGeometry(1, 1, 1, 8, 1);

// ---------------------------------------------------------------- wheels
export interface WheelRig {
  c: Corner;
  group: THREE.Group; // world level; local +z points outward from car
  spin: THREE.Group; // rolling spin about local z
  nut: THREE.Group; // rotates relative to the wheel (unscrewing)
  lightRing: THREE.Mesh;
  outSign: number;
  radius: number;
  width: number;
}
function buildWheel(c: Corner, fresh: boolean, mats: SharedMats): WheelRig {
  const R = c.r;
  const W = c.w;
  const group = new THREE.Group();
  const spin = new THREE.Group();
  group.add(spin);
  // tyre profile (radius, z) -> lathe about Y, then rotate to z axis
  const pts: THREE.Vector2[] = [];
  const rim = 0.232;
  const hw = W / 2;
  pts.push(new THREE.Vector2(rim, -hw * 0.9));
  pts.push(new THREE.Vector2(rim + 0.012, -hw));
  pts.push(new THREE.Vector2(R - 0.045, -hw));
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 0.5;
    pts.push(new THREE.Vector2(R - 0.045 + Math.sin(a) * 0.045, -hw + 0.03 - Math.cos(a) * 0.03 + 0.0));
  }
  pts.push(new THREE.Vector2(R, -hw * 0.82));
  pts.push(new THREE.Vector2(R, hw * 0.82));
  for (let i = 8; i >= 0; i--) {
    const a = (i / 8) * Math.PI * 0.5;
    pts.push(new THREE.Vector2(R - 0.045 + Math.sin(a) * 0.045, hw - 0.03 + Math.cos(a) * 0.03));
  }
  pts.push(new THREE.Vector2(R - 0.045, hw));
  pts.push(new THREE.Vector2(rim + 0.012, hw));
  pts.push(new THREE.Vector2(rim, hw * 0.9));
  const tg = new THREE.LatheGeometry(pts, 64);
  tg.rotateX(Math.PI / 2);
  const tyre = new THREE.Mesh(tg, fresh ? mats.tyreNew : mats.tyreOld);
  tyre.castShadow = true;
  tyre.receiveShadow = true;
  spin.add(tyre);
  // sidewall decals
  const swMat = fresh ? mats.swNew : mats.swOld;
  for (const sd of [1, -1]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.236, R - 0.046, 64, 1), swMat);
    ring.position.z = sd * (hw + 0.0016);
    if (sd < 0) ring.rotation.y = Math.PI;
    spin.add(ring);
    // wheel cover
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.236, 48), mats.rimFace);
    face.position.z = sd * (hw * 0.78);
    if (sd < 0) face.rotation.y = Math.PI;
    spin.add(face);
  }
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.234, 0.234, W * 0.9, 32, 1, true), mats.rimMetal);
  barrel.rotation.x = Math.PI / 2;
  spin.add(barrel);
  // centre-lock nut
  const nut = new THREE.Group();
  const nutBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 6), fresh ? mats.nutNew : mats.nutOld);
  nutBody.rotation.x = Math.PI / 2;
  nutBody.castShadow = true;
  nut.add(nutBody);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.016, 28), mats.nutCollar);
  collar.rotation.x = Math.PI / 2;
  collar.position.z = -0.026;
  nut.add(collar);
  const lightRing = new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.006, 8, 32), new THREE.MeshBasicMaterial({ color: 0xff5a14 }));
  lightRing.position.z = -0.012;
  nut.add(lightRing);
  nut.position.z = hw * 0.78 + 0.02;
  spin.add(nut);
  return { c, group, spin, nut, lightRing, outSign: c.side, radius: R, width: W };
}

interface SharedMats {
  paint: THREE.MeshPhysicalMaterial;
  carbon: THREE.MeshStandardMaterial;
  orange: THREE.MeshPhysicalMaterial;
  white: THREE.MeshPhysicalMaterial;
  titanium: THREE.MeshStandardMaterial;
  black: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  tyreNew: THREE.MeshStandardMaterial;
  tyreOld: THREE.MeshStandardMaterial;
  swNew: THREE.MeshStandardMaterial;
  swOld: THREE.MeshStandardMaterial;
  rimFace: THREE.MeshStandardMaterial;
  rimMetal: THREE.MeshStandardMaterial;
  nutNew: THREE.MeshStandardMaterial;
  nutOld: THREE.MeshStandardMaterial;
  nutCollar: THREE.MeshStandardMaterial;
  alu: THREE.MeshStandardMaterial;
  visor: THREE.MeshPhysicalMaterial;
  led: THREE.MeshBasicMaterial;
}

// ---------------------------------------------------------------- the car
export interface CarRig {
  root: THREE.Group;
  oldWheels: WheelRig[];
  newWheels: WheelRig[];
  discMats: THREE.MeshStandardMaterial[];
  update(s: number): void;
  jacks: THREE.Group;
  gantry: THREE.Group;
  gantryLamps: THREE.Mesh[];
  mats: SharedMats;
  helmet: THREE.Object3D;
  rainLight: THREE.MeshBasicMaterial;
  taillight: THREE.PointLight;
}

const NAVY = new THREE.Color('#0a1530');
const ORANGE = new THREE.Color('#ff5a14');
const WHITE = new THREE.Color('#e9edf2');

export function buildCar(): CarRig {
  const carbonT = carbonTexture();
  const mats: SharedMats = {
    paint: new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4 }),
    carbon: new THREE.MeshStandardMaterial({ map: carbonT, metalness: 0.45, roughness: 0.34, envMapIntensity: 1.3 }),
    orange: new THREE.MeshPhysicalMaterial({ color: ORANGE, metalness: 0.2, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }),
    white: new THREE.MeshPhysicalMaterial({ color: WHITE, metalness: 0.1, roughness: 0.3, clearcoat: 1 }),
    titanium: new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 1, roughness: 0.32 }),
    black: new THREE.MeshStandardMaterial({ color: 0x050506, metalness: 0.3, roughness: 0.6 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.92 }),
    tyreNew: new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.88, metalness: 0.0 }),
    tyreOld: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.95, metalness: 0.0 }),
    swNew: new THREE.MeshStandardMaterial({ map: sidewallTexture('SOFT', '#ff2a2a', false), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    swOld: new THREE.MeshStandardMaterial({ map: sidewallTexture('MEDIUM', '#ffd21f', true), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    rimFace: new THREE.MeshStandardMaterial({ map: rimFaceTexture(), metalness: 0.7, roughness: 0.42 }),
    rimMetal: new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: 0.8, roughness: 0.5, side: THREE.DoubleSide }),
    nutNew: new THREE.MeshStandardMaterial({ color: 0xff5a14, metalness: 0.7, roughness: 0.28 }),
    nutOld: new THREE.MeshStandardMaterial({ color: 0xff5a14, metalness: 0.7, roughness: 0.28 }),
    nutCollar: new THREE.MeshStandardMaterial({ color: 0xb5bac3, metalness: 1, roughness: 0.25 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xc4c8cf, metalness: 1, roughness: 0.3 }),
    visor: new THREE.MeshPhysicalMaterial({ color: 0x06080c, metalness: 0.9, roughness: 0.04, clearcoat: 1 }),
    led: new THREE.MeshBasicMaterial({ color: 0xff2020 }),
  };

  const root = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.position.y = 0.3;
  const body = new THREE.Group();
  body.position.y = -0.3;
  pivot.add(body);
  root.add(pivot);

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = body, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // --- livery
  const livery = (x: number, y: number, z: number) => {
    const az = Math.abs(z);
    if (x > 2.46) return ORANGE;
    if (x > 2.0 && x < 2.46 && y > 0.2) return WHITE;
    const band = Math.abs(x * 0.55 + y * 1.1 - 0.5);
    if (az > 0.12 && band < 0.035) return ORANGE;
    if (az > 0.12 && band > 0.045 && band < 0.065) return WHITE;
    if (az < 0.028 && y > 0.3) return WHITE;
    return NAVY;
  };
  const sidepodLivery = (x: number, y: number, _z: number) => {
    const b1 = Math.abs(x * 0.9 + y * 1.6 - 0.62);
    if (b1 < 0.05) return ORANGE;
    if (b1 > 0.065 && b1 < 0.085) return WHITE;
    if (y < 0.14) return new THREE.Color('#05080f');
    return NAVY;
  };

  // --- monocoque + nose
  const monoSt: Station[] = [
    { x: 2.9, hw: 0.05, top: 0.21, bot: 0.14, p: 2.2 },
    { x: 2.78, hw: 0.075, top: 0.225, bot: 0.13, p: 2.3 },
    { x: 2.4, hw: 0.125, top: 0.27, bot: 0.115, p: 2.4 },
    { x: 1.9, hw: 0.185, top: 0.33, bot: 0.1, p: 2.5 },
    { x: 1.45, hw: 0.24, top: 0.42, bot: 0.085, p: 2.6 },
    { x: 1.0, hw: 0.285, top: 0.5, bot: 0.075, p: 2.7 },
    { x: 0.6, hw: 0.31, top: 0.585, bot: 0.07, p: 2.8 },
    { x: 0.2, hw: 0.3, top: 0.56, bot: 0.07, p: 2.8 },
    { x: -0.25, hw: 0.28, top: 0.56, bot: 0.075, p: 2.8 },
    { x: -0.6, hw: 0.25, top: 0.53, bot: 0.1, p: 2.8 },
  ];
  const mono = add(loft(monoSt, 32, livery), mats.paint);

  // --- sidepods
  const sideSt = (s: number): Station[] => [
    { x: 1.0, cz: s * 0.5, hw: 0.14, top: 0.44, bot: 0.12, p: 2.4 },
    { x: 0.7, cz: s * 0.52, hw: 0.21, top: 0.51, bot: 0.1, p: 2.5 },
    { x: 0.15, cz: s * 0.54, hw: 0.27, top: 0.5, bot: 0.085, p: 2.6 },
    { x: -0.5, cz: s * 0.5, hw: 0.26, top: 0.46, bot: 0.085, p: 2.6 },
    { x: -1.1, cz: s * 0.4, hw: 0.21, top: 0.39, bot: 0.09, p: 2.5 },
    { x: -1.7, cz: s * 0.3, hw: 0.15, top: 0.3, bot: 0.1, p: 2.4 },
    { x: -2.15, cz: s * 0.23, hw: 0.1, top: 0.25, bot: 0.12, p: 2.3 },
  ];
  const podR = add(loft(sideSt(1), 28, sidepodLivery), mats.paint);
  const podL = add(loft(sideSt(-1), 28, sidepodLivery), mats.paint);
  // inlets (dark ovals)
  for (const s of [1, -1]) {
    const inlet = new THREE.Mesh(new THREE.CircleGeometry(1, 24), mats.black);
    inlet.scale.set(0.15, 0.15, 1);
    inlet.rotation.y = Math.PI / 2;
    inlet.position.set(1.005, 0.28, s * 0.5);
    body.add(inlet);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.012, 8, 28), mats.carbon);
    lip.scale.set(1, 1.0, 1);
    lip.rotation.y = Math.PI / 2;
    lip.position.copy(inlet.position);
    lip.position.x += 0.002;
    body.add(lip);
  }

  // --- airbox / engine cover
  const engSt: Station[] = [
    { x: -0.28, hw: 0.14, top: 0.97, bot: 0.5, p: 2.3 },
    { x: -0.5, hw: 0.165, top: 0.95, bot: 0.42, p: 2.4 },
    { x: -0.9, hw: 0.19, top: 0.84, bot: 0.3, p: 2.5 },
    { x: -1.4, hw: 0.15, top: 0.64, bot: 0.22, p: 2.5 },
    { x: -1.9, hw: 0.1, top: 0.48, bot: 0.18, p: 2.4 },
    { x: -2.4, hw: 0.065, top: 0.4, bot: 0.17, p: 2.3 },
  ];
  const eng = add(loft(engSt, 28, (_x, y, z) => (Math.abs(z) < 0.02 && y > 0.5 ? ORANGE : NAVY)), mats.paint);
  const intake = new THREE.Mesh(new THREE.CircleGeometry(1, 28), mats.black);
  intake.scale.set(0.115, 0.215, 1);
  intake.rotation.y = Math.PI / 2;
  intake.position.set(-0.275, 0.735, 0);
  body.add(intake);
  const intakeLip = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 32), mats.carbon);
  intakeLip.scale.set(0.12, 0.22, 0.12);
  intakeLip.rotation.y = Math.PI / 2;
  intakeLip.position.set(-0.272, 0.735, 0);
  body.add(intakeLip);
  // shark fin
  add(plateGeo([[-0.95, 0.72], [-1.35, 0.8], [-2.35, 0.7], [-2.43, 0.42], [-1.0, 0.45]], 0.012), mats.paint);

  // --- floor and diffuser
  const half: [number, number][] = [[1.4, 0.3], [1.15, 0.62], [0.65, 0.88], [0.0, 0.94], [-1.0, 0.89], [-1.8, 0.64], [-2.3, 0.44]];
  const fl = new THREE.Shape();
  half.forEach(([x, w], i) => (i ? fl.lineTo(x, w) : fl.moveTo(x, w)));
  [...half].reverse().forEach(([x, w]) => fl.lineTo(x, -w));
  const floorG = new THREE.ExtrudeGeometry(fl, { depth: 0.022, bevelEnabled: false });
  floorG.rotateX(-Math.PI / 2);
  add(floorG, mats.carbon, 0, 0.035, 0);
  const diff = add(new THREE.BoxGeometry(0.75, 0.018, 0.92), mats.carbon, -2.18, 0.14, 0);
  diff.rotation.z = -0.2;
  for (let i = -3; i <= 3; i++) add(new THREE.BoxGeometry(0.7, 0.14, 0.008), mats.carbon, -2.2, 0.1, i * 0.13).rotation.z = 0;
  // plank
  add(new THREE.BoxGeometry(2.8, 0.02, 0.3), new THREE.MeshStandardMaterial({ color: 0x7a5a2e, roughness: 0.7 }), -0.4, 0.02, 0);

  // --- front wing
  const fwSpec = [
    { x: 3.02, y: 0.075, ch: 0.27, aoa: 0.06, span: 1.94, th: 0.025, cam: -0.025 },
    { x: 2.9, y: 0.125, ch: 0.2, aoa: 0.26, span: 1.84, th: 0.02, cam: -0.04 },
    { x: 2.8, y: 0.17, ch: 0.17, aoa: 0.4, span: 1.74, th: 0.018, cam: -0.045 },
    { x: 2.7, y: 0.21, ch: 0.15, aoa: 0.52, span: 1.62, th: 0.016, cam: -0.045 },
  ];
  fwSpec.forEach((e, i) => {
    const m = add(airfoil(e.ch, e.th, e.cam, e.span), i === 0 ? mats.carbon : mats.paint, e.x, e.y, 0);
    m.rotation.z = -e.aoa;
  });
  for (const s of [1, -1]) {
    const ep = add(
      plateGeo([[3.04, 0.02], [3.04, 0.2], [2.9, 0.3], [2.62, 0.34], [2.5, 0.26], [2.54, 0.04]], 0.014),
      mats.orange,
      0,
      0,
      s * 0.975
    );
    ep.castShadow = true;
    add(new THREE.BoxGeometry(0.55, 0.012, 0.09), mats.carbon, 2.78, 0.026, s * 1.0);
    add(plateGeo([[2.88, 0.14], [2.7, 0.22], [2.6, 0.2], [2.78, 0.12]], 0.01), mats.carbon, 0, 0, s * 0.8); // cascade
    // nose pylons
    add(new THREE.BoxGeometry(0.2, 0.1, 0.014), mats.carbon, 2.84, 0.15, s * 0.11);
  }

  // --- rear wing
  const rwMain = add(airfoil(0.32, 0.03, -0.05, 0.92), mats.carbon, -2.34, 0.94, 0);
  rwMain.rotation.z = -0.16;
  const rwFlap = add(airfoil(0.26, 0.022, -0.05, 0.92), mats.paint, -2.44, 1.03, 0);
  rwFlap.rotation.z = -0.42;
  const beam = add(airfoil(0.16, 0.014, -0.03, 0.7), mats.carbon, -2.38, 0.48, 0);
  beam.rotation.z = -0.2;
  for (const s of [1, -1]) {
    add(
      plateGeo([[-2.14, 0.64], [-2.14, 1.0], [-2.28, 1.13], [-2.74, 1.14], [-2.78, 0.9], [-2.7, 0.62], [-2.5, 0.52]], 0.012),
      mats.orange,
      0,
      0,
      s * 0.465
    );
  }
  add(new THREE.BoxGeometry(0.1, 0.5, 0.06), mats.carbon, -2.36, 0.68, 0);
  add(new THREE.BoxGeometry(0.06, 0.18, 0.02), mats.carbon, -2.5, 0.52, 0.0).rotation.z = 0.4;
  // rain light + tail lamp
  const rainMat = new THREE.MeshBasicMaterial({ color: 0xff1a1a });
  add(new THREE.BoxGeometry(0.02, 0.07, 0.14), rainMat, -2.76, 0.46, 0, body, false);
  const ledR = add(new THREE.BoxGeometry(0.01, 0.02, 0.1), rainMat, -2.73, 1.1, 0.0, body, false);
  void ledR;
  const taillight = new THREE.PointLight(0xff1a1a, 0, 5, 2);
  taillight.position.set(-2.9, 0.5, 0);
  body.add(taillight);

  // --- halo
  const haloMat = mats.titanium;
  for (const s of [1, -1]) {
    const curve = new THREE.CatmullRomCurve3([
      new V3(-0.42, 0.56, s * 0.29),
      new V3(-0.3, 0.74, s * 0.285),
      new V3(0.0, 0.87, s * 0.2),
      new V3(0.3, 0.93, s * 0.045),
    ]);
    add(new THREE.TubeGeometry(curve, 20, 0.017, 8), haloMat);
  }
  const pillar = new THREE.CatmullRomCurve3([new V3(0.3, 0.93, 0), new V3(0.4, 0.8, 0), new V3(0.58, 0.6, 0)]);
  add(new THREE.TubeGeometry(pillar, 10, 0.022, 8), haloMat);

  // --- cockpit
  const outer = new THREE.Shape();
  const rr = (x0: number, z0: number, x1: number, z1: number, r: number, path: THREE.Path | THREE.Shape) => {
    path.moveTo(x0 + r, z0);
    path.lineTo(x1 - r, z0);
    path.quadraticCurveTo(x1, z0, x1, z0 + r);
    path.lineTo(x1, z1 - r);
    path.quadraticCurveTo(x1, z1, x1 - r, z1);
    path.lineTo(x0 + r, z1);
    path.quadraticCurveTo(x0, z1, x0, z1 - r);
    path.lineTo(x0, z0 + r);
    path.quadraticCurveTo(x0, z0, x0 + r, z0);
  };
  rr(-0.55, -0.285, 0.5, 0.285, 0.16, outer);
  const hole = new THREE.Path();
  rr(-0.5, -0.225, 0.43, 0.225, 0.14, hole);
  outer.holes.push(hole);
  const coamG = new THREE.ExtrudeGeometry(outer, { depth: 0.04, bevelEnabled: false });
  coamG.rotateX(-Math.PI / 2);
  add(coamG, mats.carbon, 0, 0.535, 0);
  const seat = add(new THREE.CircleGeometry(1, 28), mats.black, 0, 0.555, 0, body, false);
  seat.rotation.x = -Math.PI / 2;
  seat.scale.set(0.5, 0.22, 1);
  // driver
  const driver = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({ color: 0x0a1530, roughness: 0.8 });
  add(new THREE.BoxGeometry(0.36, 0.2, 0.32), suit, -0.35, 0.56, 0, driver);
  add(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 12), suit, -0.2, 0.66, 0, driver);
  const helmetMat = new THREE.MeshPhysicalMaterial({ map: helmetTexture(), roughness: 0.22, clearcoat: 1, metalness: 0.0 });
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 20), helmetMat);
  helmet.scale.set(1.12, 1.02, 0.95);
  helmet.position.set(-0.12, 0.7, 0);
  helmet.castShadow = true;
  driver.add(helmet);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.138, 24, 12, -0.8, 1.6, 1.0, 0.7), mats.visor);
  visor.scale.copy(helmet.scale);
  visor.position.copy(helmet.position);
  visor.rotation.y = Math.PI / 2;
  driver.add(visor);
  const wheelSteer = add(new THREE.BoxGeometry(0.05, 0.1, 0.27), mats.carbon, 0.38, 0.65, 0, driver);
  wheelSteer.rotation.z = -0.55;
  const screen = add(new THREE.PlaneGeometry(0.05, 0.08), new THREE.MeshBasicMaterial({ color: 0x38ffa0 }), 0.405, 0.665, 0, driver, false);
  screen.rotation.y = Math.PI / 2;
  screen.rotation.x = 0;
  screen.rotation.z = 0;
  screen.position.x = 0.415;
  screen.rotation.order = 'YXZ';
  screen.rotation.x = -0.0;
  screen.rotation.z = -0.55;
  for (const s of [1, -1]) add(new THREE.SphereGeometry(0.04, 10, 8), mats.black, 0.4, 0.62, s * 0.14, driver);
  body.add(driver);

  // --- mirrors
  for (const s of [1, -1]) {
    add(new THREE.BoxGeometry(0.02, 0.02, 0.26), mats.carbon, 0.55, 0.61, s * 0.38).rotation.x = s * 0.0;
    const mg = add(new THREE.BoxGeometry(0.06, 0.07, 0.17), mats.orange, 0.5, 0.74, s * 0.6);
    mg.rotation.y = s * 0.15;
    const glass = add(new THREE.PlaneGeometry(0.15, 0.06), new THREE.MeshStandardMaterial({ color: 0x9fb6d0, metalness: 1, roughness: 0.06 }), 0.468, 0.74, s * 0.6, body, false);
    glass.rotation.y = -Math.PI / 2 + s * 0.15;
  }

  // --- decals
  root.updateMatrixWorld(true);
  const decal = (target: THREE.Mesh, pos: THREE.Vector3, eul: THREE.Euler, size: THREE.Vector3, map: THREE.Texture) => {
    const g = new DecalGeometry(target, pos, eul, size);
    const m = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false })
    );
    m.renderOrder = 2;
    body.add(m);
  };
  const numTex = numberDecal('27');
  decal(podR, new V3(-0.1, 0.32, 0.9), new THREE.Euler(0, 0, 0), new V3(0.5, 0.25, 0.6), numTex);
  decal(podL, new V3(-0.1, 0.32, -0.9), new THREE.Euler(0, Math.PI, 0), new V3(0.5, 0.25, 0.6), numTex);
  decal(mono, new V3(2.15, 0.35, 0), new THREE.Euler(-Math.PI / 2, 0, Math.PI / 2), new V3(0.34, 0.34, 0.5), numTex);
  const sp1 = sponsorDecal('KINETIC');
  const sp2 = sponsorDecal('AXIOM');
  decal(podR, new V3(-0.95, 0.28, 0.7), new THREE.Euler(0, 0, 0), new V3(0.5, 0.075, 0.6), sp1);
  decal(podL, new V3(-0.95, 0.28, -0.7), new THREE.Euler(0, Math.PI, 0), new V3(0.5, 0.075, 0.6), sp1);
  decal(eng, new V3(-1.1, 0.7, 0.2), new THREE.Euler(0, 0, 0), new V3(0.46, 0.07, 0.5), sp2);
  decal(eng, new V3(-1.1, 0.7, -0.2), new THREE.Euler(0, Math.PI, 0), new V3(0.46, 0.07, 0.5), sp2);

  // --- wheel hubs (unpitched, outward frame) ----------------------------------------------------
  const hubs: THREE.Group[] = [];
  const discMats: THREE.MeshStandardMaterial[] = [];
  const glowMap = discGlowTexture();
  CORNERS.forEach((c) => {
    const g = new THREE.Group();
    g.position.set(c.ax, c.r, c.az);
    if (c.side < 0) g.rotation.y = Math.PI;
    // spindle
    const sp = add(new THREE.CylinderGeometry(0.058, 0.066, 0.2, 20), mats.alu, 0, 0, 0.0, g);
    sp.rotation.x = Math.PI / 2;
    sp.position.z = -0.0;
    const flange = add(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24), mats.alu, 0, 0, c.w / 2 - 0.02, g);
    flange.rotation.x = Math.PI / 2;
    // disc
    const dm = new THREE.MeshStandardMaterial({ color: 0x3b3d42, metalness: 0.9, roughness: 0.4, emissive: new THREE.Color(0xff6a10), emissiveMap: glowMap, emissiveIntensity: 0 });
    discMats.push(dm);
    const disc = add(new THREE.CylinderGeometry(0.145, 0.145, 0.032, 48), dm, 0, 0, -0.05, g);
    disc.rotation.x = Math.PI / 2;
    // caliper
    const cal = add(new THREE.BoxGeometry(0.1, 0.07, 0.085), new THREE.MeshStandardMaterial({ color: 0xff5a14, metalness: 0.5, roughness: 0.35 }), 0.0, 0.125, -0.05, g);
    cal.rotation.z = 0;
    add(new THREE.BoxGeometry(0.05, 0.05, 0.1), mats.black, 0.0, 0.17, -0.05, g);
    // upright
    add(new THREE.BoxGeometry(0.07, 0.3, 0.06), mats.carbon, 0, 0.02, -0.13, g);
    // brake duct
    const duct = add(new THREE.CylinderGeometry(0.05, 0.075, 0.12, 14), mats.carbon, c.front ? 0.18 : -0.18, -0.02, -0.1, g);
    duct.rotation.z = Math.PI / 2;
    root.add(g);
    hubs.push(g);
  });

  // --- suspension struts (world-of-root space; updated each frame so the car can pitch)
  const strutMat = mats.carbon;
  type SDef = { hub: [number, number, number]; ch: [number, number, number]; r: number };
  const sdefs: SDef[][] = CORNERS.map((c) => {
    const s = c.side;
    const f = c.front;
    const hx = c.ax;
    const hz = c.az;
    const innerZ = s * 0.69;
    const top: [number, number, number] = [hx, c.r + 0.15, s * (Math.abs(hz) - 0.095)];
    const bot: [number, number, number] = [hx, c.r - 0.15, s * (Math.abs(hz) - 0.095)];
    void innerZ;
    if (f)
      return [
        { hub: top, ch: [2.04, 0.36, s * 0.2], r: 0.013 },
        { hub: top, ch: [1.55, 0.38, s * 0.2], r: 0.013 },
        { hub: bot, ch: [2.1, 0.17, s * 0.22], r: 0.014 },
        { hub: bot, ch: [1.5, 0.16, s * 0.22], r: 0.014 },
        { hub: [hx, c.r + 0.12, s * (Math.abs(hz) - 0.09)], ch: [1.7, 0.5, s * 0.26], r: 0.011 },
        { hub: [hx + 0.08, c.r, s * (Math.abs(hz) - 0.1)], ch: [1.95, 0.3, s * 0.2], r: 0.009 },
      ];
    return [
      { hub: top, ch: [-1.56, 0.42, s * 0.22], r: 0.013 },
      { hub: top, ch: [-2.06, 0.4, s * 0.22], r: 0.013 },
      { hub: bot, ch: [-1.55, 0.17, s * 0.24], r: 0.014 },
      { hub: bot, ch: [-2.1, 0.18, s * 0.24], r: 0.014 },
      { hub: [hx, c.r + 0.12, s * (Math.abs(hz) - 0.09)], ch: [-1.62, 0.55, s * 0.26], r: 0.011 },
      { hub: [hx, c.r, s * (Math.abs(hz) - 0.1)], ch: [-1.8, 0.33, s * 0.22], r: 0.026 }, // driveshaft
    ];
  });
  const struts: { st: Strut; d: SDef; ci: number }[] = [];
  sdefs.forEach((list, ci) =>
    list.forEach((d) => {
      const st = new Strut(strutMat, d.r);
      root.add(st.mesh);
      struts.push({ st, d, ci });
    })
  );

  // --- wheels (world level)
  const oldWheels = CORNERS.map((c) => buildWheel(c, false, mats));
  const newWheels = CORNERS.map((c) => buildWheel(c, true, mats));

  // --- jacks / air-lift posts (floor mounted)
  const jacks = new THREE.Group();
  const jackMat = new THREE.MeshStandardMaterial({ color: 0xc8cdd4, metalness: 1, roughness: 0.28 });
  const jackParts: { piston: THREE.Mesh; baseY: number; x: number }[] = [];
  [
    { x: 2.15, y: 0.12 },
    { x: -2.05, y: 0.14 },
  ].forEach((j) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.012, 32), new THREE.MeshStandardMaterial({ color: 0x15171b, metalness: 0.6, roughness: 0.5 }));
    base.position.set(j.x, 0.006, 0);
    base.receiveShadow = true;
    jacks.add(base);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.006, 8, 40), new THREE.MeshBasicMaterial({ color: 0xff5a14 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(j.x, 0.014, 0);
    jacks.add(ring);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 20), jackMat);
    piston.castShadow = true;
    jacks.add(piston);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 24), mats.black);
    pad.position.set(j.x, 0, 0);
    jacks.add(pad);
    jackParts.push({ piston, baseY: j.y, x: j.x });
    (piston as any).pad = pad;
  });

  // --- release light gantry
  const gantry = new THREE.Group();
  const gmat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, metalness: 0.8, roughness: 0.45 });
  for (const s of [1, -1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, 0.14), gmat);
    post.position.set(GANTRY_X, 1.45, s * 1.6);
    post.castShadow = true;
    gantry.add(post);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 3.5), gmat);
  bar.position.set(GANTRY_X, 2.75, 0);
  bar.castShadow = true;
  gantry.add(bar);
  const gantryLamps: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), new THREE.MeshBasicMaterial({ color: 0xff1010 }));
    lamp.rotation.y = -Math.PI / 2;
    lamp.position.set(GANTRY_X - 0.115, 2.75, -0.9 + i * 0.6);
    gantry.add(lamp);
    gantryLamps.push(lamp);
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 24, 1, true), mats.black);
    hood.rotation.z = Math.PI / 2;
    hood.position.set(GANTRY_X - 0.13, 2.75, -0.9 + i * 0.6);
    gantry.add(hood);
  }

  const tmpA = new V3();
  const tmpB = new V3();
  const toRoot = (p: [number, number, number], pitch: number, out: THREE.Vector3) => {
    const x = p[0];
    const y = p[1] - 0.3;
    out.set(x * Math.cos(pitch) - y * Math.sin(pitch), x * Math.sin(pitch) + y * Math.cos(pitch) + 0.3, p[2]);
    return out;
  };

  function update(s: number) {
    const x = carX(s);
    const lift = carLift(s);
    const pitch = carPitch(s);
    root.position.set(x, lift, 0);
    pivot.rotation.z = pitch;
    // struts
    for (const e of struts) {
      tmpA.set(e.d.hub[0], e.d.hub[1], e.d.hub[2]);
      toRoot(e.d.ch, pitch, tmpB);
      e.st.set(tmpA, tmpB);
    }
    // glow
    const T = brakeTemp(s);
    discMats.forEach((m, i) => (m.emissiveIntensity = T * (i < 2 ? 1.5 : 1.2)));
    // jacks
    jackParts.forEach((j) => {
      const top = j.baseY + lift - 0.01;
      const h = Math.max(0.001, top);
      j.piston.scale.set(1, h, 1);
      j.piston.position.set(j.x, h / 2, 0);
      ((j.piston as any).pad as THREE.Mesh).position.y = top + 0.008;
      j.piston.visible = lift > 0.002;
      ((j.piston as any).pad as THREE.Mesh).visible = lift > 0.002;
    });
    // gantry lamps
    const green = lightsGreen(s);
    const tl = tau(s);
    gantryLamps.forEach((l, i) => {
      const m = l.material as THREE.MeshBasicMaterial;
      if (green) m.color.setRGB(0.1, 3.2, 0.5);
      else {
        // red lights arm in sequence as the car arrives
        const on = s > S_STOP - 0.9 + i * 0.05;
        m.color.setRGB(on ? 3.0 : 0.15, on ? 0.12 : 0.02, on ? 0.1 : 0.02);
      }
    });
    void tl;
    // tail lamp pulses
    const braking = s < S_STOP + 1.6 ? 1 : 0;
    rainMat.color.setRGB(braking ? 4 : 1.4, 0.05, 0.05);
    taillight.intensity = braking ? 3 : 1;
  }

  return { root, oldWheels, newWheels, discMats, update, jacks, gantry, gantryLamps, mats, helmet, rainLight: rainMat, taillight };
}

export function wheelAttachedPosition(c: Corner, s: number, out = new V3()) {
  return out.set(carX(s) + c.ax, carLift(s) + c.r, c.az);
}
export { clamp, smooth, seg };
