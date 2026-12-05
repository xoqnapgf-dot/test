// 程序合成乐器库（全部实时生成，不用任何外部音频）。
// 两类：① JS 逐样本合成后缓存的 AudioBuffer（拨弦 Karplus-Strong、钟、钢琴）；② Web Audio 节点合成（管乐、弦乐、FM、芯片、鼓）。
export const SR = 44100;
export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export interface S {
  ac: BaseAudioContext;
  out: AudioNode; // 干声总线
  rev: AudioNode; // 混响发送
  pre: number; // 版块起点在本上下文中的时间
  beat: number; // 一拍秒数
}
export const at = (s: S, b: number) => s.pre + b * s.beat;

const bufCache = new Map<string, AudioBuffer>();
function makeBuf(len: number, fill: (d: Float32Array) => void, key?: string) {
  if (key && bufCache.has(key)) return bufCache.get(key)!;
  const b = new AudioBuffer({ length: Math.max(1, Math.floor(len)), sampleRate: SR, numberOfChannels: 1 });
  fill(b.getChannelData(0));
  if (key) bufCache.set(key, b);
  return b;
}

let seedState = 12345;
const rnd = () => {
  seedState = (seedState * 1664525 + 1013904223) >>> 0;
  return seedState / 4294967296;
};

export const noiseBuf = () => makeBuf(SR * 2, (d) => { for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }, 'noise');
// 8-bit LFSR 噪声（短模式更“金属”）
export const lfsrBuf = (short: boolean) =>
  makeBuf(SR, (d) => {
    let r = 1;
    let v = 1;
    const step = Math.floor(SR / 8000);
    for (let i = 0; i < d.length; i++) {
      if (i % step === 0) {
        const bit = (r ^ (r >> (short ? 6 : 1))) & 1;
        r = (r >> 1) | (bit << 14);
        v = r & 1 ? 1 : -1;
      }
      d[i] = v * 0.7;
    }
  }, 'lfsr' + short);

// ---------- 缓冲合成 ----------
export interface KsOpts { decay?: number; bright?: number; buzz?: number; pick?: number; dur?: number; body?: number }
export function ksBuf(freq: number, o: KsOpts = {}) {
  const dur = o.dur ?? 2.5;
  const key = `ks-${freq.toFixed(2)}-${o.decay}-${o.bright}-${o.buzz}-${dur}-${o.body}`;
  return makeBuf(SR * dur, (d) => {
    const N = Math.max(2, Math.round(SR / freq));
    const line = new Float32Array(N);
    const br = o.bright ?? 0.5;
    let lp = 0;
    for (let i = 0; i < N; i++) {
      const n = rnd() * 2 - 1;
      lp = lp + (n - lp) * (0.2 + br * 0.8);
      line[i] = lp;
    }
    // 拨弦位置（梳状）
    const pk = Math.floor(N * (o.pick ?? 0.18));
    for (let i = N - 1; i >= pk; i--) line[i] -= line[i - pk] * 0.6;
    const dec = o.decay ?? 0.996;
    const buzz = o.buzz ?? 0;
    let idx = 0;
    let prev = 0;
    let env = 1;
    for (let i = 0; i < d.length; i++) {
      const a = line[idx];
      const b = line[(idx + 1) % N];
      let y = dec * (0.5 * (a + b) * (1 - br * 0.3) + prev * br * 0.3);
      if (buzz > 0) {
        // 共鸣桥（西塔琴 jawari / 三味线 sawari）
        const th = 0.18 * env;
        if (y > th) y = th + (y - th) * (1 - buzz);
        else if (y < -th) y = -th + (y + th) * (1 - buzz);
        env *= 0.99997;
      }
      prev = y;
      line[idx] = y;
      d[i] = a;
      idx = (idx + 1) % N;
    }
    if (o.body) {
      // 简单箱体共鸣：一阶低通混合
      let z = 0;
      for (let i = 0; i < d.length; i++) {
        z += (d[i] - z) * o.body;
        d[i] = d[i] * 0.6 + z * 0.8;
      }
    }
    const fo = Math.floor(SR * 0.05);
    for (let i = 0; i < fo; i++) d[d.length - 1 - i] *= i / fo;
  }, key);
}

export function additiveBuf(key: string, freq: number, dur: number, partials: [number, number, number][], strikeNoise = 0, attack = 0.002) {
  return makeBuf(SR * dur, (d) => {
    for (const [ratio, amp, decay] of partials) {
      const f = freq * ratio;
      if (f > SR / 2.2) continue;
      const w = (2 * Math.PI * f) / SR;
      const k = Math.exp(-1 / (decay * SR));
      let e = amp;
      let ph = rnd() * 6.28;
      for (let i = 0; i < d.length; i++) {
        d[i] += Math.sin(ph) * e;
        ph += w;
        e *= k;
      }
    }
    const at = Math.floor(attack * SR);
    for (let i = 0; i < at; i++) d[i] *= i / at;
    if (strikeNoise > 0) {
      let lp = 0;
      for (let i = 0; i < SR * 0.03; i++) {
        lp += (rnd() * 2 - 1 - lp) * 0.5;
        d[i] += lp * strikeNoise * (1 - i / (SR * 0.03));
      }
    }
    const fo = Math.floor(SR * 0.03);
    for (let i = 0; i < fo; i++) d[d.length - 1 - i] *= i / fo;
  }, key);
}

export function pianoBuf(m: number, dur = 3) {
  const f = mtof(m);
  const B = 0.0004;
  const parts: [number, number, number][] = [];
  for (let n = 1; n <= 12; n++) parts.push([n * Math.sqrt(1 + B * n * n), (1 / n) * (n === 1 ? 1 : 0.8), Math.max(0.15, (2.2 - m * 0.012) / (1 + n * 0.35))]);
  parts.push([1.0015, 0.5, 1.8]);
  return additiveBuf(`piano-${m}-${dur}`, f, dur, parts, 0.15);
}

export function playBuf(s: S, buf: AudioBuffer, t: number, gain: number, o: { pan?: number; rate?: number; rev?: number; glideFrom?: number; glideT?: number; dur?: number; lp?: number } = {}) {
  const ac = s.ac;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const r = o.rate ?? 1;
  if (o.glideFrom) {
    src.playbackRate.setValueAtTime(r * o.glideFrom, t);
    src.playbackRate.exponentialRampToValueAtTime(r, t + (o.glideT ?? 0.08));
  } else src.playbackRate.value = r;
  const g = ac.createGain();
  g.gain.value = gain;
  let node: AudioNode = src;
  if (o.lp) {
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = o.lp;
    node.connect(f);
    node = f;
  }
  node.connect(g);
  const p = ac.createStereoPanner();
  p.pan.value = o.pan ?? 0;
  g.connect(p);
  p.connect(s.out);
  if (o.rev) {
    const rg = ac.createGain();
    rg.gain.value = o.rev;
    p.connect(rg);
    rg.connect(s.rev);
  }
  src.start(t);
  if (o.dur) {
    g.gain.setValueAtTime(gain, t + o.dur);
    g.gain.linearRampToValueAtTime(0, t + o.dur + 0.08);
    src.stop(t + o.dur + 0.1);
  }
  return src;
}

// ---------- 节点合成 ----------
function envGain(s: S, t: number, a: number, d: number, sus: number, rel: number, peak: number, dur: number) {
  const g = s.ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setTargetAtTime(peak * sus, t + a, d / 3);
  g.gain.setValueAtTime(peak * sus, t + Math.max(a, dur));
  g.gain.setTargetAtTime(0, t + Math.max(a, dur), rel / 4);
  return g;
}
function route(s: S, n: AudioNode, pan = 0, rev = 0.2) {
  const p = s.ac.createStereoPanner();
  p.pan.value = pan;
  n.connect(p);
  p.connect(s.out);
  if (rev > 0) {
    const r = s.ac.createGain();
    r.gain.value = rev;
    p.connect(r);
    r.connect(s.rev);
  }
}

export type WindKind = 'dizi' | 'xiao' | 'ocarina' | 'flute' | 'sax' | 'shaku';
export function wind(s: S, t: number, m: number, dur: number, v: number, kind: WindKind, pan = 0) {
  const ac = s.ac;
  const f = mtof(m);
  const o = ac.createOscillator();
  o.type = kind === 'sax' ? 'sawtooth' : kind === 'dizi' ? 'triangle' : 'sine';
  o.frequency.setValueAtTime(f * (kind === 'xiao' || kind === 'shaku' ? 0.97 : 0.99), t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
  const lfo = ac.createOscillator();
  lfo.frequency.value = kind === 'sax' ? 5.2 : 5.6;
  const lg = ac.createGain();
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(f * (kind === 'ocarina' ? 0.004 : 0.008), t + Math.min(0.4, dur));
  lfo.connect(lg);
  lg.connect(o.frequency);
  const flt = ac.createBiquadFilter();
  flt.type = 'lowpass';
  flt.frequency.value = kind === 'sax' ? 2400 : kind === 'dizi' ? 5000 : 3000;
  flt.Q.value = kind === 'sax' ? 3 : 0.7;
  const e = envGain(s, t, kind === 'xiao' || kind === 'shaku' ? 0.09 : 0.04, 0.2, 0.8, 0.12, v, dur);
  o.connect(flt);
  flt.connect(e);
  // 气声
  const nb = ac.createBufferSource();
  nb.buffer = noiseBuf();
  nb.loop = true;
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = f * (kind === 'dizi' ? 3 : 2);
  bp.Q.value = kind === 'dizi' ? 6 : 2;
  const ng = envGain(s, t, 0.02, 0.1, kind === 'xiao' || kind === 'shaku' ? 0.5 : 0.25, 0.1, v * (kind === 'xiao' || kind === 'shaku' ? 0.5 : 0.25), dur);
  nb.connect(bp);
  bp.connect(ng);
  // 笛膜（dizi 的嗡鸣）
  if (kind === 'dizi') {
    const o2 = ac.createOscillator();
    o2.type = 'square';
    o2.frequency.value = f * 2;
    const g2 = envGain(s, t, 0.04, 0.2, 0.6, 0.1, v * 0.05, dur);
    o2.connect(g2);
    route(s, g2, pan, 0.25);
    o2.start(t);
    o2.stop(t + dur + 0.6);
  }
  route(s, e, pan, 0.3);
  route(s, ng, pan, 0.3);
  o.start(t);
  lfo.start(t);
  nb.start(t, rnd());
  const end = t + dur + 0.6;
  o.stop(end);
  lfo.stop(end);
  nb.stop(end);
}

// 人声吟唱（共振峰）
const VOW: Record<string, [number, number, number]> = { a: [800, 1150, 2900], o: [450, 800, 2830], u: [325, 700, 2530], e: [400, 1600, 2700], i: [300, 2200, 3000] };
export function voice(s: S, t: number, m: number, dur: number, v: number, vow: string, pan = 0, slideTo?: number) {
  const ac = s.ac;
  const f = mtof(m);
  const o = ac.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f, t);
  if (slideTo !== undefined) o.frequency.exponentialRampToValueAtTime(mtof(slideTo), t + dur);
  const lfo = ac.createOscillator();
  lfo.frequency.value = 5 + rnd();
  const lg = ac.createGain();
  lg.gain.value = f * 0.012;
  lfo.connect(lg);
  lg.connect(o.frequency);
  const e = envGain(s, t, 0.08, 0.2, 0.85, 0.2, v, dur);
  const fm = VOW[vow] ?? VOW.a;
  fm.forEach((ff, i) => {
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = ff;
    bp.Q.value = 8 + i * 4;
    const g = ac.createGain();
    g.gain.value = [1, 0.5, 0.25][i] * 3;
    o.connect(bp);
    bp.connect(g);
    g.connect(e);
  });
  route(s, e, pan, 0.35);
  o.start(t);
  lfo.start(t);
  o.stop(t + dur + 0.6);
  lfo.stop(t + dur + 0.6);
}

export function strings(s: S, t: number, m: number, dur: number, v: number, o: { pan?: number; bend?: number; bendAt?: number; trem?: number; bright?: number } = {}) {
  const ac = s.ac;
  const f = mtof(m);
  const e = envGain(s, t, 0.12, 0.3, 0.85, 0.35, v, dur);
  const flt = ac.createBiquadFilter();
  flt.type = 'lowpass';
  flt.frequency.value = o.bright ?? 2600;
  flt.connect(e);
  for (const dt of [-7, 0, 6]) {
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    osc.detune.value = dt;
    if (o.bend) {
      osc.detune.setValueAtTime(dt, t + (o.bendAt ?? 0));
      osc.detune.linearRampToValueAtTime(dt + o.bend + dt * 6, t + dur);
    }
    const lfo = ac.createOscillator();
    lfo.frequency.value = 5.5 + dt * 0.03;
    const lg = ac.createGain();
    lg.gain.value = 9;
    lfo.connect(lg);
    lg.connect(osc.detune);
    osc.connect(flt);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur + 1);
    lfo.stop(t + dur + 1);
  }
  if (o.trem) {
    const tl = ac.createOscillator();
    tl.frequency.value = o.trem;
    const tg = ac.createGain();
    tg.gain.value = v * 0.6;
    tl.connect(tg);
    tg.connect(e.gain);
    tl.start(t);
    tl.stop(t + dur + 1);
  }
  route(s, e, o.pan ?? 0, 0.35);
}

export function organ(s: S, t: number, m: number, dur: number, v: number, pan = 0) {
  const ac = s.ac;
  const e = envGain(s, t, 0.05, 0.1, 1, 0.3, v, dur);
  [[1, 1], [2, 0.6], [3, 0.3], [4, 0.35], [8, 0.15], [0.5, 0.5]].forEach(([r, a]) => {
    const o = ac.createOscillator();
    o.frequency.value = mtof(m) * r;
    const g = ac.createGain();
    g.gain.value = a * 0.25;
    o.connect(g);
    g.connect(e);
    o.start(t);
    o.stop(t + dur + 0.6);
  });
  route(s, e, pan, 0.5);
}

export function fmEP(s: S, t: number, m: number, dur: number, v: number, pan = 0) {
  const ac = s.ac;
  const f = mtof(m);
  const car = ac.createOscillator();
  car.frequency.value = f;
  const mod = ac.createOscillator();
  mod.frequency.value = f;
  const mg = ac.createGain();
  mg.gain.setValueAtTime(f * 2.2, t);
  mg.gain.exponentialRampToValueAtTime(f * 0.25, t + 0.8);
  mod.connect(mg);
  mg.connect(car.frequency);
  const tine = ac.createOscillator();
  tine.frequency.value = f * 14;
  const tg = ac.createGain();
  tg.gain.setValueAtTime(v * 0.12, t);
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  tine.connect(tg);
  const e = envGain(s, t, 0.005, 1.2, 0.35, 0.4, v, dur);
  car.connect(e);
  route(s, e, pan, 0.3);
  route(s, tg, pan, 0.2);
  for (const n of [car, mod, tine]) {
    n.start(t);
    n.stop(t + dur + 0.8);
  }
}

export function fmSax(s: S, t: number, m: number, dur: number, v: number, pan = 0) {
  const ac = s.ac;
  const f = mtof(m);
  const car = ac.createOscillator();
  car.frequency.setValueAtTime(f * 0.97, t);
  car.frequency.exponentialRampToValueAtTime(f, t + 0.07);
  const mod = ac.createOscillator();
  mod.frequency.value = f;
  const mg = ac.createGain();
  mg.gain.setValueAtTime(f * 0.6, t);
  mg.gain.linearRampToValueAtTime(f * 1.6, t + 0.15);
  mg.gain.linearRampToValueAtTime(f * 1.1, t + dur);
  mod.connect(mg);
  mg.connect(car.frequency);
  const lfo = ac.createOscillator();
  lfo.frequency.value = 5;
  const lg = ac.createGain();
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(f * 0.012, t + dur);
  lfo.connect(lg);
  lg.connect(car.frequency);
  const bp = ac.createBiquadFilter();
  bp.type = 'lowpass';
  bp.frequency.value = 2800;
  const e = envGain(s, t, 0.05, 0.2, 0.8, 0.15, v, dur);
  car.connect(bp);
  bp.connect(e);
  route(s, e, pan, 0.4);
  for (const n of [car, mod, lfo]) {
    n.start(t);
    n.stop(t + dur + 0.5);
  }
}

const waves = new WeakMap<BaseAudioContext, Record<string, PeriodicWave>>();
function pulseWave(ac: BaseAudioContext, duty: number) {
  let m = waves.get(ac);
  if (!m) {
    m = {};
    waves.set(ac, m);
  }
  const k = String(duty);
  if (!m[k]) {
    const n = 64;
    const re = new Float32Array(n);
    const im = new Float32Array(n);
    for (let i = 1; i < n; i++) im[i] = ((2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty));
    m[k] = ac.createPeriodicWave(re, im);
  }
  return m[k];
}
export function chip(s: S, t: number, m: number, dur: number, v: number, kind: 'sq50' | 'sq25' | 'sq12' | 'tri', pan = 0, slide = 0) {
  const ac = s.ac;
  const o = ac.createOscillator();
  if (kind === 'tri') o.type = 'triangle';
  else o.setPeriodicWave(pulseWave(ac, kind === 'sq50' ? 0.5 : kind === 'sq25' ? 0.25 : 0.125));
  o.frequency.setValueAtTime(mtof(m), t);
  if (slide) o.frequency.exponentialRampToValueAtTime(mtof(m + slide), t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.setValueAtTime(v * 0.7, t + 0.05);
  g.gain.setValueAtTime(v * 0.7, t + dur * 0.9);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g);
  route(s, g, pan, 0.05);
  o.start(t);
  o.stop(t + dur + 0.05);
}
export function chipNoise(s: S, t: number, dur: number, v: number, short = false, hp = 0) {
  const ac = s.ac;
  const src = ac.createBufferSource();
  src.buffer = lfsrBuf(short);
  src.loop = true;
  const g = ac.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  let n: AudioNode = src;
  if (hp) {
    const f = ac.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp;
    src.connect(f);
    n = f;
  }
  n.connect(g);
  route(s, g, 0, 0.02);
  src.start(t, rnd() * 0.5);
  src.stop(t + dur + 0.02);
}

// ---------- 打击 ----------
export function drum(s: S, t: number, v: number, o: { f0: number; f1: number; decay: number; noise?: number; nf?: number; nq?: number; pan?: number; rev?: number; type?: OscillatorType }) {
  const ac = s.ac;
  const osc = ac.createOscillator();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(o.f0, t);
  osc.frequency.exponentialRampToValueAtTime(o.f1, t + o.decay * 0.6);
  const g = ac.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + o.decay);
  osc.connect(g);
  route(s, g, o.pan ?? 0, o.rev ?? 0.15);
  osc.start(t);
  osc.stop(t + o.decay + 0.05);
  if (o.noise) {
    const nb = ac.createBufferSource();
    nb.buffer = noiseBuf();
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = o.nf ?? 2000;
    f.Q.value = o.nq ?? 1;
    const ng = ac.createGain();
    ng.gain.setValueAtTime(v * o.noise, t);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + o.decay * 0.7);
    nb.connect(f);
    f.connect(ng);
    route(s, ng, o.pan ?? 0, o.rev ?? 0.15);
    nb.start(t, rnd());
    nb.stop(t + o.decay + 0.05);
  }
}
export function noiseHit(s: S, t: number, v: number, dur: number, type: BiquadFilterType, f: number, q = 1, pan = 0, rev = 0.15, sweepTo?: number) {
  const ac = s.ac;
  const nb = ac.createBufferSource();
  nb.buffer = noiseBuf();
  nb.loop = true;
  const fl = ac.createBiquadFilter();
  fl.type = type;
  fl.frequency.setValueAtTime(f, t);
  if (sweepTo) fl.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  fl.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.01, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  nb.connect(fl);
  fl.connect(g);
  route(s, g, pan, rev);
  nb.start(t, rnd());
  nb.stop(t + dur + 0.05);
}
export function swell(s: S, t: number, dur: number, v: number, f0 = 300, f1 = 6000) {
  const ac = s.ac;
  const nb = ac.createBufferSource();
  nb.buffer = noiseBuf();
  nb.loop = true;
  const fl = ac.createBiquadFilter();
  fl.type = 'bandpass';
  fl.Q.value = 1.4;
  fl.frequency.setValueAtTime(f0, t);
  fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + dur * 0.92);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12);
  nb.connect(fl);
  fl.connect(g);
  route(s, g, 0, 0.2);
  nb.start(t, rnd());
  nb.stop(t + dur + 0.2);
}

export const P = {
  frameLow: (s: S, t: number, v = 0.7) => drum(s, t, v, { f0: 120, f1: 70, decay: 0.35, noise: 0.25, nf: 400 }),
  frameHigh: (s: S, t: number, v = 0.5) => drum(s, t, v, { f0: 300, f1: 220, decay: 0.12, noise: 0.6, nf: 2500, nq: 0.8 }),
  clap: (s: S, t: number, v = 0.5) => { for (let k = 0; k < 3; k++) noiseHit(s, t + k * 0.011, v, 0.06 + k * 0.03, 'bandpass', 1400, 1.2, 0.1, 0.25); },
  shaker: (s: S, t: number, v = 0.25, pan = 0.3) => noiseHit(s, t, v, 0.07, 'highpass', 6000, 0.7, pan, 0.1),
  kick: (s: S, t: number, v = 0.9) => drum(s, t, v, { f0: 150, f1: 45, decay: 0.32, noise: 0.08, nf: 3000 }),
  kick808: (s: S, t: number, v = 0.95) => drum(s, t, v, { f0: 120, f1: 42, decay: 0.7 }),
  snare: (s: S, t: number, v = 0.6) => drum(s, t, v * 0.6, { f0: 220, f1: 160, decay: 0.16, noise: 1.4, nf: 2600, nq: 0.6, rev: 0.25 }),
  hat: (s: S, t: number, v = 0.2, open = false) => noiseHit(s, t, v, open ? 0.25 : 0.04, 'highpass', 8000, 0.8, 0.25, 0.08),
  wood: (s: S, t: number, v = 0.5, f = 900, pan = 0) => drum(s, t, v, { f0: f, f1: f * 0.95, decay: 0.08, pan, type: 'triangle' }),
  slit: (s: S, t: number, v = 0.6, f = 260) => drum(s, t, v, { f0: f, f1: f * 0.92, decay: 0.3, noise: 0.15, nf: f * 3, type: 'triangle' }),
  taiko: (s: S, t: number, v = 0.9) => drum(s, t, v, { f0: 110, f1: 60, decay: 0.7, noise: 0.3, nf: 300, rev: 0.4 }),
  tablaNa: (s: S, t: number, v = 0.5) => { drum(s, t, v, { f0: 640, f1: 620, decay: 0.35, type: 'sine', noise: 0.2, nf: 3000 }); },
  tablaGe: (s: S, t: number, v = 0.6) => drum(s, t, v, { f0: 90, f1: 140, decay: 0.45, type: 'sine' }),
  tick: (s: S, t: number, v = 0.08) => noiseHit(s, t, v, 0.015, 'bandpass', 4200, 4, 0.2, 0),
  // 原创“叮铃”车铃
  bell: (s: S, t: number, v = 0.5, pan = 0.2) => {
    const b = additiveBuf('bikebell', 2350, 1.6, [[1, 1, 0.9], [1.52, 0.6, 0.6], [2.31, 0.5, 0.4], [3.06, 0.3, 0.25], [4.7, 0.2, 0.15]], 0.3);
    playBuf(s, b, t, v, { pan, rev: 0.25 });
    playBuf(s, b, t + 0.12, v * 0.7, { pan, rev: 0.25, rate: 1.003 });
  },
  gong: (s: S, t: number, v = 0.6, f = 110, dur = 3) => {
    const b = additiveBuf(`gong-${f}-${dur}`, f, dur, [[1, 1, dur * 0.5], [1.01, 0.8, dur * 0.45], [2.03, 0.4, dur * 0.3], [2.71, 0.35, dur * 0.25], [3.9, 0.2, dur * 0.15], [5.3, 0.1, 0.4]], 0.2, 0.01);
    playBuf(s, b, t, v, { rev: 0.4 });
  },
  cymbal: (s: S, t: number, v = 0.25, dur = 1.2) => noiseHit(s, t, v, dur, 'highpass', 5000, 0.5, -0.2, 0.3),
  shutter: (s: S, t: number, v = 0.5) => {
    noiseHit(s, t, v, 0.03, 'bandpass', 3000, 2, 0, 0.05);
    noiseHit(s, t + 0.05, v * 0.8, 0.04, 'bandpass', 2200, 2, 0, 0.05);
    drum(s, t, v * 0.4, { f0: 2400, f1: 1800, decay: 0.05 });
  },
};

export function bellNote(s: S, t: number, m: number, v: number, kind: 'bianzhong' | 'saron' | 'bonang' | 'glock' | 'chime' | 'temple' | 'harmonic', pan = 0) {
  const f = mtof(m);
  const table: Record<string, [number, [number, number, number][], number]> = {
    bianzhong: [3.2, [[1, 1, 1.4], [1.19, 0.7, 1.1], [2.0, 0.3, 0.6], [2.76, 0.35, 0.5], [4.07, 0.15, 0.3], [5.4, 0.1, 0.2]], 0.3],
    saron: [1.6, [[1, 1, 0.7], [2.76, 0.3, 0.3], [5.4, 0.12, 0.15]], 0.25],
    bonang: [1.4, [[1, 1, 0.5], [1.5, 0.3, 0.3], [2.8, 0.2, 0.2]], 0.2],
    glock: [1.4, [[1, 1, 0.8], [2.76, 0.2, 0.3], [5.4, 0.1, 0.1]], 0.1],
    chime: [2.5, [[1, 1, 1.2], [2.4, 0.4, 0.8], [3.9, 0.25, 0.5]], 0.15],
    temple: [5, [[1, 1, 3], [2.08, 0.5, 2], [2.97, 0.3, 1.5], [4.2, 0.2, 1]], 0.2],
    harmonic: [2.2, [[1, 1, 1.2], [2, 0.15, 0.6]], 0],
  };
  const [dur, parts, sn] = table[kind];
  const buf = additiveBuf(`${kind}-${m}`, f, dur, parts, sn);
  playBuf(s, buf, t, v, { pan, rev: 0.35 });
  if (kind === 'saron') playBuf(s, additiveBuf(`${kind}-${m}-o`, f * 1.006, dur, parts, sn), t, v * 0.7, { pan: -pan, rev: 0.35 });
}

export type PluckKind = 'harp' | 'pipa' | 'qin' | 'sitar' | 'shamisen' | 'kalimba';
export function pluck(s: S, t: number, m: number, v: number, kind: PluckKind, o: { pan?: number; glide?: number; dur?: number } = {}) {
  const f = mtof(m);
  const opt: Record<PluckKind, KsOpts> = {
    harp: { decay: 0.997, bright: 0.45, pick: 0.3, dur: 2.5, body: 0.15 },
    pipa: { decay: 0.994, bright: 0.75, pick: 0.12, dur: 1.4 },
    qin: { decay: 0.9985, bright: 0.25, pick: 0.15, dur: 3.5, body: 0.08 },
    sitar: { decay: 0.998, bright: 0.7, pick: 0.1, dur: 3, buzz: 0.5 },
    shamisen: { decay: 0.993, bright: 0.85, pick: 0.08, dur: 1.4, buzz: 0.35 },
    kalimba: { decay: 0.995, bright: 0.2, pick: 0.5, dur: 1.5 },
  };
  const buf = ksBuf(f, opt[kind]);
  playBuf(s, buf, t, v, { pan: o.pan, rev: kind === 'qin' ? 0.4 : 0.25, glideFrom: o.glide, glideT: 0.12, dur: o.dur });
  if (kind === 'shamisen') noiseHit(s, t, v * 0.5, 0.02, 'bandpass', 3500, 2, o.pan ?? 0, 0.05); // 拨子击皮
}

export function piano(s: S, t: number, m: number, v: number, pan = 0, dur?: number) {
  playBuf(s, pianoBuf(m), t, v, { pan, rev: 0.25, dur });
}

export function bass(s: S, t: number, m: number, dur: number, v: number, kind: 'sub' | 'fretless' | 'pluck' = 'sub', glideFrom?: number) {
  const ac = s.ac;
  const o = ac.createOscillator();
  o.type = kind === 'pluck' ? 'sawtooth' : 'triangle';
  const f = mtof(m);
  if (glideFrom !== undefined) {
    o.frequency.setValueAtTime(mtof(glideFrom), t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
  } else o.frequency.value = f;
  const o2 = ac.createOscillator();
  o2.type = 'sine';
  o2.frequency.value = f;
  const fl = ac.createBiquadFilter();
  fl.type = 'lowpass';
  fl.frequency.setValueAtTime(kind === 'pluck' ? 1800 : 900, t);
  fl.frequency.exponentialRampToValueAtTime(kind === 'fretless' ? 500 : 300, t + 0.3);
  const e = envGain(s, t, 0.01, 0.4, kind === 'pluck' ? 0.3 : 0.7, 0.1, v, dur);
  o.connect(fl);
  o2.connect(fl);
  fl.connect(e);
  route(s, e, 0, 0.05);
  for (const n of [o, o2]) {
    n.start(t);
    n.stop(t + dur + 0.4);
  }
}

export function hum(s: S, t: number, dur: number, v: number) {
  // 电子管 60Hz 嗡声 + 嘶声
  const ac = s.ac;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.3);
  g.gain.setValueAtTime(v, t + dur - 0.3);
  g.gain.linearRampToValueAtTime(0, t + dur);
  [[60, 1], [120, 0.6], [180, 0.35], [240, 0.2]].forEach(([f, a]) => {
    const o = ac.createOscillator();
    o.frequency.value = f;
    const og = ac.createGain();
    og.gain.value = a * 0.3;
    o.connect(og);
    og.connect(g);
    o.start(t);
    o.stop(t + dur);
  });
  route(s, g, 0, 0);
  noiseHit(s, t, v * 0.25, dur, 'highpass', 7000, 0.5, 0, 0);
}

export function makeReverb(ac: BaseAudioContext, seconds: number, decay = 3, wet = 1) {
  const len = Math.floor(SR * seconds);
  const b = ac.createBuffer(2, len, SR);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  const conv = ac.createConvolver();
  conv.buffer = b;
  const g = ac.createGain();
  g.gain.value = wet;
  conv.connect(g);
  return { input: conv, output: g };
}
