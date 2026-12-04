import { buildScript, INK } from "./logo";
import { BrushKit } from "./brush";
import { drawInkStone } from "./cursor";
import { makePaper } from "./paper";
import { makeSeal } from "./seal";
import { Timeline, type ChapterRange } from "./timeline";
import { drawBrush, drawSealStone } from "./cursor";
import { InkAudio } from "./audio";
import { clamp, easeIn } from "./geometry";
import type { Chapter } from "./types";

export interface Snapshot {
  time: number;
  total: number;
  playing: boolean;
  ended: boolean;
  started: boolean;
  speed: number;
  sound: boolean;
  chapterIndex: number;
  follow: boolean;
}

const INK_SCALE = 2;
const LOGO = 1024;

/** 预烘焙的宣纸投影（logo 单位，半分辨率） */
function makeShadow(size: number, pad: number): HTMLCanvasElement {
  const k = 0.5;
  const c = document.createElement("canvas");
  c.width = Math.round((size + pad * 2) * k);
  c.height = Math.round((size + pad * 2) * k);
  const ctx = c.getContext("2d")!;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.62)";
  ctx.shadowBlur = 70 * k;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = "#000";
  ctx.fillRect(pad * k, pad * k, size * k, size * k);
  ctx.restore();
  // 近处更实的接触阴影
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(pad * k + 4, pad * k + 6, size * k - 8, size * k - 6);
  return c;
}

class Camera {
  x = 512;
  y = 512;
  lz = 0;
  vx = 0;
  vy = 0;
  vz = 0;
  set(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.lz = Math.log(z);
    this.vx = this.vy = this.vz = 0;
  }
  update(tx: number, ty: number, tz: number, dt: number) {
    const w = 2.4;
    const lz = Math.log(tz);
    const n = Math.max(1, Math.ceil(dt / 0.02));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const ax = w * w * (tx - this.x) - 2 * w * this.vx;
      const ay = w * w * (ty - this.y) - 2 * w * this.vy;
      const az = w * w * (lz - this.lz) - 2 * w * this.vz;
      this.vx += ax * h;
      this.vy += ay * h;
      this.vz += az * h;
      this.x += this.vx * h;
      this.y += this.vy * h;
      this.lz += this.vz * h;
    }
  }
  get zoom() {
    return Math.exp(this.lz);
  }
}

export class Painter {
  readonly ctx: CanvasRenderingContext2D;
  readonly chapters: Chapter[];
  readonly chapterRanges: ChapterRange[];
  readonly total: number;

  private kit = new BrushKit();
  private paper: HTMLCanvasElement;
  private sealImg: HTMLCanvasElement;
  private ink: HTMLCanvasElement;
  private timeline: Timeline;
  private cam = new Camera();
  private audio = new InkAudio();

  time = 0;
  speed = 1;
  playing = false;
  started = false;
  ended = false;
  sound = true;
  follow = true;

  private W = 1;
  private H = 1;
  private dpr = 1;
  private raf = 0;
  private lastTs = 0;
  private clock = 0;
  private shakeT = 10;
  private lastChapter = -1;
  private snapCamera = true;
  private listeners = new Set<(s: Snapshot) => void>();
  private lastEmit: Snapshot | null = null;
  private deskGrad: CanvasGradient | null = null;
  private vignette: CanvasGradient | null = null;
  private lastSplatterItem = -1;
  private shadowImg: HTMLCanvasElement;
  private static SHADOW_PAD = 160;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.paper = makePaper(1536);
    this.sealImg = makeSeal(320);
    this.shadowImg = makeShadow(LOGO, Painter.SHADOW_PAD);
    this.ink = document.createElement("canvas");
    this.ink.width = LOGO * INK_SCALE;
    this.ink.height = LOGO * INK_SCALE;
    const inkCtx = this.ink.getContext("2d")!;
    const script = buildScript();
    this.timeline = new Timeline(script, this.ink, inkCtx, INK_SCALE, this.kit, this.sealImg);
    this.timeline.onSealImpact = () => {
      this.shakeT = 0;
      if (this.playing) this.audio.thump();
    };
    this.chapters = script.chapters;
    this.chapterRanges = this.timeline.chapterRanges;
    this.total = this.timeline.total;
  }

  mount() {
    this.resize();
    window.addEventListener("resize", this.resize);
    this.lastTs = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
  }

  subscribe(fn: (s: Snapshot) => void) {
    this.listeners.add(fn);
    fn(this.snapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private snapshot(): Snapshot {
    return {
      time: this.time,
      total: this.total,
      playing: this.playing,
      ended: this.ended,
      started: this.started,
      speed: this.speed,
      sound: this.sound,
      chapterIndex: this.lastChapter < 0 ? 0 : this.lastChapter,
      follow: this.follow,
    };
  }

  private emit(force = false) {
    const s = this.snapshot();
    const l = this.lastEmit;
    if (
      !force &&
      l &&
      Math.abs(l.time - s.time) < 0.04 &&
      l.playing === s.playing &&
      l.ended === s.ended &&
      l.started === s.started &&
      l.speed === s.speed &&
      l.sound === s.sound &&
      l.follow === s.follow &&
      l.chapterIndex === s.chapterIndex
    )
      return;
    this.lastEmit = s;
    this.listeners.forEach((fn) => fn(s));
  }

  // ───────── 控制 ─────────
  start() {
    this.started = true;
    this.audio.resume();
    this.audio.setEnabled(this.sound);
    if (this.ended || this.time >= this.total) this.time = 0;
    this.playing = true;
    this.ended = false;
    this.emit(true);
  }
  play() {
    if (!this.started) return this.start();
    this.audio.resume();
    if (this.time >= this.total) {
      this.time = 0;
      this.snapCamera = true;
    }
    this.playing = true;
    this.ended = false;
    this.emit(true);
  }
  pause() {
    this.playing = false;
    this.emit(true);
  }
  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }
  restart() {
    this.time = 0;
    this.ended = false;
    this.snapCamera = true;
    this.lastChapter = -1;
    this.playing = true;
    this.started = true;
    this.audio.resume();
    this.emit(true);
  }
  seek(t: number, snap = true) {
    this.time = clamp(t, 0, this.total);
    this.ended = this.time >= this.total;
    if (this.ended) this.playing = false;
    this.started = true;
    if (snap) this.snapCamera = true;
    this.emit(true);
  }
  seekBy(dt: number) {
    this.seek(this.time + dt, false);
  }
  finish() {
    this.seek(this.total);
  }
  setSpeed(v: number) {
    this.speed = v;
    this.emit(true);
  }
  setSound(v: boolean) {
    this.sound = v;
    this.audio.resume();
    this.audio.setEnabled(v);
    this.emit(true);
  }
  setFollow(v: boolean) {
    this.follow = v;
    this.emit(true);
  }

  // ───────── 布局 ─────────
  private resize = () => {
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    this.dpr = dpr;
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.canvas.width = Math.round(this.W * dpr);
    this.canvas.height = Math.round(this.H * dpr);
    this.canvas.style.width = `${this.W}px`;
    this.canvas.style.height = `${this.H}px`;
    this.deskGrad = null;
    this.vignette = null;
  };

  private paperSize() {
    const portrait = this.H > this.W;
    const avail = portrait
      ? Math.min(this.W - 20, this.H - 230)
      : Math.min(this.W - 60, this.H - 150);
    return clamp(avail, 220, 2400);
  }

  // ───────── 主循环 ─────────
  private loop = (ts: number) => {
    const dt = clamp((ts - this.lastTs) / 1000, 0, 0.1);
    this.lastTs = ts;
    this.tick(dt);
    this.raf = requestAnimationFrame(this.loop);
  };

  private tick(dt: number) {
    this.clock += dt;
    if (this.playing) {
      this.time += dt * this.speed;
      if (this.time >= this.total) {
        this.time = this.total;
        this.playing = false;
        this.ended = true;
      }
    }
    this.timeline.renderTo(this.time);
    const st = this.timeline.state(this.time);

    if (st.chapterIndex !== this.lastChapter) {
      if (this.lastChapter >= 0 && this.playing && !this.chapters[st.chapterIndex].minor)
        this.audio.pluck(st.chapterIndex);
      this.lastChapter = st.chapterIndex;
    }
    // 泼墨音效
    const it = this.timeline.items[st.itemIndex];
    if (it.a.kind === "splatter" && this.time >= it.start && this.lastSplatterItem !== st.itemIndex) {
      this.lastSplatterItem = st.itemIndex;
      if (this.playing) this.audio.flick();
    }

    // 相机目标：章节焦点 + 轻微跟随笔尖
    const chp = this.chapters[st.chapterIndex];
    let tz = chp.zoom;
    if (this.speed >= 3) tz = Math.min(tz, 1.25);
    const b = st.brush;
    const useBrush = !b.hidden && !b.resting;
    const bx = useBrush ? b.x : chp.focus.x;
    const by = useBrush ? b.y : chp.focus.y;
    const f = chp.follow;
    let tx = chp.focus.x + (bx - chp.focus.x) * f;
    let ty = chp.focus.y + (by - chp.focus.y) * f;
    if (!this.follow) {
      tx = 512;
      ty = 512;
      tz = 1;
    }
    if (this.snapCamera) {
      this.cam.set(tx, ty, tz);
      this.snapCamera = false;
    } else {
      this.cam.update(tx, ty, tz, dt * (this.playing ? Math.max(1, this.speed * 0.85) : 1.6));
    }
    this.shakeT += dt;

    this.audio.update(b.painting && this.playing, b.speed * this.speed, b.width, b.mode);
    this.draw(st);
    this.emit();
  }

  private draw(st: ReturnType<Timeline["state"]>) {
    const { ctx, W, H, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // 桌面
    if (!this.deskGrad) {
      const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 10, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
      g.addColorStop(0, "#2e241c");
      g.addColorStop(0.55, "#1c1511");
      g.addColorStop(1, "#0d0a08");
      this.deskGrad = g;
    }
    ctx.fillStyle = this.deskGrad;
    ctx.fillRect(0, 0, W, H);

    // 相机
    const base = this.paperSize() / LOGO;
    const z = this.cam.zoom;
    const s = base * z;
    const amp = 16 * Math.exp(-this.shakeT * 6.5);
    const shX = amp * Math.sin(this.shakeT * 52) * 0.6;
    const shY = amp * Math.cos(this.shakeT * 47);
    const cx = W / 2 + shX;
    const cy = H / 2 - (this.H > this.W ? 40 : 14) + shY;
    const ox = cx - this.cam.x * s;
    const oy = cy - this.cam.y * s;
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);

    // 宣纸投影（预烘焙）+ 纸
    const pad = Painter.SHADOW_PAD;
    ctx.drawImage(this.shadowImg, -pad, -pad + 26, LOGO + pad * 2, LOGO + pad * 2);
    ctx.drawImage(this.paper, 0, 0, LOGO, LOGO);
    ctx.drawImage(this.ink, 0, 0, LOGO, LOGO);

    // 印章石
    if (st.seal) {
      const { x, y, size, p } = st.seal;
      if (p < 0.45) {
        const e = easeIn(p / 0.45);
        drawSealStone(ctx, x, y - (1 - e) * 60, size, 1 + 0.9 * (1 - e), 0.3 + 0.7 * e, e);
      } else if (p < 0.52) {
        drawSealStone(ctx, x, y, size, 1, 1, 1);
      } else if (p < 0.9) {
        const q = (p - 0.52) / 0.38;
        drawSealStone(ctx, x, y - q * 70, size, 1 + 0.8 * easeIn(q), 1 - q, 1 - q);
      }
    }

    // 砚台（纸外右侧）
    drawInkStone(ctx, INK.x, INK.y, this.clock);

    // 毛笔
    if (!st.brush.hidden) drawBrush(ctx, st.brush, this.clock, z);

    // 暗角
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!this.vignette) {
      const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(0,0,0,0.5)");
      this.vignette = v;
    }
    ctx.fillStyle = this.vignette;
    ctx.fillRect(0, 0, W, H);
  }
}
