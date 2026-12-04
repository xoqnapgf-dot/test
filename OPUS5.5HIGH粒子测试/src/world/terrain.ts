import * as THREE from "three";
import { createNoise2D, mulberry32, smoothstep, clamp } from "./math";
import { NOISE, VORONOI, ATMOS, PERTURB, TERRAIN_SHADOW } from "./glsl";
import { shared, SUN_AZ } from "./uniforms";

export const TERRAIN_SIZE = 600;
export const TERRAIN_N = 512;
export const NCAP = 10;

export type HeightFn = (x: number, z: number) => number;

/**
 * 地形高度函数（CPU，确定性）：
 *  - 域扭曲 FBM 的大尺度起伏
 *  - 盆地外围的风成沙丘（|噪声| 反转求幂得尖脊）
 *  - 远处 ridged 多重分形山脉，在主星方位留出山口让太阳沉入
 *  - 中央盆地压平 + 晶树所在的台地
 */
export function createHeightFn(seed: number): HeightFn {
  const rng = mulberry32(seed);
  const n1 = createNoise2D(rng);
  const n2 = createNoise2D(rng);
  const n3 = createNoise2D(rng);
  const fbm = (x: number, z: number, oct: number) => {
    let a = 0.5, f = 1, s = 0;
    for (let i = 0; i < oct; i++) {
      s += a * n1(x * f, z * f);
      f *= 2.03;
      a *= 0.5;
    }
    return s;
  };
  const ridged = (x: number, z: number, oct: number) => {
    let a = 0.5, f = 1, s = 0, w = 1;
    for (let i = 0; i < oct; i++) {
      let n = 1 - Math.abs(n2(x * f + 31.7, z * f - 12.3));
      n *= n;
      n *= w;
      w = clamp(n * 1.7, 0, 1);
      s += n * a;
      f *= 2.1;
      a *= 0.5;
    }
    return s;
  };

  return (x: number, z: number) => {
    const r = Math.hypot(x, z);
    const wx = x + 22 * n3(x * 0.0035 + 11.3, z * 0.0035 - 4.1);
    const wz = z + 22 * n3(x * 0.0035 - 7.7, z * 0.0035 + 9.2);
    let h = fbm(wx * 0.005, wz * 0.005, 5) * 12;
    // 沙丘
    const d = n2(wx * 0.016 + 3.1, wz * 0.028 - 1.7);
    h += Math.pow(1 - Math.abs(d), 2.6) * 5.5 * smoothstep(30, 75, r);
    // 山脉 + 山口
    const ang = Math.atan2(x, -z);
    let da = Math.abs(ang - SUN_AZ);
    if (da > Math.PI) da = Math.PI * 2 - da;
    const pass = smoothstep(0.1, 0.42, da);
    h += ridged(wx * 0.009, wz * 0.009, 6) * 95 * smoothstep(130, 250, r) * (0.07 + 0.93 * pass);
    // 盆地 + 台地
    h *= smoothstep(10, 60, r) * 0.88 + 0.12;
    h += (1 - smoothstep(5, 15, r)) * 2.6;
    return h;
  };
}

export interface TerrainBuild {
  mesh: THREE.Mesh;
  heightTex: THREE.DataTexture;
  material: THREE.ShaderMaterial;
}

export function buildTerrain(
  heightFn: HeightFn,
  capA: THREE.Vector4[],
  capB: THREE.Vector4[],
  canopyC: THREE.Vector3,
  canopyR: THREE.Vector3
): TerrainBuild {
  const N = TERRAIN_N;
  const S = TERRAIN_SIZE;
  const step = S / (N - 1);
  const heights = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    const z = -S / 2 + j * step;
    for (let i = 0; i < N; i++) {
      heights[j * N + i] = heightFn(-S / 2 + i * step, z);
    }
  }
  const pos = new Float32Array(N * N * 3);
  const nor = new Float32Array(N * N * 3);
  const v = new THREE.Vector3();
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = j * N + i;
      pos[k * 3] = -S / 2 + i * step;
      pos[k * 3 + 1] = heights[k];
      pos[k * 3 + 2] = -S / 2 + j * step;
      const hL = heights[j * N + Math.max(i - 1, 0)];
      const hR = heights[j * N + Math.min(i + 1, N - 1)];
      const hD = heights[Math.max(j - 1, 0) * N + i];
      const hU = heights[Math.min(j + 1, N - 1) * N + i];
      v.set(hL - hR, 2 * step, hD - hU).normalize();
      nor[k * 3] = v.x;
      nor[k * 3 + 1] = v.y;
      nor[k * 3 + 2] = v.z;
    }
  }
  const idx = new Uint32Array((N - 1) * (N - 1) * 6);
  let o = 0;
  for (let j = 0; j < N - 1; j++) {
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i, b = a + 1, c = a + N, d = c + 1;
      idx[o++] = a; idx[o++] = c; idx[o++] = b;
      idx[o++] = b; idx[o++] = c; idx[o++] = d;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeBoundingSphere();

  // 半浮点高度纹理（WebGL2 原生支持线性过滤）
  const half = new Uint16Array(N * N);
  for (let k = 0; k < N * N; k++) half[k] = THREE.DataUtils.toHalfFloat(heights[k]);
  const heightTex = new THREE.DataTexture(half, N, N, THREE.RedFormat, THREE.HalfFloatType);
  heightTex.minFilter = THREE.LinearFilter;
  heightTex.magFilter = THREE.LinearFilter;
  heightTex.wrapS = heightTex.wrapT = THREE.ClampToEdgeWrapping;
  heightTex.needsUpdate = true;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uHeight: { value: heightTex },
      uSize: { value: S },
      uHN: { value: N },
      uCapA: { value: capA },
      uCapB: { value: capB },
      uCanopyC: { value: canopyC },
      uCanopyR: { value: canopyR },
    },
    vertexShader: TERRAIN_VS,
    fragmentShader: TERRAIN_FS,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  return { mesh, heightTex, material };
}

const TERRAIN_VS = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormal;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const TERRAIN_FS = /* glsl */ `
#define NCAP ${NCAP}
${ATMOS}
${NOISE}
${VORONOI}
${PERTURB}
${TERRAIN_SHADOW}
uniform vec4 uCapA[NCAP];
uniform vec4 uCapB[NCAP];
uniform vec3 uCanopyC;
uniform vec3 uCanopyR;
uniform float uWave;
uniform float uWaveAmp;
uniform vec4 uRipple;
uniform vec4 uCursor;
uniform float uTreeGlow;
uniform float uBloom;
varying vec3 vWorld;
varying vec3 vNormal;

// Ericson：两线段最近距离（视线 → 树枝胶囊体）
float segSegDist(vec3 p1, vec3 q1, vec3 p2, vec3 q2){
  vec3 d1 = q1 - p1; vec3 d2 = q2 - p2; vec3 r = p1 - p2;
  float a = dot(d1, d1); float e = dot(d2, d2); float f = dot(d2, r);
  float c = dot(d1, r); float b = dot(d1, d2);
  float denom = a * e - b * b;
  float s = denom > 1e-6 ? clamp((b * f - c * e) / denom, 0.0, 1.0) : 0.0;
  float t = (b * s + f) / e;
  if(t < 0.0){ t = 0.0; s = clamp(-c / a, 0.0, 1.0); }
  else if(t > 1.0){ t = 1.0; s = clamp((b - c) / a, 0.0, 1.0); }
  return length((p1 + d1 * s) - (p2 + d2 * t));
}

// 晶树投影：主干 / 主枝胶囊体 + 树冠椭球斑驳
float treeShadow(vec3 p, vec3 L){
  float sh = 1.0;
  vec3 q = p + L * 160.0;
  for(int i = 0; i < NCAP; i++){
    float d = segSegDist(p, q, uCapA[i].xyz, uCapB[i].xyz);
    float r = 0.5 * (uCapA[i].w + uCapB[i].w);
    sh *= smoothstep(r * 0.5, r * 1.7 + 0.4, d);
  }
  vec3 ps = (p - uCanopyC) / uCanopyR;
  vec3 ls = L / uCanopyR;
  float t = max(-dot(ps, ls) / dot(ls, ls), 0.0);
  float dc = length(ps + ls * t);
  vec3 hit = p + L * t;
  float dap = snoise(hit * 0.32 + vec3(0.0, uTime * 0.05, 0.0)) * 0.5 + 0.5;
  float canopy = 1.0 - (1.0 - smoothstep(0.55, 1.05, dc)) * (0.25 + 0.45 * dap);
  return sh * canopy;
}

void main(){
  vec3 p = vWorld;
  vec3 N0 = normalize(vNormal);
  vec3 toCam = cameraPosition - p;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  vec3 viewDir = -V;
  float r = length(p.xz);
  float slope = 1.0 - N0.y;
  float rockMask = smoothstep(0.26, 0.5, slope + snoise(p * 0.05) * 0.12);
  float fade = smoothstep(150.0, 12.0, dist);

  // —— 细节凹凸：沙纹（垂直于风向）+ 岩面 FBM ——
  float rip = sin(dot(p.xz, vec2(0.92, 0.39)) * 2.4 + snoise(p * vec3(0.12, 0.2, 0.12)) * 3.5) * 0.5 + 0.5;
  rip *= rip;
  float rockBump = fbm3lo(p * 0.55) * 0.35 + snoise(p * 2.3) * 0.05;
  float hb = (rip * 0.07 * (1.0 - rockMask) + rockBump * rockMask) * fade;
  vec3 N = perturbNormal(N0, p, hb);

  // —— 反照率 ——
  float n1 = snoise(p * 0.028) * 0.5 + 0.5;
  vec3 sand = mix(vec3(0.46, 0.33, 0.31), vec3(0.62, 0.47, 0.40), n1);
  sand *= 1.0 - (1.0 - rip) * 0.18 * fade;
  float strata = sin(p.y * 1.3 + snoise(p * 0.08) * 2.5) * 0.5 + 0.5;
  vec3 rock = mix(vec3(0.075, 0.062, 0.08), vec3(0.20, 0.14, 0.15), strata);
  rock *= 0.75 + 0.45 * (snoise(p * 0.4) * 0.5 + 0.5);
  vec3 albedo = mix(sand, rock, rockMask);

  // —— 阴影：高度图软阴影 × 晶树投影 ——
  float sh = terrainShadow(p + N0 * 0.3, uSunDir);
  if(r < 90.0) sh *= treeShadow(p, uSunDir);

  // —— 光照：主星（含包裹光）、伴星、半球环境 ——
  float ndl = dot(N, uSunDir);
  float lit = mix(max(ndl, 0.0), max((ndl + 0.3) / 1.3, 0.0), 0.45 * (1.0 - rockMask));
  vec3 col = albedo * (uSunColor * lit * sh + uSun2Color * max(dot(N, uSun2Dir), 0.0) + hemiAmb(N) * 1.25);

  // 迎光前向散射：沙丘脊线在逆光中泛金边
  float fwd = pow(max(dot(viewDir, uSunDir), 0.0), 5.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  col += uSunColor * fwd * rim * 0.35 * (1.0 - rockMask) * (0.3 + 0.7 * sh);

  // 沙粒闪光
  float g = hash12(floor(p.xz * 18.0));
  float glint = step(0.986, g) * pow(max(dot(reflect(viewDir, N), uSunDir), 0.0), 40.0) * fade * fade;
  col += uSunColor * glint * 2.5 * sh * (1.0 - rockMask);

  // —— 生物荧光菌丝网（扭曲 Voronoi 边界，抗锯齿）——
  vec2 vp = p.xz * 0.09 + vec2(snoise(p * 0.021), snoise(p * 0.021 + 7.3)) * 1.4;
  vec3 vor = voronoiEdge(vp);
  float w1 = fwidth(vor.x) * 1.2;
  float vein = 1.0 - smoothstep(0.035, 0.035 + w1 + 0.02, vor.x);
  vec3 vor2 = voronoiEdge(vp * 3.1 + 4.0);
  float w2 = fwidth(vor2.x) * 1.2;
  float vein2 = (1.0 - smoothstep(0.02, 0.02 + w2 + 0.015, vor2.x)) * 0.45;
  float veinMask = smoothstep(115.0, 25.0, r) * (1.0 - rockMask * 0.75) * smoothstep(220.0, 40.0, dist);
  // 能量向树心回流（相位随 r 增大，随时间向内移动）
  float pulse = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(r * 0.22 + uTime * 1.4 + vor.y * 6.2831), 3.0);
  vec3 veinCol = mix(vec3(0.10, 1.0, 0.80), vec3(0.42, 0.50, 1.0), vor.y);

  float waveFront = uWaveAmp * exp(-pow((r - uWave) / 6.0, 2.0));
  float waveFill = uWaveAmp * smoothstep(uWave + 6.0, uWave - 6.0, r);
  float age = uTime - uRipple.w;
  float dR = length(p.xz - uRipple.xz);
  float ring = age > 0.0 ? exp(-pow((dR - age * 22.0) / 3.0, 2.0)) * exp(-age * 0.55) : 0.0;
  float cur = uCursor.w * smoothstep(8.0, 0.0, length(p.xz - uCursor.xz));

  float veinI = (vein + vein2) * veinMask * (pulse * (0.55 + 0.45 * uTreeGlow) + waveFill * 1.6 + waveFront * 4.0 + ring * 5.0 + cur * 2.5);
  col += veinCol * veinI * 1.7;
  // 冲击波与涟漪本身的地面辉光
  col += vec3(0.45, 0.85, 1.0) * waveFront * 0.35 * smoothstep(200.0, 0.0, r);
  col += veinCol * ring * 0.18;
  col += veinCol * cur * 0.06;

  // 晶树的青色漫射光池
  float pool = 1.0 / (1.0 + pow(r / 13.0, 2.0));
  col += albedo * vec3(0.12, 0.70, 0.66) * pool * (1.1 * uTreeGlow + 2.5 * uBloom) * max(N.y, 0.2);

  col = applyFog(col, p);
  gl_FragColor = vec4(col, 1.0);
}
`;
