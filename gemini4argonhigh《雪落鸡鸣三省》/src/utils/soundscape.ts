// Procedural Web Audio API soundscape generator with real-time RMS/Peak telemetry

export interface AudioTelemetry {
  isPlaying: boolean;
  rmsDb: number;
  peakDb: number;
  isClipping: boolean;
  sceneLabel: string;
}

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private emberTimer: number | null = null;
  private isRunning = false;
  private currentChapter = 'ch1';

  public start(chapterId: string) {
    if (this.isRunning) {
      this.setChapterMood(chapterId);
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.18; // Safe headroom (-14.8 dBFS max) to prevent clipping

    // 1. Pink/Brown noise generator for mountain wind & river murmur
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 0.45;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 280;
    this.windFilter.Q.value = 1.8;

    whiteNoise.connect(this.windFilter);
    this.windFilter.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    whiteNoise.start(0);
    this.isRunning = true;
    this.setChapterMood(chapterId);

    // Subtle charcoal crackle impulses
    this.emberTimer = window.setInterval(() => {
      if (!this.ctx || !this.masterGain || !this.isRunning) return;
      if (Math.random() < 0.45) {
        const osc = this.ctx.createOscillator();
        const crackleGain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(900 + Math.random() * 1400, this.ctx.currentTime);
        crackleGain.gain.setValueAtTime(0.015, this.ctx.currentTime);
        crackleGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.045);
        osc.connect(crackleGain);
        crackleGain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
      }
    }, 650);
  }

  public setChapterMood(chapterId: string) {
    this.currentChapter = chapterId;
    if (!this.ctx || !this.windFilter) return;
    const freqMap: Record<string, number> = {
      ch1: 240, // Deep river & sleet
      ch2: 180, // Warm indoor charcoal hearth
      ch3: 360, // High cliff wind at Jimingsansheng
      ch4: 420, // Blizzard night march to Mo'ni
      ch5: 220, // Shikanzi stream water
      ch6: 390, // Loushan Pass gale
      epilogue: 210, // Spring valley breeze
    };
    const targetFreq = freqMap[chapterId] || 260;
    this.windFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.5);
  }

  public stop() {
    if (this.emberTimer) {
      clearInterval(this.emberTimer);
      this.emberTimer = null;
    }
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.isRunning = false;
  }

  public getTelemetry(): AudioTelemetry {
    const labelMap: Record<string, string> = {
      ch1: '赤水寒潮与浑溪水声',
      ch2: '石厢子除夕松柴炭火',
      ch3: '鸡鸣三省绝壁朔风',
      ch4: '摩尼雪夜急行风声',
      ch5: '石坎子溪流与林涛',
      ch6: '娄山关西风霜晨号角',
      epilogue: '赤水河谷春风苦荞',
    };

    if (!this.isRunning || !this.analyser) {
      return {
        isPlaying: false,
        rmsDb: -60,
        peakDb: -60,
        isClipping: false,
        sceneLabel: labelMap[this.currentChapter] || '静音待机',
      };
    }

    const data = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(data);
    let sumSquares = 0;
    let peak = 0;
    for (let i = 0; i < data.length; i++) {
      const abs = Math.abs(data[i]);
      sumSquares += data[i] * data[i];
      if (abs > peak) peak = abs;
    }
    const rms = Math.sqrt(sumSquares / data.length);
    const rmsDb = rms > 0.00001 ? Math.max(-60, Math.round(20 * Math.log10(rms) * 10) / 10) : -60;
    const peakDb = peak > 0.00001 ? Math.max(-60, Math.round(20 * Math.log10(peak) * 10) / 10) : -60;

    return {
      isPlaying: true,
      rmsDb,
      peakDb,
      isClipping: peak >= 0.98,
      sceneLabel: labelMap[this.currentChapter] || '环境声场运行中',
    };
  }
}

export const soundscape = new SoundscapeEngine();
