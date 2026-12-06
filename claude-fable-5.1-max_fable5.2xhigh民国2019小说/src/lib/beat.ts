/*
 * 两套节拍，全部用 Web Audio 合成，不加载任何音频文件（file:// 下也能响）。
 * boombap：上卷“插电”的鼓机。88 BPM，底鼓 / 军鼓 / 踩镲 / 低音 / 一声五声音阶的拨弦。
 * clapper：下卷“不插电”的竹板。112 BPM，大板打拍、节子板加花。
 */

export type BeatKind = "boombap" | "clapper";

type Ctx = BaseAudioContext;

const BPM = 88;
const STEP = 60 / BPM / 4; // 十六分音长度（秒）
const CLAP_STEP = 60 / 112 / 4;
// 大板（低）落在拍上；节子板（高）加花，第二小节末尾一串“花点”
const BIG = new Set([0, 4, 8, 12, 16, 20, 24]);
const SMALL = new Set([2, 3, 6, 10, 11, 14, 18, 19, 22, 26, 27, 28, 29, 30]);
/** 给“板眼图”用：图上画的就是按钮打出来的这两小节 */
export const CLAPPER_BIG: ReadonlySet<number> = BIG;
export const CLAPPER_SMALL: ReadonlySet<number> = SMALL;
const KICK = new Set([0, 7, 10, 16, 20, 26]);
const SNARE = new Set([4, 12, 20, 28]);
const OPEN_HAT = new Set([14, 30]);
const BASS: Record<number, number> = { 0: 55, 7: 55, 10: 65.41, 16: 55, 20: 49, 26: 82.41 };
const PLUCK: Record<number, number> = { 2: 329.63, 6: 293.66, 18: 440, 22: 329.63, 29: 391.99 };

function noiseBuffer(ctx: Ctx) {
  const len = Math.floor(ctx.sampleRate * 0.5);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function kick(ctx: Ctx, out: AudioNode, t: number) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
  g.gain.setValueAtTime(1.0, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.4);
}

function snare(ctx: Ctx, out: AudioNode, t: number, noise: AudioBuffer) {
  const n = ctx.createBufferSource();
  n.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1900;
  bp.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.75, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  n.connect(bp).connect(g).connect(out);
  n.start(t);
  n.stop(t + 0.22);
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(190, t);
  const og = ctx.createGain();
  og.gain.setValueAtTime(0.4, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  o.connect(og).connect(out);
  o.start(t);
  o.stop(t + 0.1);
}

function hat(ctx: Ctx, out: AudioNode, t: number, noise: AudioBuffer, open: boolean, vel: number) {
  const n = ctx.createBufferSource();
  n.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 7200;
  const g = ctx.createGain();
  const dur = open ? 0.26 : 0.045;
  g.gain.setValueAtTime(0.22 * vel, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  n.connect(hp).connect(g).connect(out);
  n.start(t);
  n.stop(t + dur + 0.02);
}

function bass(ctx: Ctx, out: AudioNode, t: number, f: number) {
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(f, t);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
  o.connect(lp).connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.36);
}

function pluck(ctx: Ctx, out: AudioNode, t: number, f: number) {
  // 简单的 FM 拨弦，带一点琴弦的"锵"
  const car = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const mg = ctx.createGain();
  car.type = "sine";
  mod.type = "sine";
  car.frequency.value = f;
  mod.frequency.value = f * 2.01;
  mg.gain.setValueAtTime(f * 1.6, t);
  mg.gain.exponentialRampToValueAtTime(1, t + 0.25);
  mod.connect(mg).connect(car.frequency);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.16, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
  car.connect(g).connect(out);
  car.start(t);
  mod.start(t);
  car.stop(t + 0.6);
  mod.stop(t + 0.6);
}

function clack(ctx: Ctx, out: AudioNode, noise: AudioBuffer, t: number, f: number, vel: number, dur: number) {
  // 竹板：两支略失谐的三角波过一个带通，极快衰减，再叠一下很短的噪声“脆头”
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vel, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = f * 1.3;
  bp.Q.value = 2.2;
  for (const m of [1, 1.51]) {
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(f * m * 1.08, t);
    o.frequency.exponentialRampToValueAtTime(f * m, t + 0.02);
    o.connect(bp);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  bp.connect(g).connect(out);
  const n = ctx.createBufferSource();
  n.buffer = noise;
  const nf = ctx.createBiquadFilter();
  nf.type = "bandpass";
  nf.frequency.value = 3200;
  nf.Q.value = 0.8;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(vel * 0.5, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.012);
  n.connect(nf).connect(ng).connect(out);
  n.start(t);
  n.stop(t + 0.02);
}

function playClapStep(ctx: Ctx, out: AudioNode, noise: AudioBuffer, i: number, t: number) {
  const s = i % 32;
  if (BIG.has(s)) clack(ctx, out, noise, t, 620, s % 8 === 0 ? 1.0 : 0.8, 0.09);
  if (SMALL.has(s)) clack(ctx, out, noise, t, 1450, s >= 28 ? 0.42 : 0.5, 0.045);
}

const STEP_OF: Record<BeatKind, number> = { boombap: STEP, clapper: CLAP_STEP };

function playKind(kind: BeatKind, ctx: Ctx, out: AudioNode, noise: AudioBuffer, i: number, t: number) {
  if (kind === "clapper") playClapStep(ctx, out, noise, i, t);
  else playStep(ctx, out, noise, i, t);
}

function playStep(ctx: Ctx, out: AudioNode, noise: AudioBuffer, i: number, t: number) {
  const s = i % 32;
  if (KICK.has(s)) kick(ctx, out, t);
  if (SNARE.has(s)) snare(ctx, out, t, noise);
  if (s % 2 === 0 || s === 11 || s === 27) hat(ctx, out, t, noise, OPEN_HAT.has(s), s % 4 === 0 ? 1 : 0.6);
  if (BASS[s]) bass(ctx, out, t, BASS[s]);
  if (PLUCK[s]) pluck(ctx, out, t, PLUCK[s]);
}

function makeChain(ctx: Ctx) {
  const master = ctx.createGain();
  master.gain.value = 0.55;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 8;
  comp.ratio.value = 4;
  comp.attack.value = 0.004;
  comp.release.value = 0.18;
  master.connect(comp).connect(ctx.destination);
  return master;
}

class BeatEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private next = 0;
  private step = 0;
  private listeners = new Set<(playing: boolean, kind: BeatKind) => void>();
  playing = false;
  kind: BeatKind = "boombap";

  subscribe(fn: (playing: boolean, kind: BeatKind) => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.playing, this.kind));
  }

  get available() {
    return typeof window !== "undefined" && !!(window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);
  }

  private ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = makeChain(this.ctx) as GainNode;
    this.noise = noiseBuffer(this.ctx);
  }

  async start(kind: BeatKind = "boombap") {
    if (!this.available) return;
    this.ensure();
    const ctx = this.ctx!;
    if (ctx.state === "suspended") await ctx.resume();
    if (this.playing && this.kind === kind) return;
    if (this.timer != null) window.clearInterval(this.timer);
    this.kind = kind;
    this.playing = true;
    this.step = 0;
    this.next = ctx.currentTime + 0.06;
    const tick = () => {
      while (this.next < ctx.currentTime + 0.14) {
        playKind(this.kind, ctx, this.master!, this.noise!, this.step, this.next);
        this.next += STEP_OF[this.kind];
        this.step++;
      }
    };
    tick();
    this.timer = window.setInterval(tick, 30);
    this.emit();
  }

  stop() {
    if (this.timer != null) window.clearInterval(this.timer);
    this.timer = null;
    if (this.playing) {
      this.playing = false;
      // 让已经排好的音符自然衰减，再挂起上下文
      const ctx = this.ctx;
      window.setTimeout(() => {
        if (!this.playing && ctx && ctx.state === "running") void ctx.suspend();
      }, 500);
      this.emit();
    }
  }

  /** 同一种节拍再按一次是停；按另一种是换 */
  toggle(kind: BeatKind = "boombap") {
    if (this.playing && this.kind === kind) this.stop();
    else void this.start(kind);
  }

  /** 离线渲染 n 秒，返回峰值与 RMS（给自检脚本用，不在界面上出现） */
  async renderOffline(seconds = 4, kind: BeatKind = "boombap") {
    const OAC = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    const ctx = new OAC(2, Math.ceil(44100 * seconds), 44100);
    const master = makeChain(ctx);
    const noise = noiseBuffer(ctx);
    let t = 0.05;
    let i = 0;
    while (t < seconds) {
      playKind(kind, ctx, master, noise, i, t);
      t += STEP_OF[kind];
      i++;
    }
    const buf = await ctx.startRendering();
    let peak = 0;
    let sum = 0;
    let clipped = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let k = 0; k < d.length; k++) {
        const v = Math.abs(d[k]);
        if (v > peak) peak = v;
        if (v >= 0.999) clipped++;
        sum += v * v;
      }
    }
    const rms = Math.sqrt(sum / (buf.length * buf.numberOfChannels));
    return { peak, peakDb: 20 * Math.log10(peak), rms, rmsDb: 20 * Math.log10(rms), clipped, seconds };
  }
}

export const beat = new BeatEngine();

declare global {
  interface Window {
    __dxBeat?: BeatEngine;
  }
}
if (typeof window !== "undefined") window.__dxBeat = beat;
