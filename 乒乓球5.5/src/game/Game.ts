import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import {
  BallState,
  DT,
  HALF_L,
  HALF_W,
  PhysEvent,
  R,
  Side,
  TABLE_Y,
  cloneBall,
  gauss,
  predictHittable,
  solveClearShot,
  solveServe,
  solveShot,
  stepBall,
} from "./physics";
import { buildWorld, World } from "./scene";
import { Sound } from "./audio";

export type Difficulty = "amateur" | "pro" | "champion";
export type Quality = "high" | "medium" | "low";

export interface Settings {
  difficulty: Difficulty;
  bestOf: 1 | 3 | 5;
  quality: Quality;
  sound: boolean;
  voice: boolean;
  offset: number;
  ballColor: "white" | "orange";
}

export interface HUD {
  points: [number, number];
  games: [number, number];
  server: Side;
  gameNo: number;
  rally: number;
  special: string | null;
}

export interface MatchStats {
  won: boolean;
  games: [number, number];
  gameScores: [number, number][];
  pointsWon: number;
  pointsLost: number;
  longestRally: number;
  fastest: number;
  winners: number;
  aces: number;
  errors: number;
}

export type GameEvent =
  | { type: "hud"; hud: HUD }
  | { type: "toast"; text: string; sub?: string; tone: "good" | "bad" | "info" | "gold" }
  | { type: "shot"; speed: number; spin: string; label: string | null }
  | { type: "hint"; text: string | null }
  | { type: "end"; stats: MatchStats };

export const AI_NAMES: Record<Difficulty, string> = {
  amateur: "周 小舟",
  pro: "林 逸凡",
  champion: "龙 霆",
};

const DIFF = {
  amateur: { speed: 2.4, reaction: 0.24, err: 0.17, shot: [7, 11], spin: 110, reach: 0.13, aim: 0.35, serveSpin: 90 },
  pro: { speed: 3.5, reaction: 0.16, err: 0.09, shot: [9, 15], spin: 190, reach: 0.145, aim: 0.6, serveSpin: 160 },
  champion: { speed: 4.8, reaction: 0.1, err: 0.045, shot: [11, 19], spin: 270, reach: 0.16, aim: 0.75, serveSpin: 240 },
} as const;

type Phase = "serveP" | "tossP" | "serveA" | "tossA" | "rally" | "dead" | "over";

const other = (s: Side): Side => (s === "P" ? "A" : "P");
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const PLAYER_REACH = 0.17;

export class Game {
  private canvas: HTMLCanvasElement;
  private settings: Settings;
  private emit: (e: GameEvent) => void;
  private renderer: THREE.WebGLRenderer;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer | null = null;
  private bloom: UnrealBloomPass | null = null;
  private world: World;
  sound: Sound;
  private raf = 0;
  private lastT = 0;
  private paused = false;
  private disposed = false;

  // simulation
  private ball: BallState = {
    p: new THREE.Vector3(0, TABLE_Y + 0.1, 1.6),
    v: new THREE.Vector3(),
    w: new THREE.Vector3(),
  };
  private phase: Phase = "serveP";
  private phaseT = 0;
  private lastHitter: Side = "P";
  private isServe = false;
  private serveBounces = 0;
  private serveNet = false;
  private receiverReady = false;
  private rallyHits = 0;
  private sinceHit = 0;
  private timeScale = 1;
  private slowmo = 0;

  // score
  private points: [number, number] = [0, 0];
  private games: [number, number] = [0, 0];
  private gameScores: [number, number][] = [];
  private firstServer: Side = "P";
  private stats = { pointsWon: 0, pointsLost: 0, longestRally: 0, fastest: 0, winners: 0, aces: 0, errors: 0 };
  private hintShown = 0;

  // input / player paddle
  private pointer = { active: false, x: 0, y: 0, type: "touch" };
  private history: { t: number; sx: number; sy: number }[] = [];
  private paddle = new THREE.Vector3(0.15, TABLE_Y + 0.22, 2.0);
  private prevPaddle = new THREE.Vector3(0.15, TABLE_Y + 0.22, 2.0);
  private paddleQ = new THREE.Quaternion();
  private follow = 0;
  private lastSwing = 0;
  private predPts: THREE.Vector3[] = [];
  private predBounceIdx = -1;

  // AI
  private ai = new THREE.Vector3(0, TABLE_Y + 0.25, -1.75);
  private prevAi = new THREE.Vector3(0, TABLE_Y + 0.25, -1.75);
  private justDown = false;
  private aiTarget = new THREE.Vector3(0, TABLE_Y + 0.25, -1.75);
  private aiReact = 0;
  private aiWillHit = false;
  private aiQ = new THREE.Quaternion();
  private aiFollow = 0;

  // fx
  private trail: THREE.Vector3[] = [];
  private trailMesh: THREE.Mesh;
  private trailGeo: THREE.BufferGeometry;
  private shake = 0;
  private flashT = 0;
  private ringT = 0;
  private camX = 0;
  private raycaster = new THREE.Raycaster();
  private plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(TABLE_Y + 0.2));
  private screenDirty = true;
  private announce = "";

  constructor(canvas: HTMLCanvasElement, settings: Settings, emit: (e: GameEvent) => void) {
    this.canvas = canvas;
    this.settings = settings;
    this.emit = emit;
    const q = settings.quality;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: q === "low",
      powerPreference: "high-performance",
      alpha: false,
    });
    const pr = q === "high" ? Math.min(window.devicePixelRatio, 2) : q === "medium" ? Math.min(window.devicePixelRatio, 1.5) : 1;
    this.renderer.setPixelRatio(pr);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.camera = new THREE.PerspectiveCamera(60, 1, 0.03, 80);
    this.world = buildWorld(this.renderer, q, settings.ballColor === "orange" ? "#ff8a1f" : "#f7f7f2");

    if (q !== "low") {
      const rt = new THREE.WebGLRenderTarget(4, 4, {
        type: THREE.HalfFloatType,
        samples: q === "high" ? 4 : 2,
      });
      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.addPass(new RenderPass(this.world.scene, this.camera));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.55, 0.9);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }

    // trail ribbon
    const N = 22;
    this.trailGeo = new THREE.BufferGeometry();
    this.trailGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
    this.trailGeo.setAttribute("alpha", new THREE.BufferAttribute(new Float32Array(N * 2), 1));
    const idx: number[] = [];
    for (let i = 0; i < N - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.trailGeo.setIndex(idx);
    const trailMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uCol: { value: new THREE.Color(settings.ballColor === "orange" ? 0xffa050 : 0xdfe8ff) } },
      vertexShader: `attribute float alpha; varying float vA; void main(){ vA=alpha; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
      fragmentShader: `uniform vec3 uCol; varying float vA; void main(){ gl_FragColor=vec4(uCol*vA, 1.0);} `,
    });
    this.trailMesh = new THREE.Mesh(this.trailGeo, trailMat);
    this.trailMesh.frustumCulled = false;
    this.world.scene.add(this.trailMesh);

    this.sound = new Sound();
    this.sound.enabled = settings.sound;
    this.sound.voice = settings.voice;

    this.bind();
    this.resize();
    this.firstServer = Math.random() < 0.5 ? "P" : "A";
    this.setupServe();
    this.emitHud();
    this.lastT = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  /* ------------------------------------------------------------------ */
  /*  Lifecycle                                                         */
  /* ------------------------------------------------------------------ */
  private onResize = () => this.resize();
  private bind() {
    window.addEventListener("resize", this.onResize);
    this.canvas.addEventListener("pointerdown", this.onDown);
    this.canvas.addEventListener("pointermove", this.onMove);
    this.canvas.addEventListener("pointerup", this.onUp);
    this.canvas.addEventListener("pointercancel", this.onUp);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    this.canvas.removeEventListener("pointerdown", this.onDown);
    this.canvas.removeEventListener("pointermove", this.onMove);
    this.canvas.removeEventListener("pointerup", this.onUp);
    this.canvas.removeEventListener("pointercancel", this.onUp);
    try {
      this.sound.ctx?.close();
    } catch {
      /* noop */
    }
    this.world.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
    this.composer?.dispose();
    this.renderer.dispose();
  }

  setPaused(p: boolean) {
    this.paused = p;
    if (!p) this.lastT = performance.now();
  }

  setSound(on: boolean) {
    this.sound.setEnabled(on);
  }

  private resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
    if (this.bloom) this.bloom.resolution.set(w / 2, h / 2);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // guarantee the full table width is visible in portrait
    const hfov = THREE.MathUtils.degToRad(aspect < 1 ? 54 : 70);
    let vfov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hfov / 2) / aspect));
    vfov = clamp(vfov, 46, 84);
    this.camera.fov = vfov;
    this.camera.updateProjectionMatrix();
  }

  /* ------------------------------------------------------------------ */
  /*  Input                                                             */
  /* ------------------------------------------------------------------ */
  private onDown = (e: PointerEvent) => {
    this.sound.init();
    this.pointer.active = true;
    this.pointer.type = e.pointerType;
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.history.length = 0;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    this.pushHistory();
    this.updatePaddleFromPointer(0, true);
    this.justDown = true;
    if (this.phase === "serveP" && !this.paused) this.toss();
  };
  private onMove = (e: PointerEvent) => {
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointer.type = e.pointerType;
    if (e.pointerType === "mouse") this.pointer.active = true;
    this.pushHistory();
  };
  private onUp = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") this.pointer.active = false;
  };

  private pushHistory() {
    const t = performance.now() / 1000;
    this.history.push({ t, sx: this.pointer.x / window.innerWidth, sy: this.pointer.y / window.innerHeight });
    while (this.history.length > 2 && t - this.history[0].t > 0.14) this.history.shift();
  }

  /** screen-space swipe velocity (screens per second) */
  private swipe() {
    const h = this.history;
    const now = performance.now() / 1000;
    if (h.length < 2 || now - h[h.length - 1].t > 0.08) return { vx: 0, vy: 0 };
    const last = h[h.length - 1];
    let first = h[0];
    for (const s of h) {
      if (last.t - s.t <= 0.09) {
        first = s;
        break;
      }
    }
    const dt = Math.max(0.016, last.t - first.t);
    return { vx: (last.sx - first.sx) / dt, vy: -(last.sy - first.sy) / dt };
  }

  private updatePaddleFromPointer(dt: number, snap = false) {
    if (!this.pointer.active) return;
    const off = this.pointer.type === "mouse" ? 0 : this.settings.offset;
    const nx = (this.pointer.x / window.innerWidth) * 2 - 1;
    const ny = -((this.pointer.y - off) / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    const hit = new THREE.Vector3();
    let x: number, z: number;
    if (this.raycaster.ray.intersectPlane(this.plane, hit)) {
      x = hit.x;
      z = hit.z;
    } else {
      x = this.paddle.x;
      z = 1.1;
    }
    x = clamp(x, -1.35, 1.35);
    z = clamp(z, 1.1, 2.45);
    const k = snap ? 1 : 1 - Math.exp(-dt * 38);
    this.paddle.x = lerp(this.paddle.x, x, k);
    this.paddle.z = lerp(this.paddle.z, z, k);
  }

  /* ------------------------------------------------------------------ */
  /*  Serve flow                                                        */
  /* ------------------------------------------------------------------ */
  private server(): Side {
    const total = this.points[0] + this.points[1];
    const n = total < 20 ? Math.floor(total / 2) : total - 10;
    return n % 2 === 0 ? this.firstServer : other(this.firstServer);
  }

  private setupServe() {
    const s = this.server();
    this.isServe = false;
    this.serveBounces = 0;
    this.serveNet = false;
    this.receiverReady = false;
    this.rallyHits = 0;
    this.trail.length = 0;
    this.ball.v.set(0, 0, 0);
    this.ball.w.set(0, 0, 0);
    this.aiWillHit = false;
    if (s === "P") {
      this.phase = "serveP";
      this.ball.p.set(this.paddle.x, TABLE_Y + 0.08, 1.6);
      this.emit({
        type: "hint",
        text: this.hintShown < 3 ? "手指按住屏幕下方即抛球 · 球回落时向上快速滑动发球" : "你的发球",
      });
    } else {
      this.phase = "serveA";
      this.phaseT = 0;
      this.aiTarget.set(rand(-0.45, 0.45), TABLE_Y + 0.12, -1.62);
      this.emit({ type: "hint", text: this.hintShown < 3 ? "来球在本方台面弹起后，从下往上滑过球即可回击" : null });
    }
    this.emitHud();
  }

  private toss() {
    this.phase = "tossP";
    this.phaseT = 0;
    const z = clamp(this.paddle.z - 0.18, HALF_L + 0.06, 1.75);
    this.ball.p.set(clamp(this.paddle.x, -HALF_W + 0.05, HALF_W - 0.05), TABLE_Y + 0.08, z);
    this.ball.v.set(0, 2.45, 0);
    this.ball.w.set(0, 0, 0);
    this.emit({ type: "hint", text: this.hintShown < 3 ? "向上滑动！" : null });
  }

  /* ------------------------------------------------------------------ */
  /*  Main loop                                                          */
  /* ------------------------------------------------------------------ */
  private frame = (now: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const dtR = Math.min(0.05, (now - this.lastT) / 1000);
    this.lastT = now;
    if (!this.paused) this.update(dtR);
    this.updateVisuals(this.paused ? 0 : dtR);
    if (this.screenDirty) this.drawScreen();
    if (this.composer) this.composer.render();
    else this.renderer.render(this.world.scene, this.camera);
  };

  private update(dtR: number) {
    if (this.slowmo > 0) {
      this.slowmo -= dtR;
      this.timeScale = lerp(this.timeScale, 0.32, 0.25);
    } else this.timeScale = lerp(this.timeScale, 1, 0.12);
    const dt = dtR * this.timeScale;
    this.phaseT += dt;
    this.sinceHit += dt;

    this.prevPaddle.copy(this.paddle);
    this.updatePaddleFromPointer(dtR);
    if (this.justDown) {
      this.prevPaddle.copy(this.paddle);
      this.justDown = false;
    }
    this.updatePaddleHeight(dt);
    this.prevAi.copy(this.ai);
    this.updateAI(dt);

    const held = this.phase === "serveP" || this.phase === "serveA";
    if (held) {
      if (this.phase === "serveP") {
        this.ball.p.set(clamp(this.paddle.x, -0.7, 0.7), TABLE_Y + 0.08 + Math.sin(this.phaseT * 3) * 0.004, clamp(this.paddle.z - 0.18, HALF_L + 0.06, 1.75));
      } else {
        this.ball.p.set(this.ai.x + 0.02, TABLE_Y + 0.08, -1.62);
        if (this.phaseT > 1.25) {
          this.phase = "tossA";
          this.phaseT = 0;
          this.ball.v.set(0, 2.35, 0);
        }
      }
      return;
    }

    const n = Math.max(1, Math.ceil(dt / DT));
    const h = dt / n;
    const events: PhysEvent[] = [];
    for (let i = 0; i < n; i++) {
      const a0 = i / n,
        a1 = (i + 1) / n;
      const pz0 = lerp(this.prevPaddle.z, this.paddle.z, a0);
      const pz1 = lerp(this.prevPaddle.z, this.paddle.z, a1);
      const px1 = lerp(this.prevPaddle.x, this.paddle.x, a1);
      const az0 = lerp(this.prevAi.z, this.ai.z, a0);
      const az1 = lerp(this.prevAi.z, this.ai.z, a1);
      const ax1 = lerp(this.prevAi.x, this.ai.x, a1);
      const ay1 = lerp(this.prevAi.y, this.ai.y, a1);
      const bz0 = this.ball.p.z;
      events.length = 0;
      stepBall(this.ball, h, events);
      for (const e of events) this.onPhys(e);

      // ---- player contact ----
      if (this.canPlayerHit()) {
        const rel0 = bz0 - pz0;
        const rel1 = this.ball.p.z - pz1;
        if (rel0 < 0 && rel1 >= 0 && Math.abs(this.ball.p.x - px1) < PLAYER_REACH && this.ball.p.y > TABLE_Y - 0.12 && this.ball.p.y < TABLE_Y + 1.1) {
          this.playerHit(px1);
        }
      }
      // ---- AI contact ----
      if (this.phase === "rally" && this.lastHitter === "P" && this.receiverReady && this.aiWillHit) {
        const rel0 = bz0 - az0;
        const rel1 = this.ball.p.z - az1;
        const reach = DIFF[this.settings.difficulty].reach;
        const dx = Math.abs(this.ball.p.x - ax1),
          dy = Math.abs(this.ball.p.y - ay1);
        if ((rel0 > 0 && rel1 <= 0 && dx < reach && dy < 0.22) || (dx < 0.05 && dy < 0.06 && Math.abs(this.ball.p.z - az1) < 0.05)) {
          this.aiHit();
        }
      }
      if (this.phase === "tossA" && this.ball.v.y < 0 && this.ball.p.y < TABLE_Y + 0.2) {
        this.aiServe();
      }
    }

    if (this.phase === "tossP" && this.ball.p.y < TABLE_Y - 0.02) {
      this.phase = "serveP";
      this.phaseT = 0;
      this.emit({ type: "toast", text: "重新抛球", sub: "球落下前向上滑动击球", tone: "info" });
    }

    if (this.phase === "rally") {
      const p = this.ball.p;
      if (Math.abs(p.z) > 5.5 || Math.abs(p.x) > 3.4) this.onOut();
      else if (this.sinceHit > 4.5) this.onOut();
    }
    if (this.phase === "dead" && this.phaseT > 1.9) this.setupServe();
  }

  private canPlayerHit() {
    if (this.phase === "tossP") return true;
    return this.phase === "rally" && this.lastHitter === "A" && this.receiverReady;
  }

  /* ------------------------------------------------------------------ */
  /*  Physics events → rules                                             */
  /* ------------------------------------------------------------------ */
  private onPhys(e: PhysEvent) {
    const dist = e.pos.distanceTo(this.camera.position);
    if (e.type === "table") {
      this.sound.table(e.speed, e.pos.x, dist);
      this.flashAt(e.pos, 0.6);
      if (this.phase !== "rally") return;
      const hitter = this.lastHitter;
      const recv = other(hitter);
      if (this.isServe) {
        if (this.serveBounces === 0) {
          if (e.side === hitter) this.serveBounces = 1;
          else this.fault(hitter, "发球须先落在本方台面");
        } else if (this.serveBounces === 1) {
          if (e.side === recv) {
            if (this.serveNet) {
              this.let();
              return;
            }
            this.serveBounces = 2;
            this.isServe = false;
            this.setReceiverReady();
          } else this.fault(hitter, "发球失误");
        }
      } else if (!this.receiverReady) {
        if (e.side === recv) this.setReceiverReady();
        else this.fault(hitter, hitter === "P" ? "落在本方台面" : "对手回球失误");
      } else {
        this.point(hitter, recv === "P" ? "未能回球" : "对手未能回球", true);
      }
    } else if (e.type === "net") {
      this.sound.net(e.pos.x);
      if (this.phase === "rally") {
        if (this.isServe) this.serveNet = true;
        if (e.cord) this.emit({ type: "toast", text: "擦网", tone: "info" });
      }
    } else if (e.type === "floor") {
      this.sound.floor(e.speed, e.pos.x, dist);
      if (this.phase === "rally") this.onOut();
    }
  }

  private onOut() {
    if (this.phase !== "rally") return;
    const hitter = this.lastHitter;
    if (this.receiverReady) this.point(hitter, hitter === "P" ? "对手未能回球" : "未能回球", true);
    else if (this.serveBounces === 1 && this.isServe) this.fault(hitter, "发球出界");
    else this.fault(hitter, this.netFault() ? "下网" : "出界");
  }

  private netFault() {
    return Math.abs(this.ball.p.z) < 0.5 && this.ball.v.length() < 2;
  }

  private setReceiverReady() {
    this.receiverReady = true;
    const recv = other(this.lastHitter);
    if (recv === "A") this.planAI(true);
    else this.planPlayerAssist(true);
  }

  private fault(by: Side, reason: string) {
    if (by === "P") this.stats.errors++;
    this.point(other(by), reason, false);
  }

  private let() {
    this.phase = "dead";
    this.phaseT = 0.6;
    this.emit({ type: "toast", text: "擦网重发", sub: "LET", tone: "info" });
  }

  private point(winner: Side, reason: string, winnerShot: boolean) {
    if (this.phase === "dead" || this.phase === "over") return;
    this.phase = "dead";
    this.phaseT = 0;
    this.aiWillHit = false;
    const wi = winner === "P" ? 0 : 1;
    this.points[wi]++;
    this.stats.longestRally = Math.max(this.stats.longestRally, this.rallyHits);
    if (winner === "P") {
      this.stats.pointsWon++;
      if (winnerShot) {
        this.stats.winners++;
        if (this.rallyHits === 1 && this.lastHitter === "P") this.stats.aces++;
      }
    } else this.stats.pointsLost++;

    const level = clamp(0.35 + this.rallyHits * 0.07, 0.35, 1);
    if (winner === "P") this.sound.applause(level);
    else this.sound.applause(level * 0.45);

    const [p, a] = this.points;
    const gameOver = (p >= 11 || a >= 11) && Math.abs(p - a) >= 2;
    if (gameOver) {
      this.games[wi]++;
      this.gameScores.push([p, a]);
      const need = Math.floor(this.settings.bestOf / 2) + 1;
      const matchOver = this.games[wi] >= need;
      if (matchOver) {
        this.phase = "over";
        const won = winner === "P";
        this.emit({ type: "toast", text: won ? "比赛胜利!" : "比赛结束", sub: `${this.games[0]} : ${this.games[1]}`, tone: won ? "gold" : "bad" });
        this.sound.say(won ? "比赛结束，你赢了" : "比赛结束");
        if (won) this.slowmo = 0.8;
        this.emitHud();
        setTimeout(() => {
          if (this.disposed) return;
          this.emit({
            type: "end",
            stats: { won, games: [...this.games] as [number, number], gameScores: [...this.gameScores], ...this.stats },
          });
        }, 2600);
        return;
      }
      this.emit({
        type: "toast",
        text: winner === "P" ? "赢下本局" : "输掉本局",
        sub: `第 ${this.gameScores.length} 局 ${p} : ${a}`,
        tone: winner === "P" ? "gold" : "bad",
      });
      this.sound.say(`第${this.gameScores.length}局结束，${p}比${a}`);
      this.points = [0, 0];
      this.firstServer = other(this.firstServer);
      this.phaseT = -1.2;
    } else {
      this.emit({
        type: "toast",
        text: winner === "P" ? (winnerShot ? "得分!" : "得分") : "失分",
        sub: reason,
        tone: winner === "P" ? "good" : "bad",
      });
      const np = this.points;
      let special = "";
      const srv = this.server();
      const si = srv === "P" ? 0 : 1;
      if ((np[0] >= 10 || np[1] >= 10) && np[0] !== np[1]) special = np[0] > np[1] ? "局点" : "对手局点";
      this.announce = `${np[si]}比${np[1 - si]}`;
      this.sound.say(special && np[0] > np[1] ? `${this.announce}，局点` : this.announce);
    }
    this.hintShown++;
    this.emitHud();
  }

  private emitHud() {
    const [p, a] = this.points;
    let special: string | null = null;
    const need = Math.floor(this.settings.bestOf / 2) + 1;
    if (p >= 10 && p > a) special = this.games[0] === need - 1 ? "赛点" : "局点";
    else if (a >= 10 && a > p) special = this.games[1] === need - 1 ? "对手赛点" : "对手局点";
    else if (p >= 10 && p === a) special = "平分";
    this.screenDirty = true;
    this.emit({
      type: "hud",
      hud: {
        points: [p, a],
        games: [...this.games] as [number, number],
        server: this.server(),
        gameNo: this.gameScores.length + 1,
        rally: this.rallyHits,
        special,
      },
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Player stroke                                                      */
  /* ------------------------------------------------------------------ */
  private spinLabel(w: THREE.Vector3, dirZ: number) {
    const top = -w.x * Math.sign(dirZ) * -1; // >0 = topspin for motion along dirZ
    const side = Math.abs(w.y);
    if (side > Math.abs(top) && side > 60) return "侧旋";
    if (top > 180) return "强烈上旋";
    if (top > 60) return "上旋";
    if (top < -140) return "强烈下旋";
    if (top < -50) return "下旋";
    return "不转";
  }

  private playerHit(px: number) {
    const serve = this.phase === "tossP";
    const sw = this.swipe();
    const vy = sw.vy,
      vx = sw.vx;
    const dx = this.ball.p.x - px;
    const q = clamp(1 - Math.abs(dx) / PLAYER_REACH, 0, 1);
    const pwr = clamp(vy / 4.5, 0, 1.35);
    const p0 = this.ball.p.clone();
    const inW = this.ball.w.clone();
    let label: string | null = null;

    this.paddle.y = this.ball.p.y;
    if (serve) {
      const sp = clamp(pwr, 0.15, 1);
      const tx = clamp(vx * 0.3 + this.paddle.x * 0.25 + gauss() * 0.04 * (1 - q), -0.62, 0.62);
      const tz = -(0.35 + sp * 0.85) + gauss() * 0.05 * (1 - q);
      const back = vy < 0.6;
      const w = new THREE.Vector3(back ? 120 + (0.6 - vy) * 60 : -(60 + sp * 120), -vx * 40, 0);
      const target = new THREE.Vector3(tx, TABLE_Y + R, tz);
      const v = solveServe(p0, target, w, -1, sp);
      v.x += gauss() * 0.08 * (1 - q);
      v.z *= 1 + gauss() * 0.02 * (1 - q);
      this.ball.v.copy(v);
      this.ball.w.copy(w);
      this.isServe = true;
      this.serveBounces = 0;
      this.serveNet = false;
      this.phase = "rally";
      label = back ? "下旋发球" : sp > 0.7 ? "急长发球" : "发球";
    } else {
      let speed: number, tz: number, w: THREE.Vector3;
      let tx = clamp(vx * 0.36 + this.paddle.x * 0.18 - dx * 1.2, -0.74, 0.74);
      const inSpeed = this.ball.v.length();
      const inTop = inW.x / 250; // AI topspin (+) / backspin (-) normalised
      if (vy < -0.9) {
        // chop / push : backspin
        speed = 6.2 + Math.min(2, -vy * 0.4);
        tz = -0.85 - Math.min(0.4, -vy * 0.08);
        w = new THREE.Vector3(150 + Math.min(120, -vy * 30), -vx * 30, 0);
        label = "搓球";
      } else if (pwr < 0.14) {
        // block
        speed = 4.5 + inSpeed * 0.32;
        tz = -0.85 - inTop * 0.45 + gauss() * 0.12;
        w = new THREE.Vector3(-20 - inW.x * 0.25, 0, 0);
        label = "挡球";
      } else {
        speed = 7 + pwr * 15.5;
        tz = -(0.45 + Math.min(pwr, 1) * 0.78) - Math.max(0, pwr - 1.02) * 1.6;
        w = new THREE.Vector3(-(50 + pwr * 250), clamp(-vx * 38, -130, 130), 0);
        // incoming spin not compensated by a weak swing
        tz -= inTop * 0.35 * (1 - Math.min(pwr, 1));
        label = pwr > 1.04 ? "发力过猛" : pwr > 0.85 ? "暴冲!" : pwr > 0.5 ? "弧圈球" : "推挡";
      }
      const errS = (1 - q) * 0.32 + pwr * pwr * 0.04;
      tx += gauss() * errS;
      tz += gauss() * errS * 0.8;
      tx = clamp(tx, -1.1, 1.1);
      const target = new THREE.Vector3(tx, TABLE_Y + R, tz);
      const T = Math.max(0.28, p0.distanceTo(target) / speed);
      const needClear = q > 0.45 && pwr <= 1.04;
      let v: THREE.Vector3;
      if (needClear) v = solveClearShot(p0, target, T, w, 0.02 + (1 - q) * 0.02, 10).v;
      else {
        const s = solveClearShot(p0, target, T, w, -0.03, 3);
        v = s.v;
      }
      // backspin coming in + flat/weak stroke drops into the net
      if (inTop < -0.3 && pwr < 0.35 && vy > -0.9) v.y -= (-inTop - 0.3) * 1.2 * (1 - pwr);
      this.ball.v.copy(v);
      this.ball.w.copy(w);
      if (q > 0.88 && pwr > 0.4 && pwr <= 1.02) label = "完美击球";
    }

    this.lastHitter = "P";
    this.receiverReady = false;
    this.rallyHits++;
    this.sinceHit = 0;
    this.follow = 1;
    this.lastSwing = pwr;
    const kmh = Math.round(this.ball.v.length() * 3.6);
    this.stats.fastest = Math.max(this.stats.fastest, kmh);
    this.sound.paddle(this.ball.v.length(), p0.x, 0.6);
    this.flashAt(p0, 1);
    this.shake = Math.min(0.012, 0.002 + pwr * 0.007);
    if (this.ball.v.length() > 21) this.slowmo = 0.55;
    try {
      navigator.vibrate?.(pwr > 0.8 ? 28 : 14);
    } catch {
      /* noop */
    }
    this.emit({ type: "shot", speed: kmh, spin: this.spinLabel(this.ball.w, -1), label });
    this.emit({ type: "hint", text: null });
    this.emitHud();
    this.planAI(false);
  }

  private planPlayerAssist(bounced: boolean) {
    // predicted trajectory used to auto-adjust paddle height
    const b = cloneBall(this.ball);
    this.predPts.length = 0;
    this.predBounceIdx = bounced ? 0 : -1;
    const ev: PhysEvent[] = [];
    for (let i = 0; i < 360; i++) {
      ev.length = 0;
      stepBall(b, DT, ev);
      for (const e of ev) if (e.type === "table" && e.side === "P" && this.predBounceIdx < 0) this.predBounceIdx = i;
      if (i % 2 === 0) this.predPts.push(b.p.clone());
      if (b.p.y < 0.2) break;
    }
    if (this.predBounceIdx > 0) this.predBounceIdx = Math.floor(this.predBounceIdx / 2);
  }

  private updatePaddleHeight(dt: number) {
    let target = TABLE_Y + 0.24;
    if (this.phase === "tossP" || this.phase === "serveP") target = this.phase === "tossP" ? this.ball.p.y : TABLE_Y + 0.16;
    else if (this.phase === "rally" && this.lastHitter === "A" && this.predBounceIdx >= 0) {
      for (let i = this.predBounceIdx; i < this.predPts.length; i++) {
        if (this.predPts[i].z >= this.paddle.z) {
          target = clamp(this.predPts[i].y, TABLE_Y + 0.02, TABLE_Y + 0.75);
          break;
        }
      }
    }
    const k = this.phase === "tossP" ? 1 : 1 - Math.exp(-dt * 12);
    this.paddle.y = lerp(this.paddle.y, target, k);
  }

  /* ------------------------------------------------------------------ */
  /*  AI                                                                 */
  /* ------------------------------------------------------------------ */
  private planAI(bounced: boolean) {
    const d = DIFF[this.settings.difficulty];
    const hitZ = rand(1.45, 1.75);
    const pred = predictHittable(this.ball, "A", hitZ, bounced);
    if (!bounced) this.aiReact = d.reaction * rand(0.8, 1.3) + clamp((this.ball.v.length() - 12) * 0.006, 0, 0.08);
    if (!pred || pred.out) {
      this.aiWillHit = false;
      // a "watching" move towards the ball line
      this.aiTarget.set(clamp(this.ball.p.x * 0.6, -1, 1), TABLE_Y + 0.3, -1.8);
      return;
    }
    this.aiWillHit = true;
    this.aiTarget.set(clamp(pred.pos.x, -1.4, 1.4), clamp(pred.pos.y, TABLE_Y + 0.03, TABLE_Y + 0.9), clamp(pred.pos.z, -2.4, -1.35));
  }

  private updateAI(dt: number) {
    const d = DIFF[this.settings.difficulty];
    if (this.phase === "serveA" || this.phase === "tossA") {
      const t = this.phase === "tossA" ? new THREE.Vector3(this.ball.p.x - 0.01, Math.max(TABLE_Y + 0.1, this.ball.p.y), -1.62 - 0.03) : this.aiTarget;
      this.ai.lerp(t, 1 - Math.exp(-dt * 6));
      return;
    }
    if (this.phase !== "rally" || this.lastHitter === "A") {
      // recover to ready position
      const ready = new THREE.Vector3(clamp(this.ball.p.x * 0.3, -0.4, 0.4), TABLE_Y + 0.28, -1.8);
      if (this.phase === "rally" && this.lastHitter === "A") this.ai.lerp(ready, 1 - Math.exp(-dt * 2.5));
      else if (this.phase !== "rally") this.ai.lerp(ready, 1 - Math.exp(-dt * 2));
      return;
    }
    if (this.aiReact > 0) {
      this.aiReact -= dt;
      return;
    }
    const to = new THREE.Vector3().subVectors(this.aiTarget, this.ai);
    const dist = to.length();
    const maxStep = d.speed * dt;
    if (dist > 1e-4) {
      const step = Math.min(dist, maxStep, dist * (1 - Math.exp(-dt * 16)) + maxStep * 0.3);
      this.ai.addScaledVector(to.normalize(), Math.min(step, dist));
    }
  }

  private aiHit() {
    const d = DIFF[this.settings.difficulty];
    const p0 = this.ball.p.clone();
    const inSpeed = this.ball.v.length();
    const inW = this.ball.w.clone();
    let pErr = d.err + Math.max(0, inSpeed - 11) * 0.014 + Math.max(0, Math.abs(p0.x) - 0.65) * 0.25 + Math.abs(inW.y) / 2500;
    pErr += Math.max(0, -inW.x - 150) / 2000; // heavy player topspin
    pErr = clamp(pErr, 0, 0.6);
    const err = Math.random() < pErr;
    const high = p0.y > TABLE_Y + 0.42;
    const low = p0.y < TABLE_Y + 0.14;
    const [s0, s1] = d.shot;
    let speed = rand(s0, s1);
    let w: THREE.Vector3;
    let tz = rand(0.55, 1.2);
    if (high && Math.random() < 0.7) {
      speed = s1 + rand(2, 5);
      w = new THREE.Vector3(rand(60, 140), rand(-30, 30), 0);
    } else if (low && Math.random() < 0.45) {
      speed = rand(5.5, 7.5);
      w = new THREE.Vector3(-rand(100, 200), rand(-40, 40), 0);
      tz = rand(0.6, 1.15);
    } else {
      w = new THREE.Vector3(rand(0.4, 1) * d.spin, rand(-50, 50), 0);
    }
    const px = this.paddle.x;
    let tx = Math.random() < d.aim ? -Math.sign(px || 1) * rand(0.25, 0.68) : rand(-0.6, 0.6);
    let minClear = 0.03;
    if (err) {
      const r = Math.random();
      if (r < 0.4) tz = rand(1.48, 1.8);
      else if (r < 0.75) tx = Math.sign(tx || 1) * rand(0.82, 1.0);
      else {
        tz = rand(0.1, 0.3);
        minClear = -0.06;
        speed *= 1.25;
      }
    }
    const target = new THREE.Vector3(tx, TABLE_Y + R, tz);
    const T = Math.max(0.3, p0.distanceTo(target) / speed);
    const sol = minClear > 0 ? solveClearShot(p0, target, T, w, minClear, 10) : solveShot(p0, target, T, w);
    const v = sol.v;
    v.x += gauss() * 0.06;
    this.ball.v.copy(v);
    this.ball.w.copy(w);
    this.lastHitter = "A";
    this.receiverReady = false;
    this.aiWillHit = false;
    this.rallyHits++;
    this.sinceHit = 0;
    this.aiFollow = 1;
    this.sound.paddle(v.length(), p0.x, p0.distanceTo(this.camera.position));
    this.flashAt(p0, 0.7);
    this.emitHud();
    this.planPlayerAssist(false);
  }

  private aiServe() {
    const d = DIFF[this.settings.difficulty];
    const p0 = this.ball.p.clone();
    const kind = Math.random();
    let w: THREE.Vector3;
    let tz: number;
    let power: number;
    if (kind < 0.45) {
      w = new THREE.Vector3(-rand(0.5, 1) * d.serveSpin, rand(-60, 60), 0);
      tz = rand(0.35, 0.75);
      power = 0.35;
    } else if (kind < 0.75) {
      w = new THREE.Vector3(rand(0.3, 0.8) * d.serveSpin, rand(-40, 40), 0);
      tz = rand(0.9, 1.25);
      power = 0.85;
    } else {
      w = new THREE.Vector3(rand(-40, 40), (Math.random() < 0.5 ? -1 : 1) * rand(0.5, 1) * d.serveSpin, 0);
      tz = rand(0.5, 1.1);
      power = 0.6;
    }
    let tx = rand(-0.55, 0.55);
    if (Math.random() < d.err * 0.25) tz = 1.55;
    if (Math.random() < 0.02) tx = 0.9;
    const v = solveServe(p0, new THREE.Vector3(tx, TABLE_Y + R, tz), w, 1, power);
    this.ball.v.copy(v);
    this.ball.w.copy(w);
    this.phase = "rally";
    this.isServe = true;
    this.serveBounces = 0;
    this.serveNet = false;
    this.lastHitter = "A";
    this.receiverReady = false;
    this.rallyHits = 1;
    this.sinceHit = 0;
    this.aiFollow = 1;
    this.sound.paddle(v.length(), p0.x, p0.distanceTo(this.camera.position));
    this.planPlayerAssist(false);
    this.emitHud();
  }

  /* ------------------------------------------------------------------ */
  /*  Visuals                                                            */
  /* ------------------------------------------------------------------ */
  private flashAt(p: THREE.Vector3, k: number) {
    this.world.flash.position.copy(p);
    this.flashT = 0.12 * k;
    this.world.ring.position.set(p.x, TABLE_Y + 0.0015, p.z);
    if (Math.abs(p.x) < HALF_W && Math.abs(p.z) < HALF_L && p.y < TABLE_Y + 0.05) this.ringT = 0.3;
  }

  private updateVisuals(dt: number) {
    const W = this.world;
    const b = this.ball;
    // ball
    W.ball.position.copy(b.p);
    const wl = b.w.length();
    if (wl > 1e-3 && dt > 0) {
      const q = new THREE.Quaternion().setFromAxisAngle(b.w.clone().divideScalar(wl), wl * dt * this.timeScale);
      W.ball.quaternion.premultiply(q);
    }
    // blob shadow
    const over = Math.abs(b.p.x) < HALF_W && Math.abs(b.p.z) < HALF_L && b.p.y > TABLE_Y - 0.01;
    const baseY = over ? TABLE_Y + 0.0012 : 0.0015;
    const hgt = Math.max(0, b.p.y - baseY);
    W.blob.position.set(b.p.x, baseY, b.p.z);
    W.blob.scale.setScalar(0.045 + hgt * 0.07);
    (W.blob.material as THREE.MeshBasicMaterial).opacity = clamp(0.75 - hgt * 0.8, 0.08, 0.75);

    // trail
    const moving = this.phase === "rally" || this.phase === "dead";
    if (dt > 0) {
      if (moving && b.v.length() > 3) this.trail.unshift(b.p.clone());
      else if (this.trail.length) this.trail.pop();
      if (this.trail.length > 22) this.trail.length = 22;
    }
    this.updateTrail();

    // player paddle pose
    this.follow = Math.max(0, this.follow - dt * 3.2);
    const fh = this.paddle.x > this.camX - 0.04;
    const f = this.follow;
    const swing = this.lastSwing;
    const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), fh ? Math.PI - 0.15 : 0.2);
    const pitch = -0.32 - f * (0.35 + swing * 0.4);
    const qPitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), fh ? pitch : pitch * 0.7);
    const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), fh ? 0.55 + f * 0.3 : 1.05 - f * 0.3);
    const target = qRoll.multiply(qPitch).multiply(qYaw);
    this.paddleQ.slerp(target, 1 - Math.exp(-(dt || 0.016) * 14));
    W.playerPaddle.quaternion.copy(this.paddleQ);
    W.playerPaddle.position.set(this.paddle.x, this.paddle.y + f * 0.08 * swing, this.paddle.z - f * 0.12 * (0.4 + swing));
    // AI paddle pose
    this.aiFollow = Math.max(0, this.aiFollow - dt * 3);
    const afh = this.ai.x < 0.04;
    const aYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), afh ? 0.15 : Math.PI - 0.2);
    const aPitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.3 + this.aiFollow * 0.4);
    const aRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), afh ? 0.55 : 1.0);
    this.aiQ.slerp(aRoll.multiply(aPitch).multiply(aYaw), 1 - Math.exp(-(dt || 0.016) * 10));
    W.aiPaddle.quaternion.copy(this.aiQ);
    W.aiPaddle.position.set(this.ai.x, this.ai.y + this.aiFollow * 0.06, this.ai.z + this.aiFollow * 0.1);
    W.aiBlob.position.set(this.ai.x, 0.002, this.ai.z - 0.2);
    W.aiBlob.scale.setScalar(0.7);
    (W.aiBlob.material as THREE.MeshBasicMaterial).opacity = 0.35;

    // fx
    this.flashT = Math.max(0, this.flashT - dt);
    (W.flash.material as THREE.SpriteMaterial).opacity = clamp(this.flashT * 6, 0, 0.85);
    W.flash.scale.setScalar(0.08 + (0.12 - this.flashT) * 0.6);
    this.ringT = Math.max(0, this.ringT - dt);
    const rk = 1 - this.ringT / 0.3;
    (W.ring.material as THREE.MeshBasicMaterial).opacity = this.ringT > 0 ? (1 - rk) * 0.35 : 0;
    W.ring.scale.setScalar(0.02 + rk * 0.07);

    // camera (first person, subtle body sway following your paddle)
    this.camX = lerp(this.camX, this.paddle.x * 0.32, 1 - Math.exp(-(dt || 0.016) * 3));
    this.shake = Math.max(0, this.shake - dt * 0.05);
    const sx = (Math.random() - 0.5) * this.shake,
      sy = (Math.random() - 0.5) * this.shake;
    const portrait = this.camera.aspect < 1;
    this.camera.position.set(this.camX + sx, (portrait ? 1.56 : 1.42) + sy, portrait ? 3.15 : 2.85);
    const lookX = this.camX * 0.35 + clamp(b.p.x, -1, 1) * 0.06;
    this.camera.lookAt(lookX, portrait ? 0.74 : 0.8, -0.7);
  }

  private updateTrail() {
    const pos = this.trailGeo.attributes.position as THREE.BufferAttribute;
    const al = this.trailGeo.attributes.alpha as THREE.BufferAttribute;
    const N = 22;
    const cam = this.camera.position;
    const tmp = new THREE.Vector3();
    const side = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const p = this.trail[Math.min(i, this.trail.length - 1)] ?? this.ball.p;
      const pn = this.trail[Math.min(i + 1, this.trail.length - 1)] ?? p;
      tmp.subVectors(p, pn);
      if (tmp.lengthSq() < 1e-8) tmp.set(0, 0, 1);
      side.subVectors(cam, p).cross(tmp).normalize();
      const k = 1 - i / (N - 1);
      const wdt = R * 0.85 * k;
      pos.setXYZ(i * 2, p.x + side.x * wdt, p.y + side.y * wdt, p.z + side.z * wdt);
      pos.setXYZ(i * 2 + 1, p.x - side.x * wdt, p.y - side.y * wdt, p.z - side.z * wdt);
      const a = i < this.trail.length ? k * k * 0.32 : 0;
      al.setX(i * 2, a);
      al.setX(i * 2 + 1, a);
    }
    pos.needsUpdate = true;
    al.needsUpdate = true;
  }

  private drawScreen() {
    this.screenDirty = false;
    const { ctx, canvas, tex } = this.world.screen;
    const W = canvas.width,
      H = canvas.height;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#04122b");
    g.addColorStop(1, "#0a0420");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(0, 0, W, 8);
    ctx.font = "700 30px Arial";
    ctx.fillStyle = "#93c5fd";
    ctx.textAlign = "center";
    ctx.fillText("APEX WORLD TOUR · GRAND FINALS", W / 2, 54);
    const rows: [string, number, number, boolean][] = [
      ["YOU  你", this.games[0], this.points[0], this.server() === "P"],
      [AI_NAMES[this.settings.difficulty], this.games[1], this.points[1], this.server() === "A"],
    ];
    rows.forEach(([name, gm, pt, srv], i) => {
      const y = 140 + i * 110;
      ctx.fillStyle = i === 0 ? "rgba(34,211,238,0.12)" : "rgba(244,63,94,0.12)";
      ctx.fillRect(40, y - 60, W - 80, 92);
      ctx.textAlign = "left";
      ctx.font = "800 54px Arial";
      ctx.fillStyle = "#fff";
      ctx.fillText(name, 80, y + 4);
      if (srv) {
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(60, y - 14, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = "center";
      ctx.font = "700 50px Arial";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(String(gm), W - 260, y + 4);
      ctx.font = "900 78px Arial";
      ctx.fillStyle = i === 0 ? "#22d3ee" : "#fb7185";
      ctx.fillText(String(pt), W - 120, y + 10);
    });
    tex.needsUpdate = true;
  }
}
