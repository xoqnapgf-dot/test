import sfxSpec from '../timeline/sfxEvents.json';

export type SfxKind =
  | 'paper_brush'
  | 'settle_tap'
  | 'whoosh_in'
  | 'whoosh_out'
  | 'layer_tick'
  | 'click_ui'
  | 'tree_expand'
  | 'scroll_glide'
  | 'toc_step'
  | 'key_tap'
  | 'search_filter'
  | 'drawer_open'
  | 'drawer_close'
  | 'slider_detent'
  | 'theme_switch'
  | 'hover_micro';

export interface SfxEvent {
  id: string;
  t: number;
  type: SfxKind;
  gain: number;
  pan: number;
  scene: string;
  label: string;
}

export const SFX_DURATION: number = sfxSpec.duration;
export const SFX_EVENTS: SfxEvent[] = sfxSpec.events as SfxEvent[];

// Deterministic Mulberry32 PRNG so synthesized transients stay consistent across runs
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number): number {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function bandpassSweep(
  sr: number,
  n: number,
  fcFn: (i: number, u: number) => number,
  qBw: number,
  rand: () => number
): Float32Array {
  const out = new Float32Array(n);
  let lpHi = 0;
  let lpLo = 0;
  const maxF = sr * 0.44;
  for (let i = 0; i < n; i++) {
    const x = gaussian(rand);
    const fc = fcFn(i, i / Math.max(1, n));
    const fHi = Math.min(maxF, Math.max(30, fc * (1 + qBw)));
    const fLo = Math.min(maxF, Math.max(20, fc * Math.max(0.15, 1 - qBw)));
    const aHi = 1 - Math.exp((-2 * Math.PI * fHi) / sr);
    const aLo = 1 - Math.exp((-2 * Math.PI * fLo) / sr);
    lpHi += aHi * (x - lpHi);
    lpLo += aLo * (x - lpLo);
    out[i] = lpHi - lpLo;
  }
  return out;
}

function synthesizeSamples(kind: SfxKind, sr: number, seedOffset = 0): Float32Array {
  const rand = mulberry32(20261204 + seedOffset * 97 + kind.length * 13);
  let d = 0.1;
  switch (kind) {
    case 'paper_brush': d = 0.34; break;
    case 'settle_tap': d = 0.11; break;
    case 'whoosh_in': d = 0.48; break;
    case 'whoosh_out': d = 0.42; break;
    case 'layer_tick': d = 0.045; break;
    case 'click_ui': d = 0.042; break;
    case 'tree_expand': d = 0.14; break;
    case 'scroll_glide': d = 0.36; break;
    case 'toc_step': d = 0.030; break;
    case 'key_tap': d = 0.036; break;
    case 'search_filter': d = 0.12; break;
    case 'drawer_open': d = 0.25; break;
    case 'drawer_close': d = 0.20; break;
    case 'slider_detent': d = 0.028; break;
    case 'theme_switch': d = 0.72; break;
    case 'hover_micro': d = 0.026; break;
  }

  const n = Math.max(64, Math.floor(d * sr));
  const sig = new Float32Array(n);

  if (kind === 'paper_brush') {
    const bp = bandpassSweep(sr, n, (_i, u) => 920 + 1350 * Math.sin(Math.PI * u), 0.48, rand);
    let warm = 0;
    const aW = 1 - Math.exp((-2 * Math.PI * 380) / sr);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const u = i / n;
      warm += aW * (gaussian(rand) - warm);
      const env = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 1.6) * Math.exp(-t * 3.8);
      sig[i] = (bp[i] * 1.4 + warm * 0.16) * env;
    }
  } else if (kind === 'settle_tap') {
    const bp = bandpassSweep(sr, n, () => 1450, 0.5, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const ph = 2 * Math.PI * (145 * t - (85 * (1 - Math.exp(-t * 48))) / 48);
      sig[i] = Math.sin(ph) * Math.exp(-t * 44) * 0.65 + bp[i] * Math.exp(-t * 140) * 0.55;
    }
  } else if (kind === 'whoosh_in') {
    const bp = bandpassSweep(
      sr,
      n,
      (_i, u) => 240 + 980 * Math.pow(u, 1.1) * Math.exp(-Math.pow(u - 0.52, 2) * 4),
      0.42,
      rand
    );
    let sub = 0;
    const aS = 1 - Math.exp((-2 * Math.PI * 150) / sr);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      sub += aS * (gaussian(rand) - sub);
      const env = Math.pow(u, 1.35) * Math.pow(1 - u, 1.8) * 6.5;
      sig[i] = bp[i] * env * 1.3 + sub * env * 0.3;
    }
  } else if (kind === 'whoosh_out') {
    const bp = bandpassSweep(sr, n, (_i, u) => 940 * Math.exp(-u * 1.65) + 180, 0.45, rand);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const env = Math.pow(u, 0.85) * Math.pow(1 - u, 2.1) * 5.2;
      sig[i] = bp[i] * env * 1.35;
    }
  } else if (kind === 'layer_tick') {
    const bp = bandpassSweep(sr, n, () => 1900 + seedOffset * 140, 0.35, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      sig[i] = bp[i] * Math.exp(-t * 165) * 1.2 + Math.sin(2 * Math.PI * 340 * t * Math.exp(-t * 14)) * Math.exp(-t * 115) * 0.42;
    }
  } else if (kind === 'click_ui') {
    const bp = bandpassSweep(sr, n, () => 2350, 0.38, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      sig[i] = bp[i] * Math.exp(-t * 210) * 1.15 + Math.sin(2 * Math.PI * 410 * t * Math.exp(-t * 20)) * Math.exp(-t * 145) * 0.5;
    }
  } else if (kind === 'tree_expand') {
    const p1 = bandpassSweep(sr, n, () => 1450, 0.45, rand);
    const sl = bandpassSweep(sr, n, (_i, u) => 700 + 1100 * u, 0.4, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const u = i / n;
      sig[i] = p1[i] * Math.exp(-t * 95) * 0.8 + sl[i] * Math.sin(Math.PI * u) * Math.exp(-t * 12) * 0.65;
    }
  } else if (kind === 'scroll_glide') {
    const bp = bandpassSweep(sr, n, (_i, u) => 320 + 260 * Math.sin(Math.PI * u), 0.5, rand);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      sig[i] = bp[i] * Math.pow(Math.sin(Math.PI * u), 1.8) * 0.66;
    }
  } else if (kind === 'toc_step') {
    const bp = bandpassSweep(sr, n, () => 2650, 0.25, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      sig[i] = bp[i] * Math.exp(-t * 230) * 1.1 + Math.sin(2 * Math.PI * 620 * t) * Math.exp(-t * 190) * 0.22;
    }
  } else if (kind === 'key_tap') {
    const jitter = (rand() - 0.5) * 320;
    const bp = bandpassSweep(sr, n, () => 2100 + jitter, 0.45, rand);
    const f0 = 240 + (rand() - 0.5) * 28;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      sig[i] = bp[i] * Math.exp(-t * 195) * 0.95 + Math.sin(2 * Math.PI * f0 * t * Math.exp(-t * 22)) * Math.exp(-t * 130) * 0.58;
    }
  } else if (kind === 'search_filter') {
    const bp = bandpassSweep(sr, n, (_i, u) => 1650 + 1450 * u, 0.36, rand);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      sig[i] = bp[i] * Math.sin(Math.PI * u) * Math.exp(-u * 2.4) * 1.15;
    }
  } else if (kind === 'drawer_open') {
    const bp = bandpassSweep(sr, n, (_i, u) => 360 + 780 * Math.pow(u, 0.85), 0.45, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const u = i / n;
      const env = Math.pow(u, 0.7) * Math.pow(1 - u, 1.4) * 3.8;
      const dock = t >= 0.19 ? Math.sin(2 * Math.PI * 175 * (t - 0.19)) * Math.exp(-(t - 0.19) * 85) * 0.28 : 0;
      sig[i] = bp[i] * env * 0.95 + dock;
    }
  } else if (kind === 'drawer_close') {
    const bp = bandpassSweep(sr, n, (_i, u) => 840 * (1 - 0.65 * u), 0.45, rand);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      sig[i] = bp[i] * Math.pow(u, 0.6) * Math.pow(1 - u, 1.7) * 3.6 * 0.92;
    }
  } else if (kind === 'slider_detent') {
    const bp = bandpassSweep(sr, n, () => 1820, 0.3, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      sig[i] = bp[i] * Math.exp(-t * 240) + Math.sin(2 * Math.PI * 510 * t) * Math.exp(-t * 200) * 0.26;
    }
  } else if (kind === 'theme_switch') {
    const latch = bandpassSweep(sr, n, () => 2800, 0.35, rand);
    const velvet = bandpassSweep(sr, n, (_i, u) => 1480 * Math.exp(-u * 2.15) + 160, 0.46, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const u = i / n;
      const l = latch[i] * Math.exp(-t * 175) * 0.75;
      const thump = Math.sin(2 * Math.PI * (120 * t - (55 * (1 - Math.exp(-t * 26))) / 26)) * Math.exp(-t * 19) * 0.48;
      const env = Math.pow(u, 0.65) * Math.pow(1 - u, 1.65) * 4.6;
      sig[i] = l + thump + velvet[i] * env * 1.15;
    }
  } else if (kind === 'hover_micro') {
    const bp = bandpassSweep(sr, n, () => 2200, 0.42, rand);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const u = i / n;
      sig[i] = bp[i] * Math.sin(Math.PI * u) * Math.exp(-t * 90) * 0.6;
    }
  }

  // Normalize peak to 0.85 and apply 2ms anti-click fades
  let pk = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(sig[i]);
    if (a > pk) pk = a;
  }
  if (pk > 1e-9) {
    const scale = 0.85 / pk;
    for (let i = 0; i < n; i++) sig[i] *= scale;
  }
  const fade = Math.min(Math.floor(0.002 * sr), Math.floor(n / 4));
  for (let i = 0; i < fade; i++) {
    const w = i / fade;
    sig[i] *= w;
    sig[n - 1 - i] *= w;
  }
  return sig;
}

const ALL_KINDS: SfxKind[] = [
  'paper_brush', 'settle_tap', 'whoosh_in', 'whoosh_out',
  'layer_tick', 'click_ui', 'tree_expand', 'scroll_glide',
  'toc_step', 'key_tap', 'search_filter', 'drawer_open',
  'drawer_close', 'slider_detent', 'theme_switch', 'hover_micro',
];

export class SfxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rawCache = new Map<string, Float32Array>();
  private buffers = new Map<string, AudioBuffer>();
  private muted = false;
  private sampleRate = 44100;
  private prepared = false;
  private available = true;

  /** Pre-generate PCM Float32Arrays safely before user gesture (zero AudioContext autoplay warning). */
  prebuildSamples(onStep?: (done: number, total: number) => void): void {
    if (this.prepared) {
      onStep?.(ALL_KINDS.length, ALL_KINDS.length);
      return;
    }
    ALL_KINDS.forEach((k, idx) => {
      this.rawCache.set(k, synthesizeSamples(k, this.sampleRate, 0));
      if (k === 'key_tap' || k === 'layer_tick') {
        this.rawCache.set(`${k}_1`, synthesizeSamples(k, this.sampleRate, 1));
        this.rawCache.set(`${k}_2`, synthesizeSamples(k, this.sampleRate, 2));
      }
      onStep?.(idx + 1, ALL_KINDS.length);
    });
    this.prepared = true;
  }

  /** Must be called inside a user gesture ("开始播放" click / Space key). */
  async unlock(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) {
      this.available = false;
      return false;
    }
    try {
      if (!this.ctx) {
        this.ctx = new AC({ sampleRate: this.sampleRate });
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.78;
        // Soft safety compressor so overlapping SFX never clip
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -6;
        comp.knee.value = 8;
        comp.ratio.value = 6;
        comp.attack.value = 0.002;
        comp.release.value = 0.06;
        this.masterGain.connect(comp);
        comp.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (!this.prepared) this.prebuildSamples();
      if (this.buffers.size === 0) {
        this.rawCache.forEach((samples, key) => {
          if (!this.ctx) return;
          const buf = this.ctx.createBuffer(1, samples.length, this.sampleRate);
          buf.getChannelData(0).set(samples);
          this.buffers.set(key, buf);
        });
      }
      return this.ctx.state === 'running';
    } catch {
      this.available = false;
      return false;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, this.ctx.currentTime, 0.015);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  isAvailable(): boolean {
    return this.available;
  }

  private playEvent(ev: SfxEvent, variantIdx: number): void {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    let key: string = ev.type;
    if ((ev.type === 'key_tap' || ev.type === 'layer_tick') && variantIdx > 0) {
      key = `${ev.type}_${variantIdx % 3 === 0 ? '' : variantIdx % 3}`.replace(/_$/, '');
    }
    const buf = this.buffers.get(key) || this.buffers.get(ev.type);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const gain = this.ctx.createGain();
    gain.gain.value = Math.max(0, Math.min(1, ev.gain));

    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, ev.pan || 0));
      src.connect(gain);
      gain.connect(panner);
      panner.connect(this.masterGain);
    } else {
      src.connect(gain);
      gain.connect(this.masterGain);
    }
    src.start();
  }

  /** Trigger every SFX event inside (prevTime, currTime] when advancing normally. */
  tick(prevTime: number, currTime: number, isPlaying: boolean): void {
    if (!isPlaying || currTime <= prevTime) return;
    // Ignore large jumps from manual scrubbing / skipping
    if (currTime - prevTime > 0.35) return;
    for (let i = 0; i < SFX_EVENTS.length; i++) {
      const ev = SFX_EVENTS[i];
      if (ev.t > prevTime && ev.t <= currTime) {
        this.playEvent(ev, i);
      }
    }
  }

  dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.buffers.clear();
    }
  }
}
