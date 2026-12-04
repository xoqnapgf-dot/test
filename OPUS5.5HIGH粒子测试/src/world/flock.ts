import * as THREE from "three";
import { mulberry32 } from "./math";
import { ATMOS, NOISE } from "./glsl";
import { shared } from "./uniforms";
import type { HeightFn } from "./terrain";

/** 天鳐几何：沿体长逐行、沿翼展逐列的网格，翼尖后掠，附细长尾鞭 */
function mantaGeometry() {
  const rows = 16, cols = 24;
  const P: number[] = [], UV: number[] = [], E: number[] = [], T: number[] = [], I: number[] = [];
  const idx = (j: number, i: number) => j * (cols + 1) + i;
  for (let j = 0; j <= rows; j++) {
    const z = -1 + (2 * j) / rows; // -1 鼻端 → 1 尾部
    const t = (z + 1) / 2;
    const hw = 1.3 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.85) + 0.02;
    for (let i = 0; i <= cols; i++) {
      const u = -1 + (2 * i) / cols;
      const x = u * hw;
      const zz = z * 0.8 + 0.38 * u * u * hw;
      const y = 0.08 * (1 - u * u) * Math.sin(Math.PI * t);
      P.push(x, y, zz);
      UV.push(u, z);
      E.push(Math.abs(u));
      T.push(0);
    }
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = idx(j, i), b = idx(j, i + 1), c = idx(j + 1, i), d = idx(j + 1, i + 1);
      I.push(a, c, b, b, c, d);
    }
  // 尾鞭
  const base = (rows + 1) * (cols + 1);
  const tailSeg = 10;
  for (let k = 0; k <= tailSeg; k++) {
    const z = 0.8 + (k / tailSeg) * 1.8;
    const w = 0.035 * (1 - k / tailSeg) + 0.005;
    P.push(-w, 0, z, w, 0, z);
    UV.push(-0.02, 1 + k / tailSeg, 0.02, 1 + k / tailSeg);
    E.push(0, 0);
    T.push(k / tailSeg, k / tailSeg);
  }
  for (let k = 0; k < tailSeg; k++) {
    const a = base + k * 2;
    I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("aUV", new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute("aEdge", new THREE.Float32BufferAttribute(E, 1));
  g.setAttribute("aTail", new THREE.Float32BufferAttribute(T, 1));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}

export class Flock {
  mesh: THREE.InstancedMesh;
  private n: number;
  private pos: THREE.Vector3[] = [];
  private vel: THREE.Vector3[] = [];
  private bank: number[] = [];
  private scale: number[] = [];
  private group: number[] = [];
  private heightFn: HeightFn;
  private tmp = new THREE.Vector3();
  private m = new THREE.Matrix4();
  vortex = 0;
  scare = new THREE.Vector4(0, 0, 0, -100);

  constructor(heightFn: HeightFn, n = 120) {
    this.n = n;
    this.heightFn = heightFn;
    const rng = mulberry32(3131);
    const phases = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2;
      const r = 25 + rng() * 40;
      this.pos.push(new THREE.Vector3(Math.cos(a) * r, 22 + rng() * 18, Math.sin(a) * r));
      this.vel.push(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(7));
      this.bank.push(0);
      this.scale.push(0.9 + Math.pow(rng(), 2) * 1.4);
      this.group.push(i % 3);
      phases[i] = rng() * 100;
    }
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: MANTA_VS,
      fragmentShader: MANTA_FS,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.InstancedMesh(mantaGeometry(), mat, n);
    this.mesh.geometry.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
    this.mesh.frustumCulled = false;
    this.update(0.016, 0);
  }

  update(dtIn: number, t: number) {
    const dt = Math.min(dtIn, 0.05);
    const n = this.n;
    const sep = new THREE.Vector3(), ali = new THREE.Vector3(), coh = new THREE.Vector3();
    const steer = new THREE.Vector3();
    const goal = new THREE.Vector3();
    const tmp = this.tmp;
    for (let i = 0; i < n; i++) {
      const p = this.pos[i];
      const v = this.vel[i];
      sep.set(0, 0, 0); ali.set(0, 0, 0); coh.set(0, 0, 0);
      let cn = 0;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        tmp.subVectors(p, this.pos[j]);
        const d2 = tmp.lengthSq();
        if (d2 < 100) {
          if (d2 < 9) sep.addScaledVector(tmp, 1 / Math.max(d2, 0.1));
          ali.add(this.vel[j]);
          coh.add(this.pos[j]);
          cn++;
        }
      }
      steer.set(0, 0, 0);
      if (cn > 0) {
        ali.divideScalar(cn).sub(v).multiplyScalar(0.9);
        coh.divideScalar(cn).sub(p).multiplyScalar(0.35);
        steer.add(ali).add(coh);
      }
      steer.addScaledVector(sep, 6.0);
      // 每组追随自己的游走目标 → 群体时分时合
      const g = this.group[i];
      const ph = t * (0.07 + g * 0.018) + g * 2.1;
      const R = 34 + 16 * Math.sin(t * 0.05 + g);
      goal.set(Math.cos(ph) * R, 30 + 9 * Math.sin(t * 0.11 + g * 1.7), Math.sin(ph) * R);
      steer.addScaledVector(tmp.subVectors(goal, p), 0.06);
      // 盛放：环绕树冠的涡旋
      if (this.vortex > 0.001) {
        const r = Math.hypot(p.x, p.z) + 0.001;
        const tang = tmp.set(-p.z / r, 0, p.x / r);
        steer.addScaledVector(tang, 9 * this.vortex);
        steer.x += (-p.x / r) * (r - 20) * 0.35 * this.vortex;
        steer.z += (-p.z / r) * (r - 20) * 0.35 * this.vortex;
        steer.y += (26 - p.y) * 0.3 * this.vortex;
      }
      // 涟漪惊扰
      const age = t - this.scare.w;
      if (age >= 0 && age < 2.5) {
        tmp.set(p.x - this.scare.x, 0, p.z - this.scare.z);
        const d = tmp.length();
        if (d < 30) steer.addScaledVector(tmp.normalize(), (1 - d / 30) * 30 * (1 - age / 2.5)).y += 6 * (1 - age / 2.5);
      }
      // 边界：离地高度、最大高度、半径、避开树冠核心
      const ground = this.heightFn(p.x, p.z);
      if (p.y < ground + 12) steer.y += (ground + 12 - p.y) * 1.5;
      if (p.y > 58) steer.y -= (p.y - 58) * 1.2;
      const rr = Math.hypot(p.x, p.z);
      if (rr > 110) { steer.x -= (p.x / rr) * (rr - 110) * 0.5; steer.z -= (p.z / rr) * (rr - 110) * 0.5; }
      if (rr < 14 && p.y < 34) { steer.x += (p.x / (rr + 0.01)) * 12; steer.z += (p.z / (rr + 0.01)) * 12; }

      const prevX = v.x, prevZ = v.z;
      v.addScaledVector(steer, dt);
      const sp = v.length();
      const minS = 5, maxS = 11 + this.vortex * 6;
      if (sp > maxS) v.multiplyScalar(maxS / sp);
      else if (sp < minS) v.multiplyScalar(minS / Math.max(sp, 0.001));
      // 倾斜转弯：横向角速度 → 滚转角
      const turn = (prevX * v.z - prevZ * v.x) / Math.max(sp * sp, 1) / Math.max(dt, 0.001);
      this.bank[i] += (THREE.MathUtils.clamp(-turn * 0.9, -0.9, 0.9) - this.bank[i]) * Math.min(dt * 3, 1);
      p.addScaledVector(v, dt);
    }
    // 写入实例矩阵：本地 -Z 为前进方向
    const f = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3();
    const s3 = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      f.copy(this.vel[i]).normalize();
      up.set(0, 1, 0);
      right.crossVectors(f, up).normalize();
      up.crossVectors(right, f).normalize();
      up.applyAxisAngle(f, this.bank[i]);
      right.crossVectors(f, up).normalize();
      this.m.makeBasis(right, up, f.clone().negate());
      const s = this.scale[i];
      s3.set(s, s, s);
      this.m.scale(s3);
      this.m.setPosition(this.pos[i]);
      this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

const MANTA_VS = /* glsl */ `
uniform float uTime;
attribute vec2 aUV;
attribute float aEdge;
attribute float aTail;
attribute float aPhase;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUV;
varying float vEdge;
varying float vTail;
varying float vPhase;
void main(){
  vec3 p = position;
  float ax = abs(p.x);
  float ph = uTime * 2.1 + aPhase;
  float A = 0.5;
  float flap = sin(ph - ax * 1.2) * pow(ax, 1.5) * A;
  p.y += flap * (1.0 - aTail);
  p.y += sin(ph - p.z * 2.0) * 0.05;
  p.x += aTail * sin(ph * 1.3 - p.z * 3.0) * 0.15 * (p.z - 0.8);
  float dfl = (-1.2 * cos(ph - ax * 1.2) * pow(ax, 1.5) + sin(ph - ax * 1.2) * 1.5 * pow(ax + 1e-4, 0.5)) * A;
  vec3 n = normalize(vec3(-dfl * sign(p.x) * (1.0 - aTail), 1.0, 0.0));
  mat4 M = modelMatrix * instanceMatrix;
  vec4 wp = M * vec4(p, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(M) * n);
  vUV = aUV; vEdge = aEdge; vTail = aTail; vPhase = aPhase;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const MANTA_FS = /* glsl */ `
${ATMOS}
${NOISE}
uniform float uBloom;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUV;
varying float vEdge;
varying float vTail;
varying float vPhase;
void main(){
  vec3 N = normalize(vNormal);
  if(!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 alb = gl_FrontFacing ? vec3(0.03, 0.026, 0.06) : vec3(0.30, 0.20, 0.23);
  vec3 col = alb * (uSunColor * max(dot(N, uSunDir), 0.0) * 0.7 + uSun2Color * max(dot(N, uSun2Dir), 0.0) * 0.6 + hemiAmb(N) * 1.6);
  // 翼膜逆光透射
  col += uSunColor * vec3(1.0, 0.6, 0.5) * pow(max(dot(-V, uSunDir), 0.0), 5.0) * 0.45 * smoothstep(0.3, 1.0, vEdge);
  float edge = smoothstep(0.86, 0.985, vEdge);
  vec2 g = vec2(vUV.x * 9.0, vUV.y * 7.0);
  vec2 f = fract(g) - 0.5;
  float dots = smoothstep(0.24, 0.06, length(f)) * step(0.55, hash12(floor(g) + vPhase)) * smoothstep(0.15, 0.4, vEdge);
  float wave = 0.5 + 0.5 * sin(vPhase * 7.0 + uTime * 3.0 - vEdge * 6.0);
  vec3 glow = mix(vec3(0.15, 1.0, 0.9), vec3(0.6, 0.5, 1.0), 0.5 + 0.5 * sin(vPhase * 13.0));
  col += glow * (edge * 1.6 + dots * 1.3 * wave * (gl_FrontFacing ? 1.0 : 0.45) + vTail * 0.6) * (1.0 + uBloom * 1.5);
  col = applyFog(col, vWorld);
  gl_FragColor = vec4(col, 1.0);
}
`;
