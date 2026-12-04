import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ARENA_HALF } from "./config";
import { gradientMap, outlineGeometry, outlineProp, outlineWorld, Parts, toonVC } from "./models";
import { rand, TAU } from "./math";

export type ColKind = "mesa" | "rock" | "cactus" | "barrel" | "tower" | "shack" | "wreck" | "barrier" | "fence";

export interface Collider {
  shape: "circle" | "box";
  kind: ColKind;
  x: number;
  z: number;
  r: number;
  hw: number;
  hd: number;
  rot: number;
  cos: number;
  sin: number;
  h: number;
  bound: number;
  alive: boolean;
  destructible: boolean;
  explosive: boolean;
  big: boolean;
  respawn: number;
  inst?: { mesh: THREE.InstancedMesh; outline: THREE.InstancedMesh; index: number; matrix: THREE.Matrix4 };
}

export interface Ramp {
  x: number;
  z: number;
  rot: number;
  len: number;
  width: number;
  height: number;
  dx: number;
  dz: number;
}

export interface Tumble {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  vx: number;
  vz: number;
  spin: number;
}

export interface Arena {
  colliders: Collider[];
  ramps: Ramp[];
  spawns: { x: number; z: number }[];
  tumbleweeds: Tumble[];
  hideProp(c: Collider): void;
  restoreProp(c: Collider): void;
}

const zero = new THREE.Matrix4().makeScale(0, 0, 0);

// ---------------------------------------------------------------- layout (hand designed)
const MESAS: [number, number, number, number][] = [
  [-42, -44, 10, 10],
  [46, 36, 8, 8],
  [-58, 58, 7, 7],
];
const ROCKS: [number, number, number][] = [
  [-18, -22, 2.8], [-60, -10, 3.4], [-22, -62, 3], [20, -10, 2.6], [62, -22, 3.2], [10, -64, 3],
  [-20, 56, 3], [-62, 14, 3], [20, 58, 2.8], [64, 62, 3.5], [64, 8, 3],
  // bike-only gaps: collider surfaces 2.2 m apart (collider r = 0.92 × 2.2 = 2.024 → centres 6.25 m).
  // bike collider Ø1.4 fits; cruiser capsule width 2.4 (visual 2.5 incl. wheels) does not.
  [-35, -14, 2.2], [-35, -7.75, 2.2],
  [14, -34, 2.2], [20.25, -34, 2.2],
  [-6, 48, 2.2], [0.25, 48, 2.2],
];
const SHACKS: [number, number, number, number, number][] = [
  [34, -40, 6, 4.5, 0.12],
  [-38, 30, 5, 4, -0.15],
];
const WRECKS: [number, number, number][] = [
  [26, -24, 0.7], [24, 22, -0.4], [31, 27, 1.2], [-48, -25, -0.4],
];
const BARRIERS: [number, number, number, number][] = [
  [-14, 14, 5, 0.5], [14, 8, 4.5, -0.3], [60, -2, 4.5, Math.PI / 2], [-8, -40, 4, 0],
];
const BARRELS: [number, number][] = [
  [-10, -48], [-8.6, -49.2], [-9.2, -46.6], [50, -34], [51.4, -35.2], [-54, 20], [-55.4, 21.2],
  [30, 48], [31.4, 49.2], [29, 49.6], [-10, 30], [40, 8], [41.2, 9.2],
];
const CACTI: [number, number][] = [
  [-28, -28], [-48, -19], [-8, -60], [26, -56], [58, -44], [40, 0], [56, 18], [10, 40], [-8, 62],
  [-46, 63], [-64, -36], [-26, 20], [36, 64], [18, -50], [-30, -56], [62, 40],
];
const RAMPS: [number, number, number][] = [
  [-24, -40, 0],
  [46, -6, -Math.PI / 2],
  [0, -6, -Math.PI / 2],
  [30, 40, Math.PI],
];
const FENCES: { x: number; z: number; rot: number; n: number }[] = [
  { x: -30, z: 44, rot: 0, n: 6 },
  { x: 50, z: 54, rot: -Math.PI / 4, n: 3 },
  { x: -50, z: -2, rot: Math.PI / 2, n: 4 },
];
const SPAWNS = [
  [-70, -70], [0, -71], [70, -70], [71, 0], [70, 70], [0, 71], [-70, 70], [-71, 0], [-35, -71], [35, 71], [71, -35], [-71, 35],
].map(([x, z]) => ({ x, z }));

// ---------------------------------------------------------------- ground shader (Book of Shaders style value-noise fBm)
function groundMaterial() {
  const mat = new THREE.MeshToonMaterial({ gradientMap, color: "#ffffff" });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying vec3 vWPos;
        float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
        float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }
        vec3 s2l(vec3 c){ return pow(c, vec3(2.2)); }
        vec3 groundColor(vec2 p){
          float n = fbm(p * 0.035);
          float n2 = vnoise(p * 0.55);
          vec3 col = mix(vec3(0.95, 0.70, 0.45), vec3(0.87, 0.58, 0.35), smoothstep(0.32, 0.72, n));
          float rip = sin(dot(p, vec2(0.55, 0.83)) * 2.1 + n * 10.0);
          col *= 1.0 + 0.045 * smoothstep(0.55, 1.0, rip) - 0.03 * smoothstep(0.7, 1.0, -rip);
          col = mix(col, vec3(0.70, 0.45, 0.30), step(0.94, h21(floor(p * 2.3))) * step(0.45, n2) * 0.55);
          // dry wash with cracked mud
          float washZ = 46.0 + sin(p.x * 0.06) * 8.0;
          float wash = 1.0 - smoothstep(3.5, 6.5, abs(p.y - washZ) + n2 * 1.5);
          float cracks = smoothstep(0.035, 0.0, abs(vnoise(p * 0.9) - 0.5));
          col = mix(col, mix(vec3(0.80, 0.53, 0.36), vec3(0.58, 0.36, 0.25), cracks), wash * 0.75);
          // abandoned highway, eroded by drifting sand
          vec2 ro = vec2(-90.0, 40.0);
          vec2 rd = normalize(vec2(1.0, -0.45));
          vec2 rn = vec2(-rd.y, rd.x);
          float dr = abs(dot(p - ro, rn));
          float along = dot(p - ro, rd);
          float road = (1.0 - smoothstep(4.0, 4.6 + n2 * 0.8, dr)) * smoothstep(0.28, 0.5, fbm(p * 0.07 + 3.0));
          vec3 asphalt = vec3(0.40, 0.33, 0.33) * (0.88 + 0.24 * n2);
          col = mix(col, asphalt, road);
          float dash = step(dr, 0.2) * step(0.5, fract(along / 5.0));
          float edge = step(abs(dr - 3.5), 0.12);
          col = mix(col, vec3(1.0, 0.82, 0.28), (dash + edge * 0.6) * road);
          // outside the arena: sun-baked, redder
          float outside = max(abs(p.x), abs(p.y)) - ${ARENA_HALF.toFixed(1)};
          col = mix(col, col * vec3(0.86, 0.68, 0.6), smoothstep(-2.0, 8.0, outside));
          return s2l(col);
        }`,
      )
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = groundColor(vWPos.xz);");
  };
  return mat;
}

// ---------------------------------------------------------------- builders
function placeGeo(parts: Parts, x: number, z: number, rot: number, y = 0) {
  const g = parts.build();
  g.applyMatrix4(new THREE.Matrix4().makeRotationY(-rot).setPosition(x, y, z));
  return g;
}

function mesaParts(r: number, h: number) {
  const p = new Parts();
  const strata = ["#b25f3e", "#d0824f", "#9a4c35", "#c66f45"];
  const layers = 4;
  for (let i = 0; i < layers; i++) {
    const rr = r * (1 - i * 0.07);
    p.cyl(rr * 0.97, rr, h / layers, 9, strata[i % strata.length], [0, h / layers * (i + 0.5), 0], [0, rand(0, TAU), 0]);
  }
  p.cyl(r * 0.78, r * 0.8, 0.3, 9, "#e6a86a", [0, h + 0.15, 0], [0, 0.3, 0]);
  for (let i = 0; i < 4; i++) {
    const a = rand(0, TAU);
    const br = rand(1.2, 2.2);
    p.add(new THREE.DodecahedronGeometry(br, 0), "#a85a3c", [Math.cos(a) * (r + 0.4), br * 0.5, Math.sin(a) * (r + 0.4)], [rand(0, 3), rand(0, 3), 0], [1, 0.7, 1]);
  }
  return p;
}

function rockParts(r: number) {
  const p = new Parts();
  p.add(new THREE.DodecahedronGeometry(r, 0), "#9a5f48", [0, r * 0.62, 0], [rand(0, 3), rand(0, 3), rand(0, 3)], [1, 0.8, 1]);
  p.add(new THREE.DodecahedronGeometry(r * 0.55, 0), "#b8775a", [r * 0.25, r * 1.15, -r * 0.15], [rand(0, 3), rand(0, 3), 0], [1, 0.75, 1]);
  return p;
}

function shackParts(hw: number, hd: number) {
  const p = new Parts();
  p.box(hw * 2, 3.2, hd * 2, "#e8b072", [0, 1.6, 0]);
  p.box(hw * 2 + 0.2, 0.5, hd * 2 + 0.2, "#c98b52", [0, 0.25, 0]);
  p.box(hw * 2 + 0.6, 0.38, hd * 2 + 0.6, "#b4704a", [0, 3.38, 0]);
  p.box(hw * 2 - 1.2, 0.25, hd * 2 - 1.2, "#9a5c3a", [0, 3.66, 0]);
  for (let i = 0; i < 6; i++) p.cyl(0.13, 0.13, 0.9, 6, "#6b3f26", [-hw + 0.6 + i * ((hw * 2 - 1.2) / 5), 3.0, hd + 0.35], [Math.PI / 2, 0, 0]);
  p.box(1.2, 2.1, 0.12, "#5a3322", [hw * 0.25, 1.05, hd + 0.04]);
  p.box(1.0, 0.8, 0.12, "#2a3550", [-hw * 0.5, 1.9, hd + 0.04]);
  p.box(1.2, 0.12, 0.16, "#7a4a2e", [-hw * 0.5, 1.45, hd + 0.06]);
  p.box(0.12, 0.8, 0.12, "#2a3550", [hw + 0.04, 1.9, 0]);
  p.box(0.8, 0.8, 0.8, "#a06c3c", [hw + 0.8, 0.4, -hd + 0.6], [0, 0.3, 0]);
  p.box(1.6, 0.15, 0.9, "#7a4a2e", [hw * 0.25, 2.4, hd + 0.5]);
  return p;
}

function wreckParts() {
  const p = new Parts();
  p.box(4.0, 0.9, 2.0, "#a4583a", [0, 0.55, 0], [0, 0, 0.06]);
  p.box(2.0, 0.7, 1.8, "#8f4a31", [-0.3, 1.3, 0], [0, 0, 0.06]);
  p.box(1.5, 0.45, 1.84, "#3a2a2a", [-0.3, 1.32, 0], [0, 0, 0.06]);
  p.box(0.7, 0.5, 2.04, "#2a1d1a", [0.5, 0.6, 0]);
  p.box(0.6, 0.12, 0.6, "#6e3524", [1.4, 1.02, 0.4]);
  p.box(0.5, 0.12, 0.4, "#c27a4c", [-1.4, 0.98, -0.5]);
  p.cyl(0.5, 0.5, 0.4, 10, "#2a2428", [2.6, 0.2, 1.4]);
  return p;
}

function barrierParts(hw: number) {
  const p = new Parts();
  const n = Math.max(1, Math.round((hw * 2) / 2));
  const seg = (hw * 2) / n;
  for (let i = 0; i < n; i++) {
    const x = -hw + seg * (i + 0.5);
    const c = i % 2 ? "#e2452f" : "#f2efe8";
    p.box(seg - 0.08, 0.6, 0.9, c, [x, 0.3, 0]);
    p.box(seg - 0.08, 0.5, 0.45, c, [x, 0.85, 0]);
  }
  return p;
}

function towerParts() {
  const p = new Parts();
  for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) p.cyl(0.18, 0.22, 8, 6, "#6b4a32", [x, 4, z], [x * 0.03, 0, -z * 0.03]);
  p.box(3.6, 0.2, 0.2, "#6b4a32", [0, 4, 1.6]);
  p.box(3.6, 0.2, 0.2, "#6b4a32", [0, 4, -1.6]);
  p.cyl(2.6, 2.6, 3.6, 12, "#8ba3a8", [0, 9.8, 0]);
  p.cyl(2.7, 2.7, 0.3, 12, "#6c8086", [0, 8.1, 0]);
  p.add(new THREE.ConeGeometry(2.9, 1.6, 12), "#6c8086", [0, 12.4, 0]);
  p.box(0.6, 0.8, 0.1, "#ef3e2c", [0, 10.2, 2.62]);
  return p;
}

function rampParts(len: number, width: number, height: number) {
  const p = new Parts();
  const slope = Math.atan2(height, len);
  const plank = Math.hypot(len, height);
  p.box(plank, 0.3, width, "#a8703f", [0, height / 2, 0], [0, 0, slope]);
  for (let i = 0; i < 3; i++) {
    const t = -0.3 + i * 0.3;
    p.box(0.5, 0.33, width * 0.7, i % 2 ? "#2a2420" : "#ffd23f", [t * len, height / 2 + t * height + 0.02, 0], [0, 0, slope]);
  }
  for (const z of [-width / 2 + 0.2, width / 2 - 0.2]) p.box(0.25, height, 0.25, "#7a4a2a", [len / 2 - 0.2, height / 2, z]);
  p.box(0.25, 0.25, width, "#7a4a2a", [len / 2 - 0.2, height - 0.1, 0]);
  return p;
}

function cactusGeo() {
  const p = new Parts();
  const g = "#3f9a4f";
  p.cyl(0.36, 0.42, 3.0, 8, g, [0, 1.5, 0]);
  p.sphere(0.36, g, [0, 3.0, 0], [1, 1, 1], 8, 6);
  p.cyl(0.2, 0.2, 0.7, 6, g, [0.5, 1.45, 0], [0, 0, Math.PI / 2]);
  p.cyl(0.22, 0.22, 1.0, 6, g, [0.85, 1.9, 0]);
  p.sphere(0.22, g, [0.85, 2.4, 0], [1, 1, 1], 6, 5);
  p.cyl(0.18, 0.18, 0.6, 6, g, [-0.45, 1.1, 0], [0, 0, Math.PI / 2]);
  p.cyl(0.2, 0.2, 0.8, 6, g, [-0.75, 1.45, 0]);
  p.sphere(0.2, g, [-0.75, 1.85, 0], [1, 1, 1], 6, 5);
  p.box(0.08, 2.6, 0.08, "#2f7d3e", [0, 1.4, 0.4]);
  p.sphere(0.13, "#ff7aa8", [0, 3.38, 0], [1, 1, 1], 6, 5);
  return p.build();
}

function fenceGeo() {
  const p = new Parts();
  for (const x of [-1.45, 1.45]) p.cyl(0.1, 0.13, 1.4, 6, "#7a4b2c", [x, 0.7, 0]);
  p.box(3.0, 0.14, 0.09, "#9a6a40", [0, 0.55, 0], [0, 0, 0.03]);
  p.box(3.0, 0.14, 0.09, "#a8784a", [0, 1.05, 0], [0, 0, -0.04]);
  return p.build();
}

function barrelGeo() {
  const p = new Parts();
  p.cyl(0.5, 0.5, 1.15, 12, "#d6362b", [0, 0.575, 0]);
  for (const y of [0.3, 0.85]) p.cyl(0.53, 0.53, 0.12, 12, "#ffd23f", [0, y, 0]);
  p.cyl(0.42, 0.42, 0.05, 12, "#9a2219", [0, 1.17, 0]);
  p.box(0.3, 0.3, 0.06, "#2a1714", [0, 0.6, 0.5]);
  return p.build();
}

function tumbleGeo() {
  const p = new Parts();
  for (let i = 0; i < 4; i++) p.add(new THREE.TorusGeometry(0.55, 0.06, 4, 10), i % 2 ? "#b08a4e" : "#8f6a3a", [0, 0, 0], [rand(0, 3), rand(0, 3), rand(0, 3)]);
  return p.build();
}

// ---------------------------------------------------------------- main
export function buildArena(scene: THREE.Scene): Arena {
  const colliders: Collider[] = [];
  const statics: THREE.BufferGeometry[] = [];

  const circle = (kind: ColKind, x: number, z: number, r: number, h: number, extra: Partial<Collider> = {}): Collider => {
    const c: Collider = { shape: "circle", kind, x, z, r, hw: 0, hd: 0, rot: 0, cos: 1, sin: 0, h, bound: r, alive: true, destructible: false, explosive: false, big: false, respawn: 0, ...extra };
    colliders.push(c);
    return c;
  };
  const box = (kind: ColKind, x: number, z: number, hw: number, hd: number, rot: number, h: number, extra: Partial<Collider> = {}): Collider => {
    const c: Collider = { shape: "box", kind, x, z, r: 0, hw, hd, rot, cos: Math.cos(rot), sin: Math.sin(rot), h, bound: Math.hypot(hw, hd), alive: true, destructible: false, explosive: false, big: false, respawn: 0, ...extra };
    colliders.push(c);
    return c;
  };

  // ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), groundMaterial());
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  for (const [x, z, r, h] of MESAS) {
    statics.push(placeGeo(mesaParts(r, h), x, z, rand(0, TAU)));
    circle("mesa", x, z, r, h, { big: true });
  }
  for (const [x, z, r] of ROCKS) {
    statics.push(placeGeo(rockParts(r), x, z, rand(0, TAU)));
    circle("rock", x, z, r * 0.92, r * 1.4);
  }
  for (const [x, z, hw, hd, rot] of SHACKS) {
    statics.push(placeGeo(shackParts(hw, hd), x, z, rot));
    box("shack", x, z, hw, hd, rot, 3.6, { big: true });
  }
  for (const [x, z, rot] of WRECKS) {
    statics.push(placeGeo(wreckParts(), x, z, rot));
    box("wreck", x, z, 2.0, 1.0, rot, 1.7);
  }
  for (const [x, z, hw, rot] of BARRIERS) {
    statics.push(placeGeo(barrierParts(hw), x, z, rot));
    box("barrier", x, z, hw, 0.45, rot, 1.1);
  }
  statics.push(placeGeo(towerParts(), 52, -58, 0.3));
  circle("tower", 52, -58, 2.6, 12, { big: true });

  const ramps: Ramp[] = RAMPS.map(([x, z, rot]) => {
    const r: Ramp = { x, z, rot, len: 6, width: 4, height: 1.5, dx: Math.cos(rot), dz: Math.sin(rot) };
    statics.push(placeGeo(rampParts(r.len, r.width, r.height), x, z, rot));
    return r;
  });

  // border: rock wall outside the playable square + outer mesas for depth
  const border = new Parts();
  const H = ARENA_HALF;
  for (let side = 0; side < 4; side++) {
    for (let s = -H - 8; s <= H + 8; s += 5.5) {
      for (let row = 0; row < 2; row++) {
        const d = H + 3.2 + row * 5 + rand(-0.8, 0.8);
        const t = s + rand(-1.5, 1.5) + row * 2.5;
        const x = side === 0 ? t : side === 1 ? d : side === 2 ? -t : -d;
        const z = side === 0 ? -d : side === 1 ? t : side === 2 ? d : -t;
        const r = rand(2.8, 4.6) + row * 1.2;
        border.add(new THREE.DodecahedronGeometry(r, 0), row ? "#a45a3e" : "#b7684a", [x, r * 0.55, z], [rand(0, 3), rand(0, 3), rand(0, 3)], [1, 0.75 + row * 0.25, 1]);
      }
    }
  }
  statics.push(border.build());
  const outer: [number, number, number, number][] = [
    [-115, -95, 14, 16], [108, -104, 12, 14], [124, 18, 15, 12], [-126, 8, 13, 14], [-92, 118, 12, 12], [98, 112, 14, 15], [0, -128, 12, 13], [12, 128, 13, 12],
  ];
  for (const [x, z, r, h] of outer) statics.push(placeGeo(mesaParts(r, h), x, z, rand(0, TAU)));

  // decor: grass tufts, pebbles, bleached skulls (no collision)
  const decor = new Parts();
  const blocked = (x: number, z: number) => colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.bound + 2) || ramps.some((r) => Math.hypot(r.x - x, r.z - z) < 5);
  for (let i = 0; i < 120; i++) {
    const x = rand(-H + 3, H - 3);
    const z = rand(-H + 3, H - 3);
    if (blocked(x, z)) continue;
    if (i % 3 === 0) decor.add(new THREE.DodecahedronGeometry(rand(0.25, 0.5), 0), "#a8694c", [x, 0.12, z], [rand(0, 3), rand(0, 3), 0], [1, 0.6, 1]);
    else {
      for (let k = 0; k < 3; k++) decor.add(new THREE.ConeGeometry(0.12, rand(0.5, 0.9), 4), k % 2 ? "#c9b25a" : "#a9a04a", [x + rand(-0.3, 0.3), 0.3, z + rand(-0.3, 0.3)], [rand(-0.4, 0.4), 0, rand(-0.4, 0.4)]);
    }
  }
  for (const [x, z] of [[-30, 8], [36, -8], [6, 58], [-56, -50]]) {
    decor.box(0.6, 0.45, 0.5, "#f3ead6", [x, 0.22, z]);
    decor.box(0.18, 0.18, 0.9, "#f3ead6", [x - 0.1, 0.35, z], [0, 0, 0]);
    decor.box(0.12, 0.12, 0.12, "#3a2a24", [x + 0.31, 0.3, z + 0.12]);
    decor.box(0.12, 0.12, 0.12, "#3a2a24", [x + 0.31, 0.3, z - 0.12]);
  }
  const decorMesh = new THREE.Mesh(decor.build(), toonVC);
  decorMesh.receiveShadow = true;
  scene.add(decorMesh);

  const staticGeo = mergeGeometries(statics, false)!;
  statics.forEach((g) => g.dispose());
  const staticMesh = new THREE.Mesh(staticGeo, toonVC);
  staticMesh.castShadow = true;
  staticMesh.receiveShadow = true;
  scene.add(staticMesh);
  scene.add(new THREE.Mesh(outlineGeometry(staticGeo), outlineWorld));

  // ---------------- destructible instanced props
  const dummy = new THREE.Object3D();
  const makeInst = (geo: THREE.BufferGeometry, count: number) => {
    const mesh = new THREE.InstancedMesh(geo, toonVC, count);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const outline = new THREE.InstancedMesh(outlineGeometry(geo), outlineProp, count);
    scene.add(mesh, outline);
    return { mesh, outline };
  };
  const register = (inst: { mesh: THREE.InstancedMesh; outline: THREE.InstancedMesh }, index: number, x: number, z: number, rot: number, c: Collider) => {
    dummy.position.set(x, 0, z);
    dummy.rotation.set(0, -rot, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    const m = dummy.matrix.clone();
    inst.mesh.setMatrixAt(index, m);
    inst.outline.setMatrixAt(index, m);
    c.inst = { mesh: inst.mesh, outline: inst.outline, index, matrix: m };
  };

  const cactusInst = makeInst(cactusGeo(), CACTI.length);
  CACTI.forEach(([x, z], i) => {
    const rot = rand(0, TAU);
    register(cactusInst, i, x, z, rot, circle("cactus", x, z, 0.75, 3, { destructible: true }));
  });
  const barrelInst = makeInst(barrelGeo(), BARRELS.length);
  BARRELS.forEach(([x, z], i) => register(barrelInst, i, x, z, rand(0, TAU), circle("barrel", x, z, 0.58, 1.2, { destructible: true, explosive: true })));
  const fenceCount = FENCES.reduce((a, f) => a + f.n, 0);
  const fenceInst = makeInst(fenceGeo(), fenceCount);
  let fi = 0;
  for (const f of FENCES) {
    const dx = Math.cos(f.rot);
    const dz = Math.sin(f.rot);
    for (let i = 0; i < f.n; i++) {
      const x = f.x + dx * 3 * (i + 0.5);
      const z = f.z + dz * 3 * (i + 0.5);
      register(fenceInst, fi++, x, z, f.rot, box("fence", x, z, 1.5, 0.22, f.rot, 1.4, { destructible: true }));
    }
  }
  for (const inst of [cactusInst, barrelInst, fenceInst]) {
    inst.mesh.instanceMatrix.needsUpdate = true;
    inst.outline.instanceMatrix.needsUpdate = true;
  }

  // ---------------- tumbleweeds
  const tg = tumbleGeo();
  const tumbleweeds: Tumble[] = [];
  for (let i = 0; i < 6; i++) {
    const mesh = new THREE.Mesh(tg, toonVC);
    mesh.castShadow = true;
    scene.add(mesh);
    tumbleweeds.push({ mesh, x: rand(-H, H), z: rand(-H, H), vx: rand(2.5, 4.5), vz: rand(0.6, 1.8), spin: 0 });
  }

  const setProp = (c: Collider, m: THREE.Matrix4) => {
    if (!c.inst) return;
    c.inst.mesh.setMatrixAt(c.inst.index, m);
    c.inst.outline.setMatrixAt(c.inst.index, m);
    c.inst.mesh.instanceMatrix.needsUpdate = true;
    c.inst.outline.instanceMatrix.needsUpdate = true;
  };

  return {
    colliders,
    ramps,
    spawns: SPAWNS,
    tumbleweeds,
    hideProp: (c) => setProp(c, zero),
    restoreProp: (c) => c.inst && setProp(c, c.inst.matrix),
  };
}
