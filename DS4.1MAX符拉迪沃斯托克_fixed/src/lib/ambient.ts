/**
 * A very small, fully synthesized ambience bed.
 * No recordings, no downloads — sea-coloured noise plus a quiet low drone.
 * The user has to opt in; nothing starts automatically.
 */
export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sources: AudioScheduledSourceNode[] = [];
  private nodes: AudioNode[] = [];
  private closing = false;

  async start() {
    if (this.ctx) {
      await this.ctx.resume().catch(() => undefined);
      return;
    }
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;
    this.closing = false;
    await ctx.resume().catch(() => undefined);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.38, ctx.currentTime + 1.4);
    master.connect(ctx.destination);
    this.master = master;

    // sea: shaped white noise, slowly breathing
    const seconds = 4;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 520;
    lowpass.Q.value = 0.4;

    const washGain = ctx.createGain();
    washGain.gain.value = 0.12;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.085;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(washGain.gain);

    noise.connect(lowpass).connect(washGain).connect(master);

    // warm low harmony — an open fifth, very quiet
    const padGain = ctx.createGain();
    padGain.gain.value = 0.028;
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 680;
    padGain.connect(padFilter).connect(master);
    [110, 164.81, 220].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      osc.type = index === 2 ? "sine" : "triangle";
      osc.frequency.value = frequency;
      const local = ctx.createGain();
      local.gain.value = index === 2 ? 0.3 : 0.55;
      const sway = ctx.createOscillator();
      sway.frequency.value = 0.045 + index * 0.013;
      const swayGain = ctx.createGain();
      swayGain.gain.value = 0.14;
      sway.connect(swayGain).connect(local.gain);
      osc.connect(local).connect(padGain);
      osc.start();
      sway.start();
      this.sources.push(osc, sway);
      this.nodes.push(local, swayGain);
    });

    noise.start();
    lfo.start();
    this.sources.push(noise, lfo);
    this.nodes.push(lowpass, washGain, lfoGain, padGain, padFilter);
  }

  stop() {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    this.closing = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    window.setTimeout(() => {
      this.sources.forEach((source) => {
        try {
          source.stop();
        } catch {
          /* already stopped */
        }
      });
      this.sources = [];
      this.nodes = [];
      this.ctx?.close().catch(() => undefined);
      this.ctx = null;
      this.master = null;
      this.closing = false;
    }, 700);
  }

  get running() {
    return Boolean(this.ctx) && !this.closing;
  }

  dispose() {
    this.sources.forEach((source) => {
      try {
        source.stop();
      } catch {
        /* noop */
      }
    });
    this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.master = null;
  }
}
