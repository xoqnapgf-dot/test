/* Procedural sound design – everything synthesised, works offline */
export class Sound {
  ctx: AudioContext | null = null;
  master!: GainNode;
  crowdGain!: GainNode;
  noiseBuf!: AudioBuffer;
  clapBuf!: AudioBuffer;
  enabled = true;
  voice = true;

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.enabled ? 0.9 : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);

    // white noise
    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // applause buffer: many random hand claps
    const clen = Math.floor(ctx.sampleRate * 3.2);
    this.clapBuf = ctx.createBuffer(2, clen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const cd = this.clapBuf.getChannelData(ch);
      const claps = 900;
      for (let c = 0; c < claps; c++) {
        const t = Math.pow(Math.random(), 1.6) * (clen - 3000);
        const start = Math.floor(t);
        const amp = (0.25 + Math.random() * 0.5) * (1 - t / clen);
        const dur = 400 + Math.random() * 700;
        for (let i = 0; i < dur; i++) {
          cd[start + i] += (Math.random() * 2 - 1) * amp * Math.exp(-i / (dur * 0.25));
        }
      }
    }

    // crowd ambience bed
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 520;
    const bp = ctx.createBiquadFilter();
    bp.type = "peaking";
    bp.frequency.value = 300;
    bp.gain.value = 6;
    this.crowdGain = ctx.createGain();
    this.crowdGain.gain.value = 0.045;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 0.015;
    lfo.connect(lfoG).connect(this.crowdGain.gain);
    lfo.start();
    src.connect(lp).connect(bp).connect(this.crowdGain).connect(this.master);
    src.start();
  }

  setEnabled(v: boolean) {
    this.enabled = v;
    if (this.ctx) this.master.gain.setTargetAtTime(v ? 0.9 : 0, this.ctx.currentTime, 0.05);
  }

  private pan(x: number) {
    const ctx = this.ctx!;
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) p.pan.value = Math.max(-1, Math.min(1, x));
    return p;
  }

  private burst(freq: number, q: number, gain: number, decay: number, x: number, dist: number, tone = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const att = 1 / (1 + dist * 0.35);
    const out = ctx.createGain();
    out.gain.value = gain * att;
    const p = this.pan(x * 0.6);
    if (p) out.connect(p).connect(this.master);
    else out.connect(this.master);

    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    f.Q.value = q;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(1, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + decay);
    n.connect(f).connect(ng).connect(out);
    n.start(t, Math.random() * 1.5);
    n.stop(t + decay + 0.02);

    if (tone > 0) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(tone, t);
      o.frequency.exponentialRampToValueAtTime(tone * 0.82, t + decay);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.6, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + decay * 0.8);
      o.connect(og).connect(out);
      o.start(t);
      o.stop(t + decay);
    }
  }

  table(intensity: number, x: number, dist: number) {
    const k = Math.min(1, 0.35 + intensity / 5);
    this.burst(2600 + Math.random() * 300, 4, 1.1 * k, 0.055, x, dist, 1450 + Math.random() * 80);
  }
  paddle(intensity: number, x: number, dist: number) {
    const k = Math.min(1.2, 0.45 + intensity / 18);
    this.burst(1700 + Math.random() * 200, 2.5, 1.5 * k, 0.07, x, dist, 820 + intensity * 12);
    this.burst(5200, 1.2, 0.35 * k, 0.02, x, dist);
  }
  net(x: number) {
    this.burst(420, 1.2, 0.8, 0.12, x, 2.5, 180);
  }
  floor(intensity: number, x: number, dist: number) {
    this.burst(1900, 3, 0.6 * Math.min(1, intensity / 3), 0.05, x, dist, 1100);
  }

  applause(level: number) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = this.clapBuf;
    s.playbackRate.value = 0.9 + Math.random() * 0.2;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1700;
    f.Q.value = 0.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.35 * level, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 3.1);
    s.connect(f).connect(g).connect(this.master);
    s.start(t);
    // crowd swell
    this.crowdGain.gain.cancelScheduledValues(t);
    this.crowdGain.gain.setValueAtTime(0.045, t);
    this.crowdGain.gain.linearRampToValueAtTime(0.045 + 0.08 * level, t + 0.25);
    this.crowdGain.gain.linearRampToValueAtTime(0.045, t + 2.8);
  }

  ooh() {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    this.crowdGain.gain.cancelScheduledValues(t);
    this.crowdGain.gain.setValueAtTime(0.045, t);
    this.crowdGain.gain.linearRampToValueAtTime(0.13, t + 0.3);
    this.crowdGain.gain.linearRampToValueAtTime(0.045, t + 1.6);
  }

  say(text: string) {
    if (!this.voice || !this.enabled) return;
    try {
      const ss = window.speechSynthesis;
      if (!ss) return;
      ss.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      u.rate = 1.05;
      u.volume = 0.8;
      ss.speak(u);
    } catch {
      /* ignore */
    }
  }
}
