import { BuildMaterialType, ItemCategory } from './types';

export interface AudioTelemetry {
  initialized: boolean;
  muted: boolean;
  eventsTriggered: number;
  maxPeakLinear: number;
  maxPeakDb: number;
  clippedSamples: number;
  lastEvent: string;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private sampleBuf: Float32Array<ArrayBuffer> | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  private eventsTriggered = 0;
  private maxPeakLinear = 0;
  private clippedSamples = 0;
  private lastEvent = 'none';

  public init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -3.0;
      this.compressor.knee.value = 6.0;
      this.compressor.ratio.value = 16.0;
      this.compressor.attack.value = 0.002;
      this.compressor.release.value = 0.12;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.62;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.sampleBuf = new Float32Array(this.analyser.fftSize);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Prebuild 1.2s white/pink noise buffer for crisp percussion & gunfire transients
      const len = Math.floor(this.ctx.sampleRate * 1.2);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = Math.max(-0.95, Math.min(0.95, (b0 + b1 + b2 + white * 0.35) * 0.28));
      }
    } catch {
      // Ignore if sandboxed without audio hardware
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 0.62, this.ctx.currentTime, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public sampleTelemetry(): AudioTelemetry {
    if (this.analyser && this.sampleBuf && this.ctx && this.ctx.state === 'running') {
      this.analyser.getFloatTimeDomainData(this.sampleBuf);
      for (let i = 0; i < this.sampleBuf.length; i++) {
        const abs = Math.abs(this.sampleBuf[i]);
        if (abs > this.maxPeakLinear) this.maxPeakLinear = abs;
        if (abs >= 0.995) this.clippedSamples++;
      }
    }
    const maxPeakDb =
      this.maxPeakLinear > 0.00001 ? 20 * Math.log10(this.maxPeakLinear) : -100;
    return {
      initialized: !!this.ctx,
      muted: this.muted,
      eventsTriggered: this.eventsTriggered,
      maxPeakLinear: Number(this.maxPeakLinear.toFixed(4)),
      maxPeakDb: Number(maxPeakDb.toFixed(2)),
      clippedSamples: this.clippedSamples,
      lastEvent: this.lastEvent,
    };
  }

  private begin(name: string): AudioContext | null {
    this.init();
    this.eventsTriggered++;
    this.lastEvent = name;
    if (!this.ctx || !this.compressor || this.muted) return null;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playNoiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    gainPeak: number,
    delay = 0
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.noiseBuffer || !this.compressor) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freqStart, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.compressor);

    src.start(t0, Math.random() * 0.4, duration + 0.02);
  }

  private playTone(
    type: OscillatorType,
    fStart: number,
    fEnd: number,
    duration: number,
    gainPeak: number,
    delay = 0
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.compressor) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, fEnd), t0 + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(g);
    g.connect(this.compressor);
    osc.start(t0);
    osc.stop(t0 + duration + 0.01);
  }

  public playWeaponFire(category: ItemCategory, distance = 0): void {
    const ctx = this.begin(`fire_${category}`);
    if (!ctx) return;
    const atten = Math.max(0.06, 1 / (1 + distance * 0.032));

    if (category === 'pickaxe') {
      this.playNoiseBurst(0.11, 'bandpass', 950, 320, 0.24 * atten);
      this.playTone('triangle', 260, 110, 0.09, 0.16 * atten);
    } else if (category === 'ar') {
      this.playNoiseBurst(0.11, 'bandpass', 2400, 520, 0.36 * atten);
      this.playTone('sawtooth', 195, 58, 0.09, 0.28 * atten);
    } else if (category === 'shotgun') {
      this.playNoiseBurst(0.22, 'lowpass', 1900, 180, 0.48 * atten);
      this.playTone('sine', 135, 36, 0.17, 0.42 * atten);
      // Pump rack click slightly after shot
      if (distance < 3) {
        this.playNoiseBurst(0.06, 'highpass', 2400, 1600, 0.14, 0.26);
        this.playNoiseBurst(0.06, 'bandpass', 1800, 2600, 0.14, 0.35);
      }
    } else if (category === 'smg') {
      this.playNoiseBurst(0.07, 'bandpass', 3200, 900, 0.26 * atten);
      this.playTone('square', 250, 82, 0.06, 0.18 * atten);
    } else if (category === 'sniper') {
      this.playNoiseBurst(0.34, 'lowpass', 3400, 220, 0.52 * atten);
      this.playTone('sawtooth', 165, 34, 0.28, 0.42 * atten);
      this.playTone('triangle', 920, 210, 0.18, 0.16 * atten, 0.01);
    }
  }

  public playReload(stage: 'start' | 'finish'): void {
    const ctx = this.begin(`reload_${stage}`);
    if (!ctx) return;
    if (stage === 'start') {
      this.playNoiseBurst(0.055, 'bandpass', 2200, 1100, 0.2);
      this.playTone('triangle', 420, 260, 0.06, 0.14);
    } else {
      this.playNoiseBurst(0.06, 'highpass', 2600, 1800, 0.22);
      this.playTone('triangle', 340, 620, 0.07, 0.18, 0.04);
    }
  }

  public playHitmarker(kind: 'normal' | 'shield' | 'headshot' | 'elim'): void {
    const ctx = this.begin(`hit_${kind}`);
    if (!ctx) return;
    if (kind === 'headshot') {
      // Iconic Fortnite golden headshot chime!
      this.playTone('sine', 1320, 1760, 0.14, 0.3);
      this.playTone('triangle', 2640, 2090, 0.12, 0.18, 0.015);
      this.playNoiseBurst(0.04, 'highpass', 4200, 2800, 0.18);
    } else if (kind === 'elim') {
      this.playTone('sine', 880, 1320, 0.11, 0.28);
      this.playTone('sine', 1320, 1760, 0.18, 0.3, 0.07);
      this.playNoiseBurst(0.14, 'bandpass', 2800, 900, 0.2);
    } else if (kind === 'shield') {
      this.playTone('sine', 960, 680, 0.07, 0.2);
      this.playNoiseBurst(0.045, 'highpass', 3400, 2000, 0.16);
    } else {
      this.playNoiseBurst(0.038, 'highpass', 3200, 1900, 0.18);
      this.playTone('triangle', 740, 480, 0.045, 0.14);
    }
  }

  public playShieldBreak(): void {
    const ctx = this.begin('shield_break');
    if (!ctx) return;
    this.playNoiseBurst(0.24, 'highpass', 4200, 1100, 0.38);
    this.playTone('sawtooth', 1480, 380, 0.2, 0.24);
    this.playTone('sine', 2100, 820, 0.16, 0.2, 0.03);
  }

  public playWeakpointDing(streak: number): void {
    const ctx = this.begin('weakpoint');
    if (!ctx) return;
    // Ascending pitch streak just like Fortnite weakpoint bullseyes!
    const semitones = Math.min(12, streak * 2);
    const base = 587.33 * Math.pow(2, semitones / 12);
    this.playTone('sine', base, base * 1.25, 0.15, 0.28);
    this.playTone('triangle', base * 2, base * 2.02, 0.1, 0.14);
  }

  public playHarvestHit(mat: BuildMaterialType): void {
    const ctx = this.begin(`harvest_${mat}`);
    if (!ctx) return;
    if (mat === 'wood') {
      this.playTone('triangle', 220, 95, 0.09, 0.26);
      this.playNoiseBurst(0.07, 'bandpass', 1100, 600, 0.22);
    } else if (mat === 'brick') {
      this.playNoiseBurst(0.09, 'bandpass', 2100, 900, 0.26);
      this.playTone('sine', 340, 150, 0.07, 0.2);
    } else {
      this.playTone('square', 780, 520, 0.12, 0.18);
      this.playNoiseBurst(0.08, 'highpass', 3000, 1800, 0.2);
    }
  }

  public playBuildPlace(mat: BuildMaterialType): void {
    const ctx = this.begin(`build_${mat}`);
    if (!ctx) return;
    if (mat === 'wood') {
      this.playTone('triangle', 280, 170, 0.08, 0.22);
      this.playTone('triangle', 360, 240, 0.07, 0.18, 0.045);
      this.playNoiseBurst(0.08, 'bandpass', 1400, 800, 0.18);
    } else if (mat === 'brick') {
      this.playNoiseBurst(0.09, 'bandpass', 1900, 1100, 0.24);
      this.playTone('sine', 240, 180, 0.08, 0.2, 0.04);
    } else {
      this.playTone('triangle', 620, 440, 0.11, 0.2);
      this.playTone('sine', 940, 720, 0.09, 0.16, 0.04);
    }
  }

  public playPickup(): void {
    const ctx = this.begin('pickup');
    if (!ctx) return;
    this.playTone('sine', 520, 780, 0.08, 0.2);
    this.playTone('triangle', 780, 1040, 0.09, 0.18, 0.05);
  }

  public playChestOpen(): void {
    const ctx = this.begin('chest_open');
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone('triangle', f, f * 1.02, 0.22, 0.22, idx * 0.055);
    });
    this.playNoiseBurst(0.18, 'highpass', 3500, 5000, 0.14, 0.05);
  }

  public playConsumeComplete(): void {
    const ctx = this.begin('consume_done');
    if (!ctx) return;
    this.playTone('sine', 440, 880, 0.18, 0.24);
    this.playTone('triangle', 660, 1320, 0.22, 0.2, 0.07);
  }

  public playJump(): void {
    const ctx = this.begin('jump');
    if (!ctx) return;
    this.playTone('sine', 150, 290, 0.09, 0.12);
  }

  public playVictoryRoyale(): void {
    const ctx = this.begin('victory_royale');
    if (!ctx) return;
    // Celebratory Fortnite synth-brass chord progression
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((freq, idx) => {
      this.playTone('sawtooth', freq * 0.99, freq, 0.65, 0.12, idx * 0.06);
      this.playTone('triangle', freq, freq * 1.005, 0.85, 0.16, 0.22 + idx * 0.04);
    });
  }
}

export const soundEngine = new SoundEngine();
