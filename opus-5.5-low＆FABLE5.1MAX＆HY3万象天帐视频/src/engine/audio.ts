// Generative score + SFX, fully synthesized with WebAudio (no files, works offline / file://)
const PENTA = [0, 3, 5, 7, 10]; // D minor pentatonic degrees
const BASE = 146.83; // D3

export class Score {
  ctx: BaseAudioContext;
  master: GainNode;
  music: GainNode;
  sfx: GainNode;
  rev: ConvolverNode;
  revGain: GainNode;
  droneNodes: { o: OscillatorNode; g: GainNode }[] = [];
  nextPluck = 0;
  mood = 'open';
  running = false;
  musicLevel = 1;

  constructor(ctx?: BaseAudioContext) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = ctx ?? new AC();
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = 0.9;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
    this.master.connect(comp).connect(c.destination);
    this.music = c.createGain(); this.music.gain.value = 0.55; this.music.connect(this.master);
    this.sfx = c.createGain(); this.sfx.gain.value = 0.6; this.sfx.connect(this.master);
    this.rev = c.createConvolver(); this.rev.buffer = this.impulse(4.5, 2.6);
    this.revGain = c.createGain(); this.revGain.gain.value = 0.5;
    this.rev.connect(this.revGain).connect(this.master);
    this.buildDrone();
  }

  impulse(sec: number, decay: number) {
    const c = this.ctx, len = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }

  buildDrone() {
    const c = this.ctx;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.7;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.05; const lfoG = c.createGain(); lfoG.gain.value = 220; lfo.connect(lfoG).connect(lp.frequency); lfo.start();
    lp.connect(this.music); lp.connect(this.rev);
    [[BASE / 2, 'sawtooth', 0.018], [BASE / 2 * 1.003, 'sawtooth', 0.018], [BASE * 0.75, 'triangle', 0.03], [BASE / 4, 'sine', 0.07]].forEach(([f, type, gv]) => {
      const o = c.createOscillator(); o.type = type as OscillatorType; o.frequency.value = f as number;
      const g = c.createGain(); g.gain.value = 0; o.connect(g).connect(lp); o.start();
      this.droneNodes.push({ o, g }); (g as GainNode & { target?: number }).target = gv as number;
    });
  }

  setRunning(on: boolean) {
    this.running = on;
    const now = this.ctx.currentTime;
    this.droneNodes.forEach(({ g }) => {
      const tg = (g as GainNode & { target?: number }).target ?? 0;
      g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(on ? tg : 0, now, on ? 1.5 : 0.3);
    });
    if (on && this.ctx.state === 'suspended' && 'resume' in this.ctx) (this.ctx as AudioContext).resume();
  }

  setMusicLevel(v: number) { this.musicLevel = v; this.music.gain.setTargetAtTime(0.55 * v, this.ctx.currentTime, 0.4); }
  duck(voice: boolean) { this.music.gain.setTargetAtTime((voice ? 0.36 : 0.55) * this.musicLevel, this.ctx.currentTime, 0.5); }

  setMood(m: string) {
    if (m === this.mood) return; this.mood = m;
    const shift: Record<string, number> = { omens: 1, end: 0, map: -5, cities: -5, eras: -2, five: 3 };
    const ratio = Math.pow(2, (shift[m] ?? 0) / 12);
    const now = this.ctx.currentTime;
    this.droneNodes.forEach(({ o }, i) => {
      const base = [BASE / 2, BASE / 2 * 1.003, BASE * 0.75, BASE / 4][i];
      o.frequency.setTargetAtTime(base * ratio, now, 2.5);
    });
  }

  tick() {
    if (!this.running) return;
    const c = this.ctx, now = c.currentTime;
    if (now < this.nextPluck) return;
    const dense = this.mood === 'cities' || this.mood === 'beings' ? 1.2 : this.mood === 'end' ? 3.5 : 2.2;
    const deg = PENTA[Math.floor(Math.random() * 5)] + 12 * Math.floor(Math.random() * 2);
    const f = BASE * Math.pow(2, deg / 12) * (this.mood === 'omens' && Math.random() < 0.3 ? Math.pow(2, 1 / 12) : 1);
    this.pluck(f, now + 0.02, 0.09 + Math.random() * 0.05);
    if (Math.random() < 0.35) this.pluck(f * 1.5, now + 0.18 + Math.random() * 0.2, 0.05);
    this.nextPluck = now + dense + Math.random() * dense;
  }

  pluck(f: number, t: number, vol: number) {
    const c = this.ctx;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + 3.2);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 1.2);
    [1, 2, 3.01].forEach((h, i) => { const o = c.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f * h; const og = c.createGain(); og.gain.value = [1, 0.35, 0.12][i]; o.connect(og).connect(lp); o.start(t); o.stop(t + 3.3); });
    lp.connect(g); g.connect(this.music); g.connect(this.rev);
  }

  bell(vol = 0.18, f = 98) {
    const c = this.ctx, t = c.currentTime + 0.02;
    [1, 2.76, 5.4, 8.93, 0.5].forEach((p, i) => {
      const o = c.createOscillator(); o.frequency.value = f * p; const g = c.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol / (i + 1), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + 7 / (i * 0.6 + 1));
      o.connect(g); g.connect(this.sfx); g.connect(this.rev); o.start(t); o.stop(t + 8);
    });
  }

  noise(dur: number) {
    const c = this.ctx, b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; return s;
  }

  stamp(vol = 0.5) {
    const c = this.ctx, t = c.currentTime + 0.01;
    const o = c.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o.connect(g).connect(this.sfx); o.start(t); o.stop(t + 0.5);
    const n = this.noise(0.12), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    const ng = c.createGain(); ng.gain.setValueAtTime(vol * 0.6, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    n.connect(lp).connect(ng).connect(this.sfx); ng.connect(this.rev); n.start(t);
  }

  whoosh(vol = 0.22) {
    const c = this.ctx, t = c.currentTime + 0.01, n = this.noise(1.4);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(200, t); bp.frequency.exponentialRampToValueAtTime(2400, t + 0.6); bp.frequency.exponentialRampToValueAtTime(300, t + 1.3);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.5); g.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
    n.connect(bp).connect(g); g.connect(this.sfx); g.connect(this.rev); n.start(t);
  }

  click(vol = 0.07) {
    const c = this.ctx, t = c.currentTime + 0.005, n = this.noise(0.03);
    const hp = c.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 3200; hp.Q.value = 4;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    n.connect(hp).connect(g).connect(this.sfx); n.start(t);
  }
}
