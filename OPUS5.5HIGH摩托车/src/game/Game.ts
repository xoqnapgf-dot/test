import * as THREE from "three";
import { AudioEngine } from "./audio";
import { buildArena, type Arena, type ColKind, type Collider, type Ramp } from "./arena";
import { ARENA_HALF, DEFAULT_TUNING, GRAVITY, PLAYER_HP, SCORE, WANTED, type Tuning } from "./config";
import { FX } from "./fx";
import { angleDelta, clamp, damp, lerp, rand, randSign, safeStorage, wobble } from "./math";
import { buildBike, buildCruiser, INTERCEPTOR, OUTLAW, ringTexture, toonCharred, toonFlash, toonVC, type VehicleModel } from "./models";

export type ControlMode = "joystick" | "drag" | "sides";
export type Phase = "attract" | "playing" | "paused" | "dying" | "over";

export interface HudState {
  score: number;
  best: number;
  wanted: number;
  heat: number;
  hp: number;
  smashed: number;
  chain: number;
  chainT: number;
  drift: number;
  time: number;
}

export interface RunStats {
  score: number;
  best: number;
  newBest: boolean;
  time: number;
  smashed: number;
  bestChain: number;
  nearMisses: number;
  airs: number;
}

export interface GameCallbacks {
  onHud(h: HudState): void;
  onBanner(text: string, tone: "chain" | "wanted" | "info"): void;
  onGameOver(s: RunStats): void;
  onPauseRequest(): void;
}

type VKind = "player" | "cruiser" | "elite";
interface Circ {
  s: number;
  r: number;
  x: number;
  z: number;
}
interface Veh {
  kind: VKind;
  model: VehicleModel;
  active: boolean;
  state: "drive" | "wreck";
  x: number;
  z: number;
  vx: number;
  vz: number;
  y: number;
  vy: number;
  airborne: boolean;
  airTime: number;
  onRamp: Ramp | null;
  rampLx: number;
  heading: number;
  yawRate: number;
  spin: number;
  steer: number;
  lean: number;
  pitch: number;
  roll: number;
  rollV: number;
  halfWidth: number;
  mass: number;
  hp: number;
  maxHp: number;
  circ: Circ[];
  wheelRot: number;
  timer: number;
  hitFlash: number;
  prevVf: number;
  accel: number;
  pred: number;
  side: number;
  smart: number;
  avoid: number;
  avoidT: number;
  stuck: number;
  reverse: number;
  reverseSteer: number;
  near: number;
  nearCd: number;
  contactCd: number;
  skid: { x: number; z: number }[] | null;
  smokeT: number;
  dustT: number;
  sirenPhase: number;
  killCause: string;
}

interface DriveParams {
  accel: number;
  maxSpeed: number;
  turn: number;
  turnCurve: number;
  grip: number;
  drift: number;
  drag: number;
  angDrag: number;
  recovery: number;
  brake: number;
}

interface Popup {
  el: HTMLDivElement;
  inner: HTMLSpanElement;
  active: boolean;
  t: number;
  x: number;
  y: number;
  z: number;
}

const STEP = 1 / 60;
const H = ARENA_HALF;
const PITCH = THREE.MathUtils.degToRad(61);
const CAUSE_LABEL: Record<string, string> = {
  wall: "WALLED!",
  rock: "ROCKED!",
  mesa: "ROCKED!",
  tower: "ROCKED!",
  shack: "WRECKED!",
  wreck: "WRECKED!",
  barrier: "WRECKED!",
  barrel: "KABOOM!",
  cop: "COP SMASH!",
  player: "RAMMED!",
  land: "FACEPLANT!",
  fence: "COP SMASHED",
  cactus: "COP SMASHED",
};
const CHAIN_LABEL = ["", "", "DOUBLE SMASH!", "TRIPLE SMASH!", "PILEUP!"];
const tmpV = new THREE.Vector3();

export class Game {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 1, 700);
  private sun: THREE.DirectionalLight;
  private arena: Arena;
  private fx: FX;
  readonly audio = new AudioEngine();
  private player: Veh;
  private cruisers: Veh[] = [];
  private elites: Veh[] = [];
  private all: Veh[] = [];
  private ring: THREE.Mesh;
  private ringMat: THREE.MeshBasicMaterial;

  private phase: Phase = "attract";
  private tuning: Tuning = { ...DEFAULT_TUNING };
  private controlMode: ControlMode = "joystick";
  private width = 1;
  private height = 1;
  private raf = 0;
  private last = performance.now();
  private acc = 0;
  private clock = 0;
  private hitStop = 0;
  private hitStopCd = 0;
  private trauma = 0;
  private zoomKick = 0;
  private damageFlash = 0;
  private camTarget = new THREE.Vector3();
  private camDist = 60;
  private dyingT = 0;

  // run state
  private elapsed = 0;
  private score = 0;
  private best = 0;
  private wanted = 1;
  private overtime = 0;
  private heat = 0;
  private smashed = 0;
  private chain = 0;
  private chainTimer = 0;
  private bestChain = 0;
  private nearMisses = 0;
  private airs = 0;
  private driftPts = 0;
  private driftT = 0;
  private driftGrace = 0;
  private spawnTimer = 0;
  private eliteAnnounced = false;
  private hintShown = false;
  private explodeQueue: { t: number; c: Collider }[] = [];
  private wander = { x: 0, z: 0, t: 0 };

  // input
  private keys = new Set<string>();
  private pointers = new Map<number, { x: number; y: number; sx: number; sy: number }>();
  private joyId: number | null = null;

  // overlay
  private popups: Popup[] = [];
  private arrows: HTMLDivElement[] = [];
  private joyBase: HTMLDivElement;
  private joyKnob: HTMLDivElement;
  private vignette: HTMLDivElement;
  private hudT = 0;

  // quality
  private isMobile: boolean;
  private quality = 2;
  private qAcc = 0;
  private qFrames = 0;
  private resizeObs: ResizeObserver;

  private pp: DriveParams = { accel: 0, maxSpeed: 0, turn: 0, turnCurve: 0, grip: 0, drift: 0, drag: 0, angDrag: 0, recovery: 0, brake: 0 };
  private cp: DriveParams = { ...this.pp };

  constructor(private canvas: HTMLCanvasElement, private overlay: HTMLElement, private cb: GameCallbacks) {
    this.isMobile = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    const dpr = window.devicePixelRatio || 1;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: dpr < 2, powerPreference: "high-performance" });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.background = new THREE.Color("#c4814f");

    // physically based units: lit top faces ≈ (2.0 + 1.1) / π ≈ 1.0 × albedo, shadows ≈ 0.35 ×
    const hemi = new THREE.HemisphereLight("#fff3dc", "#b06a4a", 1.1);
    this.scene.add(hemi);
    this.sun = new THREE.DirectionalLight("#fff0d8", 2.0);
    this.sun.castShadow = true;
    const sc = this.sun.shadow.camera;
    sc.left = -42;
    sc.right = 42;
    sc.top = 52;
    sc.bottom = -52;
    sc.near = 10;
    sc.far = 220;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.05;
    this.scene.add(this.sun, this.sun.target);

    this.arena = buildArena(this.scene);
    this.fx = new FX(this.scene);

    this.player = this.makeVeh("player", buildBike(OUTLAW));
    for (let i = 0; i < WANTED.maxCops; i++) this.cruisers.push(this.makeVeh("cruiser", buildCruiser()));
    for (let i = 0; i < WANTED.maxElites + 1; i++) this.elites.push(this.makeVeh("elite", buildBike(INTERCEPTOR)));
    this.all = [this.player, ...this.cruisers, ...this.elites];

    this.ringMat = new THREE.MeshBasicMaterial({ map: ringTexture, color: "#ffe36a", transparent: true, opacity: 0.6, depthWrite: false });
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), this.ringMat);
    this.ring.geometry.rotateX(-Math.PI / 2);
    this.ring.renderOrder = 2;
    this.scene.add(this.ring);

    // overlay elements (managed imperatively – no React re-render per frame)
    const mk = (cls: string, parent: HTMLElement = overlay) => {
      const d = document.createElement("div");
      d.className = cls;
      parent.appendChild(d);
      return d;
    };
    this.vignette = mk("damage-vignette");
    const popLayer = mk("popup-layer");
    for (let i = 0; i < 22; i++) {
      const el = mk("popup", popLayer);
      const inner = document.createElement("span");
      el.appendChild(inner);
      el.style.display = "none";
      this.popups.push({ el, inner, active: false, t: 0, x: 0, y: 0, z: 0 });
    }
    const arrowLayer = mk("arrow-layer");
    for (let i = 0; i < WANTED.maxCops + WANTED.maxElites + 1; i++) {
      const a = mk("edge-arrow", arrowLayer);
      a.style.display = "none";
      this.arrows.push(a);
    }
    this.joyBase = mk("joy-base");
    this.joyKnob = mk("joy-knob", this.joyBase);

    this.applyQuality();
    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(canvas.parentElement ?? canvas);
    this.resize();

    canvas.addEventListener("pointerdown", this.onDown);
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    document.addEventListener("visibilitychange", this.onVisibility);

    this.best = Number(safeStorage.get("heatwave-moto-best") || 0);
    this.reset(true);
    this.prewarm();
    this.raf = requestAnimationFrame(this.frame);
  }

  /** Compile every shader variant up front so the first crash doesn't stutter (mobile shader compile ≈ tens of ms). */
  private prewarm() {
    for (const v of this.all) v.model.root.visible = true;
    const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const warm = [toonFlash, toonCharred].map((m) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(0, -200, 0);
      this.scene.add(mesh);
      return mesh;
    });
    try {
      this.renderer.compile(this.scene, this.camera);
    } catch {
      /* compile is an optimisation only */
    }
    warm.forEach((m) => this.scene.remove(m));
    geo.dispose();
    for (const v of this.all) v.model.root.visible = v.active;
  }

  // =================================================================== public API
  start() {
    this.audio.init();
    this.reset(false);
    this.phase = "playing";
    this.audio.start();
    this.audio.setMusic(true, 1);
    this.emitHud(true);
  }
  pause(): boolean {
    if (this.phase !== "playing") return false;
    this.phase = "paused";
    this.audio.suspend();
    this.pointers.clear();
    this.joyId = null;
    return true;
  }
  resume(): boolean {
    if (this.phase !== "paused") return false;
    this.phase = "playing";
    this.audio.resume();
    this.last = performance.now();
    return true;
  }
  toTitle() {
    this.audio.resume();
    this.audio.setMusic(false, 1);
    this.reset(true);
    this.phase = "attract";
  }
  setTuning(t: Tuning) {
    this.tuning = { ...t };
    this.player.mass = t.mass;
  }
  setControlMode(m: ControlMode) {
    this.controlMode = m;
    this.pointers.clear();
    this.joyId = null;
  }
  setMuted(m: boolean) {
    this.audio.setMuted(m);
  }
  getBest() {
    return this.best;
  }
  dispose() {
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    this.canvas.removeEventListener("pointerdown", this.onDown);
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.audio.dispose();
    this.renderer.dispose();
    this.overlay.innerHTML = "";
  }

  // =================================================================== setup
  private makeVeh(kind: VKind, model: VehicleModel): Veh {
    this.scene.add(model.root);
    model.root.visible = kind === "player";
    const circ: Circ[] =
      kind === "cruiser"
        ? [
            { s: 1.05, r: 1.2, x: 0, z: 0 },
            { s: -1.05, r: 1.2, x: 0, z: 0 },
          ]
        : [{ s: 0, r: 0.7, x: 0, z: 0 }];
    return {
      kind, model, active: kind === "player", state: "drive",
      x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0, airborne: false, airTime: 0, onRamp: null, rampLx: 0,
      heading: 0, yawRate: 0, spin: 0, steer: 0, lean: 0, pitch: 0, roll: 0, rollV: 0,
      halfWidth: kind === "cruiser" ? 1.25 : 0.7,
      mass: kind === "cruiser" ? 3.2 : kind === "elite" ? 0.9 : this.tuning.mass,
      hp: 100, maxHp: 100, circ, wheelRot: 0, timer: 0, hitFlash: 0, prevVf: 0, accel: 0,
      pred: 1, side: 0, smart: 0.5, avoid: 0, avoidT: 0, stuck: 0, reverse: 0, reverseSteer: 1,
      near: 0, nearCd: 0, contactCd: 0, skid: null, smokeT: 0, dustT: 0, sirenPhase: Math.random() * 2, killCause: "",
    };
  }

  private reset(attract: boolean) {
    for (const c of [...this.cruisers, ...this.elites]) this.deactivate(c);
    this.fx.clear();
    for (const col of this.arena.colliders) {
      if (col.destructible && !col.alive) {
        col.alive = true;
        this.arena.restoreProp(col);
      }
      col.respawn = 0;
    }
    this.explodeQueue = [];
    const p = this.player;
    p.active = true;
    p.state = "drive";
    p.x = 0;
    p.z = 30;
    p.heading = -Math.PI / 2;
    p.vx = 0;
    p.vz = -9;
    p.y = 0;
    p.vy = 0;
    p.airborne = false;
    p.onRamp = null;
    p.yawRate = p.spin = p.steer = p.lean = p.roll = p.rollV = 0;
    p.hp = PLAYER_HP;
    p.maxHp = PLAYER_HP;
    p.mass = this.tuning.mass;
    p.model.root.visible = true;
    p.model.body.material = toonVC;
    p.model.tilt.rotation.set(0, 0, 0);
    p.model.tilt.position.set(0, 0, 0);
    p.pitch = 0;
    p.contactCd = 0;
    p.skid = null;
    this.updateCirc(p);

    this.elapsed = 0;
    this.score = 0;
    this.wanted = 1;
    this.overtime = 0;
    this.heat = 0;
    this.smashed = 0;
    this.chain = 0;
    this.chainTimer = 0;
    this.bestChain = 0;
    this.nearMisses = 0;
    this.airs = 0;
    this.driftPts = 0;
    this.driftT = 0;
    this.spawnTimer = attract ? 0.5 : 1.6;
    this.eliteAnnounced = false;
    this.hintShown = false;
    this.trauma = 0;
    this.zoomKick = 0;
    this.damageFlash = 0;
    this.hitStop = 0;
    this.camTarget.set(p.x, 0, p.z);
    this.wander = { x: 20, z: -30, t: 0 };
    this.pointers.clear();
    this.joyId = null;
    for (const pop of this.popups) {
      pop.active = false;
      pop.el.style.display = "none";
    }
  }

  private deactivate(v: Veh) {
    v.active = false;
    v.model.root.visible = false;
    v.state = "drive";
    v.skid = null;
  }

  private applyQuality() {
    const dpr = window.devicePixelRatio || 1;
    const cap = this.isMobile ? 1.75 : 2;
    const ratio = this.quality === 2 ? Math.min(dpr, cap) : this.quality === 1 ? Math.min(dpr, 1.3) : 1;
    this.renderer.setPixelRatio(ratio);
    const size = this.quality === 2 ? (this.isMobile ? 1024 : 2048) : 1024;
    this.sun.castShadow = this.quality > 0;
    if (this.sun.shadow.mapSize.x !== size) {
      this.sun.shadow.mapSize.set(size, size);
      this.sun.shadow.map?.dispose();
      (this.sun.shadow as unknown as { map: THREE.WebGLRenderTarget | null }).map = null;
    }
    this.resize();
  }

  private resize() {
    const host = this.canvas.parentElement ?? this.canvas;
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // =================================================================== loop
  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const rdt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.clock += rdt;

    let scale = 1;
    if (this.phase === "paused") scale = 0;
    else if (this.hitStop > 0) {
      this.hitStop -= rdt;
      scale = 0.05;
    } else if (this.phase === "dying") scale = 0.32;
    this.hitStopCd -= rdt;
    const dt = rdt * scale;

    this.acc += dt;
    let steps = 0;
    while (this.acc >= STEP && steps < 5) {
      this.step(STEP);
      this.acc -= STEP;
      steps++;
    }
    if (steps >= 5) this.acc = 0;

    if (this.phase === "dying") {
      this.dyingT -= rdt;
      if (this.dyingT <= 0) this.finishRun();
    }

    if (this.phase !== "paused") {
      for (const v of this.all) if (v.active) this.updateModel(v, dt);
      this.updateTumble(dt);
      this.fx.update(dt);
    }
    this.updateCamera(rdt, dt);
    this.renderer.render(this.scene, this.camera);
    this.updateOverlay(rdt);
    this.updateAudio();
    this.hudT -= rdt;
    if (this.hudT <= 0 && (this.phase === "playing" || this.phase === "dying")) this.emitHud(false);
    this.qualityCheck(rdt);
  };

  private qualityCheck(rdt: number) {
    if (this.phase === "paused") return;
    this.qAcc += rdt;
    this.qFrames++;
    if (this.qAcc >= 2.5) {
      const avg = this.qAcc / this.qFrames;
      if (avg > 1 / 45 && this.quality > 0) {
        this.quality--;
        this.applyQuality();
      }
      this.qAcc = 0;
      this.qFrames = 0;
    }
  }

  // =================================================================== simulation
  private step(dt: number) {
    const playing = this.phase === "playing";
    if (playing) {
      this.elapsed += dt;
      this.score += SCORE.survivePerSecond * dt;
      this.updateWanted();
      if (!this.hintShown && this.elapsed > 2.2) {
        this.hintShown = true;
        this.cb.onBanner("LURE COPS INTO ROCKS!", "info");
      }
    }
    if (playing || this.phase === "attract") this.updateSpawns(dt);

    // ---- player
    const p = this.player;
    this.fillPlayerParams();
    if (p.state === "drive" && (playing || this.phase === "attract")) {
      const steer = playing ? this.readSteer() : this.attractSteer(dt);
      this.drive(p, dt, steer, 1, this.pp);
    } else this.wreckPhysics(p, dt);

    // ---- police
    for (const c of this.cruisers.concat(this.elites)) {
      if (!c.active) continue;
      if (c.state === "drive") {
        const ai = this.copAI(c, dt);
        this.fillCopParams(c);
        this.drive(c, dt, ai.steer, ai.throttle, this.cp);
      } else this.wreckPhysics(c, dt);
    }

    // ---- integrate
    for (const v of this.all) {
      if (!v.active) continue;
      v.x += v.vx * dt;
      v.z += v.vz * dt;
      this.updateAir(v, dt);
      this.updateCirc(v);
      v.contactCd -= dt;
      v.nearCd -= dt;
    }

    // ---- collisions
    for (const v of this.all) {
      if (!v.active) continue;
      this.collideWorld(v);
      this.collideColliders(v);
    }
    this.collideVehicles();

    // ---- hazards / timers
    for (let i = this.explodeQueue.length - 1; i >= 0; i--) {
      const e = this.explodeQueue[i];
      e.t -= dt;
      if (e.t <= 0) {
        this.explodeQueue.splice(i, 1);
        if (e.c.alive) this.explodeBarrel(e.c);
      }
    }
    for (const col of this.arena.colliders) {
      if (col.alive || !col.destructible) continue;
      col.respawn -= dt;
      if (col.respawn <= 0) {
        const near = this.all.some((v) => v.active && Math.hypot(v.x - col.x, v.z - col.z) < 8);
        if (!near) {
          col.alive = true;
          this.arena.restoreProp(col);
        } else col.respawn = 2;
      }
    }
    if (this.chainTimer > 0) {
      this.chainTimer -= dt;
      if (this.chainTimer <= 0) this.chain = 0;
    }
    if (playing) {
      this.checkNearMiss();
      this.updateDrift(dt);
    }
  }

  private updateWanted() {
    this.heat = this.elapsed + this.score * WANTED.scoreToHeat;
    let w = 1;
    WANTED.thresholds.forEach((t, i) => {
      if (this.heat >= t) w = i + 1;
    });
    const last = WANTED.thresholds[WANTED.thresholds.length - 1];
    const ot = this.heat > last ? Math.floor((this.heat - last) / WANTED.overtimeStep) : 0;
    if (ot > this.overtime && w === 5) this.cb.onBanner(`HEAT RISING +${ot}`, "wanted");
    this.overtime = ot;
    if (w > this.wanted) {
      this.wanted = w;
      this.cb.onBanner(`WANTED LEVEL ${w}`, "wanted");
      this.audio.wantedUp(w);
      this.audio.setMusic(true, w);
      this.trauma = Math.min(1, this.trauma + 0.25);
      this.emitHud(true);
    }
    if (w >= 4 && !this.eliteAnnounced) {
      this.eliteAnnounced = true;
      window.setTimeout(() => this.phase === "playing" && this.cb.onBanner("INTERCEPTORS INBOUND", "info"), 1600);
    }
  }

  private updateSpawns(dt: number) {
    const attract = this.phase === "attract";
    const target = attract ? 3 : Math.min(WANTED.maxCops, WANTED.copCounts[this.wanted - 1] + this.overtime);
    const live = [...this.cruisers, ...this.elites].filter((c) => c.active && c.state === "drive");
    this.spawnTimer -= dt;
    if (live.length < target && this.spawnTimer <= 0) {
      const eliteLive = live.filter((c) => c.kind === "elite").length;
      const chance = attract ? 0 : WANTED.eliteChance[this.wanted - 1] + this.overtime * 0.05;
      const elite = eliteLive < WANTED.maxElites && Math.random() < chance;
      this.spawnCop(elite);
      this.spawnTimer = Math.max(0.45, 1.6 - this.wanted * 0.22);
    }
  }

  private spawnCop(elite: boolean) {
    const pool = elite ? this.elites : this.cruisers;
    const c = pool.find((v) => !v.active);
    if (!c) return;
    const p = this.player;
    let best = this.arena.spawns[0];
    let bestScore = -Infinity;
    for (const sp of this.arena.spawns) {
      const d = Math.hypot(sp.x - p.x, sp.z - p.z);
      if (d < 32) continue;
      const score = (this.isOnScreen(sp.x, 1, sp.z) ? -80 : 0) - Math.abs(d - 58) * 0.5 + rand(0, 18);
      if (score > bestScore) {
        bestScore = score;
        best = sp;
      }
    }
    c.active = true;
    c.state = "drive";
    c.x = best.x;
    c.z = best.z;
    c.heading = Math.atan2(p.z - c.z, p.x - c.x);
    c.vx = Math.cos(c.heading) * 10;
    c.vz = Math.sin(c.heading) * 10;
    c.y = 0;
    c.vy = 0;
    c.airborne = false;
    c.onRamp = null;
    c.yawRate = c.spin = c.steer = c.lean = c.roll = c.rollV = 0;
    c.maxHp = c.hp = elite ? 45 : 100;
    c.mass = elite ? 0.9 : 3.2;
    c.timer = 0;
    c.hitFlash = 0;
    c.pred = rand(0.75, 1.25);
    c.side = Math.random() < 0.45 ? randSign() * rand(0.4, 1) : 0;
    c.smart = Math.random();
    c.reverse = 0;
    c.stuck = 0;
    c.near = 0;
    c.nearCd = 0;
    c.skid = null;
    const m = c.model;
    m.root.visible = true;
    m.body.material = toonVC;
    m.tilt.rotation.set(0, 0, 0);
    m.tilt.position.y = 0;
    if (m.lightA) m.lightA.visible = true;
    if (m.lightB) m.lightB.visible = true;
    if (m.glow) m.glow.visible = true;
    this.updateCirc(c);
  }

  private isOnScreen(x: number, y: number, z: number) {
    tmpV.set(x, y, z).project(this.camera);
    return Math.abs(tmpV.x) < 1.05 && Math.abs(tmpV.y) < 1.05;
  }

  private fillPlayerParams() {
    const t = this.tuning;
    const pp = this.pp;
    pp.accel = t.acceleration;
    pp.maxSpeed = t.maxSpeed;
    pp.turn = t.turnSpeed;
    pp.turnCurve = t.turnCurve;
    pp.grip = t.lateralGrip;
    pp.drift = t.driftFactor;
    pp.drag = t.drag;
    pp.angDrag = t.angularDrag;
    pp.recovery = t.recoverySpeed;
    pp.brake = 20;
    if (this.phase === "attract") pp.maxSpeed *= 0.82;
  }

  private fillCopParams(c: Veh) {
    const t = this.tuning;
    const cp = this.cp;
    const ot = 1 + this.overtime * 0.03;
    const close = Math.hypot(this.player.x - c.x, this.player.z - c.z) < 14 ? 1.12 : 1;
    const attract = this.phase === "attract" ? 0.78 : 1;
    if (c.kind === "elite") {
      cp.maxSpeed = t.copSpeed * 1.42 * ot * attract;
      cp.accel = 26;
      cp.turn = t.copTurn * 1.6;
      cp.turnCurve = 0.35;
      cp.grip = 8;
      cp.drift = 0.42;
      cp.angDrag = 11;
      cp.recovery = 3.5;
    } else {
      cp.maxSpeed = t.copSpeed * (0.86 + 0.05 * (this.wanted - 1)) * ot * close * attract;
      cp.accel = 13 + this.wanted;
      cp.turn = t.copTurn;
      cp.turnCurve = 0.4;
      cp.grip = 5.4;
      cp.drift = 0.45;
      cp.angDrag = 6;
      cp.recovery = 2.4;
    }
    cp.drag = 0.1;
    cp.brake = 18;
  }

  /** Arcade bike/car model: split velocity into forward + lateral, decay lateral by speed-dependent grip. */
  private drive(v: Veh, dt: number, steerIn: number, throttle: number, prm: DriveParams) {
    const fx = Math.cos(v.heading);
    const fz = Math.sin(v.heading);
    const rx = -fz;
    const rz = fx;
    let vf = v.vx * fx + v.vz * fz;
    let vl = v.vx * rx + v.vz * rz;
    const sr = clamp(Math.abs(vf) / prm.maxSpeed, 0, 1.3);
    v.steer = damp(v.steer, steerIn, 14, dt);
    // floor lets a stalled vehicle pivot away from a wall instead of pushing into it forever
    const lowSpeed = clamp(0.35 + Math.abs(vf) / 5, 0, 1);
    const curve = lowSpeed * (1 - prm.turnCurve * 0.6 * sr * sr);
    const air = v.airborne ? 0.3 : 1;
    const dir = vf >= -0.5 ? 1 : -1;
    const targetYaw = v.steer * prm.turn * curve * air * dir;
    v.yawRate = damp(v.yawRate, targetYaw, prm.angDrag, dt);
    v.heading += (v.yawRate + v.spin) * dt;
    v.spin = damp(v.spin, 0, prm.recovery, dt);

    if (!v.airborne) {
      if (throttle >= 0) {
        const target = prm.maxSpeed * throttle;
        if (vf < target) vf += prm.accel * (1 - 0.55 * clamp(vf / Math.max(1, target), 0, 1)) * dt;
        else vf = damp(vf, target, 0.9, dt);
      } else {
        vf += throttle * prm.brake * dt;
        vf = Math.max(vf, -9);
      }
      const slide = clamp((sr - 0.35) / 0.6, 0, 1) * (0.3 + 0.7 * Math.abs(v.steer));
      vl *= Math.exp(-prm.grip * lerp(1, prm.drift, slide) * dt);
      const k = Math.exp(-prm.drag * dt);
      vf *= k;
      vl *= k;
    } else {
      vl *= Math.exp(-0.4 * dt);
    }
    v.accel = (vf - v.prevVf) / dt;
    v.prevVf = vf;
    v.vx = fx * vf + rx * vl;
    v.vz = fz * vf + rz * vl;
  }

  private wreckPhysics(v: Veh, dt: number) {
    if (!v.airborne) {
      const k = Math.exp(-2.4 * dt);
      v.vx *= k;
      v.vz *= k;
    }
    v.heading += v.spin * dt;
    v.spin = damp(v.spin, 0, 1.6, dt);
    if (v.kind !== "player") {
      v.timer -= dt;
      if (v.timer <= 0) this.deactivate(v);
    }
  }

  private updateAir(v: Veh, dt: number) {
    if (v.airborne) {
      v.airTime += dt;
      v.vy -= GRAVITY * dt;
      v.y += v.vy * dt;
      if (v.y <= 0) {
        const impact = -v.vy;
        v.y = 0;
        if (v.state === "wreck" && impact > 4) {
          v.vy = impact * 0.35;
          this.fx.puff(v.x, 0.4, v.z, "#d9a06c", 1.4, 0.7);
          return;
        }
        v.airborne = false;
        v.vy = 0;
        this.onLand(v, impact);
      }
      return;
    }
    let onRamp: Ramp | null = null;
    let lx = 0;
    for (const r of this.arena.ramps) {
      const dx = v.x - r.x;
      const dz = v.z - r.z;
      lx = dx * r.dx + dz * r.dz;
      const lz = -dx * r.dz + dz * r.dx;
      if (Math.abs(lx) < r.len / 2 && Math.abs(lz) < r.width / 2) {
        onRamp = r;
        break;
      }
    }
    if (onRamp) {
      v.y = ((lx + onRamp.len / 2) / onRamp.len) * onRamp.height;
      v.onRamp = onRamp;
      v.rampLx = lx;
      return;
    }
    if (v.onRamp) {
      const r = v.onRamp;
      const along = v.vx * r.dx + v.vz * r.dz;
      v.onRamp = null;
      if (v.rampLx > r.len / 2 - 1.2 && along > 8) {
        v.airborne = true;
        v.vy = clamp(along * 0.34, 5, 11);
        v.y = r.height;
        v.airTime = 0;
        if (v.kind === "player") this.audio.launch();
        return;
      }
    }
    v.y = 0;
  }

  private onLand(v: Veh, impact: number) {
    const big = v.airTime > 0.45;
    for (let i = 0; i < (big ? 8 : 3); i++) this.fx.puff(v.x + rand(-1, 1), 0.3, v.z + rand(-1, 1), "#e2ad78", big ? 1.3 : 0.8, 0.7, rand(-3, 3), 1, rand(-3, 3));
    if (v.kind === "player") {
      this.audio.land(impact / 10);
      if (big) {
        this.fx.ring(v.x, v.z, 5, 0.35, "#ffe9b8");
        this.trauma = Math.min(1, this.trauma + 0.15);
        if (this.phase === "playing") {
          const pts = Math.round((SCORE.bigAir * clamp(v.airTime / 0.7, 0.8, 2.5)) / 10) * 10;
          this.score += pts;
          this.airs++;
          this.popup(v.x, 2.5, v.z, `BIG AIR +${pts}`, "p-air");
          this.audio.blip(5);
        }
      }
    } else if (v.state === "drive" && v.airTime > 0.55) {
      this.damageCop(v, v.kind === "elite" ? 30 : 18, "land");
    }
    v.airTime = 0;
  }

  private updateCirc(v: Veh) {
    const fx = Math.cos(v.heading);
    const fz = Math.sin(v.heading);
    for (const c of v.circ) {
      c.x = v.x + fx * c.s;
      c.z = v.z + fz * c.s;
    }
  }

  // =================================================================== AI
  private copAI(c: Veh, dt: number): { steer: number; throttle: number } {
    const p = this.player;
    const speed = Math.hypot(c.vx, c.vz);
    if (c.reverse > 0) {
      c.reverse -= dt;
      return { steer: c.reverseSteer, throttle: -1 };
    }
    if (speed < 2.2) {
      c.stuck += dt;
      if (c.stuck > 0.8) {
        c.stuck = 0;
        c.reverse = 0.9;
        c.reverseSteer = randSign();
      }
    } else c.stuck = Math.max(0, c.stuck - dt);

    const dx = p.x - c.x;
    const dz = p.z - c.z;
    const dist = Math.hypot(dx, dz);
    const elite = c.kind === "elite";
    const chasing = p.state === "drive";
    let tx = p.x;
    let tz = p.z;
    if (chasing) {
      if (dist < (elite ? 9 : 12)) {
        tx += p.vx * 0.12;
        tz += p.vz * 0.12;
      } else {
        // interception: aim where the player will be (PRD: target = pos + vel × predictionTime)
        const pred = this.tuning.copPrediction * (elite ? 1.7 : 0.75 + 0.12 * this.wanted) * c.pred;
        const T = clamp(dist / Math.max(12, speed + 4), 0, 1.8) * pred;
        tx += p.vx * T;
        tz += p.vz * T;
        if (c.side !== 0) {
          const pv = Math.hypot(p.vx, p.vz) || 1;
          const off = Math.min(dist * 0.3, 10) * c.side;
          tx += (-p.vz / pv) * off;
          tz += (p.vx / pv) * off;
        }
      }
    } else {
      // busted: circle the wreck
      const a = this.clock * 0.6 + c.sirenPhase * 3;
      tx += Math.cos(a) * 9;
      tz += Math.sin(a) * 9;
    }
    tx = clamp(tx, -H + 4, H - 4);
    tz = clamp(tz, -H + 4, H - 4);
    const desired = Math.atan2(tz - c.z, tx - c.x);
    const err = angleDelta(c.heading, desired);
    let steer = clamp(err * 1.8, -1, 1);
    c.avoidT -= dt;
    if (c.avoidT <= 0) {
      c.avoidT = elite ? 0.15 : 0.22; // reaction delay → overshoots and late swerves
      c.avoid = this.computeAvoid(c, speed);
    }
    if (c.avoid !== 0) steer = clamp(steer * 0.25 + c.avoid, -1, 1);
    let throttle = 1;
    if (Math.abs(err) > 1.9 && speed > 9) throttle = -0.5;
    if (!chasing && dist < 7) throttle = 0.3;
    return { steer, throttle };
  }

  /** Deliberately limited: only "obvious" obstacles, ignores other cops, props and (mostly) rocks. */
  private computeAvoid(c: Veh, speed: number) {
    const fx = Math.cos(c.heading);
    const fz = Math.sin(c.heading);
    const ahead = 5 + speed * 0.55;
    let best = 0;
    let bestT = Infinity;
    for (const col of this.arena.colliders) {
      if (!col.alive) continue;
      const obvious = col.big || (c.smart > 0.65 && (col.kind === "rock" || col.kind === "barrier"));
      if (!obvious) continue;
      const ox = col.x - c.x;
      const oz = col.z - c.z;
      const t = ox * fx + oz * fz;
      if (t < 0 || t > ahead + col.bound) continue;
      const lat = -ox * fz + oz * fx;
      if (Math.abs(lat) > col.bound + c.halfWidth + 0.8) continue;
      if (t < bestT) {
        bestT = t;
        best = lat > 0 ? -1 : 1;
      }
    }
    const px = c.x + fx * ahead;
    const pz = c.z + fz * ahead;
    if (Math.abs(px) > H - 3 || Math.abs(pz) > H - 3) {
      const toCenter = Math.atan2(-c.z, -c.x);
      return Math.sign(angleDelta(c.heading, toCenter)) || 1;
    }
    return best * (bestT < ahead * 0.5 ? 1 : 0.7);
  }

  private attractSteer(dt: number) {
    const p = this.player;
    this.wander.t -= dt;
    if (this.wander.t <= 0 || Math.hypot(this.wander.x - p.x, this.wander.z - p.z) < 12) {
      this.wander = { x: rand(-55, 55), z: rand(-55, 55), t: 6 };
    }
    const desired = Math.atan2(this.wander.z - p.z, this.wander.x - p.x);
    let steer = clamp(angleDelta(p.heading, desired) * 1.6, -1, 1);
    const fx = Math.cos(p.heading);
    const fz = Math.sin(p.heading);
    for (const col of this.arena.colliders) {
      if (!col.alive) continue;
      const ox = col.x - p.x;
      const oz = col.z - p.z;
      const t = ox * fx + oz * fz;
      if (t < 0 || t > 16 + col.bound) continue;
      const lat = -ox * fz + oz * fx;
      if (Math.abs(lat) < col.bound + 2) steer = lat > 0 ? -1 : 1;
    }
    return steer;
  }

  // =================================================================== collisions
  private collideWorld(v: Veh) {
    for (const c of v.circ) {
      const lim = H - c.r;
      if (c.x < -lim) this.resolveStatic(v, c, 1, 0, -lim - c.x, "wall", c.x, c.z);
      else if (c.x > lim) this.resolveStatic(v, c, -1, 0, c.x - lim, "wall", c.x, c.z);
      if (c.z < -lim) this.resolveStatic(v, c, 0, 1, -lim - c.z, "wall", c.x, c.z);
      else if (c.z > lim) this.resolveStatic(v, c, 0, -1, c.z - lim, "wall", c.x, c.z);
    }
  }

  private collideColliders(v: Veh) {
    for (const col of this.arena.colliders) {
      if (!col.alive) continue;
      if (Math.abs(col.x - v.x) > col.bound + 3.5 || Math.abs(col.z - v.z) > col.bound + 3.5) continue;
      if (v.y > col.h - 0.2) continue;
      for (const c of v.circ) {
        let nx = 0;
        let nz = 0;
        let pen = 0;
        if (col.shape === "circle") {
          const dx = c.x - col.x;
          const dz = c.z - col.z;
          const d = Math.hypot(dx, dz);
          const min = c.r + col.r;
          if (d >= min) continue;
          nx = d > 1e-4 ? dx / d : 1;
          nz = d > 1e-4 ? dz / d : 0;
          pen = min - d;
        } else {
          const dx = c.x - col.x;
          const dz = c.z - col.z;
          const lx = dx * col.cos + dz * col.sin;
          const lz = -dx * col.sin + dz * col.cos;
          const cx = clamp(lx, -col.hw, col.hw);
          const cz = clamp(lz, -col.hd, col.hd);
          let ex = lx - cx;
          let ez = lz - cz;
          let d = Math.hypot(ex, ez);
          if (d >= c.r) continue;
          if (d < 1e-4) {
            const px = col.hw - Math.abs(lx);
            const pz = col.hd - Math.abs(lz);
            if (px < pz) {
              ex = Math.sign(lx) || 1;
              ez = 0;
              d = -px;
            } else {
              ex = 0;
              ez = Math.sign(lz) || 1;
              d = -pz;
            }
            pen = c.r - d;
          } else {
            pen = c.r - d;
            ex /= d;
            ez /= d;
          }
          nx = ex * col.cos - ez * col.sin;
          nz = ex * col.sin + ez * col.cos;
        }
        const speed = Math.hypot(v.vx, v.vz);
        if (col.destructible) {
          if (col.explosive) {
            if (speed > 3) {
              this.explodeBarrel(col);
              break;
            }
          } else if (speed > 4) {
            this.breakProp(col, v);
            break;
          }
        }
        this.resolveStatic(v, c, nx, nz, pen, col.kind, c.x - nx * c.r, c.z - nz * c.r);
      }
    }
  }

  private resolveStatic(v: Veh, c: Circ, nx: number, nz: number, pen: number, kind: ColKind | "wall", px: number, pz: number) {
    v.x += nx * pen;
    v.z += nz * pen;
    this.updateCirc(v);
    const vn = v.vx * nx + v.vz * nz;
    if (vn >= 0) return;
    const impact = -vn;
    const e = 0.2 + 0.2 * this.tuning.collisionForce;
    v.vx -= (1 + e) * vn * nx;
    v.vz -= (1 + e) * vn * nz;
    const tx = -nz;
    const tz = nx;
    const vt = v.vx * tx + v.vz * tz;
    v.vx -= tx * vt * 0.2;
    v.vz -= tz * vt * 0.2;
    if (c.s !== 0) {
      const ox = Math.cos(v.heading) * c.s;
      const oz = Math.sin(v.heading) * c.s;
      v.spin += (ox * nz - oz * nx) * (1 + e) * impact * 0.16;
    } else {
      const fdt = Math.cos(v.heading) * tx + Math.sin(v.heading) * tz;
      v.spin += clamp(impact * 0.12, 0, 4) * (Math.sign(fdt) || 1);
    }
    if (impact > 4) this.fx.sparksAt(px, 0.8 + v.y, pz, Math.min(18, Math.round(impact * 0.7)), 6 + impact * 0.3, nx, nz);
    if (v.kind === "player") {
      if (v.state === "drive" && impact > 5 && v.contactCd <= 0) {
        let dmg = (impact - 5) * 1.4;
        if (impact > 20) dmg *= 1.3;
        v.contactCd = 0.2;
        this.damagePlayer(dmg, px, pz);
      } else if (impact > 3) this.audio.impact(impact / 30);
    } else if (v.state === "drive") {
      this.damageCop(v, impact * (v.kind === "elite" ? 9 : 6.5), kind);
      if (impact > 6 && this.near(v, 45)) this.audio.crunch(impact / 30);
    }
  }

  private collideVehicles() {
    const list = this.all;
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (!a.active) continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (!b.active) continue;
        if (Math.abs(a.x - b.x) > 6 || Math.abs(a.z - b.z) > 6) continue;
        if (Math.abs(a.y - b.y) > 1.4) continue;
        for (const ca of a.circ) {
          for (const cb of b.circ) {
            const dx = cb.x - ca.x;
            const dz = cb.z - ca.z;
            const d = Math.hypot(dx, dz);
            const min = ca.r + cb.r;
            if (d >= min || d < 1e-5) continue;
            this.resolvePair(a, b, ca, cb, dx / d, dz / d, min - d);
          }
        }
      }
    }
  }

  private resolvePair(a: Veh, b: Veh, ca: Circ, cb: Circ, nx: number, nz: number, pen: number) {
    const ma = a.state === "wreck" ? a.mass * 1.6 : a.mass;
    const mb = b.state === "wreck" ? b.mass * 1.6 : b.mass;
    const sum = ma + mb;
    a.x -= nx * pen * (mb / sum);
    a.z -= nz * pen * (mb / sum);
    b.x += nx * pen * (ma / sum);
    b.z += nz * pen * (ma / sum);
    this.updateCirc(a);
    this.updateCirc(b);
    const rel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
    if (rel >= 0) return;
    const cf = this.tuning.collisionForce;
    const e = 0.3 + 0.18 * cf;
    const j = (-(1 + e) * rel) / (1 / ma + 1 / mb);
    const kick = -rel * 0.18 * cf;
    a.vx -= nx * (j / ma + kick * (mb / sum));
    a.vz -= nz * (j / ma + kick * (mb / sum));
    b.vx += nx * (j / mb + kick * (ma / sum));
    b.vz += nz * (j / mb + kick * (ma / sum));
    // torque from off-centre contact (capsule cars spin when clipped at the rear)
    const torque = (v: Veh, c: Circ, sign: number, m: number) => {
      const ox = Math.cos(v.heading) * c.s;
      const oz = Math.sin(v.heading) * c.s;
      v.spin += ((ox * nz - oz * nx) * sign * j * 0.22) / m;
      const tx = -nz;
      const tz = nx;
      const relT = (b.vx - a.vx) * tx + (b.vz - a.vz) * tz;
      v.spin += clamp(relT * 0.05 * sign, -2, 2) * (v.kind === "player" ? 0.4 : 1);
    };
    torque(a, ca, -1, ma);
    torque(b, cb, 1, mb);
    const impact = -rel;
    const px = (ca.x + cb.x) / 2;
    const pz = (ca.z + cb.z) / 2;
    if (impact > 3) this.fx.sparksAt(px, 0.9, pz, Math.min(20, Math.round(impact * 0.8)), 6 + impact * 0.35);
    this.onVehicleHit(a, b, impact, px, pz);
  }

  private onVehicleHit(a: Veh, b: Veh, impact: number, px: number, pz: number) {
    const p = a.kind === "player" ? a : b.kind === "player" ? b : null;
    if (p) {
      const c = p === a ? b : a;
      c.near = 0;
      c.nearCd = 1.2;
      if (p.state === "drive" && impact > 2.5 && p.contactCd <= 0) {
        p.contactCd = 0.24;
        let dmg = clamp((impact - 2) * 1.35, 3, 55);
        if (c.state === "wreck") dmg *= 0.8;
        this.damagePlayer(dmg, px, pz);
      }
      if (c.state === "drive") this.damageCop(c, impact * (c.kind === "elite" ? 4 : 1.5), "player");
      return;
    }
    // police vs police (or vs wreck) – the main source of destruction
    const mult = (v: Veh) => (v.kind === "elite" ? 9 : 6);
    if (a.state === "drive") this.damageCop(a, impact * mult(a) * (b.state === "wreck" ? 1.2 : 1), b.state === "wreck" ? "wreck" : "cop");
    if (b.state === "drive") this.damageCop(b, impact * mult(b) * (a.state === "wreck" ? 1.2 : 1), a.state === "wreck" ? "wreck" : "cop");
    if (impact > 5 && this.near(a, 45)) {
      this.audio.crunch(impact / 25);
      this.trauma = Math.min(1, this.trauma + impact * 0.008);
    }
  }

  // =================================================================== damage / destruction
  private near(v: Veh, d: number) {
    return Math.hypot(v.x - this.player.x, v.z - this.player.z) < d;
  }

  private damagePlayer(amount: number, px: number, pz: number) {
    if (this.phase !== "playing") {
      if (amount > 4) this.audio.impact(amount / 40);
      return;
    }
    const p = this.player;
    p.hp = Math.max(0, p.hp - amount);
    this.trauma = Math.min(1, this.trauma + 0.12 + amount / 70);
    this.damageFlash = Math.min(1, this.damageFlash + 0.25 + amount / 50);
    this.audio.impact(amount / 30);
    if (amount > 14) this.audio.crunch(amount / 40);
    this.fx.sparksAt(px, 1, pz, 8 + Math.round(amount * 0.4), 9);
    if (amount > 22 && this.hitStopCd <= 0) {
      this.hitStop = 0.05;
      this.hitStopCd = 0.15;
    }
    if (amount > 10) this.popup(p.x, 2.4, p.z, `-${Math.round(amount)}`, "p-bad");
    this.emitHud(true);
    if (p.hp <= 0) this.die();
  }

  private damageCop(c: Veh, amount: number, cause: string) {
    if (c.state !== "drive" || amount < 1) return;
    c.hp -= amount;
    c.hitFlash = 0.09;
    c.killCause = cause;
    if (c.hp <= 0) this.killCop(c, cause);
  }

  private killCop(c: Veh, cause: string) {
    c.state = "wreck";
    c.hp = 0;
    c.timer = 5;
    c.airborne = true;
    c.vy = Math.max(c.vy, rand(6, 10));
    c.airTime = 0;
    c.rollV = rand(6, 11) * randSign();
    c.spin += randSign() * rand(2, 5);
    const m = c.model;
    m.body.material = toonCharred;
    if (m.lightA) m.lightA.visible = false;
    if (m.lightB) m.lightB.visible = false;
    if (m.glow) m.glow.visible = false;
    const elite = c.kind === "elite";
    this.fx.explosion(c.x, c.z, elite ? 0.85 : 1.15, elite ? ["#17181e", "#f1f3f6", "#ffb42a", "#2f7dff"] : undefined);
    const close = this.near(c, 50);
    if (close) {
      this.trauma = Math.min(1, this.trauma + 0.4);
      if (this.hitStopCd <= 0) {
        this.hitStop = 0.07;
        this.hitStopCd = 0.14;
      }
    }
    if (this.phase !== "playing") {
      if (close) this.audio.explosion(0.6);
      return;
    }
    this.chain = this.chainTimer > 0 ? this.chain + 1 : 1;
    this.chainTimer = SCORE.chainWindow;
    this.bestChain = Math.max(this.bestChain, this.chain);
    const idx = Math.min(this.chain, SCORE.smashChain.length) - 1;
    const reward = SCORE.smashChain[idx];
    this.score += reward;
    this.smashed++;
    const label = this.chain >= 2 ? (this.chain > 4 ? `MEGA PILEUP x${this.chain}` : CHAIN_LABEL[this.chain]) : CAUSE_LABEL[cause] ?? "COP SMASHED";
    this.popup(c.x, 3, c.z, `${label} +${reward}`, this.chain >= 2 ? "p-chain" : "p-smash");
    if (this.chain >= 2) this.cb.onBanner(label, "chain");
    if (this.chain >= 3) {
      this.zoomKick = 1;
      this.trauma = Math.min(1, this.trauma + 0.2);
    }
    this.audio.smash(this.chain);
    this.emitHud(true);
  }

  private breakProp(col: Collider, v: Veh) {
    col.alive = false;
    col.respawn = 28;
    this.arena.hideProp(col);
    const colors = col.kind === "cactus" ? ["#3f9a4f", "#2f7d3e", "#5bb86a", "#ff7aa8"] : ["#9a6a40", "#7a4b2c", "#a8784a"];
    this.fx.debrisAt(col.x, 1, col.z, col.kind === "cactus" ? 9 : 7, colors, 6 + Math.hypot(v.vx, v.vz) * 0.25, 0.32);
    this.fx.puff(col.x, 0.6, col.z, "#e2ad78", 1.2, 0.6);
    v.vx *= 0.88;
    v.vz *= 0.88;
    if (this.near(v, 45)) this.audio.breakProp();
    if (v.kind === "player") {
      if (this.phase === "playing") {
        this.score += SCORE.prop;
        this.popup(col.x, 2.6, col.z, col.kind === "cactus" ? `OUCH! +${SCORE.prop}` : `SMASH +${SCORE.prop}`, "p-small");
        if (col.kind === "cactus") this.damagePlayer(3, col.x, col.z);
      }
    } else this.damageCop(v, 6, col.kind);
  }

  private explodeBarrel(col: Collider) {
    col.alive = false;
    col.respawn = 26;
    this.arena.hideProp(col);
    this.fx.explosion(col.x, col.z, 1.25, ["#d6362b", "#ffd23f", "#9a2219", "#2a1714"]);
    this.fx.ring(col.x, col.z, 16, 0.6, "#ffb35a");
    const dPlayer = Math.hypot(col.x - this.player.x, col.z - this.player.z);
    this.trauma = Math.min(1, this.trauma + clamp(1 - dPlayer / 50, 0, 1) * 0.6);
    if (dPlayer < 60) this.audio.explosion(clamp(1.2 - dPlayer / 60, 0.3, 1.2));
    const R = 9;
    for (const v of this.all) {
      if (!v.active) continue;
      const dx = v.x - col.x;
      const dz = v.z - col.z;
      const d = Math.hypot(dx, dz);
      if (d >= R) continue;
      const f = 1 - d / R;
      const nx = d > 0.01 ? dx / d : 1;
      const nz = d > 0.01 ? dz / d : 0;
      const push = (12 + 22 * f) / Math.sqrt(v.mass);
      v.vx += nx * push;
      v.vz += nz * push;
      v.airborne = true;
      v.vy = Math.max(v.vy, 4 + 7 * f);
      v.spin += randSign() * 5 * f;
      if (v.kind === "player") {
        if (v.state === "drive" && f > 0.2) this.damagePlayer(34 * f, v.x, v.z);
      } else this.damageCop(v, 150 * f + 25, "barrel");
    }
    for (const other of this.arena.colliders) {
      if (!other.alive || other === col || !other.destructible) continue;
      const d = Math.hypot(other.x - col.x, other.z - col.z);
      if (other.explosive && d < 8) this.explodeQueue.push({ t: 0.14 + d * 0.02, c: other });
      else if (!other.explosive && d < 6) {
        other.alive = false;
        other.respawn = 28;
        this.arena.hideProp(other);
        this.fx.debrisAt(other.x, 1, other.z, 6, ["#3f9a4f", "#9a6a40"], 9, 0.3);
      }
    }
    if (this.phase === "playing") {
      this.score += SCORE.barrel;
      this.popup(col.x, 3.5, col.z, `KABOOM +${SCORE.barrel}`, "p-small");
    }
  }

  private die() {
    const p = this.player;
    p.state = "wreck";
    p.airborne = true;
    p.vy = 7;
    p.rollV = 9 * randSign();
    p.spin += randSign() * 4;
    p.model.body.material = toonCharred;
    this.fx.explosion(p.x, p.z, 1, ["#ef3e2c", "#ffd23f", "#16b3a3", "#2b2a33"]);
    this.audio.busted();
    this.audio.setMusic(false, 1);
    this.trauma = 0.9;
    this.phase = "dying";
    this.dyingT = 1.6;
    this.finishDrift();
  }

  private finishRun() {
    this.phase = "over";
    const score = Math.floor(this.score);
    const newBest = score > this.best;
    if (newBest) {
      this.best = score;
      safeStorage.set("heatwave-moto-best", String(score));
    }
    this.emitHud(true);
    this.cb.onGameOver({ score, best: this.best, newBest, time: this.elapsed, smashed: this.smashed, bestChain: this.bestChain, nearMisses: this.nearMisses, airs: this.airs });
  }

  // =================================================================== scoring helpers
  private checkNearMiss() {
    const p = this.player;
    if (p.state !== "drive") return;
    for (const c of this.cruisers.concat(this.elites)) {
      if (!c.active || c.state !== "drive") continue;
      let dmin = Infinity;
      for (const cc of c.circ) dmin = Math.min(dmin, Math.hypot(cc.x - p.x, cc.z - p.z) - cc.r - 0.7);
      const rel = Math.hypot(c.vx - p.vx, c.vz - p.vz);
      if (dmin < 1.4 && rel > 12 && c.nearCd <= 0) c.near = 1;
      if (c.near === 1 && dmin > 4) {
        c.near = 0;
        if (c.nearCd <= 0) {
          c.nearCd = 2.5;
          this.nearMisses++;
          this.score += SCORE.nearMiss;
          this.popup(p.x, 2.8, p.z, `CLOSE CALL! +${SCORE.nearMiss}`, "p-near");
          this.audio.whoosh();
        }
      }
    }
  }

  private updateDrift(dt: number) {
    const p = this.player;
    const speed = Math.hypot(p.vx, p.vz);
    const fx = Math.cos(p.heading);
    const fz = Math.sin(p.heading);
    const vf = p.vx * fx + p.vz * fz;
    const vl = -p.vx * fz + p.vz * fx;
    const slip = speed > 3 ? Math.atan2(Math.abs(vl), Math.abs(vf)) : 0;
    if (p.state === "drive" && !p.airborne && speed > 13 && slip > 0.2) {
      this.driftT += dt;
      this.driftPts += speed * slip * SCORE.driftRate * dt;
      this.driftGrace = 0.3;
    } else {
      this.driftGrace -= dt;
      if (this.driftGrace <= 0) this.finishDrift();
    }
  }

  private finishDrift() {
    if (this.driftPts >= SCORE.driftMin && this.phase !== "attract") {
      const pts = Math.round(this.driftPts / 10) * 10;
      const long = this.driftT > SCORE.longDriftSeconds;
      this.score += pts;
      this.popup(this.player.x, 2.6, this.player.z, `${long ? "LONG DRIFT" : "DRIFT"} +${pts}`, "p-drift");
      this.audio.blip(long ? 7 : 2);
    }
    this.driftPts = 0;
    this.driftT = 0;
  }

  private popup(x: number, y: number, z: number, text: string, cls: string) {
    const pop = this.popups.find((q) => !q.active) ?? this.popups.reduce((a, b) => (a.t > b.t ? a : b));
    pop.active = true;
    pop.t = 0;
    pop.x = x;
    pop.y = y;
    pop.z = z;
    pop.inner.textContent = text;
    pop.el.className = `popup ${cls}`;
    pop.el.style.display = "block";
    // restart CSS animation
    pop.inner.style.animation = "none";
    void pop.inner.offsetWidth;
    pop.inner.style.animation = "";
  }

  private emitHud(force: boolean) {
    if (!force && this.hudT > 0) return;
    this.hudT = 0.1;
    const thr = WANTED.thresholds;
    const w = this.wanted;
    const heatP = w >= thr.length ? clamp(((this.heat - thr[thr.length - 1]) % WANTED.overtimeStep) / WANTED.overtimeStep, 0, 1) : clamp((this.heat - thr[w - 1]) / (thr[w] - thr[w - 1]), 0, 1);
    this.cb.onHud({
      score: Math.floor(this.score),
      best: this.best,
      wanted: w,
      heat: heatP,
      hp: Math.max(0, this.player.hp),
      smashed: this.smashed,
      chain: this.chainTimer > 0 ? this.chain : 0,
      chainT: clamp(this.chainTimer / SCORE.chainWindow, 0, 1),
      drift: Math.round(this.driftPts),
      time: this.elapsed,
    });
  }

  // =================================================================== visuals
  private updateModel(v: Veh, dt: number) {
    const m = v.model;
    m.root.position.set(v.x, v.y, v.z);
    m.root.rotation.y = -v.heading;
    const speed = Math.hypot(v.vx, v.vz);
    const fx = Math.cos(v.heading);
    const fz = Math.sin(v.heading);
    const vf = v.vx * fx + v.vz * fz;
    const vl = -v.vx * fz + v.vz * fx;
    const slip = speed > 3 ? Math.atan2(Math.abs(vl), Math.abs(vf)) : 0;
    const bike = v.kind !== "cruiser";

    if (v.state === "wreck") {
      if (v.airborne) m.tilt.rotation.x += v.rollV * dt;
      else {
        const settle = Math.round(m.tilt.rotation.x / Math.PI) * Math.PI;
        m.tilt.rotation.x = damp(m.tilt.rotation.x, settle, 6, dt);
      }
      m.tilt.rotation.z = damp(m.tilt.rotation.z, 0, 4, dt);
      if (v.kind !== "player" && v.timer < 0.8) m.root.position.y = v.y - (0.8 - v.timer) * 2.6;
      v.smokeT -= dt;
      if (v.smokeT <= 0 && dt > 0) {
        v.smokeT = 0.09;
        this.fx.puff(v.x + rand(-0.6, 0.6), v.y + 1.3, v.z + rand(-0.6, 0.6), "#3d3236", 1.0, 1.2, 0, 2.4, 0);
        if (Math.random() < 0.6) this.fx.flame(v.x, v.y + 1.1, v.z, 0.55, 1.2);
      }
    } else {
      if (bike) {
        // physically derived lean: tan θ = v·ω / g, exaggerated for readability
        const lat = vf * v.yawRate;
        const target = clamp(Math.atan(lat / 9.81) * 1.15, -0.75, 0.75);
        v.lean = damp(v.lean, target, 10, dt);
        m.tilt.rotation.x = v.lean;
        if (m.rider) m.rider.rotation.x = v.lean * 0.22;
        const pitchTarget = v.airborne ? clamp(v.vy * 0.035, -0.28, 0.28) : clamp((v.accel - 4) * 0.012, -0.05, 0.22) * (speed < 18 ? 1 : 0.3);
        v.pitch = damp(v.pitch, pitchTarget, 8, dt);
        m.tilt.rotation.z = v.pitch;
        m.tilt.position.x = v.pitch > 0 ? -v.pitch * 1.2 : 0;
      } else {
        const roll = clamp(-vf * v.yawRate * 0.012, -0.12, 0.12);
        v.lean = damp(v.lean, roll, 8, dt);
        m.tilt.rotation.x = v.lean;
        const pitchTarget = v.airborne ? clamp(v.vy * 0.03, -0.25, 0.25) : clamp(-v.accel * 0.004, -0.06, 0.06);
        v.pitch = damp(v.pitch, pitchTarget, 6, dt);
        m.tilt.rotation.z = v.pitch;
      }
      v.wheelRot += (vf * dt) / 0.44;
      for (const w of m.wheels) w.rotation.z = -v.wheelRot;
    }

    // materials / lights
    if (v.state === "drive") {
      v.hitFlash -= dt;
      m.body.material = v.hitFlash > 0 ? toonFlash : toonVC;
    }
    if (m.lightA && m.lightB && m.glowMat && m.glow && v.state === "drive") {
      const phase = Math.floor(this.clock * 7 + v.sirenPhase) % 2 === 0;
      m.lightA.visible = phase;
      m.lightB.visible = !phase;
      m.glowMat.color.set(phase ? "#ff3030" : "#2f7dff");
      m.glowMat.opacity = 0.42 + 0.18 * Math.sin(this.clock * 40 + v.sirenPhase);
      m.glow.position.z = phase ? 0.6 : -0.6;
    }

    if (dt <= 0 || !v.active) return;
    // damage smoke on hurt cops
    if (v.state === "drive" && v.kind !== "player" && v.hp < v.maxHp * 0.5) {
      v.smokeT -= dt;
      if (v.smokeT <= 0) {
        v.smokeT = v.hp < v.maxHp * 0.25 ? 0.07 : 0.14;
        this.fx.puff(v.x + fx * 1.4, v.y + 1.4, v.z + fz * 1.4, "#4a3f42", 0.7, 0.9, -v.vx * 0.2, 2, -v.vz * 0.2);
        if (v.hp < v.maxHp * 0.25) this.fx.flame(v.x + fx * 1.6, v.y + 1.3, v.z + fz * 1.6, 0.35, 0.8);
      }
    }
    // player low-hull smoke
    if (v.kind === "player" && v.state === "drive" && v.hp < 35) {
      v.smokeT -= dt;
      if (v.smokeT <= 0) {
        v.smokeT = 0.12;
        this.fx.puff(v.x - fx * 0.8, v.y + 1.0, v.z - fz * 0.8, "#4a3f42", 0.5, 0.8, 0, 1.6, 0);
      }
    }
    if (v.airborne || v.state !== "drive") {
      v.skid = null;
      return;
    }
    // dust trail + drift smoke
    v.dustT -= dt;
    const rear = bike ? -0.78 : -1.4;
    const rxw = v.x + fx * rear;
    const rzw = v.z + fz * rear;
    if (speed > 6 && v.dustT <= 0) {
      const sliding = slip > 0.2 && speed > 12;
      v.dustT = sliding ? 0.03 : v.kind === "player" ? 0.06 : 0.11;
      const size = (sliding ? 1.1 : 0.55) * (bike ? 1 : 1.3) + speed * 0.012;
      this.fx.puff(rxw + rand(-0.3, 0.3), 0.35, rzw + rand(-0.3, 0.3), sliding ? "#f0d2a8" : "#e2ad78", size, sliding ? 0.9 : 0.6, -v.vx * 0.12, sliding ? 1.4 : 0.8, -v.vz * 0.12);
    }
    // skid marks
    if (slip > 0.16 && speed > 8) {
      const tracks = bike ? [[rxw, rzw]] : [-1.0, 1.0].map((s) => [rxw - fz * s, rzw + fx * s]);
      if (!v.skid) v.skid = tracks.map(([x, z]) => ({ x, z }));
      else {
        tracks.forEach(([x, z], i) => {
          const last = v.skid![i];
          if (Math.hypot(x - last.x, z - last.z) > 0.45) {
            this.fx.skid(last.x, last.z, x, z, bike ? 0.3 : 0.38);
            last.x = x;
            last.z = z;
          }
        });
      }
    } else v.skid = null;
  }

  private updateTumble(dt: number) {
    for (const t of this.arena.tumbleweeds) {
      t.x += t.vx * dt;
      t.z += t.vz * dt;
      t.spin += dt * 6;
      if (t.x > H + 6) {
        t.x = -H - 6;
        t.z = rand(-H, H);
      }
      if (t.z > H + 6) t.z = -H - 6;
      const hop = Math.abs(Math.sin(t.spin * 0.7)) * 0.5;
      t.mesh.position.set(t.x, 0.6 + hop, t.z);
      t.mesh.rotation.set(t.spin, 0, -t.spin * 0.4);
      for (const v of this.all) {
        if (!v.active || Math.hypot(v.x - t.x, v.z - t.z) > 1.6 || Math.hypot(v.vx, v.vz) < 3) continue;
        this.fx.debrisAt(t.x, 0.8, t.z, 6, ["#b08a4e", "#8f6a3a"], 7, 0.22);
        t.x = -H - 6;
        t.z = rand(-H, H);
        break;
      }
    }
  }

  private updateCamera(rdt: number, dt: number) {
    const p = this.player;
    const cdt = Math.max(dt, rdt * 0.2);
    const aspect = this.width / this.height;
    const speed = Math.hypot(p.vx, p.vz);
    const sr = clamp(speed / this.tuning.maxSpeed, 0, 1.2);
    // framing: guarantee a minimum visible ground width/height; pull back with speed (PRD camera spec)
    let minW = lerp(25, 31, sr);
    let minH = lerp(30, 38, sr);
    if (this.phase === "attract") {
      minW = 34;
      minH = 40;
    } else if (this.phase === "over" || this.phase === "dying") {
      minW = 21;
      minH = 26;
    }
    const t = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    let dist = Math.max(minW / (2 * t * aspect), minH / (2 * t));
    this.zoomKick = damp(this.zoomKick, 0, 3.5, rdt);
    dist *= 1 - this.zoomKick * 0.16;
    this.camDist = damp(this.camDist, dist, 2.4, cdt);
    const look = this.phase === "playing" || this.phase === "attract" ? 0.42 : 0;
    const tx = p.x + clamp(p.vx * look, -11, 11);
    const tz = p.z + clamp(p.vz * look, -14, 14);
    this.camTarget.x = damp(this.camTarget.x, tx, 4, cdt);
    this.camTarget.z = damp(this.camTarget.z, tz, 4, cdt);

    this.trauma = Math.max(0, this.trauma - rdt * 1.6);
    this.damageFlash = Math.max(0, this.damageFlash - rdt * 2.2);
    const s = this.trauma * this.trauma;
    const T = this.clock;
    const sx = wobble(T, 1) * s * 1.5;
    const sy = wobble(T, 2) * s * 0.8;
    const sz = wobble(T, 3) * s * 1.5;
    const cx = this.camTarget.x;
    const cz = this.camTarget.z;
    this.camera.position.set(cx + sx, Math.sin(PITCH) * this.camDist + sy, cz + Math.cos(PITCH) * this.camDist + sz);
    this.camera.lookAt(cx + sx * 0.4, 0, cz + sz * 0.4);
    this.camera.rotateZ(wobble(T, 4) * s * 0.045);
    this.sun.position.set(cx - 32, 75, cz - 26);
    this.sun.target.position.set(cx, 0, cz - 6);

    this.ring.visible = p.state === "drive" && this.phase !== "attract";
    this.ring.position.set(p.x, 0.07, p.z);
    this.ring.rotation.y = -p.heading;
    this.ringMat.color.set(this.damageFlash > 0.3 ? "#ff5a3a" : "#ffe36a");
    this.ringMat.opacity = 0.45 + 0.15 * Math.sin(this.clock * 5);
  }

  private updateAudio() {
    const p = this.player;
    let near = 0;
    for (const c of this.cruisers.concat(this.elites)) {
      if (!c.active || c.state !== "drive") continue;
      near = Math.max(near, clamp(1 - Math.hypot(c.x - p.x, c.z - p.z) / 60, 0, 1));
    }
    const fx = Math.cos(p.heading);
    const fz = Math.sin(p.heading);
    const vf = p.vx * fx + p.vz * fz;
    const vl = -p.vx * fz + p.vz * fx;
    const speed = Math.hypot(p.vx, p.vz);
    const intensity = this.phase === "playing" ? 1 : this.phase === "attract" ? 0.35 : this.phase === "dying" || this.phase === "over" ? 0.25 : 0;
    this.audio.update({
      speed: p.state === "drive" ? speed : 0,
      maxSpeed: this.tuning.maxSpeed,
      slip: speed > 3 ? Math.atan2(Math.abs(vl), Math.abs(vf)) : 0,
      airborne: p.airborne,
      wanted: this.phase === "attract" ? 1 : this.wanted,
      sirenNear: near,
      intensity,
      t: this.clock,
    });
  }

  private updateOverlay(rdt: number) {
    const w = this.width;
    const h = this.height;
    for (const pop of this.popups) {
      if (!pop.active) continue;
      pop.t += rdt;
      if (pop.t > 1.3) {
        pop.active = false;
        pop.el.style.display = "none";
        continue;
      }
      tmpV.set(pop.x, pop.y, pop.z).project(this.camera);
      const sx = (tmpV.x * 0.5 + 0.5) * w;
      const sy = (-tmpV.y * 0.5 + 0.5) * h;
      pop.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
    }

    let n = 0;
    if (this.phase === "playing" || this.phase === "dying") {
      const cx = w / 2;
      const cy = h / 2;
      const top = 128;
      const bottom = h - 86;
      for (const c of this.cruisers.concat(this.elites)) {
        if (!c.active || c.state !== "drive" || n >= this.arrows.length) continue;
        tmpV.set(c.x, 1, c.z).project(this.camera);
        const sx = (tmpV.x * 0.5 + 0.5) * w;
        const sy = (-tmpV.y * 0.5 + 0.5) * h;
        if (sx > -10 && sx < w + 10 && sy > -10 && sy < h + 10) continue;
        const dx = sx - cx;
        const dy = sy - cy;
        const kx = dx > 0 ? (w - 18 - cx) / dx : dx < 0 ? (18 - cx) / dx : Infinity;
        const ky = dy > 0 ? (bottom - cy) / dy : dy < 0 ? (top - cy) / dy : Infinity;
        const k = Math.min(kx, ky);
        const ax = cx + dx * k;
        const ay = cy + dy * k;
        const dist = Math.hypot(c.x - this.player.x, c.z - this.player.z);
        const sc = clamp(1.35 - dist / 90, 0.6, 1.25);
        const a = this.arrows[n++];
        a.style.display = "block";
        a.className = c.kind === "elite" ? "edge-arrow elite" : "edge-arrow";
        a.style.opacity = String(clamp(1.2 - dist / 110, 0.35, 1));
        a.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0) rotate(${Math.atan2(dy, dx).toFixed(3)}rad) scale(${sc.toFixed(2)})`;
      }
    }
    for (let i = n; i < this.arrows.length; i++) if (this.arrows[i].style.display !== "none") this.arrows[i].style.display = "none";

    const joy = this.joyId !== null ? this.pointers.get(this.joyId) : undefined;
    if (joy && this.phase === "playing" && this.controlMode !== "sides") {
      this.joyBase.style.display = "block";
      this.joyBase.classList.toggle("drag-mode", this.controlMode === "drag");
      this.joyBase.style.transform = `translate3d(${joy.sx}px, ${joy.sy}px, 0)`;
      let dx = joy.x - joy.sx;
      let dy = this.controlMode === "drag" ? 0 : joy.y - joy.sy;
      const m = Math.hypot(dx, dy);
      const max = 46;
      if (m > max) {
        dx = (dx / m) * max;
        dy = (dy / m) * max;
      }
      this.joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    } else if (this.joyBase.style.display !== "none") this.joyBase.style.display = "none";

    const low = this.phase === "playing" && this.player.hp < 30 ? 0.35 + 0.2 * Math.sin(this.clock * 6) : 0;
    this.vignette.style.opacity = String(Math.min(1, this.damageFlash + low).toFixed(3));
  }

  // =================================================================== input
  private readSteer(): number {
    const left = this.keys.has("arrowleft") || this.keys.has("a");
    const right = this.keys.has("arrowright") || this.keys.has("d");
    if (left !== right) return left ? -1 : 1;
    if (this.controlMode === "sides") {
      let s = 0;
      for (const p of this.pointers.values()) s += p.x < this.width / 2 ? -1 : 1;
      return clamp(s, -1, 1);
    }
    if (this.joyId === null) return 0;
    const p = this.pointers.get(this.joyId);
    if (!p) return 0;
    const dx = p.x - p.sx;
    const dy = p.y - p.sy;
    if (this.controlMode === "drag") return Math.abs(dx) < 4 ? 0 : clamp(dx / 55, -1, 1);
    const mag = Math.hypot(dx, dy);
    if (mag < 10) return 0;
    // screen right = world +x, screen down = world +z (camera looks north)
    const desired = Math.atan2(dy, dx);
    return clamp(angleDelta(this.player.heading, desired) * 2.4, -1, 1) * clamp(mag / 30, 0.45, 1);
  }

  private localPos(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private onDown = (e: PointerEvent) => {
    this.audio.init();
    if (this.phase !== "playing") return;
    e.preventDefault();
    const { x, y } = this.localPos(e);
    this.pointers.set(e.pointerId, { x, y, sx: x, sy: y });
    if (this.joyId === null) this.joyId = e.pointerId;
  };
  private onMove = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    const { x, y } = this.localPos(e);
    p.x = x;
    p.y = y;
    // floating stick: base follows the thumb when it strays too far
    const dx = x - p.sx;
    const dy = y - p.sy;
    const m = Math.hypot(dx, dy);
    const lim = this.controlMode === "drag" ? 90 : 70;
    if (m > lim) {
      p.sx = x - (dx / m) * lim;
      p.sy = this.controlMode === "drag" ? p.sy : y - (dy / m) * lim;
    }
  };
  private onUp = (e: PointerEvent) => {
    if (!this.pointers.has(e.pointerId)) return;
    this.pointers.delete(e.pointerId);
    if (this.joyId === e.pointerId) {
      const next = this.pointers.keys().next();
      this.joyId = next.done ? null : next.value;
    }
  };
  private onKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", " "].includes(k)) {
      if (this.phase === "playing") e.preventDefault();
      this.keys.add(k);
      this.audio.init();
    }
    if ((k === "p" || k === "escape") && (this.phase === "playing" || this.phase === "paused")) this.cb.onPauseRequest();
  };
  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());
  };
  private onBlur = () => {
    this.keys.clear();
    this.pointers.clear();
    this.joyId = null;
  };
  private onVisibility = () => {
    if (document.hidden && this.phase === "playing") this.cb.onPauseRequest();
  };
}
