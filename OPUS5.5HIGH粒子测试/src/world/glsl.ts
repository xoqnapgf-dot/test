// 全部材质共用的 GLSL 函数库
// 注意：three.js ShaderMaterial 会自动注入 cameraPosition / modelMatrix / viewMatrix 等

/** 哈希 + Ashima 3D 单纯形噪声 + FBM */
export const NOISE = /* glsl */ `
float hash11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float hash13(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
vec3 hash33(vec3 p3){ p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yxx) * p3.zyx); }

vec3 mod289(vec3 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v){
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm3(vec3 p){
  float a = 0.5; float s = 0.0;
  for(int i = 0; i < 5; i++){ s += a * snoise(p); p = p * 2.03 + vec3(17.1, 3.7, 9.2); a *= 0.5; }
  return s;
}
float fbm3lo(vec3 p){
  float a = 0.5; float s = 0.0;
  for(int i = 0; i < 3; i++){ s += a * snoise(p); p = p * 2.07 + vec3(5.3, 11.9, 1.7); a *= 0.5; }
  return s;
}
`;

/** Inigo Quilez 精确 Voronoi 边界距离（两遍法），返回 (边界距离, 细胞哈希, F1) */
export const VORONOI = /* glsl */ `
vec3 voronoiEdge(vec2 x){
  vec2 n = floor(x); vec2 f = fract(x);
  vec2 mg = vec2(0.0); vec2 mr = vec2(0.0); float md = 8.0;
  for(int j = -1; j <= 1; j++){
    for(int i = -1; i <= 1; i++){
      vec2 g = vec2(float(i), float(j));
      vec2 r = g + hash22(n + g) - f;
      float d = dot(r, r);
      if(d < md){ md = d; mr = r; mg = g; }
    }
  }
  float F1 = sqrt(md);
  md = 8.0;
  for(int j = -2; j <= 2; j++){
    for(int i = -2; i <= 2; i++){
      vec2 g = mg + vec2(float(i), float(j));
      vec2 r = g + hash22(n + g) - f;
      vec2 dr = r - mr;
      if(dot(dr, dr) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(dr)));
    }
  }
  return vec3(md, hash12(n + mg), F1);
}
`;

/** 大气：光照 uniform、高度雾（解析积分）、天空近似、半球环境光 */
export const ATMOS = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSun2Dir;
uniform vec3 uSun2Color;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uFogFalloff;

const vec3 SKY_AMB = vec3(0.055, 0.060, 0.135);
const vec3 GND_AMB = vec3(0.070, 0.040, 0.050);

vec3 fogTint(vec3 rd){
  float s = max(dot(rd, uSunDir), 0.0);
  return uFogColor + uSunColor * (0.05 * s * s + 0.14 * pow(s, 10.0) + 0.32 * pow(s, 60.0));
}

// Inigo Quilez 高度雾：沿视线对指数高度密度做解析积分
vec3 applyFog(vec3 col, vec3 wpos){
  vec3 ro = cameraPosition;
  vec3 d = wpos - ro;
  float dist = length(d);
  vec3 rd = d / max(dist, 0.0001);
  float ry = rd.y;
  if(abs(ry) < 0.001) ry = ry < 0.0 ? -0.001 : 0.001;
  float b = uFogFalloff;
  float f = (uFogDensity / b) * exp(-ro.y * b) * (1.0 - exp(-dist * ry * b)) / ry;
  f = 1.0 - exp(-max(f, 0.0));
  return mix(col, fogTint(rd), clamp(f, 0.0, 1.0));
}

vec3 hemiAmb(vec3 n){ return mix(GND_AMB, SKY_AMB, n.y * 0.5 + 0.5); }

vec3 skyApprox(vec3 rd){
  vec3 c = mix(fogTint(rd), vec3(0.014, 0.016, 0.050), smoothstep(0.0, 0.55, rd.y));
  c = mix(c, GND_AMB * 0.9, smoothstep(0.0, -0.25, rd.y));
  float s = max(dot(rd, uSunDir), 0.0);
  c += uSunColor * pow(s, 400.0) * 6.0;
  return c;
}

// 薄膜干涉（自由膜）：R ∝ sin²(δ/2) = 0.5 - 0.5cosδ，δ = 4π n d cosθt / λ
vec3 thinFilm(float cosI, float thicknessNm, float n){
  float sin2 = max(1.0 - cosI * cosI, 0.0) / (n * n);
  float cosT = sqrt(max(1.0 - sin2, 0.0));
  vec3 delta = 12.5663706 * n * thicknessNm * cosT / vec3(650.0, 532.0, 450.0);
  return 0.5 - 0.5 * cos(delta);
}
`;

/** 屏幕空间导数凹凸（Mikkelsen surface gradient），无需切线 */
export const PERTURB = /* glsl */ `
vec3 perturbNormal(vec3 N, vec3 p, float h){
  vec3 dpdx = dFdx(p); vec3 dpdy = dFdy(p);
  float dhdx = dFdx(h); float dhdy = dFdy(h);
  vec3 r1 = cross(dpdy, N); vec3 r2 = cross(N, dpdx);
  float det = dot(dpdx, r1);
  vec3 grad = sign(det) * (dhdx * r1 + dhdy * r2);
  return normalize(abs(det) * N - grad);
}
`;

/** 高度图软阴影：沿太阳方向在烘焙的高度纹理上步进（地形 / 岩石 / 晶簇共用） */
export const TERRAIN_SHADOW = /* glsl */ `
uniform sampler2D uHeight;
uniform float uSize;
uniform float uHN;
float heightTex(vec2 xz){
  vec2 uv = (xz / uSize + 0.5) * ((uHN - 1.0) / uHN) + 0.5 / uHN;
  return texture2D(uHeight, uv).r;
}
float terrainShadow(vec3 p, vec3 L){
  float res = 1.0;
  float t = 0.6;
  for(int i = 0; i < 56; i++){
    vec3 q = p + L * t;
    if(abs(q.x) > uSize * 0.5 || abs(q.z) > uSize * 0.5 || q.y > 150.0) break;
    float d = q.y - heightTex(q.xz);
    res = min(res, 10.0 * d / t);
    if(res < 0.0) break;
    t += 0.5 + t * 0.06;
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}
`;

/** 树枝摇摆：只依赖位置与沿枝距离，父子枝交界处连续不开裂 */
export const SWAY = /* glsl */ `
vec3 sway(vec3 p, float dist, float t, float maxDist, float bloom){
  float k = pow(clamp(max(dist, 0.0) / maxDist, 0.0, 1.0), 1.8);
  vec3 w = vec3(sin(t * 0.53 + p.y * 0.07 + p.z * 0.03), 0.0, cos(t * 0.41 + p.y * 0.06 + p.x * 0.04)) * 0.85;
  w += vec3(sin(t * 1.7 + p.x * 0.3), sin(t * 1.3 + p.z * 0.25) * 0.5, cos(t * 1.9 + p.y * 0.3)) * 0.12;
  return w * k * (1.0 + bloom * 0.6);
}
`;
