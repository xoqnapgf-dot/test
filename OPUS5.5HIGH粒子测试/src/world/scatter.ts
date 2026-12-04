import * as THREE from "three";
import { mulberry32, createNoise2D, poissonDisk, smoothstep } from "./math";
import { NOISE, ATMOS, PERTURB, TERRAIN_SHADOW } from "./glsl";
import { shared } from "./uniforms";
import { TERRAIN_SIZE, TERRAIN_N, type HeightFn } from "./terrain";

function slopeAt(h: HeightFn, x: number, z: number) {
  const e = 1.2;
  const dx = (h(x + e, z) - h(x - e, z)) / (2 * e);
  const dz = (h(x, z + e) - h(x, z - e)) / (2 * e);
  const ny = 1 / Math.sqrt(dx * dx + dz * dz + 1);
  return 1 - ny;
}

/** 固定机位的相机落点（与 camera.ts 中 makeShots 一致），避免岩石 / 晶体挡在镜头前 */
const SHOT_XZ: [number, number][] = [[7, 66], [-8.5, 13], [-78, 96], [41, -21]];
function nearShot(x: number, z: number, d: number) {
  return SHOT_XZ.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < d);
}

function heightUniforms(heightTex: THREE.Texture) {
  return {
    uHeight: { value: heightTex },
    uSize: { value: TERRAIN_SIZE },
    uHN: { value: TERRAIN_N },
  };
}

// ———————————————————— 晶簇 ————————————————————

export function buildCrystals(heightFn: HeightFn, heightTex: THREE.Texture) {
  const rng = mulberry32(7771);
  const dens = createNoise2D(rng);
  const centers = poissonDisk(rng, 170, 10, (x, z) => {
    const r = Math.hypot(x, z);
    if (r < 17 || r > 165) return false;
    if (nearShot(x, z, 6)) return false;
    const s = slopeAt(heightFn, x, z);
    const d = dens(x * 0.012, z * 0.012);
    // 生态位：中等坡度 + 密度场高值处
    const p = smoothstep(-0.25, 0.45, d) * (0.35 + 0.65 * smoothstep(0.05, 0.3, s)) * (1 - smoothstep(0.55, 0.75, s));
    return rng() < p;
  });
  // 指定的前景英雄晶簇（机位 04 前景）
  centers.push([33, -15], [36.5, -11], [21, 26]);

  // 六棱柱带尖顶的晶体（车削），扁平法线体现切面
  const prof = [
    new THREE.Vector2(0.0, -0.15),
    new THREE.Vector2(0.42, -0.05),
    new THREE.Vector2(0.5, 0.72),
    new THREE.Vector2(0.0, 1.0),
  ];
  let geo: THREE.BufferGeometry = new THREE.LatheGeometry(prof, 6);
  geo = geo.toNonIndexed();
  geo.computeVertexNormals();

  const mats: THREE.Matrix4[] = [];
  const seeds: number[] = [];
  const hues: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const q = new THREE.Quaternion();
  for (const [cx, cz] of centers) {
    const n = 4 + Math.floor(rng() * 6);
    const hue = rng() < 0.12 ? 0.5 : rng();
    const big = cx === 33 || cx === 36.5 || cx === 21 ? 1.6 : 1;
    for (let k = 0; k < n; k++) {
      const a = rng() * Math.PI * 2;
      const rr = rng() * 1.6 * big;
      const x = cx + Math.cos(a) * rr;
      const z = cz + Math.sin(a) * rr;
      const y = heightFn(x, z) - 0.25;
      const dir = new THREE.Vector3(Math.cos(a) * (0.25 + rng() * 0.7), 1, Math.sin(a) * (0.25 + rng() * 0.7)).normalize();
      q.setFromUnitVectors(up, dir);
      const len = (k === 0 ? 3.2 : 1.0 + rng() * 2.4) * big;
      const wid = len * (0.18 + rng() * 0.1);
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(wid, len, wid));
      mats.push(m);
      seeds.push(rng());
      hues.push(Math.min(1, Math.max(0, hue + (rng() - 0.5) * 0.15)));
    }
  }
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, ...heightUniforms(heightTex) },
    vertexShader: CRYSTAL_VS,
    fragmentShader: CRYSTAL_FS,
  });
  const mesh = new THREE.InstancedMesh(geo, material, mats.length);
  mats.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(new Float32Array(seeds), 1));
  mesh.geometry.setAttribute("aHue", new THREE.InstancedBufferAttribute(new Float32Array(hues), 1));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

const CRYSTAL_VS = /* glsl */ `
attribute float aSeed;
attribute float aHue;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vY;
varying float vSeed;
varying float vHue;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  mat3 m = mat3(modelMatrix * instanceMatrix);
  vNormal = normalize(m * (normal / vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2]))));
  vY = position.y;
  vSeed = aSeed;
  vHue = aHue;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

// 晶簇：折射方向上多层噪声「内部纱幕」视差 + 底部辉光 + 逆光透射 + 冲击波点亮
const CRYSTAL_FS = /* glsl */ `
${ATMOS}
${NOISE}
${TERRAIN_SHADOW}
uniform float uWave;
uniform float uWaveAmp;
uniform vec4 uRipple;
uniform vec4 uCursor;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vY;
varying float vSeed;
varying float vHue;
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 viewDir = -V;
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - NdV, 3.0);
  vec3 cDeep = mix(vec3(0.02, 0.09, 0.15), vec3(0.10, 0.03, 0.17), vHue);
  vec3 cGlow = mix(vec3(0.15, 0.95, 1.0), vec3(0.85, 0.40, 1.0), vHue);
  if(vHue > 0.45 && vHue < 0.55){ cDeep = vec3(0.14, 0.07, 0.02); cGlow = vec3(1.0, 0.62, 0.25); }

  float dens = 0.0;
  vec3 refr = refract(viewDir, N, 1.0 / 1.5);
  for(int i = 1; i <= 6; i++){
    vec3 q = vWorld + refr * (0.12 * float(i));
    float n = snoise(q * 2.2 + vSeed * 13.0 + vec3(0.0, uTime * 0.05, 0.0));
    dens += smoothstep(0.15, 0.75, n) * (1.0 - float(i) / 7.0);
  }
  dens /= 3.0;

  float baseGlow = pow(1.0 - clamp(vY, 0.0, 1.0), 2.2);
  float r = length(vWorld.xz);
  float waveFront = uWaveAmp * exp(-pow((r - uWave) / 7.0, 2.0));
  float waveFill = uWaveAmp * smoothstep(uWave + 8.0, uWave - 8.0, r) * 0.6;
  float age = uTime - uRipple.w;
  float dR = length(vWorld.xz - uRipple.xz);
  float ring = age > 0.0 ? exp(-pow((dR - age * 22.0) / 4.0, 2.0)) * exp(-age * 0.5) : 0.0;
  float cur = uCursor.w * smoothstep(10.0, 0.0, length(vWorld.xz - uCursor.xz));
  float pulse = 0.75 + 0.25 * sin(uTime * 1.3 + vSeed * 20.0);
  float sh = terrainShadow(vWorld + N * 0.2, uSunDir);

  vec3 col = cDeep * (0.4 + dens * 1.2) * (hemiAmb(N) * 3.0 + uSunColor * max(dot(N, uSunDir), 0.0) * sh * 0.6);
  col += cGlow * (baseGlow * 0.8 * pulse + dens * 0.22) * (1.0 + waveFront * 5.0 + waveFill * 2.0 + ring * 6.0 + cur * 2.5);
  col += uSunColor * cGlow * pow(max(dot(viewDir, uSunDir), 0.0), 10.0) * 1.3 * sh;
  vec3 H = normalize(uSunDir + V);
  col += uSunColor * pow(max(dot(N, H), 0.0), 160.0) * 3.0 * sh;
  col += skyApprox(reflect(viewDir, N)) * (0.04 + 0.8 * fres);
  col = applyFog(col, vWorld);
  gl_FragColor = vec4(col, 1.0);
}
`;

// ———————————————————— 岩石 ————————————————————

export function buildRocks(heightFn: HeightFn, heightTex: THREE.Texture) {
  const rng = mulberry32(4242);
  const nz = createNoise2D(rng);
  const pts = poissonDisk(rng, 175, 3.6, (x, z) => {
    const r = Math.hypot(x, z);
    if (r < 4.5 || r > 170) return false;
    if (nearShot(x, z, 5)) return false;
    const s = slopeAt(heightFn, x, z);
    const ringPlateau = Math.exp(-Math.pow((r - 11) / 4, 2)) * 0.8;
    const p = 0.04 + 0.9 * smoothstep(0.18, 0.45, s) + ringPlateau + 0.1 * smoothstep(0.2, 0.7, nz(x * 0.02, z * 0.02));
    return rng() < p * 0.7;
  });

  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, ...heightUniforms(heightTex) },
    vertexShader: ROCK_VS,
    fragmentShader: ROCK_FS,
  });
  const group = new THREE.Group();
  const VARIANTS = 3;
  const lists: THREE.Matrix4[][] = [[], [], []];
  const seedLists: number[][] = [[], [], []];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [x, z] of pts) {
    const r = Math.hypot(x, z);
    const s = 0.5 + Math.pow(rng(), 2.2) * (r < 18 ? 2.6 : 3.8);
    const y = heightFn(x, z) - s * 0.35;
    e.set(rng() * 6.28, rng() * 6.28, rng() * 6.28);
    q.setFromEuler(e);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      q,
      new THREE.Vector3(s * (0.8 + rng() * 0.6), s * (0.5 + rng() * 0.5), s * (0.8 + rng() * 0.6))
    );
    const v = Math.floor(rng() * VARIANTS);
    lists[v].push(m);
    seedLists[v].push(rng());
  }
  for (let v = 0; v < VARIANTS; v++) {
    // 每种变体：细分二十面体 + 多频噪声位移（棱角分明的风蚀岩）
    const g = new THREE.IcosahedronGeometry(1, 3);
    const nn = createNoise2D(mulberry32(100 + v));
    const pos = g.attributes.position as THREE.BufferAttribute;
    const tmp = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      tmp.fromBufferAttribute(pos, i).normalize();
      const n = nn(tmp.x * 1.3 + tmp.y * 0.7, tmp.z * 1.3 - tmp.y * 0.5) * 0.28 + nn(tmp.x * 3.1 + 5, tmp.z * 3.1 + tmp.y * 2.0) * 0.1;
      tmp.multiplyScalar(1 + n);
      if (tmp.y < -0.2) tmp.y *= 0.6; // 底部压扁，更好地嵌入地表
      pos.setXYZ(i, tmp.x, tmp.y, tmp.z);
    }
    g.computeVertexNormals();
    const mesh = new THREE.InstancedMesh(g, material, Math.max(lists[v].length, 1));
    lists[v].forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.count = lists[v].length;
    const seedArr = new Float32Array(Math.max(seedLists[v].length, 1));
    seedLists[v].forEach((s, i) => (seedArr[i] = s));
    mesh.geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seedArr, 1));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  return group;
}

const ROCK_VS = /* glsl */ `
attribute float aSeed;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vSeed;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  mat3 m = mat3(modelMatrix * instanceMatrix);
  vNormal = normalize(m * (normal / vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2]))));
  vSeed = aSeed;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

// 岩石：世界空间 FBM 凹凸 + 岩层条带 + 顶面积沙 + 背光缝隙里的荧光地衣
const ROCK_FS = /* glsl */ `
${ATMOS}
${NOISE}
${PERTURB}
${TERRAIN_SHADOW}
varying vec3 vWorld;
varying vec3 vNormal;
varying float vSeed;
void main(){
  vec3 N0 = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 p = vWorld;
  float fade = smoothstep(130.0, 8.0, length(cameraPosition - p));
  float b = fbm3(p * 0.9 + vSeed * 7.0) * 0.6 + snoise(p * 4.0) * 0.08;
  vec3 N = perturbNormal(N0, p, b * fade * 0.5);
  float strata = 0.5 + 0.5 * sin(p.y * 2.2 + snoise(p * 0.3) * 2.0);
  vec3 alb = mix(vec3(0.060, 0.050, 0.066), vec3(0.17, 0.12, 0.12), strata * 0.7 + 0.3 * (0.5 + 0.5 * b));
  alb = mix(alb, vec3(0.45, 0.34, 0.31), smoothstep(0.55, 0.9, N0.y + snoise(p * 0.7) * 0.2) * 0.7);
  float sh = terrainShadow(p + N0 * 0.25, uSunDir);
  vec3 col = alb * (uSunColor * max(dot(N, uSunDir), 0.0) * sh + uSun2Color * max(dot(N, uSun2Dir), 0.0) + hemiAmb(N) * 1.2);
  float fwd = pow(max(dot(-V, uSunDir), 0.0), 4.0);
  col += uSunColor * fwd * pow(1.0 - max(dot(N, V), 0.0), 5.0) * 0.3 * sh;
  float lich = smoothstep(0.55, 0.75, snoise(p * 1.7 + vSeed * 3.0)) * smoothstep(0.35, -0.3, N0.y);
  vec3 lichCol = mix(vec3(0.1, 1.0, 0.7), vec3(0.6, 0.42, 1.0), fract(vSeed * 7.0));
  col += lichCol * lich * (0.55 + 0.45 * sin(uTime * 1.5 + p.x * 0.5)) * 0.9;
  col = applyFog(col, p);
  gl_FragColor = vec4(col, 1.0);
}
`;

// ———————————————————— 光苇（近景细节 + 光标交互）————————————————————

export function buildReeds(heightFn: HeightFn) {
  const rng = mulberry32(9090);
  const nz = createNoise2D(rng);
  const mats: THREE.Matrix4[] = [];
  const data: number[] = [];
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  let tries = 0;
  while (mats.length < 26000 && tries < 400000) {
    tries++;
    // 以树为中心的径向密度，偏向盆地与菌丝密集区
    const a = rng() * Math.PI * 2;
    const r = 5 + Math.pow(rng(), 0.8) * 70;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const patch = nz(x * 0.045, z * 0.045) * 0.6 + nz(x * 0.13 + 9, z * 0.13 - 4) * 0.4;
    if (patch < 0.05) continue;
    const s = slopeAt(heightFn, x, z);
    if (s > 0.18) continue;
    if (rng() > smoothstep(0.05, 0.4, patch)) continue;
    const y = heightFn(x, z) - 0.05;
    q.setFromAxisAngle(up, rng() * Math.PI * 2);
    mats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)));
    data.push(rng(), 0.5 + Math.pow(rng(), 1.5) * 2.2 * (0.6 + 0.4 * patch), rng() * 6.28, rng());
  }
  const geo = new THREE.PlaneGeometry(1, 1, 1, 6);
  geo.translate(0, 0.5, 0);
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: REED_VS,
    fragmentShader: REED_FS,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.InstancedMesh(geo, material, mats.length);
  mats.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.geometry.setAttribute("aData", new THREE.InstancedBufferAttribute(new Float32Array(data), 4));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

const REED_VS = /* glsl */ `
uniform float uTime;
uniform vec4 uCursor;
uniform vec4 uRipple;
uniform float uWave;
uniform float uWaveAmp;
attribute vec4 aData;
varying vec3 vWorld;
varying float vH;
varying float vGlow;
varying vec4 vData;
void main(){
  vec3 base = instanceMatrix[3].xyz;
  float h = position.y;
  float height = aData.y;
  float width = 0.07 * (1.0 - h * 0.85);
  vec3 local = mat3(instanceMatrix) * vec3(position.x * width, h * height, 0.0);
  float bend = h * h;
  vec2 wind = vec2(sin(uTime * 1.1 + base.x * 0.15 + base.z * 0.05 + aData.z), cos(uTime * 0.9 + base.z * 0.12)) * 0.3;
  vec2 away = base.xz - uCursor.xz;
  float dc = length(away);
  float near = smoothstep(7.0, 0.0, dc) * uCursor.w;
  vec2 push = dc > 0.001 ? away / dc * near * 1.3 : vec2(0.0);
  float age = uTime - uRipple.w;
  float dR = length(base.xz - uRipple.xz);
  float ring = age > 0.0 ? exp(-pow((dR - age * 22.0) / 3.0, 2.0)) * exp(-age * 0.5) : 0.0;
  vec2 rdir = dR > 0.001 ? (base.xz - uRipple.xz) / dR : vec2(0.0);
  float r = length(base.xz);
  float wave = uWaveAmp * exp(-pow((r - uWave) / 6.0, 2.0));
  vec2 wdir = r > 0.001 ? base.xz / r : vec2(0.0);
  vec2 off = (wind + push + rdir * ring * 1.2 + wdir * wave * 1.5) * bend * height;
  local.xz += off;
  local.y -= length(off) * bend * 0.35;
  vec3 wp = base + local;
  vWorld = wp;
  vH = h;
  vGlow = near + ring * 1.5 + wave * 2.0;
  vData = aData;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`;

const REED_FS = /* glsl */ `
${ATMOS}
uniform float uBloom;
varying vec3 vWorld;
varying float vH;
varying float vGlow;
varying vec4 vData;
void main(){
  vec3 base = vec3(0.035, 0.03, 0.05) * (hemiAmb(vec3(0.0, 1.0, 0.0)) * 3.0 + uSunColor * 0.15 * vH);
  vec3 gc = mix(vec3(0.15, 1.0, 0.85), vec3(0.6, 0.45, 1.0), step(0.7, vData.w));
  float tip = pow(vH, 3.0);
  float tw = 0.55 + 0.45 * sin(uTime * 2.0 + vData.z);
  vec3 col = base + gc * tip * tw * (0.9 + vGlow * 3.5 + uBloom * 2.0);
  col += uSunColor * vec3(1.0, 0.7, 0.5) * pow(max(dot(normalize(vWorld - cameraPosition), uSunDir), 0.0), 8.0) * 0.35 * vH;
  col = applyFog(col, vWorld);
  gl_FragColor = vec4(col, 1.0);
}
`;
