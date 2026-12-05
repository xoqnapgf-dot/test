import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { FXAAShader } from "three/addons/shaders/FXAAShader.js";

/**
 * Finishing pass — deliberately minimal.
 * No grain, no chromatic aberration, no colour filter:
 * just a NaN scrub (safety) and a very soft lens vignette.
 */
const FinishShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uVignette: { value: 0.12 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    varying vec2 vUv;

    void main(){
      vec3 col = texture2D(tDiffuse, vUv).rgb;

      // NaN / Inf scrub — safety net only
      if (!(col.r == col.r) || !(col.g == col.g) || !(col.b == col.b)) {
        col = vec3(0.045, 0.055, 0.05);
      }
      col = clamp(col, vec3(0.0), vec3(1.0));

      // very soft lens vignette, barely visible
      vec2 center = vUv - 0.5;
      float vig = smoothstep(1.08, 0.3, length(center * vec2(1.06, 1.0)));
      col *= mix(1.0, vig, uVignette);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export interface PostPipeline {
  composer: EffectComposer;
  bloom: UnrealBloomPass;
  cinematic: ShaderPass;
  resize: (width: number, height: number, dpr: number) => void;
  render: (dt: number) => void;
  setQuality: (quality: "high" | "balanced" | "fast") => void;
  dispose: () => void;
}

export function createPost(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
): PostPipeline {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());

  // ── Anti-aliasing strategy ──
  // 1. 4× MSAA on the HDR render target (WebGL2 hardware AA — this is what
  //    stops thin mullions/ribs from shimmering during camera motion).
  // 2. FXAA as a post resolve for any residual specular/edge crawl.
  // The earlier black-tile issue was NaN in lighting math (now fixed and
  // scrubbed), not MSAA itself.
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, {
    type: THREE.HalfFloatType,
    samples: 4,
    depthBuffer: true,
    stencilBuffer: false,
  });

  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));

  // subtle, high-threshold bloom — only true emitters glow
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(size.x, size.y),
    0.28, // strength
    0.6,  // radius
    0.88, // threshold
  );
  composer.addPass(bloom);

  // tone-map to display space
  composer.addPass(new OutputPass());

  // FXAA operates on LDR output — final edge smoothing
  const fxaa = new ShaderPass(FXAAShader);
  const dpr0 = renderer.getPixelRatio();
  (fxaa.uniforms["resolution"].value as THREE.Vector2).set(
    1 / (size.x || 1),
    1 / (size.y || 1),
  );
  void dpr0;
  composer.addPass(fxaa);

  const finish = new ShaderPass(FinishShader);
  composer.addPass(finish);

  return {
    composer,
    bloom,
    cinematic: finish,
    resize: (w, h, dpr) => {
      const currentDpr = renderer.getPixelRatio();
      if (Math.abs(currentDpr - dpr) > 0.01) {
        renderer.setPixelRatio(dpr);
      }
      composer.setSize(w, h);
      (fxaa.uniforms["resolution"].value as THREE.Vector2).set(
        1 / Math.max(1, w * dpr),
        1 / Math.max(1, h * dpr),
      );
    },
    render: (dt) => {
      composer.render(dt);
    },
    setQuality: (quality) => {
      bloom.enabled = quality !== "fast";
      bloom.strength = quality === "high" ? 0.28 : 0.2;
      fxaa.enabled = true;
    },
    dispose: () => {
      composer.dispose();
      rt.dispose();
      bloom.dispose();
      fxaa.dispose();
      finish.dispose();
    },
  };
}
