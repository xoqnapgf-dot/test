import { luxStore, type Phase } from "../store/lux";

/**
 * Procedural sound design, all synthesized in Web Audio:
 *  - ballast hum of the containment lamps (scales with lux)
 *  - threshold alarm ticks when approaching 10 lx
 *  - the “organ roar” reported in 1944-REC during activation
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private humGain!: GainNode;
  private alarmGain!: GainNode;
  private organGain!: GainNode;
  private organ: OscillatorNode[] = [];
  private alarmTimer = 0;
  private started = false;
  private lastPhase: Phase = "nominal";

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    this.master.connect(comp).connect(ctx.destination);

    // --- lamp hum: 100 Hz + 200 Hz + faint 50 Hz, band-limited
    this.humGain = ctx.createGain();
    this.humGain.gain.value = 0;
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = "lowpass";
    humFilter.frequency.value = 420;
    this.humGain.connect(humFilter).connect(this.master);
    [50, 100, 200].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 2 ? "triangle" : "sine";
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = [0.25, 0.6, 0.18][i];
      o.connect(g).connect(this.humGain);
      o.start();
    });

    // --- alarm
    this.alarmGain = ctx.createGain();
    this.alarmGain.gain.value = 0;
    this.alarmGain.connect(this.master);

    // --- organ: dominant 7th cluster, slowly detuned
    this.organGain = ctx.createGain();
    this.organGain.gain.value = 0;
    const organFilter = ctx.createBiquadFilter();
    organFilter.type = "lowpass";
    organFilter.frequency.value = 900;
    organFilter.Q.value = 1.2;
    const conv = this.makeReverb(ctx, 3.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.organGain.connect(organFilter);
    organFilter.connect(this.master);
    organFilter.connect(conv).connect(wet).connect(this.master);
    const notes = [32.7, 65.4, 98.0, 130.8, 164.8, 196.0, 233.1, 261.6]; // C1 C2 G2 C3 E3 G3 Bb3 C4
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i < 2 ? "sine" : i % 2 ? "sawtooth" : "square";
      o.frequency.value = f;
      o.detune.value = (i % 3) * 4 - 4;
      const g = ctx.createGain();
      g.gain.value = i < 2 ? 0.5 : 0.11;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.11 + i * 0.037;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 3 + i;
      lfo.connect(lfoG).connect(o.detune);
      lfo.start();
      o.connect(g).connect(this.organGain);
      o.start();
      this.organ.push(o);
    });
    return ctx;
  }

  private makeReverb(ctx: AudioContext, seconds: number) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  /** Must be called from a user gesture. */
  start() {
    const ctx = this.ensure();
    if (ctx.state === "suspended") void ctx.resume();
    if (this.started) return;
    this.started = true;
    luxStore.subscribe(() => this.sync());
    this.sync();
  }

  private sync() {
    if (!this.ctx) return;
    const s = luxStore.getSnapshot();
    const now = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.audio ? 0.9 : 0, now, 0.08);
    // hum follows lamp power
    this.humGain.gain.setTargetAtTime(0.012 + s.lit * 0.03, now, 0.2);

    // alarm ticks when within the warning band
    const wantAlarm = s.phase === "nominal" && s.warn > 0.15;
    if (wantAlarm && !this.alarmTimer) {
      this.alarmTimer = window.setInterval(() => this.tick(), 520);
    } else if (!wantAlarm && this.alarmTimer) {
      clearInterval(this.alarmTimer);
      this.alarmTimer = 0;
    }

    if (s.phase !== this.lastPhase) {
      if (s.phase === "active") {
        this.organGain.gain.cancelScheduledValues(now);
        this.organGain.gain.setValueAtTime(0.0001, now);
        this.organGain.gain.exponentialRampToValueAtTime(0.42, now + 1.6);
        this.impact(now);
      } else if (s.phase === "restoring") {
        this.organGain.gain.cancelScheduledValues(now);
        this.organGain.gain.setTargetAtTime(0.0001, now + 0.3, 0.6);
      }
      this.lastPhase = s.phase;
    }
  }

  private tick() {
    if (!this.ctx) return;
    const s = luxStore.getSnapshot();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "square";
    o.frequency.value = 1240;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.05 * (0.3 + s.warn), now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    o.connect(g).connect(this.alarmGain);
    this.alarmGain.gain.value = 1;
    o.start(now);
    o.stop(now + 0.08);
  }

  /** The “lead-box” moment: a soft but deep pressure thump when darkness ignites. */
  private impact(now: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(120, now);
    o.frequency.exponentialRampToValueAtTime(28, now + 0.9);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.5, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    o.connect(g).connect(this.master);
    o.start(now);
    o.stop(now + 1.5);
    // white noise burst, high-passed: the hiss of a medium filling the room
    const len = ctx.sampleRate * 1.2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const ng = ctx.createGain();
    ng.gain.value = 0.12;
    src.connect(hp).connect(ng).connect(this.master);
    src.start(now);
  }
}

export const audioEngine = new AudioEngine();
