/* ============================================================
   NEON REQUIEM // 霓虹安魂曲 — Night City 2077 核心引擎
   全自研 Canvas 渲染管线 · 动态光照 · 斯安威斯坦时空减速
   三类武器切换 · 快速破解电磁脉冲 · 双语本地化集成
   ============================================================ */
import { audio } from "./audio";
import {
  PlayerStats, baseStats, UPGRADES, upgradeCost, HEAL_COST, HEAL_AMOUNT,
  WeaponType, WEAPONS,
} from "./upgrades";
import { Lang, I18N } from "./i18n";

export type GameState = "menu" | "playing" | "shop" | "paused" | "gameover";

export interface ShopChoice { id: string; cost: number; owned: number; maxed: boolean; }

export interface UISnapshot {
  state: GameState;
  lang: Lang;
  wave: number;
  eddies: number;
  score: number;
  kills: number;
  best: number;
  isNewBest: boolean;
  hp: number;
  maxHp: number;
  activeWeapon: WeaponType;
  dashReady: boolean;
  dashFrac: number;
  sandeReady: boolean;
  sandeActive: boolean;
  sandeFrac: number;
  hackReady: boolean;
  hackFrac: number;
  hasSecondHeart: boolean;
  secondHeartUsed: boolean;
  shopChoices: ShopChoice[];
  muted: boolean;
  timeSurvived: number;
}

type EnemyKind = "stalker" | "drone" | "gunner" | "brute" | "boss";

interface Enemy {
  kind: EnemyKind;
  x: number; y: number; vx: number; vy: number;
  r: number; hp: number; maxHp: number;
  speed: number; touchDmg: number;
  t: number;
  seed: number;
  shootT: number;
  burst: number;
  state: "seek" | "telegraph" | "charge" | "recover";
  stateT: number;
  chargeX: number; chargeY: number;
  hitFlash: number;
  touchCd: number;
  phase: number;
  spawnFade: number;
}

interface Bullet {
  x: number; y: number; vx: number; vy: number;
  r: number; dmg: number; friendly: boolean;
  pierce: number; life: number; crit: boolean;
  hue: string;
  homing?: boolean;
  isRail?: boolean;
  startPos?: { x: number; y: number };
}

interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number;
  color: string; drag: number; glow: boolean;
  spin?: number;
}

interface ShellCasing {
  x: number; y: number; vx: number; vy: number;
  rot: number; vRot: number; life: number;
}

interface ScorchedMark {
  x: number; y: number; r: number; alpha: number;
}

interface SteamVent {
  x: number; y: number; vx: number; vy: number;
  r: number; life: number; maxLife: number;
}

interface FloatText {
  x: number; y: number; vy: number; life: number; text: string; color: string; size: number;
}

interface Pickup {
  x: number; y: number; vx: number; vy: number;
  kind: "eddie" | "health"; value: number; t: number;
}

interface Warning { x: number; y: number; t: number; kind: EnemyKind; }

interface Holo {
  x: number; y: number;
  textZh: string; textEn: string;
  color: string; size: number; seed: number; vertical: boolean;
}

interface RainDrop { x: number; y: number; len: number; spd: number; }

interface Aerodyne {
  x: number; y: number; vx: number; vy: number;
  w: number; h: number; lightAngle: number;
}

const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const dist2 = (ax: number, ay: number, bx: number, by: number) => {
  const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy;
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLORS = {
  cyan: "#00f0ff",
  magenta: "#ff2d78",
  yellow: "#fcee0a",
  green: "#3dff8e",
  orange: "#ff7a1a",
  red: "#ff2e3f",
  purple: "#b44dff",
  electric: "#70d6ff",
};

const ENEMY_COLOR: Record<EnemyKind, string> = {
  stalker: COLORS.magenta,
  drone: COLORS.purple,
  gunner: COLORS.orange,
  brute: COLORS.red,
  boss: COLORS.red,
};

const BEST_KEY = "neon-requiem-best-v1";

export class Engine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private w = 0; private h = 0; private dpr = 1;
  private raf = 0;
  private last = 0;
  private destroyed = false;

  state: GameState = "menu";
  lang: Lang = "zh";
  private onUI: (s: UISnapshot) => void;

  // Player
  private px = 0; private py = 0; private pvx = 0; private pvy = 0;
  private aimX = 0; private aimY = 0;
  private hp = 100;
  private stats: PlayerStats = baseStats();
  private activeWeapon: WeaponType = "smg";
  private fireT = 0;

  // Active abilities
  private dashT = 0;
  private dashCdT = 0;
  private dashDirX = 1; private dashDirY = 0;
  private invulnT = 0;

  private sandeActive = false;
  private sandeT = 0;        // remaining duration
  private sandeCdT = 0;      // cooldown
  private readonly SANDE_DURATION = 3.8;
  private readonly SANDE_COOLDOWN = 13.0;

  private hackCdT = 0;       // quickhack cooldown
  private readonly HACK_COOLDOWN = 9.0;
  private empWaves: { x: number; y: number; r: number; maxR: number; alpha: number }[] = [];

  private microgenT = 0;     // passive microgenerator pulse timer

  private hurtFlash = 0;
  private muzzle = 0;
  private trail: { x: number; y: number; a: number; col?: string }[] = [];

  // World elements
  private enemies: Enemy[] = [];
  private bullets: Bullet[] = [];
  private particles: Particle[] = [];
  private casings: ShellCasing[] = [];
  private scorches: ScorchedMark[] = [];
  private steams: SteamVent[] = [];
  private floats: FloatText[] = [];
  private pickups: Pickup[] = [];
  private warnings: Warning[] = [];
  private holos: Holo[] = [];
  private rain: RainDrop[] = [];
  private aerodyne: Aerodyne | null = null;
  private aerodyneTimer = 8;
  private floor: HTMLCanvasElement | null = null;

  // Progression
  wave = 0;
  eddies = 0;
  score = 0;
  kills = 0;
  best = 0;
  isNewBest = false;
  timeSurvived = 0;
  private owned: Record<string, number> = {};
  private shopChoices: string[] = [];
  private spawnQueue: EnemyKind[] = [];
  private spawnT = 0;
  private combo = 0;
  private comboT = 0;
  private bannerT = 0;
  private bannerText = "";
  private bannerSub = "";
  private waveClearT = -1;

  // FX & camera
  private shake = 0;
  private shakeX = 0; private shakeY = 0;
  private hitstop = 0;
  private timeScale = 1;
  private globalT = 0;
  private flashT = 0;

  // Input
  private keys = new Set<string>();
  private mouseX = 0; private mouseY = 0;
  private mouseDown = false;
  private moveStick: { id: number; ox: number; oy: number; x: number; y: number } | null = null;
  private aimStick: { id: number; ox: number; oy: number; x: number; y: number } | null = null;
  isTouch = false;

  constructor(canvas: HTMLCanvasElement, onUI: (s: UISnapshot) => void, initialLang: Lang = "zh") {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.onUI = onUI;
    this.lang = initialLang;
    try { this.best = Number(localStorage.getItem(BEST_KEY) || 0) || 0; } catch { this.best = 0; }
    this.isTouch = window.matchMedia("(pointer: coarse)").matches;

    this.resize();
    this.px = this.w / 2; this.py = this.h / 2;
    this.aimX = this.w / 2 + 100; this.aimY = this.h / 2;

    window.addEventListener("resize", this.resize);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("wheel", this.onWheel, { passive: true });
    window.addEventListener("blur", this.onBlur);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    this.emit();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("blur", this.onBlur);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointerup", this.onPointerUp);
  }

  /* ---------------- UI Sync & i18n ---------------- */

  setLang(l: Lang) {
    this.lang = l;
    this.emit();
  }

  private t(key: keyof typeof I18N.zh): string {
    return I18N[this.lang][key] || I18N.en[key] || "";
  }

  private emit() {
    const s = this.stats;
    this.onUI({
      state: this.state,
      lang: this.lang,
      wave: this.wave,
      eddies: this.eddies,
      score: this.score,
      kills: this.kills,
      best: this.best,
      isNewBest: this.isNewBest,
      hp: Math.ceil(this.hp),
      maxHp: s.maxHp,
      activeWeapon: this.activeWeapon,
      dashReady: this.dashCdT <= 0 && this.dashT <= 0,
      dashFrac: this.dashCdT <= 0 ? 1 : 1 - this.dashCdT / s.dashCd,
      sandeReady: this.sandeCdT <= 0 && !this.sandeActive,
      sandeActive: this.sandeActive,
      sandeFrac: this.sandeActive ? (this.sandeT / this.SANDE_DURATION) : (this.sandeCdT <= 0 ? 1 : 1 - this.sandeCdT / this.SANDE_COOLDOWN),
      hackReady: this.hackCdT <= 0,
      hackFrac: this.hackCdT <= 0 ? 1 : 1 - this.hackCdT / this.HACK_COOLDOWN,
      hasSecondHeart: s.hasSecondHeart,
      secondHeartUsed: s.secondHeartUsed,
      shopChoices: this.shopChoices.map((id) => {
        const u = UPGRADES.find((x) => x.id === id)!;
        const own = this.owned[id] || 0;
        return { id, cost: upgradeCost(u, own), owned: own, maxed: u.max > 0 && own >= u.max };
      }),
      muted: audio.muted,
      timeSurvived: this.timeSurvived,
    });
  }

  /* ---------------- Public Game Controls ---------------- */

  startGame() {
    audio.init();
    this.resetRun();
    this.state = "playing";
    this.startWave(1);
    this.emit();
  }

  restart() { this.startGame(); }

  togglePause() {
    if (this.state === "playing") {
      this.state = "paused";
      audio.suspend();
      this.emit();
    } else if (this.state === "paused") {
      this.state = "playing";
      audio.resume();
      this.emit();
    }
  }

  resumeGame() { if (this.state === "paused") this.togglePause(); }

  toMenu() {
    this.state = "menu";
    if (this.sandeActive) {
      this.sandeActive = false;
      audio.setSandevistan(false);
    }
    audio.resume();
    this.emit();
  }

  toggleMute() {
    audio.init();
    audio.setMuted(!audio.muted);
    this.emit();
  }

  setWeapon(w: WeaponType) {
    if (this.activeWeapon === w) return;
    this.activeWeapon = w;
    this.fireT = 0.08;
    audio.switchWeapon();
    this.addFloat(this.px, this.py - 30, WEAPONS[w].type.toUpperCase(), WEAPONS[w].color, 14);
    this.emit();
  }

  cycleWeapon(dir = 1) {
    const list: WeaponType[] = ["smg", "shotgun", "railgun"];
    const idx = list.indexOf(this.activeWeapon);
    const next = list[(idx + dir + list.length) % list.length];
    this.setWeapon(next);
  }

  /* ---------------- Cyberware Abilities ---------------- */

  tryDash() {
    if (this.state !== "playing" || this.dashCdT > 0 || this.dashT > 0) return;
    let dx = 0, dy = 0;
    if (this.keys.has("w") || this.keys.has("arrowup")) dy -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) dy += 1;
    if (this.keys.has("a") || this.keys.has("arrowleft")) dx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) dx += 1;
    if (this.moveStick) { dx = this.moveStick.x; dy = this.moveStick.y; }
    if (dx === 0 && dy === 0) {
      dx = this.aimX - this.px; dy = this.aimY - this.py;
    }
    const l = Math.hypot(dx, dy) || 1;
    this.dashDirX = dx / l; this.dashDirY = dy / l;
    this.dashT = 0.18;
    this.dashCdT = this.stats.dashCd;
    this.invulnT = Math.max(this.invulnT, 0.28);
    audio.dash();
    this.burst(this.px, this.py, 16, COLORS.cyan, 280, 0.35);
    this.emit();
  }

  trySandevistan() {
    if (this.state !== "playing" || this.sandeCdT > 0 || this.sandeActive) return;
    this.sandeActive = true;
    this.sandeT = this.SANDE_DURATION;
    this.sandeCdT = this.SANDE_COOLDOWN;
    audio.setSandevistan(true);
    this.addShake(8);
    this.flashT = 0.22;
    this.burst(this.px, this.py, 28, COLORS.yellow, 320, 0.5, 3.5);
    this.addFloat(this.px, this.py - 38, "SANDEVISTAN // TIME DILATION", COLORS.yellow, 16);
    this.emit();
  }

  tryQuickhack() {
    if (this.state !== "playing" || this.hackCdT > 0) return;
    this.hackCdT = this.HACK_COOLDOWN;
    audio.quickhack();
    this.addShake(10);
    this.empWaves.push({ x: this.px, y: this.py, r: 10, maxR: 340, alpha: 1.0 });

    // damage & shock nearby enemies
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - this.px, e.y - this.py);
      if (d < 340) {
        const falloff = 1 - d / 380;
        const dmg = Math.round((55 + this.stats.damageMult * 20) * falloff);
        this.damageEnemy(e, dmg, true, e.x, e.y);
        // interrupt & push
        const ux = (e.x - this.px) / (d || 1), uy = (e.y - this.py) / (d || 1);
        e.vx += ux * 280; e.vy += uy * 280;
        e.hitFlash = 0.25;
        this.burst(e.x, e.y, 10, COLORS.electric, 240, 0.4, 3);
      }
    }
    this.addFloat(this.px, this.py - 34, "SHORT CIRCUIT // EMP", COLORS.electric, 16);
    this.emit();
  }

  buy(id: string) {
    const u = UPGRADES.find((x) => x.id === id);
    if (!u || this.state !== "shop") return;
    const own = this.owned[id] || 0;
    if (u.max > 0 && own >= u.max) { audio.deny(); return; }
    const cost = upgradeCost(u, own);
    if (this.eddies < cost) { audio.deny(); return; }
    this.eddies -= cost;
    this.owned[id] = own + 1;
    const oldMax = this.stats.maxHp;
    u.apply(this.stats);
    if (this.stats.maxHp > oldMax) this.hp += this.stats.maxHp - oldMax;
    audio.buy();
    this.emit();
  }

  buyHeal() {
    if (this.state !== "shop") return;
    if (this.eddies < HEAL_COST || this.hp >= this.stats.maxHp) { audio.deny(); return; }
    this.eddies -= HEAL_COST;
    this.hp = Math.min(this.stats.maxHp, this.hp + HEAL_AMOUNT);
    audio.heal();
    this.emit();
  }

  deploy() {
    if (this.state !== "shop") return;
    audio.click();
    this.state = "playing";
    this.startWave(this.wave + 1);
    this.emit();
  }

  /* ---------------- Run & Waves ---------------- */

  private resetRun() {
    this.stats = baseStats();
    this.hp = this.stats.maxHp;
    this.activeWeapon = "smg";
    this.px = this.w / 2; this.py = this.h * 0.6;
    this.pvx = 0; this.pvy = 0;
    this.enemies = []; this.bullets = []; this.particles = [];
    this.casings = []; this.scorches = []; this.steams = [];
    this.floats = []; this.pickups = []; this.warnings = [];
    this.spawnQueue = []; this.owned = {}; this.shopChoices = [];
    this.empWaves = [];
    this.eddies = 0; this.score = 0; this.kills = 0; this.wave = 0;
    this.combo = 0; this.comboT = 0;
    this.dashT = 0; this.dashCdT = 0; this.invulnT = 1;
    this.sandeActive = false; this.sandeT = 0; this.sandeCdT = 0;
    this.hackCdT = 0;
    this.hurtFlash = 0; this.shake = 0; this.hitstop = 0;
    this.isNewBest = false; this.timeSurvived = 0;
    this.waveClearT = -1; this.trail = [];
    audio.setSandevistan(false);
  }

  private startWave(n: number) {
    this.wave = n;
    this.waveClearT = -1;
    const q: EnemyKind[] = [];
    const stalkers = 4 + Math.floor(n * 1.8);
    for (let i = 0; i < stalkers; i++) q.push("stalker");
    if (n >= 2) for (let i = 0; i < Math.floor(n * 1.2); i++) q.push("drone");
    if (n >= 3) for (let i = 0; i < Math.floor((n - 1) * 0.85); i++) q.push("gunner");
    if (n >= 4) for (let i = 0; i < Math.floor((n - 2) * 0.6); i++) q.push("brute");

    for (let i = q.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [q[i], q[j]] = [q[j], q[i]];
    }
    if (n % 5 === 0) q.unshift("boss");
    this.spawnQueue = q;
    this.spawnT = 1.3;
    const bossWave = n % 5 === 0;

    if (bossWave) {
      this.bannerText = this.lang === "zh" ? "⚠ 暴恐机动队「曼提柯尔」空降拦截" : "⚠ MAXTAC MANTICORE INBOUND";
      this.bannerSub = this.lang === "zh" ? "最高威胁等级 — 逮捕或击毙，不死不休" : "MAXIMUM THREAT LEVEL — SURVIVE OR DIE";
      audio.bossRoar();
    } else {
      this.bannerText = this.lang === "zh" ? `第 ${String(n).padStart(2, "0")} 波次` : `WAVE ${String(n).padStart(2, "0")}`;
      this.bannerSub = this.lang === "zh" ? "荒坂清道夫巡逻逼近 — 夜之城不眠" : "HOSTILES INBOUND — NIGHT CITY NEVER SLEEPS";
      audio.waveStart();
    }
    this.bannerT = 2.4;
  }

  private rollShop() {
    const pool = UPGRADES.filter((u) => {
      const own = this.owned[u.id] || 0;
      return u.max === 0 || own < u.max;
    });
    const picks: string[] = [];
    const copy = [...pool];
    while (picks.length < 3 && copy.length) {
      const i = Math.floor(Math.random() * copy.length);
      picks.push(copy[i].id);
      copy.splice(i, 1);
    }
    this.shopChoices = picks;
  }

  private edgeSpawn(): { x: number; y: number } {
    const side = Math.floor(Math.random() * 4);
    const m = 46;
    if (side === 0) return { x: rand(m, this.w - m), y: m };
    if (side === 1) return { x: rand(m, this.w - m), y: this.h - m };
    if (side === 2) return { x: m, y: rand(90, this.h - m) };
    return { x: this.w - m, y: rand(90, this.h - m) };
  }

  private spawnEnemy(kind: EnemyKind, x: number, y: number) {
    const n = this.wave;
    const hpScale = 1 + (n - 1) * 0.16;
    const base: Record<EnemyKind, Partial<Enemy>> = {
      stalker: { r: 13, hp: 28 * hpScale, speed: rand(118, 155) + n * 4, touchDmg: 12 },
      drone: { r: 12, hp: 22 * hpScale, speed: rand(90, 118), touchDmg: 8 },
      gunner: { r: 16, hp: 55 * hpScale, speed: rand(65, 88), touchDmg: 12 },
      brute: { r: 26, hp: 180 * hpScale, speed: rand(55, 72), touchDmg: 24 },
      boss: { r: 52, hp: (800 + n * 140) * (1 + (n / 5 - 1) * 0.35), speed: 44, touchDmg: 30 },
    };
    const b = base[kind];
    this.enemies.push({
      kind, x, y, vx: 0, vy: 0,
      r: b.r!, hp: b.hp!, maxHp: b.hp!, speed: b.speed!, touchDmg: b.touchDmg!,
      t: 0, seed: Math.random() * 1000,
      shootT: rand(1, 2.3), burst: 0,
      state: "seek", stateT: 0, chargeX: 0, chargeY: 0,
      hitFlash: 0, touchCd: 0, phase: 0, spawnFade: 0,
    });
    this.burst(x, y, 12, ENEMY_COLOR[kind], 180, 0.4);
  }

  /* ---------------- Input Handlers ---------------- */

  private onKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
    this.keys.add(k);

    if (k === "escape" || k === "p") {
      if (this.state === "playing" || this.state === "paused") this.togglePause();
    }
    if ((k === " " || k === "shift") && this.state === "playing") this.tryDash();
    if (k === "e" && this.state === "playing") this.trySandevistan();
    if (k === "q" && this.state === "playing") this.tryQuickhack();
    if (k === "1") this.setWeapon("smg");
    if (k === "2") this.setWeapon("shotgun");
    if (k === "3") this.setWeapon("railgun");
    if (k === "m") this.toggleMute();
    if (k === "l") this.setLang(this.lang === "zh" ? "en" : "zh");

    if (k === "enter") {
      if (this.state === "menu") this.startGame();
      else if (this.state === "gameover") this.restart();
      else if (this.state === "shop") this.deploy();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.key.toLowerCase()); };

  private onWheel = (e: WheelEvent) => {
    if (this.state === "playing") {
      this.cycleWeapon(e.deltaY > 0 ? 1 : -1);
    }
  };

  private onBlur = () => {
    this.keys.clear(); this.mouseDown = false;
    if (this.state === "playing") this.togglePause();
  };

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    if (e.pointerType === "touch") {
      if (this.moveStick && e.pointerId === this.moveStick.id) {
        this.moveStick.x = clamp((x - this.moveStick.ox) / 52, -1, 1);
        this.moveStick.y = clamp((y - this.moveStick.oy) / 52, -1, 1);
      } else if (this.aimStick && e.pointerId === this.aimStick.id) {
        this.aimStick.x = clamp((x - this.aimStick.ox) / 52, -1, 1);
        this.aimStick.y = clamp((y - this.aimStick.oy) / 52, -1, 1);
      }
    } else {
      this.mouseX = x; this.mouseY = y;
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    if (e.pointerType === "touch") {
      this.isTouch = true;
      if (x < this.w / 2 && !this.moveStick) {
        this.moveStick = { id: e.pointerId, ox: x, oy: y, x: 0, y: 0 };
      } else if (!this.aimStick) {
        this.aimStick = { id: e.pointerId, ox: x, oy: y, x: 0, y: 0 };
      }
    } else {
      this.mouseDown = true;
      this.mouseX = x; this.mouseY = y;
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.moveStick && e.pointerId === this.moveStick.id) this.moveStick = null;
    if (this.aimStick && e.pointerId === this.aimStick.id) this.aimStick = null;
    if (e.pointerType !== "touch") this.mouseDown = false;
  };

  /* ---------------- Resize & Pre-render ---------------- */

  private resize = () => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.canvas.style.width = this.w + "px";
    this.canvas.style.height = this.h + "px";
    this.buildFloor();
    this.buildAtmosphere();
    this.px = clamp(this.px, 40, this.w - 40);
    this.py = clamp(this.py, 90, this.h - 40);
  };

  private buildFloor() {
    const f = document.createElement("canvas");
    f.width = Math.max(2, Math.floor(this.w * this.dpr));
    f.height = Math.max(2, Math.floor(this.h * this.dpr));
    const c = f.getContext("2d")!;
    c.scale(this.dpr, this.dpr);
    const w = this.w, h = this.h;
    const rng = mulberry32(20771);

    // asphalt base
    const bg = c.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#08070f");
    bg.addColorStop(0.5, "#0a0913");
    bg.addColorStop(1, "#060510");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // asphalt speckle
    for (let i = 0; i < (w * h) / 850; i++) {
      const v = rng();
      c.fillStyle = v > 0.5 ? "rgba(255,255,255,0.024)" : "rgba(0,0,0,0.26)";
      c.fillRect(rng() * w, rng() * h, 1.4, 1.4);
    }

    // wet neon light pools on rain-soaked asphalt
    const pools = [
      { x: w * 0.16, y: h * 0.24, r: Math.min(w, h) * 0.45, col: "rgba(255,45,120,0.08)" },
      { x: w * 0.85, y: h * 0.7, r: Math.min(w, h) * 0.52, col: "rgba(0,240,255,0.07)" },
      { x: w * 0.6, y: h * 0.15, r: Math.min(w, h) * 0.36, col: "rgba(180,77,255,0.065)" },
      { x: w * 0.3, y: h * 0.85, r: Math.min(w, h) * 0.4, col: "rgba(252,238,10,0.04)" },
    ];
    for (const p of pools) {
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, p.col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }

    // tactical grid lines
    const grid = 64;
    c.strokeStyle = "rgba(0,240,255,0.045)";
    c.lineWidth = 1;
    c.beginPath();
    for (let x = 0; x <= w; x += grid) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = 0; y <= h; y += grid) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
    // major grid
    c.strokeStyle = "rgba(0,240,255,0.08)";
    c.beginPath();
    for (let x = 0; x <= w; x += grid * 4) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = 0; y <= h; y += grid * 4) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();

    // diagonal street lane markings
    c.save();
    c.translate(w * 0.5, h * 0.5);
    c.rotate(-0.32);
    c.strokeStyle = "rgba(252,238,10,0.13)";
    c.lineWidth = 4;
    c.setLineDash([34, 30]);
    c.beginPath();
    c.moveTo(-w, -h * 0.18); c.lineTo(w, -h * 0.18);
    c.moveTo(-w, h * 0.26); c.lineTo(w, h * 0.26);
    c.stroke();
    c.setLineDash([]);
    c.restore();

    // manhole with high-tech cyan ring
    const mh = { x: w * 0.72, y: h * 0.38 };
    c.strokeStyle = "rgba(0,240,255,0.2)";
    c.lineWidth = 2;
    c.beginPath(); c.arc(mh.x, mh.y, 28, 0, TAU); c.stroke();
    c.beginPath(); c.arc(mh.x, mh.y, 18, 0, TAU); c.stroke();

    // graffiti decals
    const tags = ["荒坂 ARASAKA", "夜之城 2077", "REQUIEM", "来生 AFTERLIFE", "神舆 MIKOSHI", "歌舞伎町", "SOLO 77"];
    c.textAlign = "center";
    for (let i = 0; i < 7; i++) {
      const x = rng() * w, y = 100 + rng() * (h - 160);
      c.save();
      c.translate(x, y);
      c.rotate((rng() - 0.5) * 0.9);
      c.font = `700 ${16 + rng() * 24}px Orbitron, Rajdhani, sans-serif`;
      c.fillStyle = ["rgba(255,45,120,0.08)", "rgba(0,240,255,0.08)", "rgba(252,238,10,0.07)", "rgba(180,77,255,0.08)"][Math.floor(rng() * 4)];
      c.fillText(tags[i % tags.length], 0, 0);
      c.restore();
    }

    // arena boundary
    c.strokeStyle = "rgba(255,45,120,0.22)";
    c.lineWidth = 2;
    c.setLineDash([18, 10]);
    c.strokeRect(24, 74, w - 48, h - 98);
    c.setLineDash([]);

    this.floor = f;
  }

  private buildAtmosphere() {
    const rng = mulberry32(9042);
    const ads = [
      { zh: "荒坂 // 永生", en: "ARASAKA // RELIC" },
      { zh: "老维义体诊所", en: "VIKTOR'S CHROME" },
      { zh: "来生酒吧 // 传奇", en: "AFTERLIFE BAR" },
      { zh: "神舆 // 灵魂杀手", en: "MIKOSHI NET" },
      { zh: "丽姿酒吧 // 超梦", en: "LIZZIE'S BD" },
      { zh: "歌舞伎夜市", en: "KABUKI MARKET" },
      { zh: "夜之城轨道交通", en: "NC TRANSIT" },
      { zh: "强尼·银手 // 摇滚", en: "SILVERHAND" },
    ];
    const cols = [COLORS.magenta, COLORS.cyan, COLORS.purple, COLORS.yellow, COLORS.green];
    this.holos = [];
    const count = Math.max(6, Math.floor(this.w / 230));
    for (let i = 0; i < count; i++) {
      const ad = ads[Math.floor(rng() * ads.length)];
      this.holos.push({
        x: 40 + rng() * (this.w - 80),
        y: 100 + rng() * (this.h - 200),
        textZh: ad.zh,
        textEn: ad.en,
        color: cols[Math.floor(rng() * cols.length)],
        size: 16 + rng() * 16,
        seed: rng() * 100,
        vertical: rng() > 0.5,
      });
    }
    this.rain = [];
    const drops = Math.floor(this.w / 10);
    for (let i = 0; i < drops; i++) {
      this.rain.push({ x: Math.random() * this.w, y: Math.random() * this.h, len: rand(10, 24), spd: rand(540, 920) });
    }
  }

  /* ---------------- Particles & Decals ---------------- */

  private burst(x: number, y: number, n: number, color: string, speed: number, life: number, size = 3) {
    if (this.particles.length > 550) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const s = rand(speed * 0.25, speed);
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: rand(life * 0.5, life), maxLife: life,
        size: rand(size * 0.5, size * 1.4), color, drag: 0.9, glow: true,
      });
    }
  }

  private ejectCasing(x: number, y: number, angle: number) {
    if (this.casings.length > 50) this.casings.shift();
    const ejectA = angle + Math.PI / 2 + rand(-0.25, 0.25);
    const spd = rand(120, 220);
    this.casings.push({
      x, y,
      vx: Math.cos(ejectA) * spd,
      vy: Math.sin(ejectA) * spd,
      rot: Math.random() * TAU,
      vRot: rand(-12, 12),
      life: 2.2,
    });
  }

  private addScorch(x: number, y: number, r: number) {
    if (this.scorches.length > 30) this.scorches.shift();
    this.scorches.push({ x, y, r, alpha: 0.7 });
  }

  private addFloat(x: number, y: number, text: string, color: string, size = 15) {
    if (this.floats.length > 60) this.floats.shift();
    this.floats.push({ x: x + rand(-8, 8), y, vy: -55, life: 0.8, text, color, size });
  }

  private addShake(v: number) { this.shake = Math.min(26, this.shake + v); }

  /* ---------------- Combat & Shooting ---------------- */

  private fireWeapon() {
    const s = this.stats;
    const w = WEAPONS[this.activeWeapon];
    const dx = this.aimX - this.px, dy = this.aimY - this.py;
    const baseA = Math.atan2(dy, dx);
    const pellets = w.pellets + (this.activeWeapon === "smg" ? s.bonusPellets : Math.floor(s.bonusPellets * 0.5));
    const crit = Math.random() < s.crit;
    const dmg = w.damage * s.damageMult * (crit ? 2.5 : 1);
    const pierce = w.pierce + s.bonusPierce;

    if (this.activeWeapon === "smg") {
      audio.shootSmg();
      this.ejectCasing(this.px, this.py, baseA);
    } else if (this.activeWeapon === "shotgun") {
      audio.shootShotgun();
      this.addShake(7);
      for (let i = 0; i < 2; i++) this.ejectCasing(this.px, this.py, baseA);
    } else {
      audio.shootRailgun();
      this.addShake(10);
    }

    for (let i = 0; i < pellets; i++) {
      const spread = pellets > 1 ? (i - (pellets - 1) / 2) * (w.spread / pellets) : rand(-w.spread, w.spread);
      const a = baseA + spread;
      const spd = w.speed * rand(0.96, 1.04);
      this.bullets.push({
        x: this.px + Math.cos(baseA) * 22,
        y: this.py + Math.sin(baseA) * 22,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: this.activeWeapon === "railgun" ? 6 : crit ? 5 : 3.5,
        dmg,
        friendly: true,
        pierce,
        life: w.range,
        crit,
        hue: crit ? COLORS.yellow : w.color,
        homing: w.homing,
        isRail: this.activeWeapon === "railgun",
        startPos: this.activeWeapon === "railgun" ? { x: this.px, y: this.py } : undefined,
      });
    }

    this.muzzle = 0.07;
    // recoil
    this.pvx -= Math.cos(baseA) * (w.knockback * 0.6);
    this.pvy -= Math.sin(baseA) * (w.knockback * 0.6);
  }

  private enemyFire(e: Enemy, angle: number, speed: number, dmg: number, r = 5) {
    this.bullets.push({
      x: e.x + Math.cos(angle) * (e.r + 4),
      y: e.y + Math.sin(angle) * (e.r + 4),
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      r, dmg, friendly: false, pierce: 0, life: 4.5, crit: false,
      hue: e.kind === "drone" ? COLORS.purple : COLORS.orange,
    });
  }

  private damageEnemy(e: Enemy, dmg: number, crit: boolean, bx: number, by: number) {
    e.hp -= dmg;
    e.hitFlash = 0.1;
    if (this.stats.lifesteal > 0) {
      this.hp = Math.min(this.stats.maxHp, this.hp + dmg * this.stats.lifesteal);
    }
    this.burst(bx, by, crit ? 12 : 6, crit ? COLORS.yellow : ENEMY_COLOR[e.kind], crit ? 320 : 200, 0.32, 2.6);
    this.addFloat(e.x, e.y - e.r - 8, String(Math.round(dmg)), crit ? COLORS.yellow : "#e8fbff", crit ? 20 : 13);
    if (crit) audio.crit(); else audio.hit();
    if (e.hp <= 0) this.killEnemy(e);
  }

  killEnemy(e: Enemy) {
    const idx = this.enemies.indexOf(e);
    if (idx === -1) return;
    this.enemies.splice(idx, 1);
    this.kills++;
    this.combo++;
    this.comboT = 3.2;
    const mult = this.comboMult();
    const baseScore = e.kind === "boss" ? 3000 : e.kind === "brute" ? 240 : e.kind === "gunner" ? 140 : e.kind === "drone" ? 110 : 75;
    this.score += Math.round(baseScore * mult);
    const big = e.kind === "boss" || e.kind === "brute";
    audio.explode(big);
    this.burst(e.x, e.y, big ? 50 : 22, ENEMY_COLOR[e.kind], big ? 450 : 310, big ? 0.85 : 0.5, big ? 4.5 : 3);
    this.burst(e.x, e.y, big ? 25 : 10, "#ffffff", big ? 320 : 210, 0.32, 2);
    this.addScorch(e.x, e.y, big ? 45 : 24);
    this.addShake(big ? 18 : 6);
    this.hitstop = Math.max(this.hitstop, big ? 0.14 : 0.05);

    if (e.kind === "boss") {
      this.flashT = 0.3;
      this.addFloat(e.x, e.y, this.lang === "zh" ? "暴恐机动队重甲击破" : "MAXTAC NEUTRALIZED", COLORS.yellow, 26);
    }

    // loot drops
    const eddieValue = Math.round((e.kind === "boss" ? 140 : e.kind === "brute" ? 24 : e.kind === "gunner" ? 15 : 9) * (1 + this.wave * 0.1) * mult);
    const drops = e.kind === "boss" ? 9 : big ? 3 : 1 + (Math.random() < 0.4 ? 1 : 0);
    for (let i = 0; i < drops; i++) {
      const a = Math.random() * TAU;
      this.pickups.push({
        x: e.x, y: e.y, vx: Math.cos(a) * rand(40, 170), vy: Math.sin(a) * rand(40, 170),
        kind: "eddie", value: Math.max(2, Math.round(eddieValue / drops)), t: 0,
      });
    }
    if (Math.random() < (e.kind === "boss" ? 1 : 0.08)) {
      this.pickups.push({ x: e.x + rand(-14, 14), y: e.y + rand(-14, 14), vx: 0, vy: 0, kind: "health", value: 25, t: 0 });
    }
  }

  private comboMult() { return 1 + Math.min(this.combo, 40) * 0.05; }

  private damagePlayer(dmg: number) {
    if (this.invulnT > 0 || this.dashT > 0 || this.state !== "playing") return;
    this.hp -= dmg;
    this.invulnT = 0.55;
    this.hurtFlash = 0.45;
    this.combo = 0; this.comboT = 0;
    this.addShake(14);
    audio.hurt();
    this.burst(this.px, this.py, 18, COLORS.red, 310, 0.45);

    if (this.hp <= 0) {
      // Second Heart check!
      if (this.stats.hasSecondHeart && !this.stats.secondHeartUsed) {
        this.stats.secondHeartUsed = true;
        this.hp = Math.round(this.stats.maxHp * 0.6);
        this.invulnT = 1.8;
        this.flashT = 0.4;
        this.addShake(22);
        audio.secondHeartRevive();
        this.empWaves.push({ x: this.px, y: this.py, r: 10, maxR: 400, alpha: 1.0 });
        for (const e of this.enemies) {
          this.damageEnemy(e, 80, true, e.x, e.y);
        }
        this.addFloat(this.px, this.py - 40, this.lang === "zh" ? "副心脏起搏 // 神经复苏" : "SECOND HEART // DEFIB ACTIVATED", COLORS.green, 22);
        return;
      }

      this.hp = 0;
      this.die();
    }
  }

  die() {
    this.state = "gameover";
    if (this.sandeActive) {
      this.sandeActive = false;
      audio.setSandevistan(false);
    }
    audio.explode(true);
    audio.gameOver();
    this.burst(this.px, this.py, 80, COLORS.cyan, 520, 1.2, 4);
    this.burst(this.px, this.py, 50, COLORS.magenta, 420, 0.95, 3.5);
    this.flashT = 0.45;
    this.addShake(26);
    if (this.score > this.best) {
      this.best = this.score;
      this.isNewBest = true;
      try { localStorage.setItem(BEST_KEY, String(this.best)); } catch { /* file:// */ }
    }
    this.emit();
  }

  /* ---------------- Main Update Loop ---------------- */

  private loop = (now: number) => {
    if (this.destroyed) return;
    this.raf = requestAnimationFrame(this.loop);
    let raw = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.globalT += raw;

    // hitstop easing
    if (this.hitstop > 0) { this.hitstop -= raw; this.timeScale = 0.12; }
    else this.timeScale += (1 - this.timeScale) * Math.min(1, raw * 14);

    // Sandevistan time dilation!
    const worldTimeScale = this.sandeActive ? 0.35 : 1.0;
    const dt = raw * this.timeScale * worldTimeScale;

    if (this.state === "playing") this.update(dt, raw);
    else this.updateAmbient(raw);

    this.draw();
  };

  private updateAmbient(raw: number) {
    this.updateParticles(raw);
    this.updateRain(raw);
    this.updateAtmosphere(raw);
    this.shake *= Math.pow(0.001, raw);
    this.flashT = Math.max(0, this.flashT - raw);
  }

  private update(dt: number, raw: number) {
    this.timeSurvived += raw;
    const s = this.stats;

    /* --- Sandevistan duration & cooldown --- */
    if (this.sandeActive) {
      this.sandeT -= raw; // counts in real-time
      if (this.sandeT <= 0) {
        this.sandeActive = false;
        audio.setSandevistan(false);
        this.addFloat(this.px, this.py - 30, "SANDEVISTAN EXHAUSTED", COLORS.yellow, 13);
      }
    } else if (this.sandeCdT > 0) {
      this.sandeCdT = Math.max(0, this.sandeCdT - raw);
    }
    if (this.hackCdT > 0) {
      this.hackCdT = Math.max(0, this.hackCdT - raw);
    }

    /* --- Player Movement (Full real-time speed, even in Sandevistan) --- */
    let mx = 0, my = 0;
    if (this.keys.has("w") || this.keys.has("arrowup")) my -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) my += 1;
    if (this.keys.has("a") || this.keys.has("arrowleft")) mx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) dx: mx += 1;
    if (this.moveStick) { mx = this.moveStick.x; my = this.moveStick.y; }
    const ml = Math.hypot(mx, my);
    if (ml > 1) { mx /= ml; my /= ml; }

    const speedBoost = this.sandeActive ? 1.35 : 1.0;
    if (this.dashT > 0) {
      this.dashT -= raw;
      this.pvx = this.dashDirX * 1050;
      this.pvy = this.dashDirY * 1050;
      this.trail.push({ x: this.px, y: this.py, a: 0.65, col: COLORS.cyan });
    } else {
      const accel = 2800 * speedBoost;
      this.pvx += mx * accel * raw;
      this.pvy += my * accel * raw;
      const fr = Math.pow(0.0008, raw);
      this.pvx *= fr; this.pvy *= fr;
      const currentSpeed = Math.hypot(this.pvx, this.pvy);
      const maxSpd = s.speed * speedBoost;
      if (currentSpeed > maxSpd) {
        this.pvx = (this.pvx / currentSpeed) * maxSpd;
        this.pvy = (this.pvy / currentSpeed) * maxSpd;
      }
    }
    this.px = clamp(this.px + this.pvx * raw, 36, this.w - 36);
    this.py = clamp(this.py + this.pvy * raw, 86, this.h - 36);

    if (this.sandeActive && Math.random() < 0.6) {
      this.trail.push({ x: this.px, y: this.py, a: 0.5, col: COLORS.yellow });
    }
    this.trail = this.trail.filter((t) => (t.a -= raw * 2.8) > 0);

    this.dashCdT = Math.max(0, this.dashCdT - raw);
    this.invulnT = Math.max(0, this.invulnT - raw);
    this.hurtFlash = Math.max(0, this.hurtFlash - raw);
    this.muzzle = Math.max(0, this.muzzle - raw);
    this.flashT = Math.max(0, this.flashT - raw);

    /* --- Passive Microgenerator: Electric Zaps under 35% HP --- */
    if (s.hasMicrogen && this.hp < s.maxHp * 0.35 && this.enemies.length > 0) {
      this.microgenT -= raw;
      if (this.microgenT <= 0) {
        this.microgenT = 0.35;
        // find closest enemy
        let closest: Enemy | null = null;
        let cDist = 280;
        for (const e of this.enemies) {
          const d = Math.hypot(e.x - this.px, e.y - this.py);
          if (d < cDist) { cDist = d; closest = e; }
        }
        if (closest) {
          audio.microgenShock();
          this.damageEnemy(closest, 18, false, closest.x, closest.y);
          this.empWaves.push({ x: this.px, y: this.py, r: 5, maxR: cDist, alpha: 0.7 });
        }
      }
    }

    /* --- Aiming & Shooting --- */
    if (this.aimStick) {
      const al = Math.hypot(this.aimStick.x, this.aimStick.y);
      if (al > 0.2) { this.aimX = this.px + this.aimStick.x * 200; this.aimY = this.py + this.aimStick.y * 200; }
    } else if (!this.isTouch) {
      this.aimX = this.mouseX; this.aimY = this.mouseY;
    }

    this.fireT -= raw;
    const wantFire = this.mouseDown || (this.aimStick !== null && Math.hypot(this.aimStick.x, this.aimStick.y) > 0.3);
    const w = WEAPONS[this.activeWeapon];
    const effectiveFireRate = w.fireRate * s.fireRateMult * (this.sandeActive ? 1.25 : 1.0);
    if (wantFire && this.fireT <= 0) {
      this.fireT = 1 / effectiveFireRate;
      this.fireWeapon();
    }

    /* --- Combo Decay --- */
    if (this.comboT > 0) {
      this.comboT -= raw;
      if (this.comboT <= 0) this.combo = 0;
    }

    /* --- Spawning --- */
    if (this.spawnQueue.length > 0) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        const kind = this.spawnQueue.shift()!;
        const p = kind === "boss" ? { x: this.w / 2, y: 140 } : this.edgeSpawn();
        this.warnings.push({ x: p.x, y: p.y, t: kind === "boss" ? 1.4 : 0.75, kind });
        this.spawnT = Math.max(0.22, 0.85 - this.wave * 0.045);
      }
    }
    for (const wn of this.warnings) {
      wn.t -= dt;
      if (wn.t <= 0) this.spawnEnemy(wn.kind, wn.x, wn.y);
    }
    this.warnings = this.warnings.filter((wn) => wn.t > 0);

    /* --- Enemies Update (scales with world dt) --- */
    for (const e of this.enemies) {
      e.t += dt;
      e.spawnFade = Math.min(1, e.spawnFade + dt * 3);
      e.hitFlash = Math.max(0, e.hitFlash - raw);
      e.touchCd = Math.max(0, e.touchCd - dt);
      const dx = this.px - e.x, dy = this.py - e.y;
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d;

      if (e.kind === "stalker") {
        const wob = Math.sin(e.t * 5 + e.seed) * 0.55;
        const ax = ux * Math.cos(wob) - uy * Math.sin(wob);
        const ay = ux * Math.sin(wob) + uy * Math.cos(wob);
        e.vx += (ax * e.speed - e.vx) * Math.min(1, dt * 3.4);
        e.vy += (ay * e.speed - e.vy) * Math.min(1, dt * 3.4);
      } else if (e.kind === "drone") {
        const want = d > 290 ? 1 : d < 210 ? -1 : 0;
        const strafe = Math.sin(e.t * 1.7 + e.seed) > 0 ? 1 : -1;
        e.vx += ((ux * want - uy * strafe * 0.7) * e.speed - e.vx) * Math.min(1, dt * 2.5);
        e.vy += ((uy * want + ux * strafe * 0.7) * e.speed - e.vy) * Math.min(1, dt * 2.5);
        e.shootT -= dt;
        if (e.shootT <= 0 && d < 560) {
          e.shootT = rand(1.9, 2.7) * Math.max(0.55, 1 - this.wave * 0.03);
          this.enemyFire(e, Math.atan2(dy, dx), 265 + this.wave * 6, 9);
          audio.enemyShoot();
        }
      } else if (e.kind === "gunner") {
        const want = d > 360 ? 1 : d < 280 ? -0.6 : 0;
        e.vx += (ux * want * e.speed - e.vx) * Math.min(1, dt * 2);
        e.vy += (uy * want * e.speed - e.vy) * Math.min(1, dt * 2);
        e.shootT -= dt;
        if (e.shootT <= 0 && d < 620) {
          if (e.burst <= 0) e.burst = 3;
          this.enemyFire(e, Math.atan2(dy, dx) + rand(-0.05, 0.05), 320 + this.wave * 5, 11);
          audio.enemyShoot();
          e.burst--;
          e.shootT = e.burst > 0 ? 0.14 : rand(2.2, 3);
        }
      } else if (e.kind === "brute") {
        e.stateT -= dt;
        if (e.state === "seek") {
          e.vx += (ux * e.speed - e.vx) * Math.min(1, dt * 2);
          e.vy += (uy * e.speed - e.vy) * Math.min(1, dt * 2);
          if (e.stateT <= 0 && d < 460 && d > 90) {
            e.state = "telegraph"; e.stateT = 0.6;
            e.chargeX = ux; e.chargeY = uy;
          }
        } else if (e.state === "telegraph") {
          e.vx *= Math.pow(0.001, dt); e.vy *= Math.pow(0.001, dt);
          e.chargeX = ux; e.chargeY = uy;
          if (e.stateT <= 0) { e.state = "charge"; e.stateT = 0.55; audio.dash(); }
        } else if (e.state === "charge") {
          e.vx = e.chargeX * 640; e.vy = e.chargeY * 640;
          if (Math.random() < 0.5) this.burst(e.x, e.y, 1, COLORS.red, 60, 0.3, 3);
          if (e.stateT <= 0) { e.state = "recover"; e.stateT = 0.8; }
        } else {
          e.vx *= Math.pow(0.01, dt); e.vy *= Math.pow(0.01, dt);
          if (e.stateT <= 0) { e.state = "seek"; e.stateT = rand(2, 3.4); }
        }
      } else if (e.kind === "boss") {
        const want = d > 330 ? 1 : d < 240 ? -0.7 : 0;
        e.vx += (ux * want * e.speed - e.vx) * Math.min(1, dt * 1.4);
        e.vy += (uy * want * e.speed - e.vy) * Math.min(1, dt * 1.4);
        const enraged = e.hp < e.maxHp * 0.35;
        e.shootT -= dt * (enraged ? 1.5 : 1);
        if (e.shootT <= 0) {
          e.phase = (e.phase + 1) % 4;
          const aimA = Math.atan2(dy, dx);
          if (e.phase === 0) {
            const count = enraged ? 22 : 16;
            for (let i = 0; i < count; i++) this.enemyFire(e, (i / count) * TAU + e.t, 200, 12, 6);
            audio.enemyShoot();
            e.shootT = 2.2;
          } else if (e.phase === 1) {
            for (let i = -2; i <= 2; i++) this.enemyFire(e, aimA + i * 0.14, 330, 13, 6);
            audio.enemyShoot();
            e.shootT = 1.5;
          } else if (e.phase === 2) {
            for (let i = 0; i < 10; i++) {
              this.enemyFire(e, e.t * 3 + i * (TAU / 10), 235, 11, 5);
            }
            audio.enemyShoot();
            e.shootT = 1.8;
          } else {
            if (this.enemies.length < 26) {
              for (let i = 0; i < 3; i++) {
                const a = Math.random() * TAU;
                this.warnings.push({ x: clamp(e.x + Math.cos(a) * 120, 50, this.w - 50), y: clamp(e.y + Math.sin(a) * 120, 100, this.h - 50), t: 0.6, kind: "stalker" });
              }
            }
            e.shootT = 2.6;
          }
        }
      }

      // separation
      for (const o of this.enemies) {
        if (o === e) continue;
        const rr = e.r + o.r;
        const dd = dist2(e.x, e.y, o.x, o.y);
        if (dd < rr * rr && dd > 0.01) {
          const dl = Math.sqrt(dd);
          const push = ((rr - dl) / dl) * 0.5;
          e.x += (e.x - o.x) * push;
          e.y += (e.y - o.y) * push;
        }
      }

      e.x = clamp(e.x + e.vx * dt, e.r + 8, this.w - e.r - 8);
      e.y = clamp(e.y + e.vy * dt, e.r + 60, this.h - e.r - 8);

      // contact damage
      const rr = e.r + 13;
      if (e.touchCd <= 0 && dist2(e.x, e.y, this.px, this.py) < rr * rr) {
        const dmg = e.state === "charge" ? e.touchDmg * 1.3 : e.touchDmg;
        this.damagePlayer(dmg);
        e.touchCd = 0.8;
        if (this.dashT > 0) {
          this.damageEnemy(e, 35 * this.stats.damageMult, false, e.x, e.y);
        }
      }
    }

    /* --- Bullets Update --- */
    for (const b of this.bullets) {
      // Homing smart bullets
      if (b.friendly && b.homing && this.enemies.length > 0) {
        let closest: Enemy | null = null;
        let cDist = 450;
        for (const en of this.enemies) {
          const d = Math.hypot(en.x - b.x, en.y - b.y);
          if (d < cDist) { cDist = d; closest = en; }
        }
        if (closest) {
          const wantA = Math.atan2(closest.y - b.y, closest.x - b.x);
          const curA = Math.atan2(b.vy, b.vx);
          let diff = wantA - curA;
          while (diff < -Math.PI) diff += TAU;
          while (diff > Math.PI) diff -= TAU;
          const turn = clamp(diff, -5 * raw, 5 * raw);
          const newA = curA + turn;
          const spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(newA) * spd;
          b.vy = Math.sin(newA) * spd;
        }
      }

      // bullet speed scales with world speed for enemies, full for player
      const bScale = b.friendly ? 1.0 : (this.sandeActive ? 0.35 : 1.0);
      b.x += b.vx * raw * bScale;
      b.y += b.vy * raw * bScale;
      b.life -= raw * bScale;

      if (b.x < -30 || b.x > this.w + 30 || b.y < -30 || b.y > this.h + 30) b.life = 0;
      if (b.life <= 0) continue;

      if (b.friendly) {
        for (const e of this.enemies) {
          const rr = e.r + b.r;
          if (dist2(b.x, b.y, e.x, e.y) < rr * rr) {
            this.damageEnemy(e, b.dmg, b.crit, b.x, b.y);
            if (b.pierce > 0) {
              b.pierce--;
              b.dmg *= 0.85;
            } else {
              b.life = 0;
            }
            break;
          }
        }
      } else {
        const rr = 12 + b.r;
        if (dist2(b.x, b.y, this.px, this.py) < rr * rr) {
          if (this.dashT > 0 || this.invulnT > 0) {
            if (this.dashT > 0) {
              b.life = 0;
              this.burst(b.x, b.y, 4, COLORS.cyan, 160, 0.25, 2);
            }
          } else {
            b.life = 0;
            this.damagePlayer(b.dmg);
          }
        }
      }
    }
    this.bullets = this.bullets.filter((b) => b.life > 0);

    /* --- Pickups Update --- */
    for (const p of this.pickups) {
      p.t += raw;
      const dx = this.px - p.x, dy = this.py - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const magR = p.kind === "eddie" ? s.magnet : 70;
      if (d < magR && p.t > 0.22) {
        const pull = 1450 * (1 - d / magR) + 260;
        p.vx += (dx / d) * pull * raw;
        p.vy += (dy / d) * pull * raw;
      }
      p.vx *= Math.pow(0.02, raw); p.vy *= Math.pow(0.02, raw);
      p.x += p.vx * raw; p.y += p.vy * raw;
      if (d < 24) {
        p.t = -999;
        if (p.kind === "eddie") {
          this.eddies += p.value;
          this.score += p.value;
          audio.pickup();
          this.addFloat(this.px, this.py - 24, `+€$${p.value}`, COLORS.yellow, 12);
        } else {
          this.hp = Math.min(s.maxHp, this.hp + p.value);
          audio.heal();
          this.addFloat(this.px, this.py - 24, `+${p.value} HP`, COLORS.green, 14);
          this.burst(this.px, this.py, 12, COLORS.green, 170, 0.4, 2.5);
        }
      }
    }
    this.pickups = this.pickups.filter((p) => p.t > -100 && p.t < 25);

    /* --- EMP Shockwave Expansion --- */
    for (const w of this.empWaves) {
      w.r += 650 * raw;
      w.alpha = Math.max(0, 1 - w.r / w.maxR);
    }
    this.empWaves = this.empWaves.filter((w) => w.alpha > 0);

    /* --- Particle & Decal Simulation --- */
    this.updateParticles(raw);
    this.updateRain(raw);
    this.updateAtmosphere(raw);

    for (const f of this.floats) { f.y += f.vy * raw; f.life -= raw; }
    this.floats = this.floats.filter((f) => f.life > 0);

    this.shake *= Math.pow(0.0008, raw);
    this.shakeX = rand(-this.shake, this.shake);
    this.shakeY = rand(-this.shake, this.shake);
    this.bannerT = Math.max(0, this.bannerT - raw);

    /* --- Wave Completion Transition --- */
    if (this.spawnQueue.length === 0 && this.warnings.length === 0 && this.enemies.length === 0) {
      if (this.waveClearT < 0) {
        this.waveClearT = 1.3;
        const bonus = 45 + this.wave * 25;
        this.eddies += bonus;
        this.score += bonus * 2;
        this.bannerText = this.lang === "zh" ? "区域清空 // 威胁解除" : "SECTOR CLEAR";
        this.bannerSub = this.lang === "zh"
          ? `波次清剿奖励 +€$${bonus} — 维克多诊所通道开启`
          : `WAVE BONUS +€$${bonus} — RIPPERDOC UPLINK READY`;
        this.bannerT = 1.6;
        audio.buy();
      } else {
        this.waveClearT -= raw;
        if (this.waveClearT <= 0) {
          this.state = "shop";
          this.rollShop();
          this.bullets = [];
          if (this.sandeActive) {
            this.sandeActive = false;
            audio.setSandevistan(false);
          }
          this.emit();
        }
      }
    }
  }

  private updateParticles(dt: number) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const dr = Math.pow(1 - p.drag, dt * 3);
      p.vx *= dr; p.vy *= dr;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    for (const c of this.casings) {
      c.life -= dt;
      c.x += c.vx * dt; c.y += c.vy * dt;
      c.rot += c.vRot * dt;
      c.vx *= Math.pow(0.01, dt);
      c.vy *= Math.pow(0.01, dt);
    }
    this.casings = this.casings.filter((c) => c.life > 0);

    for (const sc of this.scorches) {
      sc.alpha = Math.max(0, sc.alpha - dt * 0.035);
    }
    this.scorches = this.scorches.filter((sc) => sc.alpha > 0);
  }

  private updateRain(raw: number) {
    for (const r of this.rain) {
      r.y += r.spd * raw;
      r.x += r.spd * 0.12 * raw;
      if (r.y > this.h + 20) { r.y = -30; r.x = Math.random() * (this.w + 80) - 40; }
      if (r.x > this.w + 40) r.x = -20;
    }
  }

  private updateAtmosphere(raw: number) {
    // Steam vents
    if (this.steams.length < 18 && Math.random() < 0.1) {
      const mh = { x: this.w * 0.72, y: this.h * 0.38 };
      this.steams.push({
        x: mh.x + rand(-12, 12),
        y: mh.y + rand(-12, 12),
        vx: rand(-15, 25),
        vy: rand(-35, -70),
        r: rand(12, 22),
        life: 0,
        maxLife: rand(1.8, 2.8),
      });
    }
    for (const s of this.steams) {
      s.life += raw;
      s.x += s.vx * raw;
      s.y += s.vy * raw;
      s.r += 12 * raw;
    }
    this.steams = this.steams.filter((s) => s.life < s.maxLife);

    // Overhead Aerodyne (AV)
    this.aerodyneTimer -= raw;
    if (this.aerodyneTimer <= 0 && !this.aerodyne) {
      this.aerodyne = {
        x: -200,
        y: rand(80, this.h * 0.6),
        vx: rand(180, 260),
        vy: rand(20, 50),
        w: 160,
        h: 70,
        lightAngle: rand(0.2, 0.6),
      };
    }
    if (this.aerodyne) {
      this.aerodyne.x += this.aerodyne.vx * raw;
      this.aerodyne.y += this.aerodyne.vy * raw;
      if (this.aerodyne.x > this.w + 300) {
        this.aerodyne = null;
        this.aerodyneTimer = rand(15, 30);
      }
    }
  }

  /* ================= RENDER PIPELINE ================= */

  private draw() {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);

    c.save();
    if (this.state === "playing" || this.state === "gameover") c.translate(this.shakeX, this.shakeY);

    // 1. Wet asphalt floor
    if (this.floor) c.drawImage(this.floor, 0, 0, this.w, this.h);

    // 2. Scorched blast decals
    this.drawScorches(c);

    // 3. Casings on asphalt
    this.drawCasings(c);

    // 4. Manhole steam puffs
    this.drawSteam(c);

    // 5. Overhead Aerodyne searchlight shadow
    this.drawAerodyne(c);

    // 6. Holographic ads
    this.drawHolos(c);

    // 7. Pickups
    this.drawPickups(c);

    // 8. EMP shockwaves
    this.drawEmpWaves(c);

    // 9. Warnings
    this.drawWarnings(c);

    // 10. Enemies
    this.drawEnemies(c);

    // 11. Player & flashlight cone
    if (this.state !== "menu") this.drawPlayer(c);

    // 12. Bullets
    this.drawBullets(c);

    // 13. Particles & Sparks
    this.drawParticles(c);

    // 14. Floating damage numbers
    this.drawFloats(c);

    c.restore();

    // 15. Rain streaks
    this.drawRain(c);

    // 16. Vignette
    const vg = c.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.36, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(2,0,10,0.55)");
    c.fillStyle = vg;
    c.fillRect(0, 0, this.w, this.h);

    // 17. Sandevistan Matrix Aura / Distortion
    if (this.sandeActive) {
      this.drawSandevistanVignette(c);
    }

    // 18. Low HP pulse
    if (this.state === "playing" && this.hp < this.stats.maxHp * 0.3) {
      const pulse = 0.16 + Math.sin(this.globalT * 6) * 0.08;
      const hg = c.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.3, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.7);
      hg.addColorStop(0, "rgba(255,20,40,0)");
      hg.addColorStop(1, `rgba(255,20,40,${pulse})`);
      c.fillStyle = hg;
      c.fillRect(0, 0, this.w, this.h);
    }

    // 19. Hurt & White Flash
    if (this.hurtFlash > 0) {
      c.fillStyle = `rgba(255,30,50,${this.hurtFlash * 0.35})`;
      c.fillRect(0, 0, this.w, this.h);
    }
    if (this.flashT > 0) {
      c.fillStyle = `rgba(220,255,255,${this.flashT * 0.8})`;
      c.fillRect(0, 0, this.w, this.h);
    }

    // 20. HUD, banners & Reticle
    if (this.state === "playing" || this.state === "paused") this.drawHUD(c);
    if (this.state === "playing") {
      this.drawBanner(c);
      this.drawSticks(c);
      if (!this.isTouch) this.drawReticle(c);
    }
  }

  private drawScorches(c: CanvasRenderingContext2D) {
    c.save();
    for (const sc of this.scorches) {
      c.globalAlpha = sc.alpha * 0.45;
      const g = c.createRadialGradient(sc.x, sc.y, sc.r * 0.2, sc.x, sc.y, sc.r);
      g.addColorStop(0, "rgba(0,0,0,0.85)");
      g.addColorStop(0.7, "rgba(255,80,20,0.15)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.beginPath(); c.arc(sc.x, sc.y, sc.r, 0, TAU); c.fill();
    }
    c.restore();
  }

  private drawCasings(c: CanvasRenderingContext2D) {
    c.save();
    for (const cs of this.casings) {
      c.save();
      c.translate(cs.x, cs.y);
      c.rotate(cs.rot);
      c.globalAlpha = Math.min(1, cs.life * 1.5);
      c.fillStyle = "#e0ad32";
      c.fillRect(-3, -1, 6, 2.2);
      c.restore();
    }
    c.restore();
  }

  private drawSteam(c: CanvasRenderingContext2D) {
    c.save();
    c.globalCompositeOperation = "screen";
    for (const s of this.steams) {
      const frac = s.life / s.maxLife;
      const a = (1 - frac) * 0.12;
      c.globalAlpha = a;
      const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      g.addColorStop(0, "rgba(0,240,255,0.4)");
      g.addColorStop(0.5, "rgba(220,245,255,0.2)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill();
    }
    c.restore();
  }

  private drawAerodyne(c: CanvasRenderingContext2D) {
    if (!this.aerodyne) return;
    const a = this.aerodyne;
    c.save();
    // moving searchlight beam onto street
    c.globalCompositeOperation = "screen";
    c.globalAlpha = 0.08;
    const g = c.createRadialGradient(a.x + 120, a.y + 160, 0, a.x + 120, a.y + 160, 140);
    g.addColorStop(0, "#00f0ff");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(a.x + 120, a.y + 160, 140, 0, TAU); c.fill();

    // dark aerodynamic shadow
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 0.35;
    c.fillStyle = "#020308";
    c.beginPath();
    c.ellipse(a.x, a.y, a.w * 0.5, a.h * 0.5, 0.2, 0, TAU);
    c.fill();
    c.restore();
  }

  private drawHolos(c: CanvasRenderingContext2D) {
    c.save();
    c.textAlign = "center";
    for (const h of this.holos) {
      const flick = Math.sin(this.globalT * 9 + h.seed * 7) > -0.88 ? 1 : 0.25;
      const bob = Math.sin(this.globalT * 1.1 + h.seed) * 4;
      const a = (0.16 + Math.sin(this.globalT * 2 + h.seed) * 0.05) * flick;
      const text = this.lang === "zh" ? h.textZh : h.textEn;
      c.save();
      c.translate(h.x, h.y + bob);
      c.globalAlpha = a;
      c.shadowColor = h.color;
      c.shadowBlur = 16;
      c.fillStyle = h.color;
      c.font = `700 ${h.size}px Orbitron, Rajdhani, sans-serif`;

      if (h.vertical) {
        const chars = text.split("");
        chars.forEach((ch, i) => c.fillText(ch, 0, i * h.size * 1.15));
        c.strokeStyle = h.color;
        c.lineWidth = 1;
        c.strokeRect(-h.size * 0.8, -h.size, h.size * 1.6, chars.length * h.size * 1.15 + h.size * 0.6);
      } else {
        c.fillText(text, 0, 0);
        c.fillRect(-c.measureText(text).width / 2 - 6, 6, c.measureText(text).width + 12, 1.5);
      }
      c.restore();
    }
    c.restore();
  }

  private drawPickups(c: CanvasRenderingContext2D) {
    c.save();
    for (const p of this.pickups) {
      const bob = Math.sin(this.globalT * 5 + p.x) * 2;
      c.save();
      c.translate(p.x, p.y + bob);
      if (p.kind === "eddie") {
        c.rotate(this.globalT * 2 + p.x);
        c.shadowColor = COLORS.yellow;
        c.shadowBlur = 10;
        c.fillStyle = COLORS.yellow;
        c.fillRect(-4, -4, 8, 8);
        c.fillStyle = "#0a0912";
        c.fillRect(-2, -2, 4, 4);
      } else {
        c.shadowColor = COLORS.green;
        c.shadowBlur = 12;
        c.fillStyle = COLORS.green;
        c.fillRect(-8, -3, 16, 6);
        c.fillRect(-3, -8, 6, 16);
      }
      c.restore();
    }
    c.restore();
  }

  private drawEmpWaves(c: CanvasRenderingContext2D) {
    c.save();
    c.globalCompositeOperation = "screen";
    for (const w of this.empWaves) {
      c.globalAlpha = w.alpha * 0.8;
      c.strokeStyle = COLORS.electric;
      c.lineWidth = 3.5;
      c.shadowColor = COLORS.electric;
      c.shadowBlur = 16;
      c.beginPath();
      c.arc(w.x, w.y, w.r, 0, TAU);
      c.stroke();
    }
    c.restore();
  }

  private drawWarnings(c: CanvasRenderingContext2D) {
    c.save();
    for (const wn of this.warnings) {
      const col = ENEMY_COLOR[wn.kind];
      const pulse = 0.4 + Math.sin(this.globalT * 16) * 0.3;
      const rr = wn.kind === "boss" ? 60 : 22;
      c.strokeStyle = col;
      c.globalAlpha = pulse;
      c.lineWidth = 2;
      c.beginPath(); c.arc(wn.x, wn.y, rr, 0, TAU); c.stroke();
      c.beginPath(); c.arc(wn.x, wn.y, rr * 0.55, 0, TAU); c.stroke();
      c.font = "700 13px Orbitron, Rajdhani, sans-serif";
      c.textAlign = "center";
      c.fillStyle = col;
      c.fillText("!", wn.x, wn.y + 4.5);
    }
    c.restore();
  }

  private drawEnemies(c: CanvasRenderingContext2D) {
    for (const e of this.enemies) {
      const col = ENEMY_COLOR[e.kind];
      const ang = Math.atan2(this.py - e.y, this.px - e.x);
      c.save();
      c.translate(e.x, e.y);
      c.globalAlpha = e.spawnFade;
      const flash = e.hitFlash > 0;

      // ground glow
      c.save();
      c.globalAlpha = 0.18 * e.spawnFade;
      const gg = c.createRadialGradient(0, 0, 0, 0, 0, e.r * 2.2);
      gg.addColorStop(0, col);
      gg.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gg;
      c.fillRect(-e.r * 2.2, -e.r * 2.2, e.r * 4.4, e.r * 4.4);
      c.restore();

      c.rotate(e.kind === "stalker" ? Math.atan2(e.vy, e.vx) : ang);
      c.shadowColor = col;
      c.shadowBlur = 14;
      c.strokeStyle = flash ? "#ffffff" : col;
      c.fillStyle = flash ? "rgba(255,255,255,0.85)" : "rgba(10,8,18,0.92)";
      c.lineWidth = 2;

      if (e.kind === "stalker") {
        c.beginPath();
        c.moveTo(e.r + 4, 0);
        c.lineTo(-e.r * 0.8, e.r * 0.75);
        c.lineTo(-e.r * 0.3, 0);
        c.lineTo(-e.r * 0.8, -e.r * 0.75);
        c.closePath();
        c.fill(); c.stroke();
        c.fillStyle = flash ? "#fff" : col;
        c.beginPath(); c.arc(e.r * 0.15, 0, 2.6, 0, TAU); c.fill();
      } else if (e.kind === "drone") {
        const spin = this.globalT * 9 + e.seed;
        c.beginPath();
        c.moveTo(e.r, 0); c.lineTo(0, e.r); c.lineTo(-e.r, 0); c.lineTo(0, -e.r);
        c.closePath(); c.fill(); c.stroke();
        c.save();
        c.rotate(spin);
        c.strokeStyle = flash ? "#fff" : col;
        c.globalAlpha = 0.7 * e.spawnFade;
        c.beginPath(); c.moveTo(-e.r * 1.4, 0); c.lineTo(e.r * 1.4, 0); c.stroke();
        c.beginPath(); c.moveTo(0, -e.r * 1.4); c.lineTo(0, e.r * 1.4); c.stroke();
        c.restore();
        c.fillStyle = flash ? "#fff" : col;
        c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill();
      } else if (e.kind === "gunner") {
        c.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          const rr = e.r;
          if (i === 0) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = flash ? "#fff" : col;
        c.fillRect(e.r * 0.4, -3, e.r * 0.9, 6);
        c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill();
      } else if (e.kind === "brute") {
        if (e.state === "telegraph") {
          c.save();
          c.rotate(0);
          c.globalAlpha = 0.35 * e.spawnFade;
          c.strokeStyle = COLORS.red;
          c.setLineDash([10, 8]);
          c.lineWidth = 3;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(430, 0); c.stroke();
          c.setLineDash([]);
          c.restore();
        }
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + this.globalT * 0.6;
          if (i === 0) c.moveTo(Math.cos(a) * e.r, Math.sin(a) * e.r);
          else c.lineTo(Math.cos(a) * e.r, Math.sin(a) * e.r);
        }
        c.closePath(); c.fill(); c.stroke();
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU - this.globalT * 0.9;
          if (i === 0) c.moveTo(Math.cos(a) * e.r * 0.55, Math.sin(a) * e.r * 0.55);
          else c.lineTo(Math.cos(a) * e.r * 0.55, Math.sin(a) * e.r * 0.55);
        }
        c.closePath(); c.stroke();
        c.fillStyle = e.state === "telegraph" && Math.sin(this.globalT * 24) > 0 ? "#fff" : (flash ? "#fff" : col);
        c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill();
      } else {
        // Boss
        c.save();
        c.rotate(this.globalT * 0.5);
        c.lineWidth = 3;
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          if (i === 0) c.moveTo(Math.cos(a) * e.r, Math.sin(a) * e.r);
          else c.lineTo(Math.cos(a) * e.r, Math.sin(a) * e.r);
        }
        c.closePath(); c.fill(); c.stroke();
        c.restore();
        c.save();
        c.rotate(-this.globalT * 0.9);
        c.strokeStyle = flash ? "#fff" : COLORS.yellow;
        c.shadowColor = COLORS.yellow;
        c.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * TAU;
          if (i === 0) c.moveTo(Math.cos(a) * e.r * 0.62, Math.sin(a) * e.r * 0.62);
          else c.lineTo(Math.cos(a) * e.r * 0.62, Math.sin(a) * e.r * 0.62);
        }
        c.closePath(); c.stroke();
        c.restore();
        c.rotate(ang);
        c.fillStyle = flash ? "#fff" : COLORS.red;
        c.shadowColor = COLORS.red;
        c.beginPath(); c.arc(e.r * 0.3, 0, 8, 0, TAU); c.fill();
        c.fillStyle = "#fff";
        c.beginPath(); c.arc(e.r * 0.3, 0, 3, 0, TAU); c.fill();
      }
      c.restore();

      if (e.hp < e.maxHp && e.kind !== "boss") {
        const w = e.r * 2;
        c.save();
        c.globalAlpha = 0.9 * e.spawnFade;
        c.fillStyle = "rgba(0,0,0,0.6)";
        c.fillRect(e.x - w / 2, e.y - e.r - 10, w, 3.5);
        c.fillStyle = col;
        c.fillRect(e.x - w / 2, e.y - e.r - 10, w * clamp(e.hp / e.maxHp, 0, 1), 3.5);
        c.restore();
      }
    }
  }

  private drawPlayer(c: CanvasRenderingContext2D) {
    if (this.state === "gameover") return;
    const ang = Math.atan2(this.aimY - this.py, this.aimX - this.px);

    // Forward flashlight cone on wet asphalt
    c.save();
    c.translate(this.px, this.py);
    c.rotate(ang);
    c.globalCompositeOperation = "screen";
    const coneGrad = c.createRadialGradient(0, 0, 10, 0, 0, 320);
    coneGrad.addColorStop(0, "rgba(0,240,255,0.18)");
    coneGrad.addColorStop(0.5, "rgba(100,220,255,0.06)");
    coneGrad.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = coneGrad;
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 320, -0.32, 0.32);
    c.closePath();
    c.fill();
    c.restore();

    // Dash & Sandevistan ghost trails
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const t of this.trail) {
      c.save();
      c.translate(t.x, t.y);
      c.rotate(ang);
      c.globalAlpha = t.a * 0.55;
      c.fillStyle = t.col || COLORS.cyan;
      c.beginPath();
      c.moveTo(16, 0); c.lineTo(-10, 9); c.lineTo(-6, 0); c.lineTo(-10, -9);
      c.closePath(); c.fill();
      c.restore();
    }
    c.restore();

    c.save();
    c.translate(this.px, this.py);

    // Ground glow
    c.save();
    c.globalAlpha = 0.28;
    const gg = c.createRadialGradient(0, 0, 0, 0, 0, 44);
    gg.addColorStop(0, this.sandeActive ? COLORS.yellow : COLORS.cyan);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = gg;
    c.fillRect(-44, -44, 88, 88);
    c.restore();

    if (this.invulnT > 0 && this.dashT <= 0 && Math.sin(this.globalT * 40) > 0) c.globalAlpha = 0.45;

    c.rotate(ang);
    c.shadowColor = this.sandeActive ? COLORS.yellow : COLORS.cyan;
    c.shadowBlur = 18;

    // Angular merc silhouette
    c.fillStyle = "#0b1220";
    c.strokeStyle = this.sandeActive ? COLORS.yellow : COLORS.cyan;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(16, 0); c.lineTo(-9, 10); c.lineTo(-5, 0); c.lineTo(-9, -10);
    c.closePath();
    c.fill(); c.stroke();

    // Cyberware shoulders
    c.fillStyle = COLORS.magenta;
    c.shadowColor = COLORS.magenta;
    c.fillRect(-7, -11, 5, 4);
    c.fillRect(-7, 7, 5, 4);

    // Weapon barrel styled by active weapon
    const w = WEAPONS[this.activeWeapon];
    c.fillStyle = w.color;
    c.shadowColor = w.color;
    if (this.activeWeapon === "smg") {
      c.fillRect(8, -2, 12, 4);
    } else if (this.activeWeapon === "shotgun") {
      c.fillRect(6, -4, 15, 8);
    } else {
      c.fillRect(8, -1.5, 20, 3);
    }

    // Visor / Kiroshi Optics
    c.fillStyle = COLORS.yellow;
    c.shadowColor = COLORS.yellow;
    c.fillRect(4, -3, 4, 6);

    // Muzzle flash
    if (this.muzzle > 0) {
      c.globalAlpha = this.muzzle / 0.07;
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.moveTo(22, 0);
      c.lineTo(34 + Math.random() * 8, -6);
      c.lineTo(38 + Math.random() * 10, 0);
      c.lineTo(34 + Math.random() * 8, 6);
      c.closePath(); c.fill();
    }
    c.restore();
  }

  private drawBullets(c: CanvasRenderingContext2D) {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const b of this.bullets) {
      const a = Math.atan2(b.vy, b.vx);
      c.save();
      c.translate(b.x, b.y);
      c.rotate(a);

      if (b.friendly) {
        if (b.isRail && b.startPos) {
          // Railgun glowing beam trail
          c.shadowColor = b.hue;
          c.shadowBlur = 14;
          c.strokeStyle = b.hue;
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(-120, 0);
          c.stroke();
          c.strokeStyle = "#ffffff";
          c.lineWidth = 1.5;
          c.stroke();
        } else {
          // Tracer
          const g = c.createLinearGradient(-28, 0, 6, 0);
          g.addColorStop(0, "rgba(0,240,255,0)");
          g.addColorStop(1, b.hue);
          c.fillStyle = g;
          c.fillRect(-28, -b.r * 0.55, 34, b.r * 1.1);
          c.fillStyle = "#ffffff";
          c.beginPath(); c.arc(4, 0, b.r * 0.55, 0, TAU); c.fill();
        }
      } else {
        c.shadowColor = b.hue;
        c.shadowBlur = 10;
        c.fillStyle = b.hue;
        c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill();
        c.fillStyle = "rgba(255,255,255,0.9)";
        c.beginPath(); c.arc(0, 0, b.r * 0.4, 0, TAU); c.fill();
      }
      c.restore();
    }
    c.restore();
  }

  private drawParticles(c: CanvasRenderingContext2D) {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const p of this.particles) {
      const a = clamp(p.life / p.maxLife, 0, 1);
      c.globalAlpha = a;
      c.fillStyle = p.color;
      const s = p.size * (0.5 + a * 0.5);
      c.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
    c.restore();
  }

  private drawFloats(c: CanvasRenderingContext2D) {
    c.save();
    c.textAlign = "center";
    for (const f of this.floats) {
      c.globalAlpha = clamp(f.life / 0.4, 0, 1);
      c.font = `700 ${f.size}px Orbitron, Rajdhani, sans-serif`;
      c.fillStyle = f.color;
      c.shadowColor = f.color;
      c.shadowBlur = 6;
      c.fillText(f.text, f.x, f.y);
    }
    c.restore();
  }

  private drawRain(c: CanvasRenderingContext2D) {
    c.save();
    c.strokeStyle = "rgba(140,220,255,0.14)";
    c.lineWidth = 1;
    c.beginPath();
    for (const r of this.rain) {
      c.moveTo(r.x, r.y);
      c.lineTo(r.x - r.len * 0.12, r.y - r.len);
    }
    c.stroke();
    c.restore();
  }

  private drawSandevistanVignette(c: CanvasRenderingContext2D) {
    c.save();
    const g = c.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.3, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.75);
    g.addColorStop(0, "rgba(252,238,10,0.02)");
    g.addColorStop(1, "rgba(252,238,10,0.22)");
    c.fillStyle = g;
    c.fillRect(0, 0, this.w, this.h);

    // Chromatic edge lines
    c.strokeStyle = "rgba(0,240,255,0.25)";
    c.lineWidth = 3;
    c.strokeRect(4, 4, this.w - 8, this.h - 8);
    c.strokeStyle = "rgba(252,238,10,0.3)";
    c.strokeRect(8, 8, this.w - 16, this.h - 16);
    c.restore();
  }

  /* ---------------- HUD & Overlay Canvas Rendering ---------------- */

  private drawHUD(c: CanvasRenderingContext2D) {
    const s = this.stats;
    c.save();

    /* Top Left: Integrity & Cyberware Status */
    const bx = 26, by = 22, bw = Math.min(280, this.w * 0.3);
    c.font = "700 11px Orbitron, sans-serif";
    c.textAlign = "left";
    c.fillStyle = "rgba(0,240,255,0.85)";
    c.fillText(this.t("integrity"), bx, by);
    c.textAlign = "right";
    c.fillStyle = this.hp < s.maxHp * 0.3 ? COLORS.red : "#dffcff";
    c.fillText(`${Math.ceil(this.hp)} / ${s.maxHp}`, bx + bw, by);

    // Segmented HP Bar
    const segs = 20;
    const frac = clamp(this.hp / s.maxHp, 0, 1);
    const barY = by + 7, barH = 12;
    c.fillStyle = "rgba(6,10,20,0.75)";
    c.fillRect(bx - 2, barY - 2, bw + 4, barH + 4);
    c.strokeStyle = "rgba(0,240,255,0.4)";
    c.lineWidth = 1;
    c.strokeRect(bx - 2, barY - 2, bw + 4, barH + 4);
    const hpCol = frac > 0.55 ? COLORS.cyan : frac > 0.3 ? COLORS.yellow : COLORS.red;
    for (let i = 0; i < segs; i++) {
      const on = (i + 0.5) / segs <= frac;
      c.fillStyle = on ? hpCol : "rgba(255,255,255,0.07)";
      if (on) { c.shadowColor = hpCol; c.shadowBlur = 6; } else c.shadowBlur = 0;
      c.fillRect(bx + (i / segs) * bw + 1, barY, bw / segs - 2, barH);
    }
    c.shadowBlur = 0;

    // Ability Status Bars (Dash, Sandevistan, Quickhack)
    const drawAbilityBar = (label: string, ready: boolean, active: boolean, fVal: number, offY: number, color: string) => {
      const y = barY + barH + offY;
      c.font = "700 9px Orbitron, sans-serif";
      c.textAlign = "left";
      c.fillStyle = active ? COLORS.yellow : ready ? color : "rgba(255,255,255,0.4)";
      c.fillText(label, bx, y + 7);
      c.fillStyle = "rgba(6,10,20,0.75)";
      c.fillRect(bx + 115, y + 1, bw - 115, 6);
      c.fillStyle = active ? COLORS.yellow : ready ? color : "rgba(255,255,255,0.25)";
      c.fillRect(bx + 115, y + 1, (bw - 115) * fVal, 6);
    };

    const dFrac = this.dashCdT <= 0 ? 1 : 1 - this.dashCdT / s.dashCd;
    drawAbilityBar(dFrac >= 1 ? "DASH [SPACE]" : "DASH CD", dFrac >= 1, false, dFrac, 8, COLORS.cyan);

    const sFrac = this.sandeActive ? (this.sandeT / this.SANDE_DURATION) : (this.sandeCdT <= 0 ? 1 : 1 - this.sandeCdT / this.SANDE_COOLDOWN);
    drawAbilityBar(this.sandeActive ? "SANDE [ACTIVE]" : (this.sandeCdT <= 0 ? "SANDE [E]" : "SANDE CD"), this.sandeCdT <= 0 && !this.sandeActive, this.sandeActive, sFrac, 18, COLORS.yellow);

    const hFrac = this.hackCdT <= 0 ? 1 : 1 - this.hackCdT / this.HACK_COOLDOWN;
    drawAbilityBar(hFrac >= 1 ? "HACK EMP [Q]" : "HACK CD", hFrac >= 1, false, hFrac, 28, COLORS.electric);

    /* Top Right: Wave, Eddies, Score */
    const rx = this.w - 26;
    c.textAlign = "right";
    c.font = "900 26px Orbitron, sans-serif";
    c.fillStyle = COLORS.magenta;
    c.shadowColor = COLORS.magenta;
    c.shadowBlur = 12;
    c.fillText(`${this.t("wave")} ${String(this.wave).padStart(2, "0")}`, rx, by + 18);
    c.shadowBlur = 0;
    c.font = "700 15px Orbitron, Rajdhani, sans-serif";
    c.fillStyle = COLORS.yellow;
    c.fillText(`€$ ${this.eddies.toLocaleString()}`, rx, by + 38);
    c.fillStyle = "rgba(223,252,255,0.8)";
    c.font = "600 13px Orbitron, Rajdhani, sans-serif";
    c.fillText(`${this.t("score")} ${this.score.toLocaleString()}`, rx, by + 55);

    /* Combo Counter */
    if (this.combo > 1) {
      const cx = this.w / 2;
      const mult = this.comboMult();
      const pulse = 1 + Math.sin(this.globalT * 10) * 0.04;
      c.save();
      c.translate(cx, 40);
      c.scale(pulse, pulse);
      c.textAlign = "center";
      c.font = "900 24px Orbitron, sans-serif";
      c.fillStyle = COLORS.yellow;
      c.shadowColor = COLORS.yellow;
      c.shadowBlur = 14;
      c.fillText(`×${mult.toFixed(1)}`, 0, 0);
      c.font = "700 10px Orbitron, sans-serif";
      c.fillStyle = "rgba(252,238,10,0.75)";
      c.fillText(`${this.combo} ${this.t("combo")}`, 0, 14);
      c.restore();
      c.fillStyle = "rgba(252,238,10,0.25)";
      c.fillRect(cx - 40, 60, 80, 3);
      c.fillStyle = COLORS.yellow;
      c.fillRect(cx - 40, 60, 80 * clamp(this.comboT / 3.2, 0, 1), 3);
    }

    /* Hostiles remaining */
    const remaining = this.enemies.length + this.spawnQueue.length + this.warnings.length;
    c.textAlign = "right";
    c.font = "600 12px Rajdhani, sans-serif";
    c.fillStyle = "rgba(255,45,120,0.85)";
    c.fillText(`${this.t("hostiles")} ${remaining}`, rx, by + 72);

    /* Bottom Left: Weapon Switcher & Stats Readout */
    const curWep = WEAPONS[this.activeWeapon];
    c.textAlign = "left";
    c.font = "700 13px Orbitron, sans-serif";
    c.fillStyle = curWep.color;
    c.shadowColor = curWep.color;
    c.shadowBlur = 8;
    c.fillText(`[1-3] ${this.t(curWep.nameKey)}`, 26, this.h - 38);
    c.shadowBlur = 0;

    c.font = "600 11px Rajdhani, sans-serif";
    c.fillStyle = "rgba(0,240,255,0.65)";
    const readout = `DMG ${Math.round(curWep.damage * s.damageMult)}  ·  ROF ${(curWep.fireRate * s.fireRateMult).toFixed(1)}/s  ·  PELLETS ×${curWep.pellets + s.bonusPellets}${curWep.pierce + s.bonusPierce ? `  ·  PIERCE ${curWep.pierce + s.bonusPierce}` : ""}${s.crit > 0.05 ? `  ·  CRIT ${Math.round(s.crit * 100)}%` : ""}${s.hasSecondHeart ? (s.secondHeartUsed ? "  ·  [HEART USED]" : "  ·  [HEART READY]") : ""}`;
    c.fillText(readout, 26, this.h - 18);

    /* Boss Bar — Elevated to comfortably clear bottom weapon switcher */
    const boss = this.enemies.find((e) => e.kind === "boss");
    if (boss) {
      const bw2 = Math.min(560, this.w * 0.65);
      const bx2 = (this.w - bw2) / 2, by2 = this.h - 86;
      const bFrac = clamp(boss.hp / boss.maxHp, 0, 1);
      c.textAlign = "center";
      c.font = "700 13px Orbitron, Rajdhani, sans-serif";
      c.fillStyle = COLORS.red;
      c.shadowColor = COLORS.red;
      c.shadowBlur = 12;
      c.fillText(`⚠ ${this.t("bossName")} [${Math.ceil(bFrac * 100)}%]`, this.w / 2, by2 - 8);
      c.shadowBlur = 0;
      c.fillStyle = "rgba(6,10,20,0.88)";
      c.fillRect(bx2 - 2, by2 - 2, bw2 + 4, 14);
      c.strokeStyle = "rgba(255,46,63,0.75)";
      c.lineWidth = 1.5;
      c.strokeRect(bx2 - 2, by2 - 2, bw2 + 4, 14);
      c.fillStyle = COLORS.red;
      c.shadowColor = COLORS.red;
      c.shadowBlur = 8;
      c.fillRect(bx2, by2, bw2 * bFrac, 10);
      c.shadowBlur = 0;
    }

    c.restore();
  }

  private drawBanner(c: CanvasRenderingContext2D) {
    if (this.bannerT <= 0) return;
    const a = clamp(this.bannerT / 0.5, 0, 1) * clamp((2.4 - this.bannerT) / 0.25, 0, 1);
    const glitch = Math.random() < 0.08 ? rand(-6, 6) : 0;
    c.save();
    c.globalAlpha = a;
    c.textAlign = "center";
    const y = this.h * 0.34;
    c.font = `900 ${Math.min(52, this.w * 0.055)}px Orbitron, sans-serif`;
    c.fillStyle = "rgba(255,45,120,0.8)";
    c.fillText(this.bannerText, this.w / 2 - 3 + glitch, y);
    c.fillStyle = "rgba(0,240,255,0.8)";
    c.fillText(this.bannerText, this.w / 2 + 3 - glitch, y);
    c.fillStyle = "#f4feff";
    c.shadowColor = COLORS.cyan;
    c.shadowBlur = 20;
    c.fillText(this.bannerText, this.w / 2, y);
    c.shadowBlur = 0;
    c.font = "700 14px Rajdhani, sans-serif";
    c.fillStyle = COLORS.yellow;
    c.fillText(this.bannerSub, this.w / 2, y + 32);
    c.restore();
  }

  private drawReticle(c: CanvasRenderingContext2D) {
    const x = this.mouseX, y = this.mouseY;
    const spread = this.muzzle > 0 ? 14 : 9;
    c.save();
    c.translate(x, y);
    c.rotate(this.globalT * 1.4);
    c.strokeStyle = this.sandeActive ? COLORS.yellow : COLORS.cyan;
    c.shadowColor = this.sandeActive ? COLORS.yellow : COLORS.cyan;
    c.shadowBlur = 6;
    c.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.beginPath();
      c.moveTo(spread, -4); c.lineTo(spread + 5, -4); c.lineTo(spread + 5, 4); c.lineTo(spread, 4);
      c.stroke();
    }
    c.rotate(-this.globalT * 1.4);
    c.fillStyle = COLORS.cyan;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  private drawSticks(c: CanvasRenderingContext2D) {
    const drawStick = (st: { ox: number; oy: number; x: number; y: number }, col: string) => {
      c.save();
      c.globalAlpha = 0.35;
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.beginPath(); c.arc(st.ox, st.oy, 52, 0, TAU); c.stroke();
      c.globalAlpha = 0.6;
      c.fillStyle = col;
      c.beginPath(); c.arc(st.ox + st.x * 40, st.oy + st.y * 40, 18, 0, TAU); c.fill();
      c.restore();
    };
    if (this.moveStick) drawStick(this.moveStick, COLORS.cyan);
    if (this.aimStick) drawStick(this.aimStick, COLORS.magenta);
  }
}
