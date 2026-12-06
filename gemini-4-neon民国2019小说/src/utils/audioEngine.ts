import type { BeatPresetId } from '../data/novel';

export interface PresetConfig {
  id: BeatPresetId;
  name: string;
  subtitle: string;
  bpm: number;
  swing: number;
}

export const BEAT_PRESETS: Record<BeatPresetId, PresetConfig> = {
  beiping: {
    id: 'beiping',
    name: '北平冰窖',
    subtitle: 'Boom-Bap × 京韵板鼓',
    bpm: 92,
    swing: 0.08,
  },
  cambridge: {
    id: 'cambridge',
    name: '康桥雪夜',
    subtitle: 'Lo-Fi 电钢 × 轻刷拍',
    bpm: 78,
    swing: 0.11,
  },
  newyork: {
    id: 'newyork',
    name: '曼斯街京韵',
    subtitle: '东海岸重鼓 × 西皮檀板',
    bpm: 96,
    swing: 0.06,
  },
  sharpwater: {
    id: 'sharpwater',
    name: '五九现场',
    subtitle: '水滴采样 × 颂歌底鼓',
    bpm: 108,
    swing: 0.03,
  },
};

type StepListener = (step: number, preset: BeatPresetId, peak: number) => void;

class UndergroundAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private vinylNode: AudioBufferSourceNode | null = null;
  private vinylGain: GainNode | null = null;

  private timer: number | null = null;
  private step = 0;
  private isPlaying = false;
  private preset: BeatPresetId = 'beiping';
  private volume = 0.55;
  private vinylEnabled = true;
  private listeners = new Set<StepListener>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      this.master = this.ctx.createGain();
      this.master.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.master.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 1.5);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private startVinylCrackle() {
    const ctx = this.ctx;
    if (!ctx || !this.master || this.vinylNode) return;
    const seconds = 4;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      // Soft pink-ish dust + occasional tiny crackle pops
      const white = Math.random() * 2 - 1;
      last = last * 0.92 + white * 0.08;
      let sample = last * 0.14;
      if (Math.random() < 0.00055) {
        sample += (Math.random() * 2 - 1) * 0.55;
      }
      data[i] = sample;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, ctx.currentTime);
    hp.Q.setValueAtTime(0.8, ctx.currentTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(this.vinylEnabled ? 0.14 : 0.0001, ctx.currentTime);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    src.start();
    this.vinylNode = src;
    this.vinylGain = g;
  }

  private stopVinylCrackle() {
    if (this.vinylNode) {
      try {
        this.vinylNode.stop();
        this.vinylNode.disconnect();
      } catch {
        // noop
      }
      this.vinylNode = null;
      this.vinylGain = null;
    }
  }

  public subscribe(fn: StepListener) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public getState() {
    return {
      isPlaying: this.isPlaying,
      preset: this.preset,
      volume: this.volume,
      vinylEnabled: this.vinylEnabled,
      step: this.step,
    };
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public setVinyl(enabled: boolean) {
    this.vinylEnabled = enabled;
    if (this.vinylGain && this.ctx) {
      this.vinylGain.gain.setTargetAtTime(enabled ? 0.14 : 0.0001, this.ctx.currentTime, 0.08);
    }
  }

  public play(preset?: BeatPresetId) {
    if (preset) this.preset = preset;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.stopTimerOnly();
    this.isPlaying = true;
    this.startVinylCrackle();
    this.scheduleLoop();
    return true;
  }

  public setPreset(preset: BeatPresetId, autoPlay = false) {
    this.preset = preset;
    if (this.isPlaying) {
      this.stopTimerOnly();
      this.scheduleLoop();
    } else if (autoPlay) {
      this.play(preset);
    }
  }

  public stop() {
    this.stopTimerOnly();
    this.stopVinylCrackle();
    this.isPlaying = false;
    this.step = 0;
    this.emit(0, 0);
  }

  private stopTimerOnly() {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private emit(step: number, peak: number) {
    for (const fn of this.listeners) fn(step, this.preset, peak);
  }

  private scheduleLoop() {
    if (!this.isPlaying || !this.ctx) return;
    const cfg = BEAT_PRESETS[this.preset];
    const sixteenthMs = (60 / cfg.bpm / 4) * 1000;
    const currentStep = this.step % 16;
    const t = this.ctx.currentTime + 0.015;

    const peak = this.triggerStep(this.preset, currentStep, t);
    this.emit(currentStep, peak);

    const isOdd = currentStep % 2 === 1;
    const delay = isOdd ? sixteenthMs * (1 - cfg.swing) : sixteenthMs * (1 + cfg.swing);
    this.step = (this.step + 1) % 16;

    this.timer = window.setTimeout(() => this.scheduleLoop(), Math.max(40, delay));
  }

  private triggerStep(preset: BeatPresetId, s: number, t: number): number {
    let peak = 0.12;
    if (preset === 'beiping') {
      // 92 BPM dusty boom-bap + Peking bangu woodblock + D pentatonic bass
      if ([0, 7, 10].includes(s)) {
        this.kick(t, 145, 42, 0.72, 0.24);
        peak = 0.92;
      }
      if ([4, 12].includes(s)) {
        this.snare(t, 0.42, 1650);
        peak = Math.max(peak, 0.78);
      }
      if (s % 2 === 0) {
        this.hat(t, s % 4 === 2 ? 0.14 : 0.08, 0.045);
      }
      if ([3, 11, 14].includes(s)) {
        this.bangu(t, s === 14 ? 0.26 : 0.17, s === 11 ? 1120 : 940);
        peak = Math.max(peak, 0.55);
      }
      const bassNotes: Record<number, number> = { 0: 73.42, 7: 87.31, 10: 98.0, 14: 65.41 };
      if (bassNotes[s]) this.bassPluck(t, bassNotes[s], 0.26, 0.28);
    } else if (preset === 'cambridge') {
      // 78 BPM mellow snowfall Rhodes + soft kick & rimshot
      if ([0, 10].includes(s)) {
        this.kick(t, 110, 44, 0.45, 0.28);
        peak = 0.65;
      }
      if ([4, 12].includes(s)) {
        this.rim(t, 0.24);
        peak = Math.max(peak, 0.48);
      }
      if ([2, 6, 10, 14].includes(s)) {
        this.hat(t, 0.06, 0.06);
      }
      if (s === 0) this.rhodesChord(t, [220, 261.63, 329.63, 392], 0.11, 1.3);
      if (s === 8) this.rhodesChord(t, [174.61, 220, 261.63, 329.63], 0.1, 1.2);
      if ([6, 15].includes(s)) this.waterPing(t, s === 6 ? 659.25 : 523.25, 0.06);
    } else if (preset === 'newyork') {
      // 96 BPM hard East-Coast + crisp opera clapper + pentatonic motif
      if ([0, 2, 7, 10, 15].includes(s)) {
        this.kick(t, 158, 39, s === 2 || s === 15 ? 0.42 : 0.78, 0.22);
        peak = Math.max(peak, s === 0 || s === 10 ? 0.95 : 0.6);
      }
      if ([4, 12].includes(s)) {
        this.snare(t, 0.5, 2100);
        peak = Math.max(peak, 0.85);
      }
      this.hat(t, s % 2 === 0 ? 0.11 : 0.055, s === 14 ? 0.12 : 0.035);
      if ([0, 4, 6, 12, 13].includes(s)) {
        this.bangu(t, 0.22, s === 6 ? 1320 : 1040);
      }
      const motif: Record<number, number> = {
        0: 293.66,
        3: 329.63,
        6: 392.0,
        8: 440.0,
        12: 392.0,
        14: 329.63,
      };
      if (motif[s]) this.operaPluck(t, motif[s], 0.12, 0.18);
      const bass: Record<number, number> = { 0: 73.42, 7: 73.42, 10: 82.41, 12: 98.0 };
      if (bass[s]) this.bassPluck(t, bass[s], 0.3, 0.24);
    } else {
      // sharpwater 108 BPM driving anthem + crystalline water drop pings
      if ([0, 3, 6, 8, 11].includes(s)) {
        this.kick(t, 165, 38, s === 0 || s === 8 ? 0.82 : 0.54, 0.21);
        peak = Math.max(peak, s === 0 || s === 8 ? 0.98 : 0.68);
      }
      if ([4, 12].includes(s)) {
        this.snare(t, 0.52, 1900);
        this.bangu(t, 0.2, 1180);
        peak = Math.max(peak, 0.88);
      }
      if (s === 15) this.snare(t, 0.25, 2400);
      this.hat(t, s % 2 === 0 ? 0.12 : 0.06, 0.04);
      const drops: Record<number, number> = { 0: 880, 4: 1174.66, 10: 1046.5, 14: 1318.5 };
      if (drops[s]) this.waterPing(t, drops[s], 0.095);
      const sub: Record<number, number> = { 0: 65.41, 6: 73.42, 8: 82.41, 14: 98.0 };
      if (sub[s]) this.bassPluck(t, sub[s], 0.32, 0.25);
    }
    return peak;
  }

  private kick(t: number, startHz: number, endHz: number, gain: number, dur: number) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + dur * 0.45);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private snare(t: number, gain: number, freq: number) {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq, t);
    bp.Q.setValueAtTime(1.1, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.16);

    // Body tone
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, t);
    body.frequency.exponentialRampToValueAtTime(110, t + 0.07);
    bg.gain.setValueAtTime(gain * 0.45, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    body.connect(bg);
    bg.connect(this.master);
    body.start(t);
    body.stop(t + 0.09);
  }

  private hat(t: number, gain: number, dur: number) {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.01);
  }

  private bangu(t: number, gain: number, freq: number) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.045);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.06);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  private rim(t: number, gain: number) {
    this.bangu(t, gain, 680);
  }

  private bassPluck(t: number, freq: number, gain: number, dur: number) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(freq * 4.5, t);
    lp.frequency.exponentialRampToValueAtTime(freq * 1.3, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private operaPluck(t: number, freq: number, gain: number, dur: number) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 0.985, t);
    osc.frequency.linearRampToValueAtTime(freq, t + 0.025);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq * 2.2, t);
    bp.Q.setValueAtTime(2.6, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private rhodesChord(t: number, freqs: number[], gain: number, dur: number) {
    if (!this.ctx || !this.master) return;
    freqs.forEach((f) => {
      if (!this.ctx || !this.master) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain / freqs.length, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    });
  }

  private waterPing(t: number, freq: number, gain: number) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.72, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.045);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0006, t + 0.22);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  // Interactive one-shot pads
  public padScratch() {
    const ctx = this.ensureContext();
    if (!ctx || !this.master || !this.noiseBuffer) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(5.5, t);
    bp.frequency.setValueAtTime(520, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + 0.09);
    bp.frequency.exponentialRampToValueAtTime(620, t + 0.17);
    bp.frequency.exponentialRampToValueAtTime(1900, t + 0.24);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.42, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.3);
  }

  public padClapper() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.bangu(t, 0.45, 1180);
    this.bangu(t + 0.095, 0.38, 1340);
  }

  public padBeatbox() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.kick(t, 180, 46, 0.75, 0.16);
    this.hat(t + 0.09, 0.24, 0.04);
    this.snare(t + 0.17, 0.44, 2400);
    this.kick(t + 0.27, 160, 44, 0.6, 0.16);
  }

  public padWaterDrop() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.waterPing(t, 1046.5, 0.26);
    this.waterPing(t + 0.11, 1318.5, 0.18);
  }

  public playKeyTone(key: string) {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const map: Record<string, number> = {
      '1': 697, '2': 740, '3': 784,
      '4': 830, '5': 880, '6': 932,
      '7': 987, '8': 1046, '9': 1108,
      '*': 587, '0': 659, '#': 1244,
    };
    const freq = map[key] || 720;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.095);
  }

  public playElevatorDescent() {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    // Low mechanical winch descent hum + hydraulic stop thump
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, t);
    osc.frequency.setValueAtTime(118, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 1.35);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.12);
    g.gain.setValueAtTime(0.15, t + 1.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.45);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 1.5);

    this.kick(t + 1.36, 95, 32, 0.55, 0.25);
  }

  public playErrorBuzz() {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, t);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.24);
  }
}

export const audioEngine = new UndergroundAudioEngine();
