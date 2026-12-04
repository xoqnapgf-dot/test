/** 纯代码合成的环境声（Web Audio，零音频文件）。默认关闭，用户点击开启。 */
export class Ambience {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private on = false;
  private timer = 0;

  get enabled() {
    return this.on;
  }

  private build() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.4;
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(comp).connect(ctx.destination);
    this.master = master;

    // 生成式混响：指数衰减的立体声噪声脉冲
    const conv = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 4.2);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    conv.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    conv.connect(wet).connect(master);
    this.reverb = conv;

    // 铺底和弦 Dm9：D2 A2 E3 F3 C4 E4
    const padF = ctx.createBiquadFilter();
    padF.type = "lowpass";
    padF.frequency.value = 520;
    padF.Q.value = 0.7;
    this.padFilter = padF;
    const padG = ctx.createGain();
    padG.gain.value = 0.9;
    padF.connect(padG);
    padG.connect(master);
    padG.connect(conv);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 260;
    lfo.connect(lfoG).connect(padF.frequency);
    lfo.start();
    for (const f of [73.42, 110.0, 164.81, 174.61, 261.63, 329.63]) {
      for (const det of [-7, 6]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = f;
        o.detune.value = det;
        const g = ctx.createGain();
        g.gain.value = f < 100 ? 0.028 : 0.016;
        o.connect(g).connect(padF);
        o.start();
      }
    }

    // 风：带通噪声，中心频率缓慢游移
    const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource();
    ns.buffer = nb;
    ns.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 380;
    bp.Q.value = 0.8;
    const wl = ctx.createOscillator();
    wl.frequency.value = 0.07;
    const wlg = ctx.createGain();
    wlg.gain.value = 180;
    wl.connect(wlg).connect(bp.frequency);
    wl.start();
    const wg = ctx.createGain();
    wg.gain.value = 0.05;
    ns.connect(bp).connect(wg).connect(master);
    ns.start();
  }

  private bell(freq: number, when: number, gain: number, decay = 2.6) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    const o2 = ctx.createOscillator();
    o2.type = "sine";
    o2.frequency.value = freq * 2.76; // 非整数泛音，金属钟感
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gain, when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    const g2 = ctx.createGain();
    g2.gain.value = 0.18;
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(this.master!);
    if (this.reverb) {
      const send = ctx.createGain();
      send.gain.value = 1.4;
      g.connect(send).connect(this.reverb);
    }
    o.start(when);
    o2.start(when);
    o.stop(when + decay + 0.1);
    o2.stop(when + decay + 0.1);
  }

  private scheduleShimmer = () => {
    if (!this.on || !this.ctx) return;
    const notes = [587.33, 698.46, 880.0, 1046.5, 1318.5, 1174.66];
    const f = notes[Math.floor(Math.random() * notes.length)];
    this.bell(f, this.ctx.currentTime + 0.05, 0.022 + Math.random() * 0.02, 3.2);
    this.timer = window.setTimeout(this.scheduleShimmer, 1600 + Math.random() * 3200);
  };

  async enable() {
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    await ctx.resume();
    this.on = true;
    this.master!.gain.cancelScheduledValues(ctx.currentTime);
    this.master!.gain.setTargetAtTime(0.55, ctx.currentTime, 1.2);
    window.clearTimeout(this.timer);
    this.scheduleShimmer();
  }

  disable() {
    this.on = false;
    window.clearTimeout(this.timer);
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
  }

  ripple() {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.bell(880, t, 0.05, 2.2);
    this.bell(1318.5, t + 0.09, 0.03, 2.4);
  }

  bloom() {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // 次低频冲击
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(70, t + 0.4);
    o.frequency.exponentialRampToValueAtTime(32, t + 2.8);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t + 0.4);
    g.gain.linearRampToValueAtTime(0.32, t + 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    o.connect(g).connect(this.master!);
    o.start(t + 0.4);
    o.stop(t + 3.4);
    // 铺底滤波打开再回落
    if (this.padFilter) {
      const f = this.padFilter.frequency;
      f.cancelScheduledValues(t);
      f.setTargetAtTime(2400, t + 0.4, 0.8);
      f.setTargetAtTime(520, t + 7, 3.5);
    }
    // 钟声瀑布（D 大调五声）
    const casc = [587.33, 739.99, 880.0, 1108.73, 1174.66, 1479.98, 1760.0];
    casc.forEach((f, i) => this.bell(f, t + 0.5 + i * 0.13, 0.05, 4.5));
  }

  dispose() {
    this.on = false;
    window.clearTimeout(this.timer);
    this.ctx?.close();
    this.ctx = null;
  }
}
