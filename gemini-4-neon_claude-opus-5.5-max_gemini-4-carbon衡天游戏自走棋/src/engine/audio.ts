/**
 * 衡天 · 程序化专属音效引擎 (Web Audio API)
 * 零外链资源，内置 DynamicsCompressorNode 与同音节流，防止团战叠音削波。
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private lastPlayed = new Map<string, number>();

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(compressor);
      compressor.connect(this.ctx.destination);

      // Build reusable 1.2s white noise buffer
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, Math.floor(sr * 1.2), sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private throttle(key: string, minMs: number): boolean {
    const now = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (now - prev < minMs) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  setMuted(m: boolean) {
    this.muted = m;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    dur: number,
    gainPeak: number,
    type: OscillatorType = 'triangle',
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t0);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.015, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(
    dur: number,
    gainPeak: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q = 1.2,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.master || !this.noiseBuffer) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.02, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  // --- UI & Economy ---
  coin(pitch = 1) {
    if (!this.throttle('coin', 45)) return;
    this.tone(1180 * pitch, 1480 * pitch, 0.08, 0.2, 'sine');
    this.tone(1770 * pitch, 1770 * pitch, 0.16, 0.14, 'sine', 0.045);
  }

  reroll() {
    if (!this.throttle('reroll', 80)) return;
    this.noise(0.11, 0.22, 'bandpass', 1800, 900, 1.5);
    this.noise(0.09, 0.16, 'bandpass', 2400, 1200, 1.8, 0.04);
    this.tone(420, 560, 0.08, 0.12, 'triangle', 0.02);
  }

  cardPick() {
    if (!this.throttle('pick', 40)) return;
    this.noise(0.06, 0.14, 'bandpass', 1600, 2400, 2);
    this.tone(290, 380, 0.06, 0.11, 'sine');
  }

  cardPlace() {
    if (!this.throttle('place', 40)) return;
    this.tone(190, 95, 0.09, 0.22, 'triangle');
    this.noise(0.05, 0.12, 'lowpass', 700, 220, 1);
  }

  levelUp() {
    if (!this.throttle('lvl', 120)) return;
    this.tone(440, 440, 0.18, 0.18, 'triangle', 0);
    this.tone(554.37, 554.37, 0.2, 0.18, 'triangle', 0.07);
    this.tone(659.25, 659.25, 0.28, 0.22, 'triangle', 0.14);
  }

  starUp(star: 2 | 3) {
    if (!this.throttle('star', 90)) return;
    if (star === 2) {
      this.tone(523.25, 523.25, 0.24, 0.22, 'triangle', 0);
      this.tone(659.25, 659.25, 0.28, 0.22, 'triangle', 0.06);
      this.tone(783.99, 783.99, 0.38, 0.24, 'sine', 0.12);
    } else {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        this.tone(n, n * 1.005, 0.48, 0.22, i < 3 ? 'triangle' : 'sine', i * 0.055);
      });
      this.noise(0.35, 0.12, 'highpass', 3200, 6500, 1.0, 0.08);
    }
  }

  battleStart() {
    if (!this.throttle('start', 200)) return;
    // Deep celestial bronze bell
    this.tone(164.81, 162, 0.65, 0.28, 'sine');
    this.tone(329.63, 327, 0.45, 0.14, 'triangle', 0.01);
    this.tone(493.88, 490, 0.35, 0.08, 'sine', 0.02);
  }

  roundWin() {
    if (!this.throttle('rwin', 200)) return;
    [392, 493.88, 587.33, 783.99].forEach((f, i) =>
      this.tone(f, f, 0.34, 0.19, 'triangle', i * 0.075)
    );
  }

  roundLose() {
    if (!this.throttle('rlose', 200)) return;
    [329.63, 293.66, 246.94].forEach((f, i) =>
      this.tone(f, f * 0.96, 0.36, 0.18, 'triangle', i * 0.1)
    );
  }

  // --- 孙悟空 (Wukong) ---
  wukongAttack(isClone = false) {
    if (!this.throttle(isClone ? 'wk_c' : 'wk_a', isClone ? 85 : 65)) return;
    const scale = isClone ? 1.35 : 1;
    this.noise(0.09, isClone ? 0.1 : 0.17, 'bandpass', 1400 * scale, 520 * scale, 1.6);
    this.tone(310 * scale, 135 * scale, 0.09, isClone ? 0.12 : 0.2, 'triangle', 0.015);
  }

  wukongSlam() {
    if (!this.throttle('wk_s', 90)) return;
    this.tone(160, 42, 0.34, 0.38, 'sawtooth');
    this.tone(580, 260, 0.24, 0.2, 'triangle', 0.01); // metallic gold staff ring
    this.noise(0.26, 0.3, 'lowpass', 1400, 180, 0.9);
  }

  wukongCloneSpawn() {
    if (!this.throttle('wk_cl', 120)) return;
    this.noise(0.22, 0.2, 'bandpass', 2200, 900, 1.2);
    [784, 988, 1175].forEach((f, i) => this.tone(f, f * 1.12, 0.18, 0.16, 'sine', i * 0.045));
  }

  // --- 至高王座 (Throne) ---
  thronePunch() {
    if (!this.throttle('th_p', 80)) return;
    this.tone(130, 38, 0.22, 0.36, 'square');
    this.tone(240, 88, 0.16, 0.22, 'triangle');
    this.noise(0.14, 0.24, 'bandpass', 900, 240, 1.1);
  }

  throneCannon() {
    if (!this.throttle('th_c', 90)) return;
    this.tone(480, 72, 0.3, 0.3, 'sawtooth');
    this.tone(120, 40, 0.34, 0.32, 'sine', 0.02);
    this.noise(0.28, 0.28, 'lowpass', 2200, 260, 0.8);
  }

  throneSwitch() {
    if (!this.throttle('th_sw', 110)) return;
    this.tone(860, 620, 0.045, 0.09, 'square');
  }

  // --- 伊邪那岐 (Izanagi) ---
  izanagiAttack() {
    if (!this.throttle('iz_a', 65)) return;
    this.tone(720, 1080, 0.11, 0.13, 'sine');
    this.noise(0.1, 0.14, 'bandpass', 2600, 1400, 2.2);
  }

  izanagiTide() {
    if (!this.throttle('iz_s', 110)) return;
    // Ocean surge + sacred Shinto bell shimmer
    this.noise(0.42, 0.28, 'bandpass', 480, 2200, 1.1);
    this.noise(0.38, 0.2, 'bandpass', 2200, 600, 1.4, 0.12);
    this.tone(659.25, 659.25, 0.38, 0.18, 'sine', 0.04);
    this.tone(987.77, 987.77, 0.42, 0.16, 'sine', 0.1);
    this.tone(1318.5, 1318.5, 0.36, 0.11, 'sine', 0.16);
  }

  // --- 御兔 (Yutu) ---
  yutuCarrot() {
    if (!this.throttle('yt_c', 65)) return;
    this.tone(520, 880, 0.09, 0.13, 'sine');
    this.noise(0.06, 0.1, 'highpass', 2200, 4000, 1.5);
  }

  yutuCarrotHit() {
    if (!this.throttle('yt_h', 65)) return;
    this.tone(360, 180, 0.06, 0.12, 'triangle');
  }

  yutuRageTransform() {
    if (!this.throttle('yt_r', 120)) return;
    // Steam burst + roaring bass swell
    this.noise(0.28, 0.26, 'bandpass', 1200, 3200, 1.0);
    this.tone(180, 420, 0.22, 0.24, 'sawtooth');
  }

  yutuRagePunch(isSkill = false) {
    if (!this.throttle(isSkill ? 'yt_rs' : 'yt_ra', 70)) return;
    this.tone(isSkill ? 190 : 210, isSkill ? 46 : 75, isSkill ? 0.28 : 0.14, isSkill ? 0.38 : 0.24, 'triangle');
    this.noise(isSkill ? 0.2 : 0.09, isSkill ? 0.28 : 0.15, 'lowpass', isSkill ? 1900 : 1200, 260, 1.0);
  }

  yutuBackflip() {
    if (!this.throttle('yt_b', 120)) return;
    this.tone(280, 660, 0.18, 0.16, 'sine');
    this.noise(0.14, 0.12, 'bandpass', 1800, 900, 1.5);
  }
}

export const sound = new SoundEngine();
