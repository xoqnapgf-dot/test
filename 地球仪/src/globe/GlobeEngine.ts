import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { ASSETS } from "./assets";
import { sunState, latLonToXYZ, xyzToLatLon, type SunState } from "./astro";
import { loadGeo, CITIES, type Country } from "./geo";
import { buildIdMap, buildOverlay, buildVintage } from "./maps";
import { buildStand, setMaterialsOpacity, type Stand } from "./stand";
import {
  EARTH_VERT, EARTH_FRAG, CLOUD_FRAG, ATMO_VERT, ATMO_FRAG, SKY_VERT, SKY_FRAG, STAR_VERT, STAR_FRAG, GRADE_SHADER,
} from "./shaders";

export type Mode = "planet" | "globe";
export interface Layers {
  clouds: boolean;
  borders: boolean;
  grid: boolean;
  night: boolean;
  labels: boolean;
  atmosphere: boolean;
  autoRotate: boolean;
}
export interface HoverInfo {
  lat: number;
  lon: number;
  country: Country | null;
  x: number;
  y: number;
}
export interface TickInfo {
  date: Date;
  sun: SunState;
  live: boolean;
  speed: number;
  fps: number;
}
export interface Callbacks {
  onProgress: (p: number, label: string) => void;
  onHover: (h: HoverInfo | null) => void;
  onSelect: (c: Country | null) => void;
  onTick: (t: TickInfo) => void;
}

const TILT = (23.4366 * Math.PI) / 180;
const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class GlobeEngine {
  private container: HTMLElement;
  private labelLayer: HTMLElement;
  private cb: Callbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(34, 1, 0.01, 3000);
  private controls!: OrbitControls;
  private composer!: EffectComposer;
  private bloom!: UnrealBloomPass;
  private grade!: ShaderPass;
  private clock = new THREE.Clock();
  private raf = 0;
  private disposed = false;
  private ready = false;

  private tiltGroup = new THREE.Group();
  private spinGroup = new THREE.Group();
  private earth!: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private clouds!: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private atmo!: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private sky!: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private stars!: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private sunSprite!: THREE.Sprite;
  private key!: THREE.DirectionalLight;
  private hemi!: THREE.HemisphereLight;
  private stand!: Stand;

  countries: Country[] = [];
  private ids!: { ids: Uint8Array; W: number; H: number };

  private layers: Layers = { clouds: true, borders: true, grid: false, night: true, labels: true, atmosphere: true, autoRotate: true };
  private layerAnim: Record<string, number> = { clouds: 1, borders: 1, grid: 0, night: 1, labels: 1, atmosphere: 1 };

  // time
  private simMs = Date.now();
  private live = true;
  private speed = 1;
  private sun: SunState = sunState(new Date());

  // mode transition
  private mix = 0;
  private modeTarget = 0;
  private trans: null | {
    t0: number; dur: number; fromMix: number; toMix: number;
    fromTarget: THREE.Vector3; toTarget: THREE.Vector3; fromSph: THREE.Spherical; toSph: THREE.Spherical;
  } = null;
  private flight: null | { t0: number; dur: number; from: THREE.Vector3; to: THREE.Vector3; d0: number; d1: number } = null;
  private spinAnim: null | { t0: number; dur: number; from: number; to: number } = null;

  // interaction
  private pointer = new THREE.Vector2();
  private pointerPx = { x: 0, y: 0 };
  private pointerInside = false;
  private pointerDirty = false;
  private downAt: { x: number; y: number; t: number } | null = null;
  private lastInteract = 0;
  private hovered = 0;
  private selected = 0;
  private raycaster = new THREE.Raycaster();

  // labels
  private cityEls: { el: HTMLDivElement; time: HTMLSpanElement; v: THREE.Vector3; fmt: Intl.DateTimeFormat }[] = [];
  private selEl!: HTMLDivElement;
  private lastTick = 0;
  private frames = 0;
  private fps = 60;
  private fpsT = 0;

  constructor(container: HTMLElement, labelLayer: HTMLElement, cb: Callbacks) {
    this.container = container;
    this.labelLayer = labelLayer;
    this.cb = cb;
  }

  // ─────────────────────────────── init ───────────────────────────────
  async init() {
    const { cb } = this;
    cb.onProgress(0.03, "初始化 WebGL 渲染器");
    const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", alpha: false, stencil: false });
    this.renderer = r;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    r.setPixelRatio(dpr);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.domElement.style.display = "block";
    r.domElement.style.width = "100%";
    r.domElement.style.height = "100%";
    r.domElement.style.touchAction = "none";
    this.container.appendChild(r.domElement);
    const aniso = r.capabilities.getMaxAnisotropy();
    const maxTex = r.capabilities.maxTextureSize;
    const mobile = window.matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 700;
    const bigW = maxTex >= 8192 && !mobile ? 8192 : 4096;
    const idW = mobile ? 2048 : 4096;

    // camera + controls
    const portrait = window.innerWidth / window.innerHeight < 0.8;
    this.camera.position.set(2.0, 1.15, 4.0).setLength(portrait ? 5.6 : 4.6);
    this.controls = new OrbitControls(this.camera, r.domElement);
    Object.assign(this.controls, {
      enableDamping: true, dampingFactor: 0.06, rotateSpeed: 0.45, zoomSpeed: 0.7, enablePan: false,
      minDistance: 1.5, maxDistance: 14, autoRotate: true, autoRotateSpeed: 0.22,
    });
    this.controls.addEventListener("start", () => {
      this.lastInteract = performance.now();
      this.flight = null;
      // let the user interrupt the opening glide (but never a style transition)
      if (this.trans && this.trans.fromMix === this.trans.toMix) this.trans = null;
    });

    // environment for the physically based stand materials
    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.75;
    pmrem.dispose();

    cb.onProgress(0.08, "载入 NASA 卫星影像");
    const loader = new THREE.TextureLoader();
    const load = async (url: string, srgb: boolean) => {
      const t = await loader.loadAsync(url);
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = aniso;
      t.wrapS = THREE.RepeatWrapping;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      return t;
    };
    const [day, night, water, topo, cloudsT, skyT] = await Promise.all([
      load(ASSETS.day, true), load(ASSETS.night, true), load(ASSETS.water, false),
      load(ASSETS.topo, false), load(ASSETS.clouds, false), load(ASSETS.sky, true),
    ]);
    if (this.disposed) return;

    cb.onProgress(0.25, "解析 Natural Earth 1:50m 国界");
    await nextFrame();
    const geo = loadGeo();
    this.countries = geo.countries;

    cb.onProgress(0.34, "构建国家索引图");
    await nextFrame();
    this.ids = buildIdMap(geo.countries, idW);
    const idTex = new THREE.DataTexture(this.ids.ids, this.ids.W, this.ids.H, THREE.RedFormat, THREE.UnsignedByteType);
    idTex.minFilter = idTex.magFilter = THREE.NearestFilter;
    idTex.generateMipmaps = false;
    idTex.needsUpdate = true;
    if (this.disposed) return;

    cb.onProgress(0.46, `绘制矢量叠加层 ${bigW}×${bigW / 2}`);
    await nextFrame();
    const overlayC = buildOverlay(geo.borders, geo.coast, bigW);
    const overlay = new THREE.CanvasTexture(overlayC);
    overlay.colorSpace = THREE.NoColorSpace;
    overlay.anisotropy = aniso;
    overlay.wrapS = THREE.RepeatWrapping;
    if (this.disposed) return;

    cb.onProgress(0.58, "手绘古典地球仪图版（水线 · 晕渲 · 做旧）");
    await nextFrame();
    const vintageC = buildVintage(geo.countries, geo.adjacency, geo.borders, geo.coast, topo.image as HTMLImageElement, bigW);
    const vintage = new THREE.CanvasTexture(vintageC);
    vintage.colorSpace = THREE.SRGBColorSpace;
    vintage.anisotropy = aniso;
    vintage.wrapS = THREE.RepeatWrapping;
    if (this.disposed) return;

    cb.onProgress(0.8, "车削胡桃木支架与黄铜子午圈");
    await nextFrame();
    this.stand = buildStand(aniso);

    cb.onProgress(0.88, "编译着色器");
    await nextFrame();
    this.buildScene({ day, night, water, topo, cloudsT, skyT, overlay, vintage, idTex });
    this.buildPost();
    this.buildLabels();
    this.bindEvents();
    this.resize();
    // warm-up compile so the first frame does not stutter
    r.compile(this.scene, this.camera);
    r.initTexture(vintage);
    r.initTexture(overlay);
    // textures are now resident on the GPU – release the large CPU-side canvases
    vintageC.width = vintageC.height = 1;
    overlayC.width = overlayC.height = 1;
    if (this.disposed) return;
    cb.onProgress(1, "就绪");
    // opening shot: glide in from deep space while the loader fades
    const endSph = new THREE.Spherical().setFromVector3(this.camera.position);
    const startSph = new THREE.Spherical(endSph.radius * 2.6, endSph.phi - 0.25, endSph.theta - 1.1);
    this.camera.position.setFromSpherical(startSph);
    this.trans = {
      t0: performance.now() + 250, dur: 4200, fromMix: 0, toMix: 0,
      fromTarget: new THREE.Vector3(), toTarget: new THREE.Vector3(), fromSph: startSph, toSph: endSph,
    };
    this.ready = true;
    this.clock.start();
    this.loop();
  }

  private buildScene(t: {
    day: THREE.Texture; night: THREE.Texture; water: THREE.Texture; topo: THREE.Texture; cloudsT: THREE.Texture;
    skyT: THREE.Texture; overlay: THREE.Texture; vintage: THREE.Texture; idTex: THREE.Texture;
  }) {
    const s = this.scene;
    s.add(this.tiltGroup);
    this.tiltGroup.add(this.spinGroup);

    const topoImg = t.topo.image as HTMLImageElement;
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERT,
      fragmentShader: EARTH_FRAG,
      uniforms: {
        uDay: { value: t.day }, uNight: { value: t.night }, uWater: { value: t.water }, uTopo: { value: t.topo },
        uClouds: { value: t.cloudsT }, uOverlay: { value: t.overlay }, uVintage: { value: t.vintage }, uIdMap: { value: t.idTex },
        uSunDir: { value: new THREE.Vector3(1, 0, 0) }, uAxis: { value: new THREE.Vector3(0, 1, 0) },
        uKeyDir: { value: new THREE.Vector3(-4, 6, 5).normalize() }, uFillDir: { value: new THREE.Vector3(5, 1.2, -3).normalize() },
        uTopoTexel: { value: new THREE.Vector2(1 / (topoImg.naturalWidth || 2048), 1 / (topoImg.naturalHeight || 1024)) },
        uMix: { value: 0 }, uTime: { value: 0 }, uCloudOffset: { value: 0 },
        uShowBorders: { value: 1 }, uShowGrid: { value: 0 }, uShowNight: { value: 1 }, uShowClouds: { value: 1 },
        uHover: { value: 0 }, uSelected: { value: 0 }, uRelief: { value: 1 },
      },
    });
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(1, 384, 192), earthMat);
    this.earth.castShadow = true;
    this.spinGroup.add(this.earth);

    const cloudImg = t.cloudsT.image as HTMLImageElement;
    const cloudMat = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERT,
      fragmentShader: CLOUD_FRAG,
      uniforms: {
        uClouds: { value: t.cloudsT }, uSunDir: { value: new THREE.Vector3(1, 0, 0) }, uAxis: { value: new THREE.Vector3(0, 1, 0) },
        uOpacity: { value: 1 }, uTexel: { value: new THREE.Vector2(1.5 / (cloudImg.naturalWidth || 4096), 1.5 / (cloudImg.naturalHeight || 2048)) },
      },
      transparent: true,
      depthWrite: false,
    });
    this.clouds = new THREE.Mesh(new THREE.SphereGeometry(1.0065, 256, 128), cloudMat);
    this.clouds.renderOrder = 2;
    this.spinGroup.add(this.clouds);

    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMO_VERT,
      fragmentShader: ATMO_FRAG,
      uniforms: { uSunDir: { value: new THREE.Vector3(1, 0, 0) }, uOpacity: { value: 1 }, uPlanetR: { value: 1.0 }, uAtmoR: { value: 1.085 } },
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.atmo = new THREE.Mesh(new THREE.SphereGeometry(1.085, 160, 80), atmoMat);
    this.atmo.renderOrder = 3;
    s.add(this.atmo);

    // sky / studio backdrop
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: { uSky: { value: t.skyT }, uMix: { value: 0 }, uSunDir: { value: new THREE.Vector3(1, 0, 0) } },
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 64, 32), skyMat);
    this.sky.renderOrder = -10;
    this.sky.frustumCulled = false;
    s.add(this.sky);

    // procedural stars (crisp points over the texture)
    const N = 6500;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const phase = new Float32Array(N);
    const temps = [[0.65, 0.75, 1.0], [0.85, 0.9, 1.0], [1, 1, 1], [1, 0.94, 0.82], [1, 0.82, 0.6], [1, 0.7, 0.5]];
    for (let i = 0; i < N; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const rr = Math.sqrt(1 - u * u);
      pos.set([rr * Math.cos(th) * 900, u * 900, rr * Math.sin(th) * 900], i * 3);
      const tc = temps[Math.floor(Math.pow(Math.random(), 1.4) * temps.length)];
      const b = 0.35 + Math.pow(Math.random(), 3) * 1.6;
      col.set([tc[0] * b, tc[1] * b, tc[2] * b], i * 3);
      size[i] = 1.2 + Math.pow(Math.random(), 7) * 5.5;
      phase[i] = Math.random();
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    sg.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    sg.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    sg.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    this.stars = new THREE.Points(sg, new THREE.ShaderMaterial({
      vertexShader: STAR_VERT, fragmentShader: STAR_FRAG,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 }, uPixelRatio: { value: this.renderer.getPixelRatio() } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -9;
    s.add(this.stars);

    // sun glow sprite (HDR → bloom)
    const gc = document.createElement("canvas");
    gc.width = gc.height = 512;
    const g = gc.getContext("2d")!;
    const rg = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    rg.addColorStop(0, "rgba(255,255,255,1)");
    rg.addColorStop(0.04, "rgba(255,250,235,1)");
    rg.addColorStop(0.1, "rgba(255,226,170,0.55)");
    rg.addColorStop(0.3, "rgba(255,170,90,0.12)");
    rg.addColorStop(1, "rgba(255,140,60,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 512, 512);
    // anamorphic streak
    const lg = g.createLinearGradient(0, 0, 512, 0);
    lg.addColorStop(0, "rgba(255,200,150,0)");
    lg.addColorStop(0.5, "rgba(255,235,210,0.5)");
    lg.addColorStop(1, "rgba(255,200,150,0)");
    g.fillStyle = lg;
    g.fillRect(0, 254, 512, 4);
    const sunTex = new THREE.CanvasTexture(gc);
    sunTex.colorSpace = THREE.SRGBColorSpace;
    const sunMat = new THREE.SpriteMaterial({ map: sunTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    sunMat.color.setScalar(3.2);
    this.sunSprite = new THREE.Sprite(sunMat);
    this.sunSprite.scale.setScalar(150);
    this.sunSprite.renderOrder = -8;
    s.add(this.sunSprite);

    // studio lights (only matter for the antique globe mode)
    this.key = new THREE.DirectionalLight(0xffe6c8, 2.6);
    this.key.position.set(-4, 6, 5);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    const sc = this.key.shadow.camera;
    sc.left = -3.2; sc.right = 3.2; sc.top = 3.2; sc.bottom = -3.2; sc.near = 1; sc.far = 20;
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 4;
    this.key.target.position.set(0, -0.8, 0);
    s.add(this.key, this.key.target);
    const rim = new THREE.DirectionalLight(0xb8c8ff, 0.9);
    rim.position.set(5, 1.2, -3);
    this.key.userData.rim = rim;
    s.add(rim);
    this.hemi = new THREE.HemisphereLight(0xfff0dc, 0x24170e, 0.35);
    s.add(this.hemi);

    // stand
    s.add(this.stand.root);
    this.tiltGroup.add(this.stand.tiltParts);
    this.spinGroup.add(this.stand.spinParts);
    this.applyStandOpacity(0);
  }

  private buildPost() {
    const r = this.renderer;
    const size = r.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.5, 0.55, 1.15);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GRADE_SHADER);
    this.composer.addPass(this.grade);
  }

  private buildLabels() {
    const layer = this.labelLayer;
    layer.innerHTML = "";
    for (const c of CITIES) {
      const el = document.createElement("div");
      el.className = "city-label";
      el.innerHTML = `<i></i><b>${c.zh}</b><span></span>`;
      layer.appendChild(el);
      const fmt = new Intl.DateTimeFormat("zh-CN", { timeZone: c.tz, hour: "2-digit", minute: "2-digit", hour12: false });
      const [x, y, z] = latLonToXYZ(c.lat, c.lon, 1.004);
      this.cityEls.push({ el, time: el.querySelector("span")!, v: new THREE.Vector3(x, y, z), fmt });
    }
    this.selEl = document.createElement("div");
    this.selEl.className = "sel-marker";
    this.selEl.innerHTML = `<div class="ring"></div><div class="ring r2"></div><div class="name"></div>`;
    layer.appendChild(this.selEl);
  }

  // ─────────────────────────────── events ───────────────────────────────
  private onMove = (e: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerPx = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    this.pointer.set((this.pointerPx.x / rect.width) * 2 - 1, -(this.pointerPx.y / rect.height) * 2 + 1);
    this.pointerInside = true;
    this.pointerDirty = true;
  };
  private onLeave = () => {
    this.pointerInside = false;
    this.pointerDirty = true;
  };
  private onDown = (e: PointerEvent) => {
    this.downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    this.lastInteract = performance.now();
    this.spinAnim = null;
  };
  private onUp = (e: PointerEvent) => {
    if (!this.downAt) return;
    const moved = Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y);
    const dt = performance.now() - this.downAt.t;
    this.downAt = null;
    if (moved < 6 && dt < 500) {
      this.onMove(e);
      const hit = this.pick();
      if (hit && hit.country) this.select(hit.country.index, true);
      else this.select(0, false);
    }
  };
  private onResize = () => this.resize();
  private ro?: ResizeObserver;

  private bindEvents() {
    const el = this.renderer.domElement;
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerleave", this.onLeave);
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointerup", this.onUp);
    window.addEventListener("resize", this.onResize);
    this.ro = new ResizeObserver(this.onResize);
    this.ro.observe(this.container);
  }

  private resize() {
    if (!this.renderer) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // keep the globe comfortably framed on portrait screens
    this.camera.fov = w / h < 0.8 ? 50 : 34;
    this.camera.updateProjectionMatrix();
    if (this.composer) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(w, h);
      this.bloom.resolution.set(w, h);
    }
  }

  // ─────────────────────────────── picking ───────────────────────────────
  private pick(): { lat: number; lon: number; country: Country | null } | null {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const ray = this.raycaster.ray;
    const oc = ray.origin.clone();
    const b = oc.dot(ray.direction);
    const c = oc.lengthSq() - 1;
    const disc = b * b - c;
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc);
    if (t < 0) return null;
    const p = ray.at(t, new THREE.Vector3());
    this.spinGroup.worldToLocal(p);
    const [lat, lon] = xyzToLatLon(p.x, p.y, p.z);
    const u = (lon + 180) / 360;
    const v = (lat + 90) / 180;
    const { ids, W, H } = this.ids;
    const x = Math.min(W - 1, Math.max(0, Math.floor(u * W)));
    const y = Math.min(H - 1, Math.max(0, Math.floor(v * H)));
    const idx = ids[y * W + x];
    return { lat, lon, country: idx ? this.countries[idx - 1] : null };
  }

  // ─────────────────────────────── public API ───────────────────────────────
  setMode(mode: Mode) {
    const to = mode === "globe" ? 1 : 0;
    if (to === this.modeTarget && !this.trans) return;
    this.modeTarget = to;
    const fromSph = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
    const toSph = fromSph.clone();
    let toTarget: THREE.Vector3;
    if (to === 1) {
      toTarget = new THREE.Vector3(0, -0.45, 0);
      toSph.radius = window.innerWidth / window.innerHeight < 0.8 ? 8.6 : 7.2;
      toSph.phi = 1.33;
      this.controls.minDistance = 2.4;
    } else {
      toTarget = new THREE.Vector3(0, 0, 0);
      toSph.radius = window.innerWidth / window.innerHeight < 0.8 ? 5.6 : 4.6;
      toSph.phi = Math.min(Math.max(fromSph.phi, 1.05), 1.85);
      this.controls.minDistance = 1.5;
    }
    // shortest azimuth path
    let dTheta = toSph.theta - fromSph.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));
    toSph.theta = fromSph.theta + dTheta;
    this.trans = {
      t0: performance.now(), dur: 2600, fromMix: this.mix, toMix: to,
      fromTarget: this.controls.target.clone(), toTarget, fromSph, toSph,
    };
    this.flight = null;
    this.controls.maxPolarAngle = to === 1 ? 1.78 : Math.PI;
  }

  setLayer<K extends keyof Layers>(k: K, v: Layers[K]) {
    this.layers[k] = v;
  }

  setLive() {
    this.live = true;
    this.speed = 1;
    this.simMs = Date.now();
  }
  setSpeed(s: number) {
    this.speed = s;
    if (s !== 1) this.live = false;
  }
  setTime(ms: number) {
    this.simMs = ms;
    this.live = false;
  }
  getTime() {
    return this.simMs;
  }

  select(index: number, fly: boolean) {
    this.selected = index;
    const c = index ? this.countries[index - 1] : null;
    this.cb.onSelect(c);
    if (c && fly) this.flyTo(c.centroid[1], c.centroid[0]);
  }

  flyTo(lat: number, lon: number) {
    if (!this.ready) return;
    this.lastInteract = performance.now();
    const [x, y, z] = latLonToXYZ(lat, lon);
    if (this.modeTarget === 1) {
      // physical behaviour: turn the globe on its axis to face the viewer
      const cam = this.camera.position.clone().sub(this.controls.target);
      const camTheta = Math.atan2(cam.x, cam.z);
      const pTheta = Math.atan2(x, z);
      let to = camTheta - pTheta;
      const cur = this.spinGroup.rotation.y;
      to = cur + Math.atan2(Math.sin(to - cur), Math.cos(to - cur));
      this.spinAnim = { t0: performance.now(), dur: 1600, from: cur, to };
    } else {
      const world = new THREE.Vector3(x, y, z);
      this.spinGroup.localToWorld(world);
      const from = this.camera.position.clone().sub(this.controls.target).normalize();
      const d0 = this.camera.position.distanceTo(this.controls.target);
      const d1 = Math.min(Math.max(d0, 2.6), 3.6);
      this.flight = { t0: performance.now(), dur: 1800, from, to: world.normalize(), d0, d1 };
    }
  }

  // ─────────────────────────────── per-frame ───────────────────────────────
  private applyStandOpacity(o: number) {
    setMaterialsOpacity(this.stand.materials, o);
    const vis = o > 0.002;
    this.stand.root.visible = vis;
    this.stand.tiltParts.visible = vis;
    this.stand.spinParts.visible = vis;
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    const t = this.clock.elapsedTime;
    const now = performance.now();

    // fps
    this.frames++;
    if (now - this.fpsT > 1000) {
      this.fps = (this.frames * 1000) / (now - this.fpsT);
      this.frames = 0;
      this.fpsT = now;
    }

    // ── time & sun
    if (this.live) this.simMs = Date.now();
    else this.simMs += dt * 1000 * this.speed;
    const date = new Date(this.simMs);
    this.sun = sunState(date);

    // ── mode transition
    if (this.trans) {
      const k = Math.min(1, Math.max(0, (now - this.trans.t0) / this.trans.dur));
      const e = ease(k);
      this.mix = this.trans.fromMix + (this.trans.toMix - this.trans.fromMix) * ease(Math.min(1, k * 1.15));
      const tg = this.trans.fromTarget.clone().lerp(this.trans.toTarget, e);
      const sph = new THREE.Spherical(
        THREE.MathUtils.lerp(this.trans.fromSph.radius, this.trans.toSph.radius, e),
        THREE.MathUtils.lerp(this.trans.fromSph.phi, this.trans.toSph.phi, e),
        THREE.MathUtils.lerp(this.trans.fromSph.theta, this.trans.toSph.theta, e)
      );
      this.controls.target.copy(tg);
      this.camera.position.setFromSpherical(sph).add(tg);
      if (k >= 1) this.trans = null;
    }

    // ── camera flight (planet mode)
    if (this.flight) {
      const k = Math.min(1, (now - this.flight.t0) / this.flight.dur);
      const e = ease(k);
      const dir = slerpVec(this.flight.from, this.flight.to, e);
      const d = THREE.MathUtils.lerp(this.flight.d0, this.flight.d1, e) + Math.sin(k * Math.PI) * 0.35;
      this.camera.position.copy(this.controls.target).addScaledVector(dir, d);
      if (k >= 1) this.flight = null;
    }

    // ── globe spin
    const idle = now - this.lastInteract > 3500 && !this.selected;
    if (this.spinAnim) {
      const k = Math.min(1, (now - this.spinAnim.t0) / this.spinAnim.dur);
      this.spinGroup.rotation.y = THREE.MathUtils.lerp(this.spinAnim.from, this.spinAnim.to, ease(k));
      if (k >= 1) this.spinAnim = null;
    } else if (this.layers.autoRotate && idle && this.mix > 0.5 && !this.trans) {
      this.spinGroup.rotation.y += dt * 0.07;
    }
    this.controls.autoRotate = this.layers.autoRotate && idle && this.mix < 0.5 && !this.flight && !this.trans;
    this.tiltGroup.rotation.z = -TILT * ease(this.mix);

    // damping toward layer targets
    const la = this.layerAnim;
    const approach = (k: string, target: boolean) => {
      la[k] += ((target ? 1 : 0) - la[k]) * Math.min(1, dt * 5);
    };
    approach("clouds", this.layers.clouds);
    approach("borders", this.layers.borders);
    approach("grid", this.layers.grid);
    approach("night", this.layers.night);
    approach("labels", this.layers.labels);
    approach("atmosphere", this.layers.atmosphere);

    const dist = this.camera.position.distanceTo(this.controls.target);
    this.controls.rotateSpeed = THREE.MathUtils.clamp(0.12 + (dist - 1) * 0.16, 0.12, 0.6);
    if (!this.trans && !this.flight) this.controls.update();
    else this.camera.lookAt(this.controls.target);

    // ── uniforms
    this.scene.updateMatrixWorld();
    const q = this.spinGroup.getWorldQuaternion(new THREE.Quaternion());
    const [sx, sy, sz] = latLonToXYZ(this.sun.lat, this.sun.lon);
    const sunW = new THREE.Vector3(sx, sy, sz).applyQuaternion(q);
    const axisW = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
    const cloudAngle = t * 0.0035;
    this.clouds.rotation.y = cloudAngle;

    const m = this.mix;
    const eu = this.earth.material.uniforms;
    eu.uSunDir.value.copy(sunW);
    eu.uAxis.value.copy(axisW);
    eu.uMix.value = m;
    eu.uTime.value = t;
    eu.uCloudOffset.value = -cloudAngle / (Math.PI * 2);
    eu.uShowBorders.value = la.borders;
    eu.uShowGrid.value = la.grid;
    eu.uShowNight.value = la.night;
    eu.uShowClouds.value = la.clouds;
    eu.uHover.value = this.hovered;
    eu.uSelected.value = this.selected;

    const cu = this.clouds.material.uniforms;
    cu.uSunDir.value.copy(sunW);
    cu.uAxis.value.copy(axisW);
    cu.uOpacity.value = la.clouds * (1 - smooth(0.0, 0.45, m));
    this.clouds.visible = cu.uOpacity.value > 0.003;

    const au = this.atmo.material.uniforms;
    au.uSunDir.value.copy(sunW);
    au.uOpacity.value = la.atmosphere * (1 - smooth(0.0, 0.55, m));
    this.atmo.visible = au.uOpacity.value > 0.003;

    this.sky.position.copy(this.camera.position);
    this.stars.position.copy(this.camera.position);
    this.sky.material.uniforms.uMix.value = smooth(0.1, 0.9, m);
    this.sky.material.uniforms.uSunDir.value.copy(sunW);
    this.stars.material.uniforms.uTime.value = t;
    this.stars.material.uniforms.uOpacity.value = 1 - smooth(0.0, 0.6, m);
    this.stars.visible = m < 0.99;

    this.sunSprite.position.copy(this.camera.position).addScaledVector(sunW, 800);
    (this.sunSprite.material as THREE.SpriteMaterial).opacity = 1 - smooth(0.0, 0.4, m);
    this.sunSprite.visible = m < 0.6;

    const so = smooth(0.3, 0.95, m);
    this.applyStandOpacity(so);
    this.key.visible = m > 0.01;
    (this.key.userData.rim as THREE.DirectionalLight).visible = m > 0.01;
    this.hemi.visible = m > 0.01;

    this.bloom.strength = THREE.MathUtils.lerp(0.55, 0.16, m) + (m > 0.02 && m < 0.98 ? 0.25 : 0);
    this.bloom.threshold = THREE.MathUtils.lerp(1.1, 1.35, m);
    this.grade.uniforms.uTime.value = t;
    this.grade.uniforms.uVignette.value = THREE.MathUtils.lerp(0.28, 0.42, m);

    // ── hover picking (once per frame)
    if (this.pointerDirty) {
      this.pointerDirty = false;
      if (this.pointerInside) {
        const hit = this.pick();
        this.hovered = hit?.country?.index ?? 0;
        this.renderer.domElement.style.cursor = hit?.country ? "pointer" : "grab";
        this.cb.onHover(hit ? { ...hit, x: this.pointerPx.x, y: this.pointerPx.y } : null);
      } else {
        this.hovered = 0;
        this.cb.onHover(null);
      }
    }

    this.updateLabels(date);

    this.composer.render(dt);

    if (now - this.lastTick > 200) {
      this.lastTick = now;
      this.cb.onTick({ date, sun: this.sun, live: this.live, speed: this.speed, fps: this.fps });
    }
  };

  private tmp = new THREE.Vector3();
  private tmp2 = new THREE.Vector3();
  private lastLabelTime = 0;

  private updateLabels(date: Date) {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const camPos = this.camera.position;
    const showCity = this.layerAnim.labels * (1 - smooth(0.0, 0.35, this.mix));
    const updateTime = this.simMs - this.lastLabelTime > 20000 || Math.abs(this.simMs - this.lastLabelTime) > 20000;
    if (updateTime) this.lastLabelTime = this.simMs;
    for (const c of this.cityEls) {
      if (showCity < 0.01) {
        if (c.el.style.display !== "none") c.el.style.display = "none";
        continue;
      }
      const p = this.tmp.copy(c.v);
      this.spinGroup.localToWorld(p);
      const n = this.tmp2.copy(p).normalize();
      const facing = n.dot(this.tmp2.copy(camPos).sub(p).normalize());
      const vis = smooth(0.05, 0.3, facing) * showCity;
      if (vis < 0.01) {
        if (c.el.style.display !== "none") c.el.style.display = "none";
        continue;
      }
      p.project(this.camera);
      const x = (p.x * 0.5 + 0.5) * w;
      const y = (-p.y * 0.5 + 0.5) * h;
      c.el.style.display = "flex";
      c.el.style.opacity = vis.toFixed(3);
      c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (updateTime || !c.time.textContent) c.time.textContent = c.fmt.format(date);
    }
    // selected country marker
    const sel = this.selected ? this.countries[this.selected - 1] : null;
    if (sel) {
      const [x, y, z] = latLonToXYZ(sel.centroid[1], sel.centroid[0], 1.005);
      const p = this.tmp.set(x, y, z);
      this.spinGroup.localToWorld(p);
      const n = this.tmp2.copy(p).normalize();
      const facing = n.dot(this.tmp2.copy(camPos).sub(p).normalize());
      p.project(this.camera);
      const vis = smooth(0.0, 0.25, facing);
      this.selEl.style.display = vis > 0.01 ? "block" : "none";
      this.selEl.style.opacity = vis.toFixed(3);
      this.selEl.style.transform = `translate3d(${((p.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-p.y * 0.5 + 0.5) * h).toFixed(1)}px, 0)`;
      const nm = this.selEl.querySelector(".name")!;
      if (nm.textContent !== sel.nameZh) nm.textContent = sel.nameZh;
    } else {
      this.selEl.style.display = "none";
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    if (!this.renderer) return;
    const el = this.renderer.domElement;
    el.removeEventListener("pointermove", this.onMove);
    el.removeEventListener("pointerleave", this.onLeave);
    el.removeEventListener("pointerdown", this.onDown);
    el.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("resize", this.onResize);
    this.ro?.disconnect();
    this.controls?.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose());
    });
    this.composer?.dispose();
    this.renderer.dispose();
    el.remove();
    this.labelLayer.innerHTML = "";
  }
}

function slerpVec(a: THREE.Vector3, b: THREE.Vector3, t: number) {
  const d = THREE.MathUtils.clamp(a.dot(b), -1, 1);
  const th = Math.acos(d);
  if (th < 1e-4) return a.clone().lerp(b, t).normalize();
  const s = Math.sin(th);
  return a.clone().multiplyScalar(Math.sin((1 - t) * th) / s).add(b.clone().multiplyScalar(Math.sin(t * th) / s));
}
