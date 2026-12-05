import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VoxelWorld, moveBody, blockColor, type Body } from './world';
import { Particles, Tracers } from './fx';
import { Viewmodel } from './viewmodel';
import { Bot } from './actors';
import { SFX } from './audio';
import { GameStore, Bus, DIFF_INFO, saveMeta, xpForLevel, type Difficulty, type Settings } from './store';

const EYE = 1.62;
const MAG = 32;
const RPM = 640;
const RELOAD_T = 1.5;
const MAX_PIXELS = 2.9e6; // hard thermal ceiling on shaded pixels

function rayBox(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number,
  x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): number | null {
  const inv = (v: number) => 1 / (v === 0 ? 1e-9 : v);
  const ix = inv(dx), iy = inv(dy), iz = inv(dz);
  let t1 = (x0 - ox) * ix, t2 = (x1 - ox) * ix;
  let tmin = Math.min(t1, t2), tmax = Math.max(t1, t2);
  t1 = (y0 - oy) * iy; t2 = (y1 - oy) * iy;
  tmin = Math.max(tmin, Math.min(t1, t2)); tmax = Math.min(tmax, Math.max(t1, t2));
  t1 = (z0 - oz) * iz; t2 = (z1 - oz) * iz;
  tmin = Math.max(tmin, Math.min(t1, t2)); tmax = Math.min(tmax, Math.max(t1, t2));
  if (tmax < 0 || tmin > tmax) return null;
  return tmin >= 0 ? tmin : 0;
}

export class Engine {
  private container: HTMLElement;
  private store: GameStore;
  private bus: Bus;
  private renderer!: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private world = new VoxelWorld();
  private particles = new Particles(512);
  private tracers = new Tracers();
  private vm: Viewmodel;
  sfx = new SFX();
  private clouds: THREE.Mesh | null = null;
  private hpBarBg: THREE.InstancedMesh;
  private hpBarFg: THREE.InstancedMesh;
  private dummy = new THREE.Object3D();

  // player
  private body: Body = {
    pos: new THREE.Vector3(), vel: new THREE.Vector3(),
    hx: 0.34, h: 1.8, onGround: false, stepSmooth: 0, wantStep: true,
  };
  private yaw = 0; private pitch = 0;
  private hp = 100; private lastHurt = -99;
  private ammo = MAG; private reloadT = -1; private nextShot = 0;
  private bloom = 0; private recoilKick = 0;
  private adsBlend = 0; private sprintBlend = 0; private fov = 75;
  private trauma = 0; private bobPhase = 0;
  private stepAcc = 0;

  // input
  private keys = new Set<string>();
  private moveX = 0; private moveY = 0; // touch joystick
  private lookDX = 0; private lookDY = 0;
  private mouseFire = false; private touchFireR = false; private touchFireL = false;
  private adsHeld = false; private adsToggle = false;
  private jumpQueued = 0;
  private touchMode = false;
  private lockFailed = false;
  private mouseLookActive = false;
  private unlockIntent = false;

  // run state
  private t = 0; private runT = 0;
  private bots: Bot[] = [];
  private wave = 0; private queue = 0; private spawnT = 0;
  private intermissionT = 0;
  private cdT = 0;
  private deathT = 0;
  private score = 0; private kills = 0; private headshots = 0;
  private shotsFired = 0; private shotsHit = 0;
  private streak = 0; private multi = 0; private multiT = 0; private bestMulti = 0;
  private uavT = 0; private overT = 0;
  private dmgFlash = 0;

  // thermal governor
  private raf = 0; private running = false;
  private lastFrame = 0;
  private effFps = 60;
  private scale = 1;
  private thermal: 0 | 1 | 2 = 0;
  private samples: number[] = [];
  private goodWindows = 0;
  private cooldownUntil = 0;
  private fpsCount = 0; private fpsTime = 0; private fpsShown = 0;
  private hudT = 0; private mapT = 0;
  private beauty = true;
  private wakeLock: { release: () => Promise<void> } | null = null;
  private minimapCv: HTMLCanvasElement | null = null;
  private ro: ResizeObserver | null = null;
  private disposed = false;
  private qualityParticleCap = 512;
  private tracerSkip = false;
  private emptyClickT = 0;

  constructor(container: HTMLElement, store: GameStore, bus: Bus) {
    this.container = container;
    this.store = store;
    this.bus = bus;
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.08, 520);
    this.camera.rotation.order = 'YXZ';
    this.vm = new Viewmodel(1);
    this.touchMode = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    store.set({ touch: this.touchMode });

    const hpBgG = new THREE.PlaneGeometry(1, 1);
    this.hpBarBg = new THREE.InstancedMesh(hpBgG, new THREE.MeshBasicMaterial({ color: 0x0c110a, transparent: true, opacity: 0.72, fog: false, depthWrite: false }), 8);
    this.hpBarFg = new THREE.InstancedMesh(hpBgG.clone(), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.95, depthWrite: false }), 8);
    this.hpBarBg.count = 0; this.hpBarFg.count = 0;
    this.hpBarBg.frustumCulled = false; this.hpBarFg.frustumCulled = false;
    this.hpBarBg.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.hpBarFg.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }

  // ============================== INIT ==============================
  async init() {
    const s = this.store.get().settings;
    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: false, alpha: false, stencil: false,
        powerPreference: 'high-performance', precision: 'mediump',
      });
    } catch {
      this.store.set({ screen: 'error', errorMsg: 'WebGL is not available on this device or browser. BLOCKSTRIKE needs hardware-accelerated graphics to run.' });
      return;
    }
    this.renderer.domElement.className = 'game-canvas';
    this.container.appendChild(this.renderer.domElement);
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.scene.fog = new THREE.Fog(0xe9ba78, 45, 132);

    this.store.set({ bootP: 0.05, bootLabel: 'GENERATING TERRAIN' });
    await new Promise(r => setTimeout(r, 30));
    this.world.generate();
    this.store.set({ bootP: 0.25, bootLabel: 'BAKING SUN + AMBIENT OCCLUSION' });
    const mesh = await this.world.buildMesh(p => {
      this.store.set({ bootP: 0.25 + p * 0.6, bootLabel: 'BAKING SUN + AMBIENT OCCLUSION' });
    });
    this.scene.add(mesh);
    this.store.set({ bootP: 0.9, bootLabel: 'ASSEMBLING SKY' });
    await new Promise(r => setTimeout(r, 10));
    this.buildSky();
    this.scene.add(this.particles.mesh, this.tracers.mesh, this.hpBarBg, this.hpBarFg);

    this.applySettings(s, true);
    this.bindEvents();
    this.resize();
    this.body.pos.copy(this.world.playerSpawn);
    this.renderBeauty();
    this.store.set({ bootP: 1, bootLabel: 'READY' });
    await new Promise(r => setTimeout(r, 120));
    if (!this.disposed) this.store.set({ screen: 'menu' });
  }

  private buildSky() {
    const skyG = new THREE.SphereGeometry(400, 24, 14);
    const pos = skyG.getAttribute('position');
    const cols = new Float32Array(pos.count * 3);
    const horizon = new THREE.Color(0xf2b264), zenith = new THREE.Color(0x3e7fb8), warm = new THREE.Color(0xff9a4d);
    const c = new THREE.Color();
    const sunXZ = new THREE.Vector2(0.55, 0.35).normalize();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 400;
      const t = Math.pow(Math.min(1, Math.max(0, y + 0.08) / 0.72), 0.75);
      c.copy(horizon).lerp(zenith, t);
      const dx = pos.getX(i), dz = pos.getZ(i);
      const l = Math.hypot(dx, dz) || 1;
      const facing = Math.max(0, (dx / l) * sunXZ.x + (dz / l) * sunXZ.y);
      c.lerp(warm, facing * facing * 0.35 * (1 - t));
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    skyG.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const sky = new THREE.Mesh(skyG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    sky.position.set(32, 0, 32);
    sky.renderOrder = -3;
    sky.frustumCulled = false;
    this.scene.add(sky);

    const sunDir = new THREE.Vector3(0.55, 1.0, 0.35).normalize();
    const sunPos = sunDir.clone().multiplyScalar(350).add(new THREE.Vector3(32, 0, 32));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(16, 20), new THREE.MeshBasicMaterial({ color: 0xffedc2, fog: false, depthWrite: false }));
    disc.position.copy(sunPos); disc.lookAt(32, 0, 32); disc.renderOrder = -2;
    const halo = new THREE.Mesh(new THREE.CircleGeometry(52, 20), new THREE.MeshBasicMaterial({ color: 0xffbe6e, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, fog: false, depthWrite: false }));
    halo.position.copy(sunDir.clone().multiplyScalar(352).add(new THREE.Vector3(32, 0, 32)));
    halo.lookAt(32, 0, 32); halo.renderOrder = -2;
    this.scene.add(disc, halo);

    // drifting blocky clouds (merged, quality-gated)
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 22; i++) {
      const w = 6 + Math.random() * 12, d = 4 + Math.random() * 8;
      const x = Math.random() * 128, z = -45 + Math.random() * 150, y = 40 + Math.random() * 5;
      const g = new THREE.BoxGeometry(w, 0.7, d);
      g.translate(x, y, z);
      parts.push(g);
      const g2 = g.clone(); g2.translate(128, 0, 0); parts.push(g2);
    }
    const cloudG = mergeGeometries(parts)!;
    parts.forEach(g => g.dispose());
    this.clouds = new THREE.Mesh(cloudG, new THREE.MeshBasicMaterial({ color: 0xfff5e2, transparent: true, opacity: 0.82, fog: false, depthWrite: false }));
    this.clouds.renderOrder = -1;
    this.clouds.frustumCulled = false;
    this.scene.add(this.clouds);
  }

  // ============================== EVENTS ==============================
  private onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    this.keys.add(e.code);
    const scr = this.store.get().screen;
    if (e.code === 'Space' && scr === 'playing') this.jumpQueued = 0.18;
    if (e.code === 'KeyR' && scr === 'playing') this.startReload();
    if ((e.code === 'KeyP' || e.code === 'Escape') && (scr === 'playing' || scr === 'paused' || scr === 'countdown')) {
      if (scr === 'playing' || scr === 'countdown') this.pause(); else if (e.code === 'KeyP') this.resume();
    }
    if (e.code === 'KeyM') this.updateSettings({ muted: !this.store.get().settings.muted });
  };
  private onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };
  private onMouseDown = (e: MouseEvent) => {
    if (this.touchMode) return;
    const scr = this.store.get().screen;
    if (scr !== 'playing' && scr !== 'countdown') return;
    if (e.button === 0) { this.mouseFire = true; this.tryLock(); }
    if (e.button === 2) { this.adsHeld = true; this.mouseLookActive = true; }
  };
  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.mouseFire = false;
    if (e.button === 2) { this.adsHeld = false; this.mouseLookActive = false; }
  };
  private onMouseMove = (e: MouseEvent) => {
    if (this.touchMode) return;
    const locked = document.pointerLockElement === this.renderer?.domElement;
    if (locked || (this.lockFailed && (this.mouseFire || this.mouseLookActive))) {
      if (this.lockSkip > 0) { this.lockSkip--; return; }
      const cl = (v: number) => Math.max(-160, Math.min(160, v));
      this.lookDX += cl(e.movementX); this.lookDY += cl(e.movementY);
    }
  };
  private lockSkip = 0;
  private onLockChange = () => {
    const locked = document.pointerLockElement === this.renderer?.domElement;
    if (locked) this.lockSkip = 2; // ignore cursor-warp spikes right after capture
    if (!locked && this.store.get().screen === 'playing' && !this.touchMode && !this.unlockIntent && !this.lockFailed) {
      this.pause();
    }
    this.unlockIntent = false;
  };
  private onCtxMenu = (e: Event) => e.preventDefault();
  private onVisibility = () => {
    if (document.hidden) {
      const scr = this.store.get().screen;
      if (scr === 'playing' || scr === 'countdown') this.pause();
    } else if (this.store.get().screen === 'playing') this.acquireWake();
  };
  private onTouchDetect = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && !this.touchMode) {
      this.touchMode = true;
      this.store.set({ touch: true });
    }
  };
  private onCtxLost = (e: Event) => {
    e.preventDefault();
    this.pause();
    this.bus.emit('toast', { text: 'GPU context lost — recovering…', tone: 'warn' });
  };
  private onCtxRestored = () => {
    this.resize();
    this.renderFrame();
    this.bus.emit('toast', { text: 'GPU context restored', tone: 'good' });
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('pointerdown', this.onTouchDetect);
    document.addEventListener('pointerlockchange', this.onLockChange);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.container.addEventListener('contextmenu', this.onCtxMenu);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onCtxLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onCtxRestored);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.container);
  }

  private tryLock() {
    if (this.touchMode || this.lockFailed) return;
    const el = this.renderer.domElement;
    if (document.pointerLockElement === el) return;
    try {
      const p = el.requestPointerLock() as unknown as Promise<void> | undefined;
      if (p && typeof p.catch === 'function') p.catch(() => { this.lockFailed = true; });
    } catch { this.lockFailed = true; }
  }
  private unlock() {
    if (document.pointerLockElement) {
      this.unlockIntent = true;
      document.exitPointerLock();
    }
  }

  setDifficulty(d: Difficulty) { this.store.set({ difficulty: d }); }

  // touch API (called by React controls)
  touchMove(x: number, y: number) { this.moveX = x; this.moveY = y; }
  touchLook(dx: number, dy: number) { this.lookDX += dx; this.lookDY += dy; }
  touchFire(side: 'l' | 'r', on: boolean) { if (side === 'l') this.touchFireL = on; else this.touchFireR = on; }
  touchAds() { this.adsToggle = !this.adsToggle; this.sfx.click(); }
  touchJump() { this.jumpQueued = 0.18; }
  touchReload() { this.startReload(); }

  // ============================== SETTINGS ==============================
  updateSettings(patch: Partial<Settings>) {
    this.store.setSettings(patch);
    this.applySettings(this.store.get().settings);
  }
  private applySettings(s: Settings, initial = false) {
    this.effFps = s.fpsTarget;
    this.thermal = 0;
    this.samples.length = 0;
    this.goodWindows = 0;
    this.scale = s.autoRes ? (initial ? 1 : this.scale) : s.resScale;
    if (s.autoRes && initial) this.scale = 1;
    this.qualityParticleCap = s.quality === 'high' ? 512 : s.quality === 'medium' ? 320 : 180;
    this.tracerSkip = s.quality === 'low';
    if (this.clouds) this.clouds.visible = s.quality !== 'low';
    this.sfx.setVolume(s.volume);
    this.sfx.setMuted(s.muted);
    this.resize();
    this.store.setHud({ fpsTarget: this.effFps, res: this.scale, thermal: this.thermal });
    if (!this.running && !this.disposed && this.store.get().screen !== 'boot') this.renderFrame();
  }

  // ============================== RUN LIFECYCLE ==============================
  startGame(diff: Difficulty) {
    this.sfx.ensure();
    this.sfx.resume();
    this.sfx.startWind();
    this.store.set({ difficulty: diff });
    this.resetRun();
    this.beauty = false;
    this.cdT = 3.0;
    this.store.set({ screen: 'countdown', countdown: 3, intermission: 0 });
    this.sfx.beep(false);
    this.acquireWake();
    this.startLoop();
    if (!this.touchMode) this.tryLock();
  }

  private resetRun() {
    for (const b of this.bots) b.dispose(this.scene);
    this.bots = [];
    this.particles.clear(); this.tracers.clear();
    this.body.pos.copy(this.world.playerSpawn);
    this.body.vel.set(0, 0, 0);
    this.body.stepSmooth = 0;
    this.yaw = 0; this.pitch = 0;
    this.hp = 100; this.lastHurt = -99;
    this.ammo = MAG; this.reloadT = -1; this.nextShot = 0;
    this.bloom = 0; this.recoilKick = 0; this.trauma = 0; this.dmgFlash = 0;
    this.adsToggle = false; this.adsHeld = false; this.adsBlend = 0; this.sprintBlend = 0;
    this.touchFireL = this.touchFireR = this.mouseFire = false;
    this.moveX = this.moveY = 0; this.lookDX = this.lookDY = 0;
    this.t = 0; this.runT = 0;
    this.wave = 0; this.queue = 0; this.intermissionT = 0; this.deathT = 0;
    this.score = 0; this.kills = 0; this.headshots = 0;
    this.shotsFired = 0; this.shotsHit = 0;
    this.streak = 0; this.multi = 0; this.multiT = 0; this.bestMulti = 0;
    this.uavT = 0; this.overT = 0;
    this.store.resetHud();
  }

  pause() {
    const scr = this.store.get().screen;
    if (scr !== 'playing' && scr !== 'countdown') return;
    this.store.set({ screen: 'paused' });
    this.unlock();
    this.stopLoop();
    this.sfx.suspend();
    this.releaseWake();
    this.renderFrame();
  }
  resume() {
    if (this.store.get().screen !== 'paused') return;
    this.store.set({ screen: this.cdT > 0 ? 'countdown' : 'playing' });
    this.sfx.resume();
    this.acquireWake();
    this.lastFrame = performance.now();
    this.startLoop();
    if (!this.touchMode) this.tryLock();
  }
  restart() {
    this.sfx.resume();
    this.startGame(this.store.get().difficulty);
  }
  quitToMenu() {
    this.stopLoop();
    this.unlock();
    this.sfx.resume();
    this.sfx.stopWind();
    this.releaseWake();
    for (const b of this.bots) b.dispose(this.scene);
    this.bots = [];
    this.particles.clear(); this.tracers.clear();
    this.beauty = true;
    this.store.set({ screen: 'menu', intermission: 0 });
    this.renderBeauty();
  }

  private startWave(n: number) {
    this.wave = n;
    const diff = DIFF_INFO[this.store.get().difficulty];
    this.queue = Math.round((5 + n * 2) * diff.count);
    this.spawnT = 0.6;
    this.bus.emit('banner', {
      title: `WAVE ${n}`,
      sub: n % 5 === 0 ? 'Heavy reinforcements inbound' : `${this.queue} hostiles approaching`,
      tone: n % 5 === 0 ? 'warn' : 'info',
    });
    this.sfx.wave();
    this.syncHud(true);
  }

  private spawnBot() {
    const diff = DIFF_INFO[this.store.get().difficulty];
    const candidates = this.world.spawns.filter(s => s.distanceTo(this.body.pos) > 15);
    const pool = candidates.length ? candidates : this.world.spawns;
    const sp = pool[Math.floor(Math.random() * pool.length)];
    const hp = Math.min(190, 100 * (1 + 0.05 * (this.wave - 1)) * diff.hp);
    const speed = Math.min(3.4, 2.25 + Math.random() * 0.7 + this.wave * 0.03);
    const bot = new Bot(sp, hp, speed);
    this.bots.push(bot);
    this.scene.add(bot.group);
    this.particles.burst(sp.x, sp.y + 1, sp.z, 0xd8452f, 8, { speed: 2.5, size: 0.08, ttl: 0.5 });
    this.sfx.spawn();
  }

  private die() {
    this.hp = 0;
    this.deathT = 0;
    this.store.set({ screen: 'dying' });
    this.unlock();
    this.sfx.death();
    this.releaseWake();
    this.bus.emit('feed', { text: 'YOU WERE ELIMINATED', head: false, you: false });
    this.syncHud(true);
  }

  private finalizeDeath() {
    this.stopLoop();
    this.sfx.stopWind();
    const meta = { ...this.store.get().meta };
    const xpGain = Math.floor(this.score / 10);
    const newBest = this.score > meta.best;
    meta.best = Math.max(meta.best, this.score);
    meta.kills += this.kills;
    meta.games += 1;
    meta.xp += xpGain;
    while (meta.xp >= xpForLevel(meta.level)) { meta.xp -= xpForLevel(meta.level); meta.level += 1; }
    saveMeta(meta);
    this.store.set({
      screen: 'dead', meta,
      debrief: {
        score: this.score, kills: this.kills, headshots: this.headshots,
        waves: this.wave, accuracy: this.shotsFired ? Math.round((this.shotsHit / this.shotsFired) * 100) : 0,
        bestMulti: this.bestMulti, time: this.runT, xpGain, newBest,
      },
    });
    this.renderFrame();
  }

  // ============================== LOOP + THERMAL GOVERNOR ==============================
  private startLoop() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.lastFrame = performance.now();
    this.fpsCount = 0; this.fpsTime = 0;
    const frame = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(frame);
      const interval = 1000 / this.effFps;
      const elapsed = now - this.lastFrame;
      if (elapsed < interval - 0.9) return; // frame cap: skip GPU work entirely
      this.lastFrame = now - (elapsed % interval);
      const dt = Math.min(0.066, elapsed / 1000);
      this.update(dt);
      this.renderFrame();
      this.samplePerf(elapsed, now);
    };
    this.raf = requestAnimationFrame(frame);
  }
  private stopLoop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private samplePerf(elapsed: number, now: number) {
    this.fpsCount++; this.fpsTime += elapsed;
    if (this.fpsTime >= 500) {
      this.fpsShown = Math.round(this.fpsCount * 1000 / this.fpsTime);
      this.fpsCount = 0; this.fpsTime = 0;
    }
    const s = this.store.get().settings;
    if (!s.thermal) return;
    this.samples.push(elapsed);
    if (this.samples.length < 48) return;
    const interval = 1000 / this.effFps;
    let bad = 0, good = 0;
    for (const e of this.samples) { if (e > interval * 1.45) bad++; if (e < interval * 1.18) good++; }
    this.samples.length = 0;
    if (bad > 12 && now > this.cooldownUntil) {
      if (s.autoRes && this.scale > 0.56) {
        this.scale = Math.max(0.55, this.scale * 0.85);
        this.thermal = 1;
        this.cooldownUntil = now + 2200;
        this.resize();
        this.goodWindows = 0;
      } else if (this.effFps > 30) {
        this.effFps = this.effFps > 45 ? 45 : 30;
        this.thermal = 2;
        this.cooldownUntil = now + 6000;
        this.goodWindows = 0;
        this.bus.emit('toast', { text: `THERMAL GUARD · capped to ${this.effFps} FPS to cool down`, tone: 'warn' });
      }
      this.syncHud(true);
    } else if (good > 40) {
      this.goodWindows++;
      if (s.autoRes && this.scale < 1 && this.goodWindows >= 4) {
        this.scale = Math.min(1, this.scale + 0.08);
        this.goodWindows = 0;
        this.resize();
        if (this.scale >= 0.99 && this.effFps >= s.fpsTarget) this.thermal = 0;
        this.syncHud(true);
      } else if (this.effFps < s.fpsTarget && this.goodWindows >= 16 && (!s.autoRes || this.scale >= 0.99)) {
        this.effFps = this.effFps < 45 ? 45 : s.fpsTarget;
        this.thermal = this.effFps < s.fpsTarget ? 1 : 0;
        this.goodWindows = 0;
        this.bus.emit('toast', { text: `Thermals recovered · ${this.effFps} FPS restored`, tone: 'good' });
        this.syncHud(true);
      }
    } else {
      this.goodWindows = 0;
    }
  }

  private resize() {
    if (!this.renderer || this.disposed) return;
    const w = this.container.clientWidth || 1, h = this.container.clientHeight || 1;
    let pr = Math.min(window.devicePixelRatio || 1, 2) * this.scale;
    pr = Math.min(pr, Math.sqrt(MAX_PIXELS / (w * h)));
    pr = Math.max(0.4, pr);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.vm.camera.aspect = w / h;
    this.vm.camera.updateProjectionMatrix();
    this.vm.setAspect(w / h);
    if (!this.running && this.store.get().screen !== 'boot') this.renderFrame();
  }

  private async acquireWake() {
    try {
      const wl = (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock;
      if (wl && !this.wakeLock) this.wakeLock = await wl.request('screen');
    } catch { /* not supported / denied */ }
  }
  private releaseWake() {
    this.wakeLock?.release().catch(() => {});
    this.wakeLock = null;
  }

  // ============================== UPDATE ==============================
  private update(dt: number) {
    this.t += dt;
    const scr = this.store.get().screen;
    const timescale = scr === 'dying' ? 0.35 : 1;
    const sdt = dt * timescale;

    if (scr === 'countdown') {
      const prev = Math.ceil(this.cdT);
      this.cdT -= dt;
      const cur = Math.ceil(this.cdT);
      if (cur !== prev && cur > 0) { this.store.set({ countdown: cur }); this.sfx.beep(false); }
      if (this.cdT <= 0) {
        this.store.set({ screen: 'playing' });
        this.sfx.beep(true);
        this.startWave(1);
      }
    }

    const alive = scr === 'playing' || scr === 'countdown';
    if (scr === 'playing') this.runT += dt;

    // ---- look ----
    const s = this.store.get().settings;
    const sensBase = (this.touchMode ? 0.0032 : 0.0021) * s.sens;
    const adsSens = 1 - this.adsBlend * 0.42;
    this.yaw -= this.lookDX * sensBase * adsSens;
    this.pitch -= this.lookDY * sensBase * adsSens * (s.invertY ? -1 : 1);
    this.pitch = Math.max(-1.52, Math.min(1.52, this.pitch));
    const frameLookX = this.lookDX, frameLookY = this.lookDY;
    this.lookDX = 0; this.lookDY = 0;

    // ---- movement ----
    let ix = this.moveX, iy = this.moveY;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    const il = Math.hypot(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }
    const firing = this.mouseFire || this.touchFireR || this.touchFireL;
    const ads = (this.adsHeld || this.adsToggle) && alive;
    this.adsBlend += ((ads ? 1 : 0) - this.adsBlend) * Math.min(1, dt * 11);
    const wantSprint = alive && !ads && !firing && il > 0.92 && iy > 0.45 &&
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchMode);
    this.sprintBlend += ((wantSprint ? 1 : 0) - this.sprintBlend) * Math.min(1, dt * 8);
    const speed = ads ? 2.9 : 4.5 + this.sprintBlend * 1.8;
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    const wx = (fx * iy + rx * ix) * speed, wz = (fz * iy + rz * ix) * speed;
    const accel = this.body.onGround ? 13 : 3.6;
    if (alive) {
      this.body.vel.x += (wx - this.body.vel.x) * Math.min(1, dt * accel);
      this.body.vel.z += (wz - this.body.vel.z) * Math.min(1, dt * accel);
      this.jumpQueued = Math.max(0, this.jumpQueued - dt);
      if (this.jumpQueued > 0 && this.body.onGround) {
        this.body.vel.y = 7.9;
        this.body.onGround = false;
        this.jumpQueued = 0;
        this.sfx.jump();
      }
    } else {
      this.body.vel.x *= 1 - Math.min(1, dt * 6);
      this.body.vel.z *= 1 - Math.min(1, dt * 6);
    }
    const phys = moveBody(this.world, this.body, dt);
    if (phys.landed > 10) { this.sfx.land(); this.trauma = Math.min(1, this.trauma + 0.12); }
    const hSpeed = Math.hypot(this.body.vel.x, this.body.vel.z);
    const speed01 = Math.min(1, hSpeed / 6.3);
    if (this.body.onGround && hSpeed > 1.4 && alive) {
      this.stepAcc += hSpeed * dt;
      if (this.stepAcc > 2.4) { this.stepAcc = 0; this.sfx.step(); }
      this.bobPhase += dt * (5 + speed01 * 5);
    }

    // ---- weapon ----
    if (this.reloadT >= 0) {
      this.reloadT += dt;
      if (this.reloadT >= RELOAD_T) { this.reloadT = -1; this.ammo = MAG; this.syncHud(true); }
    }
    this.bloom = Math.max(0, this.bloom - dt * 0.02);
    this.recoilKick *= Math.exp(-dt * 9);
    if (scr === 'playing' && firing) this.tryFire(hSpeed);
    if (this.overT > 0) this.overT = Math.max(0, this.overT - dt);
    if (this.uavT > 0) this.uavT = Math.max(0, this.uavT - dt);

    // ---- regen ----
    if (alive && this.hp < 100 && this.t - this.lastHurt > 4.5) {
      this.hp = Math.min(100, this.hp + 14 * dt);
    }

    // ---- bots ----
    if (scr === 'playing' || scr === 'dying') {
      const diff = DIFF_INFO[this.store.get().difficulty];
      const eye = this.eyePos(new THREE.Vector3());
      const ctx = {
        world: this.world, playerFeet: this.body.pos, playerEye: eye,
        playerSpeed: hSpeed, playerAlive: scr === 'playing', time: this.t,
        diffAcc: diff.acc, bots: this.bots,
        onShoot: this.onBotShoot,
      };
      for (const b of this.bots) b.update(sdt, ctx);
      // spawn queue
      if (scr === 'playing' && this.queue > 0 && this.intermissionT <= 0) {
        this.spawnT -= dt;
        const cap = Math.min(2 + this.wave, 7);
        if (this.spawnT <= 0 && this.bots.length < cap) {
          this.spawnT = 1.05;
          this.queue--;
          this.spawnBot();
          this.syncHud(true);
        }
      }
      // wave cleared
      if (scr === 'playing' && this.queue === 0 && this.bots.length === 0 && this.intermissionT <= 0 && this.wave > 0) {
        const bonus = 250 + this.wave * 50;
        this.score += bonus;
        this.intermissionT = 4.5;
        this.hp = Math.min(100, this.hp + 40);
        this.ammo = MAG; this.reloadT = -1;
        this.bus.emit('banner', { title: 'WAVE CLEARED', sub: `+${bonus} · resupplying`, tone: 'good' });
        this.sfx.clear();
        this.syncHud(true);
      }
      if (this.intermissionT > 0 && scr === 'playing') {
        this.intermissionT -= dt;
        const secs = Math.max(0, Math.ceil(this.intermissionT));
        if (this.store.get().intermission !== secs) this.store.set({ intermission: secs });
        if (this.intermissionT <= 0) {
          this.store.set({ intermission: 0 });
          this.startWave(this.wave + 1);
        }
      }
    }

    // ---- death sequence ----
    if (scr === 'dying') {
      this.deathT += dt;
      if (this.deathT > 1.7) { this.finalizeDeath(); return; }
    }

    // ---- fx ----
    this.particles.update(sdt, this.world);
    this.tracers.update(sdt);
    this.trauma = Math.max(0, this.trauma - dt * 2.1);
    this.dmgFlash = Math.max(0, this.dmgFlash - dt * 1.6);
    if (this.multiT > 0) { this.multiT -= dt; if (this.multiT <= 0) this.multi = 0; }
    if (this.clouds && this.clouds.visible) this.clouds.position.x = -64 - ((this.t * 0.55) % 128);

    // ---- camera ----
    const bobY = this.body.onGround ? Math.abs(Math.cos(this.bobPhase)) * 0.045 * speed01 * (1 - this.adsBlend * 0.8) : 0;
    const shake = this.trauma * this.trauma;
    const shX = Math.sin(this.t * 61) * 0.05 * shake, shY = Math.cos(this.t * 53) * 0.04 * shake;
    let eyeH = EYE + this.body.stepSmooth + bobY;
    let roll = Math.sin(this.t * 47) * 0.05 * shake + (ix * -0.012);
    let deathPitch = 0;
    if (scr === 'dying' || scr === 'dead') {
      const d = Math.min(1, this.deathT / 1.2);
      eyeH = EYE + this.body.stepSmooth - d * 0.95;
      roll += d * 0.55;
      deathPitch = -d * 0.35;
    }
    this.camera.position.set(this.body.pos.x + shX * 0.4, this.body.pos.y + eyeH + shY * 0.4, this.body.pos.z);
    this.camera.rotation.set(this.pitch + this.recoilKick + deathPitch + shY, this.yaw + shX, roll);
    const targetFov = 75 - this.adsBlend * 25 + this.sprintBlend * 6;
    this.fov += (targetFov - this.fov) * Math.min(1, dt * 10);
    if (Math.abs(this.camera.fov - this.fov) > 0.02) {
      this.camera.fov = this.fov;
      this.camera.updateProjectionMatrix();
    }
    const vmFov = 65 - this.adsBlend * 12;
    if (Math.abs(this.vm.camera.fov - vmFov) > 0.05) {
      this.vm.camera.fov = vmFov;
      this.vm.camera.updateProjectionMatrix();
    }

    // ---- viewmodel ----
    this.vm.update(dt, {
      speed01, sprint: this.sprintBlend, ads: this.adsBlend, grounded: this.body.onGround,
      lookDX: frameLookX, lookDY: frameLookY,
      reloadT: this.reloadT >= 0 ? this.reloadT / RELOAD_T : -1,
    });

    // ---- hp bars ----
    this.updateHpBars();

    // ---- HUD ----
    this.hudT -= dt;
    if (this.hudT <= 0) { this.hudT = 0.12; this.syncHud(false); }
    this.mapT -= dt;
    if (this.mapT <= 0) { this.mapT = 0.14; this.drawMinimap(); }
    this.updateCssVars(speed01);
  }

  private eyePos(out: THREE.Vector3) {
    return out.set(this.body.pos.x, this.body.pos.y + EYE + this.body.stepSmooth, this.body.pos.z);
  }

  private updateCssVars(speed01: number) {
    const st = document.documentElement.style;
    const spreadRad = this.currentSpread(speed01);
    const h = this.container.clientHeight || 1;
    const proj = h / (2 * Math.tan((this.fov * Math.PI / 180) / 2));
    st.setProperty('--spread', `${Math.round(6 + spreadRad * proj)}px`);
    st.setProperty('--dmg', this.dmgFlash.toFixed(3));
    st.setProperty('--lowhp', this.hp < 35 && this.hp > 0 ? ((35 - this.hp) / 35).toFixed(3) : '0');
    st.setProperty('--over', this.overT > 0 ? '1' : '0');
    st.setProperty('--ads', this.adsBlend > 0.6 ? '1' : '0');
  }

  private currentSpread(hSpeed: number) {
    const move = hSpeed * 0.0022 + (this.body.onGround ? 0 : 0.014);
    return (0.004 + move + this.bloom) * (1 - this.adsBlend * 0.86);
  }

  // ============================== COMBAT ==============================
  private tryFire(hSpeed: number) {
    if (this.reloadT >= 0) return;
    if (this.ammo <= 0) {
      if (this.t > this.emptyClickT) { this.emptyClickT = this.t + 0.3; this.sfx.empty(); }
      this.startReload();
      return;
    }
    if (this.t < this.nextShot) return;
    const over = this.overT > 0;
    this.nextShot = this.t + 60 / (RPM * (over ? 1.25 : 1));
    this.ammo--;
    this.shotsFired++;
    this.bloom = Math.min(0.02, this.bloom + 0.0038);
    this.recoilKick += 0.006 + Math.random() * 0.003;
    this.pitch = Math.min(1.52, this.pitch + 0.0011);
    this.trauma = Math.min(1, this.trauma + 0.045);
    this.vm.fire();
    this.sfx.shot();

    const origin = this.eyePos(new THREE.Vector3());
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    const spread = this.currentSpread(hSpeed);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
    dir.addScaledVector(right, (Math.random() + Math.random() - 1) * spread)
      .addScaledVector(up, (Math.random() + Math.random() - 1) * spread)
      .normalize();

    const worldHit = this.world.raycast(origin, dir, 130);
    const worldT = worldHit ? worldHit.t : 130;
    let bestT = worldT, bestBot: Bot | null = null, bestHead = false;
    for (const b of this.bots) {
      if (!b.alive || b.spawnT > 0) continue;
      const p = b.pos;
      const tBody = rayBox(origin.x, origin.y, origin.z, dir.x, dir.y, dir.z,
        p.x - 0.36, p.y, p.z - 0.36, p.x + 0.36, p.y + 1.26, p.z + 0.36);
      const tHead = rayBox(origin.x, origin.y, origin.z, dir.x, dir.y, dir.z,
        p.x - 0.24, p.y + 1.26, p.z - 0.24, p.x + 0.24, p.y + 1.7, p.z + 0.24);
      const t = tHead !== null && (tBody === null || tHead <= tBody + 0.01) ? tHead : tBody;
      if (t !== null && t < bestT) { bestT = t; bestBot = b; bestHead = tHead !== null && t === tHead; }
    }

    const end = origin.clone().addScaledVector(dir, bestT);
    // tracer from muzzle
    if (!this.tracerSkip || (this.shotsFired & 1) === 0) {
      const muzzle = origin.clone().addScaledVector(dir, 0.5)
        .addScaledVector(right, 0.15 * (1 - this.adsBlend))
        .addScaledVector(up, -0.13 * (1 - this.adsBlend));
      this.tracers.spawn(muzzle, end, 0xffc46b, 0.06, 0.022);
    }

    if (bestBot) {
      this.shotsHit++;
      const falloff = bestT > 28 ? Math.max(0.7, 1 - (bestT - 28) * 0.008) : 1;
      let dmg = 30 * falloff * (bestHead ? 1.7 : 1) * (over ? 1.2 : 1);
      dmg = Math.round(dmg);
      const killed = bestBot.damage(dmg);
      this.particles.burst(end.x, end.y, end.z, bestHead ? 0xffc46b : 0xd8452f, killed ? 0 : 6, { speed: 3, size: 0.07, ttl: 0.45 });
      this.bus.emit('hit', { kill: killed, head: bestHead });
      this.sfx.hit(killed, bestHead);
      if (killed) this.onKill(bestBot, bestHead, end);
    } else if (worldHit) {
      const c = blockColor(worldHit.block);
      this.particles.burst(end.x + worldHit.nx * 0.06, end.y + worldHit.ny * 0.06, end.z + worldHit.nz * 0.06,
        c, 5, { speed: 2.4, size: 0.055, ttl: 0.5, up: 1.6 });
    }
    if (this.ammo === 0) this.startReload();
    this.syncHud(true);
  }

  private startReload() {
    if (this.reloadT >= 0 || this.ammo === MAG || this.store.get().screen !== 'playing') return;
    this.reloadT = 0;
    this.sfx.reload();
    this.syncHud(true);
  }

  private onKill(bot: Bot, head: boolean, point: THREE.Vector3) {
    this.kills++;
    this.streak++;
    if (head) this.headshots++;
    let gain = 100 + (head ? 50 : 0);
    // multikill window
    this.multi++;
    this.multiT = 4;
    this.bestMulti = Math.max(this.bestMulti, this.multi);
    if (this.multi === 2) { gain += 50; this.bus.emit('banner', { title: 'DOUBLE KILL', tone: 'good' }); this.sfx.streak(); }
    else if (this.multi === 3) { gain += 150; this.bus.emit('banner', { title: 'TRIPLE KILL', tone: 'good' }); this.sfx.streak(); }
    else if (this.multi >= 4) { gain += 300; this.bus.emit('banner', { title: 'RAMPAGE', tone: 'warn' }); this.sfx.streak(); }
    this.score += gain;
    // streak rewards
    if (this.streak > 0 && this.streak % 5 === 0) {
      if ((this.streak / 5) % 2 === 1) {
        this.uavT = 12;
        this.bus.emit('banner', { title: 'UAV ONLINE', sub: 'Hostiles revealed · 12s', tone: 'info' });
      } else {
        this.overT = 8;
        this.bus.emit('banner', { title: 'OVERDRIVE', sub: '+25% fire rate · +20% damage · 8s', tone: 'warn' });
      }
      this.sfx.streak();
    }
    this.popup(`+${gain}${head ? ' HEADSHOT' : ''}`, point, head ? 'head' : 'score');
    this.bus.emit('feed', { text: `YOU ▸ VK-7 ▸ ${bot.name}`, head, you: true });
    // voxel shatter
    if (this.particles.n < this.qualityParticleCap - 40) {
      this.particles.burst(bot.pos.x, bot.pos.y + 1, bot.pos.z, 0x47503f, 12, { speed: 4, size: 0.12, ttl: 0.8 });
      this.particles.burst(bot.pos.x, bot.pos.y + 1.3, bot.pos.z, 0xd8452f, 8, { speed: 3.4, size: 0.1, ttl: 0.7 });
      this.particles.burst(bot.pos.x, bot.pos.y + 1.5, bot.pos.z, 0xff6a48, 4, { speed: 2.6, size: 0.07, ttl: 0.5 });
    }
    bot.dispose(this.scene);
    this.bots.splice(this.bots.indexOf(bot), 1);
    this.syncHud(true);
  }

  private onBotShoot = (bot: Bot, hit: boolean) => {
    const muzzle = bot.muzzle(new THREE.Vector3());
    const target = this.eyePos(new THREE.Vector3());
    const dist = muzzle.distanceTo(target);
    if (!hit) {
      target.x += (Math.random() - 0.5) * 2.4;
      target.y += (Math.random() - 0.5) * 1.8;
      target.z += (Math.random() - 0.5) * 2.4;
    }
    this.tracers.spawn(muzzle, target, 0xff7a50, 0.09, 0.02);
    this.sfx.botShot(dist);
    if (hit && this.store.get().screen === 'playing') {
      const diff = DIFF_INFO[this.store.get().difficulty];
      const dmg = (8 + Math.random() * 5) * diff.dmg * (1 + this.wave * 0.015);
      this.damagePlayer(dmg, bot.pos);
    }
  };

  private damagePlayer(amount: number, from: THREE.Vector3) {
    if (this.store.get().screen !== 'playing') return;
    this.hp -= amount;
    this.lastHurt = this.t;
    this.dmgFlash = Math.min(1, this.dmgFlash + 0.55);
    this.trauma = Math.min(1, this.trauma + 0.3);
    this.sfx.hurt();
    const dx = from.x - this.body.pos.x, dz = from.z - this.body.pos.z;
    const worldAngle = Math.atan2(dx, dz);
    const rel = worldAngle - (this.yaw + Math.PI);
    this.bus.emit('damage', { angle: rel });
    if (this.hp <= 0) this.die();
    this.syncHud(true);
  }

  private popup(text: string, worldPos: THREE.Vector3, kind: 'score' | 'head' | 'bonus') {
    const v = worldPos.clone().project(this.camera);
    if (v.z > 1) return;
    const w = this.container.clientWidth, h = this.container.clientHeight;
    const x = Math.max(60, Math.min(w - 60, (v.x * 0.5 + 0.5) * w));
    const y = Math.max(60, Math.min(h - 60, (-v.y * 0.5 + 0.5) * h));
    this.bus.emit('popup', { text, x, y, kind });
  }

  // ============================== RENDER ==============================
  private updateHpBars() {
    let n = 0;
    const camQ = this.camera.quaternion;
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camQ);
    for (const b of this.bots) {
      if (b.showHpT <= 0 || !b.alive || n >= 8) continue;
      const frac = Math.max(0, b.hp / b.maxHp);
      const x = b.pos.x, y = b.pos.y + 2.02, z = b.pos.z;
      this.dummy.position.set(x, y, z);
      this.dummy.quaternion.copy(camQ);
      this.dummy.scale.set(0.8, 0.1, 1);
      this.dummy.updateMatrix();
      this.hpBarBg.setMatrixAt(n, this.dummy.matrix);
      const off = (1 - frac) * 0.37;
      this.dummy.position.set(x - right.x * off, y - right.y * off, z - right.z * off);
      this.dummy.scale.set(0.74 * frac, 0.055, 1);
      this.dummy.updateMatrix();
      this.hpBarFg.setMatrixAt(n, this.dummy.matrix);
      const c = new THREE.Color().setHSL(frac * 0.33, 0.85, 0.55);
      this.hpBarFg.setColorAt(n, c);
      n++;
    }
    this.hpBarBg.count = n; this.hpBarFg.count = n;
    if (n > 0) {
      this.hpBarBg.instanceMatrix.needsUpdate = true;
      this.hpBarFg.instanceMatrix.needsUpdate = true;
      if (this.hpBarFg.instanceColor) this.hpBarFg.instanceColor.needsUpdate = true;
    }
  }

  private renderFrame() {
    if (!this.renderer || this.disposed) return;
    if (this.beauty) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    this.renderer.autoClear = true;
    this.renderer.render(this.scene, this.camera);
    const scr = this.store.get().screen;
    if (scr !== 'dead' || this.deathT < 1.7) {
      this.renderer.autoClear = false;
      this.renderer.clearDepth();
      this.renderer.render(this.vm.scene, this.vm.camera);
      this.renderer.autoClear = true;
    }
  }

  private renderBeauty() {
    this.beauty = true;
    this.camera.fov = 60;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(38, 16, 59);
    this.camera.lookAt(29, 5.5, 27);
    if (this.clouds) this.clouds.position.x = -70;
    this.hpBarBg.count = 0; this.hpBarFg.count = 0;
    this.renderFrame();
  }

  // ============================== MINIMAP + HUD ==============================
  attachMinimap(cv: HTMLCanvasElement | null) {
    this.minimapCv = cv;
    if (cv) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = cv.clientWidth || 120;
      cv.width = size * dpr; cv.height = size * dpr;
      this.drawMinimap();
    }
  }

  private drawMinimap() {
    const cv = this.minimapCv;
    if (!cv || !this.world.minimap) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const S = cv.width, c = S / 2;
    const k = S / 46; // px per meter (23m radius)
    ctx.clearRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath();
    ctx.arc(c, c, c - 1, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#0b120b';
    ctx.fillRect(0, 0, S, S);
    const fwdX = -Math.sin(this.yaw), fwdZ = -Math.cos(this.yaw);
    const theta = -Math.PI / 2 - Math.atan2(fwdZ, fwdX);
    ctx.translate(c, c);
    ctx.rotate(theta);
    ctx.scale(k, k);
    ctx.translate(-this.body.pos.x, -this.body.pos.z);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.world.minimap, 0, 0, 256, 256, 0, 0, 64, 64);
    // enemies
    for (const b of this.bots) {
      const d = b.pos.distanceTo(this.body.pos);
      if (d > 23 && this.uavT <= 0) continue;
      ctx.fillStyle = '#ff5040';
      ctx.beginPath();
      ctx.arc(b.pos.x, b.pos.z, this.uavT > 0 ? 0.9 : 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // UAV sweep
    if (this.uavT > 0) {
      const a = this.t * 2.4;
      ctx.save();
      ctx.beginPath(); ctx.arc(c, c, c - 1, 0, Math.PI * 2); ctx.clip();
      const grad = ctx.createConicGradient ? ctx.createConicGradient(a, c, c) : null;
      if (grad) {
        grad.addColorStop(0, 'rgba(79,214,255,0.35)');
        grad.addColorStop(0.12, 'rgba(79,214,255,0)');
        grad.addColorStop(1, 'rgba(79,214,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, S, S);
      }
      ctx.restore();
    }
    // player arrow
    ctx.save();
    ctx.translate(c, c);
    ctx.fillStyle = '#ffe9c2';
    ctx.strokeStyle = '#0b120b';
    ctx.lineWidth = S / 90;
    ctx.beginPath();
    ctx.moveTo(0, -S * 0.055);
    ctx.lineTo(S * 0.04, S * 0.045);
    ctx.lineTo(0, S * 0.02);
    ctx.lineTo(-S * 0.04, S * 0.045);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  private syncHud(force: boolean) {
    const h = this.store.get().hud;
    const next = {
      hp: Math.max(0, Math.round(this.hp)), ammo: this.ammo, magSize: MAG, reloading: this.reloadT >= 0,
      score: this.score, kills: this.kills, wave: this.wave, left: this.queue + this.bots.length,
      streak: this.streak, ads: this.adsBlend > 0.5, sprint: this.sprintBlend > 0.5,
      uavT: this.uavT, overT: this.overT,
      fps: this.fpsShown, res: this.scale, fpsTarget: this.effFps, thermal: this.thermal,
    };
    if (!force) {
      let same = true;
      for (const k of Object.keys(next) as (keyof typeof next)[]) {
        if (Math.abs((next[k] as number) - (h[k] as number)) > (k === 'uavT' || k === 'overT' ? 0.3 : 0.001)) { same = false; break; }
      }
      if (same) return;
    }
    this.store.setHud(next);
  }

  // ============================== DISPOSE ==============================
  dispose() {
    this.disposed = true;
    this.stopLoop();
    this.unlock();
    this.releaseWake();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('pointerdown', this.onTouchDetect);
    document.removeEventListener('pointerlockchange', this.onLockChange);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.container.removeEventListener('contextmenu', this.onCtxMenu);
    this.ro?.disconnect();
    this.sfx.dispose();
    for (const b of this.bots) b.dispose(this.scene);
    this.bots = [];
    this.particles.dispose();
    this.tracers.dispose();
    this.vm.dispose();
    this.world.mesh?.geometry.dispose();
    (this.world.mesh?.material as THREE.Material | undefined)?.dispose?.();
    this.scene.traverse(o => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach(x => x.dispose());
      else mat?.dispose?.();
    });
    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.onCtxLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', this.onCtxRestored);
      this.renderer.dispose();
      this.renderer.domElement.remove();
    }
  }
}