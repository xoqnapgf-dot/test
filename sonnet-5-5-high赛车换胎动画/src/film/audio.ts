// Fully synthesised soundtrack (no samples). Pure DSP: renders 31 s of stereo audio from the same
// timeline / camera / choreography that drives the picture, so every sound is spatialised from the
// live camera position and stretched by the slow-motion time warp.
import * as THREE from 'three';
import { warp, unwarp, slope, carX, carSpeed, S_STOP, S_GO, T_GREEN, cornerTimes, CORNERS, tau, DURATION } from './timeline';
import { cameraAt, SHOTS, camBasis } from './cameras';
import { wheelDropPoint } from './choreo';
import { clamp, smooth, seg, lerp } from './math';

export const SR = 44100;
const BL = 441; // control block (10 ms)
const TOTAL = DURATION + 1.2;
const N = Math.floor(TOTAL * SR);
const TAU = Math.PI * 2;
const V3 = THREE.Vector3;

let seed = 1337;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rnd() * 2 - 1;
const tanh = Math.tanh;

class OnePoleLP {
  y = 0;
  proc(x: number, a: number) {
    this.y += a * (x - this.y);
    return this.y;
  }
}
class Biquad {
  b0 = 0; b1 = 0; b2 = 0; a1 = 0; a2 = 0; x1 = 0; x2 = 0; y1 = 0; y2 = 0;
  bp(f: number, q: number) {
    const w = (TAU * f) / SR;
    const al = Math.sin(w) / (2 * q);
    const a0 = 1 + al;
    this.b0 = al / a0; this.b1 = 0; this.b2 = -al / a0;
    this.a1 = (-2 * Math.cos(w)) / a0; this.a2 = (1 - al) / a0;
  }
  lp(f: number, q = 0.707) {
    const w = (TAU * f) / SR;
    const al = Math.sin(w) / (2 * q);
    const c = Math.cos(w);
    const a0 = 1 + al;
    this.b0 = (1 - c) / 2 / a0; this.b1 = (1 - c) / a0; this.b2 = (1 - c) / 2 / a0;
    this.a1 = (-2 * c) / a0; this.a2 = (1 - al) / a0;
  }
  hp(f: number, q = 0.707) {
    const w = (TAU * f) / SR;
    const al = Math.sin(w) / (2 * q);
    const c = Math.cos(w);
    const a0 = 1 + al;
    this.b0 = (1 + c) / 2 / a0; this.b1 = -(1 + c) / a0; this.b2 = (1 + c) / 2 / a0;
    this.a1 = (-2 * c) / a0; this.a2 = (1 - al) / a0;
  }
  proc(x: number) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

export interface AudioResult {
  L: Float32Array;
  R: Float32Array;
  sr: number;
  stats: { peak: number; rms: number; clipped: number };
}

export function renderAudio(progress?: (p: number, label: string) => void): AudioResult {
  seed = 1337;
  const dryL = new Float32Array(N);
  const dryR = new Float32Array(N);
  const sendL = new Float32Array(N);
  const sendR = new Float32Array(N);
  const musL = new Float32Array(N);
  const musR = new Float32Array(N);
  const nb = Math.ceil(N / BL) + 2;

  // ------------------------------------------------ per-block control data
  const bt = new Float32Array(nb);
  const bs = new Float32Array(nb);
  const bslope = new Float32Array(nb);
  const camP: THREE.Vector3[] = [];
  const camR: THREE.Vector3[] = [];
  for (let b = 0; b < nb; b++) {
    const t = Math.min(DURATION, (b * BL) / SR);
    bt[b] = t;
    bs[b] = warp(t);
    bslope[b] = slope(t);
    const c = cameraAt(t, {
      pos: new V3(), target: new V3(), fov: 35, roll: 0, focus: 5, aperture: 0, shake: 0, zoomBlur: 0,
    });
    camP.push(c.pos.clone());
    camR.push(camBasis(c).r);
  }
  progress?.(0.04, 'camera');
  const pf = (b: number) => clamp(Math.pow(bslope[b], 0.36), 0.52, 1);

  // spatialisation for block b and world point P
  const sp = (b: number, P: THREE.Vector3) => {
    const dv = P.clone().sub(camP[b]);
    const d = Math.max(0.3, dv.length());
    const pan = clamp(dv.dot(camR[b]) / d, -1, 1) * (d < 1.2 ? d / 1.2 : 1);
    const g = clamp(2.4 / (d + 1.8), 0, 1.0);
    return { d, pan, g };
  };
  const panGains = (pan: number) => {
    const a = (pan + 1) * (Math.PI / 4);
    return [Math.cos(a), Math.sin(a)];
  };

  // generic emitter: gen(i, t, b, k) -> mono sample.  k.dop = doppler factor for the block
  function emit(
    t0: number,
    t1: number,
    posFn: (t: number, b: number) => THREE.Vector3,
    gen: (i: number, t: number, b: number, dop: number) => number,
    wet = 0.18,
    lpFar = true
  ) {
    const i0 = Math.max(0, Math.floor(t0 * SR));
    const i1 = Math.min(N - 1, Math.floor(t1 * SR));
    let lpL = 0;
    let lpR = 0;
    let prevG = 0;
    let prevPan = 0;
    let first = true;
    for (let b = Math.floor(i0 / BL); b <= Math.floor(i1 / BL); b++) {
      const P0 = posFn(bt[b], b);
      const P1 = posFn(bt[b + 1], b + 1);
      const s0 = sp(b, P0);
      const s1 = sp(b + 1, P1);
      const vr = (s1.d - s0.d) / (BL / SR);
      const dop = 340 / (340 + clamp(vr, -120, 120));
      const a = clamp(1 - Math.exp(-TAU * (lpFar ? Math.max(1800, 17000 / (1 + s0.d * 0.09)) : 18000) / SR), 0.02, 1);
      if (first) {
        prevG = s0.g;
        prevPan = s0.pan;
        first = false;
      }
      for (let i = Math.max(i0, b * BL); i < Math.min(i1 + 1, (b + 1) * BL); i++) {
        const f = (i - b * BL) / BL;
        const g = lerp(s0.g, s1.g, f);
        const pan = lerp(s0.pan, s1.pan, f);
        let x = gen(i, i / SR, b, dop);
        // distance high-cut (cheap, per channel)
        const [gl, gr] = panGains(pan);
        lpL += a * (x * gl * g - lpL);
        lpR += a * (x * gr * g - lpR);
        dryL[i] += lpL;
        dryR[i] += lpR;
        sendL[i] += lpL * wet;
        sendR[i] += lpR * wet;
        x = 0;
      }
      void prevG;
      void prevPan;
    }
  }
  // non-spatial (music / ambience) adders
  const addMono = (arr: Float32Array, i: number, x: number, pan = 0, g = 1) => {
    const [gl] = panGains(pan);
    arr[i] += x * gl * g;
  };
  void addMono;
  const camPosFn = (b: number) => camP[b];
  const evT = (tauV: number) => unwarp(S_STOP + tauV); // film time of a stop-clock moment
  const worldFilm = (s: number) => unwarp(s);

  // ================================================== 1. AMBIENCE
  {
    const lp1 = new OnePoleLP();
    const lp2 = new OnePoleLP();
    const bpL = new Biquad();
    const bpR = new Biquad();
    const wind = new OnePoleLP();
    let br = 0;
    for (let b = 0; b < nb - 1; b++) {
      const t = bt[b];
      const swell = 0.55 + 0.45 * smooth(seg(t, 0, 3)) + 1.0 * smooth(seg(t, 19.2, 20.5)) * (1 - 0.4 * smooth(seg(t, 24, 28)));
      const shotSwell = 1 + 0.7 * Math.exp(-Math.pow((t - 6.2) / 0.9, 2));
      bpL.bp(700 + 300 * Math.sin(t * 0.7), 0.6);
      bpR.bp(900 + 300 * Math.sin(t * 0.55 + 1), 0.6);
      const lvl = 0.05 * swell * shotSwell;
      const nvl = 0.032;
      for (let i = b * BL; i < Math.min(N, (b + 1) * BL); i++) {
        const w = noise();
        br += (w - br) * 0.02;
        const lowrumble = wind.proc(br * 8, 0.01);
        const cL = bpL.proc(noise());
        const cR = bpR.proc(noise());
        const hiss = lp1.proc(noise(), 0.35) - lp2.proc(noise(), 0.01);
        dryL[i] += cL * lvl * 2.2 + lowrumble * nvl + hiss * 0.004;
        dryR[i] += cR * lvl * 2.2 + lowrumble * nvl + hiss * 0.004;
      }
    }
    progress?.(0.1, 'ambience');
  }

  // ================================================== 2. ENGINE (V6 turbo-hybrid-ish)
  {
    const rpmOf = (s: number, t: number) => {
      const SB = S_STOP - 0.74;
      if (s < SB) return 7300 + 260 * Math.sin(t * 74);
      if (s < S_STOP) {
        const u = (s - SB) / 0.74;
        const blips = 650 * Math.max(0, Math.sin(u * Math.PI * 3)) * (1 - u);
        return lerp(7300, 4700, smooth(u)) + blips;
      }
      if (s < S_GO) return 4700 + 70 * Math.sin(t * 31) + 40 * Math.sin(t * 7.3);
      const u = s - S_GO;
      const ramp = smooth(u / 1.25);
      const base = lerp(4700, 11800, ramp);
      const lim = u > 1.4 ? 9700 + 360 * Math.sin(t * 88) : base;
      return u > 1.2 ? lerp(base, lim, smooth((u - 1.2) / 0.4)) : base;
    };
    const ph: number[] = new Array(18).fill(0);
    let phTurbo = 0;
    let phMgu = 0;
    const raspBP = new Biquad();
    const lowLP = new OnePoleLP();
    const posFn = (_t: number, b: number) => new V3(carX(bs[b]) + 0.0, 0.4, 0);
    const tStart = 0;
    emit(
      tStart,
      DURATION,
      posFn,
      (i, t, b, dop) => {
        const s = bs[b] + ((i - b * BL) / SR) * bslope[b];
        const rpm = rpmOf(s, t);
        const p = pf(b);
        const f0 = ((rpm / 60) * 3 * dop * p) || 1;
        // throttle
        const thr = s < S_STOP - 0.74 ? 0.8 : s < S_STOP ? 0.35 : s < S_GO ? 0.42 : 0.95;
        let x = 0;
        for (let k = 1; k <= 16; k++) {
          ph[k] += (TAU * f0 * k) / SR;
          const form = 1 + 1.6 * Math.exp(-Math.pow((f0 * k - 2300 * p) / 1100, 2));
          const a = (k % 2 ? 1 : 0.7) * form / Math.pow(k, 0.85);
          x += a * Math.sin(ph[k] + k * 0.7);
        }
        x *= 0.17;
        // cylinder roughness / exhaust rasp
        if ((i & 255) === 0) raspBP.bp(1500 * p + 400 * Math.sin(t * 3), 1.2);
        const rasp = raspBP.proc(noise()) * (0.5 + 0.5 * Math.sin(ph[1] * 0.5 + 1));
        x += rasp * 0.5 * thr;
        // turbo whistle + MGU-K whine
        phTurbo += (TAU * (2600 + rpm * 0.6) * p * dop) / SR;
        phMgu += (TAU * (1100 + rpm * 0.25) * p * dop) / SR;
        x += 0.035 * Math.sin(phTurbo) * (0.3 + thr) + 0.03 * Math.sin(phMgu) * (0.4 + thr);
        const low = lowLP.proc(Math.sin(ph[1] * 0.5) * 0.4, 0.05);
        x += low * 0.5;
        // overrun crackle while lifting
        if (s > S_STOP - 0.74 && s < S_STOP + 0.5 && rnd() < 0.0012) x += noise() * 1.2;
        const dark = clamp(0.5 + 0.5 * p, 0.55, 1);
        return tanh(x * 1.1) * 0.62 * dark;
      },
      0.28
    );
    progress?.(0.3, 'engine');
  }

  // ================================================== 3. WHEEL GUNS (pneumatic impact wrenches)
  CORNERS.forEach((c, ci) => {
    const T = cornerTimes(c);
    const wp = new V3(c.ax, c.r + 0.1, c.az + c.side * 0.5);
    for (const kind of [0, 1]) {
      const a = kind === 0 ? T.loosenA : T.tightA;
      const bb = kind === 0 ? T.loosenB : T.tightB;
      const tA = evT(a);
      const tB = evT(bb);
      let phc = 0;
      let phi = 0;
      const bp = new Biquad();
      const air = new Biquad();
      let hit = 0;
      emit(
        tA - 0.02,
        tB + 0.45,
        () => wp,
        (_i, t, b, dop) => {
          const u = (t - tA) / (tB - tA);
          const on = t >= tA && t <= tB;
          const p = pf(b);
          const attack = smooth(seg(t, tA, tA + 0.06));
          const rel = 1 - smooth(seg(t, tB, tB + 0.05));
          const env = on ? attack * rel : 0;
          // rotor whine rising as the nut frees (loosen) / hammering at the end (tighten)
          const fr = kind === 0 ? lerp(850, 1900, smooth(seg(u, 0.1, 0.8))) : lerp(1500, 1100, u);
          phc += (TAU * fr * p * dop) / SR;
          const rate = (kind === 0 ? lerp(30, 22, u) : lerp(24, 46, u)) * p; // impact rate (Hz)
          phi += (TAU * rate) / SR;
          const imp = Math.max(0, Math.sin(phi)) ** 3;
          let x = (Math.sin(phc) + 0.5 * Math.sin(phc * 2.01) + 0.3 * Math.sin(phc * 3.02)) * 0.2;
          x *= 0.45 + 0.9 * imp;
          if ((_i & 127) === 0) bp.bp(2800 * p + 1500 * imp, 1.0);
          x += bp.proc(noise()) * 0.5 * imp;
          if ((_i & 127) === 0) air.bp(5200 * p, 0.8);
          x += air.proc(noise()) * 0.1;
          let out = x * env;
          // start 'bite' + end click
          if (on && t < tA + 0.05) out += noise() * 0.5 * (1 - (t - tA) / 0.05);
          if (kind === 1 && t > tB && t < tB + 0.03) out += noise() * 0.4 * (1 - (t - tB) / 0.03);
          hit = hit * 0.995 + 0;
          return out * 0.9;
        },
        0.25
      );
    }
    // green confirmation chirp (gun LED/beep) at done, spatial
    const td = evT(T.doneT);
    emit(td, td + 0.25, () => wp, (_i, t) => {
      const u = t - td;
      return Math.sin(TAU * 2350 * u) * Math.exp(-u * 18) * 0.12 * (u < 0.1 ? 1 : 0.5 + 0.5 * Math.sin(TAU * 2350 * 1.0 * u));
    }, 0.3);
    void ci;
  });
  progress?.(0.5, 'guns');

  // ================================================== 4. mechanical one-shots
  const lpA = new OnePoleLP();
  void lpA;
  const clunk = (tt: number, P: THREE.Vector3, amp: number, f0 = 180, dur = 0.5) => {
    const p = pf(Math.min(nb - 1, Math.floor(tt * 100)));
    const modes = [1, 2.76, 5.4, 8.9];
    const mamp = [1, 0.6, 0.35, 0.2];
    emit(tt, tt + dur, () => P, (_i, t) => {
      const u = t - tt;
      let x = 0;
      for (let m = 0; m < 4; m++) x += Math.sin(TAU * f0 * p * modes[m] * u + m) * Math.exp(-u * (14 + m * 11) / (0.6 + 0.4 * p)) * mamp[m];
      x += noise() * Math.exp(-u * 160) * 0.8;
      return x * amp;
    }, 0.3);
  };
  const thud = (tt: number, P: THREE.Vector3, amp: number, f = 85, dur = 0.7) => {
    emit(tt, tt + dur, () => P, (_i, t) => {
      const u = t - tt;
      const fr = f * (0.5 + 0.5 * Math.exp(-u * 9));
      return (Math.sin(TAU * fr * u * 1.0 + 0.5) * Math.exp(-u * 7) + noise() * Math.exp(-u * 40) * 0.35) * amp;
    }, 0.35);
  };
  const hissEv = (t0: number, t1: number, P: THREE.Vector3, amp: number, f: number) => {
    const bp = new Biquad();
    emit(t0, t1, () => P, (i, t) => {
      const u = clamp((t - t0) / (t1 - t0));
      if ((i & 127) === 0) bp.bp(f * (1.2 - 0.5 * u), 0.7);
      return bp.proc(noise()) * amp * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.7) * (1 - u * 0.5);
    }, 0.25);
  };
  // jacks up/down
  const jackF = new V3(2.15, 0.2, 0);
  const jackR = new V3(-2.05, 0.2, 0);
  for (const j of [jackF, jackR]) {
    hissEv(evT(0.1), evT(0.34), j, 0.9, 3800);
    clunk(evT(0.34), j, 0.5, 260, 0.5);
    hissEv(evT(1.52), evT(1.72), j, 0.8, 3000);
    thud(evT(1.7), j, 0.7, 70, 0.8);
  }
  // wheel off clunks, drops, rolling, new-wheel fits
  CORNERS.forEach((c) => {
    const T = cornerTimes(c);
    const wpos = new V3(c.ax, c.r, c.az + c.side * 0.4);
    clunk(evT(T.pullA), wpos, 0.6, 330, 0.5);
    const dp = wheelDropPoint(c);
    const td = evT(T.dropT);
    thud(td, dp, 0.95, 70, 0.9);
    // bounce + rolling rumble
    thud(td + 0.18, dp, 0.5, 90, 0.6);
    const roll = new Biquad();
    const rl = new OnePoleLP();
    emit(td, td + 2.6, (t) => new V3(dp.x + (c.front ? 1 : -1) * Math.min(2.8, (t - td) * 0.7), 0.1, dp.z), (i, t) => {
      const u = t - td;
      if ((i & 255) === 0) roll.bp(160 + 60 * Math.sin(u * 2), 0.8);
      const env = Math.exp(-u * 0.9) * smooth(seg(u, 0, 0.1));
      return (roll.proc(noise()) * 0.6 + rl.proc(noise(), 0.05) * 0.6) * env * (0.6 + 0.4 * Math.sin(u * 28 * Math.exp(-u * 0.5))) * 0.8;
    }, 0.3);
    clunk(evT(T.fitB), wpos, 0.7, 290, 0.5);
    clunk(evT(T.tightB) + 0.03, wpos, 0.35, 480, 0.3);
  });
  progress?.(0.62, 'impacts');

  // ================================================== 5. braking / stop / launch / cuts
  {
    const tb0 = unwarp(S_STOP - 0.76);
    const tb1 = unwarp(S_STOP + 0.15);
    const bpA = new Biquad();
    const bpB = new Biquad();
    emit(tb0, tb1 + 0.6, (_t, b) => new V3(carX(bs[b]) + 1.8, 0.2, 0), (i, t) => {
      const u = clamp((t - tb0) / (tb1 - tb0));
      if ((i & 127) === 0) {
        bpA.bp(lerp(4200, 2200, u), 2.5);
        bpB.bp(lerp(1500, 700, u), 1.5);
      }
      const env = Math.sin(Math.PI * Math.min(1, u)) * (t < tb1 ? 1 : Math.exp(-(t - tb1) * 6));
      return (bpA.proc(noise()) * 0.9 + bpB.proc(noise()) * 0.7) * env * 0.5;
    }, 0.3);
    // stop thump
    thud(unwarp(S_STOP), new V3(0, 0.2, 0), 1.0, 60, 1.0);
    // launch scrape + tyre howl
    const tl = unwarp(S_GO);
    const hp = new Biquad();
    const hp2 = new Biquad();
    emit(tl, tl + 1.8, (_t, b) => new V3(carX(bs[b]) - 0.5, 0.1, 0), (i, t) => {
      const u = t - tl;
      if ((i & 127) === 0) {
        hp.hp(1800, 0.7);
        hp2.bp(900 + 500 * Math.sin(u * 14), 4);
      }
      const x = hp.proc(noise()) * Math.exp(-u * 3.3) * 0.6 * (rnd() < 0.5 ? 1 : 0.2);
      return x + hp2.proc(noise()) * Math.exp(-u * 1.6) * 0.5;
    }, 0.3);
    // gantry beep sequence (red->green)
    const tg = unwarp(S_STOP + T_GREEN);
    emit(tg, tg + 0.5, () => new V3(5.4, 2.7, 0), (_i, t) => {
      const u = t - tg;
      return Math.sin(TAU * 1320 * u) * Math.exp(-u * 8) * 0.22 + Math.sin(TAU * 1980 * u) * Math.exp(-u * 8) * 0.12;
    }, 0.3);
    // radio click + "box box" tone pair at the very start
    emit(0.45, 1.9, () => camP[0], (_i, t) => {
      const u = t - 0.45;
      const click = u < 0.012 ? noise() * 0.6 : 0;
      const tone = (Math.sin(TAU * 1050 * u) + 0.3 * Math.sin(TAU * 2100 * u)) * 0.07 * ((u > 0.9 && u < 1.0) || (u > 1.1 && u < 1.2) ? 1 : 0);
      const radio = u < 1.4 ? noise() * 0.015 : 0;
      return click + tone + radio;
    }, 0.1, false);
    // whooshes on every cut (J/L: starts 0.12 s early)
    for (const sh of SHOTS.slice(1)) {
      const t0 = sh.t0 - 0.14;
      const bp = new Biquad();
      const big = sh.id === 'C' || sh.id === 'K' || sh.id === 'J';
      emit(t0, t0 + 0.55, () => camP[Math.min(nb - 1, Math.floor(sh.t0 * 100))], (i, t) => {
        const u = (t - t0) / 0.55;
        if ((i & 63) === 0) bp.bp(lerp(250, 4200, u * u), 1.1);
        return bp.proc(noise()) * Math.sin(Math.PI * Math.min(1, u)) * (big ? 0.55 : 0.28);
      }, 0.3, false);
    }
    progress?.(0.72, 'events');
  }

  // ================================================== 6. MUSIC (D minor, 110 bpm)
  {
    const bpm = 110;
    const beat = 60 / bpm;
    const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
    const duckAt = (t: number) => {
      // pre-launch suck-out
      const a = 1 - 0.95 * smooth(seg(t, 17.35, 17.55)) * (1 - smooth(seg(t, 17.66, 17.8)));
      return a;
    };
    const chords: [number[], number][] = [
      [[50, 57, 62, 65], 0], // Dm
      [[46, 58, 62, 65], 1], // Bb
      [[43, 55, 58, 62], 2], // Gm
      [[45, 57, 61, 64], 3], // A
    ];
    const barLen = 4 * beat;
    const chordAt = (t: number) => chords[Math.floor(t / (2 * barLen)) % 4][0];
    // pad + drone
    const lpPad = [new OnePoleLP(), new OnePoleLP()];
    const phPad = new Float32Array(16);
    let phD1 = 0;
    let phD2 = 0;
    for (let b = 0; b < nb - 1; b++) {
      const t = bt[b];
      const form = smooth(seg(t, 0, 5)) * (0.55 + 0.45 * smooth(seg(t, 5, 17))) * (t > 22.9 ? 1 : 1);
      const outro = t > 22.9 ? 1 - smooth(seg(t, 27.5, 30.8)) : 1;
      const gain = 0.06 * form * outro * duckAt(t) * (t > 17.7 && t < 22.9 ? 1.5 : 1);
      const cutoff = lerp(260, 2100, smooth(seg(t, 0, 17.4))) * (t > 17.6 ? 1.4 : 1);
      const a = 1 - Math.exp(-TAU * cutoff / SR);
      const ch = t > 24 ? [50, 57, 62, 66] : chordAt(t);
      for (let i = b * BL; i < Math.min(N, (b + 1) * BL); i++) {
        let l = 0;
        let r = 0;
        for (let n = 0; n < ch.length; n++) {
          const f = midi(ch[n]);
          for (let d = 0; d < 2; d++) {
            const idx = n * 2 + d;
            phPad[idx] += (f * (1 + (d ? 0.004 : -0.004))) / SR;
            const saw = (phPad[idx] % 1) * 2 - 1;
            if (d) r += saw;
            else l += saw;
          }
        }
        l = lpPad[0].proc(l, a);
        r = lpPad[1].proc(r, a);
        musL[i] += l * gain * 0.5;
        musR[i] += r * gain * 0.5;
        // sub drone
        phD1 += (TAU * 36.71) / SR;
        phD2 += (TAU * 73.42 * (1 + 0.002)) / SR;
        const dr = (Math.sin(phD1) * 0.6 + Math.sin(phD2) * 0.25) * 0.09 * smooth(seg(t, 0.3, 3)) * outro * duckAt(t);
        musL[i] += dr;
        musR[i] += dr;
      }
    }
    // percussion & pulse
    const kick = (t0: number, amp: number) => {
      const i0 = Math.floor(t0 * SR);
      for (let i = i0; i < Math.min(N, i0 + SR * 0.4); i++) {
        const u = (i - i0) / SR;
        const f = 42 + 110 * Math.exp(-u * 28);
        const x = Math.sin(TAU * f * u) * Math.exp(-u * 8) * amp * duckAt(i / SR);
        musL[i] += x;
        musR[i] += x;
      }
    };
    const hat = (t0: number, amp: number, open = false) => {
      const i0 = Math.floor(t0 * SR);
      const len = open ? 0.18 : 0.045;
      const hp = new Biquad();
      hp.hp(7000, 0.8);
      for (let i = i0; i < Math.min(N, i0 + SR * len); i++) {
        const u = (i - i0) / SR;
        const x = hp.proc(noise()) * Math.exp(-u * (open ? 18 : 90)) * amp * duckAt(i / SR);
        musL[i] += x * 0.9;
        musR[i] += x * 1.1;
      }
    };
    const snare = (t0: number, amp: number) => {
      const i0 = Math.floor(t0 * SR);
      const bp = new Biquad();
      bp.bp(2200, 0.6);
      for (let i = i0; i < Math.min(N, i0 + SR * 0.25); i++) {
        const u = (i - i0) / SR;
        const x = (bp.proc(noise()) * 1.4 + Math.sin(TAU * 190 * u) * 0.5) * Math.exp(-u * 20) * amp * duckAt(i / SR);
        musL[i] += x;
        musR[i] += x;
      }
    };
    const pluck = (t0: number, f: number, amp: number, pan: number, bright: number) => {
      const i0 = Math.floor(t0 * SR);
      const lp = new OnePoleLP();
      const [gl, gr] = panGains(pan);
      let ph = 0;
      for (let i = i0; i < Math.min(N, i0 + SR * 0.22); i++) {
        const u = (i - i0) / SR;
        ph += f / SR;
        const sq = (ph % 1 < 0.5 ? 1 : -1) * 0.6 + ((ph * 2) % 1 - 0.5) * 0.6;
        const a = 1 - Math.exp(-TAU * (300 + bright * 5500 * Math.exp(-u * 18)) / SR);
        const x = lp.proc(sq, a) * Math.exp(-u * 13) * amp * duckAt(i / SR);
        musL[i] += x * gl;
        musR[i] += x * gr;
      }
    };
    const riser = (t0: number, t1: number) => {
      const bp = new Biquad();
      for (let i = Math.floor(t0 * SR); i < Math.min(N, Math.floor(t1 * SR)); i++) {
        const t = i / SR;
        const u = (t - t0) / (t1 - t0);
        if ((i & 63) === 0) bp.bp(lerp(300, 7500, u * u), 0.9);
        const x = bp.proc(noise()) * u * u * 0.9 * duckAt(t);
        musL[i] += x * 0.4;
        musR[i] += x * 0.4;
      }
    };
    const boom = (t0: number, amp: number) => {
      const i0 = Math.floor(t0 * SR);
      const lp = new OnePoleLP();
      for (let i = i0; i < Math.min(N, i0 + SR * 2.6); i++) {
        const u = (i - i0) / SR;
        const f = 34 + 70 * Math.exp(-u * 6);
        const x = Math.sin(TAU * f * u) * Math.exp(-u * 1.8) + lp.proc(noise(), 0.03) * Math.exp(-u * 2.2) * 2.4;
        musL[i] += x * amp;
        musR[i] += x * amp;
      }
    };
    // arrangement
    boom(0.5, 0.45);
    boom(unwarp(S_STOP), 0.75);
    const tStop = unwarp(S_STOP);
    // slow-mo section: half-time feel, kick on beats, arp 8ths
    for (let t = tStop; t < 17.3; t += beat) {
      kick(t, 0.5 + 0.2 * smooth(seg(t, tStop, 16)));
      hat(t + beat * 0.5, 0.05 + 0.05 * smooth(seg(t, 9, 17)), false);
    }
    const arp = [50, 57, 62, 65, 69, 65, 62, 57];
    let k = 0;
    for (let t = tStop + 0.2; t < 17.3; t += beat / 2) {
      const ch = chordAt(t);
      const note = arp[k % 8] + (ch[0] - 50);
      pluck(t, midi(note + 12), 0.06 + 0.06 * smooth(seg(t, tStop, 16)), ((k % 5) - 2) * 0.35, 0.4 + 0.6 * smooth(seg(t, tStop, 17)));
      k++;
    }
    // build: snare roll accelerating 14.4 -> 17.3
    for (let t = 14.4, d = beat; t < 17.3; t += d, d = Math.max(0.05, d * 0.93)) snare(t, 0.1 + 0.28 * smooth(seg(t, 14.4, 17.3)));
    riser(13.8, 17.4);
    // DROP at launch
    boom(17.7, 1.0);
    const tL = 17.72;
    for (let t = tL; t < 22.9; t += beat) {
      kick(t, 0.85);
      hat(t + beat / 2, 0.11, true);
      if (Math.round((t - tL) / beat) % 2 === 1) snare(t, 0.34);
    }
    for (let t = tL; t < 22.9; t += beat / 4) {
      const ch = chordAt(t);
      const kk = Math.round((t - tL) / (beat / 4));
      if (kk % 2 === 0) hat(t, 0.05);
      if (kk % 4 !== 3) pluck(t, midi(ch[0] + 24 + ((kk * 5) % 3) * 7), 0.09, Math.sin(kk) * 0.5, 1);
    }
    // outro: single warm hits, resolving
    kick(22.9, 0.6);
    boom(22.95, 0.5);
    for (let t = 24.2; t < 28.5; t += beat * 2) pluck(t, midi(74 + (Math.round(t) % 3) * 4), 0.08, Math.sin(t) * 0.6, 0.6);
    progress?.(0.9, 'music');
  }

  // ================================================== 7. cheering crowd roar (late)
  {
    const bp = new Biquad();
    const bp2 = new Biquad();
    for (let b = 0; b < nb - 1; b++) {
      const t = bt[b];
      const env = smooth(seg(t, 19.0, 20.6)) * (1 - 0.65 * smooth(seg(t, 24.5, 29.5)));
      if (env <= 0) continue;
      bp.bp(900 + 200 * Math.sin(t * 2.1), 0.5);
      bp2.bp(2300, 0.7);
      for (let i = b * BL; i < Math.min(N, (b + 1) * BL); i++) {
        const nz = noise();
        const x = (bp.proc(nz) * 0.9 + bp2.proc(noise()) * 0.35) * env * (0.8 + 0.2 * Math.sin(t * 6.3 + Math.sin(t * 1.7) * 3));
        dryL[i] += x * 0.1;
        dryR[i] += x * 0.1 * (1 + 0.1 * Math.sin(t));
      }
    }
  }

  // ================================================== reverb (garage / pit-lane tail)
  {
    const mk = (lens: number[]) => lens.map((n) => ({ buf: new Float32Array(n), i: 0, lp: 0 }));
    const combL = mk([1687, 1931, 2213, 2503]);
    const combR = mk([1747, 1999, 2281, 2567]);
    const apL = mk([557, 441]);
    const apR = mk([577, 461]);
    const run = (src: Float32Array, combs: ReturnType<typeof mk>, aps: ReturnType<typeof mk>, out: Float32Array) => {
      for (let n = 0; n < N; n++) {
        let y = 0;
        const x = src[n];
        for (const c of combs) {
          const d = c.buf[c.i];
          c.lp += 0.35 * (d - c.lp);
          c.buf[c.i] = x + c.lp * 0.86;
          c.i = (c.i + 1) % c.buf.length;
          y += d;
        }
        y *= 0.25;
        for (const a of aps) {
          const d = a.buf[a.i];
          const v = y + d * 0.5;
          a.buf[a.i] = v;
          y = d - v * 0.5;
          a.i = (a.i + 1) % a.buf.length;
        }
        out[n] = y;
      }
    };
    const rl = new Float32Array(N);
    const rr = new Float32Array(N);
    run(sendL, combL, apL, rl);
    run(sendR, combR, apR, rr);
    for (let n = 0; n < N; n++) {
      dryL[n] += rl[n] * 0.9;
      dryR[n] += rr[n] * 0.9;
    }
    progress?.(0.96, 'reverb');
  }

  // ================================================== master
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  let peak = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const fadeIn = clamp(t / 0.25);
    const fadeOut = 1 - smooth(seg(t, DURATION - 1.2, DURATION + 0.9));
    const g = 0.95 * fadeIn * fadeOut;
    // mild bus compression of the sfx, music mixed under it
    const l = dryL[i] + musL[i] * 0.9;
    const r = dryR[i] + musR[i] * 0.9;
    L[i] = tanh(l * g * 0.95);
    R[i] = tanh(r * g * 0.95);
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  // normalise to -1 dBFS
  const norm = peak > 0 ? 0.89 / peak : 1;
  let sum = 0;
  let clipped = 0;
  for (let i = 0; i < N; i++) {
    L[i] *= norm;
    R[i] *= norm;
    sum += L[i] * L[i] + R[i] * R[i];
    if (Math.abs(L[i]) > 0.98 || Math.abs(R[i]) > 0.98) clipped++;
  }
  progress?.(1, 'done');
  void tau;
  void carSpeed;
  void camPosFn;
  void worldFilm;
  return { L, R, sr: SR, stats: { peak: peak * norm, rms: Math.sqrt(sum / (2 * N)), clipped } };
}
