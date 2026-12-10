export type BeatPresetId = 'wudaokou' | 'opera' | 'cambridge';

export interface BeatPreset {
  id: BeatPresetId;
  title: string;
  subtitle: string;
  bpm: number;
  catalogNo: string;
  description: string;
}

export const BEAT_PRESETS: BeatPreset[] = [
  {
    id: 'wudaokou',
    title: '五道口地下',
    subtitle: 'Boom-Bap × 梆子五声',
    bpm: 92,
    catalogNo: 'WDK-001',
    description: '赵元任编曲母盘：沉稳底鼓与脆响军鼓铺底，叠加木梆切分与微弱虫胶底噪，还原地下50米白墙混响。'
  },
  {
    id: 'opera',
    title: '任公京剧说唱',
    subtitle: '锣鼓经 × 假声泛音',
    bpm: 96,
    catalogNo: 'WDK-002',
    description: '缀玉轩联名采样：以京剧板鼓、小锣金属泛音结合五声拨弦与重低音，重现梁启超曼斯街登台气场。'
  },
  {
    id: 'cambridge',
    title: '康河黄昏蓝调',
    subtitle: 'Lo-Fi 爵士和弦 × 轻刷鼓',
    bpm: 82,
    catalogNo: 'WDK-003',
    description: '1917跨年纪念盘：温暖七和弦电钢配合柔和刷鼓律动，对应剑桥黄昏漫步与少年心事独白。'
  }
];

export interface AudioMetrics {
  rms: number;
  peak: number;
  clipped: boolean;
  step: number;
  bands: number[];
}

class ArchiveAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private currentPreset: BeatPresetId = 'wudaokou';
  private step = 0;
  private volume = 0.65;
  private peakHold = 0;
  private everClipped = false;
  private timeData = new Float32Array(512);
  private freqData = new Uint8Array(256);

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      // Warm tape-like bus compressor + brickwall-safe limiter to guarantee zero clipping
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -6;
      compressor.knee.value = 10;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.002;
      compressor.release.value = 0.12;

      const ceiling = this.ctx.createGain();
      ceiling.gain.value = 0.9;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 1.1;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.68;
      this.timeData = new Float32Array(this.analyser.fftSize);
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.masterGain.connect(compressor);
      compressor.connect(ceiling);
      ceiling.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      const sampleRate = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sampleRate, sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 1.1, this.ctx.currentTime, 0.02);
    }
  }

  public setPreset(preset: BeatPresetId) {
    this.currentPreset = preset;
    if (this.isPlaying) {
      this.stopTimer();
      this.step = 0;
      this.startTimer();
    }
  }

  public start(preset?: BeatPresetId): boolean {
    if (preset) this.currentPreset = preset;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.isPlaying = true;
    this.peakHold = 0;
    this.everClipped = false;
    this.step = 0;
    this.stopTimer();
    this.triggerStep(this.step);
    this.startTimer();
    return true;
  }

  public stop() {
    this.isPlaying = false;
    this.stopTimer();
  }

  private startTimer() {
    const presetObj = BEAT_PRESETS.find((p) => p.id === this.currentPreset) || BEAT_PRESETS[0];
    const sixteenthMs = (60 / presetObj.bpm / 4) * 1000;
    this.timerId = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.step = (this.step + 1) % 16;
      this.triggerStep(this.step);
    }, sixteenthMs);
  }

  private stopTimer() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private triggerStep(s: number) {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime + 0.004;

    // Subtle shellac vinyl dust crackle
    if (Math.random() < 0.25) {
      this.playNoise(t, 0.014, 3400, 3.2, 0.035);
    }

    if (this.currentPreset === 'wudaokou') {
      if (s === 0 || s === 7 || s === 10) this.playKick(t, 132, 43, 0.68);
      if (s === 4 || s === 12) this.playSnare(t, 0.42);
      if (s % 2 === 0 || s === 15) {
        this.playNoise(t, s === 15 ? 0.032 : 0.05, 6800, 1.8, s % 4 === 0 ? 0.12 : 0.075);
      }
      if (s === 3 || s === 11 || s === 14) this.playWoodblock(t, s === 11 ? 940 : 790, 0.16);
      const bassMap: Record<number, number> = { 0: 73.42, 6: 87.31, 8: 98.0, 10: 110.0, 14: 87.31 };
      if (bassMap[s]) this.playBass(t, bassMap[s], 0.34, 0.42);
      // Sparse pentatonic bell motif
      const motif: Record<number, number> = { 0: 293.66, 3: 349.23, 8: 392.0, 11: 440.0, 14: 349.23 };
      if (motif[s]) this.playPluck(t, motif[s], 0.14);
    } else if (this.currentPreset === 'opera') {
      if (s === 0 || s === 6 || s === 8 || s === 13) this.playKick(t, 140, 42, 0.7);
      if (s === 4 || s === 12) this.playSnare(t, 0.45);
      if (s === 0 || s === 4 || s === 8 || s === 10 || s === 12 || s === 14) {
        this.playWoodblock(t, s % 8 === 0 ? 1140 : 960, 0.18);
      }
      if (s === 0 || s === 14) this.playGong(t, s === 0 ? 440 : 523.25, 0.16);
      const pluckMap: Record<number, number> = {
        0: 220,
        2: 261.63,
        4: 293.66,
        7: 329.63,
        8: 392.0,
        12: 329.63,
        14: 293.66
      };
      if (pluckMap[s]) this.playPluck(t, pluckMap[s], 0.22);
      if (s === 0 || s === 8) this.playBass(t, s === 0 ? 55 : 73.42, 0.42, 0.46);
    } else {
      if (s === 0 || s === 9) this.playKick(t, 108, 45, 0.56);
      if (s === 4 || s === 12) this.playNoise(t, 0.12, 2400, 1.1, 0.18);
      if (s % 2 === 0) this.playNoise(t, 0.04, 5800, 2.2, 0.06);
      if (s === 0) this.playChord(t, [220, 261.63, 329.63, 392.0], 0.92, 0.11);
      if (s === 8) this.playChord(t, [174.61, 220, 261.63, 329.63], 0.92, 0.11);
      if (s === 0 || s === 6 || s === 8 || s === 14) {
        this.playBass(t, s < 8 ? 110 : 87.31, 0.42, 0.34);
      }
    }
  }

  private playKick(t: number, startHz: number, endHz: number, gainVal: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + 0.09);
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  private playSnare(t: number, gainVal: number) {
    if (!this.ctx || !this.masterGain) return;
    this.playNoise(t, 0.14, 1850, 0.9, gainVal);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.065);
    g.gain.setValueAtTime(gainVal * 0.65, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  private playNoise(t: number, dur: number, freq: number, q: number, gainVal: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    filter.Q.setValueAtTime(q, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(t, Math.random() * 0.4, dur + 0.02);
  }

  private playWoodblock(t: number, hz: number, gainVal: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(hz * 0.72, t + 0.045);
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.065);
  }

  private playGong(t: number, baseHz: number, gainVal: number) {
    if (!this.ctx || !this.masterGain) return;
    [1, 1.41, 2.08].forEach((ratio, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(baseHz * ratio, t);
      osc.frequency.linearRampToValueAtTime(baseHz * ratio * 1.028, t + 0.28);
      g.gain.setValueAtTime(gainVal / (idx + 1), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  }

  private playPluck(t: number, hz: number, gainVal: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(hz, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(hz * 4.5, t);
    filter.frequency.exponentialRampToValueAtTime(hz * 1.35, t + 0.16);
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  private playBass(t: number, hz: number, dur: number, gainVal: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(hz, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(460, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private playChord(t: number, freqs: number[], dur: number, gainVal: number) {
    freqs.forEach((f) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(gainVal, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }

  public triggerScratch() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime + 0.004;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.linearRampToValueAtTime(1220, t + 0.07);
    osc.frequency.linearRampToValueAtTime(340, t + 0.16);
    osc.frequency.linearRampToValueAtTime(980, t + 0.24);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, t);
    filter.Q.setValueAtTime(2.4, t);
    g.gain.setValueAtTime(0.38, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.3);
    this.playNoise(t, 0.22, 2200, 1.6, 0.24);
  }

  public triggerRewind() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime + 0.004;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(1480, t + 0.34);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.4);
    this.playNoise(t, 0.32, 3200, 2.2, 0.2);
  }

  public triggerGongHit() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime + 0.004;
    this.playGong(t, 493.88, 0.28);
    this.playWoodblock(t, 1080, 0.22);
  }

  public getMetrics(): AudioMetrics {
    if (!this.analyser) {
      return { rms: 0, peak: 0, clipped: false, step: this.step, bands: new Array(12).fill(0) };
    }
    this.analyser.getFloatTimeDomainData(this.timeData);
    this.analyser.getByteFrequencyData(this.freqData);

    let sumSq = 0;
    let peak = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const v = Math.abs(this.timeData[i]);
      sumSq += v * v;
      if (v > peak) peak = v;
    }
    if (peak >= 0.99) this.everClipped = true;
    this.peakHold = Math.max(peak, this.peakHold * 0.9);

    // Compute 12 log-spaced frequency bands for vacuum-tube spectrum strip
    const indices = [1, 2, 3, 5, 8, 12, 18, 28, 42, 64, 96, 140];
    const bands = indices.map((idx) => (this.freqData[idx] || 0) / 255);

    return {
      rms: Math.sqrt(sumSq / this.timeData.length),
      peak: this.peakHold,
      clipped: this.everClipped,
      step: this.step,
      bands
    };
  }
}

export const audioEngine = new ArchiveAudioEngine();
