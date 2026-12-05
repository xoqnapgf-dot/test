/* ============================================================
   NEON REQUIEM // 霓虹安魂曲 — 全自研程序化音效与合成器引擎
   100% 运行时由 Web Audio API 实时生成，无任何外部音频依赖
   包含动态斯安威斯坦时空滤波、快速破解电磁脉冲、三类武器音效
   ============================================================ */

const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private musicBus!: GainNode;
  private sandeFilter!: BiquadFilterNode;
  private comp!: DynamicsCompressorNode;
  private noiseBuf: AudioBuffer | null = null;

  muted = false;
  private musicTimer: number | null = null;
  private nextStepTime = 0;
  private step = 0;
  private bpm = 104;
  musicOn = true;
  sandeActive = false;

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
    } catch {
      return;
    }
    const c = this.ctx;
    this.comp = c.createDynamicsCompressor();
    this.comp.threshold.value = -14;
    this.comp.knee.value = 24;
    this.comp.ratio.value = 8;
    this.comp.attack.value = 0.003;
    this.comp.release.value = 0.22;
    this.comp.connect(c.destination);

    this.master = c.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.comp);

    // Sandevistan dynamic filter for ambient & music
    this.sandeFilter = c.createBiquadFilter();
    this.sandeFilter.type = "lowpass";
    this.sandeFilter.frequency.value = 20000;
    this.sandeFilter.Q.value = 1.2;
    this.sandeFilter.connect(this.master);

    this.sfxBus = c.createGain();
    this.sfxBus.gain.value = 0.85;
    this.sfxBus.connect(this.master);

    this.musicBus = c.createGain();
    this.musicBus.gain.value = 0.52;
    this.musicBus.connect(this.sandeFilter);

    // White noise generator
    const len = c.sampleRate * 1.5;
    this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this.startMusic();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.03);
    }
  }

  setSandevistan(active: boolean) {
    this.sandeActive = active;
    if (!this.ctx || !this.sandeFilter) return;
    const t = this.ctx.currentTime;
    if (active) {
      this.sandeFilter.frequency.cancelScheduledValues(t);
      this.sandeFilter.frequency.setTargetAtTime(360, t, 0.06);
      this.sandeFilter.Q.setTargetAtTime(4.5, t, 0.06);
      this.sandeTrigger(true);
    } else {
      this.sandeFilter.frequency.cancelScheduledValues(t);
      this.sandeFilter.frequency.setTargetAtTime(20000, t, 0.12);
      this.sandeFilter.Q.setTargetAtTime(1.0, t, 0.12);
      this.sandeTrigger(false);
    }
  }

  suspend() { this.ctx?.suspend().catch(() => {}); }
  resume() { this.ctx?.resume().catch(() => {}); }

  /* ---------------- primitives ---------------- */

  private env(g: GainNode, t: number, a: number, peak: number, dec: number, end = 0.0001) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(end, t + a + dec);
  }

  private tone(opts: {
    type?: OscillatorType; f0: number; f1?: number; t?: number;
    a?: number; dec: number; vol: number; bus?: GainNode; detune?: number;
  }) {
    const c = this.ctx; if (!c) return;
    const t = opts.t ?? c.currentTime;
    const o = c.createOscillator();
    o.type = opts.type ?? "square";
    o.frequency.setValueAtTime(opts.f0, t);
    if (opts.f1 !== undefined) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.f1), t + (opts.a ?? 0.004) + opts.dec);
    if (opts.detune) o.detune.value = opts.detune;
    const g = c.createGain();
    this.env(g, t, opts.a ?? 0.004, opts.vol, opts.dec);
    o.connect(g); g.connect(opts.bus ?? this.sfxBus);
    o.start(t); o.stop(t + (opts.a ?? 0.004) + opts.dec + 0.05);
  }

  private noise(opts: {
    t?: number; dec: number; vol: number; fType?: BiquadFilterType;
    f0?: number; f1?: number; q?: number; bus?: GainNode;
  }) {
    const c = this.ctx; if (!c || !this.noiseBuf) return;
    const t = opts.t ?? c.currentTime;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = opts.fType ?? "lowpass";
    f.frequency.setValueAtTime(opts.f0 ?? 1200, t);
    if (opts.f1 !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(30, opts.f1), t + opts.dec);
    f.Q.value = opts.q ?? 0.8;
    const g = c.createGain();
    this.env(g, t, 0.003, opts.vol, opts.dec);
    s.connect(f); f.connect(g); g.connect(opts.bus ?? this.sfxBus);
    s.start(t); s.stop(t + opts.dec + 0.08);
  }

  /* ---------------- Weapons SFX ---------------- */

  shootSmg() {
    const r = Math.random();
    this.tone({ type: "square", f0: 950 + r * 140, f1: 280, dec: 0.07, vol: 0.09 });
    this.tone({ type: "sawtooth", f0: 1900 + r * 200, f1: 520, dec: 0.045, vol: 0.04 });
    this.noise({ dec: 0.035, vol: 0.045, fType: "highpass", f0: 3400 });
  }

  shootShotgun() {
    this.tone({ type: "sawtooth", f0: 160, f1: 42, dec: 0.28, vol: 0.32, a: 0.002 });
    this.noise({ dec: 0.32, vol: 0.38, fType: "lowpass", f0: 2200, f1: 180 });
    this.noise({ dec: 0.12, vol: 0.22, fType: "highpass", f0: 1800 });
  }

  shootRailgun() {
    const t = this.ctx?.currentTime ?? 0;
    this.tone({ type: "sawtooth", f0: 80, f1: 1200, dec: 0.08, vol: 0.18, a: 0.003, t });
    this.tone({ type: "square", f0: 2400, f1: 320, dec: 0.35, vol: 0.26, a: 0.005, t: t + 0.04 });
    this.noise({ dec: 0.45, vol: 0.35, fType: "bandpass", f0: 3600, q: 2.5, t: t + 0.02 });
  }

  switchWeapon() {
    const t = this.ctx?.currentTime ?? 0;
    this.tone({ type: "square", f0: 440, f1: 880, dec: 0.06, vol: 0.07, t });
    this.tone({ type: "triangle", f0: 880, f1: 1320, dec: 0.08, vol: 0.06, t: t + 0.04 });
  }

  /* ---------------- Cyberware Abilities SFX ---------------- */

  dash() {
    this.noise({ dec: 0.22, vol: 0.18, fType: "bandpass", f0: 500, f1: 3800, q: 1.6 });
    this.tone({ type: "sine", f0: 220, f1: 680, dec: 0.16, vol: 0.08 });
  }

  sandeTrigger(start: boolean) {
    const t = this.ctx?.currentTime ?? 0;
    if (start) {
      // time dilation swoosh: deep pitch slide down + sub bass drop
      this.tone({ type: "sine", f0: 480, f1: 48, dec: 0.55, vol: 0.32, t });
      this.tone({ type: "sawtooth", f0: 1200, f1: 140, dec: 0.4, vol: 0.12, t, detune: 10 });
      this.noise({ dec: 0.5, vol: 0.2, fType: "lowpass", f0: 3000, f1: 200, t });
    } else {
      // return to normal speed swoosh
      this.tone({ type: "sine", f0: 60, f1: 520, dec: 0.32, vol: 0.22, t });
      this.noise({ dec: 0.25, vol: 0.14, fType: "highpass", f0: 400, f1: 3200, t });
    }
  }

  quickhack() {
    const t = this.ctx?.currentTime ?? 0;
    // Cyberpunk digital screech + high voltage EMP discharge
    this.tone({ type: "sawtooth", f0: 3200, f1: 450, dec: 0.22, vol: 0.2, t });
    this.tone({ type: "square", f0: 1800, f1: 180, dec: 0.28, vol: 0.18, t: t + 0.02, detune: 15 });
    this.noise({ dec: 0.45, vol: 0.32, fType: "bandpass", f0: 2400, q: 3.0, t });
    this.tone({ type: "sine", f0: 80, f1: 32, dec: 0.5, vol: 0.35, t });
  }

  secondHeartRevive() {
    const t = this.ctx?.currentTime ?? 0;
    // Defibrillator high voltage shock + emergency revive
    this.tone({ type: "sawtooth", f0: 140, f1: 900, dec: 0.2, vol: 0.28, t });
    this.tone({ type: "sine", f0: 90, f1: 28, dec: 0.8, vol: 0.5, t: t + 0.18 });
    this.noise({ dec: 0.7, vol: 0.4, fType: "lowpass", f0: 4000, f1: 120, t: t + 0.18 });
  }

  microgenShock() {
    this.tone({ type: "sawtooth", f0: 1600 + Math.random() * 400, f1: 220, dec: 0.08, vol: 0.09 });
    this.noise({ dec: 0.06, vol: 0.08, fType: "bandpass", f0: 4200, q: 2.2 });
  }

  /* ---------------- Common Combat SFX ---------------- */

  enemyShoot() {
    this.tone({ type: "sawtooth", f0: 420, f1: 130, dec: 0.12, vol: 0.06 });
  }
  hit() {
    this.noise({ dec: 0.06, vol: 0.12, fType: "bandpass", f0: 2400, q: 1.2 });
    this.tone({ type: "triangle", f0: 300, f1: 90, dec: 0.06, vol: 0.09 });
  }
  crit() {
    this.tone({ type: "square", f0: 1600, f1: 2800, dec: 0.08, vol: 0.09 });
    this.noise({ dec: 0.08, vol: 0.14, fType: "highpass", f0: 2800 });
  }
  explode(big = false) {
    this.noise({ dec: big ? 0.75 : 0.35, vol: big ? 0.42 : 0.24, fType: "lowpass", f0: big ? 2800 : 1900, f1: 90 });
    this.tone({ type: "sine", f0: big ? 160 : 120, f1: 34, dec: big ? 0.65 : 0.3, vol: big ? 0.42 : 0.25 });
    this.tone({ type: "sawtooth", f0: 95, f1: 30, dec: 0.28, vol: 0.14 });
  }
  hurt() {
    this.tone({ type: "sawtooth", f0: 210, f1: 52, dec: 0.25, vol: 0.28 });
    this.noise({ dec: 0.19, vol: 0.22, fType: "lowpass", f0: 920, f1: 120 });
  }
  pickup() {
    const t = this.ctx?.currentTime ?? 0;
    this.tone({ type: "square", f0: 880, dec: 0.06, vol: 0.055, t });
    this.tone({ type: "square", f0: 1320, dec: 0.09, vol: 0.055, t: t + 0.05 });
  }
  heal() {
    const t = this.ctx?.currentTime ?? 0;
    [523, 659, 784, 1046].forEach((f, i) =>
      this.tone({ type: "triangle", f0: f, dec: 0.2, vol: 0.075, t: t + i * 0.065 }));
  }
  buy() {
    const t = this.ctx?.currentTime ?? 0;
    this.tone({ type: "square", f0: 660, dec: 0.07, vol: 0.08, t });
    this.tone({ type: "square", f0: 990, dec: 0.07, vol: 0.08, t: t + 0.07 });
    this.tone({ type: "square", f0: 1320, dec: 0.16, vol: 0.09, t: t + 0.14 });
  }
  deny() {
    this.tone({ type: "square", f0: 160, f1: 110, dec: 0.16, vol: 0.1 });
  }
  click() {
    this.tone({ type: "square", f0: 1200, f1: 700, dec: 0.04, vol: 0.06 });
  }
  waveStart() {
    const t = this.ctx?.currentTime ?? 0;
    [220, 277, 330, 440].forEach((f, i) =>
      this.tone({ type: "sawtooth", f0: f, dec: 0.42, vol: 0.07, t: t + i * 0.05, detune: 6 }));
    this.noise({ dec: 0.52, vol: 0.09, fType: "highpass", f0: 1000, f1: 6200, t });
  }
  bossRoar() {
    const t = this.ctx?.currentTime ?? 0;
    this.tone({ type: "sawtooth", f0: 58, f1: 36, dec: 1.2, vol: 0.35, t });
    this.tone({ type: "sawtooth", f0: 61, f1: 38, dec: 1.2, vol: 0.35, t, detune: 14 });
    this.noise({ dec: 1.0, vol: 0.24, fType: "lowpass", f0: 750, f1: 90, t });
  }
  gameOver() {
    const t = this.ctx?.currentTime ?? 0;
    [440, 415, 330, 220].forEach((f, i) =>
      this.tone({ type: "sawtooth", f0: f, f1: f * 0.96, dec: 0.55, vol: 0.1, t: t + i * 0.3 }));
    this.noise({ dec: 1.5, vol: 0.14, fType: "lowpass", f0: 850, f1: 50, t });
  }

  /* ---------------- Procedural Synthwave Music ----------------
     A minor darksynth driving progression. Automatically filters
     when Sandevistan bullet-time engages.                         */

  private startMusic() {
    if (!this.ctx || this.musicTimer !== null) return;
    this.nextStepTime = this.ctx.currentTime + 0.1;
    this.step = 0;
    const tick = () => {
      const c = this.ctx; if (!c) return;
      const stepDur = 60 / this.bpm / 4;
      while (this.nextStepTime < c.currentTime + 0.18) {
        if (this.musicOn) this.scheduleStep(this.step, this.nextStepTime, stepDur);
        this.nextStepTime += stepDur;
        this.step = (this.step + 1) % 64;
      }
    };
    this.musicTimer = window.setInterval(tick, 45);
  }

  private scheduleStep(step: number, t: number, dur: number) {
    const bar = Math.floor(step / 16);
    const s16 = step % 16;
    const bus = this.musicBus;

    const chords = [
      [45, 52, 57, 60], // Am
      [41, 48, 53, 57], // F
      [36, 48, 55, 60], // C
      [40, 47, 52, 56], // E
    ];
    const chord = chords[bar];

    // KICK
    if (s16 % 4 === 0) {
      this.tone({ type: "sine", f0: 155, f1: 38, dec: 0.16, vol: 0.52, t, bus, a: 0.002 });
      this.noise({ dec: 0.02, vol: 0.1, fType: "highpass", f0: 1600, t, bus });
    }
    // SNARE
    if (s16 === 4 || s16 === 12) {
      this.noise({ dec: 0.17, vol: 0.22, fType: "bandpass", f0: 1950, q: 0.7, t, bus });
      this.tone({ type: "triangle", f0: 215, f1: 125, dec: 0.09, vol: 0.15, t, bus });
    }
    // HATS
    if (s16 % 2 === 0) {
      const open = s16 % 4 === 2;
      this.noise({ dec: open ? 0.12 : 0.035, vol: open ? 0.075 : 0.05, fType: "highpass", f0: 8000, t, bus });
    }
    // BASS
    const bassPat = [0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 0, 12, 10, 7];
    const bn = chord[0] - 12 + bassPat[s16];
    this.tone({ type: "sawtooth", f0: midiHz(bn), dec: dur * 0.9, vol: 0.17, t, bus, a: 0.004 });
    this.tone({ type: "square", f0: midiHz(bn - 12), dec: dur * 0.85, vol: 0.08, t, bus, a: 0.004 });

    // PAD (once per bar)
    if (s16 === 0) {
      const c = this.ctx!;
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(340, t);
      f.frequency.linearRampToValueAtTime(1550, t + dur * 8);
      f.frequency.linearRampToValueAtTime(320, t + dur * 16);
      f.Q.value = 1.1;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + dur * 5);
      g.gain.linearRampToValueAtTime(0.0001, t + dur * 16.5);
      f.connect(g); g.connect(bus);
      chord.forEach((n) => {
        [-7, 7].forEach((det) => {
          const o = c.createOscillator();
          o.type = "sawtooth";
          o.frequency.value = midiHz(n + 12);
          o.detune.value = det;
          o.connect(f);
          o.start(t); o.stop(t + dur * 17);
        });
      });
    }

    // LEAD synth melody
    const lead: Record<number, number> = {
      16: 69, 19: 72, 22: 76, 26: 74, 30: 72,
      48: 76, 51: 74, 54: 72, 58: 68, 62: 71,
    };
    const ln = lead[step];
    if (ln !== undefined) {
      this.tone({ type: "square", f0: midiHz(ln), dec: 0.32, vol: 0.06, t, bus });
      this.tone({ type: "square", f0: midiHz(ln), dec: 0.45, vol: 0.028, t: t + dur * 3, bus });
    }
  }
}

export const audio = new AudioEngine();
