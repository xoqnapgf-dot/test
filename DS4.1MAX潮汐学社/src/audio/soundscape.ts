/**
 * A small generative score for the pavilion film.
 * Everything is synthesised at runtime — no external samples, no network.
 * Four layers: warm string pad, sparse prepared piano, tidal noise, structural ticks.
 */

type Mood = {
  root: number;
  chord: number[];
  brightness: number;
  density: number;
};

const MOODS: Mood[] = [
  { root: 55, chord: [0, 7, 12, 19], brightness: 900, density: 0.3 }, // landfall — open fifths
  { root: 58.27, chord: [0, 5, 12, 17], brightness: 1200, density: 0.62 }, // tectonics
  { root: 65.41, chord: [0, 4, 11, 16], brightness: 1500, density: 0.48 }, // envelope
  { root: 61.74, chord: [0, 7, 14, 19], brightness: 1250, density: 0.32 }, // section
  { root: 58.27, chord: [0, 3, 10, 15], brightness: 1050, density: 0.4 }, // material
  { root: 49, chord: [0, 7, 12, 16], brightness: 720, density: 0.24 }, // blue hour
];

const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

function midi(n: number) {
  return 440 * Math.pow(2, (n - 69) / 12);
}

export class Soundscape {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private wet: GainNode | null = null;
  private windGain: GainNode | null = null;
  private waterGain: GainNode | null = null;
  private padVoices: { osc: OscillatorNode; gain: GainNode }[] = [];
  private noiseBuffer: AudioBuffer | null = null;
  private timer: number | null = null;
  private running = false;
  private moodIndex = 0;
  private nextNote = 0;
  private bar = 0;
  private volume = 0.65;
  private td: Uint8Array<ArrayBuffer> = new Uint8Array(1024);

  get started() {
    return this.running;
  }

  async start() {
    if (this.running) {
      await this.ctx?.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC({ latencyHint: "interactive" });
    this.ctx = ctx;
    await ctx.resume();

    const master = ctx.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(this.volume, ctx.currentTime + 3.2);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -22;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.4;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.85;
    master.connect(comp);
    comp.connect(analyser);
    analyser.connect(ctx.destination);
    this.master = master;
    this.analyser = analyser;

    // generated hall impulse
    const convolver = ctx.createConvolver();
    const irLen = Math.floor(ctx.sampleRate * 3.2);
    const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < irLen; i++) {
        const t = i / irLen;
        const env = Math.pow(1 - t, 2.4) * (1 - Math.exp(-i / 300));
        d[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    convolver.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    convolver.connect(wet);
    wet.connect(master);
    this.wet = wet;

    // white noise source buffer reused for water + wind + percussion
    const nLen = Math.floor(ctx.sampleRate * 4);
    const nb = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    let last = 0;
    for (let i = 0; i < nLen; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.985 + white * 0.015;
      nd[i] = white * 0.4 + last * 4;
    }
    this.noiseBuffer = nb;

    // pad bed
    const padGain = ctx.createGain();
    padGain.gain.value = 0.0001;
    padGain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 4.0);
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 1100;
    padFilter.Q.value = 0.4;
    padGain.connect(padFilter);
    padFilter.connect(master);
    padFilter.connect(convolver);
    for (let i = 0; i < 4; i++) {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.value = MOODS[0].root * (1 + i * 0.0015) * (i === 3 ? 2 : 1);
      osc.detune.value = (i - 1.5) * 4;
      const g = ctx.createGain();
      g.gain.value = i === 3 ? 0.08 : 0.14;
      osc.connect(g);
      g.connect(padGain);
      osc.start();
      this.padVoices.push({ osc, gain: g });
    }
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();

    // tuning chord
    this.applyChord(MOODS[0], 2.0);

    // tidal layer
    const water = ctx.createBufferSource();
    water.buffer = nb;
    water.loop = true;
    const wFilter = ctx.createBiquadFilter();
    wFilter.type = "lowpass";
    wFilter.frequency.value = 520;
    wFilter.Q.value = 0.6;
    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.055;
    water.connect(wFilter);
    wFilter.connect(waterGain);
    waterGain.connect(master);
    water.start();
    this.waterGain = waterGain;

    const wind = ctx.createBufferSource();
    wind.buffer = nb;
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 760;
    windFilter.Q.value = 0.35;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.022;
    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    windGain.connect(convolver);
    wind.start();
    this.windGain = windGain;

    this.running = true;
    this.nextNote = ctx.currentTime + 1.4;
    this.timer = window.setInterval(() => this.schedule(), 220);
    this.schedule();
  }

  private applyChord(mood: Mood, glide = 1.6) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.padVoices.forEach(({ osc, gain }, i) => {
      const semis = mood.chord[i % mood.chord.length] + (i === 3 ? 12 : 0);
      const target = mood.root * Math.pow(2, semis / 12);
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.setValueAtTime(Math.max(20, osc.frequency.value), now);
      osc.frequency.exponentialRampToValueAtTime(target * (1 + (i % 2 ? 0.002 : -0.002)), now + glide);
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(i === 3 ? 0.055 : 0.12, now, 0.9);
    });
  }

  private pluck(freq: number, when: number, gainValue: number, decay: number, pan: number) {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const partials = [1, 2.005, 3.01, 4.98];
    const amps = [1, 0.36, 0.17, 0.08];
    const panNode = ctx.createStereoPanner();
    panNode.pan.value = pan;
    panNode.connect(this.master);
    if (this.wet) panNode.connect(this.wet);
    partials.forEach((partial, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.value = freq * partial;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gainValue * amps[i], when + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, when + decay * (1 - i * 0.16));
      osc.connect(g);
      g.connect(panNode);
      osc.start(when);
      osc.stop(when + decay + 0.1);
    });
  }

  private noiseBurst(when: number, freq: number, gainValue: number, duration: number, pan = 0) {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = 0.7 + Math.random() * 0.8;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    f.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gainValue, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    src.connect(f);
    f.connect(g);
    g.connect(p);
    p.connect(this.master);
    if (this.wet) p.connect(this.wet);
    src.start(when, Math.random() * 2, duration + 0.1);
  }

  private schedule() {
    if (!this.ctx || !this.running) return;
    const ctx = this.ctx;
    const mood = MOODS[this.moodIndex];
    const beat = 60 / 68;
    while (this.nextNote < ctx.currentTime + 0.6) {
      const when = this.nextNote;
      const beatIndex = this.bar % 8;
      if (beatIndex === 0) {
        this.applyChord(mood, 2.4);
        // low foundation
        this.pluck(mood.root, when, 0.055, 3.6, 0);
        this.pluck(mood.root * 2, when + 0.02, 0.03, 2.8, 0.1);
      }
      const open = Math.random();
      if (open < mood.density) {
        const note = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
        const freq = midi(60 + note + Math.round(Math.log2(mood.root / 55) * 12));
        this.pluck(freq, when + beat * 0.25, 0.05 + Math.random() * 0.035, 2.6 + Math.random() * 2.2, (Math.random() - 0.5) * 0.9);
      }
      if (this.moodIndex === 1 || this.moodIndex === 2) {
        if (beatIndex % 2 === 0) this.noiseBurst(when, 1500 + Math.random() * 900, 0.018, 0.13, (Math.random() - 0.5) * 0.7);
        if (Math.random() < 0.35) this.noiseBurst(when + beat / 2, 420, 0.012, 0.09, -0.2);
      }
      if (Math.random() < 0.28) {
        this.noiseBurst(when + beat * 0.6, 2400 + Math.random() * 1600, 0.008, 0.5, (Math.random() - 0.5) * 1.2);
      }
      if (Math.random() < 0.16) {
        // water droplet / lap
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(560 + Math.random() * 480, when);
        osc.frequency.exponentialRampToValueAtTime(160, when + 0.16);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.012, when);
        g.gain.exponentialRampToValueAtTime(0.0001, when + 0.3);
        osc.connect(g);
        g.connect(this.master!);
        osc.start(when);
        osc.stop(when + 0.34);
      }
      this.nextNote += beat / 2;
      if (this.nextNote > ctx.currentTime + 0.2) this.bar++;
    }
  }

  setMood(chapter: number) {
    const next = Math.max(0, Math.min(MOODS.length - 1, chapter));
    if (next === this.moodIndex) return;
    this.moodIndex = next;
    if (this.ctx) this.applyChord(MOODS[next], 3.0);
  }

  setEnvironment(wind: number, night: number) {
    if (!this.ctx || !this.windGain || !this.waterGain) return;
    const now = this.ctx.currentTime;
    this.windGain.gain.setTargetAtTime(0.014 + wind * 0.055, now, 1.2);
    this.waterGain.gain.setTargetAtTime(0.045 + wind * 0.02 + night * 0.008, now, 2);
    if (this.master) this.master.gain.setTargetAtTime(this.volume * (0.9 + night * 0.1), now, 1.0);
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(this.volume, this.ctx.currentTime + 0.25);
    }
  }

  getLevel() {
    if (!this.analyser) return 0;
    this.analyser.getByteTimeDomainData(this.td);
    let sum = 0;
    for (let i = 0; i < this.td.length; i++) {
      const v = (this.td[i] - 128) / 128;
      sum += v * v;
    }
    return Math.sqrt(sum / this.td.length);
  }

  async suspend() {
    await this.ctx?.suspend();
  }

  async resume() {
    await this.ctx?.resume();
  }

  dispose() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    this.running = false;
    this.ctx?.close();
    this.ctx = null;
  }
}
