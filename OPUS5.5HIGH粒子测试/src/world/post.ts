import * as THREE from "three";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

const QUAD_VS = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// 体积光：从主星屏幕位置做径向步进；alpha 通道是天空掩码（天空 0 / 物体 1）
const RAYS_FS = /* glsl */ `
uniform sampler2D tScene;
uniform vec2 uSunUv;
uniform float uStrength;
uniform float uTime;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  const int N = 90;
  vec2 delta = (vUv - uSunUv) * (1.0 / float(N)) * 0.92;
  vec2 uv = vUv - delta * hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  float illum = 1.0;
  vec3 acc = vec3(0.0);
  for(int i = 0; i < N; i++){
    uv -= delta;
    vec4 s = texture2D(tScene, clamp(uv, 0.0, 1.0));
    float sky = 1.0 - clamp(s.a, 0.0, 1.0);
    vec3 c = min(max(s.rgb - 1.2, 0.0), vec3(8.0)) * sky;
    acc += c * illum;
    illum *= 0.968;
  }
  gl_FragColor = vec4(acc * 0.022 * uStrength, 1.0);
}
`;

// 终调色：径向色差 + 体积光合成 + 曝光 + ACES + 分离色调 + S 曲线 + 暗角 + 颗粒 + sRGB
const FINAL_FS = /* glsl */ `
uniform sampler2D tScene;
uniform sampler2D tRays;
uniform float uExposure;
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uRayTint;
varying vec2 vUv;
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec3 aces(vec3 x){
  const float a = 2.51; const float b = 0.03; const float c = 2.43; const float d = 0.59; const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}
vec3 toSRGB(vec3 c){
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
void main(){
  vec2 dc = vUv - 0.5;
  float r2 = dot(dc, dc);
  vec2 off = dc * r2 * 0.012;
  vec3 col;
  col.r = texture2D(tScene, vUv - off).r;
  col.g = texture2D(tScene, vUv).g;
  col.b = texture2D(tScene, vUv + off).b;
  col += texture2D(tRays, vUv).rgb * uRayTint;
  col *= uExposure;
  col *= vec3(1.03, 1.0, 0.97);
  col = aces(col);
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, col * vec3(0.90, 0.96, 1.14), (1.0 - smoothstep(0.0, 0.45, l)) * 0.45);
  col = mix(col, col * vec3(1.06, 1.0, 0.92), smoothstep(0.45, 1.0, l) * 0.35);
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);
  col = mix(vec3(l), col, 0.96);
  float vig = smoothstep(1.05, 0.28, length(dc * vec2(1.0, 0.9)) * 1.25);
  col *= mix(0.62, 1.0, vig);
  col = toSRGB(clamp(col, 0.0, 1.0));
  float n = hash(vUv * uRes + fract(uTime * 7.13) * 400.0) - 0.5;
  col += n * 0.028;
  gl_FragColor = vec4(col, 1.0);
}
`;

export class Post {
  private renderer: THREE.WebGLRenderer;
  private rtScene: THREE.WebGLRenderTarget;
  private rtRays: THREE.WebGLRenderTarget;
  bloom: UnrealBloomPass;
  private quad: FullScreenQuad;
  private raysMat: THREE.ShaderMaterial;
  private finalMat: THREE.ShaderMaterial;
  exposure = 0;
  rayStrength = 1;
  private sunWorld = new THREE.Vector3();
  private fwd = new THREE.Vector3();

  constructor(renderer: THREE.WebGLRenderer, w: number, h: number) {
    this.renderer = renderer;
    const hdr =
      renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float");
    const type = hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.rtScene = new THREE.WebGLRenderTarget(w, h, { type, samples: 4 });
    this.rtRays = new THREE.WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), { type });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.55, 0.6, 1.0);
    this.quad = new FullScreenQuad();
    this.raysMat = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, uSunUv: { value: new THREE.Vector2(0.5, 0.5) }, uStrength: { value: 1 }, uTime: { value: 0 } },
      vertexShader: QUAD_VS,
      fragmentShader: RAYS_FS,
      depthTest: false,
      depthWrite: false,
    });
    this.finalMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null },
        tRays: { value: null },
        uExposure: { value: 0 },
        uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(w, h) },
        uRayTint: { value: new THREE.Vector3(1.0, 0.62, 0.36) },
      },
      vertexShader: QUAD_VS,
      fragmentShader: FINAL_FS,
      depthTest: false,
      depthWrite: false,
    });
  }

  setSize(w: number, h: number) {
    this.rtScene.setSize(w, h);
    this.rtRays.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    this.bloom.setSize(w, h);
    (this.finalMat.uniforms.uRes.value as THREE.Vector2).set(w, h);
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, sunDir: THREE.Vector3, dt: number, t: number) {
    const r = this.renderer;
    r.setRenderTarget(this.rtScene);
    r.setClearColor(0x000000, 0);
    r.clear();
    r.render(scene, camera);

    // 主星屏幕坐标与可见度
    this.sunWorld.copy(camera.position).addScaledVector(sunDir, 1000).project(camera);
    camera.getWorldDirection(this.fwd);
    const facing = THREE.MathUtils.smoothstep(this.fwd.dot(sunDir), 0.05, 0.45);
    const sx = this.sunWorld.x * 0.5 + 0.5;
    const sy = this.sunWorld.y * 0.5 + 0.5;
    const outside = Math.max(Math.abs(sx - 0.5) - 0.5, Math.abs(sy - 0.5) - 0.5, 0);
    const vis = facing * (1 - THREE.MathUtils.smoothstep(outside, 0.0, 0.6));
    (this.raysMat.uniforms.uSunUv.value as THREE.Vector2).set(sx, sy);
    this.raysMat.uniforms.uStrength.value = vis * this.rayStrength;
    this.raysMat.uniforms.uTime.value = t;
    this.raysMat.uniforms.tScene.value = this.rtScene.texture;
    r.setRenderTarget(this.rtRays);
    this.quad.material = this.raysMat;
    this.quad.render(r);

    this.bloom.render(r, this.rtScene, this.rtScene, dt, false);

    this.finalMat.uniforms.tScene.value = this.rtScene.texture;
    this.finalMat.uniforms.tRays.value = this.rtRays.texture;
    this.finalMat.uniforms.uExposure.value = this.exposure;
    this.finalMat.uniforms.uTime.value = t;
    r.setRenderTarget(null);
    this.quad.material = this.finalMat;
    this.quad.render(r);
  }

  dispose() {
    this.rtScene.dispose();
    this.rtRays.dispose();
    this.bloom.dispose();
    this.quad.dispose();
    this.raysMat.dispose();
    this.finalMat.dispose();
  }
}
