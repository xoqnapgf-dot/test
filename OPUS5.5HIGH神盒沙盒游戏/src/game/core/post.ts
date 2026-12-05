import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

/**
 * Final display-space pass: tilt-shift (miniature look, focused on the player),
 * chromatic aberration, colour grade, vignette, film grain, fades.
 * Adapted from three's HorizontalTiltShift weighting idea (|r - vUv.y|) but done
 * as a single 2D poisson gather so it works with one pass.
 */
const FinalShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uFocus: { value: new THREE.Vector2(0.5, 0.5) },
    uBand: { value: 0.16 },
    uBlur: { value: 7.0 },
    uTime: { value: 0 },
    uGrain: { value: 0.035 },
    uVig: { value: 0.32 },
    uCA: { value: 1.0 },
    uSat: { value: 1.08 },
    uFade: { value: 0 },
    uFlash: { value: 0 },
    uTint: { value: new THREE.Color(1, 1, 1) },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform vec2 uRes; uniform vec2 uFocus; uniform float uBand, uBlur, uTime, uGrain, uVig, uCA, uSat, uFade, uFlash; uniform vec3 uTint;
    varying vec2 vUv;
    const int TAPS = 12;
    vec2 disk[12];
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      disk[0]=vec2(-0.326,-0.406);disk[1]=vec2(-0.840,-0.074);disk[2]=vec2(-0.696,0.457);disk[3]=vec2(-0.203,0.621);
      disk[4]=vec2(0.962,-0.195);disk[5]=vec2(0.473,-0.480);disk[6]=vec2(0.519,0.767);disk[7]=vec2(0.185,-0.893);
      disk[8]=vec2(0.507,0.064);disk[9]=vec2(0.896,0.412);disk[10]=vec2(-0.322,-0.933);disk[11]=vec2(-0.792,-0.598);
      float dy = abs(vUv.y - uFocus.y);
      float amt = smoothstep(uBand, uBand + 0.38, dy);
      vec2 px = 1.0 / uRes;
      vec2 centered = vUv - 0.5;
      float r2 = dot(centered, centered);
      vec2 caOff = centered * r2 * 0.012 * uCA;
      vec3 col;
      if (amt > 0.01 && uBlur > 0.01) {
        vec3 acc = texture2D(tDiffuse, vUv).rgb; float wsum = 1.0;
        float rot = hash(vUv*uRes) * 6.2831;
        mat2 R = mat2(cos(rot), -sin(rot), sin(rot), cos(rot));
        for (int i=0;i<TAPS;i++){
          vec2 o = R * disk[i] * amt * uBlur * px * (uRes.y/900.0);
          vec3 s = texture2D(tDiffuse, vUv + o).rgb;
          float w = 1.0 + dot(s, vec3(0.3,0.6,0.1)) * 0.6; // bokeh-ish highlight bias
          acc += s*w; wsum += w;
        }
        col = acc / wsum;
      } else {
        col.r = texture2D(tDiffuse, vUv + caOff).r;
        col.g = texture2D(tDiffuse, vUv).g;
        col.b = texture2D(tDiffuse, vUv - caOff).b;
      }
      // grade: gentle filmic S-curve + saturation + tint
      float l = dot(col, vec3(0.2126,0.7152,0.0722));
      col = mix(vec3(l), col, uSat);
      col = col * uTint;
      col = mix(col, col*col*(3.0-2.0*col), 0.22);
      // lifted shadows toward cool, highlights warm
      col += vec3(-0.004, 0.0, 0.012) * (1.0 - l);
      // vignette
      float v = smoothstep(0.95, 0.2, length(centered*vec2(1.0, uRes.y/uRes.x)*1.25));
      col *= mix(1.0 - uVig, 1.0, v);
      // grain
      float g = hash(vUv*uRes + fract(uTime)*100.0) - 0.5;
      col += g * uGrain;
      col = mix(col, vec3(1.0, 0.97, 0.9), uFlash);
      col *= 1.0 - uFade;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export type Quality = "high" | "medium" | "low";

export class Post {
  composer: EffectComposer;
  bloom: UnrealBloomPass;
  final: ShaderPass;
  enabled = true;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.Camera;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, quality: Quality) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, {
      type: THREE.HalfFloatType,
      samples: quality === "high" ? 4 : quality === "medium" ? 2 : 0,
    });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.setPixelRatio(renderer.getPixelRatio());
    this.composer.addPass(new RenderPass(scene, camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.55, 0.5, 1.0);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.final = new ShaderPass(FinalShader);
    this.composer.addPass(this.final);
    this.applyQuality(quality);
  }

  applyQuality(q: Quality) {
    this.bloom.enabled = q !== "low";
    this.final.uniforms.uBlur.value = q === "high" ? 7 : q === "medium" ? 5 : 0;
    this.final.uniforms.uCA.value = q === "low" ? 0 : 1;
  }

  setSize(w: number, h: number) {
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(w, h);
    const s = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.final.uniforms.uRes.value.set(s.x, s.y);
  }

  render(dt: number) {
    this.final.uniforms.uTime.value += dt;
    if (this.enabled) this.composer.render(dt);
    else this.renderer.render(this.scene, this.camera);
  }
}
