import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { createPalette, samplePalette, sunDirection, moonDirection, type Palette } from "./palette";
import { CITY_VERT, POINT_FRAG, GRADE_SHADER } from "./shaders";
import { buildCity } from "./city";
import { buildSky, buildStars, buildClouds, buildDust, buildWater } from "./atmosphere";
import { RibbonSystem } from "./ribbons";
import { WalkerSystem } from "./walkers";
import { BoatSystem } from "./boats";
import { Fireworks, buildCars } from "./effects";
import { isWater, BOUNDS } from "./geo";
import { smoothstep, lerp } from "./math";

export type Tool = "view" | "walker" | "boat" | "firework" | "erase";
export type CameraPreset = "overview" | "bund" | "pudong" | "river" | "aerial";

export interface EngineState {
  hour: number;
  walkers: number;
  boats: number;
  particles: number;
  fps: number;
  ready: boolean;
  progress: number;
  stage: string;
}

const PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [232, 92, 6], target: [-6, 26, -46] },
  bund: { pos: [46, 7.5, 21], target: [24, 44, -150] },
  pudong: { pos: [28, 7, -57.5], target: [0, 16, 52] },
  river: { pos: [205, 9, -12], target: [-40, 28, -40] },
  aerial: { pos: [-40, 330, 60], target: [10, 0, -55] },
};

export class Engine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private grade: ShaderPass;
  private U: Record<string, THREE.IUniform>;
  private pal: Palette = createPalette();
  private clock = new THREE.Clock();
  private raf = 0;
  private disposed = false;
  private quality: number;

  hour = 17.3;
  auto = true;
  speed = 0.1; // hours per second
  tool: Tool = "view";
  showLabels = true;
  autoFireworks = false;
  private bloomBoost = 1;

  private sky!: THREE.Mesh;
  private stars!: THREE.Points;
  private ribbons!: RibbonSystem;
  private walkers!: WalkerSystem;
  private boats!: BoatSystem;
  private fireworks!: Fireworks;
  private disposables: { dispose: () => void }[] = [];
  private labels: { el: HTMLDivElement; pos: THREE.Vector3 }[] = [];
  private labelLayer: HTMLDivElement;
  private cursor: THREE.LineLoop;
  private particleCount = 0;
  private assemble = 0;
  private time = 0;
  private ready = false;
  private tween: { from: THREE.Vector3; to: THREE.Vector3; tf: THREE.Vector3; tt: THREE.Vector3; t: number; dur: number } | null = null;
  private onState: (s: EngineState) => void;
  private lastEmit = 0;
  private fpsAcc = 0;
  private fpsFrames = 0;
  private fps = 60;
  private nextFirework = 0;
  private lowFpsTime = 0;
  private pixelRatio: number;
  private ray = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private down: { x: number; y: number; t: number } | null = null;
  private stage = "初始化";
  private progress = 0;
  private resizeObs: ResizeObserver;

  constructor(container: HTMLElement, quality: number, onState: (s: EngineState) => void) {
    this.container = container;
    this.quality = quality;
    this.onState = onState;
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, quality > 1.2 ? 2 : 1.6);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.touchAction = "none";
    container.appendChild(this.renderer.domElement);

    this.labelLayer = document.createElement("div");
    this.labelLayer.className = "label-layer";
    container.appendChild(this.labelLayer);

    this.camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.5, 4000);
    const start = PRESETS.overview;
    this.camera.position.set(start.pos[0] * 1.9, start.pos[1] * 2.2, start.pos[2] * 1.9);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...start.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 760;
    this.controls.rotateSpeed = 0.6;
    this.controls.zoomSpeed = 0.9;
    this.controls.autoRotateSpeed = 0.35;
    this.controls.addEventListener("start", () => {
      this.tween = null;
    });
    this.tweenTo("overview", 5.5);

    this.U = {
      uTime: { value: 0 },
      uScale: { value: 1 },
      uSize: { value: 0.42 },
      uPixelRatio: { value: this.pixelRatio },
      uAssemble: { value: 0 },
      uNight: { value: 0 },
      uWindows: { value: 0 },
      uAdd: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color() },
      uSunInt: { value: 1 },
      uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
      uMoonColor: { value: new THREE.Color(0.55, 0.66, 1.0) },
      uMoonInt: { value: 0 },
      uAmbSky: { value: new THREE.Color() },
      uAmbGround: { value: new THREE.Color() },
      uAmbInt: { value: 1 },
      uFogColor: { value: new THREE.Color() },
      uFogDensity: { value: 0.0016 },
      uSkyTop: { value: new THREE.Color() },
      uSkyMid: { value: new THREE.Color() },
      uSkyHorizon: { value: new THREE.Color() },
      uStars: { value: 0 },
      uWaterDeep: { value: new THREE.Color() },
      uWaterShallow: { value: new THREE.Color() },
      uDustColor: { value: new THREE.Color() },
      uDustAlpha: { value: 0.4 },
      uCloudLit: { value: new THREE.Color() },
      uCloudShadow: { value: new THREE.Color() },
      uRefl: { value: null },
    };

    // post-processing
    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(container.clientWidth, container.clientHeight);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(container.clientWidth, container.clientHeight), 0.6, 0.55, 0.8);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GRADE_SHADER);
    this.composer.addPass(this.grade);

    // cursor ring
    const ringPts: THREE.Vector3[] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)));
    }
    this.cursor = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthTest: false }),
    );
    this.cursor.visible = false;
    this.cursor.renderOrder = 20;
    this.scene.add(this.cursor);

    this.bindEvents();
    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);
    this.resize();
    this.applyPalette();
    this.loop();
    void this.build();
  }

  /* ------------------------------------------------------------ */
  private async build() {
    const step = async (stage: string, p: number) => {
      this.stage = stage;
      this.progress = p;
      this.emit(true);
      await new Promise((r) => setTimeout(r, 30));
    };
    const q = this.quality;
    await step("铺陈天空与星辰", 0.05);
    if (this.disposed) return;
    this.sky = buildSky(this.U);
    this.stars = buildStars(this.U);
    const clouds = buildClouds(this.U, Math.min(q, 1.2));
    this.scene.add(this.sky, this.stars, clouds);
    this.disposables.push(this.sky.geometry, this.sky.material as THREE.Material, this.stars.geometry, this.stars.material as THREE.Material, clouds.geometry, clouds.material as THREE.Material);

    await step("以微粒堆叠外滩与陆家嘴", 0.2);
    if (this.disposed) return;
    const city = buildCity(q);
    this.U.uRefl.value = city.reflTexture;
    const cityMat = this.cityMaterial();
    const cityPts = new THREE.Points(city.geometry, cityMat);
    cityPts.renderOrder = 2;
    cityPts.frustumCulled = false;
    this.scene.add(cityPts);
    this.disposables.push(city.geometry, cityMat, city.reflTexture);
    this.particleCount += city.count;
    for (const l of city.labels) this.addLabel(l.name, l.en, l.pos);

    await step("让黄浦江流动起来", 0.62);
    if (this.disposed) return;
    const water = buildWater(this.U, q);
    this.scene.add(water.points);
    this.disposables.push(water.points.geometry, water.points.material as THREE.Material);
    this.particleCount += water.count;
    const dust = buildDust(this.U, Math.min(q, 1.3));
    this.scene.add(dust);
    this.disposables.push(dust.geometry, dust.material as THREE.Material);
    this.particleCount += (dust.geometry.getAttribute("position") as THREE.BufferAttribute).count;
    this.particleCount += (clouds.geometry.getAttribute("position") as THREE.BufferAttribute).count;

    await step("唤醒行人、车流与游船", 0.82);
    if (this.disposed) return;
    this.ribbons = new RibbonSystem(560, 26, this.U);
    this.scene.add(this.ribbons.mesh);
    this.walkers = new WalkerSystem(360, q, this.U, this.ribbons);
    this.scene.add(this.walkers.points);
    const boatMat = this.cityMaterial(true);
    this.boats = new BoatSystem(q, boatMat, this.ribbons);
    this.scene.add(this.boats.group);
    this.fireworks = new Fireworks(this.U);
    this.scene.add(this.fireworks.points);
    const cars = buildCars(this.U, q);
    this.scene.add(cars);
    this.particleCount += (cars.geometry.getAttribute("position") as THREE.BufferAttribute).count;
    this.disposables.push(this.ribbons, this.walkers, this.boats, this.fireworks, boatMat, cars.geometry, cars.material as THREE.Material);
    const nWalk = Math.round(110 * Math.min(1.3, Math.max(0.6, q)));
    for (let i = 0; i < nWalk; i++) this.walkers.spawn(undefined, undefined, -10);
    for (let i = 0; i < 5; i++) this.boats.spawn(undefined, undefined, -10);

    await step("完成", 1);
    this.ready = true;
    this.assemble = 0;
    this.emit(true);
  }

  private cityMaterial(noAssemble = false) {
    const uniforms = noAssemble ? { ...this.U, uAssemble: { value: 1 } } : this.U;
    return new THREE.ShaderMaterial({
      vertexShader: CITY_VERT,
      fragmentShader: POINT_FRAG,
      uniforms,
      transparent: true,
      depthWrite: true,
      depthTest: true,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
  }

  private addLabel(name: string, en: string, pos: THREE.Vector3) {
    const el = document.createElement("div");
    el.className = "scene-label";
    el.innerHTML = `<span class="scene-label-dot"></span><span class="scene-label-text"><b>${name}</b><i>${en}</i></span>`;
    this.labelLayer.appendChild(el);
    this.labels.push({ el, pos });
  }

  /* ------------------------------------------------------------ */
  private bindEvents() {
    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerleave", this.onLeave);
  }

  private onLeave = () => {
    this.cursor.visible = false;
  };

  private groundHit(cx: number, cy: number): THREE.Vector3 | null {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const o = this.ray.ray.origin;
    const d = this.ray.ray.direction;
    if (d.y >= -1e-4) return null;
    const t = -o.y / d.y;
    const p = o.clone().addScaledVector(d, t);
    if (p.x < BOUNDS.x0 || p.x > BOUNDS.x1 || p.z < BOUNDS.z0 || p.z > BOUNDS.z1) return null;
    return p;
  }

  private onMove = (e: PointerEvent) => {
    if (this.tool === "view" || !this.ready) {
      this.cursor.visible = false;
      return;
    }
    const p = this.groundHit(e.clientX, e.clientY);
    if (!p) {
      this.cursor.visible = false;
      return;
    }
    this.cursor.visible = true;
    const r = this.tool === "erase" ? 9 : this.tool === "boat" ? 5 : this.tool === "firework" ? 3 : 1.6;
    this.cursor.position.set(p.x, 0.4, p.z);
    this.cursor.scale.setScalar(r);
    const mat = this.cursor.material as THREE.LineBasicMaterial;
    const water = isWater(p.x, p.z);
    if (this.tool === "boat") mat.color.set(water ? 0x7fe8ff : 0xff6b6b);
    else if (this.tool === "walker") mat.color.set(water ? 0xff6b6b : 0xffe08a);
    else if (this.tool === "erase") mat.color.set(0xff8fa3);
    else mat.color.set(0xffc46b);
  };

  private onDown = (e: PointerEvent) => {
    this.down = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  private onUp = (e: PointerEvent) => {
    if (!this.down) return;
    const moved = Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y);
    const dt = performance.now() - this.down.t;
    this.down = null;
    if (moved > 6 || dt > 500 || !this.ready) return;
    this.applyTool(e.clientX, e.clientY);
  };

  private applyTool(cx: number, cy: number) {
    if (this.tool === "view") return;
    const p = this.groundHit(cx, cy);
    if (this.tool === "firework") {
      let x: number;
      let z: number;
      if (p) {
        x = p.x;
        z = p.z;
      } else {
        const r = this.renderer.domElement.getBoundingClientRect();
        this.ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
        this.ray.setFromCamera(this.ndc, this.camera);
        const q = this.ray.ray.origin.clone().addScaledVector(this.ray.ray.direction, 220);
        x = THREE.MathUtils.clamp(q.x, BOUNDS.x0 + 20, BOUNDS.x1 - 20);
        z = THREE.MathUtils.clamp(q.z, BOUNDS.z0 + 20, BOUNDS.z1 - 20);
      }
      this.fireworks.launch(x, z, this.time);
      return;
    }
    if (!p) return;
    if (this.tool === "walker") {
      if (isWater(p.x, p.z)) return;
      for (let i = 0; i < 3; i++) this.walkers.spawn(p.x + (Math.random() - 0.5) * 2.5, p.z + (Math.random() - 0.5) * 2.5, this.time);
    } else if (this.tool === "boat") {
      if (!isWater(p.x, p.z)) return;
      this.boats.spawn(p.x, p.z, this.time);
    } else if (this.tool === "erase") {
      this.walkers.removeNear(p.x, p.z, 9);
      this.boats.removeNear(p.x, p.z, 13);
    }
    this.emit(true);
  }

  /* ------------------------------------------------------------ */
  setTool(t: Tool) {
    this.tool = t;
    if (t === "view") this.cursor.visible = false;
    this.renderer.domElement.style.cursor = t === "view" ? "grab" : "crosshair";
  }
  setHour(h: number) {
    this.hour = ((h % 24) + 24) % 24;
    this.emit(true);
  }
  setAuto(a: boolean) {
    this.auto = a;
  }
  setSpeed(s: number) {
    this.speed = s;
  }
  setRibbons(on: boolean) {
    if (this.walkers) this.walkers.ribbonsOn = on;
    if (this.boats) this.boats.ribbonsOn = on;
  }
  setLabels(on: boolean) {
    this.showLabels = on;
    this.labelLayer.style.opacity = on ? "1" : "0";
  }
  setAutoRotate(on: boolean) {
    this.controls.autoRotate = on;
  }
  setAutoFireworks(on: boolean) {
    this.autoFireworks = on;
  }
  setBloom(k: number) {
    this.bloomBoost = k;
  }
  addWalkers(n: number) {
    if (!this.walkers) return;
    for (let i = 0; i < n; i++) this.walkers.spawn(undefined, undefined, this.time);
    this.emit(true);
  }
  addBoat() {
    if (!this.boats) return;
    this.boats.spawn(undefined, undefined, this.time);
    this.emit(true);
  }
  fireworkShow() {
    if (!this.fireworks) return;
    for (let i = 0; i < 7; i++) {
      const x = -40 + Math.random() * 160;
      const z = -40 + Math.random() * 40;
      setTimeout(() => !this.disposed && this.fireworks.launch(x, z, this.time), i * 380);
    }
  }
  clearAll() {
    this.walkers?.clear();
    this.boats?.clear();
    this.emit(true);
  }
  tweenTo(p: CameraPreset, dur = 2.6) {
    const pr = PRESETS[p];
    this.tween = {
      from: this.camera.position.clone(),
      to: new THREE.Vector3(...pr.pos),
      tf: this.controls.target.clone(),
      tt: new THREE.Vector3(...pr.target),
      t: 0,
      dur,
    };
  }
  screenshot(): string {
    this.composer.render();
    return this.renderer.domElement.toDataURL("image/png");
  }

  /* ------------------------------------------------------------ */
  private resize() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloom.setSize(w, h);
    this.updateScale();
  }

  private updateScale() {
    const hpx = this.renderer.domElement.height;
    this.U.uScale.value = hpx / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
    this.U.uPixelRatio.value = this.renderer.getPixelRatio();
    this.grade.uniforms.uRes.value = [this.renderer.domElement.width, this.renderer.domElement.height];
  }

  private applyPalette() {
    const P = samplePalette(this.hour, this.pal);
    const U = this.U;
    const sd = U.uSunDir.value as THREE.Vector3;
    const md = U.uMoonDir.value as THREE.Vector3;
    sunDirection(this.hour, sd);
    moonDirection(this.hour, md);
    U.uSunInt.value = P.sunInt * smoothstep(-0.04, 0.14, sd.y);
    U.uMoonInt.value = P.moonInt * smoothstep(-0.02, 0.16, md.y);
    (U.uSunColor.value as THREE.Color).copy(P.sun);
    (U.uAmbSky.value as THREE.Color).copy(P.ambSky);
    (U.uAmbGround.value as THREE.Color).copy(P.ambGround);
    U.uAmbInt.value = P.ambInt;
    (U.uFogColor.value as THREE.Color).copy(P.fog);
    U.uFogDensity.value = P.fogDensity;
    (U.uSkyTop.value as THREE.Color).copy(P.skyTop);
    (U.uSkyMid.value as THREE.Color).copy(P.skyMid);
    (U.uSkyHorizon.value as THREE.Color).copy(P.horizon);
    U.uStars.value = P.stars;
    U.uNight.value = P.night;
    U.uWindows.value = P.windows;
    U.uAdd.value = P.additive;
    (U.uWaterDeep.value as THREE.Color).copy(P.waterDeep);
    (U.uWaterShallow.value as THREE.Color).copy(P.waterShallow);
    (U.uDustColor.value as THREE.Color).copy(P.dust);
    U.uDustAlpha.value = P.dustAlpha;
    (U.uCloudLit.value as THREE.Color).copy(P.cloudLit);
    (U.uCloudShadow.value as THREE.Color).copy(P.cloudShadow);
    this.bloom.strength = P.bloom * this.bloomBoost;
    this.bloom.threshold = lerp(0.92, 0.32, P.night);
    this.bloom.radius = lerp(0.45, 0.7, P.night);
    this.renderer.toneMappingExposure = P.exposure;
    this.grade.uniforms.uTint.value = [P.tint.r, P.tint.g, P.tint.b];
    this.grade.uniforms.uGrain.value = lerp(0.03, 0.05, P.night);
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.time += dt;
    this.U.uTime.value = this.time;
    this.grade.uniforms.uTime.value = this.time;

    if (this.ready) {
      this.assemble = Math.min(1, this.assemble + dt / 5.0);
      if (this.auto) this.hour = (this.hour + dt * this.speed) % 24;
    }
    const a = this.assemble;
    this.U.uAssemble.value = a * a * (3 - 2 * a);

    // camera tween
    if (this.tween) {
      const tw = this.tween;
      tw.t += dt / tw.dur;
      const k = tw.t >= 1 ? 1 : tw.t < 0.5 ? 4 * tw.t ** 3 : 1 - Math.pow(-2 * tw.t + 2, 3) / 2;
      this.camera.position.lerpVectors(tw.from, tw.to, k);
      this.controls.target.lerpVectors(tw.tf, tw.tt, k);
      if (tw.t >= 1) this.tween = null;
    }
    this.controls.update();
    this.applyPalette();

    if (this.ready) {
      this.walkers.update(dt, this.time, this.pal);
      this.boats.update(dt, this.time, this.pal);
      this.ribbons.commit();
      if (this.autoFireworks && this.pal.night > 0.5 && this.time > this.nextFirework) {
        this.fireworks.launch(-30 + Math.random() * 150, -45 + Math.random() * 45, this.time);
        this.nextFirework = this.time + 0.9 + Math.random() * 2.2;
      }
    }
    if (this.sky) {
      this.sky.position.copy(this.camera.position);
      this.stars.position.copy(this.camera.position);
    }
    this.composer.render(dt);
    this.updateLabels();

    // fps & adaptive resolution
    this.fpsAcc += dt;
    this.fpsFrames++;
    if (this.fpsAcc > 0.5) {
      this.fps = this.fpsFrames / this.fpsAcc;
      this.fpsAcc = 0;
      this.fpsFrames = 0;
      if (this.ready && this.fps < 32) this.lowFpsTime += 0.5;
      else this.lowFpsTime = Math.max(0, this.lowFpsTime - 0.25);
      if (this.lowFpsTime > 3 && this.pixelRatio > 1.0) {
        this.pixelRatio = Math.max(1, this.pixelRatio - 0.25);
        this.renderer.setPixelRatio(this.pixelRatio);
        this.composer.setPixelRatio(this.pixelRatio);
        this.resize();
        this.lowFpsTime = 0;
      }
    }
    this.emit(false);
  };

  private tmpV = new THREE.Vector3();
  private updateLabels() {
    if (!this.showLabels || !this.ready) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const vis = smoothstep(0.55, 0.95, this.assemble);
    for (const l of this.labels) {
      this.tmpV.copy(l.pos).project(this.camera);
      const behind = this.tmpV.z > 1;
      const x = (this.tmpV.x * 0.5 + 0.5) * w;
      const y = (-this.tmpV.y * 0.5 + 0.5) * h;
      const dist = this.camera.position.distanceTo(l.pos);
      const off = behind || x < -50 || x > w + 50 || y < -50 || y > h + 50;
      const fade = off ? 0 : vis * (1 - smoothstep(520, 800, dist)) * smoothstep(8, 30, dist);
      l.el.style.opacity = fade.toFixed(3);
      l.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  }

  private emit(force: boolean) {
    const now = performance.now();
    if (!force && now - this.lastEmit < 120) return;
    this.lastEmit = now;
    const tmpl = 0;
    this.onState({
      hour: this.hour,
      walkers: this.walkers?.count ?? 0,
      boats: this.boats?.count ?? 0,
      particles: this.particleCount + tmpl + (this.walkers ? this.walkers.count * 280 : 0),
      fps: this.fps,
      ready: this.ready,
      progress: this.progress,
      stage: this.stage,
    });
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener("pointerdown", this.onDown);
    el.removeEventListener("pointerup", this.onUp);
    el.removeEventListener("pointermove", this.onMove);
    el.removeEventListener("pointerleave", this.onLeave);
    this.controls.dispose();
    for (const d of this.disposables) {
      try {
        d.dispose();
      } catch {
        /* ignore */
      }
    }
    this.cursor.geometry.dispose();
    (this.cursor.material as THREE.Material).dispose();
    this.composer.dispose();
    this.renderer.dispose();
    el.remove();
    this.labelLayer.remove();
  }
}
