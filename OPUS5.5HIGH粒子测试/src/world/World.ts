import * as THREE from "three";
import { shared, updateSun } from "./uniforms";
import { createHeightFn, buildTerrain, type HeightFn } from "./terrain";
import { buildTree, type TreeBuild } from "./tree";
import { buildCrystals, buildRocks, buildReeds } from "./scatter";
import { Flock } from "./flock";
import { Spores } from "./spores";
import { buildSky } from "./sky";
import { Post } from "./post";
import { CameraRig, makeShots, type CamMode, type Shot } from "./camera";
import { Ambience } from "./audio";
import { smoothstep, clamp } from "./math";

export interface WorldCallbacks {
  onProgress: (p: number, label: string) => void;
  onHover: (h: boolean) => void;
  onMode: (m: CamMode) => void;
  onBloom: (active: boolean) => void;
  onError: (msg: string) => void;
}

const tick = () => new Promise<void>((r) => setTimeout(r, 30));

export class World {
  private container: HTMLElement;
  private cb: WorldCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1, 0.3, 4000);
  private post!: Post;
  private rig!: CameraRig;
  private heightFn!: HeightFn;
  private tree!: TreeBuild;
  private flock!: Flock;
  private spores: Spores | null = null;
  private sky!: THREE.Mesh;
  shots: Shot[] = [];
  audio = new Ambience();

  private raf = 0;
  private last = 0;
  private t = 0;
  private disposed = false;
  private bloomStart = -100;
  private bloomCount = 0;
  private bloomKicked = false;
  private bloomReported = false;
  private hoverSeed = false;
  private cursorOn = 0;
  private cursorTarget = 0;
  private ndc = new THREE.Vector2();
  private hasPointer = false;
  private raycaster = new THREE.Raycaster();
  private seedSphere = new THREE.Sphere();
  private pointers = new Map<number, { x: number; y: number }>();
  private down: { x: number; y: number; t: number; moved: boolean } | null = null;
  private pinchDist = 0;
  private errors: string[] = [];

  constructor(container: HTMLElement, cb: WorldCallbacks) {
    this.container = container;
    this.cb = cb;
  }

  async init() {
    const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", alpha: false });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.setSize(this.container.clientWidth, this.container.clientHeight);
    r.toneMapping = THREE.NoToneMapping;
    r.autoClear = true;
    r.debug.onShaderError = (gl, program, vs, fs) => {
      const msg = [gl.getProgramInfoLog(program), gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs)]
        .filter(Boolean)
        .join("\n")
        .slice(0, 1200);
      console.error("[VESPER] shader error\n" + msg);
      this.errors.push(msg);
      this.cb.onError("部分着色器编译失败：" + msg.split("\n")[0]);
    };
    this.renderer = r;
    r.domElement.style.display = "block";
    r.domElement.style.touchAction = "none";
    this.container.appendChild(r.domElement);
    r.domElement.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.cb.onError("WebGL 上下文丢失（显卡资源被系统回收），请刷新页面。");
    });

    this.cb.onProgress(0.05, "塑造地形 · 域扭曲噪声与风成沙丘");
    await tick();
    this.heightFn = createHeightFn(1337);
    updateSun(0);

    this.cb.onProgress(0.2, "生长晶树 · 递归分枝与平行传输管道");
    await tick();
    this.tree = buildTree(this.heightFn, shared.uSunDir.value);
    if (this.disposed) return;

    this.cb.onProgress(0.34, "烘焙高度场 · 26 万顶点");
    await tick();
    const terrain = buildTerrain(this.heightFn, this.tree.capA, this.tree.capB, this.tree.canopyC, this.tree.canopyR);
    this.scene.add(terrain.mesh);
    this.scene.add(this.tree.group);
    this.seedSphere.set(this.tree.seedPos.clone(), 2.8);

    this.cb.onProgress(0.48, "散布晶簇与岩石 · 泊松盘采样");
    await tick();
    this.scene.add(buildCrystals(this.heightFn, terrain.heightTex));
    this.scene.add(buildRocks(this.heightFn, terrain.heightTex));

    this.cb.onProgress(0.6, "播种光苇 · 两万六千株");
    await tick();
    this.scene.add(buildReeds(this.heightFn));

    this.cb.onProgress(0.7, "孵化天鳐群 · Boids 群集");
    await tick();
    this.flock = new Flock(this.heightFn, 120);
    this.scene.add(this.flock.mesh);

    this.cb.onProgress(0.78, "唤醒孢子流 · GPGPU 旋度噪声 14.7 万粒子");
    await tick();
    try {
      this.spores = new Spores(r, terrain.heightTex, this.tree.canopyC, this.tree.canopyR);
      this.scene.add(this.spores.points);
    } catch (e) {
      console.warn("[VESPER] GPGPU 不可用，跳过孢子流", e);
      this.spores = null;
    }

    this.sky = buildSky();
    this.scene.add(this.sky);

    const base = this.tree.seedPos.y - 12;
    this.shots = makeShots(this.heightFn, base);
    this.rig = new CameraRig(this.camera, this.heightFn, base, this.tree.top, this.shots);
    this.rig.onMode = (m) => this.cb.onMode(m);

    this.cb.onProgress(0.88, "编译着色器 · 后期管线");
    await tick();
    const w = r.domElement.width, h = r.domElement.height;
    this.post = new Post(r, w, h);
    this.resize();
    this.rig.update(0, 0);
    this.sky.position.copy(this.camera.position);
    r.compile(this.scene, this.camera);

    this.cb.onProgress(1, "世界已生成");
    await tick();
    this.bind();
    this.last = performance.now() / 1000;
    this.loop();
  }

  // —— 交互 ——
  private bind() {
    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointercancel", this.onUp);
    el.addEventListener("pointerleave", this.onLeave);
    el.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("resize", this.resize);
  }

  private setNdc(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.hasPointer = true;
  }

  private onDown = (e: PointerEvent) => {
    this.renderer.domElement.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.setNdc(e);
    if (this.pointers.size === 1) this.down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      if (this.down) this.down.moved = true;
    }
  };

  private onMove = (e: PointerEvent) => {
    this.setNdc(e);
    const prev = this.pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    prev.x = e.clientX;
    prev.y = e.clientY;
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (this.pinchDist > 0) this.rig.zoom((this.pinchDist - d) * 3, this.t);
      this.pinchDist = d;
      return;
    }
    if (this.down && !this.down.moved && Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) {
      this.down.moved = true;
      this.rig.beginDrag(this.t);
    }
    if (this.down?.moved) this.rig.drag(dx, dy, this.t);
  };

  private onUp = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    if (this.down && !this.down.moved && performance.now() - this.down.t < 450 && this.pointers.size === 0) {
      this.setNdc(e);
      this.click();
    }
    if (this.pointers.size === 0) this.down = null;
    this.pinchDist = 0;
  };

  private onLeave = () => {
    if (this.pointers.size === 0) {
      this.hasPointer = false;
      this.cursorTarget = 0;
      this.setHover(false);
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.rig.zoom(e.deltaY, this.t);
  };

  private setHover(h: boolean) {
    if (h !== this.hoverSeed) {
      this.hoverSeed = h;
      this.cb.onHover(h);
      this.renderer.domElement.style.cursor = h ? "pointer" : "";
    }
  }

  private groundHit(ray: THREE.Ray, out: THREE.Vector3) {
    let t = 0.5;
    let prev = 0;
    const p = new THREE.Vector3();
    for (let i = 0; i < 400 && t < 900; i++) {
      ray.at(t, p);
      if (p.y < this.heightFn(p.x, p.z)) {
        let lo = prev, hi = t;
        for (let k = 0; k < 10; k++) {
          const mid = (lo + hi) / 2;
          ray.at(mid, p);
          if (p.y < this.heightFn(p.x, p.z)) hi = mid;
          else lo = mid;
        }
        ray.at(hi, out);
        return true;
      }
      prev = t;
      t += Math.max(0.4, t * 0.02);
    }
    return false;
  }

  private pick() {
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const ray = this.raycaster.ray;
    const hitSeed = ray.intersectsSphere(this.seedSphere);
    const g = new THREE.Vector3();
    const hitGround = this.groundHit(ray, g);
    // 种子在地面之前才算命中
    const seedFirst = hitSeed && (!hitGround || ray.origin.distanceTo(this.seedSphere.center) < ray.origin.distanceTo(g));
    return { seedFirst, hitGround, g };
  }

  private click() {
    const { seedFirst, hitGround, g } = this.pick();
    if (seedFirst) this.triggerBloom();
    else if (hitGround) {
      shared.uRipple.value.set(g.x, g.y, g.z, this.t);
      this.flock.scare.set(g.x, g.y, g.z, this.t);
      this.audio.ripple();
    }
  }

  // —— 公共控制 ——
  triggerBloom() {
    if (this.t - this.bloomStart < 9) return;
    this.bloomStart = this.t;
    this.bloomCount++;
    this.bloomKicked = false;
    this.bloomReported = false;
    this.cb.onBloom(true);
    this.audio.bloom();
  }
  flyTo(i: number) {
    const s = this.shots[i];
    if (s) this.rig.flyTo(s, this.t);
  }
  resumeCruise() {
    this.rig.resumeCruise();
  }
  async setSound(on: boolean) {
    if (on) await this.audio.enable();
    else this.audio.disable();
  }

  private resize = () => {
    if (!this.renderer) return;
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    // 竖屏时放宽视角，保证晶树完整入画
    this.camera.fov = w / h < 1 ? 58 : 42;
    this.camera.updateProjectionMatrix();
    const dw = this.renderer.domElement.width, dh = this.renderer.domElement.height;
    this.post?.setSize(dw, dh);
    this.spores?.setScale(dh / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2)));
  };

  // —— 主循环 ——
  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now() / 1000;
    const dt = clamp(now - this.last, 0, 0.1);
    this.last = now;
    this.t += dt;
    const t = this.t;

    updateSun(t);
    shared.uTime.value = t;
    shared.uTreeGlow.value = 0.85 + 0.15 * Math.sin((t * Math.PI * 2) / 7);

    // 盛放时间线
    const tb = t - this.bloomStart;
    let dim = 0, flash = 0, bloom = 0, open = 0, burst = 0, vortex = 0, auroraBoost = 0;
    if (tb >= 0 && tb < 36) {
      dim = tb < 0.45 ? Math.sin((Math.PI * tb) / 0.45) * 0.32 : 0;
      flash = 0.85 * Math.exp(-Math.pow((tb - 0.75) / 0.35, 2));
      shared.uWave.value = tb > 0.45 ? (tb - 0.45) * 48 : -100;
      shared.uWaveAmp.value = tb > 0.45 ? Math.exp(-(tb - 0.45) * 0.16) : 0;
      bloom = smoothstep(0.45, 1.4, tb) * (1 - smoothstep(6, 22, tb));
      open = smoothstep(0.5, 3, tb) * (1 - smoothstep(18, 30, tb));
      burst = tb > 0.5 && tb < 4 ? Math.exp(-(tb - 0.5) * 2.2) : 0;
      vortex = smoothstep(0.8, 2.5, tb) * (1 - smoothstep(10, 16, tb));
      auroraBoost = 0.95 * smoothstep(1, 4, tb) * (1 - smoothstep(14, 30, tb));
      if (!this.bloomKicked && tb > 0.45) {
        this.bloomKicked = true;
        this.rig.impulse(1, 0.55);
      }
      if (!this.bloomReported && tb > 12) {
        this.bloomReported = true;
        this.cb.onBloom(false);
      }
    } else {
      shared.uWaveAmp.value = 0;
    }
    shared.uBloom.value = bloom;
    shared.uBloomOpen.value = open;
    shared.uAurora.value = 0.25 + Math.min(this.bloomCount * 0.06, 0.3) + auroraBoost;

    // 悬停
    if (this.hasPointer && this.pointers.size === 0) {
      const { seedFirst, hitGround, g } = this.pick();
      this.setHover(seedFirst);
      if (hitGround && !seedFirst) {
        shared.uCursor.value.x = g.x;
        shared.uCursor.value.y = g.y;
        shared.uCursor.value.z = g.z;
        this.cursorTarget = 1;
      } else this.cursorTarget = 0;
    } else if (this.pointers.size > 0) {
      this.cursorTarget = 0;
    }
    this.cursorOn += (this.cursorTarget - this.cursorOn) * Math.min(dt * 5, 1);
    shared.uCursor.value.w = this.cursorOn;
    shared.uHover.value += ((this.hoverSeed ? 1 : 0) - shared.uHover.value) * Math.min(dt * 6, 1);

    this.flock.vortex = vortex;
    this.flock.update(dt, t);
    this.spores?.update(dt, t, burst, vortex, bloom);
    this.rig.update(dt, t);
    this.sky.position.copy(this.camera.position);

    const intro = smoothstep(0.0, 1.6, t);
    this.post.exposure = 1.0 * intro * (1 - dim + flash * 0.9);
    this.post.bloom.strength = 0.5 + 0.75 * bloom + 0.25 * shared.uHover.value;
    this.post.render(this.scene, this.camera, shared.uSunDir.value, dt, t);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    this.audio.dispose();
    this.spores?.dispose();
    this.post?.dispose();
    if (this.renderer) {
      const el = this.renderer.domElement;
      el.removeEventListener("pointerdown", this.onDown);
      el.removeEventListener("pointermove", this.onMove);
      el.removeEventListener("pointerup", this.onUp);
      el.removeEventListener("pointercancel", this.onUp);
      el.removeEventListener("pointerleave", this.onLeave);
      el.removeEventListener("wheel", this.onWheel);
      this.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      this.renderer.dispose();
      el.remove();
    }
  }
}
