import * as THREE from "three";
import gsap from "gsap";

// 慢设备上单帧可能超过 500ms（首次编译着色器等），GSAP 默认会把这种帧当作卡顿
// 并把 delta 钳到 33ms，结果是运镜被拉成慢放甚至看着像卡住。按真实时间推进。
gsap.ticker.lagSmoothing(0);
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { HALL, COLORS } from "./constants";
import { WallpaperSystem } from "./WallpaperSystem";
import { Player } from "./Player";
import { AudioEngine } from "./AudioEngine";
import { buildCorridor } from "./Corridor";
import {
  createMarbleMaps,
  createPlasterTexture,
  createWoodTexture,
  createBrassTexture,
  createSoftParticle,
} from "./textures";
import { wallpaperById, type WallpaperDef, type WallpaperId } from "./catalog";

export interface ExperienceCallbacks {
  onProgress: (p: number, label: string) => void;
  onReady: () => void;
  onHover: (wp: WallpaperDef | null) => void;
  onFullscreen: (wp: WallpaperDef | null) => void;
  onLock: (locked: boolean) => void;
  onPhase: (phase: "intro" | "explore" | "entering" | "fullscreen") => void;
  onDip: (on: boolean) => void;
}

export class Experience {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  composer!: EffectComposer;
  wallpapers!: WallpaperSystem;
  player = new Player();
  audio = new AudioEngine();
  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  mouseNdc = new THREE.Vector2(0, 0);
  clock = new THREE.Clock();
  time = 0;
  running = false;
  disposed = false;
  isMobile = false;
  dragging = false;
  dragMoved = false;
  lastX = 0;
  lastY = 0;
  hoverId: WallpaperId | null = null;
  cinematic = false;
  baseFov = 57;
  corridorUpdate: ((t: number, dt: number) => void) | null = null;
  private raf = 0;
  private bloom!: UnrealBloomPass;
  private smaa!: SMAAPass;
  private lookTarget = new THREE.Vector3();

  constructor(
    public canvas: HTMLCanvasElement,
    public callbacks: ExperienceCallbacks,
  ) {
    this.isMobile =
      /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 820;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
      stencil: false,
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1.25 : 1.75));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.setClearColor(COLORS.bg, 1);

    this.camera = new THREE.PerspectiveCamera(
      this.baseFov,
      window.innerWidth / window.innerHeight,
      0.08,
      80,
    );
    this.camera.position.set(0, 1.25, 2.2);
    this.camera.rotation.set(-0.08, 0, 0, "YXZ");
  }

  async init() {
    RectAreaLightUniformsLib.init();
    this.callbacks.onProgress(0.04, "铺设石材");
    await new Promise((r) => requestAnimationFrame(() => r(null)));

    const marble = createMarbleMaps(this.isMobile ? 512 : 1024);
    const plaster = createPlasterTexture(512);
    const wood = createWoodTexture(512);
    const brass = createBrassTexture(256);
    const particle = createSoftParticle();
    this.callbacks.onProgress(0.12, "锻造金属");

    const env = new THREE.PMREMGenerator(this.renderer);
    const envTex = env.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.32;
    this.scene.background = new THREE.Color(COLORS.bg);
    this.scene.fog = new THREE.FogExp2(COLORS.fog, 0.024);
    env.dispose();

    this.wallpapers = new WallpaperSystem(brass, !this.isMobile);
    await this.wallpapers.load(this.callbacks.onProgress);

    const world = buildCorridor(this.wallpapers.items, {
      marble,
      plaster,
      wood,
      brass,
      particle,
    });
    this.scene.add(world.root);
    this.corridorUpdate = world.update.bind(world);
    this.wallpapers.bakePositions();

    const rp = new RenderPass(this.scene, this.camera);
    this.bloom = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      this.isMobile ? 0.08 : 0.13,
      0.6,
      1.05,
    );
    this.smaa = new SMAAPass();
    const out = new OutputPass();
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(rp);
    this.composer.addPass(this.bloom);
    if (!this.isMobile) this.composer.addPass(this.smaa);
    this.composer.addPass(out);

    this.bind();
    this.warmShaders();
    this.callbacks.onProgress(1, "长廊已开启");
    this.callbacks.onReady();
    Object.assign(window, { __AETHERIUM: this });
  }

  private warmShaders() {
    this.wallpapers.items.forEach((it) => {
      this.wallpapers.quad.material = it.material;
      this.renderer.setRenderTarget(it.rt);
      this.renderer.render(this.wallpapers.rtScene, this.wallpapers.rtCam);
    });
    this.renderer.setRenderTarget(null);
    this.composer.render();
  }

  startIntro() {
    this.running = true;
    this.cinematic = true;
    this.clock.start();
    this.callbacks.onPhase("intro");
    void this.audio.resume().then(() => {
      this.audio.fadeMaster(1, 2.2);
      this.audio.setHall(1);
    });

    // 开幕：低位起手 → 抬起并推进 → 轻微侧摆看向第一组画 → 稳住交给玩家
    this.camera.position.set(0.45, 1.12, 1.8);
    this.camera.fov = this.baseFov + 6;
    this.camera.updateProjectionMatrix();
    this.lookTarget.set(-0.6, 1.62, 11);
    this.camera.lookAt(this.lookTarget);

    const cam = this.camera;
    const tl = gsap.timeline({
      onComplete: () => {
        this.player.syncFromCamera(cam);
        this.player.enabled = true;
        this.cinematic = false;
        this.callbacks.onPhase("explore");
      },
    });

    tl.to(cam.position, { x: 0.18, y: 1.55, z: 4.0, duration: 2.6, ease: "power1.inOut" }, 0);
    tl.to(cam.position, { x: -0.1, y: HALL.eye, z: 7.4, duration: 3.4, ease: "power1.inOut" }, 2.6);
    tl.to(
      cam,
      {
        fov: this.baseFov,
        duration: 6.0,
        ease: "power2.out",
        onUpdate: () => cam.updateProjectionMatrix(),
      },
      0,
    );
    // 视线是一条连续的曲线，不在中途刹停
    tl.to(
      this.lookTarget,
      { x: -2.4, y: 1.92, z: 10.5, duration: 3.2, ease: "sine.inOut", onUpdate: () => cam.lookAt(this.lookTarget) },
      0,
    );
    tl.to(
      this.lookTarget,
      { x: 1.9, y: 1.88, z: 17.4, duration: 2.0, ease: "sine.inOut", onUpdate: () => cam.lookAt(this.lookTarget) },
      3.2,
    );
    tl.to(
      this.lookTarget,
      { x: 0.1, y: 1.74, z: 24.0, duration: 1.4, ease: "sine.out", onUpdate: () => cam.lookAt(this.lookTarget) },
      5.0,
    );
    this.loop();
  }

  private bind() {
    window.addEventListener("resize", this.onResize);
    window.addEventListener("keydown", this.onKey);
    document.addEventListener("pointerlockchange", this.onLockChange);
    const el = this.canvas;
    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointermove", this.onPointerMove);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("click", this.onClick);
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    this.player.attach();
  }

  private unbind() {
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("keydown", this.onKey);
    document.removeEventListener("pointerlockchange", this.onLockChange);
    const el = this.canvas;
    el.removeEventListener("pointerdown", this.onPointerDown);
    el.removeEventListener("pointermove", this.onPointerMove);
    el.removeEventListener("pointerup", this.onPointerUp);
    el.removeEventListener("click", this.onClick);
    this.player.detach();
  }

  onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloom.setSize(w, h);
  };

  onKey = (e: KeyboardEvent) => {
    if (e.code === "Escape") {
      if (this.wallpapers.fullscreen) this.exitFullscreen();
    }
    if (e.code === "KeyF" && this.hoverId && !this.wallpapers.fullscreen && !this.cinematic) {
      this.enterWallpaper(this.hoverId);
    }
  };

  onLockChange = () => {
    this.player.pointerLocked = document.pointerLockElement === this.canvas;
    this.canvas.style.cursor = this.player.pointerLocked ? "none" : "grab";
    this.callbacks.onLock(this.player.pointerLocked);
  };

  onPointerDown = (e: PointerEvent) => {
    if (this.wallpapers.fullscreen) return;
    this.dragging = true;
    this.dragMoved = false;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  onPointerMove = (e: PointerEvent) => {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (this.wallpapers.fullscreen) {
      this.mouseNdc.set(
        (e.clientX / window.innerWidth - 0.5) * 2,
        -(e.clientY / window.innerHeight - 0.5) * 2,
      );
      return;
    }

    if (this.player.pointerLocked) {
      this.player.look(e.movementX, e.movementY);
      return;
    }
    if (this.dragging) {
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      if (Math.hypot(dx, dy) > 3) this.dragMoved = true;
      this.player.look(dx * 1.4, dy * 1.4);
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    }
  };

  onPointerUp = (e: PointerEvent) => {
    this.dragging = false;
    try {
      this.canvas.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  onClick = async () => {
    if (this.cinematic) return;
    if (this.wallpapers.fullscreen) return;
    if (this.dragMoved) return;
    if (!this.player.enabled) return;

    if (this.hoverId) {
      this.enterWallpaper(this.hoverId);
      return;
    }
    if (!this.isMobile && !this.player.pointerLocked) {
      try {
        await this.canvas.requestPointerLock();
      } catch {
        /* ignore */
      }
    }
  };

  setMoveVector(x: number, y: number) {
    this.player.moveVec.set(x, y);
  }

  killCamTweens() {
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.lookTarget);
    gsap.killTweensOf(this.camera);
  }

  private hoverCheck() {
    if (!this.player.enabled || this.cinematic || this.wallpapers.fullscreen) {
      if (this.hoverId) {
        this.hoverId = null;
        this.wallpapers.hovered = null;
        this.callbacks.onHover(null);
      }
      return;
    }
    if (this.player.pointerLocked) this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    else this.raycaster.setFromCamera(this.pointer, this.camera);
    const id = this.wallpapers.pick(this.raycaster, this.camera);
    if (id !== this.hoverId) {
      this.hoverId = id;
      this.wallpapers.hovered = id;
      this.callbacks.onHover(id ? wallpaperById(id) : null);
    }
  }

  enterWallpaper(id: WallpaperId) {
    const it = this.wallpapers.get(id);
    if (!it || this.cinematic) return;
    this.cinematic = true;
    this.player.enabled = false;
    this.player.moveVec.set(0, 0);
    this.player.keys.clear();
    if (this.player.pointerLocked) document.exitPointerLock();
    this.callbacks.onPhase("entering");

    const side = it.def.side === "left" ? -1 : 1;
    const z = it.group.position.z;
    const gx = it.group.position.x;
    const cam = this.camera;

    // 弧线接近：先侧向摆到正对位，再直推，同时轻微收窄视角（类似滑动变焦的压迫感）
    const arc = new THREE.Vector3(
      gx - side * 2.45,
      HALL.eye + 0.06,
      z - Math.sign(z - cam.position.z || 1) * 0.9,
    );
    const front = new THREE.Vector3(gx - side * 2.0, HALL.eye, z);
    const close = new THREE.Vector3(gx - side * 1.3, HALL.eye - 0.02, z);
    const look = it.worldPos.clone();
    look.y = HALL.wallpaperY;

    this.lookTarget.set(
      cam.position.x + Math.sin(cam.rotation.y) * -4,
      HALL.wallpaperY,
      cam.position.z + Math.cos(cam.rotation.y) * -4,
    );

    const tl = gsap.timeline({
      onComplete: () => {
        this.wallpapers.fullscreen = id;
        this.callbacks.onFullscreen(it.def);
        this.callbacks.onPhase("fullscreen");
        this.audio.setTheme(it.def.audio, 1);
        this.audio.setHall(0.12);
        this.cinematic = false;
        this.callbacks.onDip(false);
      },
    });

    tl.to(cam.position, { x: arc.x, y: arc.y, z: arc.z, duration: 0.85, ease: "sine.inOut" }, 0);
    tl.to(cam.position, { x: front.x, y: front.y, z: front.z, duration: 0.75, ease: "sine.inOut" }, 0.85);
    tl.to(cam.position, { x: close.x, y: close.y, z: close.z, duration: 0.75, ease: "power2.in" }, 1.55);
    tl.to(
      this.lookTarget,
      {
        x: look.x,
        y: look.y,
        z: look.z,
        duration: 1.5,
        ease: "sine.inOut",
        onUpdate: () => cam.lookAt(this.lookTarget),
      },
      0,
    );
    tl.to(
      cam,
      { fov: this.baseFov - 7, duration: 2.3, ease: "power2.in", onUpdate: () => cam.updateProjectionMatrix() },
      0,
    );
    // 最后 0.3 秒压黑，避免从画框硬切到全屏时的跳帧
    tl.call(() => this.callbacks.onDip(true), undefined, 2.0);
    this.audio.setTheme(it.def.audio, 0.7);
  }

  exitFullscreen() {
    const id = this.wallpapers.fullscreen;
    if (!id || this.cinematic) return;
    const it = this.wallpapers.get(id);
    this.cinematic = true;
    this.callbacks.onDip(true);

    window.setTimeout(() => {
      this.wallpapers.fullscreen = null;
      this.wallpapers.restoreAfterFullscreen();
      this.callbacks.onFullscreen(null);
      this.callbacks.onPhase("explore");
      this.audio.setTheme(null, 0);
      this.audio.setHall(1);

      const cam = this.camera;
      if (it) {
        const side = it.def.side === "left" ? -1 : 1;
        cam.position.set(it.group.position.x - side * 1.45, HALL.eye, it.group.position.z);
        cam.fov = this.baseFov - 7;
        cam.updateProjectionMatrix();
        cam.lookAt(it.worldPos.x, HALL.wallpaperY, it.worldPos.z);
        this.lookTarget.set(it.worldPos.x, HALL.wallpaperY, it.worldPos.z);

        this.callbacks.onDip(false);
        const tl = gsap.timeline({
          onComplete: () => {
            this.player.syncFromCamera(cam);
            this.player.enabled = true;
            this.cinematic = false;
          },
        });
        tl.to(
          cam.position,
          { x: it.group.position.x - side * 2.6, duration: 1.0, ease: "power2.out" },
          0,
        );
        tl.to(
          cam,
          { fov: this.baseFov, duration: 1.0, ease: "power2.out", onUpdate: () => cam.updateProjectionMatrix() },
          0,
        );
        tl.to(
          this.lookTarget,
          {
            x: it.worldPos.x * 0.35,
            z: it.worldPos.z + 3.0,
            duration: 1.0,
            ease: "power2.out",
            onUpdate: () => cam.lookAt(this.lookTarget),
          },
          0,
        );
      } else {
        this.callbacks.onDip(false);
        this.player.syncFromCamera(this.camera);
        this.player.enabled = true;
        this.cinematic = false;
      }
    }, 260);
  }

  private nearestTheme() {
    let best: { id: WallpaperId; d: number } | null = null;
    const p = this.camera.position;
    for (const it of this.wallpapers.items) {
      const d = p.distanceTo(it.worldPos);
      if (!best || d < best.d) best = { id: it.def.id, d };
    }
    if (best && best.d < 5.5) {
      const def = wallpaperById(best.id)!;
      this.audio.setTheme(def.audio, THREE.MathUtils.clamp(1 - (best.d - 1.8) / 4, 0, 0.55));
    } else {
      this.audio.setTheme(null, 0);
    }
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.033, this.clock.getDelta());
    this.time += dt;

    if (!this.wallpapers.fullscreen && !this.cinematic) {
      this.player.update(dt);
      this.player.applyToCamera(this.camera, this.baseFov);
    }

    this.hoverCheck();
    if (!this.wallpapers.fullscreen) this.nearestTheme();
    this.corridorUpdate?.(this.time, dt);

    const mouse = this.wallpapers.fullscreen ? this.mouseNdc : new THREE.Vector2(0, 0);
    this.wallpapers.update(this.renderer, this.camera.position, this.time, mouse, dt);

    if (this.wallpapers.fullscreen) {
      this.wallpapers.renderFullscreen(
        this.renderer,
        this.time,
        this.mouseNdc,
        window.innerWidth * this.renderer.getPixelRatio(),
        window.innerHeight * this.renderer.getPixelRatio(),
      );
    } else {
      this.composer.render();
    }
  };

  dispose() {
    this.disposed = true;
    this.running = false;
    cancelAnimationFrame(this.raf);
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.lookTarget);
    this.unbind();
    this.wallpapers?.dispose();
    this.audio.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
