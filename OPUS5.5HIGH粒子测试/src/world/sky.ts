import * as THREE from "three";
import { ATMOS, NOISE } from "./glsl";
import { shared } from "./uniforms";

/** 行星方向：左上方，部分沉在远山之后 */
const az = THREE.MathUtils.degToRad(-26);
const el = THREE.MathUtils.degToRad(15.5);
export const PLANET_DIR = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();

export function buildSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...shared, uPlanetDir: { value: PLANET_DIR } },
    vertexShader: SKY_VS,
    fragmentShader: SKY_FS,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(2000, 64, 32), mat);
  mesh.renderOrder = -1000;
  mesh.frustumCulled = false;
  return mesh;
}

const SKY_VS = /* glsl */ `
varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
  gl_Position.z = gl_Position.w;
}
`;

const SKY_FS = /* glsl */ `
${ATMOS}
${NOISE}
uniform vec3 uPlanetDir;
uniform float uAurora;
uniform float uBloom;
varying vec3 vWorld;

float stars(vec3 rd){
  float s = 0.0;
  for(int L = 0; L < 3; L++){
    float sc = 170.0 + float(L) * 160.0;
    vec3 q = rd * sc;
    vec3 id = floor(q);
    vec3 f = fract(q) - 0.5;
    float h = hash13(id + float(L) * 31.0);
    if(h > 0.962){
      vec3 off = (hash33(id) - 0.5) * 0.6;
      float d = length(f - off);
      float tw = 0.6 + 0.4 * sin(uTime * (1.0 + h * 3.0) + h * 100.0);
      s += smoothstep(0.17, 0.0, d) * (h - 0.962) / 0.038 * tw;
    }
  }
  return s;
}

vec3 aurora(vec3 rd){
  if(rd.y < 0.03) return vec3(0.0);
  vec3 acc = vec3(0.0);
  for(int i = 0; i < 18; i++){
    float fi = float(i) / 18.0;
    float h = 0.8 + fi * 1.1;
    vec2 q = rd.xz / rd.y * h;
    float n = snoise(vec3(q * 0.7 + vec2(uTime * 0.012, 0.0), uTime * 0.025 + fi * 0.3));
    float line = q.y * 0.55 + 0.7 * sin(q.x * 0.9 + uTime * 0.04) + n * 0.55 + 0.9;
    float band = exp(-line * line * 7.0);
    vec3 c = mix(vec3(0.10, 1.0, 0.62), vec3(0.75, 0.25, 1.0), fi);
    acc += c * band * (1.0 - fi * 0.6) / 18.0;
  }
  return acc * smoothstep(0.03, 0.3, rd.y);
}

// 视线方向空间内的解析行星：球体求交 + 纬向条带 + 大气边缘光，光环为平面求交，带行星投影
vec4 planet(vec3 rd){
  vec3 C = uPlanetDir * 10.0;
  float R = 1.35;
  vec3 axis = normalize(vec3(0.28, 1.0, 0.12));
  float b = dot(rd, C);
  float c = dot(C, C) - R * R;
  float h = b * b - c;
  vec4 P = vec4(0.0);
  float tP = 1e9;
  if(h > 0.0){
    tP = b - sqrt(h);
    vec3 pos = rd * tP;
    vec3 N = normalize(pos - C);
    float lat = dot(N, axis);
    float sw = snoise(N * vec3(2.5, 14.0, 2.5) + vec3(uTime * 0.003, 0.0, 0.0));
    float bands = 0.5 + 0.5 * sin(lat * 24.0 + sw * 1.8);
    vec3 base = mix(vec3(0.42, 0.30, 0.30), vec3(0.86, 0.68, 0.52), bands);
    base = mix(base, vec3(0.30, 0.27, 0.42), smoothstep(0.55, 0.95, abs(lat)));
    float ndl = dot(N, uSunDir);
    float lit = smoothstep(-0.1, 0.4, ndl);
    vec3 col = base * lit * uSunColor * 0.26 + base * vec3(0.012, 0.012, 0.03);
    float rim = pow(1.0 - max(dot(N, -rd), 0.0), 3.0);
    col += vec3(1.0, 0.55, 0.42) * rim * lit * 0.35 + vec3(0.25, 0.35, 0.8) * rim * 0.05;
    float cov = smoothstep(0.0, 0.035, sqrt(h) / R);
    P = vec4(col * cov, cov);
  }
  float den = dot(rd, axis);
  if(abs(den) > 1e-4){
    float tR = dot(C, axis) / den;
    if(tR > 0.0){
      vec3 Q = rd * tR;
      float d = length(Q - C) / R;
      if(d > 1.3 && d < 2.45){
        float pat = 0.55 + 0.45 * sin(d * 70.0 + snoise(vec3(d * 30.0, 0.0, 0.0)) * 2.0);
        pat *= smoothstep(1.3, 1.42, d) * smoothstep(2.45, 2.25, d);
        pat *= 1.0 - 0.8 * smoothstep(1.86, 1.9, d) * smoothstep(1.98, 1.94, d);
        float alpha = pat * 0.7;
        vec3 rc = vec3(0.80, 0.66, 0.54) * uSunColor * 0.2;
        vec3 oc = Q - C;
        float bb = dot(oc, uSunDir);
        float cc = dot(oc, oc) - R * R;
        float hh = bb * bb - cc;
        if(hh > 0.0 && -bb > 0.0) rc *= 0.12;
        vec4 Rg = vec4(rc * alpha, alpha);
        if(tR < tP) P = Rg + P * (1.0 - alpha);
        else P = P + Rg * (1.0 - P.a);
      }
    }
  }
  return P;
}

void main(){
  vec3 rd = normalize(vWorld - cameraPosition);
  float y = rd.y;
  vec3 hor = fogTint(rd);
  vec3 mid = vec3(0.075, 0.040, 0.115);
  vec3 zen = vec3(0.010, 0.011, 0.040);
  vec3 col = mix(hor, mid, smoothstep(0.0, 0.16, y));
  col = mix(col, zen, smoothstep(0.12, 0.75, y));
  float s = max(dot(rd, uSunDir), 0.0);
  col += uSunColor * (pow(s, 5.0) * 0.12 + pow(s, 48.0) * 0.35) * (1.0 - smoothstep(0.0, 0.6, y) * 0.6);
  // 星云带
  vec3 bn = normalize(vec3(0.3, 0.55, 0.78));
  float band = exp(-pow(dot(rd, bn) * 3.2, 2.0));
  float neb = fbm3lo(rd * 3.2 + vec3(4.0)) * 0.5 + 0.5;
  col += mix(vec3(0.20, 0.06, 0.30), vec3(0.03, 0.22, 0.28), neb) * band * neb * 0.09 * smoothstep(0.05, 0.4, y);
  // 星星
  float starVis = smoothstep(0.02, 0.3, y) * (1.0 - smoothstep(0.85, 0.99, s));
  col += vec3(0.9, 0.92, 1.0) * stars(rd) * starVis * (1.4 + uBloom);
  // 极光
  col += aurora(rd) * uAurora * 1.2;
  // 流星：每 9 秒一颗，在随机方位划过 0.9 秒
  float slot = floor(uTime / 9.0);
  float lt = uTime - slot * 9.0;
  if(lt < 0.9){
    vec3 r3 = hash33(vec3(slot, 7.0, 3.0));
    float ma = r3.x * 6.2831;
    float me = 0.35 + r3.y * 0.6;
    vec3 mc = normalize(vec3(cos(ma) * cos(me), sin(me), sin(ma) * cos(me)));
    vec3 T = normalize(cross(mc, vec3(0.0, 1.0, 0.0)));
    vec3 B = cross(T, mc);
    if(dot(rd, mc) > 0.9){
      vec2 uv = vec2(dot(rd, T), dot(rd, B));
      vec2 dir = normalize(vec2(1.0, -0.35 - r3.z * 0.5));
      float k = lt / 0.9;
      vec2 head = dir * (k * 0.28 - 0.14);
      vec2 tail = head - dir * 0.07;
      vec2 pa = uv - tail; vec2 ba = head - tail;
      float tt = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      float dd = length(pa - ba * tt);
      float m = smoothstep(0.0016, 0.0, dd) * tt * tt * sin(3.14159 * k);
      col += vec3(1.0, 0.9, 0.8) * m * 3.5;
    }
  }
  // 行星
  vec4 pl = planet(rd);
  col = col * (1.0 - pl.a) + pl.rgb;
  // 主星日轮（HDR，驱动体积光与辉光）+ 伴星
  float sunR = 0.99928;
  float disc = smoothstep(sunR - 0.00004, sunR + 0.00002, s);
  float limb = pow(clamp((s - sunR) / (1.0 - sunR), 0.0, 1.0), 0.3);
  col += uSunColor * disc * (10.0 + 6.0 * limb);
  float s2 = max(dot(rd, uSun2Dir), 0.0);
  col += uSun2Color * (smoothstep(0.99996, 0.99999, s2) * 30.0 + pow(s2, 900.0) * 1.5 + pow(s2, 60.0) * 0.08);
  if(y < 0.0) col = mix(col, hor, smoothstep(0.0, -0.05, y));
  // alpha = 0 标记天空（体积光遮挡掩码）
  gl_FragColor = vec4(col, 0.0);
}
`;
