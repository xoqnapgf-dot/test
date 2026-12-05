/**
 * 宣传片配乐 —— 全部用 Web Audio 现场合成，不依赖任何外部音频文件。
 *
 * 结构：
 *   pad（持续和声垫） + bass（低音） + musicbox（八音盒动机） + sfx（转场/UI）
 * 所有信号经混响（程序生成的脉冲响应）与主压缩器输出。
 *
 * 情绪随剧情在 MyGO!!!!!（明亮、执拗）与 Ave Mujica（幽暗、宿命）之间连续变化。
 */

const A4 = 440;
const midi = (n: number) => A4 * Math.pow(2, (n - 69) / 12);

type Note = { s: number; n: number; d: number; v?: number };

/* MyGO!!!!! 动机：明亮、带一点执拗的上行 */
const MYGO_MELODY: Note[] = [
  { s: 0, n: 69, d: 1.6, v: 0.5 },
  { s: 4, n: 72, d: 0.9, v: 0.34 },
  { s: 6, n: 76, d: 1.2, v: 0.42 },
  { s: 10, n: 74, d: 0.9, v: 0.3 },
  { s: 12, n: 72, d: 1.8, v: 0.4 },
  { s: 16, n: 69, d: 1.6, v: 0.46 },
  { s: 20, n: 67, d: 0.9, v: 0.3 },
  { s: 22, n: 69, d: 1.2, v: 0.36 },
  { s: 26, n: 72, d: 1.4, v: 0.44 },
  { s: 32, n: 74, d: 1.6, v: 0.46 },
  { s: 36, n: 76, d: 0.9, v: 0.32 },
  { s: 38, n: 79, d: 1.6, v: 0.5 },
  { s: 42, n: 76, d: 1.0, v: 0.34 },
  { s: 44, n: 74, d: 1.4, v: 0.36 },
  { s: 48, n: 72, d: 2.2, v: 0.42 },
];

/* Ave Mujica 动机：低沉、留白多、带小二度摩擦 */
const MUJICA_MELODY: Note[] = [
  { s: 0, n: 57, d: 2.4, v: 0.44 },
  { s: 8, n: 60, d: 1.2, v: 0.28 },
  { s: 12, n: 61, d: 2.0, v: 0.34 },
  { s: 16, n: 57, d: 2.4, v: 0.4 },
  { s: 24, n: 56, d: 1.4, v: 0.26 },
  { s: 32, n: 53, d: 2.6, v: 0.42 },
  { s: 40, n: 57, d: 1.2, v: 0.26 },
  { s: 44, n: 60, d: 1.8, v: 0.32 },
  { s: 48, n: 61, d: 2.4, v: 0.36 },
];

/* 和弦：Am – F – C – G /（暗调）Am – A♭ – Dm – E */
const CHORDS_LIGHT: number[][] = [
  [57, 60, 64, 69],
  [53, 57, 60, 65],
  [48, 55, 60, 64],
  [55, 59, 62, 67],
];
const CHORDS_DARK: number[][] = [
  [57, 60, 64, 69],
  [56, 60, 63, 68],
  [50, 57, 62, 65],
  [52, 56, 59, 64],
];

const BASS_LIGHT = [45, 41, 36, 43];
const BASS_DARK = [45, 44, 38, 40];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private comp!: DynamicsCompressorNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private verb!: ConvolverNode;
  private verbSend!: GainNode;
  private padOsc: OscillatorNode[] = [];
  private padGain!: GainNode;
  private padFilter!: BiquadFilterNode;
  private noiseBuf!: AudioBuffer;

  private step = 0;
  private nextTime = 0;
  private timer = 0;
  private timer2 = 0;

  mood = 0; // 0 = MyGO, 1 = Ave Mujica
  intensity = 0.6;
  enabled = false;
  private muted = false;

  get ready() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  async start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
      return;
    }
    const Ctor =
      (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;
    void ctx.resume().catch(() => {});

    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -18;
    this.comp.knee.value = 22;
    this.comp.ratio.value = 5;
    this.comp.attack.value = 0.006;
    this.comp.release.value = 0.26;

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.comp);
    this.comp.connect(ctx.destination);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.62;
    this.musicBus.connect(this.master);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.85;
    this.sfxBus.connect(this.master);

    // 程序生成的混响脉冲
    this.verb = ctx.createConvolver();
    this.verb.buffer = this.makeIR(3.1, 2.4);
    const verbGain = ctx.createGain();
    verbGain.gain.value = 0.9;
    this.verb.connect(verbGain);
    verbGain.connect(this.master);

    this.verbSend = ctx.createGain();
    this.verbSend.gain.value = 0.5;
    this.verbSend.connect(this.verb);

    // 噪声源
    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this.buildPad();
    this.nextTime = ctx.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 40);
    this.timer2 = window.setInterval(() => this.applyMood(), 180);
    this.enabled = true;
  }

  private makeIR(seconds: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        // 早期反射 + 扩散噪声
        const early = i < rate * 0.06 && Math.random() < 0.02 ? (Math.random() * 2 - 1) * 0.7 : 0;
        ch[i] = ((Math.random() * 2 - 1) * env + early * env) * 0.6;
      }
    }
    return buf;
  }

  private buildPad() {
    const ctx = this.ctx!;
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.0;
    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 900;
    this.padFilter.Q.value = 0.6;
    this.padGain.connect(this.padFilter);
    this.padFilter.connect(this.musicBus);
    this.padFilter.connect(this.verbSend);

    const detunes = [-7, 0, 6, 11];
    for (let i = 0; i < 4; i++) {
      const o = ctx.createOscillator();
      o.type = i < 2 ? 'sawtooth' : 'triangle';
      o.frequency.value = midi(CHORDS_LIGHT[0][i]);
      o.detune.value = detunes[i];
      const g = ctx.createGain();
      g.gain.value = i < 2 ? 0.1 : 0.16;
      o.connect(g);
      g.connect(this.padGain);
      o.start();
      this.padOsc.push(o);
    }
    this.padGain.gain.setTargetAtTime(0.5, ctx.currentTime, 3.0);

    // 缓慢的滤波 LFO
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain);
    lfoGain.connect(this.padFilter.frequency);
    lfo.start();
  }

  /** 情绪：0 明亮（MyGO）／1 幽暗（Ave Mujica） */
  setMood(m: number) {
    this.mood = Math.max(0, Math.min(1, m));
  }

  setIntensity(v: number) {
    this.intensity = Math.max(0, Math.min(1, v));
  }

  private applyMood() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const m = this.mood;
    this.padFilter.frequency.setTargetAtTime(1500 - m * 1050, now, 1.2);
    this.musicBus.gain.setTargetAtTime((0.34 + this.intensity * 0.4) * (1 - m * 0.18), now, 0.8);
    this.verbSend.gain.setTargetAtTime(0.34 + m * 0.42, now, 1.0);
  }

  setMuted(v: boolean) {
    this.muted = v;
    if (this.ctx) this.master.gain.setTargetAtTime(v ? 0 : 0.9, this.ctx.currentTime, 0.08);
  }

  get isMuted() {
    return this.muted;
  }

  /* ---------------- 音序器 ---------------- */
  private schedule() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const spb = 60 / 84; // 84 BPM
    const stepDur = spb / 4; // 16 分音符
    while (this.nextTime < ctx.currentTime + 0.25) {
      this.playStep(this.step, this.nextTime, stepDur);
      this.nextTime += stepDur;
      this.step++;
    }
  }

  private playStep(step: number, when: number, stepDur: number) {
    const cycle = 64; // 一个乐句 64 个 16 分音符
    const s = step % cycle;
    const bar = Math.floor(step / 16);

    // 和弦 / 低音
    if (s % 16 === 0) {
      const ci = Math.floor(bar / 2) % 4;
      const light = this.mood < 0.5;
      const chords = light ? CHORDS_LIGHT : CHORDS_DARK;
      const chord = chords[ci];
      const dark = this.mood;
      for (let i = 0; i < this.padOsc.length; i++) {
        const base = chord[i % chord.length] + (dark > 0.5 ? -12 : 0);
        this.padOsc[i].frequency.setTargetAtTime(midi(base), when, 0.55);
      }
      const bassRoot = (light ? BASS_LIGHT : BASS_DARK)[ci];
      this.bass(midi(bassRoot), when, stepDur * 6, 0.3 + this.intensity * 0.12);
    }

    // 旋律
    const mel = this.mood < 0.5 ? MYGO_MELODY : MUJICA_MELODY;
    for (const nt of mel) {
      if (nt.s === s) {
        const oct = this.mood >= 0.5 ? -12 : 0;
        this.musicBox(midi(nt.n + oct), when, nt.d * stepDur, (nt.v ?? 0.4) * (0.6 + this.intensity * 0.5));
      }
    }
  }

  private musicBox(freq: number, when: number, dur: number, vel: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 2.01;
    const g = ctx.createGain();
    const g2 = ctx.createGain();
    const gv = vel * 0.3;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gv, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.25, dur));
    g2.gain.setValueAtTime(0, when);
    g2.gain.linearRampToValueAtTime(gv * 0.28, when + 0.006);
    g2.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.18, dur * 0.6));
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 220;
    o.connect(f);
    o2.connect(f);
    f.connect(g);
    f.connect(g2);
    g.connect(this.musicBus);
    g2.connect(this.musicBus);
    g.connect(this.verbSend);
    o.start(when);
    o2.start(when);
    o.stop(when + dur + 0.2);
    o2.stop(when + dur + 0.2);
  }

  private bass(freq: number, when: number, dur: number, vel: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vel, when + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g);
    g.connect(this.musicBus);
    o.start(when);
    o.stop(when + dur + 0.1);
  }

  /* ---------------- 音效 ---------------- */
  whoosh(strength = 1) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(280, now);
    bp.frequency.exponentialRampToValueAtTime(5200, now + 0.42);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.2 * strength, now + 0.07);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBus);
    g.connect(this.verbSend);
    src.start(now);
    src.stop(now + 0.9);
  }

  impact(freq = 58) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 2.2, now);
    o.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.5, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    o.connect(g);
    g.connect(this.sfxBus);
    g.connect(this.verbSend);
    o.start(now);
    o.stop(now + 1.8);
  }

  blip(freq = 1320, dur = 0.07, vol = 0.1) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g);
    g.connect(this.sfxBus);
    o.start(now);
    o.stop(now + dur + 0.05);
  }

  stop() {
    if (this.timer) window.clearInterval(this.timer);
    if (this.timer2) window.clearInterval(this.timer2);
    this.timer = this.timer2 = 0;
    this.enabled = false;
  }
}

export const audio = new AudioEngine();
