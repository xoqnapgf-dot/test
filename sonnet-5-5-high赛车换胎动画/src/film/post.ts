// Post stack: MSAA HDR scene -> depth-of-field + directional/radial motion blur -> bloom -> filmic tonemap -> lens/grade/grain.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const DOF_FRAG = `
precision highp float;
uniform sampler2D tDiffuse; uniform sampler2D tDepth;
uniform float uNear, uFar, uFocus, uAperture, uZoom, uHeight;
uniform vec2 uRes; uniform vec2 uVbg; uniform vec2 uVcar; uniform vec3 uCar; // xy uv, z radius
varying vec2 vUv;
float lin(vec2 uv){ float d = texture2D(tDepth, uv).x; float z = d*2.0-1.0; return (2.0*uNear*uFar)/(uFar+uNear - z*(uFar-uNear)); }
float cocAt(vec2 uv){ float d = lin(uv); return clamp(abs(d-uFocus)/max(d,0.2), 0.0, 1.0); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  float maxR = uAperture * 16.0 * (uHeight/720.0);
  float c0 = cocAt(vUv);
  vec3 col = texture2D(tDiffuse, vUv).rgb;
  float r0 = c0*maxR;
  if(maxR > 0.2 && r0 > 0.35){
    vec3 acc = col; float wsum = 1.0;
    float rot = hash(vUv*uRes)*6.2831;
    for(int i=0;i<30;i++){
      float fi = float(i)+1.0;
      float rr = sqrt(fi/30.0);
      float a = fi*2.39996 + rot;
      vec2 off = vec2(cos(a), sin(a))*rr*r0/uRes;
      vec2 suv = vUv + off;
      float cs = cocAt(suv)*maxR;
      float w = (cs >= rr*r0*0.8) ? 1.0 : 0.15;
      vec3 s = texture2D(tDiffuse, suv).rgb;
      s = mix(s, s*s*0.6+s, clamp(luma(s)-1.2,0.0,1.0)*0.0);
      acc += s*w; wsum += w;
    }
    col = acc/wsum;
  }
  // motion blur: car region uses car velocity, background uses camera velocity
  float dcar = length((vUv-uCar.xy)*vec2(uRes.x/uRes.y,1.0));
  float m = smoothstep(uCar.z, uCar.z*1.7, dcar);
  vec2 v = mix(uVcar, uVbg, m);
  float vl = length(v*uRes);
  if(vl > 1.5){
    vec3 acc = col; float ws=1.0;
    float j = hash(vUv*uRes+1.7)-0.5;
    for(int i=0;i<14;i++){
      float k = (float(i)/13.0 - 0.5 + j*0.07);
      acc += texture2D(tDiffuse, vUv + v*k).rgb; ws += 1.0;
    }
    col = mix(col, acc/ws, clamp(vl/6.0,0.0,1.0));
  }
  if(uZoom > 0.001){
    vec2 dir = (vec2(0.5,0.5)-vUv);
    vec3 acc = col; float ws = 1.0;
    for(int i=1;i<=14;i++){
      float k = float(i)/14.0*uZoom*0.14;
      acc += texture2D(tDiffuse, vUv + dir*k).rgb; ws += 1.0;
    }
    col = mix(col, acc/ws, clamp(length(dir)*2.6,0.0,1.0)*0.95);
  }
  gl_FragColor = vec4(col,1.0);
}`.replace('luma(s)', 'dot(s,vec3(0.3,0.5,0.2))');

const FINAL_FRAG = `
precision highp float;
uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVig, uCA, uFade, uFlash, uAspect;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 d = vUv-0.5;
  float r2 = dot(d*vec2(uAspect,1.0), d*vec2(uAspect,1.0));
  vec2 ca = d*uCA*(0.4+r2*3.0);
  vec3 c;
  c.r = texture2D(tDiffuse, vUv+ca).r;
  c.g = texture2D(tDiffuse, vUv).g;
  c.b = texture2D(tDiffuse, vUv-ca).b;
  // grade: teal shadows, warm highlights, soft S-curve
  float l = dot(c, vec3(0.2126,0.7152,0.0722));
  c = mix(c*vec3(0.90,1.0,1.10), c*vec3(1.08,1.0,0.90), smoothstep(0.18,0.85,l));
  c = clamp(c,0.0,1.0);
  c = c*c*(3.0-2.0*c)*0.35 + c*0.65;
  float g = dot(c, vec3(0.299,0.587,0.114));
  c = mix(vec3(g), c, 1.12);
  c *= 1.0 - uVig*smoothstep(0.12,0.62,r2);
  float n = hash(vUv*vec2(1920.0,1080.0)+fract(uTime*7.31)*100.0) - 0.5;
  c += n*uGrain*(1.0-g*0.6);
  c += uFlash;
  c *= uFade;
  gl_FragColor = vec4(c,1.0);
}`;

class ShaderQuadPass extends Pass {
  fsQuad: FullScreenQuad;
  material: THREE.ShaderMaterial;
  constructor(frag: string, uniforms: Record<string, THREE.IUniform>) {
    super();
    this.material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }',
      fragmentShader: frag,
      depthTest: false,
      depthWrite: false,
    });
    this.fsQuad = new FullScreenQuad(this.material);
  }
  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, readBuffer: THREE.WebGLRenderTarget) {
    this.material.uniforms.tDiffuse.value = readBuffer.texture;
    if (this.material.uniforms.tDepth) this.material.uniforms.tDepth.value = readBuffer.depthTexture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.fsQuad.render(renderer);
  }
  dispose() {
    this.material.dispose();
    this.fsQuad.dispose();
  }
}

export interface PostParams {
  near: number;
  far: number;
  focus: number;
  aperture: number;
  zoom: number;
  vbg: THREE.Vector2;
  vcar: THREE.Vector2;
  car: THREE.Vector3;
  time: number;
  fade: number;
  flash: number;
  bloom: number;
}

export class Post {
  composer: EffectComposer;
  private dof: ShaderQuadPass;
  private fin: ShaderQuadPass;
  private bloom: UnrealBloomPass;
  private rt: THREE.WebGLRenderTarget;
  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, w: number, h: number) {
    const depth = new THREE.DepthTexture(w, h);
    depth.type = THREE.UnsignedIntType;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: depth });
    this.composer = new EffectComposer(renderer, this.rt);
    this.composer.addPass(new RenderPass(scene, camera));
    this.dof = new ShaderQuadPass(DOF_FRAG, {
      tDiffuse: { value: null },
      tDepth: { value: null },
      uNear: { value: 0.08 },
      uFar: { value: 1200 },
      uFocus: { value: 5 },
      uAperture: { value: 0 },
      uZoom: { value: 0 },
      uHeight: { value: h },
      uRes: { value: new THREE.Vector2(w, h) },
      uVbg: { value: new THREE.Vector2() },
      uVcar: { value: new THREE.Vector2() },
      uCar: { value: new THREE.Vector3(0.5, 0.5, 0.2) },
    });
    this.composer.addPass(this.dof);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.6, 0.7, 0.9);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.fin = new ShaderQuadPass(FINAL_FRAG, {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uGrain: { value: 0.06 },
      uVig: { value: 0.62 },
      uCA: { value: 0.0035 },
      uFade: { value: 1 },
      uFlash: { value: 0 },
      uAspect: { value: w / h },
    });
    this.composer.addPass(this.fin);
  }
  setSize(w: number, h: number) {
    this.composer.setSize(w, h);
    this.dof.material.uniforms.uRes.value.set(w, h);
    this.dof.material.uniforms.uHeight.value = h;
    this.fin.material.uniforms.uAspect.value = w / h;
  }
  render(p: PostParams) {
    const u = this.dof.material.uniforms;
    u.uNear.value = p.near;
    u.uFar.value = p.far;
    u.uFocus.value = p.focus;
    u.uAperture.value = p.aperture;
    u.uZoom.value = p.zoom;
    u.uVbg.value.copy(p.vbg);
    u.uVcar.value.copy(p.vcar);
    u.uCar.value.copy(p.car);
    this.bloom.strength = p.bloom;
    const f = this.fin.material.uniforms;
    f.uTime.value = p.time;
    f.uFade.value = p.fade;
    f.uFlash.value = p.flash;
    this.composer.render();
  }
  dispose() {
    this.composer.dispose();
    this.dof.dispose();
    this.fin.dispose();
    this.rt.dispose();
  }
}
