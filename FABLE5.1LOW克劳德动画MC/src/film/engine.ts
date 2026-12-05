import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FinalShader } from './shaders';
import { Clawd } from './clawd';
import { FilmAudio } from './audio';
import { noise2 } from './util';

export interface FX {
  flash: number;
  flashColor: THREE.Color;
  fade: number;
  bloom: number;
  bloomThreshold: number;
  vignette: number;
  grain: number;
  aberration: number;
  tint: THREE.Color;
  shake: number;
}

export interface Shot {
  name: string;
  start: number;
  end: number;
  scene: THREE.Scene;
  enter(ctx: FilmContext): void;
  update(t: number, lt: number, ctx: FilmContext): void;
}

export interface FilmContext {
  camera: THREE.PerspectiveCamera;
  clawd: Clawd;
  fx: FX;
  envDark: THREE.Texture;
  envSky: THREE.Texture;
  envSea: THREE.Texture;
  renderer: THREE.WebGLRenderer;
}

export const FILM_LENGTH = 60.5;

export class Film {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  renderPass: RenderPass;
  bloom: UnrealBloomPass;
  finalPass: ShaderPass;
  camera: THREE.PerspectiveCamera;
  clawd = new Clawd();
  audio = new FilmAudio();
  shots: Shot[] = [];
  ctx: FilmContext;
  time = 0;
  playing = false;
  ended = false;
  private active: Shot | null = null;
  private raf = 0;
  private last = 0;
  private fx: FX = {
    flash: 0,
    flashColor: new THREE.Color(1, 1, 1),
    fade: 1,
    bloom: 0.6,
    bloomThreshold: 0.85,
    vignette: 0.35,
    grain: 0.045,
    aberration: 0.0025,
    tint: new THREE.Color(1, 1, 1),
    shake: 0,
  };
  onTime?: (t: number) => void;
  onEnd?: () => void;

  constructor(public canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 400);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    const envDark = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const envSky = pmrem.fromScene(makeGradientSky(0xffd2a0, 0x6fa3d8, 0x3b2a1a, 1.4), 0.04).texture;
    const envSea = pmrem.fromScene(makeGradientSky(0x9fe8ff, 0x0b3a52, 0x03131c, 1.0), 0.04).texture;

    this.ctx = { camera: this.camera, clawd: this.clawd, fx: this.fx, envDark, envSky, envSea, renderer: this.renderer };

    const size = new THREE.Vector2(1920, 1080);
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(new THREE.Scene(), this.camera);
    this.composer.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(size, 0.6, 0.5, 0.85);
    this.composer.addPass(this.bloom);
    this.finalPass = new ShaderPass(FinalShader);
    this.composer.addPass(this.finalPass);
    this.composer.addPass(new OutputPass());
    this.resize();
  }

  setShots(shots: Shot[]) {
    this.shots = shots.sort((a, b) => a.start - b.start);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    (this.finalPass.uniforms.uAspect as THREE.IUniform).value = w / h;
    (this.finalPass.uniforms.uLetterbox as THREE.IUniform).value = w / h > 1.4 ? 0.055 : 0.0;
  }

  /** Deterministic render at an absolute film time. */
  seek(t: number) {
    this.time = Math.max(0, Math.min(FILM_LENGTH, t));
    this.renderFrame();
  }

  play() {
    if (this.ended || this.time >= FILM_LENGTH) {
      this.time = 0;
      this.ended = false;
    }
    this.playing = true;
    this.last = performance.now();
    cancelAnimationFrame(this.raf);
    const loop = (now: number) => {
      if (!this.playing) return;
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.time += dt;
      if (this.time >= FILM_LENGTH) {
        this.time = FILM_LENGTH;
        this.playing = false;
        this.ended = true;
        this.renderFrame();
        this.audio.update(this.time, false);
        this.onEnd?.();
        return;
      }
      this.renderFrame();
      this.audio.update(this.time, true);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  pause() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.audio.update(this.time, false);
  }

  renderFrame() {
    const t = this.time;
    const shot = this.shots.find((s) => t >= s.start && t < s.end) ?? this.shots[this.shots.length - 1];
    if (shot !== this.active) {
      this.active = shot;
      shot.enter(this.ctx);
      this.renderPass.scene = shot.scene;
    }
    // Reset per-frame fx defaults; shots override.
    const fx = this.fx;
    fx.flash = 0;
    fx.fade = 0;
    fx.shake = 0;
    fx.bloom = 0.6;
    fx.bloomThreshold = 0.85;
    fx.vignette = 0.35;
    fx.grain = 0.045;
    fx.aberration = 0.0025;
    fx.tint.setRGB(1, 1, 1);
    this.camera.up.set(0, 1, 0);
    this.camera.fov = 45;
    shot.update(t, t - shot.start, this.ctx);
    this.clawd.update(t);
    // Subtle handheld micro-motion in camera space + optional shake.
    const sh = 0.0025 + fx.shake;
    const n1 = noise2(t * 1.3, 2.1) - 0.5;
    const n2 = noise2(t * 1.1, 9.7) - 0.5;
    const n3 = noise2(t * 17.0, 4.2) - 0.5;
    const n4 = noise2(t * 19.0, 1.5) - 0.5;
    this.camera.rotateX(n1 * 0.004 + n3 * sh);
    this.camera.rotateY(n2 * 0.004 + n4 * sh);
    this.camera.updateProjectionMatrix();

    this.bloom.strength = fx.bloom;
    this.bloom.threshold = fx.bloomThreshold;
    const u = this.finalPass.uniforms;
    u.uTime.value = t;
    u.uFlash.value = fx.flash;
    (u.uFlashColor.value as THREE.Color).copy(fx.flashColor);
    u.uFade.value = fx.fade;
    u.uVignette.value = fx.vignette;
    u.uGrain.value = fx.grain;
    u.uAberration.value = fx.aberration;
    (u.uTint.value as THREE.Color).copy(fx.tint);
    this.composer.render();
    this.onTime?.(t);
  }

  dispose() {
    this.pause();
    this.audio.dispose();
    this.renderer.dispose();
  }
}

/** Simple gradient sky scene for PMREM environment lighting. */
function makeGradientSky(top: number, horizon: number, bottom: number, intensity: number) {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      top: { value: new THREE.Color(top) },
      hor: { value: new THREE.Color(horizon) },
      bot: { value: new THREE.Color(bottom) },
      k: { value: intensity },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top,hor,bot; uniform float k; varying vec3 vP; void main(){ float y = normalize(vP).y; vec3 c = y > 0.0 ? mix(hor, top, pow(y, 0.6)) : mix(hor, bot, pow(-y, 0.5)); gl_FragColor = vec4(c * k, 1.0); }`,
  });
  s.add(new THREE.Mesh(geo, mat));
  // sun blob
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(4, 16, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.9, 0.7).multiplyScalar(6) }),
  );
  sun.position.set(-20, 12, -40);
  s.add(sun);
  return s;
}
