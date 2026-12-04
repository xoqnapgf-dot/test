import * as THREE from "three";
import { GPUComputationRenderer, type Variable } from "three/examples/jsm/misc/GPUComputationRenderer.js";
import { NOISE } from "./glsl";
import { mulberry32 } from "./math";
import { TERRAIN_SIZE, TERRAIN_N } from "./terrain";

const W = 384; // 384² = 147,456 粒子

const HEIGHT_FN = /* glsl */ `
uniform sampler2D uHeight;
uniform float uSize;
uniform float uHN;
float heightTex(vec2 xz){
  vec2 uv = (xz / uSize + 0.5) * ((uHN - 1.0) / uHN) + 0.5 / uHN;
  return texture2D(uHeight, uv).r;
}
`;

const CURL = /* glsl */ `
vec3 snoiseVec3(vec3 x){
  return vec3(snoise(x), snoise(vec3(x.y - 19.1, x.z + 33.4, x.x + 47.2)), snoise(vec3(x.z + 74.2, x.x - 124.5, x.y + 99.4)));
}
vec3 curlNoise(vec3 p){
  const float e = 0.1;
  vec3 dx = vec3(e, 0.0, 0.0); vec3 dy = vec3(0.0, e, 0.0); vec3 dz = vec3(0.0, 0.0, e);
  vec3 px0 = snoiseVec3(p - dx); vec3 px1 = snoiseVec3(p + dx);
  vec3 py0 = snoiseVec3(p - dy); vec3 py1 = snoiseVec3(p + dy);
  vec3 pz0 = snoiseVec3(p - dz); vec3 pz1 = snoiseVec3(p + dz);
  float x = py1.z - py0.z - pz1.y + pz0.y;
  float y = pz1.x - pz0.x - px1.z + px0.z;
  float z = px1.y - px0.y - py1.x + py0.x;
  return vec3(x, y, z) / (2.0 * e);
}
`;

const COMMON = /* glsl */ `
uniform float uTime;
uniform float uDt;
uniform float uBurst;
uniform float uVortex;
uniform vec3 uCanopyC;
uniform vec3 uCanopyR;
${NOISE}
${HEIGHT_FN}
float lifeRate(vec2 uv){ return 0.05 + 0.05 * hash12(uv * 91.7); }
`;

const VEL_SHADER = /* glsl */ `
${COMMON}
${CURL}
void main(){
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 pos = texture2D(texturePosition, uv);
  vec4 vel = texture2D(textureVelocity, uv);
  float life = pos.w - uDt * lifeRate(uv);
  vec3 p = pos.xyz;
  vec3 v = vel.xyz;
  if(life <= 0.0){
    v = (hash33(vec3(uv * 173.1, uTime)) - 0.5) * 0.6 + vec3(0.0, 0.3, 0.0);
  } else {
    vec3 flow = curlNoise(p * 0.022 + vec3(0.0, 0.0, uTime * 0.015)) * 0.9;
    flow += vec3(0.55, 0.14, 0.18);
    float r = length(p.xz);
    flow.xz -= p.xz / max(r, 1.0) * smoothstep(90.0, 160.0, r) * 1.5;
    v += (flow - v) * min(uDt * 0.9, 1.0);
    float h = heightTex(p.xz);
    if(p.y < h + 0.6) v.y = max(v.y, (h + 0.6 - p.y) * 2.0);
    vec3 dc = p - uCanopyC;
    float dl = length(dc);
    v += (dc / max(dl, 0.1)) * uBurst * 38.0 * uDt * exp(-dl * 0.03);
    vec3 tang = normalize(vec3(-p.z, 0.0, p.x) + vec3(1e-4));
    v += tang * uVortex * 6.0 * uDt * exp(-r * 0.02);
    v.y += uVortex * 1.5 * uDt;
  }
  gl_FragColor = vec4(v, 1.0);
}
`;

const POS_SHADER = /* glsl */ `
${COMMON}
void main(){
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 pos = texture2D(texturePosition, uv);
  vec4 vel = texture2D(textureVelocity, uv);
  float life = pos.w - uDt * lifeRate(uv);
  vec3 p = pos.xyz + vel.xyz * uDt;
  if(life <= 0.0){
    vec3 rnd = hash33(vec3(uv * 211.7, uTime));
    vec3 rnd2 = hash33(vec3(uv * 91.3 + 4.0, uTime * 1.37));
    if(rnd.x < 0.7){
      vec3 d = normalize(rnd2 * 2.0 - 1.0 + vec3(1e-3));
      p = uCanopyC + d * uCanopyR * sqrt(rnd.y);
    } else {
      float a = rnd.y * 6.2831853;
      float rr = 8.0 + rnd.z * 80.0;
      vec2 xz = vec2(cos(a), sin(a)) * rr;
      p = vec3(xz.x, heightTex(xz) + 0.4, xz.y);
    }
    life = 0.6 + 0.4 * rnd2.x;
  }
  gl_FragColor = vec4(p, life);
}
`;

const RENDER_VS = /* glsl */ `
uniform sampler2D tPos;
uniform sampler2D tVel;
uniform float uScale;
uniform float uBloom;
attribute vec2 aRef;
varying float vAlpha;
varying vec3 vCol;
${NOISE}
void main(){
  vec4 pos = texture2D(tPos, aRef);
  vec4 vel = texture2D(tVel, aRef);
  vec4 mv = viewMatrix * vec4(pos.xyz, 1.0);
  float life = pos.w;
  float fade = smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.88, life);
  float h = hash12(aRef * 311.0);
  float size = (0.08 + 0.2 * h * h) * (1.0 + uBloom * 0.8);
  float px = size * uScale / max(-mv.z, 0.1);
  float a = fade;
  if(px < 1.0){ a *= px * px; px = 1.0; }
  gl_PointSize = min(px, 28.0);
  vAlpha = a;
  float spd = length(vel.xyz);
  vec3 c = mix(vec3(0.35, 1.0, 0.88), vec3(1.0, 0.72, 0.38), step(0.84, h));
  c = mix(c, vec3(0.75, 0.6, 1.0), smoothstep(0.45, 0.8, h) * 0.45);
  vCol = c * (1.3 + spd * 0.12 + uBloom * 2.2);
  gl_Position = projectionMatrix * mv;
  if(mv.z > -0.2) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

const RENDER_FS = /* glsl */ `
varying float vAlpha;
varying vec3 vCol;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  gl_FragColor = vec4(vCol * a * vAlpha, a * vAlpha);
}
`;

export class Spores {
  points: THREE.Points;
  private gpu: GPUComputationRenderer;
  private posVar: Variable;
  private velVar: Variable;
  material: THREE.ShaderMaterial;

  constructor(renderer: THREE.WebGLRenderer, heightTex: THREE.Texture, canopyC: THREE.Vector3, canopyR: THREE.Vector3) {
    const gpu = new GPUComputationRenderer(W, W, renderer);
    if (!renderer.extensions.has("EXT_color_buffer_float")) gpu.setDataType(THREE.HalfFloatType);
    const pos0 = gpu.createTexture();
    const vel0 = gpu.createTexture();
    const rng = mulberry32(555);
    const pd = pos0.image.data as Float32Array;
    const vd = vel0.image.data as Float32Array;
    for (let i = 0; i < W * W; i++) {
      const a = rng() * Math.PI * 2;
      const r = 4 + Math.pow(rng(), 0.7) * 90;
      pd[i * 4] = Math.cos(a) * r;
      pd[i * 4 + 1] = 2 + rng() * 35;
      pd[i * 4 + 2] = Math.sin(a) * r;
      pd[i * 4 + 3] = rng();
      vd[i * 4] = 0.5;
      vd[i * 4 + 1] = 0.1;
      vd[i * 4 + 2] = 0.2;
      vd[i * 4 + 3] = 1;
    }
    this.velVar = gpu.addVariable("textureVelocity", VEL_SHADER, vel0);
    this.posVar = gpu.addVariable("texturePosition", POS_SHADER, pos0);
    gpu.setVariableDependencies(this.velVar, [this.posVar, this.velVar]);
    gpu.setVariableDependencies(this.posVar, [this.posVar, this.velVar]);
    const common = () => ({
      uTime: { value: 0 },
      uDt: { value: 0.016 },
      uBurst: { value: 0 },
      uVortex: { value: 0 },
      uCanopyC: { value: canopyC },
      uCanopyR: { value: canopyR },
      uHeight: { value: heightTex },
      uSize: { value: TERRAIN_SIZE },
      uHN: { value: TERRAIN_N },
    });
    Object.assign(this.velVar.material.uniforms, common());
    Object.assign(this.posVar.material.uniforms, common());
    const err = gpu.init();
    if (err !== null) throw new Error(err);
    this.gpu = gpu;

    const geo = new THREE.BufferGeometry();
    const ref = new Float32Array(W * W * 2);
    for (let j = 0; j < W; j++)
      for (let i = 0; i < W; i++) {
        const k = j * W + i;
        ref[k * 2] = (i + 0.5) / W;
        ref[k * 2 + 1] = (j + 0.5) / W;
      }
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(W * W * 3), 3));
    geo.setAttribute("aRef", new THREE.BufferAttribute(ref, 2));
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tPos: { value: null },
        tVel: { value: null },
        uScale: { value: 500 },
        uBloom: { value: 0 },
      },
      vertexShader: RENDER_VS,
      fragmentShader: RENDER_FS,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
  }

  update(dt: number, t: number, burst: number, vortex: number, bloom: number) {
    for (const v of [this.velVar, this.posVar]) {
      const u = v.material.uniforms;
      u.uTime.value = t;
      u.uDt.value = Math.min(dt, 0.05);
      u.uBurst.value = burst;
      u.uVortex.value = vortex;
    }
    this.gpu.compute();
    this.material.uniforms.tPos.value = this.gpu.getCurrentRenderTarget(this.posVar).texture;
    this.material.uniforms.tVel.value = this.gpu.getCurrentRenderTarget(this.velVar).texture;
    this.material.uniforms.uBloom.value = bloom;
  }

  setScale(s: number) {
    this.material.uniforms.uScale.value = s;
  }

  dispose() {
    this.gpu.dispose();
  }
}
