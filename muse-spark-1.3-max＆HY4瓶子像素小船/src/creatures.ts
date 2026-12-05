import * as THREE from 'three';
import { VoxelChunk, jitter, mulberry32, dummy } from './voxel';
import { WATER_Y } from './world';

/* ============================================================
   Living things inside the bottle + sky dome, stars, motes.
   ============================================================ */

const rng = mulberry32(5511);

/* ---------------- clouds ---------------- */

export interface Cloud {
  group: THREE.Group;
  speed: number;
  baseY: number;
  phase: number;
}

export function buildClouds(): { clouds: Cloud[]; voxelCount: number } {
  const defs = [
    { x: -3.2, y: 9.6, z: -1.2, s: 1.0, speed: 0.32 },
    { x: 0.6, y: 10.2, z: 1.3, s: 0.75, speed: 0.42 },
    { x: 3.1, y: 9.4, z: -0.6, s: 0.9, speed: 0.36 },
  ];
  const clouds: Cloud[] = [];
  let n = 0;
  for (const d of defs) {
    const c = new VoxelChunk();
    const S = 0.34 * d.s;
    const puffs: Array<[number, number, number, number]> = [
      [0, 0, 0, 1.15], [0.9, -0.12, 0.25, 0.8], [-0.9, -0.14, -0.2, 0.85], [0.15, 0.42, -0.3, 0.7],
    ];
    for (const [px, py, pz, pr] of puffs) {
      c.blob(px * d.s, py * d.s, pz * d.s, pr * d.s, pr * 0.62 * d.s, pr * 0.8 * d.s, S,
        (_x, y) => (y < py * d.s - 0.1 ? jitter(0xb9c4d0, 0.05, rng) : jitter(0xf4f6f8, 0.04, rng)));
    }
    const g = new THREE.Group();
    g.add(c.build(S, { roughness: 1 }));
    g.position.set(d.x, d.y, d.z);
    clouds.push({ group: g, speed: d.speed, baseY: d.y, phase: rng() * 6 });
    n += c.count;
  }
  return { clouds, voxelCount: n };
}

/* ---------------- gulls ---------------- */

export interface GullParams {
  cx: number; cz: number; rx: number; rz: number; y: number;
  speed: number; phase: number; flap: number; bob: number;
}

export class Gull {
  group = new THREE.Group();
  wingL = new THREE.Group();
  wingR = new THREE.Group();
  params: GullParams;

  constructor(params: GullParams) {
    this.params = params;
    const body = new VoxelChunk();
    body.add(0, 0, 0, 0xf4f6f8);
    body.add(0.28, 0.02, 0, 0xffffff);
    body.add(0.5, 0.08, 0, 0xffffff); // head
    body.add(0.68, 0.06, 0, 0xe8862e); // beak
    body.add(-0.26, 0.04, 0, 0xd8dde2); // tail
    body.add(0, -0.18, 0, 0xe8ecef);
    const bodyMesh = body.build(0.24, { roughness: 0.9 });
    this.group.add(bodyMesh);
    const wingGeo = new VoxelChunk();
    wingGeo.add(0.3, 0, 0, 0xe8ecef);
    wingGeo.add(0.6, 0.02, 0, 0xd8dde2);
    wingGeo.add(0.9, 0.06, 0, 0x9aa4ac);
    // nested pivots: outer flaps about body-forward X, inner yaws span to ±Z
    const innerL = new THREE.Group();
    innerL.rotation.y = -Math.PI / 2;
    innerL.add(wingGeo.build(0.22, { roughness: 0.9 }));
    this.wingL.add(innerL);
    const innerR = new THREE.Group();
    innerR.rotation.y = Math.PI / 2;
    innerR.add(wingGeo.build(0.22, { roughness: 0.9 }));
    this.wingR.add(innerR);
    this.wingL.position.set(0, 0.08, 0.1);
    this.wingR.position.set(0, 0.08, -0.1);
    this.group.add(this.wingL, this.wingR);
    this.group.scale.setScalar(0.9);
  }

  update(t: number, wind: number) {
    const p = this.params;
    const a = t * p.speed * (0.7 + wind * 0.7) + p.phase;
    const x = p.cx + Math.cos(a) * p.rx;
    const z = p.cz + Math.sin(a) * p.rz;
    const y = p.y + Math.sin(t * 0.9 + p.phase) * p.bob;
    // velocity → heading (body faces +X)
    // true velocity includes the (possibly negative) orbital speed
    const dx = -Math.sin(a) * p.rx * p.speed;
    const dz = Math.cos(a) * p.rz * p.speed;
    this.group.position.set(x, y, z);
    this.group.rotation.y = Math.atan2(-dz, dx);
    this.group.rotation.z = THREE.MathUtils.clamp(-Math.cos(a) * 0.22, -0.3, 0.3);
    const flap = Math.sin(t * p.flap + p.phase * 3) * 0.7 - 0.08;
    this.wingL.rotation.x = flap;
    this.wingR.rotation.x = -flap;
  }
}

export function buildPerchedGull(x: number, y: number, z: number, yaw: number): THREE.Group {
  const g = new THREE.Group();
  const c = new VoxelChunk();
  c.add(0, 0, 0, 0xf4f6f8);
  c.add(0, 0.22, 0, 0xffffff);
  c.add(0.2, 0.26, 0, 0xe8862e);
  c.add(-0.18, 0.05, 0.12, 0xd8dde2);
  c.add(-0.18, 0.05, -0.12, 0xd8dde2);
  g.add(c.build(0.22, { roughness: 0.9 }));
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  return g;
}

/* ---------------- fish school ---------------- */

export class FishSchool {
  mesh: THREE.InstancedMesh;
  n: number;
  seeds: Float32Array;
  visible = true;

  constructor(n = 14) {
    this.n = n;
    const geo = new THREE.BoxGeometry(0.3, 0.17, 0.13);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.35 });
    this.mesh = new THREE.InstancedMesh(geo, mat, n * 2);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.seeds = new Float32Array(n * 4);
    const palette = [0xff9a3c, 0xffd23c, 0xff9a3c, 0xc0d6e8, 0xff6e5e];
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      this.seeds[i * 4] = (rng() - 0.5) * 3.2;      // along-school offset
      this.seeds[i * 4 + 1] = (rng() - 0.5) * 1.6;  // lateral
      this.seeds[i * 4 + 2] = (rng() - 0.5) * 0.7;  // vertical
      this.seeds[i * 4 + 3] = rng() * Math.PI * 2;  // wiggle phase
      c.set(palette[i % palette.length]);
      this.mesh.setColorAt(i * 2, c);
      this.mesh.setColorAt(i * 2 + 1, c.clone().multiplyScalar(0.8));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  update(t: number) {
    const cx = -1.2 + 2.4 * Math.sin(t * 0.13);
    const cz = 1.3 + 1.7 * Math.sin(t * 0.19 + 1.0);
    const cy = WATER_Y - 1.2 + 0.35 * Math.sin(t * 0.45);
    // school velocity (analytic derivative)
    const vx = 2.4 * 0.13 * Math.cos(t * 0.13);
    const vz = 1.7 * 0.19 * Math.cos(t * 0.19 + 1.0);
    const yaw = Math.atan2(-vz, vx);
    for (let i = 0; i < this.n; i++) {
      const ox = this.seeds[i * 4], oy = this.seeds[i * 4 + 2], oz = this.seeds[i * 4 + 1];
      const ph = this.seeds[i * 4 + 3];
      // offsets in school frame (heading yaw)
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const wx = cx + ox * cosY + oz * sinY;
      const wz = cz - ox * sinY + oz * cosY;
      const wig = Math.sin(t * 6 + ph) * 0.08;
      dummy.position.set(wx, cy + oy + Math.sin(t * 1.4 + ph) * 0.08, wz + wig);
      dummy.rotation.set(0, yaw + Math.sin(t * 6 + ph) * 0.18, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i * 2, dummy.matrix);
      // tail fin
      dummy.position.set(wx - Math.cos(yaw) * 0.22, cy + oy, wz + Math.sin(yaw) * 0.22 + wig * 1.6);
      dummy.rotation.set(0, yaw + Math.sin(t * 6 + ph - 0.7) * 0.5, 0);
      dummy.scale.set(0.55, 0.9, 0.4);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i * 2 + 1, dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/* ---------------- dolphins ---------------- */

export class Dolphin {
  group = new THREE.Group();
  params: { cx: number; cz: number; rx: number; rz: number; speed: number; phase: number; jump: number };
  wasAbove = false;
  onBreach: ((x: number, z: number, entering: boolean) => void) | null = null;

  constructor(params: Dolphin['params']) {
    this.params = params;
    const c = new VoxelChunk();
    const S = 0.3;
    // body along X, nose +X
    c.add(0.75, 0, 0, jitter(0x5b7fa6, 0.04, rng));
    c.add(0.45, 0.05, 0, jitter(0x5b7fa6, 0.04, rng));
    c.add(0.15, 0.08, 0, jitter(0x5b7fa6, 0.04, rng));
    c.add(-0.15, 0.05, 0, jitter(0x55789e, 0.04, rng));
    c.add(-0.45, -0.02, 0, jitter(0x55789e, 0.04, rng));
    c.add(-0.7, -0.1, 0, jitter(0x4d7096, 0.04, rng));
    // belly
    c.add(0.45, -0.22, 0, 0xdfe8ee);
    c.add(0.15, -0.2, 0, 0xdfe8ee);
    c.add(-0.15, -0.2, 0, 0xd8e2e8);
    // dorsal + flippers + flukes
    c.add(-0.05, 0.36, 0, 0x4d7096);
    c.add(-0.15, 0.55, 0, 0x476b92);
    c.add(0.25, -0.15, 0.3, 0x4d7096);
    c.add(0.25, -0.15, -0.3, 0x4d7096);
    c.add(-0.95, -0.12, 0.14, 0x476b92);
    c.add(-0.95, -0.12, -0.14, 0x476b92);
    // eyes
    c.add(0.62, 0.1, 0.16, 0x14181d);
    c.add(0.62, 0.1, -0.16, 0x14181d);
    this.group.add(c.build(S, { roughness: 0.55 }));
  }

  update(t: number) {
    const p = this.params;
    const a = t * p.speed + p.phase;
    const x = p.cx + Math.cos(a) * p.rx;
    const z = p.cz + Math.sin(a * 2) * 0.5 * p.rz;
    const lift = Math.pow(Math.max(0, Math.sin(a + 1.2)), 3);
    const y = WATER_Y - 0.75 + lift * p.jump;
    // velocity for orientation
    const e = 0.03;
    const a2 = a + e;
    const x2 = p.cx + Math.cos(a2) * p.rx;
    const z2 = p.cz + Math.sin(a2 * 2) * 0.5 * p.rz;
    const lift2 = Math.pow(Math.max(0, Math.sin(a2 + 1.2)), 3);
    const y2 = WATER_Y - 0.75 + lift2 * p.jump;
    const vx = (x2 - x) / e, vy = (y2 - y) / e, vz = (z2 - z) / e;
    this.group.position.set(x, y, z);
    this.group.rotation.order = 'YZX';
    this.group.rotation.y = Math.atan2(-vz, vx);
    const vh = Math.hypot(vx, vz);
    this.group.rotation.z = THREE.MathUtils.clamp(Math.atan2(vy, vh) * 0.75, -0.9, 0.9);
    this.group.rotation.x = THREE.MathUtils.clamp(Math.sin(a * 2) * 0.2, -0.3, 0.3);
    const above = y > WATER_Y + 0.15;
    if (above !== this.wasAbove && this.onBreach) this.onBreach(x, z, !above);
    this.wasAbove = above;
  }
}

/* ---------------- turtle ---------------- */

export class Turtle {
  group = new THREE.Group();
  flippers: THREE.Mesh[] = [];
  head!: THREE.Mesh;
  phase: number;

  constructor(phase = 0) {
    this.phase = phase;
    const mat = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
    const shell = new VoxelChunk();
    shell.blob(0, 0, 0, 0.5, 0.28, 0.4, 0.2, (x, y, z) => {
      void x; void z;
      return y > 0.05 ? jitter(0x5a6b3c, 0.05, rng) : jitter(0x8a9a5a, 0.05, rng);
    });
    this.group.add(shell.build(0.2, { roughness: 0.85 }));
    const mkFlipper = (x: number, z: number, s: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, -0.08, z);
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.34 * s, 0.08, 0.2), mat(0x4d5c33));
      f.position.x = 0.2 * s;
      pivot.add(f);
      pivot.rotation.y = z > 0 ? -0.5 : 0.5;
      this.group.add(pivot);
      this.flippers.push(f);
      f.userData.pivot = pivot;
    };
    mkFlipper(0.25, 0.35, 1); mkFlipper(0.25, -0.35, 1);
    mkFlipper(-0.35, 0.3, 0.7); mkFlipper(-0.35, -0.3, 0.7);
    this.head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.16), mat(0x5a6b3c));
    this.head.position.set(0.62, -0.02, 0);
    this.group.add(this.head);
  }

  update(t: number) {
    const a = t * 0.16 + this.phase;
    const x = 6.4 + Math.cos(a) * 2.6;
    const z = Math.sin(a) * 2.6;
    const y = WATER_Y - 0.12 + Math.sin(t * 1.1) * 0.05;
    const dx = -Math.sin(a) * 2.6, dz = Math.cos(a) * 2.6;
    this.group.position.set(x, y, z);
    this.group.rotation.y = Math.atan2(-dz, dx);
    this.flippers.forEach((f, i) => {
      const pivot = f.userData.pivot as THREE.Group;
      pivot.rotation.z = Math.sin(t * 3.2 + (i % 2) * Math.PI) * 0.45;
    });
    this.head.position.y = -0.02 + Math.max(0, Math.sin(t * 0.7)) * 0.14;
  }
}

/* ---------------- particles in the air: spindrift / dust / stars ---------------- */

export function buildSpindrift(n = 220): { points: THREE.Points; mat: THREE.PointsMaterial; pos: Float32Array } {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (rng() - 0.5) * 18;
    pos[i * 3 + 1] = WATER_Y + 0.25 + rng() * 1.1;
    pos[i * 3 + 2] = (rng() - 0.5) * 9;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xeaf6fb, size: 0.13, transparent: true, opacity: 0,
    depthWrite: false, sizeAttenuation: true,
  });
  const points = new THREE.Points(g, mat);
  points.frustumCulled = false;
  points.renderOrder = 7;
  return { points, mat, pos };
}

export function buildDust(n = 130): THREE.Points {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (rng() - 0.5) * 30;
    pos[i * 3 + 1] = rng() * 15;
    pos[i * 3 + 2] = (rng() - 0.5) * 22;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({
    color: 0xfff2d8, size: 0.07, transparent: true, opacity: 0.4,
    depthWrite: false, sizeAttenuation: true,
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}

export function buildStars(n = 520): { points: THREE.Points; mat: THREE.PointsMaterial } {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const e = Math.asin(rng() * 0.96 + 0.04);
    const r = 132;
    pos[i * 3] = Math.cos(a) * Math.cos(e) * r;
    pos[i * 3 + 1] = Math.sin(e) * r;
    pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xcfe0ff, size: 1.6, sizeAttenuation: false,
    transparent: true, opacity: 0, depthWrite: false, fog: false,
  });
  const points = new THREE.Points(g, mat);
  points.frustumCulled = false;
  return { points, mat };
}

export interface SkyDome {
  mesh: THREE.Mesh;
  uniforms: { [k: string]: THREE.IUniform };
}

export function buildDome(): SkyDome {
  const uniforms = {
    topColor: { value: new THREE.Color(0x27436b) },
    midColor: { value: new THREE.Color(0x8fb4d8) },
    botColor: { value: new THREE.Color(0x1a2230) },
    flash: { value: 0 },
    lightDir: { value: new THREE.Vector3(0.6, 0.6, 0.4).normalize() },
    isNight: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 topColor; uniform vec3 midColor; uniform vec3 botColor;
      uniform float flash; uniform vec3 lightDir; uniform float isNight;
      varying vec3 vPos;
      void main() {
        vec3 dir = normalize(vPos);
        float h = dir.y; // -1..1
        vec3 c = h > 0.12
          ? mix(midColor, topColor, smoothstep(0.12, 0.75, h))
          : mix(botColor, midColor, smoothstep(-0.25, 0.12, h));
        // soft warm band near the horizon
        float horizon = max(0.0, 1.0 - abs(h - 0.03) * 6.0);
        c += midColor * 0.12 * horizon;
        // sun / moon disc with a wide atmospheric halo
        float d = distance(dir, normalize(lightDir));
        float disc = 1.0 - smoothstep(0.022, 0.034, d);
        float halo = exp(-d * 9.0) * 0.55 + exp(-d * 2.4) * 0.12;
        vec3 lit = mix(vec3(1.0, 0.93, 0.76), vec3(0.78, 0.86, 1.0), isNight);
        c += lit * (disc * 0.85 + halo * (1.0 - isNight * 0.45));
        c += vec3(0.9, 0.95, 1.0) * flash * 0.55;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 16), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}
