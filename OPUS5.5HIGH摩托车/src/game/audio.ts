import { clamp } from "./math";

type Siren = { osc: OscillatorNode; gain: GainNode; rate: number; style: "wail" | "yelp" | "hilo"; base: number };

/**
 * Fully synthesized soundscape (no samples → no external assets).
 * Gain staging: voices → sfx(0.9)/music(0.3) → master → compressor → out.
 */
export class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private music!: GainNode;
  private noise!: AudioBuffer;
  private shaper!: WaveShaperNode;
  private muted = false;

  private engOsc1!: OscillatorNode;
  private engOsc2!: OscillatorNode;
  private engFilter!: BiquadFilterNode;
  private engAm!: GainNode;
  private engLfo!: OscillatorNode;
  private engGain!: GainNode;
  private squealFilter!: BiquadFilterNode;
  private squealGain!: GainNode;
  private windGain!: GainNode;
  private sirens: Siren[] = [];

  private musicTimer: number | null = null;
  private nextNote = 0;
  private step = 0;
  private musicLevel = 1;
  private musicOn = false;
  private lastUpdate = 0;

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AC: typeof AudioContext | undefined =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.22;
    comp.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.85;
    this.master.connect(comp);
    this.sfx = ctx.createGain();
    this.sfx.gain.value = 0.9;
    this.sfx.connect(this.master);
    this.music = ctx.createGain();
    this.music.gain.value = 0.3;
    this.music.connect(this.master);

    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    this.shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1;
      curve[i] = Math.tanh(x * 3.2);
    }
    this.shaper.curve = curve;
    this.shaper.connect(this.sfx);

    // ---- engine: two oscillators → lowpass → AM ("brap" firing pulses) → gain
    this.engGain = ctx.createGain();
    this.engGain.gain.value = 0;
    this.engGain.connect(this.sfx);
    this.engAm = ctx.createGain();
    this.engAm.gain.value = 0.65;
    this.engAm.connect(this.engGain);
    this.engFilter = ctx.createBiquadFilter();
    this.engFilter.type = "lowpass";
    this.engFilter.frequency.value = 800;
    this.engFilter.Q.value = 4;
    this.engFilter.connect(this.engAm);
    this.engOsc1 = ctx.createOscillator();
    this.engOsc1.type = "sawtooth";
    this.engOsc1.frequency.value = 70;
    this.engOsc1.connect(this.engFilter);
    this.engOsc2 = ctx.createOscillator();
    this.engOsc2.type = "square";
    this.engOsc2.frequency.value = 35;
    const sub = ctx.createGain();
    sub.gain.value = 0.55;
    this.engOsc2.connect(sub).connect(this.engFilter);
    this.engLfo = ctx.createOscillator();
    this.engLfo.type = "sine";
    this.engLfo.frequency.value = 20;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.35;
    this.engLfo.connect(lfoDepth).connect(this.engAm.gain);
    this.engOsc1.start();
    this.engOsc2.start();
    this.engLfo.start();

    // ---- tire squeal (band-passed noise)
    const sq = ctx.createBufferSource();
    sq.buffer = this.noise;
    sq.loop = true;
    this.squealFilter = ctx.createBiquadFilter();
    this.squealFilter.type = "bandpass";
    this.squealFilter.frequency.value = 2100;
    this.squealFilter.Q.value = 7;
    this.squealGain = ctx.createGain();
    this.squealGain.gain.value = 0;
    sq.connect(this.squealFilter).connect(this.squealGain).connect(this.sfx);
    sq.start();

    // ---- wind rush
    const wn = ctx.createBufferSource();
    wn.buffer = this.noise;
    wn.loop = true;
    wn.playbackRate.value = 0.7;
    const wf = ctx.createBiquadFilter();
    wf.type = "lowpass";
    wf.frequency.value = 520;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    wn.connect(wf).connect(this.windGain).connect(this.sfx);
    wn.start();

    // ---- sirens: up to 3 voices with different patterns; more voices = more chaos
    const styles: Siren["style"][] = ["wail", "yelp", "hilo"];
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      osc.type = i === 1 ? "square" : "triangle";
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2400;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      osc.connect(lp).connect(gain).connect(this.sfx);
      osc.start();
      this.sirens.push({ osc, gain, rate: [0.55, 3.2, 1.7][i], style: styles[i], base: [690, 880, 760][i] });
    }

    this.musicTimer = window.setInterval(() => this.schedule(), 25);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.05);
  }

  suspend() {
    if (this.ctx && this.ctx.state === "running") void this.ctx.suspend();
  }
  resume() {
    if (this.ctx && this.ctx.state === "suspended") void this.ctx.resume();
  }

  /** Continuous voices; called every frame, internally throttled to ~30 Hz. */
  update(p: { speed: number; maxSpeed: number; slip: number; airborne: boolean; wanted: number; sirenNear: number; intensity: number; t: number }) {
    const ctx = this.ctx;
    if (!ctx) return;
    if (p.t - this.lastUpdate < 0.033) return;
    this.lastUpdate = p.t;
    const now = ctx.currentTime;
    const sr = clamp(p.speed / Math.max(1, p.maxSpeed), 0, 1.2);

    // gearbox: rpm climbs inside each gear then drops at the shift
    const gears = [0, 0.22, 0.42, 0.62, 0.82, 1.3];
    let g = 0;
    while (g < gears.length - 2 && sr > gears[g + 1]) g++;
    const within = clamp((sr - gears[g]) / (gears[g + 1] - gears[g]), 0, 1);
    const rpm = 0.3 + within * 0.7 + (p.airborne ? 0.25 : 0);
    const f = 52 + rpm * 88 + g * 7;
    this.engOsc1.frequency.setTargetAtTime(f, now, 0.04);
    this.engOsc2.frequency.setTargetAtTime(f * 0.5, now, 0.04);
    this.engLfo.frequency.setTargetAtTime(f / 3.1, now, 0.04);
    this.engFilter.frequency.setTargetAtTime(420 + rpm * 1700, now, 0.05);
    this.engGain.gain.setTargetAtTime((0.1 + sr * 0.07) * p.intensity, now, 0.08);

    const squeal = p.airborne ? 0 : clamp((p.slip - 0.15) * 1.7, 0, 1) * clamp(p.speed / 12, 0, 1);
    this.squealGain.gain.setTargetAtTime(squeal * 0.16 * p.intensity, now, 0.05);
    this.squealFilter.frequency.setTargetAtTime(1900 + Math.sin(p.t * 17) * 180 + squeal * 500, now, 0.03);
    this.windGain.gain.setTargetAtTime(sr * sr * 0.07 * p.intensity, now, 0.1);

    const voices = [0, 1, 1, 2, 2, 3][clamp(Math.round(p.wanted), 0, 5)];
    for (let i = 0; i < this.sirens.length; i++) {
      const s = this.sirens[i];
      let fr = s.base;
      if (s.style === "wail") fr = s.base + 330 * (0.5 + 0.5 * Math.sin(p.t * s.rate * Math.PI * 2));
      else if (s.style === "yelp") fr = s.base + 520 * ((p.t * s.rate) % 1);
      else fr = (p.t * s.rate) % 1 < 0.5 ? s.base + 200 : s.base;
      s.osc.frequency.setTargetAtTime(fr, now, 0.012);
      const on = i < voices ? 1 : 0;
      s.gain.gain.setTargetAtTime(on * (0.012 + 0.03 * p.sirenNear) * p.intensity, now, 0.12);
    }
  }

  // ------------------------------------------------------------------ one-shots
  private burst(dur: number, type: BiquadFilterType, f0: number, f1: number, q: number, gain: number, delay = 0, dest?: AudioNode) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(flt).connect(g).connect(dest ?? this.sfx);
    src.start(t, Math.random() * Math.max(0, 1.9 - dur));
    src.stop(t + dur + 0.05);
  }

  private tone(type: OscillatorType, f0: number, f1: number, dur: number, gain: number, delay = 0, dest?: AudioNode) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(dest ?? this.sfx);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  impact(i: number) {
    const k = clamp(i, 0.08, 1);
    this.tone("sine", 140, 38, 0.2, 0.55 * k);
    this.burst(0.14, "lowpass", 1600, 300, 1, 0.45 * k);
  }

  crunch(i: number) {
    const k = clamp(i, 0.1, 1);
    this.burst(0.3, "bandpass", 1100, 260, 2.2, 0.6 * k, 0, this.shaper);
    for (let n = 0; n < 3; n++) this.burst(0.07, "bandpass", 2600 + n * 700, 1800, 9, 0.22 * k, 0.02 + n * 0.045);
    this.tone("square", 210, 70, 0.14, 0.12 * k, 0, this.shaper);
  }

  explosion(i = 1) {
    const k = clamp(i, 0.2, 1.2);
    this.burst(1.0, "lowpass", 2400, 90, 0.8, 0.85 * k);
    this.burst(0.35, "highpass", 3000, 900, 0.7, 0.2 * k);
    this.tone("sine", 95, 28, 0.7, 0.8 * k);
    this.debris();
  }

  debris() {
    for (let n = 0; n < 5; n++) this.tone("triangle", 1200 + Math.random() * 1800, 900, 0.05, 0.06, 0.08 + Math.random() * 0.35);
  }

  breakProp() {
    this.burst(0.12, "highpass", 2400, 1200, 1.2, 0.3);
    this.tone("triangle", 320, 110, 0.12, 0.18);
  }

  whoosh() {
    this.burst(0.3, "bandpass", 500, 3200, 3, 0.35);
    this.tone("square", 1320, 1760, 0.08, 0.05, 0.12);
  }

  blip(n = 0) {
    const f = 660 * Math.pow(2, n / 12);
    this.tone("square", f, f * 1.01, 0.07, 0.06);
    this.tone("square", f * 1.5, f * 1.5, 0.08, 0.05, 0.06);
  }

  smash(chain: number) {
    this.crunch(1);
    this.explosion(0.9);
    const steps = [0, 4, 7, 12, 16];
    for (let n = 0; n < Math.min(chain, 5); n++) this.tone("square", 520 * Math.pow(2, steps[n] / 12), 530 * Math.pow(2, steps[n] / 12), 0.09, 0.07, 0.05 + n * 0.06);
  }

  wantedUp(level: number) {
    for (let n = 0; n < 4; n++) this.tone("square", n % 2 ? 880 : 660, n % 2 ? 880 : 660, 0.09, 0.08, n * 0.1);
    this.tone("sawtooth", 200, 400 + level * 120, 0.5, 0.08);
  }

  land(i: number) {
    this.tone("sine", 110, 45, 0.16, 0.4 * clamp(i, 0.2, 1));
    this.burst(0.18, "lowpass", 900, 200, 1, 0.25 * clamp(i, 0.2, 1));
  }

  launch() {
    this.burst(0.25, "bandpass", 300, 1200, 2, 0.18);
  }

  busted() {
    this.tone("sawtooth", 420, 55, 1.4, 0.18);
    this.tone("square", 300, 40, 1.2, 0.08, 0.1);
    this.explosion(1.1);
  }

  start() {
    this.tone("square", 440, 440, 0.08, 0.06);
    this.tone("square", 660, 660, 0.08, 0.06, 0.09);
    this.tone("square", 990, 990, 0.14, 0.07, 0.18);
  }

  // ------------------------------------------------------------------ music
  setMusic(on: boolean, level: number) {
    if (on && !this.musicOn && this.ctx) {
      this.nextNote = this.ctx.currentTime + 0.08;
      this.step = 0;
    }
    this.musicOn = on;
    this.musicLevel = level;
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || !this.musicOn || ctx.state !== "running") return;
    const bpm = 126 + (this.musicLevel - 1) * 6;
    const sixteenth = 60 / bpm / 4;
    while (this.nextNote < ctx.currentTime + 0.12) {
      this.playStep(this.step, this.nextNote - ctx.currentTime);
      this.nextNote += sixteenth;
      this.step = (this.step + 1) % 32;
    }
  }

  private playStep(s: number, delay: number) {
    const lvl = this.musicLevel;
    const d = Math.max(0, delay);
    const m = this.music;
    const s16 = s % 16;
    if (s16 % 4 === 0) this.tone("sine", 150, 42, 0.24, 0.6, d, m);
    if (s16 % 4 === 2) this.burst(0.04, "highpass", 7500, 6000, 0.7, 0.12, d, m);
    if (lvl >= 3 && s16 % 2 === 1) this.burst(0.025, "highpass", 9000, 7000, 0.7, 0.05, d, m);
    if (lvl >= 2 && (s16 === 4 || s16 === 12)) {
      this.burst(0.16, "bandpass", 1900, 900, 0.9, 0.3, d, m);
      this.tone("triangle", 220, 120, 0.1, 0.12, d, m);
    }
    // E-minor pentatonic riff (E2 G2 A2 B2 D3)
    const E = 82.41, G = 98, A = 110, B = 123.47, D = 146.83;
    const riffA = [E, 0, E, G, 0, E, A, 0, E, 0, E, B, 0, A, G, 0];
    const riffB = [E, 0, E, G, 0, E, A, 0, D, 0, B, A, 0, G, A, 0];
    const note = (s < 16 ? riffA : riffB)[s16];
    if (note) {
      this.tone("sawtooth", note, note, 0.12, 0.16, d, m);
      this.tone("square", note * 0.5, note * 0.5, 0.12, 0.1, d, m);
    }
    if (lvl >= 4 && (s16 === 0 || s16 === 6 || s16 === 10)) {
      const chord = s < 16 ? [329.6, 392, 493.9] : [293.7, 370, 440];
      chord.forEach((f, i) => this.tone("square", f, f, 0.1, 0.035, d + i * 0.012, m));
    }
    if (lvl >= 5 && s16 % 8 === 7) this.tone("sawtooth", 990, 660, 0.12, 0.04, d, m);
  }

  dispose() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    if (this.ctx) void this.ctx.close();
    this.ctx = null;
  }
}
