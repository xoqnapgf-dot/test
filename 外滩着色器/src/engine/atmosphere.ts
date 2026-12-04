import * as THREE from "three";
import {
  SKY_VERT, SKY_FRAG, STAR_VERT, STAR_FRAG, CLOUD_VERT, CLOUD_FRAG, DUST_VERT, DUST_FRAG, WATER_VERT, POINT_FRAG,
} from "./shaders";
import { mulberry32 } from "./math";
import { BOUNDS, isWater } from "./geo";

const premul = {
  transparent: true,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
} as const;

export function buildSky(u: Record<string, THREE.IUniform>) {
  const geo = new THREE.SphereGeometry(1000, 48, 24);
  const mat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    uniforms: u,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

export function buildStars(u: Record<string, THREE.IUniform>) {
  const rnd = mulberry32(8);
  const N = 3200;
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const y = rnd() * 0.98 + 0.02;
    const th = rnd() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    pos[i * 3] = Math.cos(th) * r * 950;
    pos[i * 3 + 1] = y * 950;
    pos[i * 3 + 2] = Math.sin(th) * r * 950;
    seed[i] = rnd() * 100;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({ vertexShader: STAR_VERT, fragmentShader: STAR_FRAG, uniforms: u, ...premul, depthWrite: false, depthTest: false });
  const p = new THREE.Points(g, mat);
  p.renderOrder = -9;
  p.frustumCulled = false;
  return p;
}

export function buildClouds(u: Record<string, THREE.IUniform>, quality: number) {
  const rnd = mulberry32(21);
  const clusters = 20;
  const pos: number[] = [];
  const cen: number[] = [];
  const seed: number[] = [];
  for (let c = 0; c < clusters; c++) {
    const cx = (rnd() - 0.5) * 1700;
    const cz = -650 + rnd() * 1100;
    const cy = 150 + rnd() * 110;
    const sx = 40 + rnd() * 70;
    const sy = 8 + rnd() * 12;
    const sz = 25 + rnd() * 40;
    const lobes = 4 + Math.floor(rnd() * 4);
    for (let l = 0; l < lobes; l++) {
      const lx = cx + (rnd() - 0.5) * sx * 1.4;
      const ly = cy + rnd() * sy;
      const lz = cz + (rnd() - 0.5) * sz;
      const n = Math.round((60 + rnd() * 70) * quality);
      for (let i = 0; i < n; i++) {
        const g1 = rnd() + rnd() + rnd() - 1.5;
        const g2 = rnd() + rnd() + rnd() - 1.5;
        const g3 = rnd() + rnd() + rnd() - 1.5;
        pos.push(lx + g1 * sx * 0.55, ly + Math.abs(g2) * sy * 0.9, lz + g3 * sz * 0.5);
        cen.push(cx, cy, cz);
        seed.push(rnd() * 100);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aCenter", new THREE.Float32BufferAttribute(cen, 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5000);
  const mat = new THREE.ShaderMaterial({ vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, uniforms: u, ...premul, depthWrite: false });
  const p = new THREE.Points(g, mat);
  p.renderOrder = -8;
  p.frustumCulled = false;
  return p;
}

export function buildDust(u: Record<string, THREE.IUniform>, quality: number) {
  const rnd = mulberry32(5);
  const N = Math.round(7000 * quality);
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rnd() - 0.5) * 480;
    pos[i * 3 + 1] = Math.pow(rnd(), 1.6) * 130 + 1;
    pos[i * 3 + 2] = BOUNDS.z0 + rnd() * (BOUNDS.z1 - BOUNDS.z0);
    seed[i] = rnd() * 100;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5000);
  const mat = new THREE.ShaderMaterial({ vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, uniforms: u, ...premul, depthWrite: false });
  const p = new THREE.Points(g, mat);
  p.renderOrder = 9;
  p.frustumCulled = false;
  return p;
}

export function buildWater(u: Record<string, THREE.IUniform>, quality: number) {
  const rnd = mulberry32(3);
  const sp = 0.95 / Math.sqrt(quality);
  const pos: number[] = [];
  const seed: number[] = [];
  for (let z = BOUNDS.z0; z < BOUNDS.z1; z += sp) {
    for (let x = BOUNDS.x0; x < BOUNDS.x1; x += sp) {
      const px = x + (rnd() - 0.5) * sp * 0.9;
      const pz = z + (rnd() - 0.5) * sp * 0.9;
      if (!isWater(px, pz)) continue;
      const ex = Math.min(px - BOUNDS.x0, BOUNDS.x1 - px);
      const ez = Math.min(pz - BOUNDS.z0, BOUNDS.z1 - pz);
      if (rnd() * 40 > Math.min(ex, ez)) continue;
      pos.push(px, -0.5, pz);
      seed.push(rnd() * 100);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  g.computeBoundingSphere();
  const mat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: POINT_FRAG,
    uniforms: { ...u, uSize: { value: 0.42 } },
    ...premul,
    depthWrite: false,
  });
  const p = new THREE.Points(g, mat);
  p.renderOrder = 1;
  p.frustumCulled = false;
  return { points: p, count: pos.length / 3 };
}
