/**
 * 纯离线程序化 Web Audio 音效引擎
 * - 零外链、零 fetch，完美兼容 file:// 双击运行
 * - 内置动态压缩器（防削波），总音量柔和克制
 * - 为 4 张 1 费卡定制独立声学质感
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = false;
  private lastPlayMap = new Map<string, number>();

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.42, this.ctx.currentTime, 0.02);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlock();
      this.playClick();
    }
    return this.muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.004;
        comp.release.value = 0.12;

        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.42;

        comp.connect(this.master);
        this.master.connect(this.ctx.destination);
        this.master = comp as unknown as GainNode;
        // 单独保存输入节点
        this.bus = comp;
        this.outGain = this.ctx.createGain();
        this.outGain.gain.value = this.muted ? 0 : 0.42;
        comp.disconnect();
        comp.connect(this.outGain);
        this.outGain.connect(this.ctx.destination);
        this.master = this.outGain;

        this.createNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // 无音频设备环境安全静默
    }
  }

  private bus: AudioNode | null = null;
  private outGain: GainNode | null = null;

  private createNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 1.2);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuf = buf;
  }

  private canPlay(key: string, minIntervalMs: number): AudioContext | null {
    if (this.muted || !this.ctx || !this.bus || this.ctx.state !== 'running') return null;
    const now = performance.now();
    const prev = this.lastPlayMap.get(key) ?? 0;
    if (now - prev < minIntervalMs) return null;
    this.lastPlayMap.set(key, now);
    return this.ctx;
  }

  private tone(
    ctx: AudioContext,
    type: OscillatorType,
    f0: number,
    f1: number,
    dur: number,
    vol: number,
    delay = 0,
    exp = true,
  ): void {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 !== f0) {
      if (exp) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      else osc.frequency.linearRampToValueAtTime(Math.max(20, f1), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.014, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.bus!);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(
    ctx: AudioContext,
    filterType: BiquadFilterType,
    freq0: number,
    freq1: number,
    q: number,
    dur: number,
    vol: number,
    delay = 0,
  ): void {
    if (!this.noiseBuf) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(Math.max(40, freq0), t0);
    if (freq1 !== freq0) {
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, freq1), t0 + dur);
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.bus!);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  // ==================== UI 与经济音效 ====================
  public playClick(): void {
    const ctx = this.canPlay('click', 40);
    if (!ctx) return;
    this.tone(ctx, 'triangle', 740, 520, 0.055, 0.14);
  }

  public playCardPickup(): void {
    const ctx = this.canPlay('pickup', 45);
    if (!ctx) return;
    this.noise(ctx, 'bandpass', 1800, 3200, 1.4, 0.07, 0.14);
    this.tone(ctx, 'sine', 340, 480, 0.06, 0.08);
  }

  public playCardPlace(): void {
    const ctx = this.canPlay('place', 45);
    if (!ctx) return;
    this.tone(ctx, 'triangle', 165, 62, 0.11, 0.28);
    this.noise(ctx, 'lowpass', 950, 280, 0.9, 0.075, 0.18);
  }

  public playBuy(): void {
    const ctx = this.canPlay('buy', 45);
    if (!ctx) return;
    this.tone(ctx, 'sine', 980, 1120, 0.09, 0.15);
    this.tone(ctx, 'triangle', 1480, 1480, 0.14, 0.14, 0.045);
    this.noise(ctx, 'highpass', 2800, 3600, 1.2, 0.05, 0.08);
  }

  public playSell(): void {
    const ctx = this.canPlay('sell', 55);
    if (!ctx) return;
    this.tone(ctx, 'sine', 1318, 1318, 0.12, 0.16);
    this.tone(ctx, 'sine', 1760, 1760, 0.18, 0.15, 0.055);
    this.tone(ctx, 'triangle', 2093, 2093, 0.2, 0.09, 0.11);
  }

  public playReroll(): void {
    const ctx = this.canPlay('reroll', 70);
    if (!ctx) return;
    for (let i = 0; i < 4; i++) {
      this.noise(ctx, 'bandpass', 1400 + i * 350, 2600 + i * 300, 1.6, 0.055, 0.12, i * 0.028);
    }
    this.tone(ctx, 'sine', 620, 880, 0.08, 0.07, 0.08);
  }

  public playXp(): void {
    const ctx = this.canPlay('xp', 60);
    if (!ctx) return;
    this.tone(ctx, 'triangle', 523.25, 659.25, 0.12, 0.14);
    this.tone(ctx, 'sine', 783.99, 783.99, 0.16, 0.11, 0.06);
  }

  public playLevelUp(): void {
    const ctx = this.canPlay('lvlup', 120);
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(ctx, 'triangle', n, n, 0.34, 0.16, i * 0.065);
    });
  }

  public playMerge(star: 2 | 3): void {
    const ctx = this.canPlay(`merge${star}`, 80);
    if (!ctx) return;
    if (star === 2) {
      [587.33, 739.99, 880, 1174.66].forEach((n, i) => {
        this.tone(ctx, 'sine', n, n * 1.005, 0.36, 0.17, i * 0.05);
      });
    } else {
      // 3★ 盛大金钟和弦
      [440, 554.37, 659.25, 880, 1108.73, 1318.5].forEach((n, i) => {
        this.tone(ctx, 'triangle', n, n, 0.55, 0.18, i * 0.055);
      });
      this.tone(ctx, 'sine', 220, 220, 0.65, 0.22, 0);
    }
  }

  public playBattleStart(): void {
    const ctx = this.canPlay('start', 200);
    if (!ctx) return;
    // 古铜战钟鸣响
    this.tone(ctx, 'sine', 196, 192, 0.85, 0.28);
    this.tone(ctx, 'triangle', 392, 389, 0.6, 0.15);
    this.tone(ctx, 'sine', 587.3, 584, 0.45, 0.09);
    this.noise(ctx, 'bandpass', 600, 240, 1.1, 0.16, 0.15);
  }

  public playRoundEnd(won: boolean): void {
    const ctx = this.canPlay('end', 250);
    if (!ctx) return;
    if (won) {
      [392, 493.88, 587.33, 783.99].forEach((n, i) => {
        this.tone(ctx, 'triangle', n, n, 0.45, 0.17, i * 0.075);
      });
    } else {
      [293.66, 261.63, 220].forEach((n, i) => {
        this.tone(ctx, 'sine', n, n * 0.98, 0.48, 0.18, i * 0.11);
      });
    }
  }

  // ==================== ① 孙悟空专属音效 ====================
  public playWukongAttack(): void {
    const ctx = this.canPlay('wk_atk', 85);
    if (!ctx) return;
    this.noise(ctx, 'bandpass', 1200, 420, 1.5, 0.09, 0.16);
    this.tone(ctx, 'triangle', 290, 115, 0.09, 0.18, 0.02);
  }

  public playWukongSlam(): void {
    const ctx = this.canPlay('wk_slam', 120);
    if (!ctx) return;
    this.tone(ctx, 'sine', 135, 38, 0.34, 0.42);
    this.tone(ctx, 'triangle', 420, 160, 0.24, 0.22);
    this.tone(ctx, 'sine', 784, 760, 0.42, 0.12); // 金箍棒余韵
    this.noise(ctx, 'lowpass', 1600, 220, 0.8, 0.26, 0.28);
  }

  public playWukongClones(): void {
    const ctx = this.canPlay('wk_clone', 180);
    if (!ctx) return;
    [660, 880, 1174].forEach((n, i) => {
      this.noise(ctx, 'bandpass', 2200, 900, 1.4, 0.14, 0.14, i * 0.06);
      this.tone(ctx, 'sine', n, n * 1.18, 0.2, 0.13, i * 0.06);
    });
  }

  // ==================== ② 至高王座专属音效 ====================
  public playThronePunch(): void {
    const ctx = this.canPlay('th_punch', 110);
    if (!ctx) return;
    this.tone(ctx, 'sawtooth', 120, 42, 0.2, 0.22);
    this.tone(ctx, 'square', 240, 88, 0.09, 0.1);
    this.noise(ctx, 'lowpass', 1100, 180, 1.0, 0.16, 0.25);
    // 机械换挡咔哒声
    this.tone(ctx, 'triangle', 920, 620, 0.04, 0.08, 0.16);
  }

  public playThroneCannon(): void {
    const ctx = this.canPlay('th_cannon', 110);
    if (!ctx) return;
    // 蓄能 + 帝国金炮齐射
    this.tone(ctx, 'sine', 540, 1280, 0.11, 0.12);
    this.tone(ctx, 'sawtooth', 360, 75, 0.26, 0.2, 0.07);
    this.noise(ctx, 'bandpass', 2600, 520, 1.2, 0.24, 0.2, 0.07);
    this.tone(ctx, 'triangle', 760, 500, 0.04, 0.07, 0.24);
  }

  // ==================== ③ 伊邪那岐专属音效 ====================
  public playIzanagiAttack(): void {
    const ctx = this.canPlay('iz_atk', 85);
    if (!ctx) return;
    this.tone(ctx, 'sine', 840, 520, 0.11, 0.13);
    this.noise(ctx, 'bandpass', 2400, 1300, 2.2, 0.08, 0.1);
  }

  public playIzanagiTide(): void {
    const ctx = this.canPlay('iz_tide', 140);
    if (!ctx) return;
    // 潮汐浪涌 + 神乐铃净化泛音
    this.noise(ctx, 'bandpass', 480, 1900, 0.9, 0.42, 0.26);
    this.noise(ctx, 'lowpass', 1200, 280, 0.8, 0.48, 0.18, 0.1);
    [659.25, 987.77, 1318.5].forEach((n, i) => {
      this.tone(ctx, 'sine', n, n * 1.01, 0.46, 0.14, i * 0.06);
    });
  }

  // ==================== ④ 御兔专属音效 ====================
  public playYutuCarrot(): void {
    const ctx = this.canPlay('yt_carrot', 80);
    if (!ctx) return;
    this.tone(ctx, 'sine', 520, 880, 0.07, 0.11);
    this.noise(ctx, 'highpass', 2200, 3200, 1.5, 0.055, 0.09);
  }

  public playYutuCarrotHit(): void {
    const ctx = this.canPlay('yt_hit', 75);
    if (!ctx) return;
    this.tone(ctx, 'triangle', 420, 190, 0.065, 0.13);
  }

  public playYutuRageTransform(): void {
    const ctx = this.canPlay('yt_rage', 160);
    if (!ctx) return;
    this.noise(ctx, 'bandpass', 1800, 620, 1.1, 0.18, 0.22);
    this.tone(ctx, 'sawtooth', 160, 340, 0.22, 0.2);
    this.tone(ctx, 'triangle', 320, 640, 0.2, 0.14, 0.04);
  }

  public playYutuMegaPunch(): void {
    const ctx = this.canPlay('yt_mega', 120);
    if (!ctx) return;
    this.tone(ctx, 'sine', 150, 36, 0.3, 0.44);
    this.tone(ctx, 'sawtooth', 260, 80, 0.18, 0.2);
    this.noise(ctx, 'lowpass', 2100, 260, 0.85, 0.24, 0.28);
  }

  public playYutuRagePunch(): void {
    const ctx = this.canPlay('yt_rpunch', 80);
    if (!ctx) return;
    this.tone(ctx, 'triangle', 190, 68, 0.11, 0.24);
    this.noise(ctx, 'lowpass', 1500, 360, 1.0, 0.09, 0.18);
  }

  public playYutuRevert(): void {
    const ctx = this.canPlay('yt_rev', 150);
    if (!ctx) return;
    this.tone(ctx, 'sine', 640, 320, 0.18, 0.13);
    this.noise(ctx, 'bandpass', 1600, 2600, 1.2, 0.14, 0.12);
  }

  // ==================== ⑤ 盘古：开天巨斧 ====================
  public playPanguCleave(): void {
    const ctx = this.canPlay('pg_cleave', 130);
    if (!ctx) return;
    // 巨斧破风 + 青铜开天轰鸣
    this.noise(ctx, 'bandpass', 900, 240, 0.8, 0.42, 0.3);
    this.tone(ctx, 'sawtooth', 180, 46, 0.42, 0.26);
    this.tone(ctx, 'sine', 120, 38, 0.5, 0.4, 0.05);
    this.noise(ctx, 'lowpass', 1800, 200, 0.9, 0.3, 0.32);
    this.tone(ctx, 'triangle', 620, 300, 0.18, 0.12, 0.02);
  }

  // ==================== ⑥ 天师：同化法印 ====================
  public playTianshiSeal(): void {
    const ctx = this.canPlay('ts_seal', 160);
    if (!ctx) return;
    // 玉印清铃 + 符箓流转
    [880, 1174.66, 1567.98].forEach((n, i) => {
      this.tone(ctx, 'sine', n, n * 1.01, 0.5, 0.12, i * 0.07);
    });
    this.noise(ctx, 'bandpass', 2400, 3600, 2.4, 0.1, 0.16);
  }

  public playAssimilate(): void {
    const ctx = this.canPlay('ts_assim', 200);
    if (!ctx) return;
    // 紫金融化转化和弦
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this.tone(ctx, 'triangle', n, n * 1.02, 0.42, 0.13, i * 0.05);
    });
    this.noise(ctx, 'highpass', 3200, 5200, 1.6, 0.1, 0.1);
  }
}

export const sfx = new SoundEngine();
