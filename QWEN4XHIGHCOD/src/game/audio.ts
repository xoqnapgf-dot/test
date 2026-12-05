// =============== Procedural WebAudio — every sound synthesized, zero assets ===============
export class SFX {
  ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private windNodes: { src: AudioBufferSourceNode; gain: GainNode; lfo: OscillatorNode } | null = null;
  private vol = 0.8;
  private muted = false;
  private lastShot = 0;
  private lastBotShot = 0;
  private lastStep = 0;

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 8; comp.attack.value = 0.002; comp.release.value = 0.12;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.vol;
      this.master.connect(comp); comp.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch { this.ctx = null; }
  }

  setVolume(v: number) { this.vol = v; this.applyGain(); }
  setMuted(m: boolean) { this.muted = m; this.applyGain(); }
  private applyGain() {
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : this.vol, this.ctx.currentTime, 0.03);
  }
  suspend() { this.ctx?.suspend().catch(() => {}); }
  resume() { this.ctx?.resume().catch(() => {}); }

  private env(t0: number, peak: number, decay: number, attack = 0.002): GainNode | null {
    if (!this.ctx || !this.master) return null;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
    g.connect(this.master);
    return g;
  }
  private noise(t0: number, dur: number, filterType: BiquadFilterType, freq: number, q: number, peak: number, decay: number) {
    if (!this.ctx || !this.noiseBuf) return;
    const g = this.env(t0, peak, decay);
    if (!g) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = this.ctx.createBiquadFilter();
    f.type = filterType; f.frequency.value = freq; f.Q.value = q;
    src.connect(f); f.connect(g);
    src.start(t0, Math.random() * 0.4, dur + 0.1);
    src.stop(t0 + decay + 0.15);
  }
  private tone(t0: number, type: OscillatorType, f0: number, f1: number, dur: number, peak: number, decay: number) {
    if (!this.ctx) return;
    const g = this.env(t0, peak, decay);
    if (!g) return;
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    o.connect(g);
    o.start(t0); o.stop(t0 + decay + 0.15);
  }
  private now() { return this.ctx ? this.ctx.currentTime : 0; }

  shot() {
    if (!this.ctx) return;
    const t = this.now();
    if (t - this.lastShot < 0.03) return;
    this.lastShot = t;
    this.noise(t, 0.06, 'bandpass', 1500 + Math.random() * 700, 0.8, 0.5, 0.09);
    this.tone(t, 'square', 150, 55, 0.06, 0.22, 0.07);
    this.noise(t, 0.03, 'highpass', 5000, 0.7, 0.12, 0.03);
  }
  botShot(dist: number) {
    if (!this.ctx) return;
    const t = this.now();
    if (t - this.lastBotShot < 0.07) return;
    this.lastBotShot = t;
    const v = Math.max(0.03, 0.2 * (1 - dist / 46));
    this.noise(t, 0.07, 'lowpass', 850, 0.7, v, 0.12);
    this.tone(t, 'square', 110, 50, 0.07, v * 0.5, 0.09);
  }
  hit(kill: boolean, head: boolean) {
    if (!this.ctx) return;
    const t = this.now();
    if (kill) {
      this.tone(t, 'sine', head ? 1760 : 880, head ? 2200 : 1320, 0.07, 0.25, 0.1);
      this.tone(t + 0.06, 'sine', head ? 2200 : 1320, head ? 2640 : 1760, 0.06, 0.2, 0.12);
    } else {
      this.tone(t, 'sine', head ? 2000 : 2400, head ? 1600 : 1900, 0.025, 0.16, 0.035);
    }
  }
  reload() {
    if (!this.ctx) return;
    const t = this.now();
    this.noise(t + 0.05, 0.03, 'highpass', 2000, 1, 0.2, 0.05);
    this.noise(t + 0.55, 0.04, 'bandpass', 900, 2, 0.24, 0.07);
    this.noise(t + 1.15, 0.03, 'highpass', 2600, 1, 0.22, 0.05);
    this.tone(t + 1.18, 'square', 300, 180, 0.04, 0.1, 0.05);
  }
  empty() { if (this.ctx) this.tone(this.now(), 'square', 900, 700, 0.03, 0.08, 0.04); }
  jump() { if (this.ctx) this.noise(this.now(), 0.04, 'lowpass', 600, 0.6, 0.08, 0.07); }
  land() { if (this.ctx) this.noise(this.now(), 0.05, 'lowpass', 420, 0.6, 0.14, 0.09); }
  step() {
    if (!this.ctx) return;
    const t = this.now();
    if (t - this.lastStep < 0.24) return;
    this.lastStep = t;
    this.noise(t, 0.03, 'lowpass', 480 + Math.random() * 160, 0.5, 0.045, 0.05);
  }
  hurt() {
    if (!this.ctx) return;
    const t = this.now();
    this.tone(t, 'sine', 100, 55, 0.1, 0.3, 0.14);
    this.noise(t, 0.06, 'lowpass', 300, 0.6, 0.2, 0.1);
  }
  death() {
    if (!this.ctx) return;
    const t = this.now();
    this.tone(t, 'sawtooth', 220, 40, 0.7, 0.22, 0.8);
    this.noise(t, 0.3, 'lowpass', 500, 0.5, 0.25, 0.5);
  }
  wave() {
    if (!this.ctx) return;
    const t = this.now();
    this.tone(t, 'sawtooth', 110, 110, 0.22, 0.14, 0.26);
    this.tone(t + 0.24, 'sawtooth', 147, 147, 0.3, 0.16, 0.4);
    this.noise(t + 0.24, 0.1, 'highpass', 3000, 0.8, 0.08, 0.18);
  }
  clear() {
    if (!this.ctx) return;
    const t = this.now();
    this.tone(t, 'sine', 523, 523, 0.1, 0.18, 0.14);
    this.tone(t + 0.11, 'sine', 659, 659, 0.1, 0.18, 0.14);
    this.tone(t + 0.22, 'sine', 784, 784, 0.16, 0.2, 0.3);
  }
  streak() {
    if (this.ctx) {
      const t = this.now();
      this.tone(t, 'square', 660, 990, 0.09, 0.12, 0.12);
      this.tone(t + 0.1, 'square', 990, 1320, 0.1, 0.12, 0.16);
    }
  }
  spawn() { if (this.ctx) this.noise(this.now(), 0.08, 'bandpass', 500, 1.5, 0.07, 0.14); }
  click() { if (this.ctx) this.tone(this.now(), 'sine', 1300, 900, 0.02, 0.1, 0.035); }
  beep(final: boolean) {
    if (this.ctx) this.tone(this.now(), 'sine', final ? 1320 : 660, final ? 1320 : 660, final ? 0.22 : 0.08, 0.18, final ? 0.3 : 0.1);
  }
  startWind() {
    if (!this.ctx || !this.noiseBuf || !this.master || this.windNodes) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf; src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 380; f.Q.value = 0.4;
    const gain = this.ctx.createGain(); gain.gain.value = 0.035;
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoG = this.ctx.createGain(); lfoG.gain.value = 140;
    lfo.connect(lfoG); lfoG.connect(f.frequency);
    src.connect(f); f.connect(gain); gain.connect(this.master);
    src.start(); lfo.start();
    this.windNodes = { src, gain, lfo };
  }
  stopWind() {
    if (!this.windNodes) return;
    try { this.windNodes.src.stop(); this.windNodes.lfo.stop(); } catch { /* already stopped */ }
    this.windNodes.gain.disconnect();
    this.windNodes = null;
  }
  dispose() { this.stopWind(); this.ctx?.close().catch(() => {}); this.ctx = null; }
}