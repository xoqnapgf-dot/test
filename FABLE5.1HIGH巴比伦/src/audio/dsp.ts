// Minimal offline DSP toolkit — everything renders into Float32Array stereo buffers.
export const SR = 44100;

export class Mix {
  L: Float32Array;
  R: Float32Array;
  n: number;
  constructor(seconds: number) {
    this.n = Math.ceil(seconds * SR);
    this.L = new Float32Array(this.n);
    this.R = new Float32Array(this.n);
  }
  /** add mono signal at time t0 with constant-power pan (-1..1) */
  add(sig: Float32Array, t0: number, gain: number, pan: number) {
    const start = Math.round(t0 * SR);
    const a = ((pan + 1) / 2) * Math.PI * 0.5;
    const gl = Math.cos(a) * gain,
      gr = Math.sin(a) * gain;
    const end = Math.min(this.n, start + sig.length);
    for (let i = Math.max(0, start), j = i - start; i < end; i++, j++) {
      this.L[i] += sig[j] * gl;
      this.R[i] += sig[j] * gr;
    }
  }
}

// ---------- tiny RNG for DSP ----------
let seed = 12345;
export function rnd(): number {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
export function setSeed(s: number) {
  seed = s >>> 0;
}

// ---------- biquad (RBJ) ----------
export class Biquad {
  b0 = 1;
  b1 = 0;
  b2 = 0;
  a1 = 0;
  a2 = 0;
  z1 = 0;
  z2 = 0;
  lowpass(f: number, q = 0.707, sr = SR) {
    const w = (2 * Math.PI * f) / sr,
      c = Math.cos(w),
      s = Math.sin(w),
      al = s / (2 * q);
    const a0 = 1 + al;
    this.b0 = (1 - c) / 2 / a0;
    this.b1 = (1 - c) / a0;
    this.b2 = this.b0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - al) / a0;
    return this;
  }
  highpass(f: number, q = 0.707) {
    const w = (2 * Math.PI * f) / SR,
      c = Math.cos(w),
      s = Math.sin(w),
      al = s / (2 * q);
    const a0 = 1 + al;
    this.b0 = (1 + c) / 2 / a0;
    this.b1 = -(1 + c) / a0;
    this.b2 = this.b0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - al) / a0;
    return this;
  }
  bandpass(f: number, q = 1) {
    const w = (2 * Math.PI * f) / SR,
      c = Math.cos(w),
      s = Math.sin(w),
      al = s / (2 * q);
    const a0 = 1 + al;
    this.b0 = al / a0;
    this.b1 = 0;
    this.b2 = -al / a0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - al) / a0;
    return this;
  }
  run(x: number): number {
    const y = this.b0 * x + this.z1;
    this.z1 = this.b1 * x - this.a1 * y + this.z2;
    this.z2 = this.b2 * x - this.a2 * y;
    return y;
  }
  process(buf: Float32Array) {
    for (let i = 0; i < buf.length; i++) buf[i] = this.run(buf[i]);
    return buf;
  }
}

// ---------- instruments ----------

/** Lyre / harp pluck: extended Karplus-Strong with pick-position comb and body lowpass. */
export function pluck(freq: number, dur: number, bright = 0.5, pickPos = 0.18): Float32Array {
  const n = Math.ceil(dur * SR);
  const out = new Float32Array(n);
  const N = Math.max(2, Math.round(SR / freq));
  const buf = new Float32Array(N);
  // excitation: noise, lowpassed depending on brightness, with pick-position comb
  const lp = new Biquad().lowpass(1200 + bright * 5000, 0.6);
  for (let i = 0; i < N; i++) buf[i] = lp.run(rnd() * 2 - 1);
  const pp = Math.max(1, Math.round(N * pickPos));
  for (let i = N - 1; i >= pp; i--) buf[i] -= buf[i - pp] * 0.9;
  // DC removal of the excitation
  let mean = 0;
  for (let i = 0; i < N; i++) mean += buf[i];
  mean /= N;
  for (let i = 0; i < N; i++) buf[i] -= mean;
  // loop: averaging lowpass + stretch factor for decay time depending on frequency
  const t60 = Math.min(dur * 1.6, 3.5 + 200 / freq);
  const rho = Math.pow(0.001, 1 / (t60 * freq)); // per-period decay
  const S = 0.5; // stretch
  let idx = 0;
  let prev = buf[N - 1];
  const body = new Biquad().lowpass(3800, 0.7);
  for (let i = 0; i < n; i++) {
    const cur = buf[idx];
    const y = rho * ((1 - S) * cur + S * prev);
    prev = cur;
    buf[idx] = y;
    idx = (idx + 1) % N;
    // release envelope so notes can end before the natural decay
    const rel = i > n - 2000 ? (n - i) / 2000 : 1;
    out[i] = body.run(y) * rel;
  }
  return out;
}

/** Breathy end-blown flute (ney-like). */
export function flute(freq: number, dur: number, vel = 0.7, breath = 0.35): Float32Array {
  const n = Math.ceil((dur + 0.25) * SR);
  const out = new Float32Array(n);
  const bp = new Biquad().bandpass(freq, 6);
  const bp2 = new Biquad().bandpass(freq * 2.01, 8);
  const att = 0.07 + (1 - vel) * 0.06;
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    // envelope
    let env = Math.min(1, t / att);
    if (t > dur) env *= Math.max(0, 1 - (t - dur) / 0.22);
    env *= 1 - 0.08 * Math.sin(t * 2.3); // slow breath undulation
    // vibrato grows after the onset; pitch slides in from slightly flat
    const vib = Math.sin(2 * Math.PI * 5.2 * t) * 0.006 * Math.min(1, Math.max(0, (t - 0.25) / 0.6));
    const slide = -0.012 * Math.exp(-t / 0.06);
    const f = freq * (1 + vib + slide);
    ph += (2 * Math.PI * f) / SR;
    if (ph > 6.283185307179586) ph -= 6.283185307179586;
    const s1 = Math.sin(ph),
      c1 = Math.cos(ph);
    const s2 = 2 * s1 * c1,
      c2 = 1 - 2 * s1 * s1;
    const s3 = s1 * (3 - 4 * s1 * s1),
      s4 = 2 * s2 * c2;
    const s = s1 + 0.33 * (s2 * 0.955 + c2 * 0.296) + 0.12 * s3 + 0.05 * s4;
    const noise = rnd() * 2 - 1;
    const br = (bp.run(noise) * 3.5 + bp2.run(noise) * 1.5) * breath * (0.5 + 0.5 * Math.exp(-t / 0.3));
    out[i] = (s * 0.5 + br + noise * 0.015 * breath) * env * vel;
  }
  return out;
}

/** Frame drum: 'dum' (low, open) or 'tek' (rim). */
const drumCache = new Map<string, Float32Array[]>();
/** cached variants (3 per kind) scaled by velocity */
export function drum(kind: "dum" | "tek" | "slap", vel = 0.8): Float32Array {
  let arr = drumCache.get(kind);
  if (!arr) {
    arr = [drumRaw(kind), drumRaw(kind), drumRaw(kind)];
    drumCache.set(kind, arr);
  }
  const src = arr[Math.floor(rnd() * arr.length)];
  const out = new Float32Array(src.length);
  for (let i = 0; i < src.length; i++) out[i] = src[i] * vel;
  return out;
}
function drumRaw(kind: "dum" | "tek" | "slap"): Float32Array {
  const vel = 1;
  const dur = kind === "dum" ? 0.55 : 0.22;
  const n = Math.ceil(dur * SR);
  const out = new Float32Array(n);
  const skin = new Biquad().bandpass(kind === "dum" ? 900 : 2600, 1.2);
  const ring = new Biquad().bandpass(kind === "dum" ? 180 : 420, 9);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let s = 0;
    if (kind === "dum") {
      const f = 62 + 110 * Math.exp(-t / 0.035);
      ph += (2 * Math.PI * f) / SR;
      s += Math.sin(ph) * Math.exp(-t / 0.18) * 0.9;
      s += skin.run(rnd() * 2 - 1) * Math.exp(-t / 0.02) * 0.6;
      s += ring.run(rnd() * 2 - 1) * Math.exp(-t / 0.12) * 0.5;
    } else if (kind === "tek") {
      s += skin.run(rnd() * 2 - 1) * Math.exp(-t / 0.018) * 1.2;
      s += ring.run(rnd() * 2 - 1) * Math.exp(-t / 0.05) * 0.8;
      const f = 300 + 400 * Math.exp(-t / 0.01);
      ph += (2 * Math.PI * f) / SR;
      s += Math.sin(ph) * Math.exp(-t / 0.03) * 0.35;
    } else {
      s += skin.run(rnd() * 2 - 1) * Math.exp(-t / 0.03) * 1.0;
      s += (rnd() * 2 - 1) * Math.exp(-t / 0.006) * 0.5;
    }
    out[i] = s * vel;
  }
  return out;
}

/** Drone: detuned additive partials (rotating phasors, block-rate detune), bowed shimmer, slow filter movement. */
export function drone(freq: number, dur: number, gain = 0.2): Float32Array {
  // the drone has no content above ~1.1 kHz: render at quarter rate and interpolate up
  const DS = 4;
  const low = droneLow(freq, dur, gain, SR / DS);
  const n = Math.ceil(dur * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i / DS;
    const j = Math.floor(x);
    const f = x - j;
    const a = low[Math.min(j, low.length - 1)],
      b = low[Math.min(j + 1, low.length - 1)];
    out[i] = a + (b - a) * f;
  }
  return out;
}

function droneLow(freq: number, dur: number, gain: number, sr: number): Float32Array {
  const n = Math.ceil(dur * sr);
  const out = new Float32Array(n);
  const parts = 7;
  const osc = parts * 2;
  const re = new Float64Array(osc).fill(1),
    im = new Float64Array(osc),
    cr = new Float64Array(osc),
    ci = new Float64Array(osc),
    amp = new Float64Array(osc);
  for (let k = 1; k <= parts; k++) {
    amp[k - 1] = 1 / (k * k * 0.55 + k * 0.45);
    amp[parts + k - 1] = amp[k - 1] * 0.8;
    im[parts + k - 1] = 0.3; // decorrelate start phases a little
    re[parts + k - 1] = Math.sqrt(1 - 0.09);
  }
  const lp = new Biquad().lowpass(700, 0.8, sr);
  const BLOCK = 128;
  for (let b0 = 0; b0 < n; b0 += BLOCK) {
    const tb = b0 / sr;
    for (let k = 1; k <= parts; k++) {
      const det = 1 + 0.0022 * Math.sin(tb * 0.37 + k);
      const w1 = (2 * Math.PI * freq * k * det) / sr;
      const w2 = (2 * Math.PI * freq * k * (2 - det) * 1.0008) / sr;
      cr[k - 1] = Math.cos(w1);
      ci[k - 1] = Math.sin(w1);
      cr[parts + k - 1] = Math.cos(w2);
      ci[parts + k - 1] = Math.sin(w2);
    }
    const e = Math.min(n, b0 + BLOCK);
    for (let i = b0; i < e; i++) {
      let s = 0;
      for (let o = 0; o < osc; o++) {
        const r = re[o] * cr[o] - im[o] * ci[o];
        const m = re[o] * ci[o] + im[o] * cr[o];
        re[o] = r;
        im[o] = m;
        s += m * amp[o];
      }
      const t = i / sr;
      const env = Math.min(1, t / 4) * Math.min(1, (dur - t) / 6);
      const breathe = 0.85 + 0.15 * Math.sin(t * 0.52) * Math.sin(t * 0.17 + 1);
      out[i] = lp.run(s) * env * breathe * gain * 0.25;
    }
    // renormalise phasors (drift control)
    for (let o = 0; o < osc; o++) {
      const l = Math.hypot(re[o], im[o]) || 1;
      re[o] /= l;
      im[o] /= l;
    }
  }
  return out;
}

/** Small bronze chime with inharmonic partials. */
export function chime(freq: number, dur = 4, vel = 0.5): Float32Array {
  const n = Math.ceil(dur * SR);
  const out = new Float32Array(n);
  const ratios = [1, 2.0, 2.76, 4.07, 5.4, 6.8];
  const decays = [2.6, 1.9, 1.4, 1.0, 0.7, 0.5];
  const amps = [1, 0.5, 0.42, 0.25, 0.18, 0.1];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let s = 0;
    for (let k = 0; k < ratios.length; k++) s += Math.sin(2 * Math.PI * freq * ratios[k] * t) * amps[k] * Math.exp(-t / decays[k]);
    out[i] = s * vel * 0.25 * Math.min(1, t / 0.004);
  }
  return out;
}

// ---------- reverb (Schroeder / Moorer) ----------
class Comb {
  buf: Float32Array;
  idx = 0;
  store = 0;
  constructor(public len: number, public fb: number, public damp: number) {
    this.buf = new Float32Array(len);
  }
  run(x: number) {
    const y = this.buf[this.idx];
    this.store = y * (1 - this.damp) + this.store * this.damp;
    this.buf[this.idx] = x + this.store * this.fb;
    this.idx = (this.idx + 1) % this.len;
    return y;
  }
}
class Allpass {
  buf: Float32Array;
  idx = 0;
  constructor(public len: number, public g = 0.5) {
    this.buf = new Float32Array(len);
  }
  run(x: number) {
    const b = this.buf[this.idx];
    const y = -x + b;
    this.buf[this.idx] = x + b * this.g;
    this.idx = (this.idx + 1) % this.len;
    return y;
  }
}

export function makeReverb(spread: number) {
  const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((l) => new Comb(l + spread, 0.86, 0.3));
  const aps = [225, 556, 441].map((l) => new Allpass(l + spread, 0.5));
  const pre = new Float32Array(Math.round(0.022 * SR));
  let pi = 0;
  return (x: number) => {
    const d = pre[pi];
    pre[pi] = x;
    pi = (pi + 1) % pre.length;
    let s = 0;
    for (const c of combs) s += c.run(d);
    s /= combs.length;
    for (const a of aps) s = a.run(s);
    return s;
  };
}
