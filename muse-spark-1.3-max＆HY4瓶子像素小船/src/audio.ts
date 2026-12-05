/* ============================================================
   Procedural sea ambience — 100% synthesized WebAudio, no files.
   Brown-noise surf + wind hiss + random hull creaks + cannon.
   ============================================================ */

export class SeaAmbience {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private surfGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private creakTimer: number | null = null;
  private started = false;
  sea = 0.4;
  wind = 0.4;

  get isOn() { return this.started; }

  private ensure(): AudioContext {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
    }
    return this.ctx;
  }

  private noiseBuffer(ctx: AudioContext, seconds: number, brown = true): AudioBuffer {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.2;
      } else {
        d[i] = w * 0.5;
      }
    }
    return buf;
  }

  start() {
    if (this.started) return;
    const ctx = this.ensure();
    if (ctx.state === 'suspended') void ctx.resume();
    this.master = ctx.createGain();
    this.master.gain.value = 0.0;
    this.master.connect(ctx.destination);
    this.master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2.0);

    // surf: looped brown noise → lowpass with slow swell LFO
    const surf = ctx.createBufferSource();
    surf.buffer = this.noiseBuffer(ctx, 5, true);
    surf.loop = true;
    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.value = 420;
    surfFilter.Q.value = 0.4;
    this.surfGain = ctx.createGain();
    this.surfGain.gain.value = 0.55;
    const swell = ctx.createOscillator();
    swell.type = 'sine';
    swell.frequency.value = 0.09;
    const swellAmt = ctx.createGain();
    swellAmt.gain.value = 0.22;
    swell.connect(swellAmt);
    swellAmt.connect(this.surfGain.gain);
    surf.connect(surfFilter);
    surfFilter.connect(this.surfGain);
    this.surfGain.connect(this.master);
    surf.start();
    swell.start();

    // wind: white noise → bandpass, gain follows wind slider
    const air = ctx.createBufferSource();
    air.buffer = this.noiseBuffer(ctx, 3, false);
    air.loop = true;
    air.playbackRate.value = 0.7;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 900;
    airFilter.Q.value = 0.6;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.05;
    air.connect(airFilter);
    airFilter.connect(this.windGain);
    this.windGain.connect(this.master);
    air.start();

    this.started = true;
    this.applyLevels();
    this.scheduleCreak();
  }

  stop() {
    if (!this.started || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const master = this.master;
    master.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.6);
    if (this.creakTimer !== null) {
      window.clearTimeout(this.creakTimer);
      this.creakTimer = null;
    }
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
      this.ctx = null;
      this.master = null;
      this.surfGain = null;
      this.windGain = null;
      this.started = false;
    }, 800);
  }

  applyLevels() {
    if (!this.ctx || !this.surfGain || !this.windGain) return;
    const t = this.ctx.currentTime;
    this.surfGain.gain.setTargetAtTime(0.3 + this.sea * 0.65, t, 0.8);
    this.windGain.gain.setTargetAtTime(0.015 + this.wind * 0.11, t, 0.8);
  }

  private scheduleCreak() {
    if (!this.started) return;
    const delay = 7000 + Math.random() * 14000;
    this.creakTimer = window.setTimeout(() => {
      this.creak();
      this.scheduleCreak();
    }, delay);
  }

  /** Wooden hull creak: pitch-swept sawtooth through a narrow bandpass. */
  private creak() {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const f0 = 70 + Math.random() * 60;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.linearRampToValueAtTime(f0 * (0.6 + Math.random() * 0.3), t + 1.1);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 300 + Math.random() * 250;
    bp.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.05, t + 0.25);
    g.gain.linearRampToValueAtTime(0, t + 1.2);
    osc.connect(bp); bp.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 1.3);
  }

  /** Cannon boom: low sine thump + noise burst. `dist` 0..1 softens with distance. */
  boom(dist = 0) {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const vol = 0.5 * (1 - dist * 0.5);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(68, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.75);
    const nz = ctx.createBufferSource();
    nz.buffer = this.noiseBuffer(ctx, 0.4, false);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 900;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(vol * 0.7, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    nz.connect(lp); lp.connect(ng); ng.connect(this.master);
    nz.start(t);
  }

  /** Distant thunder rumble for storm flashes. */
  thunder() {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.4 + Math.random() * 0.8;
    const nz = ctx.createBufferSource();
    nz.buffer = this.noiseBuffer(ctx, 2.2, true);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 140;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.4, t + 0.3);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    nz.connect(lp); lp.connect(g); g.connect(this.master);
    nz.start(t);
  }

  /** Small splash tick. */
  splash() {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const nz = ctx.createBufferSource();
    nz.buffer = this.noiseBuffer(ctx, 0.25, false);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    nz.connect(hp); hp.connect(g); g.connect(this.master);
    nz.start(t);
  }
}
