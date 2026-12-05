import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { FXAAShader } from "three/addons/shaders/FXAAShader.js";
import { createMaterials } from "./materials";
import { createBuilding } from "./building";
import { createEnvironment, type WeatherState } from "./environment";
import { createEnvironmentTexture } from "./textures";
import { CHAPTERS, FILM_DURATION, chapterAt } from "../data/chapters";

export type CameraMode = "cinematic" | "free";
export type SectionAxis = "x" | "y" | "z";

export interface ScreenCallout {
  id: string;
  zh: string;
  en: string;
  metric: string;
  meta: string;
  x: number;
  y: number;
  depth: number;
  visible: boolean;
  labelX?: number;
  labelY?: number;
}

export interface FilmTelemetry {
  storyTime: number;
  duration: number;
  chapterIndex: number;
  playing: boolean;
  hours: number;
  manualTime: boolean;
  mode: CameraMode;
  section: number;
  sectionAxis: SectionAxis;
  explosion: number;
  callouts: ScreenCallout[];
  sun: {
    altitude: number;
    azimuth: number;
    kelvin: number;
    lux: number;
    daylight: number;
    night: number;
  };
  camera: {
    x: number;
    z: number;
    y: number;
    targetX: number;
    targetZ: number;
    heading: number;
    fov: number;
    planX: number;
    planY: number;
  };
  fps: number;
  quality: number;
  sectionManual: boolean;
  weather: { cloud: number; fog: number; wind: number };
}

export interface FilmCallbacks {
  onReady?: () => void;
  onError?: (error: Error) => void;
  onTelemetry?: (telemetry: FilmTelemetry) => void;
  onEnded?: () => void;
  onModeChange?: (mode: CameraMode) => void;
}

const INITIAL_TIME = 8;

const CAMERA_KEYS: Array<{ t: number; p: [number, number, number]; look: [number, number, number]; fov: number }> = [
  { t: 0, p: [-2.4, 2.6, 39], look: [0.2, 5.4, 8.2], fov: 35 },
  { t: 9, p: [3.8, 2.15, 34.5], look: [0.2, 5.0, 7.6], fov: 37 },
  { t: 14, p: [-27, 5.8, 28], look: [-2, 5.4, 0], fov: 43 },
  { t: 23, p: [-21, 10.4, 23], look: [-2, 7.8, -1], fov: 39 },
  { t: 30, p: [23, 13.2, 26], look: [1, 8.2, 0], fov: 36 },
  { t: 37, p: [14, 9.6, 27], look: [2, 7.2, 2], fov: 39 },
  { t: 44, p: [-30, 7.6, 17], look: [-1, 5.2, 1], fov: 38 },
  { t: 49, p: [-19, 5.1, 12.5], look: [1.2, 4.8, 1.4], fov: 43 },
  { t: 56, p: [-6.9, 3.15, 13.6], look: [-3.2, 8.0, 5.6], fov: 33 },
  { t: 63, p: [-7.6, 2.25, 19.2], look: [-3.8, 8.4, 5.9], fov: 37 },
  { t: 70, p: [-1.2, 2.35, 37.0], look: [0.3, 5.2, 7.4], fov: 35 },
  { t: 78, p: [10.2, 1.8, 25.6], look: [0.2, 4.35, 7.2], fov: 41 },
  { t: 84, p: [1.2, 2.05, 13.0], look: [2.1, 4.35, 2.0], fov: 44 },
  { t: 90, p: [1.1, 2.35, 8.3], look: [2.0, 4.3, -1.4], fov: 47 },
  { t: 95, p: [-0.5, 3.4, 4.9], look: [1.8, 4.85, -2.2], fov: 47 },
  { t: 100, p: [2.0, 6.15, 1.5], look: [-3.8, 7.1, -2.6], fov: 45 },
  { t: 105, p: [7.0, 7.35, 4.4], look: [11.2, 7.0, 2.1], fov: 45 },
  { t: 111, p: [24, 9.2, 25], look: [2, 6.2, 5.6], fov: 43 },
  { t: 118, p: [37, 7.4, 43], look: [0, 5.4, 6.6], fov: 39 },
];

const CALLOUT_LIBRARY: Record<
  string,
  { point: THREE.Vector3; zh: string; en: string; metric: string; meta: string }
> = {
  roof: {
    point: new THREE.Vector3(9.9, 11.7, 11.2),
    zh: "悬浮屋面",
    en: "CANTILEVER ROOF",
    metric: "±0.00 — 11.74 m",
    meta: "后张清水混凝土 · 640 mm",
  },
  louver: {
    point: new THREE.Vector3(-7.3, 9.2, 6.45),
    zh: "参数化木百叶",
    en: "TIMBER LOUVRE",
    metric: "182 × 52 mm",
    meta: "30° 遮阳角 · FSC 柚木",
  },
  glass: {
    point: new THREE.Vector3(6.6, 4.2, 7.65),
    zh: "双层呼吸幕墙",
    en: "DOUBLE-SKIN GLASS",
    metric: "U = 1.1 W/m²K",
    meta: "Low-iron · IOR 1.52",
  },
  stair: {
    point: new THREE.Vector3(1.95, 4.15, -0.9),
    zh: "悬浮折跑楼梯",
    en: "CANTILEVER STAIR",
    metric: "24 × 200 mm",
    meta: "12 mm 折板钢梁 · 隐式固定",
  },
  core: {
    point: new THREE.Vector3(-4.55, 5.8, -2.8),
    zh: "现浇核心筒",
    en: "CAST-IN-PLACE CORE",
    metric: "C40 · 200 mm",
    meta: "对拉螺栓孔 450 / ø30",
  },
  pool: {
    point: new THREE.Vector3(-8.4, 0.24, 27.5),
    zh: "镜面水景",
    en: "REFLECTING POOL",
    metric: "1,860 m² · 250 mm",
    meta: "风速 2.1 m/s · 波长 0.6–4.8 m",
  },
};

const CALLOUTS_BY_CHAPTER: string[][] = [
  ["pool", "roof"],
  ["core", "roof"],
  ["louver", "glass"],
  ["stair", "core"],
  ["glass", "louver"],
  ["stair", "roof"],
  ["roof", "pool"],
];

const FilmicShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uVignette: { value: 0.48 },
    uGrain: { value: 0.019 },
    uAberration: { value: 0.55 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uAberration;
    varying vec2 vUv;
    float random(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453123);
    }
    void main() {
      vec2 centered = vUv - 0.5;
      float radius = dot(centered, centered);
      vec2 offset = centered * radius * 0.0075 * uAberration;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + offset).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - offset).b;
      float vignette = 1.0 - smoothstep(0.16, 0.72, radius * 2.35);
      col *= mix(1.0, vignette, uVignette);
      col = pow(max(col, vec3(0.0)), vec3(1.012));
      // Restrained split-tone: cool shadows and warm pale highlights.
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col.r += (1.0 - luma) * 0.004;
      col.b += luma * 0.003;
      float grain = random(vUv * uResolution + uTime * 31.7) - 0.5;
      col += grain * uGrain * (0.25 + 0.75 * (1.0 - smoothstep(0.1, 0.8, luma)));
      gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
    }
  `,
};

function easeOutCubic(value: number) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, value)), 3);
}

function storyTimeToHours(time: number) {
  const points: Array<[number, number]> = [
    [0, 6.7],
    [10, 7.6],
    [24, 9.6],
    [38, 11.8],
    [50, 13.4],
    [56, 15.8],
    [64, 17.2],
    [74, 18.05],
    [86, 18.9],
    [100, 19.55],
    [118, 20.2],
  ];
  for (let i = 0; i < points.length - 1; i++) {
    const [t0, h0] = points[i];
    const [t1, h1] = points[i + 1];
    if (time >= t0 && time <= t1) {
      const p = (time - t0) / (t1 - t0);
      const eased = p * p * (3 - 2 * p);
      return h0 + (h1 - h0) * eased;
    }
  }
  return time < points[0][0] ? points[0][1] : points[points.length - 1][1];
}

export class ArchitectureFilm {
  private canvas: HTMLCanvasElement;
  private callbacks: FilmCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private composer!: EffectComposer;
  private renderPass!: RenderPass;
  private bloomPass!: UnrealBloomPass;
  private filmPass!: ShaderPass;
  private fxaaPass!: ShaderPass;
  private environment!: ReturnType<typeof createEnvironment>;
  private building!: ReturnType<typeof createBuilding>;
  private controls!: OrbitControls;
  private clock = new THREE.Clock();
  private frame = 0;
  private raf = 0;
  private disposed = false;
  private ready = false;
  private storyTime = INITIAL_TIME;
  private hours = storyTimeToHours(INITIAL_TIME);
  private playing = true;
  private mode: CameraMode = "cinematic";
  private manualTime = false;
  private weather: WeatherState = { cloud: 0.33, fog: 0.22, wind: 0.42 };
  private exposure = 1.0;
  private quality = 0.78;
  private qualityTier = 1;
  private autoQuality = true;
  private slowSamples = 0;
  private fastSamples = 0;
  private lastTierChange = 0;
  private sectionValue = 0;
  private manualSection = false;
  private sectionAxis: SectionAxis = "x";
  private explodeValue = 0;
  private manualExplosion = false;
  private sectionPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 15);
  private clippingActive = false;
  private sceneFog = new THREE.FogExp2(0x8a9a99, 0.0026);
  private posCurve: THREE.CatmullRomCurve3;
  private targetCurve: THREE.CatmullRomCurve3;
  private calloutWorld = new Map<string, THREE.Vector3>();
  private keysDown = new Set<string>();
  private telemetryLast = 0;
  private fpsFrames = 0;
  private fpsTime = 0;
  private fps = 60;
  private reflectionInterval = 2;
  private currentTelemetry!: FilmTelemetry;
  private resizeObserver: ResizeObserver;
  private frameSizes = { width: 1, height: 1 };
  private shadowMapSize = 2048;

  constructor(canvas: HTMLCanvasElement, callbacks: FilmCallbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.scene.fog = this.sceneFog;
    this.scene.background = new THREE.Color(0x07100f);
    RectAreaLightUniformsLib.init();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
      stencil: false,
    });
    this.renderer.setClearColor(0x07100f, 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.exposure;
    this.renderer.localClippingEnabled = true;
    this.renderer.info.autoReset = false;

    const debugInfo = this.renderer.getContext().getExtension("WEBGL_debug_renderer_info");
    const rendererName = debugInfo ? String(this.renderer.getContext().getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : "";
    const softwareRenderer = /swiftshader|llvmpipe|software/i.test(rendererName);
    if (softwareRenderer) {
      this.quality = 0.5;
      this.qualityTier = 0;
      this.reflectionInterval = 10;
      this.shadowMapSize = 512;
    }
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.08, 520);
    this.camera.position.set(-1.2, 2.35, 37.0);
    this.camera.lookAt(0.3, 5.2, 7.4);

    this.posCurve = new THREE.CatmullRomCurve3(
      CAMERA_KEYS.map((k) => new THREE.Vector3(...k.p)),
      false,
      "centripetal",
      0.42,
    );
    this.targetCurve = new THREE.CatmullRomCurve3(
      CAMERA_KEYS.map((k) => new THREE.Vector3(...k.look)),
      false,
      "centripetal",
      0.42,
    );

    this.buildScene();
    this.buildCompositor();
    this.applyQualityTier(this.qualityTier, true);
    this.setupControls();
    this.bindEvents();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    const parent = canvas.parentElement;
    if (parent) this.resizeObserver.observe(parent);
    this.applySceneState(this.storyTime, true);
    this.telemetryLast = 0;
    this.animate();
  }

  private buildScene() {
    const materials = createMaterials();
    this.environment = createEnvironment(materials, this.scene);
    this.building = createBuilding(materials);
    this.scene.add(this.building.root);
    const environmentTexture = createEnvironmentTexture();
    environmentTexture.mapping = THREE.EquirectangularReflectionMapping;
    this.scene.environment = environmentTexture;
    this.environment.setEnvironmentTexture(environmentTexture);
    this.building.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh) && !(object instanceof THREE.InstancedMesh)) return;
      if (!object.geometry.boundingSphere) object.geometry.computeBoundingSphere();
      const radius = object.geometry.boundingSphere?.radius ?? 1;
      if (radius < 0.45 || (object.material instanceof THREE.Material && object.material.transparent)) {
        object.castShadow = false;
      }
    });
    this.building.materials.forEach((material) => {
      material.clipShadows = true;
      material.needsUpdate = true;
    });
    Object.keys(CALLOUT_LIBRARY).forEach((key) => {
      this.calloutWorld.set(key, CALLOUT_LIBRARY[key].point.clone());
    });
    this.scene.updateMatrixWorld(true);
  }

  private buildCompositor() {
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.28, 0.62, 0.92);
    this.bloomPass.threshold = 1.05;
    this.bloomPass.strength = 0.14;
    this.bloomPass.radius = 0.55;
    this.composer.addPass(this.bloomPass);
    this.filmPass = new ShaderPass(FilmicShader);
    this.composer.addPass(this.filmPass);
    this.composer.addPass(new OutputPass());
    this.fxaaPass = new ShaderPass(FXAAShader);
    this.composer.addPass(this.fxaaPass);
  }

  private setupControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enabled = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.screenSpacePanning = false;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 105;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.025;
    this.controls.target.set(1.5, 4.5, 2);
    this.controls.addEventListener("start", () => {
      if (this.mode === "free") this.callbacks.onModeChange?.("free");
    });
  }

  private bindEvents() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.canvas.addEventListener("webglcontextlost", this.onContextLost);
  }

  private onContextLost = (event: Event) => {
    event.preventDefault();
    this.callbacks.onError?.(new Error("The WebGL context was lost. The visualisation can be reloaded."));
  };

  private onBlur = () => this.keysDown.clear();

  private onVisibility = () => {
    if (!document.hidden) this.clock.getDelta();
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const active = document.activeElement;
    if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement) return;
    this.keysDown.add(event.code);
    if (["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE"].includes(event.code) && this.mode !== "free") {
      this.setMode("free");
    }
    if (event.code === "KeyF") {
      this.setMode(this.mode === "free" ? "cinematic" : "free");
    }
    if (event.code === "Escape" && this.mode === "free") {
      this.setMode("cinematic");
    }
  };

  private onKeyUp = (event: KeyboardEvent) => {
    this.keysDown.delete(event.code);
  };

  private applyQualityTier(tier: number, force = false) {
    const next = Math.max(0, Math.min(2, tier));
    if (!force && next === this.qualityTier) return;
    this.qualityTier = next;
    if (next <= 0) {
      this.quality = 0.5;
      this.reflectionInterval = 8;
      this.shadowMapSize = 512;
      this.environment.setReflectionSize(384, 192);
      this.bloomPass.enabled = false;
    } else if (next === 1) {
      this.quality = 0.74;
      this.reflectionInterval = 4;
      this.shadowMapSize = 1024;
      this.environment.setReflectionSize(640, 320);
      this.bloomPass.enabled = true;
      this.bloomPass.strength = 0.1;
    } else {
      this.quality = 0.92;
      this.reflectionInterval = 2;
      this.shadowMapSize = 1536;
      this.environment.setReflectionSize(768, 384);
      this.bloomPass.enabled = true;
      this.bloomPass.strength = 0.14;
    }
    const shadow = this.environment.sun.shadow;
    if (shadow.mapSize.x !== this.shadowMapSize) {
      shadow.mapSize.set(this.shadowMapSize, this.shadowMapSize);
      shadow.map?.dispose();
      shadow.map = null;
    }
    this.resize();
  }

  private resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const width = Math.max(1, parent.clientWidth);
    const height = Math.max(1, parent.clientHeight);
    this.frameSizes = { width, height };
    const mobile = width < 760;
    const dpr = Math.min(window.devicePixelRatio || 1, this.quality < 0.7 ? 0.75 : mobile ? 1.25 : this.quality >= 0.8 ? 1.55 : 1.2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.fxaaPass.material.uniforms.resolution.value.set(1 / (width * dpr), 1 / (height * dpr));
    this.filmPass.material.uniforms.uResolution.value.set(width * dpr, height * dpr);
    if (mobile) {
      this.bloomPass.strength = 0.11;
      this.reflectionInterval = 3;
    } else {
      this.bloomPass.strength = 0.11;
      this.reflectionInterval = this.quality >= 0.8 ? 2 : 4;
    }
    this.environment.sun.shadow.mapSize.set(this.shadowMapSize, this.shadowMapSize);
  }

  private sampleCamera(time: number) {
    const last = CAMERA_KEYS.length - 1;
    const clamped = Math.max(0, Math.min(CAMERA_KEYS[last].t, time));
    let segment = 0;
    for (let i = 0; i < last; i++) {
      if (clamped >= CAMERA_KEYS[i].t && clamped <= CAMERA_KEYS[i + 1].t) {
        segment = i;
        break;
      }
    }
    const start = CAMERA_KEYS[segment];
    const end = CAMERA_KEYS[segment + 1];
    const alpha = THREE.MathUtils.clamp((clamped - start.t) / Math.max(0.0001, end.t - start.t), 0, 1);
    const p = (segment + alpha) / last;
    const position = this.posCurve.getPoint(p);
    const target = this.targetCurve.getPoint(p);
    // Imperceptible operator float makes the virtual camera feel aerially stabilized.
    const drift = new THREE.Vector3(
      Math.sin(time * 0.31) * 0.012,
      Math.cos(time * 0.24) * 0.007,
      Math.sin(time * 0.19 + 1.1) * 0.011,
    );
    position.add(drift);
    const fov = THREE.MathUtils.lerp(start.fov, end.fov, alpha * alpha * (3 - 2 * alpha));
    return { position, target, fov };
  }

  private applyCamera(time: number) {
    if (this.mode !== "cinematic") return;
    const shot = this.sampleCamera(time);
    this.camera.position.copy(shot.position);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(shot.target);
    if (Math.abs(this.camera.fov - shot.fov) > 0.002) {
      this.camera.fov = shot.fov;
      this.camera.updateProjectionMatrix();
    }
  }

  private computeAutoSection(time: number) {
    if (time < 40 || time > 53) return 0;
    const p = (time - 40) / 13;
    return Math.pow(Math.sin(p * Math.PI), 1.25) * 0.63;
  }

  private computeAutoExplosion(time: number) {
    if (time < 40 || time > 54) return 0;
    const p = (time - 40) / 14;
    return Math.pow(Math.sin(p * Math.PI), 1.7) * 0.48;
  }

  private applySection(enabledValue: number) {
    const active = enabledValue > 0.003;
    if (active !== this.clippingActive) {
      this.clippingActive = active;
      this.building.materials.forEach((material) => {
        material.clippingPlanes = active ? [this.sectionPlane] : null;
        material.needsUpdate = true;
      });
    }
    if (!active) return;
    if (this.sectionAxis === "x") {
      this.sectionPlane.normal.set(-1, 0, 0);
      this.sectionPlane.constant = 15.0 - enabledValue * 22.0;
    } else if (this.sectionAxis === "y") {
      this.sectionPlane.normal.set(0, -1, 0);
      this.sectionPlane.constant = 14.5 - enabledValue * 12.2;
    } else {
      this.sectionPlane.normal.set(0, 0, -1);
      this.sectionPlane.constant = 17.8 - enabledValue * 26.0;
    }
  }

  private applyGrowth(time: number) {
    this.building.layers.forEach((layer) => {
      const raw = THREE.MathUtils.clamp((time - layer.buildStart) / Math.max(0.01, layer.buildEnd - layer.buildStart), 0, 1);
      const growth = easeOutCubic(raw);
      layer.group.visible = growth > 0.003;
      const scaleY = Math.max(0.0015, growth);
      layer.group.scale.set(1, scaleY, 1);
    });
  }

  private applyExplosion(value: number) {
    this.building.layers.forEach((layer) => {
      layer.group.position.copy(layer.explode).multiplyScalar(value);
    });
  }

  private applySceneState(time: number, force = false) {
    const autoSection = this.manualSection ? this.sectionValue : this.computeAutoSection(time);
    const autoExplosion = this.manualExplosion ? this.explodeValue : this.computeAutoExplosion(time);
    this.applyGrowth(time);
    this.applySection(autoSection);
    this.applyExplosion(autoExplosion);
    this.sectionValue = autoSection;
    this.explodeValue = autoExplosion;
    if (!this.manualTime || force) this.hours = storyTimeToHours(time);
    this.environment.update(
      this.clock.elapsedTime,
      this.hours,
      this.weather,
      this.sceneFog,
      this.quality,
    );
    if (force) this.applyCamera(time);
    this.scene.updateMatrixWorld(true);
  }

  private updateFreeCamera(delta: number) {
    if (this.mode !== "free") return;
    this.controls.update();
    if (this.keysDown.size === 0) return;
    const speed = (this.keysDown.has("ShiftLeft") || this.keysDown.has("ShiftRight") ? 24 : 9) * delta;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const move = new THREE.Vector3();
    if (this.keysDown.has("KeyW")) move.add(forward);
    if (this.keysDown.has("KeyS")) move.sub(forward);
    if (this.keysDown.has("KeyD")) move.add(right);
    if (this.keysDown.has("KeyA")) move.sub(right);
    if (this.keysDown.has("KeyE")) move.y += 1;
    if (this.keysDown.has("KeyQ")) move.y -= 1;
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      this.camera.position.add(move);
      this.controls.target.add(move);
    }
  }

  private projectCallouts(chapterIndex: number): ScreenCallout[] {
    const result: ScreenCallout[] = [];
    const ids = CALLOUTS_BY_CHAPTER[chapterIndex] ?? [];
    const width = this.frameSizes.width;
    const height = this.frameSizes.height;
    const projected = new THREE.Vector3();
    const railRight = width - (width >= 1280 ? 28 : 20);
    const railY = Math.max(150, height - 232);
    const gap = 218;
    let slot = 0;
    ids.forEach((id) => {
      const data = CALLOUT_LIBRARY[id];
      const point = this.calloutWorld.get(id) ?? data.point;
      projected.copy(point).project(this.camera);
      const onScreen = projected.z > -1 && projected.z < 1 && projected.x > -0.98 && projected.x < 0.98 && projected.y > -0.92 && projected.y < 0.94;
      if (!onScreen) return;
      const anchorX = (projected.x * 0.5 + 0.5) * width;
      const anchorY = (-projected.y * 0.5 + 0.5) * height;
      // Keep callouts out of the hero zone (left) and the instrument panel (top right).
      if (anchorX < Math.min(575, width * 0.45) && anchorY < 470) return;
      if (anchorX > width - 360 && anchorY < height - 330) return;
      const labelX = railRight - 196 - slot * gap;
      const labelY = railY;
      const distance = this.camera.position.distanceTo(point);
      result.push({
        id,
        zh: data.zh,
        en: data.en,
        metric: data.metric,
        meta: data.meta,
        x: anchorX,
        y: anchorY,
        labelX,
        labelY,
        depth: distance,
        visible: true,
      });
      slot += 1;
    });
    return result;
  }

  private buildTelemetry(): FilmTelemetry {
    const chapter = chapterAt(this.storyTime);
    const sun = this.environment.update(
      this.clock.elapsedTime,
      this.hours,
      this.weather,
      this.sceneFog,
      this.quality,
    );
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);
    const target = this.camera.position.clone().add(direction.clone().multiplyScalar(18));
    const planX = THREE.MathUtils.clamp((this.camera.position.x + 46) / 92, 0.04, 0.96);
    const planY = THREE.MathUtils.clamp((this.camera.position.z + 26) / 82, 0.04, 0.96);
    this.currentTelemetry = {
      storyTime: this.storyTime,
      duration: FILM_DURATION,
      chapterIndex: chapter.index,
      playing: this.playing,
      hours: this.hours,
      manualTime: this.manualTime,
      mode: this.mode,
      section: this.sectionValue,
      sectionAxis: this.sectionAxis,
      explosion: this.explodeValue,
      callouts: this.projectCallouts(chapter.index),
      sun: {
        altitude: sun.altitude,
        azimuth: sun.azimuth,
        kelvin: sun.kelvin,
        lux: sun.lux,
        daylight: sun.daylight,
        night: sun.night,
      },
      camera: {
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z,
        targetX: target.x,
        targetZ: target.z,
        heading: Math.atan2(direction.x, direction.z),
        fov: this.camera.fov,
        planX,
        planY,
      },
      fps: this.fps,
      quality: this.quality,
      sectionManual: this.manualSection,
      weather: { ...this.weather },
    };
    return this.currentTelemetry;
  }

  private animate = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.animate);
    const rawDelta = this.clock.getDelta();
    const delta = Math.min(rawDelta, 0.06);
    const elapsed = this.clock.elapsedTime;
    this.frame += 1;

    if (this.playing) {
      this.storyTime += delta;
      if (this.storyTime >= FILM_DURATION) {
        this.storyTime = FILM_DURATION;
        this.playing = false;
        this.callbacks.onEnded?.();
      }
    }

    this.applyCamera(this.storyTime);
    this.applySceneState(this.storyTime);
    this.updateFreeCamera(delta);

    if (this.frame % this.reflectionInterval === 0) {
      this.scene.updateMatrixWorld(true);
      this.camera.updateMatrixWorld(true);
      this.environment.updateWater(this.camera, this.renderer, this.scene);
    }

    this.environment.sky.updateCameraPosition(this.camera.position);
    this.filmPass.material.uniforms.uTime.value = elapsed;
    this.bloomPass.strength = this.mode === "free" ? 0.13 : 0.15;
    this.composer.render();
    this.renderer.info.reset();
    if (!this.ready) {
      this.ready = true;
      this.callbacks.onReady?.();
    }

    this.fpsFrames += 1;
    if (elapsed - this.fpsTime > 1.2) {
      const measured = this.fpsFrames / Math.max(0.001, elapsed - this.fpsTime);
      this.fps = Math.max(1, Math.round(measured));
      this.fpsFrames = 0;
      this.fpsTime = elapsed;
      if (this.autoQuality && elapsed - this.lastTierChange > 2.4) {
        if (this.fps < 32) this.slowSamples += 1;
        else this.slowSamples = 0;
        if (this.fps > 52) this.fastSamples += 1;
        else this.fastSamples = 0;
        if (this.slowSamples >= 2 && this.qualityTier > 0) {
          this.lastTierChange = elapsed;
          this.slowSamples = 0;
          this.fastSamples = 0;
          this.applyQualityTier(this.qualityTier - 1);
        } else if (this.fastSamples >= 4 && this.qualityTier < 2) {
          this.lastTierChange = elapsed;
          this.slowSamples = 0;
          this.fastSamples = 0;
          this.applyQualityTier(this.qualityTier + 1);
        }
      }
    }

    const now = performance.now();
    if (now - this.telemetryLast > 95) {
      this.telemetryLast = now;
      this.callbacks.onTelemetry?.(this.buildTelemetry());
    }
  };

  // ── Public control surface ─────────────────────────────────────────────────
  play() {
    if (this.storyTime >= FILM_DURATION - 0.05) this.storyTime = 0;
    this.playing = true;
    this.applySceneState(this.storyTime, true);
  }

  pause() {
    this.playing = false;
    this.applySceneState(this.storyTime);
  }

  toggle() {
    if (this.playing) this.pause();
    else this.play();
    return this.playing;
  }

  seek(time: number) {
    this.storyTime = THREE.MathUtils.clamp(time, 0, FILM_DURATION);
    this.applySceneState(this.storyTime, true);
  }

  playChapter(index: number) {
    const chapter = CHAPTERS[index] ?? CHAPTERS[0];
    this.seek(chapter.start + 0.02);
    this.playing = true;
    this.applySceneState(this.storyTime, true);
  }

  playFromStart() {
    this.storyTime = 0;
    this.playing = true;
    this.applySceneState(this.storyTime, true);
  }

  setTimeOfDay(hours: number) {
    this.hours = THREE.MathUtils.clamp(hours, 0, 24);
    this.manualTime = true;
    this.environment.update(this.clock.elapsedTime, this.hours, this.weather, this.sceneFog, this.quality);
  }

  releaseTimeOfDay() {
    this.manualTime = false;
    this.hours = storyTimeToHours(this.storyTime);
    this.environment.update(this.clock.elapsedTime, this.hours, this.weather, this.sceneFog, this.quality);
  }

  setSection(progress: number, axis?: SectionAxis) {
    this.manualSection = true;
    this.sectionValue = THREE.MathUtils.clamp(progress, 0, 1);
    if (axis) this.sectionAxis = axis;
    this.applySceneState(this.storyTime);
  }

  setSectionAxis(axis: SectionAxis) {
    this.sectionAxis = axis;
    this.manualSection = true;
    this.applySceneState(this.storyTime);
  }

  releaseSection() {
    this.manualSection = false;
    this.applySceneState(this.storyTime);
  }

  setExplosion(value: number) {
    this.manualExplosion = true;
    this.explodeValue = THREE.MathUtils.clamp(value, 0, 1);
    this.applySceneState(this.storyTime);
  }

  releaseExplosion() {
    this.manualExplosion = false;
    this.applySceneState(this.storyTime);
  }

  setWeather(next: Partial<WeatherState>) {
    this.weather = { ...this.weather, ...next };
    this.weather.cloud = THREE.MathUtils.clamp(this.weather.cloud, 0, 1);
    this.weather.fog = THREE.MathUtils.clamp(this.weather.fog, 0, 1);
    this.weather.wind = THREE.MathUtils.clamp(this.weather.wind, 0, 1);
  }

  setAutoWeather(enabled: boolean) {
    if (enabled) this.weather = { cloud: 0.33, fog: 0.22, wind: 0.42 };
  }

  setExposure(exposure: number) {
    this.exposure = THREE.MathUtils.clamp(exposure, 0.55, 1.7);
    this.renderer.toneMappingExposure = this.exposure;
  }

  setQuality(quality: number) {
    this.autoQuality = false;
    const value = THREE.MathUtils.clamp(quality, 0.45, 1);
    this.applyQualityTier(value < 0.62 ? 0 : value < 0.84 ? 1 : 2, true);
  }

  setMode(mode: CameraMode) {
    if (mode === this.mode) return;
    if (mode === "free") {
      this.playing = false;
      const target = this.camera.position.clone();
      const direction = new THREE.Vector3();
      this.camera.getWorldDirection(direction);
      this.controls.target.copy(target.add(direction.multiplyScalar(17)));
      this.controls.enabled = true;
      this.mode = "free";
      this.controls.update();
    } else {
      this.controls.enabled = false;
      this.mode = "cinematic";
      this.applyCamera(this.storyTime);
    }
    this.callbacks.onModeChange?.(this.mode);
    this.callbacks.onTelemetry?.(this.buildTelemetry());
  }

  toggleMode() {
    this.setMode(this.mode === "free" ? "cinematic" : "free");
  }

  resetView() {
    this.mode = "cinematic";
    this.controls.enabled = false;
    this.callbacks.onModeChange?.("cinematic");
    this.applyCamera(this.storyTime);
  }

  getTelemetry() {
    return this.currentTelemetry;
  }

  // Reserved for QA and presentation integrations.
  debugState() {
    return {
      storyTime: this.storyTime,
      hours: this.hours,
      playing: this.playing,
      mode: this.mode,
      quality: this.quality,
      section: this.sectionValue,
      explosion: this.explodeValue,
      weather: this.weather,
      renderer: {
        calls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
      },
    };
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.canvas.removeEventListener("webglcontextlost", this.onContextLost);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry?.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          Object.values(material).forEach((value) => {
            if (value instanceof THREE.Texture) value.dispose();
          });
          material.dispose();
        });
      }
      if (object instanceof THREE.Points) object.geometry.dispose();
    });
    this.composer.dispose();
    this.renderer.dispose();
  }
}
