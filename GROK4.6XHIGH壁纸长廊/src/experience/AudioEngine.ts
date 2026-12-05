import type { AudioTheme } from "./catalog";

function makeNoise(ctx: AudioContext, seconds = 2.5) {
  const n = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    d[i] = last * 3.2;
  }
  return buf;
}

interface ThemeGraph {
  gain: GainNode;
  filter: BiquadFilterNode;
  extra?: OscillatorNode;
  extra2?: OscillatorNode;
  extraGain?: GainNode;
}

export class AudioEngine {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  hall: GainNode | null = null;
  noise: AudioBufferSourceNode | null = null;
  themes = new Map<AudioTheme, ThemeGraph>();
  current: AudioTheme | null = null;
  enabled = false;
  hallLevel = 0.07;

  async resume() {
    if (!this.ctx) this.build();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") await this.ctx.resume();
    this.enabled = true;
  }

  private build() {
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0.0;
    this.master.connect(ctx.destination);

    const noiseBuf = makeNoise(ctx);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    src.start();
    this.noise = src;

    this.hall = ctx.createGain();
    this.hall.gain.value = 0;
    const hallFilter = ctx.createBiquadFilter();
    hallFilter.type = "lowpass";
    hallFilter.frequency.value = 280;
    hallFilter.Q.value = 0.5;
    src.connect(hallFilter);
    hallFilter.connect(this.hall);
    this.hall.connect(this.master);

    const mk = (
      type: BiquadFilterType,
      freq: number,
      q: number,
      extra?: { f1: number; f2?: number; type?: OscillatorType },
    ): ThemeGraph => {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master!);
      const graph: ThemeGraph = { gain, filter };
      if (extra) {
        const og = ctx.createGain();
        og.gain.value = 0;
        const o1 = ctx.createOscillator();
        o1.type = extra.type ?? "sine";
        o1.frequency.value = extra.f1;
        o1.start();
        o1.connect(og);
        graph.extra = o1;
        if (extra.f2) {
          const o2 = ctx.createOscillator();
          o2.type = extra.type ?? "sine";
          o2.frequency.value = extra.f2;
          o2.start();
          o2.connect(og);
          graph.extra2 = o2;
        }
        og.connect(this.master!);
        graph.extraGain = og;
      }
      return graph;
    };

    this.themes.set("ocean", mk("lowpass", 420, 0.7));
    this.themes.set("wind", mk("bandpass", 900, 0.6));
    this.themes.set("rain", mk("bandpass", 1800, 0.8));
    this.themes.set("aurora", mk("lowpass", 500, 0.4, { f1: 110, f2: 165.5 }));
    this.themes.set("fire", mk("highpass", 900, 0.5));
    this.themes.set("drone", mk("lowpass", 220, 0.5, { f1: 55, f2: 82.5 }));
    this.themes.set("water", mk("bandpass", 700, 0.55));
    this.themes.set("forest", mk("bandpass", 640, 0.5));
    this.themes.set("snow", mk("highpass", 1400, 0.4, { f1: 196, type: "triangle" }));
  }

  fadeMaster(to: number, t = 1.6) {
    if (!this.master || !this.ctx) return;
    const g = this.master.gain;
    g.cancelScheduledValues(this.ctx.currentTime);
    g.linearRampToValueAtTime(to, this.ctx.currentTime + t);
  }

  setHall(v: number) {
    if (!this.hall || !this.ctx) return;
    this.hall.gain.setTargetAtTime(v * this.hallLevel, this.ctx.currentTime, 0.4);
  }

  setTheme(id: AudioTheme | null, intensity: number) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.themes.forEach((g, key) => {
      const on = key === id ? Math.max(0, Math.min(1, intensity)) : 0;
      g.gain.gain.setTargetAtTime(on * 0.18, now, 0.35);
      if (g.extraGain) {
        const oscLevel = key === "aurora" || key === "drone" ? 0.035 : 0.012;
        g.extraGain.gain.setTargetAtTime(on * oscLevel, now, 0.4);
      }
    });
    this.current = id;
  }

  dispose() {
    try {
      this.noise?.stop();
      this.themes.forEach((g) => {
        g.extra?.stop();
        g.extra2?.stop();
      });
      void this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.ctx = null;
  }
}
