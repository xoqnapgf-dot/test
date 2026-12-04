import { SR } from "./dsp";
import { renderScore, MUSIC_LEN } from "./score";
import type { ToolState } from "../engine/renderer";

export class AudioEngine {
  ctx: AudioContext | null = null;
  private rendered: { L: Float32Array; R: Float32Array } | null = null;
  private buffer: AudioBuffer | null = null;
  private src: AudioBufferSourceNode | null = null;
  private master!: GainNode;
  private musicGain!: GainNode;
  private sfxGain!: GainNode;
  private pencilGain!: GainNode;
  private pencilFilter!: BiquadFilterNode;
  private brushGain!: GainNode;
  private brushFilter!: BiquadFilterNode;
  private noiseBuf!: AudioBuffer;
  private startCtxTime = 0;
  private offset = 0;
  playing = false;
  muted = false;
  ready = false;
  duration = MUSIC_LEN;

  async prepare(onProgress: (p: number, label: string) => void) {
    this.rendered = await renderScore(onProgress);
    this.ready = true;
  }

  /** must be called from a user gesture */
  init() {
    if (this.ctx) return;
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    comp.connect(this.master).connect(ctx.destination);
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0.9;
    this.musicGain.connect(comp);
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = 1;
    this.sfxGain.connect(comp);

    // music buffer
    if (this.rendered) {
      const n = this.rendered.L.length;
      const buf = ctx.createBuffer(2, n, SR);
      buf.getChannelData(0).set(this.rendered.L);
      buf.getChannelData(1).set(this.rendered.R);
      this.buffer = buf;
    }

    // noise source for SFX
    const nb = ctx.createBuffer(1, SR * 2, SR);
    const d = nb.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      // pinkish
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.25;
    }
    this.noiseBuf = nb;

    // pencil: noise → highpass → bandpass → gain
    const pn = ctx.createBufferSource();
    pn.buffer = nb;
    pn.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 900;
    this.pencilFilter = ctx.createBiquadFilter();
    this.pencilFilter.type = "bandpass";
    this.pencilFilter.frequency.value = 2400;
    this.pencilFilter.Q.value = 0.8;
    this.pencilGain = ctx.createGain();
    this.pencilGain.gain.value = 0;
    pn.connect(hp).connect(this.pencilFilter).connect(this.pencilGain).connect(this.sfxGain);
    pn.start();
    // brush: noise → lowpass → gain
    const bn = ctx.createBufferSource();
    bn.buffer = nb;
    bn.loop = true;
    bn.playbackRate.value = 0.7;
    this.brushFilter = ctx.createBiquadFilter();
    this.brushFilter.type = "lowpass";
    this.brushFilter.frequency.value = 900;
    this.brushFilter.Q.value = 0.9;
    this.brushGain = ctx.createGain();
    this.brushGain.gain.value = 0;
    bn.connect(this.brushFilter).connect(this.brushGain).connect(this.sfxGain);
    bn.start();
  }

  get time(): number {
    if (!this.ctx) return this.offset;
    if (!this.playing) return this.offset;
    return Math.min(this.duration, this.offset + (this.ctx.currentTime - this.startCtxTime));
  }

  private startSource(at: number) {
    if (!this.ctx || !this.buffer) return;
    this.stopSource();
    const s = this.ctx.createBufferSource();
    s.buffer = this.buffer;
    s.connect(this.musicGain);
    const when = this.ctx.currentTime + 0.02;
    s.start(when, Math.max(0, Math.min(at, this.buffer.duration - 0.01)));
    this.src = s;
    this.startCtxTime = when;
    this.offset = at;
  }
  private stopSource() {
    if (this.src) {
      try {
        this.src.stop();
      } catch {
        /* already stopped */
      }
      this.src.disconnect();
      this.src = null;
    }
  }

  async play() {
    if (!this.ctx) this.init();
    if (this.ctx!.state === "suspended") await this.ctx!.resume();
    if (this.playing) return;
    if (this.offset >= this.duration - 0.05) this.offset = 0;
    this.startSource(this.offset);
    this.playing = true;
  }
  pause() {
    if (!this.playing) return;
    this.offset = this.time;
    this.stopSource();
    this.playing = false;
    this.silenceSfx();
  }
  seek(t: number) {
    t = Math.max(0, Math.min(this.duration, t));
    if (this.playing) this.startSource(t);
    else this.offset = t;
  }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.05);
  }

  private silenceSfx() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.pencilGain.gain.setTargetAtTime(0, t, 0.05);
    this.brushGain.gain.setTargetAtTime(0, t, 0.05);
  }

  /** per-frame: scratching / brushing sounds follow the actual tool speed */
  updateSfx(tool: ToolState) {
    if (!this.ctx || !this.playing) return;
    const t = this.ctx.currentTime;
    const sp = Math.min(1, tool.speed / 2600);
    if (tool.type === "pencil" && tool.drawing) {
      const g = 0.012 + sp * 0.075 + (Math.random() - 0.5) * 0.01;
      this.pencilGain.gain.setTargetAtTime(g, t, 0.03);
      this.pencilFilter.frequency.setTargetAtTime(1700 + sp * 2200 + Math.random() * 300, t, 0.05);
      this.brushGain.gain.setTargetAtTime(0, t, 0.06);
    } else if (tool.type === "brush" && tool.drawing) {
      const ink = tool.ink;
      const g = (ink ? 0.01 : 0.02) + sp * (ink ? 0.03 : 0.045);
      this.brushGain.gain.setTargetAtTime(g, t, 0.08);
      this.brushFilter.frequency.setTargetAtTime(ink ? 1800 : 500 + sp * 700, t, 0.1);
      this.pencilGain.gain.setTargetAtTime(ink ? 0.004 + sp * 0.01 : 0, t, 0.05);
      if (ink) this.pencilFilter.frequency.setTargetAtTime(3200, t, 0.05);
    } else {
      this.pencilGain.gain.setTargetAtTime(0, t, 0.04);
      this.brushGain.gain.setTargetAtTime(0, t, 0.08);
    }
  }

  /** one-shot: brush dipped into the water jar */
  dip() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = 1.3;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 2.5;
    bp.frequency.setValueAtTime(500, t);
    bp.frequency.exponentialRampToValueAtTime(2200, t + 0.5);
    bp.frequency.exponentialRampToValueAtTime(700, t + 1.1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    src.connect(bp).connect(g).connect(this.sfxGain);
    src.start(t);
    src.stop(t + 1.3);
    // a few bubbles
    for (let i = 0; i < 7; i++) {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      const bt = t + 0.1 + Math.random() * 0.8;
      const f = 600 + Math.random() * 900;
      o.frequency.setValueAtTime(f, bt);
      o.frequency.exponentialRampToValueAtTime(f * 1.6, bt + 0.08);
      og.gain.setValueAtTime(0, bt);
      og.gain.linearRampToValueAtTime(0.035, bt + 0.01);
      og.gain.exponentialRampToValueAtTime(0.0005, bt + 0.1);
      o.connect(og).connect(this.sfxGain);
      o.start(bt);
      o.stop(bt + 0.12);
    }
  }
}
