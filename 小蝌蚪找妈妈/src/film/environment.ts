import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { extrude, ink, leafShape, LOW_SPHERE, part, toon, type SwayDeform } from "./toon";
import { bubbleTex, dotTex, lilyTex } from "./textures";

export const SURF = 4.6;
export const FLOOR = -2.4;

let seed = 777;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const between = (a: number, b: number) => a + (b - a) * rnd();

/** 池底高度场 */
export function floorHeight(x: number, z: number) {
  const bank = THREE.MathUtils.smoothstep(-z, 7, 23) * 9.6;
  const front = THREE.MathUtils.smoothstep(z, 16, 30) * 5;
  return (
    FLOOR +
    0.34 * Math.sin(x * 0.31) * Math.cos(z * 0.42) +
    0.18 * Math.sin(x * 0.93 + z * 0.61) +
    0.08 * Math.sin(x * 2.1 - z * 1.7) +
    bank +
    front
  );
}

const lin = (hex: number) => new THREE.Color(hex);

/* ---------------------------------------------------------------- */
export function buildFloor(scene: THREE.Scene) {
  const g = new THREE.PlaneGeometry(240, 100, 240, 100);
  g.rotateX(-Math.PI / 2);
  g.translate(30, 0, -12);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const sand = lin(0xb9a67b);
  const silt = lin(0x8c8765);
  const moss = lin(0x5e7c53);
  const grass = lin(0x86b565);
  const grassDeep = lin(0x5f9350);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = floorHeight(x, z);
    pos.setY(i, y);
    const n = 0.5 + 0.5 * Math.sin(x * 0.7 + Math.sin(z * 0.9) * 2.0);
    c.copy(sand).lerp(silt, n * 0.7);
    if (Math.sin(x * 0.45 + z * 0.3) > 0.55) c.lerp(moss, 0.55);
    if (y > SURF - 0.3) c.copy(grass).lerp(grassDeep, n);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon(0xffffff, { vertexColors: true, rim: 0.15 }));
  m.receiveShadow = true;
  scene.add(m);
}

/* ---------------------------------------------------------------- */
function rockGeo() {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 2);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    const k = 1 + 0.18 * Math.sin(v.x * 3.1 + v.y * 2.3) + 0.1 * Math.sin(v.z * 5.3);
    v.multiplyScalar(k);
    v.y *= 0.62;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function instanced(
  scene: THREE.Scene,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  line: number,
  mats: THREE.Matrix4[],
  colors?: THREE.Color[],
  deform?: SwayDeform,
  castShadow = false,
) {
  const a = new THREE.InstancedMesh(geo, mat, mats.length);
  const b = new THREE.InstancedMesh(geo, ink(line, deform), mats.length);
  mats.forEach((m, i) => {
    a.setMatrixAt(i, m);
    b.setMatrixAt(i, m);
    if (colors) a.setColorAt(i, colors[i]);
  });
  a.castShadow = castShadow;
  a.receiveShadow = true;
  b.renderOrder = -1;
  scene.add(a, b);
}

export function buildRocks(scene: THREE.Scene) {
  const mats: THREE.Matrix4[] = [];
  const cols: THREE.Color[] = [];
  const palette = [0x7d7c6c, 0x66756b, 0x8e8872, 0x5b6a60];
  const q = new THREE.Quaternion();
  for (let i = 0; i < 70; i++) {
    const x = between(-10, 66);
    const z = between(-9, 3) - (rnd() > 0.7 ? 4 : 0);
    if (Math.abs(z - 0.3) < 1.3 && rnd() > 0.2) continue;
    const s = between(0.25, 1.1) * (rnd() > 0.9 ? 1.8 : 1);
    const y = floorHeight(x, z) + s * 0.2;
    q.setFromEuler(new THREE.Euler(between(-0.3, 0.3), between(0, 6.3), between(-0.3, 0.3)));
    mats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s * between(1, 1.5), s, s)));
    cols.push(new THREE.Color(palette[i % palette.length]));
  }
  // 乌龟身旁的大石
  q.identity();
  mats.push(new THREE.Matrix4().compose(new THREE.Vector3(33.4, FLOOR + 0.4, -1.4), q, new THREE.Vector3(1.7, 1.3, 1.4)));
  cols.push(new THREE.Color(0x6f7a6c));
  mats.push(new THREE.Matrix4().compose(new THREE.Vector3(26.5, FLOOR + 0.2, -2.2), q, new THREE.Vector3(1.2, 0.9, 1)));
  cols.push(new THREE.Color(0x857f6b));
  instanced(scene, rockGeo(), toon(0xffffff, { rim: 0.35 }), 0.035, mats, cols, undefined, true);
}

/* ---------------------------------------------------------------- */
function ribbonShape(h: number, w: number) {
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.bezierCurveTo(-w * 1.15, h * 0.4, -w * 0.7, h * 0.82, 0, h);
  s.bezierCurveTo(w * 0.7, h * 0.82, w * 1.15, h * 0.4, w, 0);
  s.closePath();
  return s;
}

export function buildPlants(scene: THREE.Scene) {
  const sway: SwayDeform = { kind: "sway", strength: { value: 1 } };
  const types = [
    { geo: extrude(ribbonShape(4.2, 0.11), 0.03, 16), color: 0x4c7d4c, n: 60, sMin: 0.6, sMax: 1.25 },
    { geo: extrude(ribbonShape(2.4, 0.17), 0.03, 14), color: 0x6c9c57, n: 60, sMin: 0.6, sMax: 1.2 },
    { geo: extrude(ribbonShape(1.3, 0.3), 0.03, 12), color: 0x86ad62, n: 48, sMin: 0.7, sMax: 1.3 },
  ];
  const q = new THREE.Quaternion();
  types.forEach((ty, ti) => {
    const mats: THREE.Matrix4[] = [];
    const cols: THREE.Color[] = [];
    for (let i = 0; i < ty.n; i++) {
      // 聚丛
      const cx = between(-10, 64);
      const cz = rnd() > 0.82 ? between(2.2, 3.4) : between(-8, -1.1);
      const cluster = 2 + Math.floor(rnd() * 4);
      for (let k = 0; k < cluster; k++) {
        const x = cx + between(-0.6, 0.6);
        const z = cz + between(-0.5, 0.5);
        const s = between(ty.sMin, ty.sMax);
        q.setFromEuler(new THREE.Euler(between(-0.12, 0.12), between(0, 6.3), between(-0.15, 0.15)));
        mats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, floorHeight(x, z) - 0.05, z), q, new THREE.Vector3(s, s, s)));
        cols.push(new THREE.Color(ty.color).offsetHSL(between(-0.02, 0.03), between(-0.05, 0.05), between(-0.06, 0.06)));
      }
    }
    instanced(scene, ty.geo, toon(0xffffff, { rim: 0.55, deform: sway, side: THREE.DoubleSide }), 0.02 + ti * 0.002, mats, cols, sway);
  });
}

/* ---------------------------------------------------------------- */
function padShape() {
  const s = new THREE.Shape();
  const cut = 0.2;
  s.moveTo(0, 0);
  for (let i = 0; i <= 64; i++) {
    const a = cut + ((Math.PI * 2 - cut * 2) * i) / 64;
    const r = 1 + Math.sin(a * 7) * 0.012;
    s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}

function lotusFlower(open = 1) {
  const g = new THREE.Group();
  const petal = extrude(leafShape(0.72, 0.28), 0.03);
  const outer = toon(0xf2b8b2, { rim: 0.7 });
  const inner = toon(0xfbe2d8, { rim: 0.7 });
  const rings = [
    { n: 9, tilt: 0.55 + 0.5 * open, mat: outer, s: 1 },
    { n: 7, tilt: 0.25 + 0.3 * open, mat: inner, s: 0.8 },
  ];
  rings.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {
      const pv = new THREE.Group();
      pv.rotation.y = (i / r.n) * Math.PI * 2 + ri * 0.3;
      pv.add(part(petal, r.mat, { s: [r.s, r.s, 1], r: [0, 0, Math.PI / 2 - r.tilt], line: 0.016, shadow: false }));
      g.add(pv);
    }
  });
  g.add(part(new THREE.CylinderGeometry(0.16, 0.12, 0.14, 16), toon(0xe7c85a, { rim: 0.4 }), { p: [0, 0.14, 0], line: 0.014 }));
  return g;
}

export function buildLotus(scene: THREE.Scene) {
  const padMat = toon(0xffffff, { map: lilyTex(), rim: 0.45, side: THREE.DoubleSide });
  const padGeo = extrude(padShape(), 0.04, 64);
  const stemMat = toon(0x55804f, { rim: 0.4 });
  const pads: { x: number; z: number; r: number; rot: number }[] = [
    { x: 52.6, z: -0.3, r: 2.4, rot: -0.4 },
    { x: 47.6, z: -2.6, r: 1.4, rot: 1.2 },
    { x: 56.9, z: -2.8, r: 1.7, rot: 2.4 },
    { x: 44.2, z: 0.4, r: 1.0, rot: 0.3 },
    { x: 58.2, z: 1.8, r: 1.1, rot: -1.2 },
    { x: 50.4, z: -5.4, r: 1.5, rot: 0.8 },
    { x: 61.5, z: -1.2, r: 1.3, rot: 1.9 },
    { x: 41.2, z: -3.6, r: 1.2, rot: -0.5 },
  ];
  pads.forEach((p) => {
    scene.add(part(padGeo, padMat, { s: [p.r, p.r, 1], p: [p.x, SURF + 0.03, p.z], r: [-Math.PI / 2, 0, p.rot], line: 0.03 }));
    const h = SURF - floorHeight(p.x, p.z);
    scene.add(
      part(new THREE.CylinderGeometry(0.045, 0.07, h, 8), stemMat, {
        p: [p.x + 0.15, floorHeight(p.x, p.z) + h / 2, p.z + 0.1],
        r: [0, 0, 0.04],
        line: 0.016,
        shadow: false,
      }),
    );
  });

  const flowers = [
    { x: 49.3, z: -1.4, h: 1.25, open: 1, s: 1.05 },
    { x: 55.6, z: -1.8, h: 1.6, open: 0.8, s: 1 },
    { x: 58.9, z: -4.6, h: 1.0, open: 0.2, s: 0.7 },
    { x: 45.9, z: -4.2, h: 0.9, open: 0.1, s: 0.6 },
  ];
  flowers.forEach((f) => {
    const base = floorHeight(f.x, f.z);
    const len = SURF + f.h - base;
    scene.add(part(new THREE.CylinderGeometry(0.045, 0.06, len, 8), stemMat, { p: [f.x, base + len / 2, f.z], line: 0.016, shadow: false }));
    const fl = lotusFlower(f.open);
    fl.position.set(f.x, SURF + f.h, f.z);
    fl.scale.setScalar(f.s);
    scene.add(fl);
  });
}

/* ---------------------------------------------------------------- */
export function buildIce(scene: THREE.Scene) {
  const pieces: THREE.Group[] = [];
  const mat = toon(0xeef8fb, { rim: 0.8 });
  mat.transparent = true;
  mat.opacity = 0.88;
  const geo = rockGeo();
  [
    [-7.5, -1.5, 1.6],
    [-4.8, 1.2, 1.1],
    [-2.2, -2.8, 1.8],
    [0.6, 0.2, 0.9],
    [-9.5, 1.6, 1.3],
    [2.8, -1.9, 1.2],
  ].forEach(([x, z, s]) => {
    const p = part(geo, mat, { s: [s * 1.3, 0.16, s], p: [x, SURF - 0.02, z], line: 0.02, shadow: false });
    scene.add(p);
    pieces.push(p);
  });
  return pieces;
}

/* ---------------------------------------------------------------- */
const shaftVS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `;
const shaftFS = `
  uniform float uTime; uniform float uI; uniform float uSeed; varying vec2 vUv;
  void main(){
    float x = abs(vUv.x - 0.5) * 2.0;
    float edge = 1.0 - smoothstep(0.15, 1.0, x);
    float fall = smoothstep(0.0, 0.75, vUv.y);
    float flick = 0.65 + 0.35 * sin(uTime * 0.6 + uSeed * 7.0 + vUv.y * 2.5);
    float a = edge * fall * flick * uI * 0.2;
    gl_FragColor = vec4(pow(vec3(0.86, 1.0, 0.84), vec3(2.2)) * 1.4, a);
  }`;

export function buildShafts(scene: THREE.Scene) {
  const geo = new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0);
  const shafts: { m: THREE.Mesh; u: { uTime: { value: number }; uI: { value: number } } }[] = [];
  for (let i = 0; i < 22; i++) {
    const u = { uTime: { value: 0 }, uI: { value: 1 }, uSeed: { value: rnd() } };
    const mat = new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: shaftVS,
      fragmentShader: shaftFS,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(-8 + i * 3.2 + between(-1, 1), SURF, between(-5, -0.5));
    m.scale.set(between(0.8, 2.4), between(6, 9), 1);
    m.userData.tilt = between(-0.28, -0.14);
    m.renderOrder = 8;
    scene.add(m);
    shafts.push({ m, u });
  }
  return shafts;
}

/* ---------------------------------------------------------------- */
const surfVS = `
  varying vec3 vW;
  void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const surfFS = `
  uniform float uTime; uniform vec3 uCam; varying vec3 vW;
  void main(){
    vec2 p = vW.xz;
    float r1 = sin(p.x * 1.55 + sin(p.y * 1.3 + uTime * 0.9) * 1.6 + uTime * 1.3);
    float r2 = sin(p.y * 2.05 + sin(p.x * 0.85 - uTime * 0.7) * 1.8 - uTime * 1.05);
    float net = smoothstep(1.28, 1.8, r1 + r2);
    vec3 V = normalize(uCam - vW);
    vec3 c; float a;
    if (!gl_FrontFacing) {
      float up = abs(V.y);
      c = mix(vec3(0.16, 0.44, 0.42), vec3(0.86, 0.98, 0.88), smoothstep(0.35, 0.92, up));
      c += net * vec3(0.4, 0.45, 0.35) * smoothstep(0.2, 0.7, up);
      a = mix(0.95, 0.5, smoothstep(0.4, 0.9, up));
    } else {
      float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0);
      c = mix(vec3(0.2, 0.47, 0.44), vec3(0.8, 0.9, 0.88), fres * 0.85 + 0.08);
      c += net * vec3(0.2, 0.2, 0.16);
      float glint = smoothstep(0.93, 1.0, sin(p.x * 2.6 + p.y * 0.5 + uTime * 0.8 + sin(p.y * 1.7 + uTime) * 1.4));
      c += glint * 0.28;
      a = 0.82 + fres * 0.15;
    }
    gl_FragColor = vec4(pow(c, vec3(2.2)), a);
  }`;

export function buildSurface(scene: THREE.Scene) {
  const u = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() } };
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 140).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: surfVS,
      fragmentShader: surfFS,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  m.position.set(30, SURF, -10);
  m.renderOrder = 10;
  scene.add(m);
  return u;
}

/* ---------------------------------------------------------------- */
const skyFS = `
  uniform float uAir; varying vec3 vP;
  void main(){
    vec3 d = normalize(vP);
    float h = d.y;
    vec3 wLow = vec3(0.05, 0.2, 0.21), wHigh = vec3(0.26, 0.56, 0.52);
    vec3 water = mix(wLow, wHigh, smoothstep(-0.5, 0.7, h));
    vec3 hor = vec3(0.97, 0.92, 0.8), zen = vec3(0.47, 0.72, 0.84);
    vec3 sky = mix(hor, zen, smoothstep(0.0, 0.55, h));
    vec3 sunD = normalize(vec3(0.35, 0.42, -0.84));
    float s = max(dot(d, sunD), 0.0);
    sky += vec3(1.0, 0.85, 0.6) * (pow(s, 12.0) * 0.35 + smoothstep(0.9975, 0.998, s) * 0.8);
    gl_FragColor = vec4(pow(mix(water, sky, uAir), vec3(2.2)), 1.0);
  }`;

export function buildSky(scene: THREE.Scene) {
  const u = { uAir: { value: 0 } };
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(300, 40, 20),
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
      fragmentShader: skyFS,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  m.renderOrder = -10;
  scene.add(m);
  return { mesh: m, u };
}

/* ---------------------------------------------------------------- */
export function buildLand(scene: THREE.Scene) {
  const clouds: THREE.Group[] = [];
  const white = toon(0xfffcf1, { rim: 0.6 });
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group();
    const n = 5 + Math.floor(rnd() * 4);
    for (let k = 0; k < n; k++) {
      const s = between(3, 6.5);
      c.add(part(LOW_SPHERE, white, { s: [s * 1.4, s * 0.8, s], p: [k * 4.2 - n * 2, between(-0.6, 1.8) + (k % 2) * 1.2, between(-1, 1)], line: 0.12, shadow: false }));
    }
    c.position.set(-40 + i * 22 + between(-5, 5), between(26, 44), between(-150, -120));
    scene.add(c);
    clouds.push(c);
  }

  const hillCols = [0x94b79a, 0x7ea58a, 0xa9c4a2];
  for (let i = 0; i < 6; i++) {
    scene.add(
      part(LOW_SPHERE, toon(hillCols[i % 3], { rim: 0.3 }), {
        s: [between(26, 44), between(9, 16), 12],
        p: [-20 + i * 24, SURF - 4, between(-105, -85)],
        line: 0.1,
        shadow: false,
      }),
    );
  }

  const bark = toon(0x6b5238, { rim: 0.3 });
  const leafA = toon(0x88ba6a, { rim: 0.6 });
  const leafB = toon(0xa3cd7a, { rim: 0.6 });
  const strandMat = new THREE.MeshBasicMaterial({ color: 0x86b866 });
  [
    [37, -24, 1.1],
    [60, -23, 1.3],
    [72, -26, 1],
  ].forEach(([x, z, s]) => {
    const tree = new THREE.Group();
    const trunk = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.4, 2.5, 0),
      new THREE.Vector3(-0.2, 5, 0.3),
      new THREE.Vector3(0.3, 6.6, 0),
    ]);
    tree.add(part(new THREE.TubeGeometry(trunk, 20, 0.35, 10), bark, { line: 0.05 }));
    const blobs: [number, number, number, number][] = [
      [0, 7.4, 0, 2.6],
      [-2, 6.6, 0.4, 2],
      [2.1, 6.8, -0.3, 2.1],
      [0.6, 8.6, 0.2, 1.8],
      [-1.2, 8.2, -0.6, 1.6],
    ];
    blobs.forEach(([bx, by, bz, r], i) => {
      tree.add(part(LOW_SPHERE, i % 2 ? leafB : leafA, { s: [r * 1.2, r * 0.85, r], p: [bx, by, bz], line: 0.08 }));
      for (let k = 0; k < 5; k++) {
        const a = rnd() * Math.PI * 2;
        const sx = bx + Math.cos(a) * r * 1.05;
        const sz = bz + Math.sin(a) * r * 0.9;
        const len = between(2.5, 5);
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx, by, sz),
          new THREE.Vector3(sx + Math.cos(a) * 0.4, by - len * 0.5, sz + Math.sin(a) * 0.4),
          new THREE.Vector3(sx + Math.cos(a) * 0.5, by - len, sz + Math.sin(a) * 0.5),
        ]);
        tree.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.05, 5), strandMat));
      }
    });
    tree.position.set(x, floorHeight(x, z) - 0.2, z);
    tree.scale.setScalar(s);
    scene.add(tree);
  });

  // 芦苇 & 香蒲
  const sway: SwayDeform = { kind: "sway", strength: { value: 0.35 } };
  const reedMat = toon(0x6e9656, { rim: 0.5, deform: sway });
  const headMat = toon(0x8b5a36, { rim: 0.4, deform: sway });
  const reedLeaf = extrude(ribbonShape(4.2, 0.08), 0.02, 20);
  for (let i = 0; i < 46; i++) {
    const x = between(44, 66);
    const z = between(-8, -3.2);
    const base = floorHeight(x, z);
    const h = SURF + between(1.5, 4) - base;
    const r = new THREE.Group();
    r.position.set(x, base, z);
    r.add(part(new THREE.CylinderGeometry(0.03, 0.05, h, 6).translate(0, h / 2, 0), reedMat, { line: 0.014, deform: sway, shadow: false }));
    if (rnd() > 0.45) r.add(part(new THREE.CapsuleGeometry(0.1, 0.55, 4, 8).translate(0, h - 0.2, 0), headMat, { line: 0.014, deform: sway, shadow: false }));
    const leaf = part(reedLeaf, reedMat, { s: [1, h / 4.2, 1], r: [0, rnd() * 6, between(-0.2, 0.2)], line: 0.012, deform: sway, shadow: false });
    r.add(leaf);
    scene.add(r);
  }
  return clouds;
}

/* ---------------------------------------------------------------- */
export function buildParticles(scene: THREE.Scene) {
  const nM = 520;
  const mp = new Float32Array(nM * 3);
  for (let i = 0; i < nM; i++) {
    mp.set([between(-10, 66), between(FLOOR, SURF - 0.2), between(-7, 5)], i * 3);
  }
  const mg = new THREE.BufferGeometry();
  mg.setAttribute("position", new THREE.BufferAttribute(mp, 3));
  const motes = new THREE.Points(
    mg,
    new THREE.PointsMaterial({ map: dotTex(), size: 0.07, transparent: true, opacity: 0.55, depthWrite: false, color: 0xeaf7df, blending: THREE.AdditiveBlending }),
  );
  scene.add(motes);

  const nB = 170;
  const bp = new Float32Array(nB * 3);
  const speed = new Float32Array(nB);
  for (let i = 0; i < nB; i++) {
    bp.set([between(-10, 66), between(FLOOR, SURF), between(-6, 3)], i * 3);
    speed[i] = between(0.35, 1.1);
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute("position", new THREE.BufferAttribute(bp, 3));
  const bubbles = new THREE.Points(
    bg,
    new THREE.PointsMaterial({ map: bubbleTex(), size: 0.16, transparent: true, depthWrite: false, opacity: 0.9 }),
  );
  scene.add(bubbles);
  return { motes, bubbles, speed, base: bp.slice() };
}

/* ---------------------------------------------------------------- */
export function buildRipples(scene: THREE.Scene, n = 14) {
  const geo = new THREE.RingGeometry(0.92, 1, 56).rotateX(-Math.PI / 2);
  const rings: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[] = [];
  for (let i = 0; i < n; i++) {
    const r = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xf6fbef, transparent: true, depthWrite: false, opacity: 0 }));
    r.renderOrder = 11;
    r.visible = false;
    scene.add(r);
    rings.push(r);
  }
  return rings;
}
