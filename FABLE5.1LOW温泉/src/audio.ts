/**
 * Procedural audio engine — no audio files. Wind (filtered noise), hearth rumble (low oscillators),
 * bellows breath (band-passed noise bursts synced to the crank), dew drips (short sine pings).
 */
import { sim } from "./three/sim";

class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode;
  wind!: BiquadFilterNode;
  windGain!: GainNode;
  breathGain!: GainNode;
  breathFilter!: BiquadFilterNode;
  rumbleGain!: GainNode;
  dripGain!: GainNode;
  started = false;
  muted = false;
  lastCrank = 0;
  nextDrip = 0;
  raf = 0;

  start() {
    if (this.started) return;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    this.master.connect(ctx.destination);

    const noise = this.makeNoise(ctx);
    // wind
    this.wind = ctx.createBiquadFilter(); this.wind.type = "bandpass"; this.wind.frequency.value = 420; this.wind.Q.value = 0.6;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0.08;
    noise.connect(this.wind).connect(this.windGain).connect(this.master);
    // breath
    this.breathFilter = ctx.createBiquadFilter(); this.breathFilter.type = "bandpass"; this.breathFilter.frequency.value = 220; this.breathFilter.Q.value = 1.4;
    this.breathGain = ctx.createGain(); this.breathGain.gain.value = 0;
    noise.connect(this.breathFilter).connect(this.breathGain).connect(this.master);
    // hearth rumble
    this.rumbleGain = ctx.createGain(); this.rumbleGain.gain.value = 0;
    [38, 57, 71].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i === 0 ? "sine" : "triangle"; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = i === 0 ? 0.5 : 0.12; o.connect(g).connect(this.rumbleGain); o.start(); });
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 160;
    this.rumbleGain.connect(lp).connect(this.master);
    this.dripGain = ctx.createGain(); this.dripGain.gain.value = 0.35; this.dripGain.connect(this.master);

    this.started = true;
    const loop = () => { this.update(); this.raf = requestAnimationFrame(loop); };
    loop();
  }

  makeNoise(ctx: AudioContext) {
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.start();
    return src;
  }

  update() {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime;
    const night = 1 - sim.day;
    this.wind.frequency.setTargetAtTime(300 + 250 * night + Math.sin(sim.time * 0.3) * 80, t, 0.3);
    this.windGain.gain.setTargetAtTime(0.05 + 0.05 * night + 0.03 * sim.open, t, 0.5);
    // breath follows crank: inhale on rising half, exhale lower-pitched on falling half
    const ph = Math.sin(sim.crank);
    const dph = Math.cos(sim.crank);
    this.breathGain.gain.setTargetAtTime(sim.breath * (0.08 + 0.1 * Math.abs(ph)), t, 0.08);
    this.breathFilter.frequency.setTargetAtTime(dph > 0 ? 320 : 180, t, 0.15);
    this.rumbleGain.gain.setTargetAtTime(0.05 + 0.25 * Math.max(0, sim.heat - 0.3), t, 0.4);
    // drips
    if (sim.flow > 0.05 && sim.time > this.nextDrip) {
      this.nextDrip = sim.time + 0.12 + Math.random() * (1.2 - sim.flow);
      this.ping(ctx, 900 + Math.random() * 1600, 0.05 + 0.1 * sim.flow);
    }
  }

  ping(ctx: AudioContext, f: number, v: number) {
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
    o.frequency.exponentialRampToValueAtTime(f * 0.6, ctx.currentTime + 0.12);
    const g = ctx.createGain(); g.gain.setValueAtTime(v, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    o.connect(g).connect(this.dripGain); o.start(); o.stop(ctx.currentTime + 0.3);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.2);
  }

  resume() { this.ctx?.resume(); }
}

export const audio = new AudioEngine();
