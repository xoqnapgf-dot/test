// Fully synthesized adaptive audio (no external files): ambient pads per sandbox,
// generative bell melodies, wind bed and SFX — all WebAudio.

type Mood = { root: number; chord: number[]; scale: number[]; bright: number; tempo: number };

const MOODS: Mood[] = [
  { root: 146.83, chord: [0, 7, 12, 16], scale: [0, 2, 4, 7, 9, 12, 14], bright: 1400, tempo: 3.2 }, // hub D
  { root: 130.81, chord: [0, 7, 14, 19], scale: [0, 2, 7, 9, 12, 14, 19], bright: 1700, tempo: 2.6 }, // C
  { root: 164.81, chord: [0, 7, 11, 16], scale: [0, 4, 7, 11, 12, 16], bright: 2200, tempo: 2.2 }, // E maj7
  { root: 110.0, chord: [0, 7, 12, 15], scale: [0, 3, 7, 10, 12, 15], bright: 1500, tempo: 2.8 }, // A min
  { root: 123.47, chord: [0, 5, 10, 15], scale: [0, 2, 5, 7, 10, 12], bright: 1300, tempo: 3.0 }, // B quartal
  { root: 98.0, chord: [0, 7, 10, 15], scale: [0, 3, 5, 7, 10, 12], bright: 900, tempo: 3.6 }, // G min dark
  { root: 116.54, chord: [0, 7, 12, 14], scale: [0, 2, 7, 12, 14], bright: 1800, tempo: 1.8 }, // machines
  { root: 138.59, chord: [0, 4, 7, 11], scale: [0, 2, 4, 7, 9, 11, 12], bright: 1600, tempo: 2.4 }, // library
  { root: 103.83, chord: [0, 6, 11, 16], scale: [0, 1, 6, 7, 11, 12], bright: 1200, tempo: 3.4 }, // spacetime lydian-ish
  { root: 174.61, chord: [0, 4, 9, 14], scale: [0, 2, 4, 9, 11, 14, 16], bright: 2600, tempo: 2.0 }, // dream
  { root: 87.31, chord: [0, 7, 12, 19], scale: [0, 2, 5, 7, 9, 12], bright: 1500, tempo: 3.8 }, // brahman
  { root: 155.56, chord: [0, 7, 10, 14], scale: [0, 3, 7, 10, 14], bright: 2400, tempo: 1.6 }, // computer
  { root: 196.0, chord: [0, 5, 7, 12], scale: [0, 2, 5, 7, 9, 12, 14], bright: 2000, tempo: 2.4 }, // junction
  { root: 73.42, chord: [0, 7, 12, 17, 22], scale: [0, 2, 7, 9, 12, 14, 19, 21], bright: 3000, tempo: 2.2 }, // ?
];

const st = (root: number, semi: number) => root * Math.pow(2, semi / 12);

export class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode;
  music!: GainNode;
  sfxBus!: GainNode;
  reverb!: ConvolverNode;
  private padVoices: { gain: GainNode; oscs: OscillatorNode[]; filter: BiquadFilterNode }[] = [];
  private mood = 0;
  private bellTimer = 0;
  private musicVol = 0.6;
  private sfxVol = 0.8;
  private noiseBuf: AudioBuffer | null = null;

  start() {
    if (this.ctx) {
      this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);
    this.music = ctx.createGain();
    this.music.gain.value = this.musicVol;
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = this.sfxVol;
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(4.2, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.reverb.connect(wet).connect(this.master);
    this.music.connect(this.master);
    this.music.connect(this.reverb);
    this.sfxBus.connect(this.master);
    this.sfxBus.connect(this.reverb);
    // noise buffer
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = nb;
    this.wind();
    this.setMood(this.mood, true);
  }

  setVolumes(music: number, sfx: number) {
    this.musicVol = music;
    this.sfxVol = sfx;
    if (!this.ctx) return;
    this.music.gain.setTargetAtTime(music, this.ctx.currentTime, 0.2);
    this.sfxBus.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.2);
  }

  private impulse(sec: number, decay: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  private wind() {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 400;
    bp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lg = ctx.createGain();
    lg.gain.value = 250;
    lfo.connect(lg).connect(bp.frequency);
    const lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.11;
    const lg2 = ctx.createGain();
    lg2.gain.value = 0.03;
    lfo2.connect(lg2).connect(g.gain);
    src.connect(bp).connect(g).connect(this.music);
    src.start();
    lfo.start();
    lfo2.start();
  }

  setMood(i: number, force = false) {
    if (!this.ctx) {
      this.mood = i;
      return;
    }
    if (i === this.mood && !force && this.padVoices.length) return;
    this.mood = i;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // fade out old
    for (const v of this.padVoices) {
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setTargetAtTime(0, now, 1.2);
      v.oscs.forEach((o) => o.stop(now + 6));
    }
    this.padVoices = [];
    const m = MOODS[i % MOODS.length];
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(0.085, now, 2.0);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = m.bright;
    filter.Q.value = 0.6;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + Math.random() * 0.05;
    const lg = ctx.createGain();
    lg.gain.value = m.bright * 0.35;
    lfo.connect(lg).connect(filter.frequency);
    const oscs: OscillatorNode[] = [lfo];
    m.chord.forEach((semi, k) => {
      for (const det of [-7, 6]) {
        const o = ctx.createOscillator();
        o.type = k === 0 ? "sine" : "sawtooth";
        o.frequency.value = st(m.root, semi) * (k === 0 ? 0.5 : 1);
        o.detune.value = det + (Math.random() - 0.5) * 4;
        const og = ctx.createGain();
        og.gain.value = k === 0 ? 0.9 : 0.16 / (1 + k * 0.3);
        o.connect(og).connect(filter);
        o.start();
        oscs.push(o);
      }
    });
    filter.connect(gain).connect(this.music);
    lfo.start();
    this.padVoices.push({ gain, oscs, filter });
  }

  /** call each frame */
  update(dt: number) {
    if (!this.ctx) return;
    this.bellTimer -= dt;
    if (this.bellTimer <= 0) {
      const m = MOODS[this.mood % MOODS.length];
      this.bellTimer = m.tempo * (0.6 + Math.random() * 1.2);
      const semi = m.scale[Math.floor(Math.random() * m.scale.length)];
      const oct = Math.random() < 0.3 ? 2 : 1;
      this.bell(st(m.root * 2 * oct, semi), 0.045 + Math.random() * 0.03, this.music, 3.5);
      if (Math.random() < 0.35) {
        const s2 = m.scale[Math.floor(Math.random() * m.scale.length)];
        setTimeout(() => this.bell(st(m.root * 4, s2), 0.025, this.music, 3), 180 + Math.random() * 300);
      }
    }
  }

  private bell(freq: number, vol: number, dest: AudioNode, dur = 2.5) {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const mg = ctx.createGain();
    const g = ctx.createGain();
    car.frequency.value = freq;
    mod.frequency.value = freq * 3.5;
    mg.gain.setValueAtTime(freq * 2.2, t);
    mg.gain.exponentialRampToValueAtTime(freq * 0.05, t + dur * 0.6);
    mod.connect(mg).connect(car.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.connect(g).connect(dest);
    car.start(t);
    mod.start(t);
    car.stop(t + dur + 0.1);
    mod.stop(t + dur + 0.1);
  }

  private noiseHit(vol: number, freq: number, q: number, dur: number, type: BiquadFilterType = "bandpass", sweepTo?: number) {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  private tone(freq: number, vol: number, dur: number, type: OscillatorType = "sine", toFreq?: number, delay = 0) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  sfx(name: string) {
    if (!this.ctx) return;
    const m = MOODS[this.mood % MOODS.length];
    switch (name) {
      case "step":
        this.noiseHit(0.05, 900 + Math.random() * 500, 1.2, 0.09, "bandpass");
        break;
      case "ui":
        this.tone(1320, 0.04, 0.08, "sine");
        break;
      case "interact":
        this.bell(st(m.root * 4, m.scale[2]), 0.12, this.sfxBus, 2.2);
        this.bell(st(m.root * 4, m.scale[4] ?? 7), 0.06, this.sfxBus, 2.2);
        break;
      case "good":
        [0, 1, 2].forEach((k) => setTimeout(() => this.bell(st(m.root * 4, m.scale[k * 2 % m.scale.length] + (k === 2 ? 12 : 0)), 0.1, this.sfxBus, 2), k * 90));
        break;
      case "wrong":
        this.tone(110, 0.08, 0.35, "square", 92);
        this.tone(116, 0.06, 0.35, "square", 97);
        break;
      case "collect":
        m.scale.slice(0, 6).forEach((s, k) => setTimeout(() => this.bell(st(m.root * 4, s), 0.11, this.sfxBus, 3), k * 85));
        this.tone(st(m.root, 0), 0.15, 2.5, "sine");
        break;
      case "bridge":
        this.noiseHit(0.12, 120, 0.8, 2.4, "lowpass", 600);
        [0, 4, 7, 12, 16].forEach((s, k) => setTimeout(() => this.bell(st(m.root * 2, s), 0.07, this.sfxBus, 3), 300 + k * 220));
        break;
      case "pop":
        this.tone(900 + Math.random() * 400, 0.12, 0.18, "sine", 220);
        this.noiseHit(0.05, 3000, 1, 0.08, "highpass");
        break;
      case "whoosh":
        this.noiseHit(0.12, 300, 0.8, 1.2, "bandpass", 2400);
        break;
      case "gong":
        this.bell(st(m.root, 0), 0.3, this.sfxBus, 7);
        this.bell(st(m.root, 7), 0.12, this.sfxBus, 6);
        break;
      case "lever":
        this.noiseHit(0.15, 400, 2, 0.25, "bandpass", 120);
        this.tone(80, 0.15, 0.4, "triangle", 50);
        break;
      case "page":
        this.noiseHit(0.08, 2500, 0.6, 0.3, "highpass");
        break;
    }
  }
}

export const audio = new AudioEngine();
