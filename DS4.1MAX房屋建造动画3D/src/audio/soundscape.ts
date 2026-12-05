/**
 * Original generative soundscape. Everything is synthesized at runtime so the
 * experience stays completely offline and has no sample-licensing dependency.
 */
type Voice = {
  oscillators: OscillatorNode[];
  gain: GainNode;
  filter: BiquadFilterNode;
};

export class Soundscape {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private pad: Voice | null = null;
  private windGain: GainNode | null = null;
  private waterGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private enabled = false;
  private started = false;
  private chapter = 0;
  private nextPulse = 0;
  private timer: number | null = null;

  get isEnabled() {
    return this.enabled;
  }

  get isReady() {
    return this.started;
  }

  async enable() {
    if (!this.ctx) this.build();
    if (!this.ctx || !this.master) return false;
    if (this.ctx.state === "suspended") await this.ctx.resume();
    this.enabled = true;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(0.52, this.ctx.currentTime, 1.8);
    this.ensureScheduler();
    return true;
  }

  disable() {
    this.enabled = false;
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.6);
    }
  }

  setChapter(index: number) {
    if (this.chapter === index) return;
    const previous = this.chapter;
    this.chapter = index;
    this.morphChapter(previous, index);
  }

  update(time: number, chapter: number, wind: number, altitude: number, isPlaying: boolean) {
    if (!this.ctx || !this.enabled) return;
    this.setChapter(chapter);
    const now = this.ctx.currentTime;
    if (this.windGain) this.windGain.gain.setTargetAtTime(0.008 + wind * 0.024, now, 1.2);
    if (this.waterGain) this.waterGain.gain.setTargetAtTime(0.006 + (1 - Math.min(1, altitude / 40)) * 0.012, now, 1.6);
    if (this.windFilter) this.windFilter.frequency.setTargetAtTime(320 + wind * 720, now, 1.5);
    if (this.master) {
      const musicalFloor = isPlaying ? 1 : 0.58;
      const target = this.enabled ? 0.5 * musicalFloor : 0.0001;
      this.master.gain.setTargetAtTime(target, now, 2.4);
    }
    void time;
  }

  private build() {
    const AudioContextClass = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.42;
    master.connect(compressor);
    compressor.connect(ctx.destination);
    this.master = master;

    const convolution = ctx.createConvolver();
    convolution.buffer = this.impulse(ctx, 4.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    convolution.connect(wet);
    wet.connect(master);
    this.reverb = convolution;

    const pad = this.createPad(ctx, master, convolution);
    this.pad = pad;
    const chord = [146.83, 220, 293.66, 349.23];
    pad.oscillators.forEach((osc, i) => {
      osc.frequency.value = chord[i % chord.length];
      osc.detune.value = [0, 4, -6, 8][i % 4];
    });

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.016;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 520;
    windFilter.Q.value = 0.6;
    this.windFilter = windFilter;
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuffer(ctx, 6);
    wind.loop = true;
    wind.connect(windFilter);
    windFilter.connect(this.windGain);
    this.windGain.connect(master);
    wind.start();

    this.waterGain = ctx.createGain();
    this.waterGain.gain.value = 0.012;
    const waterFilter = ctx.createBiquadFilter();
    waterFilter.type = "lowpass";
    waterFilter.frequency.value = 260;
    const water = ctx.createBufferSource();
    water.buffer = this.noiseBuffer(ctx, 8, 771);
    water.loop = true;
    water.connect(waterFilter);
    waterFilter.connect(this.waterGain);
    this.waterGain.connect(master);
    water.start();

    this.started = true;
    this.nextPulse = ctx.currentTime + 2.4;
  }

  private impulse(ctx: AudioContext, seconds: number) {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      let low = 0;
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.6);
        const noise = Math.random() * 2 - 1;
        low = low * 0.72 + noise * 0.28;
        data[i] = low * decay * (i < rate * 0.03 ? i / (rate * 0.03) : 1);
      }
    }
    return buffer;
  }

  private noiseBuffer(ctx: AudioContext, seconds: number, seed = 991) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    let s = seed;
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) {
        s = (s * 1664525 + 1013904223) >>> 0;
        data[i] = (s / 4294967296) * 2 - 1;
      }
    }
    return buffer;
  }

  private createPad(ctx: AudioContext, destination: AudioNode, reverb: ConvolverNode): Voice {
    const gain = ctx.createGain();
    gain.gain.value = 0.036;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 720;
    filter.Q.value = 0.8;
    const oscillators: OscillatorNode[] = [];
    const intervals = [0, 4, -6, 8];
    for (let i = 0; i < 4; i++) {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = [146.83, 220, 293.66, 349.23][i];
      osc.detune.value = intervals[i];
      const voiceGain = ctx.createGain();
      voiceGain.gain.value = i === 0 ? 0.36 : 0.16;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.045 + i * 0.017;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.025;
      lfo.connect(lfoGain);
      lfoGain.connect(voiceGain.gain);
      lfo.start();
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      oscillators.push(osc);
    }
    filter.connect(gain);
    gain.connect(destination);
    if (reverb) {
      const send = ctx.createGain();
      send.gain.value = 0.45;
      gain.connect(send);
      send.connect(reverb);
    }
    return { oscillators, gain, filter };
  }

  private ensureScheduler() {
    if (this.timer !== null) return;
    this.timer = window.setInterval(() => this.schedulePulse(), 260);
  }

  private schedulePulse() {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || !this.master) return;
    const now = ctx.currentTime;
    if (now < this.nextPulse) return;
    const chapter = this.chapter;
    const bpm = chapter === 1 ? 82 : chapter === 5 ? 62 : 54;
    this.nextPulse = now + 60 / bpm / 2;
    const roots = [
      [293.66, 440, 587.33, 698.46],
      [246.94, 369.99, 493.88, 587.33],
      [220, 329.63, 440, 554.37],
      [196, 293.66, 392, 493.88],
      [174.61, 261.63, 349.23, 440],
      [146.83, 220, 293.66, 369.99],
      [130.81, 196, 261.63, 329.63],
    ][chapter] ?? [146.83, 220, 293.66, 369.99];
    const note = roots[Math.floor(Math.random() * roots.length)];
    this.pluck(note, 2.8 + Math.random() * 2.2, chapter === 1 ? 0.042 : 0.058);
    if (chapter === 1 && Math.random() > 0.52) this.subThump(now + 0.02);
    if (chapter === 5 || chapter === 6) {
      if (Math.random() > 0.7) this.pluck(note * 2, 3.6, 0.026);
    }
  }

  private pluck(freq: number, duration: number, level: number) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const overtone = ctx.createOscillator();
    overtone.type = "sine";
    overtone.frequency.value = freq * 2.01;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(level, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = 0.2;
    const pan = ctx.createStereoPanner();
    pan.pan.value = (Math.random() - 0.5) * 0.7;
    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(pan);
    pan.connect(master);
    if (this.reverb) {
      const send = ctx.createGain();
      send.gain.value = 0.52;
      pan.connect(send);
      send.connect(this.reverb);
    }
    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.1);
    overtone.stop(now + duration + 0.1);
  }

  private subThump(when: number) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(78, when);
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.28);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.06, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.4);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(when);
    osc.stop(when + 0.45);
  }

  private morphChapter(from: number, to: number) {
    if (!this.ctx || !this.pad) return;
    const now = this.ctx.currentTime;
    const chords: number[][] = [
      [146.83, 220, 293.66, 349.23],
      [123.47, 185, 246.94, 293.66],
      [110, 164.81, 220, 261.63],
      [98, 146.83, 196, 246.94],
      [87.31, 130.81, 174.61, 220],
      [73.42, 110, 146.83, 185],
      [65.41, 98, 130.81, 174.61],
    ];
    const chord = chords[to] ?? chords[from];
    this.pad.oscillators.forEach((osc, i) => {
      osc.frequency.setTargetAtTime(chord[i % chord.length], now, 2.6);
      osc.detune.setTargetAtTime([0, 4, -6, 8][i % 4], now, 3.2);
    });
    this.pad.filter.frequency.setTargetAtTime(to >= 5 ? 520 : 760 + to * 60, now, 2.8);
  }

  dispose() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.enabled = false;
  }
}
