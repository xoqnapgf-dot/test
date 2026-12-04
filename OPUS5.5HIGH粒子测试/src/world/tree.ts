import * as THREE from "three";
import { mulberry32, type Rng } from "./math";
import { NOISE, ATMOS, SWAY } from "./glsl";
import { shared } from "./uniforms";
import type { HeightFn } from "./terrain";
import { NCAP } from "./terrain";

interface Branch {
  pts: THREE.Vector3[];
  rad: number[];
  dist: number[];
  depth: number;
  rand: number;
}

export interface TreeBuild {
  group: THREE.Group;
  seedPos: THREE.Vector3;
  seedMesh: THREE.Mesh;
  halo: THREE.Mesh;
  capA: THREE.Vector4[];
  capB: THREE.Vector4[];
  canopyC: THREE.Vector3;
  canopyR: THREE.Vector3;
  maxDist: number;
  top: number;
}

const MAXD = 7;
const UP = new THREE.Vector3(0, 1, 0);

function randUnit(rng: Rng, out: THREE.Vector3) {
  const u = rng() * 2 - 1;
  const a = rng() * Math.PI * 2;
  const s = Math.sqrt(1 - u * u);
  return out.set(s * Math.cos(a), u, s * Math.sin(a));
}

function anyPerp(d: THREE.Vector3) {
  const a = Math.abs(d.y) < 0.9 ? UP : new THREE.Vector3(1, 0, 0);
  return new THREE.Vector3().crossVectors(d, a).normalize();
}

/** 递归生长：每级枝条带随机弯曲 + 向光/向上的趋性，子枝按黄金角 137.5° 绕母枝分布 */
function growTree(rng: Rng, base: THREE.Vector3, sunDir: THREE.Vector3, heightFn: HeightFn) {
  const branches: Branch[] = [];
  const tips: { pos: THREE.Vector3; dir: THREE.Vector3; dist: number; depth: number }[] = [];
  const tmp = new THREE.Vector3();
  const sunFlat = new THREE.Vector3(sunDir.x, 0, sunDir.z).normalize();

  const grow = (start: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number, dist0: number) => {
    const segs = Math.max(4, Math.round(len / 1.1));
    const pts = [start.clone()];
    const rads = [rad];
    const dists = [dist0];
    const p = start.clone();
    const d = dir.clone();
    const taper = depth === 0 ? 0.62 : 0.5;
    for (let i = 1; i <= segs; i++) {
      d.addScaledVector(randUnit(rng, tmp), 0.09 + depth * 0.035);
      // 趋性：低级枝向上，高级枝向外舒展并微微向主星
      const upBias = depth <= 1 ? 0.07 : depth <= 3 ? 0.03 : -0.012;
      d.addScaledVector(UP, upBias);
      d.addScaledVector(sunFlat, 0.012);
      d.normalize();
      p.addScaledVector(d, len / segs);
      pts.push(p.clone());
      const f = i / segs;
      let r = rad * (1 - (1 - taper) * f);
      if (depth === 0) r *= 1 + 0.9 * Math.pow(1 - Math.min(f / 0.18, 1), 2); // 根部隆起
      rads.push(r);
      dists.push(dist0 + (len * i) / segs);
    }
    if (depth === 0) rads[0] = rad * 1.9;
    const br: Branch = { pts, rad: rads, dist: dists, depth, rand: rng() };
    branches.push(br);

    if (depth >= MAXD) {
      tips.push({ pos: p.clone(), dir: d.clone(), dist: dists[dists.length - 1], depth });
      return;
    }
    if (depth >= MAXD - 2 && rng() < 0.5) {
      tips.push({ pos: p.clone(), dir: d.clone(), dist: dists[dists.length - 1], depth });
    }
    const n = depth === 0 ? 4 : depth < 3 ? (rng() < 0.6 ? 3 : 2) : rng() < 0.35 ? 3 : 2;
    const phase = rng() * Math.PI * 2;
    for (let k = 0; k < n; k++) {
      const t = depth === 0 ? 0.78 + 0.22 * (k / n) : 0.35 + 0.65 * ((k + rng() * 0.6) / n);
      const fi = t * segs;
      const i0 = Math.min(Math.floor(fi), segs - 1);
      const ff = fi - i0;
      const sp = pts[i0].clone().lerp(pts[i0 + 1], ff);
      const sr = rads[i0] + (rads[i0 + 1] - rads[i0]) * ff;
      const sd = dists[i0] + (dists[i0 + 1] - dists[i0]) * ff;
      const pd = pts[i0 + 1].clone().sub(pts[i0]).normalize();
      const angle = THREE.MathUtils.degToRad(depth === 0 ? 38 + rng() * 14 : 24 + rng() * 26);
      const perp = anyPerp(pd);
      const cd = pd.clone().applyAxisAngle(perp, angle);
      cd.applyAxisAngle(pd, phase + k * 2.39996 + (rng() - 0.5) * 0.4);
      const cl = len * (depth === 0 ? 0.72 : 0.62 + rng() * 0.16);
      const cr = Math.max(sr * (0.58 + rng() * 0.12), 0.03);
      grow(sp, cd, cl, cr, depth + 1, sd);
    }
  };

  grow(base.clone(), new THREE.Vector3(0.04, 1, -0.03).normalize(), 11.5, 1.25, 0, 0);

  // 根系：沿地表爬行，距离记为负值，让能量脉冲从根梢流向树冠
  const roots: Branch[] = [];
  const growRoot = (start: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number, dist0: number) => {
    const segs = Math.max(5, Math.round(len / 0.9));
    const pts = [start.clone()];
    const rads = [rad];
    const dists = [dist0];
    const p = start.clone();
    const d = dir.clone();
    for (let i = 1; i <= segs; i++) {
      d.addScaledVector(randUnit(rng, tmp), 0.12);
      d.y = 0;
      d.normalize();
      p.addScaledVector(d, len / segs);
      const f = i / segs;
      const r = rad * (1 - 0.8 * f);
      p.y = heightFn(p.x, p.z) + r * 0.25 - 0.05;
      pts.push(p.clone());
      rads.push(r);
      dists.push(dist0 - (len * i) / segs);
    }
    roots.push({ pts, rad: rads, dist: dists, depth: 1 + depth, rand: rng() });
    if (depth < 2) {
      const n = 2;
      for (let k = 0; k < n; k++) {
        const t = 0.35 + 0.5 * rng();
        const i0 = Math.floor(t * segs);
        const cd = d.clone().applyAxisAngle(UP, (rng() < 0.5 ? -1 : 1) * (0.5 + rng() * 0.6));
        growRoot(pts[i0], cd, len * 0.6, rads[i0] * 0.65, depth + 1, dists[i0]);
      }
    }
  };
  const nRoots = 7;
  for (let k = 0; k < nRoots; k++) {
    const a = (k / nRoots) * Math.PI * 2 + rng() * 0.4;
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const st = base.clone().addScaledVector(dir, 0.9);
    st.y = base.y + 0.5;
    growRoot(st, dir, 9 + rng() * 5, 0.85, 0, 0);
  }
  return { branches, roots, tips };
}

/** 平行传输标架生成管道（无扭转），写入顶点 / 法线 / 沿枝距离 / 层级 / 随机 */
function tubeGeometry(list: Branch[]) {
  const P: number[] = [], Nn: number[] = [], D: number[] = [], L: number[] = [], R: number[] = [], I: number[] = [];
  let vbase = 0;
  const q = new THREE.Quaternion();
  for (const b of list) {
    const n = b.pts.length;
    const radial = b.depth <= 1 ? 14 : b.depth <= 3 ? 9 : b.depth <= 5 ? 6 : 5;
    const T: THREE.Vector3[] = [];
    for (let i = 0; i < n; i++) {
      const a = b.pts[Math.max(i - 1, 0)];
      const c = b.pts[Math.min(i + 1, n - 1)];
      T.push(c.clone().sub(a).normalize());
    }
    let nrm = anyPerp(T[0]);
    for (let i = 0; i < n; i++) {
      if (i > 0) {
        q.setFromUnitVectors(T[i - 1], T[i]);
        nrm.applyQuaternion(q).normalize();
      }
      const bin = new THREE.Vector3().crossVectors(T[i], nrm).normalize();
      nrm = new THREE.Vector3().crossVectors(bin, T[i]).normalize();
      for (let j = 0; j <= radial; j++) {
        const ang = (j / radial) * Math.PI * 2;
        const dx = nrm.x * Math.cos(ang) + bin.x * Math.sin(ang);
        const dy = nrm.y * Math.cos(ang) + bin.y * Math.sin(ang);
        const dz = nrm.z * Math.cos(ang) + bin.z * Math.sin(ang);
        const r = b.rad[i];
        P.push(b.pts[i].x + dx * r, b.pts[i].y + dy * r, b.pts[i].z + dz * r);
        Nn.push(dx, dy, dz);
        D.push(b.dist[i]);
        L.push(b.depth);
        R.push(b.rand);
      }
    }
    const ring = radial + 1;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < radial; j++) {
        const a = vbase + i * ring + j;
        const bb = a + ring;
        // 环向沿 B=T×N 逆时针 → (a, a+1, bb) 的几何法线 = B×T = +N（朝外）
        I.push(a, a + 1, bb, a + 1, bb + 1, bb);
      }
    }
    vbase += n * ring;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Nn, 3));
  g.setAttribute("aDist", new THREE.Float32BufferAttribute(D, 1));
  g.setAttribute("aDepth", new THREE.Float32BufferAttribute(L, 1));
  g.setAttribute("aRand", new THREE.Float32BufferAttribute(R, 1));
  g.setIndex(I);
  g.computeBoundingSphere();
  return g;
}

export function buildTree(heightFn: HeightFn, sunDir: THREE.Vector3): TreeBuild {
  const rng = mulberry32(20240917);
  const base = new THREE.Vector3(0, heightFn(0, 0) - 0.6, 0);
  const { branches, roots, tips } = growTree(rng, base, sunDir, heightFn);

  let maxDist = 1;
  let top = base.y;
  for (const b of branches) {
    maxDist = Math.max(maxDist, b.dist[b.dist.length - 1]);
    for (const p of b.pts) top = Math.max(top, p.y);
  }
  shared.uMaxDist.value = maxDist;

  const group = new THREE.Group();
  const barkMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: BARK_VS,
    fragmentShader: BARK_FS,
  });
  const bark = new THREE.Mesh(tubeGeometry([...branches, ...roots]), barkMat);
  bark.frustumCulled = false;
  group.add(bark);

  // —— 晶花：每个枝梢 3 枚拉长的八面体晶片（实例化）——
  const shard = new THREE.OctahedronGeometry(1, 0);
  shard.scale(0.16, 0.62, 0.16);
  shard.translate(0, 0.45, 0);
  const perTip = 3;
  const count = tips.length * perTip;
  const blossomMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: BLOSSOM_VS,
    fragmentShader: BLOSSOM_FS,
  });
  const blossoms = new THREE.InstancedMesh(shard, blossomMat, count);
  const aDistI = new Float32Array(count);
  const aSeed = new Float32Array(count);
  const m = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  let c = 0;
  for (const tip of tips) {
    for (let k = 0; k < perTip; k++) {
      const dir = tip.dir.clone();
      dir.addScaledVector(randUnit(rng, new THREE.Vector3()), 0.75).normalize();
      if (dir.y < -0.3) dir.y = -0.3;
      dir.normalize();
      quat.setFromUnitVectors(UP, dir);
      const s = 0.7 + rng() * 0.7;
      scl.set(s, s, s);
      m.compose(tip.pos, quat, scl);
      blossoms.setMatrixAt(c, m);
      aDistI[c] = tip.dist;
      aSeed[c] = rng();
      c++;
    }
  }
  blossoms.geometry.setAttribute("aDistI", new THREE.InstancedBufferAttribute(aDistI, 1));
  blossoms.geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(aSeed, 1));
  blossoms.instanceMatrix.needsUpdate = true;
  blossoms.frustumCulled = false;
  group.add(blossoms);

  // —— 树心之种：主干分叉处的发光晶核（视觉焦点）——
  const trunk = branches[0];
  const seedPos = trunk.pts[trunk.pts.length - 1].clone().add(new THREE.Vector3(0, 0.7, 0));
  // Polyhedron 本身非索引，computeVertexNormals 直接得到切面法线
  const seedGeo = new THREE.IcosahedronGeometry(1.05, 1);
  seedGeo.computeVertexNormals();
  const seedMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: SEED_VS,
    fragmentShader: SEED_FS,
  });
  const seedMesh = new THREE.Mesh(seedGeo, seedMat);
  seedMesh.position.copy(seedPos);
  group.add(seedMesh);

  const haloMat = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: HALO_VS,
    fragmentShader: HALO_FS,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), haloMat);
  halo.position.copy(seedPos);
  halo.renderOrder = 10;
  group.add(halo);

  // —— 阴影胶囊体：主干 3 段 + 一级主枝前半段 ——
  const capA: THREE.Vector4[] = [];
  const capB: THREE.Vector4[] = [];
  const pushCap = (b: Branch, i0: number, i1: number) => {
    const a = b.pts[i0], e = b.pts[i1];
    capA.push(new THREE.Vector4(a.x, a.y, a.z, b.rad[i0]));
    capB.push(new THREE.Vector4(e.x, e.y, e.z, b.rad[i1]));
  };
  const tn = trunk.pts.length - 1;
  pushCap(trunk, 1, Math.floor(tn / 3));
  pushCap(trunk, Math.floor(tn / 3), Math.floor((2 * tn) / 3));
  pushCap(trunk, Math.floor((2 * tn) / 3), tn);
  const lvl1 = branches.filter((b) => b.depth === 1);
  for (const b of lvl1) {
    if (capA.length >= NCAP) break;
    pushCap(b, 0, Math.floor((b.pts.length - 1) * 0.7));
  }
  const lvl2 = branches.filter((b) => b.depth === 2);
  for (const b of lvl2) {
    if (capA.length >= NCAP) break;
    pushCap(b, 0, b.pts.length - 1);
  }
  while (capA.length < NCAP) {
    capA.push(new THREE.Vector4(0, -500, 0, 0.0));
    capB.push(new THREE.Vector4(0, -499, 0, 0.0));
  }

  // 树冠包络（用于斑驳投影与孢子生成）
  const box = new THREE.Box3();
  for (const t of tips) box.expandByPoint(t.pos);
  const canopyC = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const canopyR = new THREE.Vector3(size.x * 0.5, size.y * 0.45, size.z * 0.5).max(new THREE.Vector3(4, 3, 4));

  return { group, seedPos, seedMesh, halo, capA, capB, canopyC, canopyR, maxDist, top };
}

// ———————————————————— 着色器 ————————————————————

const BARK_VS = /* glsl */ `
uniform float uTime;
uniform float uMaxDist;
uniform float uBloom;
attribute float aDist;
attribute float aDepth;
attribute float aRand;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDist;
varying float vDepth;
varying float vRand;
${SWAY}
void main(){
  vec3 p = position + sway(position, aDist, uTime, uMaxDist, uBloom);
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vDist = aDist; vDepth = aDepth; vRand = aRand;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

// 晶树树皮：暗色玻璃体 + 薄膜虹彩 + 逆光透射 + 沿枝流动的能量脉冲
const BARK_FS = /* glsl */ `
${ATMOS}
${NOISE}
uniform float uBloom;
uniform float uHover;
uniform float uTreeGlow;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDist;
varying float vDepth;
varying float vRand;
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 viewDir = -V;
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - NdV, 4.0);
  float dn = clamp(vDepth / 7.0, 0.0, 1.0);

  float thick = 360.0 + 300.0 * (0.5 + 0.5 * snoise(vec3(vDist * 0.16, vRand * 10.0, vDepth * 0.7)));
  vec3 iri = thinFilm(NdV, thick, 1.45);

  vec3 body = mix(vec3(0.020, 0.016, 0.042), vec3(0.045, 0.055, 0.095), dn);
  float ndl1 = max(dot(N, uSunDir), 0.0);
  float ndl2 = max(dot(N, uSun2Dir), 0.0);
  vec3 H1 = normalize(uSunDir + V);
  vec3 H2 = normalize(uSun2Dir + V);
  float sp1 = pow(max(dot(N, H1), 0.0), 90.0);
  float sp2 = pow(max(dot(N, H2), 0.0), 60.0);
  vec3 col = body * (uSunColor * ndl1 + uSun2Color * ndl2 + hemiAmb(N) * 1.6);
  col += (uSunColor * sp1 * 1.2 + uSun2Color * sp2 * 0.9) * mix(vec3(1.0), iri * 1.6, 0.65);
  col += skyApprox(reflect(viewDir, N)) * iri * (0.10 + 1.1 * fres);

  // 逆光透射：细枝像琥珀玻璃一样被主星点亮
  float thin = smoothstep(2.0, 6.5, vDepth);
  float trans = pow(max(dot(viewDir, uSunDir), 0.0), 6.0);
  col += uSunColor * vec3(1.0, 0.72, 0.5) * trans * (0.2 + 1.1 * thin) * (0.4 + 0.6 * fres);

  // 内部能量：脉冲沿「根梢 → 主干 → 枝梢」流动
  float pulse = pow(0.5 + 0.5 * sin(vDist * 0.55 - uTime * 2.4), 10.0);
  float pulse2 = pow(0.5 + 0.5 * sin(vDist * 0.21 - uTime * 1.1 + 1.7), 6.0);
  vec3 gA = vec3(0.10, 0.95, 0.85);
  vec3 gB = vec3(0.55, 0.35, 1.0);
  vec3 gG = vec3(1.0, 0.78, 0.42);
  vec3 glowC = mix(gA, gB, clamp(dn + 0.15 * sin(uTime * 0.3 + vRand * 6.0), 0.0, 1.0));
  glowC = mix(glowC, gG, uBloom * 0.7);
  float inner = (0.08 + 0.32 * thin) * uTreeGlow + pulse * (0.8 + 2.4 * uBloom) + pulse2 * 0.3;
  inner *= 0.45 + 0.55 * (1.0 - NdV * 0.6);
  col += glowC * inner * (1.0 + uHover * 0.8 + uBloom * 1.4);

  col = applyFog(col, vWorld);
  gl_FragColor = vec4(col, 1.0);
}
`;

const BLOSSOM_VS = /* glsl */ `
uniform float uTime;
uniform float uMaxDist;
uniform float uBloom;
uniform float uBloomOpen;
attribute float aDistI;
attribute float aSeed;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vSeed;
varying vec3 vLocal;
${SWAY}
void main(){
  vec3 base = instanceMatrix[3].xyz;
  mat3 rot = mat3(instanceMatrix);
  float open = mix(0.6, 1.4, uBloomOpen) * (0.92 + 0.08 * sin(uTime * 1.3 + aSeed * 30.0));
  vec3 p = base + rot * (position * open) + sway(base, aDistI, uTime, uMaxDist, uBloom);
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * (rot * normal));
  vSeed = aSeed;
  vLocal = position;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const BLOSSOM_FS = /* glsl */ `
${ATMOS}
uniform float uBloom;
uniform float uHover;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vSeed;
varying vec3 vLocal;
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  float NdV = abs(dot(N, V));
  float fres = pow(1.0 - NdV, 3.0);
  vec3 iri = thinFilm(NdV, 300.0 + 420.0 * vSeed + 150.0 * vLocal.y, 1.4);
  vec3 cA = mix(vec3(0.18, 1.0, 0.88), vec3(0.72, 0.45, 1.0), smoothstep(0.3, 0.9, vSeed));
  vec3 c = mix(cA, vec3(1.0, 0.80, 0.48), uBloom * 0.8);
  float tw = 0.65 + 0.35 * sin(uTime * (1.5 + vSeed * 2.0) + vSeed * 40.0);
  float core = 1.0 - smoothstep(0.0, 1.0, abs(vLocal.y - 0.45) * 1.6);
  vec3 col = c * (0.35 + 1.1 * core) * tw * (1.0 + 2.8 * uBloom + 0.6 * uHover);
  col += iri * fres * 1.1;
  col += uSunColor * pow(max(dot(-V, uSunDir), 0.0), 6.0) * 0.5;
  col = applyFog(col, vWorld);
  gl_FragColor = vec4(col, 1.0);
}
`;

const SEED_VS = /* glsl */ `
uniform float uTime;
uniform float uHover;
uniform float uBloom;
varying vec3 vWorld;
varying vec3 vNormal;
void main(){
  float s = 1.0 + uHover * 0.18 + uBloom * 0.25 + 0.04 * sin(uTime * 2.2);
  float a = uTime * 0.35;
  mat3 ry = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a));
  vec3 p = ry * position * s;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * (ry * normal));
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SEED_FS = /* glsl */ `
${ATMOS}
uniform float uHover;
uniform float uBloom;
varying vec3 vWorld;
varying vec3 vNormal;
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - NdV, 2.0);
  float beat = pow(0.5 + 0.5 * sin(uTime * 2.2), 3.0);
  vec3 iri = thinFilm(NdV, 420.0 + 180.0 * sin(uTime * 0.5), 1.5);
  vec3 core = mix(vec3(0.55, 1.0, 0.95), vec3(1.0, 0.88, 0.66), uBloom);
  vec3 col = core * (2.0 + 1.6 * beat + 2.6 * uHover + 6.0 * uBloom) * (0.45 + 0.55 * NdV);
  col += iri * fres * (1.6 + uHover * 2.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

// 晶核光晕：始终面向相机的径向辉光 + 呼吸光环
const HALO_VS = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec2 off = position.xy;
  gl_Position = projectionMatrix * (center + vec4(off, 0.0, 0.0));
}
`;

const HALO_FS = /* glsl */ `
uniform float uTime;
uniform float uHover;
uniform float uBloom;
varying vec2 vUv;
void main(){
  vec2 c = vUv - 0.5;
  float d = length(c) * 2.0;
  float glow = exp(-d * d * 9.0) * 0.55 + exp(-d * 3.2) * 0.12;
  float ringR = 0.42 + 0.05 * sin(uTime * 1.1) + uHover * 0.08;
  float ring = exp(-pow((d - ringR) * 28.0, 2.0)) * (0.10 + uHover * 0.35);
  vec3 col = mix(vec3(0.25, 1.0, 0.9), vec3(1.0, 0.85, 0.6), uBloom);
  float k = (glow * (0.7 + uHover * 0.9 + uBloom * 2.5) + ring) * smoothstep(1.0, 0.7, d);
  gl_FragColor = vec4(col * k, 1.0);
}
`;
