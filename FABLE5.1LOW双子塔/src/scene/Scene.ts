import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import {
  SKY_VERT, SKY_FRAG, PARTICLE_VERT, PARTICLE_FRAG, FIGURE_VERT, FIGURE_FRAG,
  RIBBON_VERT, RIBBON_FRAG, STAR_VERT, STAR_FRAG, CLOUD_VERT, CLOUD_FRAG, GRAIN_SHADER,
} from "./shaders";
import {
  buildTowers, buildCity, buildLand, buildWater, buildSphere, buildStars, buildClouds, buildFigures,
  layoutCity, WALKERS, BIRDS, FIGURE_COUNT,
} from "./builders";
import { createDayState, evaluateDay, sunDirection, moonDirection, DayState } from "./timeOfDay";

export interface SceneParams {
  hour: number;
  playing: boolean;
  speed: number; // hours per real second
  density: number; // particle density multiplier
  ribbons: boolean;
  clouds: boolean;
  figures: boolean;
  autoRotate: boolean;
  bloom: number; // multiplier
  particleSize: number;
}

export type CameraPreset = "skyline" | "plaza" | "aerial" | "river" | "top";

const PRESETS: Record<CameraPreset, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  skyline: { pos: new THREE.Vector3(285, 70, 95), target: new THREE.Vector3(0, 50, 0) },
  plaza: { pos: new THREE.Vector3(46, 5, 54), target: new THREE.Vector3(-2, 26, -2) },
  aerial: { pos: new THREE.Vector3(-90, 240, 190), target: new THREE.Vector3(0, 40, 0) },
  river: { pos: new THREE.Vector3(-360, 22, 150), target: new THREE.Vector3(0, 55, 0) },
  top: { pos: new THREE.Vector3(60, 150, -30), target: new THREE.Vector3(-14, 100, -14) },
};

interface FigureDef {
  type: 0 | 1;
  scale: number;
  colorId: number;
  seed: number;
  ribbonWidth: number;
  ribbonDt: number;
  ribbonAmp: number;
  path: (t: number, out: THREE.Vector3) => THREE.Vector3;
}

const RIBBON_SEGS = 96;

export class TwinTowersScene {
  readonly params: SceneParams = {
    hour: 18.2, playing: true, speed: 1 / 6, density: 1, ribbons: true, clouds: true, figures: true,
    autoRotate: false, bloom: 1, particleSize: 1,
  };
  onFrame?: (hour: number, fps: number) => void;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private grainPass: ShaderPass;
  private clock = new THREE.Clock();
  private day: DayState = createDayState();
  private sunDir = new THREE.Vector3();
  private moonDir = new THREE.Vector3();
  private lightDir = new THREE.Vector3();
  private disposed = false;
  private raf = 0;

  private dayUniforms: Record<string, THREE.IUniform>;
  private skyMat: THREE.ShaderMaterial;
  private particleMat: THREE.ShaderMaterial;
  private figureMat: THREE.ShaderMaterial;
  private starMat: THREE.ShaderMaterial;
  private cloudMat: THREE.ShaderMaterial;
  private sky: THREE.Mesh;
  private stars: THREE.Points;
  private clouds: THREE.Points;
  private figures: THREE.Points;
  private ribbonGroup = new THREE.Group();
  private ribbons: Array<{ mesh: THREE.Mesh; mat: THREE.ShaderMaterial; posAttr: THREE.BufferAttribute }> = [];
  private cityGroup = new THREE.Group();
  private builtDensity = -1;
  private figDefs: FigureDef[] = [];
  private figUniform: THREE.Vector4[] = [];
  private animUniform: THREE.Vector4[] = [];

  private camTween: { from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; tTo: THREE.Vector3; t: number; start: number } | null = null;
  private fpsAcc = 0; private fpsN = 0; private fps = 60;
  private simTime = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

    this.camera = new THREE.PerspectiveCamera(44, 1, 0.5, 4000);
    this.camera.position.copy(PRESETS.skyline.pos);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.copy(PRESETS.skyline.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 1000;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.015;
    this.controls.autoRotateSpeed = 0.35;

    // shared day uniforms
    this.dayUniforms = {
      uTime: { value: 0 }, uDpr: { value: this.renderer.getPixelRatio() }, uSize: { value: 1.0 },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color() },
      uAmbientColor: { value: new THREE.Color() }, uSkyTop: { value: new THREE.Color() },
      uFogColor: { value: new THREE.Color() }, uWaterTint: { value: new THREE.Color() },
      uSunI: { value: 1 }, uAmbient: { value: 1 }, uWindows: { value: 0 },
      uFogNear: { value: 320 }, uFogFar: { value: 1150 }, uNight: { value: 0 },
    };

    // sky
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uBottom: { value: new THREE.Color() },
        uGlow: { value: new THREE.Color() }, uSunColor: { value: new THREE.Color() },
        uSunDir: { value: new THREE.Vector3() }, uMoonDir: { value: new THREE.Vector3() },
        uSunI: { value: 1 }, uStars: { value: 0 }, uTime: { value: 0 },
      },
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1700, 48, 32), this.skyMat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);

    // stars
    this.starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERT, fragmentShader: STAR_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: this.dayUniforms.uTime, uDpr: this.dayUniforms.uDpr, uStars: { value: 0 } },
    });
    this.stars = new THREE.Points(buildStars(), this.starMat);
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -9;
    this.scene.add(this.stars);

    // clouds
    this.cloudMat = new THREE.ShaderMaterial({
      vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, transparent: true, depthWrite: false,
      uniforms: {
        uTime: this.dayUniforms.uTime, uDpr: this.dayUniforms.uDpr, uAmbient: this.dayUniforms.uAmbient,
        uSunI: this.dayUniforms.uSunI, uSunDir: this.dayUniforms.uSunDir, uSunColor: this.dayUniforms.uSunColor,
        uFogColor: this.dayUniforms.uFogColor, uCloudTint: { value: new THREE.Color() },
      },
    });
    this.clouds = new THREE.Points(buildClouds(), this.cloudMat);
    this.clouds.frustumCulled = false;
    this.clouds.renderOrder = 5;
    this.scene.add(this.clouds);

    // particles (city, towers, land, water)
    this.particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT, fragmentShader: PARTICLE_FRAG, transparent: false, depthWrite: true, depthTest: true,
      uniforms: this.dayUniforms,
    });
    this.scene.add(this.cityGroup);

    // figures
    for (let i = 0; i < FIGURE_COUNT; i++) { this.figUniform.push(new THREE.Vector4()); this.animUniform.push(new THREE.Vector4()); }
    this.figureMat = new THREE.ShaderMaterial({
      vertexShader: FIGURE_VERT, fragmentShader: FIGURE_FRAG, depthWrite: true,
      uniforms: {
        uTime: this.dayUniforms.uTime, uDpr: this.dayUniforms.uDpr, uSize: this.dayUniforms.uSize, uNight: this.dayUniforms.uNight,
        uFig: { value: this.figUniform }, uAnim: { value: this.animUniform },
      },
    });
    this.figures = new THREE.Points(buildFigures(), this.figureMat);
    this.figures.frustumCulled = false;
    this.figures.renderOrder = 3;
    this.scene.add(this.figures);
    this.setupFigures();
    this.scene.add(this.ribbonGroup);

    // post
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.4, 0.4, 0.9);
    this.composer.addPass(this.bloomPass);
    this.grainPass = new ShaderPass(GRAIN_SHADER as unknown as THREE.ShaderMaterialParameters & { uniforms: Record<string, THREE.IUniform> });
    this.composer.addPass(this.grainPass);
    this.composer.addPass(new OutputPass());

    this.rebuildCity();
    this.resize();
    window.addEventListener("resize", this.resize);
    this.loop();
  }

  /* ------------------------------------------------------------ figures */
  private setupFigures() {
    const up = new THREE.Vector3(0, 1, 0);
    const diag = new THREE.Vector3(1, 0, -1).normalize();
    const perp = new THREE.Vector3(1, 0, 1).normalize();
    const colors = [0, 1, 2, 3];
    for (let i = 0; i < WALKERS; i++) {
      const seed = i * 1.618;
      let path: FigureDef["path"];
      if (i < 4) {
        const a = 20 + i * 4.5, b = 5 + i * 1.6, w = (i % 2 ? -1 : 1) * 1.7 / ((a + b) / 2), ph = i * 1.9;
        path = (t, out) => {
          const c = Math.cos(t * w + ph), s = Math.sin(t * w + ph);
          return out.set(diag.x * a * c + perp.x * b * s - 1, 0, diag.z * a * c + perp.z * b * s);
        };
      } else {
        const r = 4.6 + (i - 4) * 1.9, w = (i % 2 ? 1 : -1) * 1.5 / r, ph = i * 2.3;
        path = (t, out) => out.set(Math.cos(t * w + ph) * r, 0, Math.sin(t * w + ph) * r);
      }
      this.figDefs.push({ type: 0, scale: 1.15, colorId: colors[i % 4], seed, ribbonWidth: 0.85, ribbonDt: 0.065, ribbonAmp: 0.9, path });
    }
    for (let i = 0; i < BIRDS; i++) {
      const r = 38 + i * 6.5, h = 62 + i * 14, w = (i % 2 ? -1 : 1) * 11 / r, ph = i * 1.3, bob = 5 + i * 1.5;
      const path: FigureDef["path"] = (t, out) => out.set(
        Math.cos(t * w + ph) * r - 2, h + Math.sin(t * w * 2.3 + ph) * bob, Math.sin(t * w + ph) * r,
      );
      this.figDefs.push({ type: 1, scale: 2.4, colorId: (i + 1) % 4, seed: 10 + i * 2.7, ribbonWidth: 3.6, ribbonDt: 0.05, ribbonAmp: 3.4, path });
    }
    void up;

    // ribbons
    for (let i = 0; i < FIGURE_COUNT; i++) {
      const g = new THREE.BufferGeometry();
      const n = RIBBON_SEGS;
      const pos = new Float32Array(n * 2 * 3);
      const aT = new Float32Array(n * 2);
      const aSide = new Float32Array(n * 2);
      const idx: number[] = [];
      for (let k = 0; k < n; k++) {
        aT[k * 2] = aT[k * 2 + 1] = k / (n - 1);
        aSide[k * 2] = -1; aSide[k * 2 + 1] = 1;
        if (k < n - 1) {
          const a = k * 2, b = k * 2 + 1, c = k * 2 + 2, d = k * 2 + 3;
          idx.push(a, b, c, b, d, c);
        }
      }
      const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute("position", posAttr);
      g.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
      g.setAttribute("aSide", new THREE.BufferAttribute(aSide, 1));
      g.setIndex(idx);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 60, 0), 400);
      const mat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERT, fragmentShader: RIBBON_FRAG, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { uColor: { value: new THREE.Color() }, uTime: this.dayUniforms.uTime, uSeed: { value: this.figDefs[i].seed }, uOpacity: { value: 1 } },
      });
      const mesh = new THREE.Mesh(g, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 4;
      this.ribbonGroup.add(mesh);
      this.ribbons.push({ mesh, mat, posAttr });
    }
  }

  private _p = new THREE.Vector3(); private _p2 = new THREE.Vector3(); private _tan = new THREE.Vector3();
  private _side = new THREE.Vector3(); private _c = new THREE.Vector3(); private _dir = new THREE.Vector3();
  private _ribbonCols = [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()];

  private updateFigures(t: number) {
    const up = new THREE.Vector3(0, 1, 0);
    const base = this.day.ribbonTint;
    // 4 colour variations around the day's ribbon tint
    this._ribbonCols[0].copy(base);
    this._ribbonCols[1].copy(base).offsetHSL(0.08, 0, 0.05);
    this._ribbonCols[2].copy(base).offsetHSL(-0.09, 0.05, 0);
    this._ribbonCols[3].copy(base).offsetHSL(0.18, -0.1, 0.08);

    for (let i = 0; i < FIGURE_COUNT; i++) {
      const d = this.figDefs[i];
      d.path(t, this._p);
      d.path(t + 0.05, this._p2);
      this._tan.subVectors(this._p2, this._p).normalize();
      const heading = Math.atan2(this._tan.x, this._tan.z);
      this.figUniform[i].set(this._p.x, this._p.y, this._p.z, heading);
      const gait = d.type === 0 ? t * 7.5 + d.seed : t * 9.0 + d.seed;
      this.animUniform[i].set(gait, d.scale, d.type, d.colorId);

      // ribbon
      const rb = this.ribbons[i];
      rb.mesh.visible = this.params.ribbons && this.params.figures;
      if (!rb.mesh.visible) continue;
      rb.mat.uniforms.uColor.value.copy(this._ribbonCols[d.colorId]);
      rb.mat.uniforms.uOpacity.value = d.type === 0 ? 0.9 : 0.75;
      const arr = rb.posAttr.array as Float32Array;
      const n = RIBBON_SEGS;
      for (let k = 0; k < n; k++) {
        const u = k / (n - 1);
        const tt = t - k * d.ribbonDt;
        d.path(tt, this._p);
        d.path(tt + 0.05, this._p2);
        this._tan.subVectors(this._p2, this._p).normalize();
        this._side.crossVectors(this._tan, up).normalize();
        const headY = d.type === 0 ? 1.0 * d.scale : 0;
        const back = d.type === 0 ? 0.25 : 0.9 * d.scale;
        this._c.copy(this._p).addScaledVector(this._tan, -back);
        this._c.y += headY;
        // flowing waves grow toward the tail
        const wv = Math.sin(u * 7.0 - t * 3.2 + d.seed) * d.ribbonAmp * u;
        const ws = Math.sin(u * 4.5 + t * 2.1 + d.seed * 2.0) * d.ribbonAmp * 0.55 * u;
        this._c.y += wv + (d.type === 0 ? u * 0.6 : 0);
        this._c.addScaledVector(this._side, ws);
        const theta = u * 4.2 + t * 1.4 + d.seed;
        this._dir.copy(up).multiplyScalar(Math.cos(theta)).addScaledVector(this._side, Math.sin(theta));
        const hw = d.ribbonWidth * (0.08 + 0.92 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), 0.65)) * (d.type === 0 ? 1 : 1 + u * 0.6);
        const o = k * 6;
        arr[o] = this._c.x + this._dir.x * hw; arr[o + 1] = this._c.y + this._dir.y * hw; arr[o + 2] = this._c.z + this._dir.z * hw;
        arr[o + 3] = this._c.x - this._dir.x * hw; arr[o + 4] = this._c.y - this._dir.y * hw; arr[o + 5] = this._c.z - this._dir.z * hw;
      }
      rb.posAttr.needsUpdate = true;
    }
    this.figures.visible = this.params.figures;
  }

  /* --------------------------------------------------------------- city */
  private rebuildCity() {
    const dens = this.params.density;
    if (dens === this.builtDensity) return;
    this.builtDensity = dens;
    for (const ch of [...this.cityGroup.children]) {
      this.cityGroup.remove(ch);
      (ch as THREE.Points).geometry.dispose();
    }
    const blocks = layoutCity();
    const parts: Array<[THREE.BufferGeometry, number]> = [
      [buildWater(dens), 0], [buildLand(blocks, dens), 1], [buildCity(blocks, dens), 2], [buildTowers(dens), 3], [buildSphere(), 3],
    ];
    for (const [g, order] of parts) {
      const p = new THREE.Points(g, this.particleMat);
      p.renderOrder = order;
      p.frustumCulled = false;
      this.cityGroup.add(p);
    }
  }

  get particleCount(): number {
    let n = 0;
    this.cityGroup.children.forEach((c) => { n += (c as THREE.Points).geometry.getAttribute("position").count; });
    n += this.figures.geometry.getAttribute("position").count;
    n += this.clouds.geometry.getAttribute("position").count + this.stars.geometry.getAttribute("position").count;
    return n;
  }

  /* -------------------------------------------------------------- camera */
  flyTo(preset: CameraPreset) {
    const p = PRESETS[preset];
    this.camTween = { from: this.camera.position.clone(), to: p.pos.clone(), tFrom: this.controls.target.clone(), tTo: p.target.clone(), t: 0, start: performance.now() };
  }

  /* ---------------------------------------------------------------- loop */
  private resize = () => {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio, w > 1600 ? 1.5 : 1.75);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.composer.setPixelRatio(dpr);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dayUniforms.uDpr.value = dpr;
  };

  private applyDay(hour: number) {
    const d = evaluateDay(hour, this.day);
    sunDirection(hour, this.sunDir);
    moonDirection(hour, this.moonDir);
    const sunUp = THREE.MathUtils.smoothstep(this.sunDir.y, -0.14, 0.06);
    this.lightDir.copy(this.moonDir).lerp(this.sunDir, sunUp).normalize();
    const night = 1 - THREE.MathUtils.smoothstep(d.ambient, 0.3, 0.75);

    const u = this.dayUniforms;
    (u.uSunDir.value as THREE.Vector3).copy(this.lightDir);
    (u.uSunColor.value as THREE.Color).copy(d.sunColor);
    (u.uAmbientColor.value as THREE.Color).copy(d.ambientColor);
    (u.uSkyTop.value as THREE.Color).copy(d.skyMid);
    (u.uFogColor.value as THREE.Color).copy(d.fogColor);
    (u.uWaterTint.value as THREE.Color).copy(d.waterTint);
    u.uSunI.value = d.sunIntensity;
    u.uAmbient.value = d.ambient;
    u.uWindows.value = d.windows;
    u.uNight.value = night;
    u.uSize.value = this.params.particleSize;

    const s = this.skyMat.uniforms;
    (s.uTop.value as THREE.Color).copy(d.skyTop);
    (s.uMid.value as THREE.Color).copy(d.skyMid);
    (s.uBottom.value as THREE.Color).copy(d.skyBottom);
    (s.uGlow.value as THREE.Color).copy(d.horizonGlow);
    (s.uSunColor.value as THREE.Color).copy(d.sunColor);
    (s.uSunDir.value as THREE.Vector3).copy(this.sunDir);
    (s.uMoonDir.value as THREE.Vector3).copy(this.moonDir);
    s.uSunI.value = d.sunIntensity;
    s.uStars.value = d.stars;
    this.starMat.uniforms.uStars.value = d.stars;
    (this.cloudMat.uniforms.uCloudTint.value as THREE.Color).copy(d.cloudTint);

    this.bloomPass.strength = d.bloom * this.params.bloom;
    this.bloomPass.threshold = THREE.MathUtils.lerp(0.92, 0.82, night);
    this.renderer.toneMappingExposure = d.exposure;
    this.grainPass.uniforms.uVignette.value = THREE.MathUtils.lerp(0.28, 0.5, night);
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    this.simTime += dt;
    const p = this.params;
    if (p.playing) p.hour = (p.hour + dt * p.speed) % 24;

    this.rebuildCity();
    this.dayUniforms.uTime.value = this.simTime;
    this.skyMat.uniforms.uTime.value = this.simTime;
    this.grainPass.uniforms.uTime.value = this.simTime;
    this.applyDay(p.hour);
    this.updateFigures(this.simTime);
    this.clouds.visible = p.clouds;

    // camera tween
    if (this.camTween) {
      const tw = this.camTween;
      tw.t = Math.min(1, (performance.now() - tw.start) / 1800);
      const e = tw.t < 0.5 ? 4 * tw.t ** 3 : 1 - Math.pow(-2 * tw.t + 2, 3) / 2;
      this.camera.position.lerpVectors(tw.from, tw.to, e);
      this.controls.target.lerpVectors(tw.tFrom, tw.tTo, e);
      if (tw.t >= 1) this.camTween = null;
    }
    this.controls.autoRotate = p.autoRotate && !this.camTween;
    this.controls.update();
    if (this.controls.target.y < 1) this.controls.target.y = 1;
    if (this.camera.position.y < 1.2) this.camera.position.y = 1.2;
    this.sky.position.copy(this.camera.position);
    this.stars.position.copy(this.camera.position);

    this.composer.render();

    this.fpsAcc += dt; this.fpsN++;
    if (this.fpsAcc > 0.5) { this.fps = this.fpsN / this.fpsAcc; this.fpsAcc = 0; this.fpsN = 0; }
    this.onFrame?.(p.hour, this.fps);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    this.controls.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
    this.particleMat.dispose(); this.skyMat.dispose(); this.figureMat.dispose(); this.starMat.dispose(); this.cloudMat.dispose();
    this.ribbons.forEach((r) => r.mat.dispose());
    this.composer.dispose();
    this.renderer.dispose();
  }
}
