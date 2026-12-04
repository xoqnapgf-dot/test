import type { InkMode } from "./types";

/**
 * 程序化音效（Web Audio）：
 * - 运笔：带通滤波的噪声，音量随笔速/笔宽变化
 * - 章节切换：五声音阶的拨弦
 * - 盖印：低频闷响
 * 全部实时合成，不依赖任何外部音频文件。
 */
export class InkAudio {
  private ac: AudioContext | null = null;
  private master: GainNode | null = null;
  private strokeGain: GainNode | null = null;
  private strokeFilter: BiquadFilterNode | null = null;
  private strokeHi: BiquadFilterNode | null = null;
  enabled = true;

  init() {
    if (this.ac) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    this.ac = ac;
    const master = ac.createGain();
    master.gain.value = this.enabled ? 1 : 0;
    master.connect(ac.destination);
    this.master = master;

    // 噪声源
    const len = ac.sampleRate * 2;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      // 近似粉噪
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1400;
    bp.Q.value = 0.6;
    const hi = ac.createBiquadFilter();
    hi.type = "highpass";
    hi.frequency.value = 400;
    const g = ac.createGain();
    g.gain.value = 0;
    src.connect(bp).connect(hi).connect(g).connect(master);
    src.start();
    this.strokeGain = g;
    this.strokeFilter = bp;
    this.strokeHi = hi;
  }

  resume() {
    this.init();
    if (this.ac && this.ac.state === "suspended") void this.ac.resume();
  }

  setEnabled(v: boolean) {
    this.enabled = v;
    if (this.master && this.ac)
      this.master.gain.setTargetAtTime(v ? 1 : 0, this.ac.currentTime, 0.05);
  }

  update(painting: boolean, speed: number, width: number, mode: InkMode) {
    if (!this.ac || !this.strokeGain || !this.strokeFilter || !this.strokeHi) return;
    const t = this.ac.currentTime;
    const sp = Math.min(1, speed / 900);
    const wf = 0.35 + Math.min(width, 40) / 55;
    const target = painting ? Math.pow(sp, 0.7) * wf * 0.34 : 0;
    this.strokeGain.gain.setTargetAtTime(target, t, painting ? 0.03 : 0.06);
    const freq = mode === "erase" ? 2600 : 1000 + sp * 900 - Math.min(width, 40) * 8;
    this.strokeFilter.frequency.setTargetAtTime(Math.max(500, freq), t, 0.08);
  }

  /** 章节切换：拨弦（五声音阶） */
  pluck(step: number) {
    if (!this.ac || !this.master) return;
    const scale = [0, 2, 4, 7, 9, 12, 14, 16];
    const base = 220;
    const semis = scale[step % scale.length] + (step % 3 === 0 ? -12 : 0);
    const f = base * Math.pow(2, semis / 12);
    const t = this.ac.currentTime;
    const g = this.master;
    for (const [mult, amp, decay] of [
      [1, 0.14, 2.4],
      [2, 0.05, 1.4],
      [3, 0.025, 0.9],
    ] as const) {
      const o = this.ac.createOscillator();
      o.type = mult === 1 ? "triangle" : "sine";
      o.frequency.value = f * mult;
      o.detune.value = (Math.random() - 0.5) * 6;
      const env = this.ac.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(amp, t + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0008, t + decay);
      const lp = this.ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 3200;
      o.connect(env).connect(lp).connect(g);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  }

  /** 盖印 */
  thump() {
    if (!this.ac || !this.master) return;
    const t = this.ac.currentTime;
    const o = this.ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.22);
    const env = this.ac.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.7, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0008, t + 0.4);
    o.connect(env).connect(this.master);
    o.start(t);
    o.stop(t + 0.45);
    // 纸张轻响
    const len = Math.floor(this.ac.sampleRate * 0.08);
    const buf = this.ac.createBuffer(1, len, this.ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3) * 0.3;
    const s = this.ac.createBufferSource();
    s.buffer = buf;
    const lp = this.ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1800;
    s.connect(lp).connect(this.master);
    s.start(t);
  }

  /** 泼墨 */
  flick() {
    if (!this.ac || !this.master) return;
    const t = this.ac.currentTime;
    const len = Math.floor(this.ac.sampleRate * 0.16);
    const buf = this.ac.createBuffer(1, len, this.ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2) * 0.35;
    const s = this.ac.createBufferSource();
    s.buffer = buf;
    const bp = this.ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 3000;
    bp.Q.value = 0.8;
    s.connect(bp).connect(this.master);
    s.start(t);
  }
}
