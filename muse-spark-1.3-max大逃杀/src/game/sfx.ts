// Procedural WebAudio SFX — Fortnite-flavored synth, no external assets
export class Sfx {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  muted = false;
  private noiseBuf: AudioBuffer | null = null;
  private ambientNodes: AudioNode[] = [];

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 1.2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch { /* no audio */ }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setValueAtTime(m ? 0 : 0.55, this.ctx.currentTime);
  }

  private env(gain: GainNode, t0: number, peak: number, decay: number) {
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0011), t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
  }

  private osc(type: OscillatorType, f0: number, f1: number, dur: number, vol: number, delay = 0) {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
    this.env(g, t, vol, dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  private noise(dur: number, vol: number, filterFreq: number, type: BiquadFilterType = 'lowpass', delay = 0, q = 0.8) {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    src.playbackRate.value = 0.7 + Math.random() * 0.6;
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.value = filterFreq; f.Q.value = q;
    const g = this.ctx.createGain();
    this.env(g, t, vol, dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + dur + 0.05);
  }

  shoot(id: string, pitch = 1) {
    this.ensure();
    switch (id) {
      case 'ar':
        this.noise(0.14, 0.5, 3200 * pitch); this.osc('square', 220 * pitch, 70, 0.12, 0.25);
        break;
      case 'shotgun':
        this.noise(0.32, 0.75, 1600); this.osc('sine', 140, 35, 0.3, 0.6); this.noise(0.12, 0.4, 5200, 'highpass');
        break;
      case 'smg':
        this.noise(0.08, 0.32, 4200 * pitch); this.osc('square', 340 * pitch, 120, 0.07, 0.16);
        break;
      case 'sniper':
        this.noise(0.5, 0.7, 2400); this.osc('sawtooth', 160, 30, 0.45, 0.4); this.noise(0.3, 0.25, 700, 'lowpass', 0.08);
        break;
      case 'pistol':
        this.noise(0.11, 0.42, 3800); this.osc('square', 280 * pitch, 90, 0.09, 0.2);
        break;
      default:
        this.noise(0.12, 0.4, 3000);
    }
  }
  enemyShoot(dist: number) {
    const v = Math.max(0.05, 0.4 - dist * 0.004);
    this.noise(0.12, v, 1400); this.osc('square', 150, 60, 0.1, v * 0.5);
  }
  dryFire() { this.osc('square', 900, 700, 0.05, 0.12); }
  reload() {
    this.osc('square', 500, 300, 0.06, 0.15);
    this.noise(0.06, 0.2, 2500, 'bandpass', 0.12);
    this.osc('square', 650, 420, 0.06, 0.16, 0.3);
    this.noise(0.07, 0.25, 3200, 'bandpass', 0.55);
  }
  hit() { this.osc('sine', 1250, 900, 0.09, 0.3); this.noise(0.05, 0.15, 5000, 'highpass'); }
  headshot() { this.osc('sine', 1750, 1100, 0.12, 0.35); this.osc('sine', 2300, 1500, 0.1, 0.2, 0.03); }
  shieldBreak() { this.osc('sawtooth', 900, 120, 0.35, 0.3); this.noise(0.3, 0.35, 4500, 'highpass'); }
  eliminated() {
    this.osc('sine', 520, 520, 0.12, 0.3); this.osc('sine', 660, 660, 0.12, 0.3, 0.1);
    this.osc('sine', 880, 880, 0.22, 0.32, 0.2);
  }
  death() { this.osc('sawtooth', 300, 50, 0.7, 0.35); this.noise(0.5, 0.3, 800); }
  pickup() { this.osc('sine', 600, 1200, 0.12, 0.25); this.osc('sine', 900, 1600, 0.1, 0.18, 0.06); }
  rarePickup() {
    this.osc('triangle', 500, 1000, 0.14, 0.25); this.osc('triangle', 750, 1500, 0.14, 0.22, 0.08);
    this.osc('triangle', 1000, 2000, 0.2, 0.22, 0.16);
  }
  chest() { this.noise(0.15, 0.3, 1200); this.osc('triangle', 300, 600, 0.2, 0.25, 0.05); this.osc('triangle', 600, 1200, 0.25, 0.22, 0.18); }
  build() { this.noise(0.09, 0.4, 900); this.osc('sine', 180, 90, 0.1, 0.3); }
  buildBreak() { this.noise(0.3, 0.5, 1100); this.osc('sine', 220, 45, 0.3, 0.35); }
  heal() { this.osc('sine', 400, 800, 0.4, 0.15); this.osc('sine', 500, 1000, 0.4, 0.12, 0.2); }
  shieldPot() { this.osc('triangle', 700, 1400, 0.3, 0.18); this.noise(0.25, 0.1, 6000, 'highpass', 0.1); }
  stormWarn() { this.osc('sawtooth', 220, 110, 0.5, 0.2); this.osc('sawtooth', 220, 110, 0.5, 0.2, 0.6); }
  stormTick() { this.noise(0.2, 0.15, 500); this.osc('sine', 90, 60, 0.2, 0.2); }
  hurt() { this.noise(0.15, 0.3, 700); this.osc('sawtooth', 200, 80, 0.15, 0.2); }
  jump() { this.osc('sine', 300, 550, 0.12, 0.1); }
  land() { this.noise(0.08, 0.2, 600); }
  click() { this.osc('sine', 800, 600, 0.06, 0.18); }
  glider() { this.noise(0.6, 0.12, 1200, 'bandpass'); }
  victory() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => this.osc('triangle', n, n, 0.28, 0.28, i * 0.16));
  }
  swap() { this.noise(0.05, 0.15, 3000, 'bandpass'); this.osc('square', 700, 500, 0.04, 0.1); }

  startAmbient() {
    this.ensure();
    if (!this.ctx || !this.master || this.ambientNodes.length) return;
    // gentle wind loop
    const src = this.ctx.createBufferSource();
    if (!this.noiseBuf) return;
    src.buffer = this.noiseBuf; src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 320;
    const g = this.ctx.createGain(); g.gain.value = 0.045;
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.13;
    const lfoG = this.ctx.createGain(); lfoG.gain.value = 0.02;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(); lfo.start();
    this.ambientNodes = [src, lfo];
  }
}

export const sfx = new Sfx();
