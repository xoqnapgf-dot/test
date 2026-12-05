/*
 * 原创配乐合成器 —— 「迷途 / 假面」两幕组曲
 * 纯 Node 实现（无依赖），输出 public/audio/theme.mp3（需 lamejs）或 theme.wav。
 *
 * 结构（128 BPM，1 小节 = 1.875 s，与画面时间轴对齐）：
 *   bar 0-3   前奏：雨声、钢琴动机（E 小调）
 *   bar 3-15  MyGO 乐章：驱动型摇滚，主歌→预副歌（上行）
 *   bar 15-19 MyGO 副歌：C D Bm Em（王道进行）+ 主旋律
 *   bar 19    急停 → Ave Mujica 乐章：管风琴 + 钟 + 冲击
 *   bar 19-29 哥特交响：羽管键琴十六分音、合唱垫、弦乐固定音型
 *   bar 29-33 高潮：D 小调主旋律
 *   bar 33-36 间奏：轻盈的钢琴琶音
 *   bar 36-40 终章：双主题回归 → 收束 → 钢琴动机余韵
 *
 * 用法：node scripts/make-music.mjs [lamejs 模块目录]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const SR = 44100;
const BPM = 128;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const DUR = 78;
const N = Math.ceil(SR * DUR);

const dryL = new Float32Array(N), dryR = new Float32Array(N);
const revL = new Float32Array(N), revR = new Float32Array(N);
const dlyL = new Float32Array(N), dlyR = new Float32Array(N);

const bt = (bar, beat = 0) => (bar * 4 + beat) * BEAT;
const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
function hz(name) {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error('bad note ' + name);
  const semi = NOTE[m[1]] + (parseInt(m[2], 10) + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}
function stack(names, oct) {
  let prev = -1;
  return names.map((nm) => {
    let o = oct;
    let val = NOTE[nm] + (o + 1) * 12;
    while (val <= prev) { o++; val = NOTE[nm] + (o + 1) * 12; }
    prev = val;
    return 440 * Math.pow(2, (val - 69) / 12);
  });
}

// 简单可复现的伪随机（避免每次渲染不同）
let seed = 20250128;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const noise = () => rnd() * 2 - 1;

/* ---------- 混音 ---------- */
function mix(buf, start, gain = 1, pan = 0, send = 0, dsend = 0) {
  const s0 = Math.floor(start * SR);
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < buf.length; i++) {
    const j = s0 + i; if (j < 0 || j >= N) continue;
    const v = buf[i];
    dryL[j] += v * gl; dryR[j] += v * gr;
    if (send) { revL[j] += v * gl * send; revR[j] += v * gr * send; }
    if (dsend) { dlyL[j] += v * gl * dsend; dlyR[j] += v * gr * dsend; }
  }
}
function mixStereo(L, R, start, gain = 1, send = 0, dsend = 0) {
  const s0 = Math.floor(start * SR);
  for (let i = 0; i < L.length; i++) {
    const j = s0 + i; if (j < 0 || j >= N) continue;
    dryL[j] += L[i] * gain; dryR[j] += R[i] * gain;
    if (send) { revL[j] += L[i] * gain * send; revR[j] += R[i] * gain * send; }
    if (dsend) { dlyL[j] += L[i] * gain * dsend; dlyR[j] += R[i] * gain * dsend; }
  }
}

/* ---------- DSP 基元 ---------- */
function blep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}
const sawAt = (p, dt) => 2 * p - 1 - blep(p, dt);
function sqrAt(p, dt) { let v = p < 0.5 ? 1 : -1; v += blep(p, dt); v -= blep((p + 0.5) % 1, dt); return v; }

class Biquad {
  constructor(type, fc, q) { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.type = type; this.set(fc, q); }
  set(fc, q = 0.707) {
    fc = Math.max(20, Math.min(fc, SR * 0.45));
    const w = 2 * Math.PI * fc / SR, a = Math.sin(w) / (2 * q), c = Math.cos(w);
    let b0, b1, b2;
    if (this.type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
    else if (this.type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
    else { b0 = a; b1 = 0; b2 = -a; }
    const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y;
  }
}
function adsr(n, a, d, s, r) {
  const A = Math.max(1, a * SR), D = Math.max(1, d * SR), R = Math.max(1, r * SR);
  const pre = (i) => (i < A ? i / A : i < A + D ? 1 - (1 - s) * (i - A) / D : s);
  const total = n + Math.floor(R);
  const e = new Float32Array(total);
  const last = pre(Math.max(0, n - 1));
  for (let i = 0; i < total; i++) e[i] = i < n ? pre(i) : Math.max(0, last * (1 - (i - n) / R));
  return e;
}

/* ---------- 打击乐 ---------- */
function kick(t, g = 1) {
  const n = Math.floor(0.5 * SR), b = new Float32Array(n); let p = 0;
  for (let i = 0; i < n; i++) {
    const s = i / SR; const f = 44 + 130 * Math.exp(-s * 32); p += f / SR;
    const body = Math.sin(2 * Math.PI * p) * Math.exp(-s * 6.5);
    const click = noise() * Math.exp(-s * 260) * 0.7;
    b[i] = Math.tanh((body + click) * 1.7);
  }
  mix(b, t, 0.95 * g, 0, 0.04);
}
function snare(t, g = 1) {
  const n = Math.floor(0.3 * SR), b = new Float32Array(n);
  const hp = new Biquad('hp', 1500, 0.7), lp = new Biquad('lp', 7500, 0.7);
  for (let i = 0; i < n; i++) {
    const s = i / SR; const nz = lp.run(hp.run(noise()));
    const tone = Math.sin(2 * Math.PI * 190 * s) * Math.exp(-s * 26) * 0.55 + Math.sin(2 * Math.PI * 335 * s) * Math.exp(-s * 40) * 0.2;
    b[i] = Math.tanh((nz * Math.exp(-s * 15) * 0.95 + tone) * 1.5);
  }
  mix(b, t, 0.72 * g, 0.05, 0.32);
}
function hat(t, open = false, g = 1) {
  const n = Math.floor((open ? 0.42 : 0.07) * SR), b = new Float32Array(n);
  const hp = new Biquad('hp', 7800, 0.8);
  for (let i = 0; i < n; i++) { const s = i / SR; b[i] = hp.run(noise()) * Math.exp(-s * (open ? 7.5 : 58)); }
  mix(b, t, 0.26 * g, 0.25, 0.08);
}
function crash(t, g = 1, len = 3) {
  const n = Math.floor(len * SR), b = new Float32Array(n);
  const hp = new Biquad('hp', 4800, 0.6);
  for (let i = 0; i < n; i++) { const s = i / SR; b[i] = hp.run(noise()) * Math.exp(-s * 1.7); }
  mix(b, t, 0.42 * g, -0.3, 0.3);
}
function revCym(t, len = 1.5, g = 1) {
  const n = Math.floor(len * SR), b = new Float32Array(n);
  const hp = new Biquad('hp', 3200, 0.6);
  for (let i = 0; i < n; i++) { const s = i / n; b[i] = hp.run(noise()) * s * s * s; }
  mix(b, t - len, 0.5 * g, 0.2, 0.35);
}
function riser(t, len, g = 1) {
  const n = Math.floor(len * SR), b = new Float32Array(n);
  const lp = new Biquad('lp', 200, 1.2);
  for (let i = 0; i < n; i++) { const s = i / n; if ((i & 31) === 0) lp.set(200 + 9000 * s * s, 1.2); b[i] = lp.run(noise()) * s * s; }
  mix(b, t - len, 0.3 * g, 0, 0.4);
}
function impact(t, g = 1) {
  const n = Math.floor(2 * SR), b = new Float32Array(n); let p = 0;
  const lp = new Biquad('lp', 900, 0.8);
  for (let i = 0; i < n; i++) {
    const s = i / SR; const f = 30 + 65 * Math.exp(-s * 8); p += f / SR;
    b[i] = Math.tanh(Math.sin(2 * Math.PI * p) * Math.exp(-s * 2.2) * 1.8 + lp.run(noise()) * Math.exp(-s * 9) * 0.8);
  }
  mix(b, t, 0.9 * g, 0, 0.35);
}

/* ---------- 旋律乐器 ---------- */
function bassNote(t, dur, f, g = 1) {
  const n = Math.floor(dur * SR), e = adsr(n, 0.004, 0.12, 0.75, 0.06), b = new Float32Array(e.length);
  const lp = new Biquad('lp', 800, 1.1); let p1 = rnd(), p2 = rnd(); const dt = f / SR;
  for (let i = 0; i < b.length; i++) {
    const s = i / SR; if ((i & 31) === 0) lp.set(240 + 1700 * Math.exp(-s * 10), 1.1);
    p1 += dt; if (p1 >= 1) p1 -= 1; p2 += dt / 2; if (p2 >= 1) p2 -= 1;
    b[i] = Math.tanh(lp.run(sawAt(p1, dt) * 0.8 + sqrAt(p2, dt / 2) * 0.6) * 1.4) * e[i];
  }
  mix(b, t, 0.5 * g, 0, 0.02);
}
function power(t, dur, f, g = 1) {
  const n = Math.floor(dur * SR), e = adsr(n, 0.008, 0.25, 0.72, 0.09);
  const L = new Float32Array(e.length), R = new Float32Array(e.length);
  const freqs = [f, f * 1.4983, f * 2], amps = [1, 0.75, 0.45];
  const osc = freqs.map((fr) => [{ p: rnd(), f: fr * 0.996 }, { p: rnd(), f: fr * 1.004 }]);
  const lpL = new Biquad('lp', 4200, 0.8), lpR = new Biquad('lp', 4200, 0.8);
  for (let i = 0; i < L.length; i++) {
    let l = 0, r = 0;
    for (let k = 0; k < 3; k++) {
      const [a, b] = osc[k];
      a.p += a.f / SR; if (a.p >= 1) a.p -= 1; b.p += b.f / SR; if (b.p >= 1) b.p -= 1;
      l += sawAt(a.p, a.f / SR) * amps[k]; r += sawAt(b.p, b.f / SR) * amps[k];
    }
    L[i] = lpL.run(Math.tanh(l * 1.6) / 1.2) * e[i]; R[i] = lpR.run(Math.tanh(r * 1.6) / 1.2) * e[i];
  }
  mixStereo(L, R, t, 0.25 * g, 0.12);
}
function pad(t, dur, freqs, g = 1) {
  freqs.forEach((f, idx) => {
    const n = Math.floor(dur * SR), e = adsr(n, 0.9, 0.6, 0.85, 1.4), b = new Float32Array(e.length);
    const lp = new Biquad('lp', 400, 0.9); let p1 = rnd(), p2 = rnd(), p3 = rnd();
    const d1 = f * 0.995 / SR, d2 = f * 1.005 / SR, d3 = f / 2 / SR;
    for (let i = 0; i < b.length; i++) {
      const s = i / SR; if ((i & 63) === 0) lp.set(380 + 1100 * (1 - Math.exp(-s * 0.8)), 0.9);
      p1 += d1; if (p1 >= 1) p1 -= 1; p2 += d2; if (p2 >= 1) p2 -= 1; p3 += d3; if (p3 >= 1) p3 -= 1;
      b[i] = lp.run(sawAt(p1, d1) * 0.5 + sawAt(p2, d2) * 0.5 + Math.sin(2 * Math.PI * p3) * 0.35) * e[i];
    }
    mix(b, t, 0.075 * g, -0.6 + (idx % 3) * 0.6, 0.55);
  });
}
function piano(t, dur, f, g = 1) {
  const n = Math.floor(dur * SR), e = adsr(n, 0.002, 0.01, 1, 0.22), b = new Float32Array(e.length);
  const dec = 2.3 * Math.pow(f / 440, 0.35);
  for (let i = 0; i < b.length; i++) {
    const s = i / SR; const w = 2 * Math.PI * f * s;
    const v = Math.sin(w) * 1 + Math.sin(w * 2.001) * 0.5 * Math.exp(-s * 3) + Math.sin(w * 3.003) * 0.25 * Math.exp(-s * 5) + Math.sin(w * 4.01) * 0.1 * Math.exp(-s * 7);
    b[i] = (v * Math.exp(-s * dec) + noise() * Math.exp(-s * 400) * 0.15) * e[i];
  }
  mix(b, t, 0.4 * g, f < 262 ? -0.3 : f > 523 ? 0.3 : 0, 0.38);
}
function lead(t, dur, f, g = 1) {
  const n = Math.floor(dur * SR), e = adsr(n, 0.015, 0.12, 0.85, 0.14), b = new Float32Array(e.length);
  const lp = new Biquad('lp', 3200, 0.9); let p1 = rnd(), p2 = rnd();
  for (let i = 0; i < b.length; i++) {
    const s = i / SR; const vib = s > 0.12 ? 1 + 0.0035 * Math.sin(2 * Math.PI * 5.6 * s) * Math.min(1, (s - 0.12) * 3) : 1;
    const dt = f * vib / SR;
    p1 += dt; if (p1 >= 1) p1 -= 1; p2 += dt; if (p2 >= 1) p2 -= 1;
    if ((i & 31) === 0) lp.set(2200 + 1800 * Math.exp(-s * 4), 0.9);
    b[i] = Math.tanh(lp.run(sawAt(p1, dt) * 0.7 + sqrAt(p2, dt) * 0.4) * 1.3) * e[i];
  }
  mix(b, t, 0.33 * g, 0.05, 0.22, 0.45);
}
function strings(t, dur, f, g = 1, pan = 0) {
  const n = Math.floor(dur * SR), e = adsr(n, 0.4, 0.3, 0.9, 0.5), b = new Float32Array(e.length);
  const lp = new Biquad('lp', 1800, 0.8); const ps = [rnd(), rnd(), rnd()], det = [0.993, 1, 1.007];
  for (let i = 0; i < b.length; i++) {
    const s = i / SR; const vib = 1 + 0.003 * Math.sin(2 * Math.PI * 5 * s) * Math.min(1, s * 2);
    let v = 0;
    for (let k = 0; k < 3; k++) { const dt = f * det[k] * vib / SR; ps[k] += dt; if (ps[k] >= 1) ps[k] -= 1; v += sawAt(ps[k], dt); }
    if ((i & 63) === 0) lp.set(1200 + 1400 * (1 - Math.exp(-s * 1.5)), 0.8);
    b[i] = lp.run(v / 3) * e[i];
  }
  mix(b, t, 0.1 * g, pan, 0.5);
}
function organ(t, dur, f, g = 1) {
  const n = Math.floor(dur * SR), e = adsr(n, 0.04, 0, 1, 0.18), b = new Float32Array(e.length);
  const H = [1, 2, 3, 4, 6, 8], A = [1, 0.7, 0.45, 0.55, 0.25, 0.2]; const sum = A.reduce((a, c) => a + c, 0);
  const lp = new Biquad('lp', 5200, 0.7);
  for (let i = 0; i < b.length; i++) {
    const s = i / SR; let v = 0;
    for (let k = 0; k < H.length; k++) { const w = 2 * Math.PI * f * H[k] * s; v += (Math.sin(w) + 0.5 * Math.sin(w * 1.003 + k)) * A[k]; }
    b[i] = lp.run(v / sum / 1.5) * e[i] * (1 + 0.04 * Math.sin(2 * Math.PI * 6 * s));
  }
  mix(b, t, 0.22 * g, 0, 0.45);
}
function harpsi(t, dur, f, g = 1, pan = 0) {
  const n = Math.floor(dur * SR), e = adsr(n, 0.002, 0.2, 0.4, 0.06), b = new Float32Array(e.length);
  const hp = new Biquad('hp', 350, 0.7), lp = new Biquad('lp', 6500, 0.7); let p1 = rnd(), p2 = rnd();
  const d1 = f / SR, d2 = f * 2.002 / SR;
  for (let i = 0; i < b.length; i++) {
    const s = i / SR; p1 += d1; if (p1 >= 1) p1 -= 1; p2 += d2; if (p2 >= 1) p2 -= 1;
    b[i] = lp.run(hp.run(sawAt(p1, d1) + 0.5 * sawAt(p2, d2) + noise() * Math.exp(-s * 600) * 0.3)) * Math.exp(-s * 4.5) * e[i];
  }
  mix(b, t, 0.2 * g, pan, 0.3);
}
function choir(t, dur, f, g = 1, pan = 0) {
  const n = Math.floor(dur * SR), e = adsr(n, 0.7, 0.5, 0.9, 0.9), b = new Float32Array(e.length);
  const f1 = new Biquad('bp', 650, 3), f2 = new Biquad('bp', 1100, 4), f3 = new Biquad('bp', 2600, 5);
  const ps = [rnd(), rnd(), rnd()], det = [0.994, 1, 1.006];
  for (let i = 0; i < b.length; i++) {
    const s = i / SR; let v = 0;
    for (let k = 0; k < 3; k++) { const dt = f * det[k] * (1 + 0.002 * Math.sin(2 * Math.PI * 4.5 * s + k)) / SR; ps[k] += dt; if (ps[k] >= 1) ps[k] -= 1; v += sawAt(ps[k], dt); }
    v /= 3; b[i] = (f1.run(v) + f2.run(v) * 0.8 + f3.run(v) * 0.3) * e[i];
  }
  mix(b, t, 0.3 * g, pan, 0.65);
}
function bell(t, f, g = 1, pan = 0) {
  const n = Math.floor(4.5 * SR), b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = i / SR; const I = 2.5 * Math.exp(-s * 1.8);
    b[i] = (Math.sin(2 * Math.PI * f * s + I * Math.sin(2 * Math.PI * f * 3.5 * s)) * Math.exp(-s * 1.1) + Math.sin(2 * Math.PI * f * 2 * s) * 0.3 * Math.exp(-s * 2)) * (1 - Math.exp(-s * 800));
  }
  mix(b, t, 0.3 * g, pan, 0.6);
}
function rainAmb(t, len, g = 1) {
  const n = Math.floor(len * SR), L = new Float32Array(n), R = new Float32Array(n);
  const lpL = new Biquad('lp', 2600, 0.7), lpR = new Biquad('lp', 2400, 0.7), hpL = new Biquad('hp', 300, 0.7), hpR = new Biquad('hp', 300, 0.7);
  for (let i = 0; i < n; i++) {
    const s = i / SR; const envl = Math.min(1, s / 1.5) * Math.min(1, (len - s) / 2.5);
    const mod = 0.8 + 0.2 * Math.sin(2 * Math.PI * 0.37 * s) + 0.1 * Math.sin(2 * Math.PI * 1.3 * s);
    L[i] = hpL.run(lpL.run(noise())) * envl * mod; R[i] = hpR.run(lpR.run(noise())) * envl * mod;
  }
  mixStereo(L, R, t, 0.05 * g, 0.2);
}
function drone(t, len, f, g = 1) {
  const n = Math.floor(len * SR), b = new Float32Array(n);
  const lp = new Biquad('lp', 220, 0.8); let p = rnd(); const dt = f / SR;
  for (let i = 0; i < n; i++) {
    const s = i / SR; const env = Math.sin(Math.PI * Math.min(1, Math.max(0, s / len)));
    p += dt; if (p >= 1) p -= 1;
    b[i] = (Math.sin(2 * Math.PI * f * s) * 0.6 + Math.sin(2 * Math.PI * f * 1.004 * s) * 0.3 + lp.run(sawAt(p, dt)) * 0.5) * env;
  }
  mix(b, t, 0.13 * g, 0, 0.3);
}

/* ---------- 和弦表 ---------- */
const CH = {
  Em: ['E', 'G', 'B'], C: ['C', 'E', 'G'], G: ['G', 'B', 'D'], D: ['D', 'F#', 'A'], Am: ['A', 'C', 'E'], Bm: ['B', 'D', 'F#'],
  Dm: ['D', 'F', 'A'], Bb: ['Bb', 'D', 'F'], Gm: ['G', 'Bb', 'D'], A: ['A', 'C#', 'E'], F: ['F', 'A', 'C'],
};
const ROOT_OCT = { E: 2, C: 2, G: 2, D: 2, A: 2, B: 1, Bb: 1, F: 2 };
const rootHz = (name, o) => hz(name + o);

/* ---------- 乐谱 ---------- */
const PROG = {};
['Em', 'Em', 'C'].forEach((c, i) => (PROG[i] = c));
['Em', 'C', 'G', 'D', 'Em', 'C', 'G', 'D'].forEach((c, i) => (PROG[3 + i] = c));
['Am', 'Bm', 'C', 'D'].forEach((c, i) => (PROG[11 + i] = c));
['C', 'D', 'Bm', 'Em'].forEach((c, i) => (PROG[15 + i] = c));
['Dm', 'Bb', 'Gm', 'A'].forEach((c, i) => (PROG[19 + i] = c));
['Dm', 'Bb', 'F', 'C', 'Gm', 'A'].forEach((c, i) => (PROG[23 + i] = c));
['Bb', 'C', 'Dm', 'A'].forEach((c, i) => (PROG[29 + i] = c));
['Dm', 'Bb', 'C'].forEach((c, i) => (PROG[33 + i] = c));
['Bb', 'C', 'Am', 'Dm', 'Dm'].forEach((c, i) => (PROG[36 + i] = c));

const chordNotes = (bar) => CH[PROG[bar]];
const chordRoot = (bar) => CH[PROG[bar]][0];

// —— 前奏：雨、低音持续、钢琴动机 ——
rainAmb(0, 9.5, 1);
drone(0, bt(3) + 0.4, hz('E1'), 1);
const motifE = [['E5', 0], ['B4', 0.5], ['G4', 1], ['F#4', 1.5], ['G4', 2], ['B4', 2.5], ['E5', 3], ['B4', 3.5]];
motifE.forEach(([n, b]) => piano(bt(0, b), BEAT * 0.9, hz(n), 0.8));
[['E5', 0], ['B4', 0.5], ['G4', 1], ['F#4', 1.5], ['E4', 2], ['D4', 2.5], ['E4', 3]].forEach(([n, b]) => piano(bt(1, b), BEAT * 0.9, hz(n), 0.85));
piano(bt(1, 0), BAR, hz('E3'), 0.7);
[['C5', 0], ['G4', 0.5], ['E4', 1], ['D4', 1.5], ['E4', 2], ['G4', 2.5], ['C5', 3], ['D5', 3.5]].forEach(([n, b]) => piano(bt(2, b), BEAT * 0.9, hz(n), 0.9));
piano(bt(2, 0), BAR, hz('C3'), 0.7);
// 小节 2 的军鼓滚奏 + 上升噪声 → 小节 3 落点
for (let k = 0; k < 8; k++) snare(bt(2, 2 + k * 0.25), 0.25 + 0.75 * (k / 7));
riser(bt(3), 2.2, 1);
crash(bt(3), 1);

// —— MyGO 乐章 (bar 3-18) ——
for (let bar = 3; bar < 19; bar++) {
  const notes = chordNotes(bar), root = chordRoot(bar);
  const rOct = ROOT_OCT[root] ?? 2;
  const chorus = bar >= 15, pre = bar >= 11 && bar < 15;
  const stopBar = bar === 18;
  // 鼓
  const kicks = chorus ? [0, 1.5, 2, 3.5] : [0, 2.5, 3];
  const hatsStep = pre || chorus ? 0.5 : 0.5;
  for (let b = 0; b < 4; b += hatsStep) { if (stopBar && b >= 2.5) break; hat(bt(bar, b), b === 3.5 && !pre, 0.9 + 0.1 * ((b * 2) % 2)); }
  kicks.forEach((b) => { if (stopBar && b >= 2.5) return; kick(bt(bar, b)); });
  [1, 3].forEach((b) => { if (stopBar && b >= 2.5) return; snare(bt(bar, b)); });
  if (bar === 7 || bar === 11 || bar === 15 || bar === 17) crash(bt(bar), 0.8);
  if (bar === 10 || bar === 14) for (let k = 0; k < 8; k++) snare(bt(bar, 2 + k * 0.25), 0.35 + 0.65 * (k / 7));
  // 低音：八分音符根音，末拍走向五度
  for (let b = 0; b < 4; b += 0.5) {
    if (stopBar && b >= 2.5) break;
    const f = b === 3.5 ? rootHz(root, rOct) * 1.5 : rootHz(root, rOct);
    bassNote(bt(bar, b), BEAT * 0.45, f, chorus ? 1 : 0.9);
  }
  // 强力和弦
  const pf = rootHz(root, rOct + 1);
  if (chorus) { power(bt(bar, 0), BEAT * 1.4, pf); power(bt(bar, 1.5), BEAT * 0.45, pf); if (!stopBar) power(bt(bar, 2), BEAT * 1.9, pf); else power(bt(bar, 2), BEAT * 0.5, pf); }
  else power(bt(bar, 0), BAR * 0.95, pf, pre ? 0.9 : 0.8);
  // 垫音 & 弦乐
  if (bar >= 7 && !stopBar) pad(bt(bar), BAR, stack(notes, 4), 1);
  if (pre || chorus) stack(notes, 4).forEach((f, i) => strings(bt(bar), stopBar ? BEAT * 2.4 : BAR, f, 1, -0.4 + i * 0.4));
  // 琶音 / 旋律
  if (!chorus) {
    const arpF = stack(notes, 4); const seq = pre ? [0, 1, 2, 3, 4, 5, 4, 3] : [0, 1, 2, 1, 3, 2, 1, 2];
    const ext = [...arpF, ...arpF.map((f) => f * 2)];
    seq.forEach((idx, k) => lead(bt(bar, k * 0.5), BEAT * 0.42, ext[idx], pre ? 0.6 : 0.42));
  }
  // 钢琴和弦（主歌弱拍）
  if (!chorus) { stack(notes, 4).forEach((f) => { piano(bt(bar, 0), BEAT * 1.4, f, 0.55); piano(bt(bar, 2.5), BEAT * 1.4, f, 0.5); }); }
  else stack(notes, 3).forEach((f) => piano(bt(bar, 0), BAR, f, 0.6));
}
// 副歌主旋律 (bar 15-18)
const chorusMel = [
  [15, 0, 1.5, 'B4'], [15, 1.5, 0.5, 'D5'], [15, 2, 1, 'E5'], [15, 3, 1, 'G5'],
  [16, 0, 1.5, 'F#5'], [16, 1.5, 0.5, 'E5'], [16, 2, 1, 'D5'], [16, 3, 1, 'A4'],
  [17, 0, 1, 'B4'], [17, 1, 1, 'D5'], [17, 2, 1.5, 'F#5'], [17, 3.5, 0.5, 'E5'],
  [18, 0, 1.5, 'E5'], [18, 1.5, 0.5, 'D5'], [18, 2, 0.5, 'B4'],
];
chorusMel.forEach(([bar, b, d, n]) => lead(bt(bar, b), BEAT * d * 0.95, hz(n), 1));
// 急停：bar 18 后半 → 反向镲 + 冲击
revCym(bt(19), 1.4, 1);
for (let k = 0; k < 6; k++) snare(bt(18, 2.5 + k * 0.25), 0.3 + 0.7 * (k / 5));

// —— Ave Mujica 乐章 (bar 19-32) ——
impact(bt(19), 1); crash(bt(19), 1, 4); bell(bt(19), hz('D5'), 1, -0.2); bell(bt(19), hz('D4'), 0.6, 0.2);
for (let bar = 19; bar < 33; bar++) {
  const notes = chordNotes(bar), root = chordRoot(bar); const rOct = ROOT_OCT[root] ?? 2;
  const gothic = bar < 23, climax = bar >= 29;
  // 鼓
  if (gothic) {
    [0, 1.5, 2.5].forEach((b) => kick(bt(bar, b), 1));
    snare(bt(bar, 2), 1.05);
    for (let b = 0; b < 4; b += 0.5) hat(bt(bar, b), b === 3.5, 0.7);
  } else {
    [0, 0.5, 2, 2.5].forEach((b) => kick(bt(bar, b)));
    [1, 3].forEach((b) => snare(bt(bar, b)));
    for (let b = 0; b < 4; b += 0.25) hat(bt(bar, b), false, b % 1 === 0 ? 1 : 0.6);
    if (bar === 23 || bar === 27 || bar === 29 || bar === 31) crash(bt(bar), 0.85);
    if (bar === 28 || bar === 32) for (let k = 0; k < 8; k++) { snare(bt(bar, 2 + k * 0.25), 0.35 + 0.65 * (k / 7)); if (k % 2) kick(bt(bar, 2 + k * 0.25), 0.8); }
  }
  // 管风琴（哥特段）
  if (gothic) stack(notes, 3).forEach((f) => organ(bt(bar), BAR * 0.98, f, 1));
  // 合唱垫
  if (bar >= 21) stack(notes, 4).forEach((f, i) => choir(bt(bar), BAR, f, climax ? 1 : 0.8, -0.5 + i * 0.5));
  // 羽管键琴十六分音
  if (bar < 29) {
    const tones = stack(notes, 5); const ext = [tones[0], tones[1], tones[2], tones[0] * 2, tones[2], tones[1]];
    const pattern = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 4, 5, 2, 1, 0, 1];
    pattern.forEach((idx, k) => harpsi(bt(bar, k * 0.25), BEAT * 0.24, ext[idx], 0.9, k % 2 ? 0.35 : -0.35));
  }
  // 低音
  for (let b = 0; b < 4; b += gothic ? 1 : 0.5) bassNote(bt(bar, b), BEAT * (gothic ? 0.9 : 0.45), rootHz(root, rOct), 1);
  // 强力和弦 + 弦乐固定音型
  if (!gothic) {
    const pf = rootHz(root, rOct + 1);
    power(bt(bar, 0), BEAT * 1.9, pf, 1); power(bt(bar, 2), BEAT * 1.9, pf, 1);
    for (let b = 0; b < 4; b += 0.5) strings(bt(bar, b), BEAT * 0.5, rootHz(root, rOct + 1) * (b % 1 ? 1.5 : 1), 0.8, b % 1 ? 0.4 : -0.4);
    stack(notes, 4).forEach((f) => strings(bt(bar), BAR, f * 2, 0.6, 0));
  }
  if (bar === 21) bell(bt(bar), hz('A4'), 0.8, 0.3);
  if (bar === 23) bell(bt(bar), hz('D5'), 0.8, -0.3);
  if (bar === 27) bell(bt(bar), hz('A4'), 0.7, 0.2);
  if (bar === 29) bell(bt(bar), hz('D6'), 0.9, 0);
  pad(bt(bar), BAR, stack(notes, 3), gothic ? 0.8 : 1);
}
// 高潮主旋律 (bar 29-32)
const climaxMel = [
  [29, 0, 1, 'D5'], [29, 1, 1, 'F5'], [29, 2, 1.5, 'A5'], [29, 3.5, 0.5, 'G5'],
  [30, 0, 1.5, 'E5'], [30, 1.5, 0.5, 'G5'], [30, 2, 1, 'C6'], [30, 3, 1, 'Bb5'],
  [31, 0, 2, 'A5'], [31, 2, 1, 'F5'], [31, 3, 1, 'D5'],
  [32, 0, 1.5, 'E5'], [32, 1.5, 0.5, 'F5'], [32, 2, 1, 'E5'], [32, 3, 1, 'C#5'],
];
climaxMel.forEach(([bar, b, d, n]) => { lead(bt(bar, b), BEAT * d * 0.95, hz(n), 1.05); strings(bt(bar, b), BEAT * d, hz(n), 0.6, 0); });

// —— 间奏 (bar 33-35)：轻 ——
for (let bar = 33; bar < 36; bar++) {
  const notes = chordNotes(bar), root = chordRoot(bar); const rOct = ROOT_OCT[root] ?? 2;
  kick(bt(bar, 0), 0.8); snare(bt(bar, 2), 0.6); for (let b = 0; b < 4; b += 0.5) hat(bt(bar, b), false, 0.45);
  const arp = stack(notes, 4); const ext = [...arp, ...arp.map((f) => f * 2)];
  [0, 1, 2, 3, 4, 5, 4, 3].forEach((idx, k) => piano(bt(bar, k * 0.5), BEAT * 0.9, ext[idx], 0.8));
  pad(bt(bar), BAR, stack(notes, 3), 1);
  bassNote(bt(bar, 0), BAR * 0.9, rootHz(root, rOct), 0.8);
  stack(notes, 4).forEach((f, i) => choir(bt(bar), BAR, f, 0.6, -0.5 + i * 0.5));
  if (bar === 35) { for (let k = 0; k < 8; k++) snare(bt(bar, 2 + k * 0.25), 0.3 + 0.7 * (k / 7)); riser(bt(36), 1.8, 0.8); }
}

// —— 终章 (bar 36-39) ——
crash(bt(36), 1);
for (let bar = 36; bar < 40; bar++) {
  const notes = chordNotes(bar), root = chordRoot(bar); const rOct = ROOT_OCT[root] ?? 2;
  const pf = rootHz(root, rOct + 1);
  if (bar < 39) {
    [0, 1.5, 2, 3.5].forEach((b) => kick(bt(bar, b)));
    [1, 3].forEach((b) => snare(bt(bar, b)));
    for (let b = 0; b < 4; b += 0.5) hat(bt(bar, b), b === 3.5);
    if (bar === 38) crash(bt(bar), 0.7);
    for (let b = 0; b < 4; b += 0.5) bassNote(bt(bar, b), BEAT * 0.45, b === 3.5 ? rootHz(root, rOct) * 1.5 : rootHz(root, rOct), 1);
    power(bt(bar, 0), BEAT * 1.4, pf); power(bt(bar, 1.5), BEAT * 0.45, pf); power(bt(bar, 2), BEAT * 1.9, pf);
    stack(notes, 4).forEach((f, i) => { strings(bt(bar), BAR, f, 1, -0.4 + i * 0.4); choir(bt(bar), BAR, f, 0.9, -0.5 + i * 0.5); });
    pad(bt(bar), BAR, stack(notes, 3), 1);
    stack(notes, 3).forEach((f) => piano(bt(bar, 0), BAR, f, 0.6));
  } else {
    // bar 39：两记重击后收束
    kick(bt(39, 0)); snare(bt(39, 0)); crash(bt(39, 0), 0.9); power(bt(39, 0), BEAT * 1.2, hz('G3')); bassNote(bt(39, 0), BEAT * 1.2, hz('G2'));
    stack(CH.Gm, 4).forEach((f) => { strings(bt(39, 0), BEAT * 1.3, f, 1); organ(bt(39, 0), BEAT * 1.3, f / 2, 0.8); });
    kick(bt(39, 2)); snare(bt(39, 2)); power(bt(39, 2), BEAT * 1.2, hz('A3')); bassNote(bt(39, 2), BEAT * 1.2, hz('A2'));
    stack(CH.A, 4).forEach((f) => { strings(bt(39, 2), BEAT * 1.3, f, 1); organ(bt(39, 2), BEAT * 1.3, f / 2, 0.8); });
  }
}
// 终章旋律：副歌主题移到 D 小调
const finalMel = [
  [36, 0, 1.5, 'A4'], [36, 1.5, 0.5, 'C5'], [36, 2, 1, 'D5'], [36, 3, 1, 'F5'],
  [37, 0, 1.5, 'E5'], [37, 1.5, 0.5, 'D5'], [37, 2, 1, 'C5'], [37, 3, 1, 'G4'],
  [38, 0, 1, 'A4'], [38, 1, 1, 'C5'], [38, 2, 1.5, 'E5'], [38, 3.5, 0.5, 'D5'],
  [39, 0, 2, 'D5'], [39, 2, 2, 'E5'],
];
finalMel.forEach(([bar, b, d, n]) => lead(bt(bar, b), BEAT * d * 0.95, hz(n), 1.05));
// bar 40：最终和弦 + 钟 + 钢琴动机（D 小调）余韵
kick(bt(40, 0)); crash(bt(40, 0), 1, 5); impact(bt(40, 0), 0.7);
bell(bt(40, 0), hz('D5'), 1, -0.2); bell(bt(40, 0.02), hz('D6'), 0.5, 0.3);
pad(bt(40), 5.5, stack(CH.Dm, 3), 1.2);
stack(CH.Dm, 4).forEach((f, i) => choir(bt(40), 4.5, f, 0.9, -0.5 + i * 0.5));
[['D5', 0], ['A4', 0.5], ['F4', 1], ['E4', 1.5], ['F4', 2], ['A4', 2.5], ['D5', 3], ['A4', 3.5]].forEach(([n, b]) => piano(bt(40, b), BEAT * 0.9, hz(n), 0.9));
[['D5', 0], ['A4', 0.5], ['F4', 1], ['E4', 1.5], ['D4', 2.5]].forEach(([n, b]) => piano(bt(41, b), BEAT * 1.2, hz(n), 0.85));
piano(bt(41, 2.5), 3, hz('D3'), 0.8);

/* ---------- 效果总线 ---------- */
function reverbBus(inL, inR) {
  const combT = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], apT = [556, 441, 341, 225], spread = 23;
  const outL = new Float32Array(N), outR = new Float32Array(N);
  const fb = 0.84, damp = 0.22;
  const mk = (len) => ({ buf: new Float32Array(len), idx: 0, fs: 0, len });
  const cL = combT.map((l) => mk(l)), cR = combT.map((l) => mk(l + spread));
  const aL = apT.map((l) => mk(l)), aR = apT.map((l) => mk(l + spread));
  const comb = (c, x) => { const y = c.buf[c.idx]; c.fs = y * (1 - damp) + c.fs * damp; c.buf[c.idx] = x + c.fs * fb; if (++c.idx >= c.len) c.idx = 0; return y; };
  const ap = (a, x) => { const b = a.buf[a.idx]; const y = -x + b; a.buf[a.idx] = x + b * 0.5; if (++a.idx >= a.len) a.idx = 0; return y; };
  for (let i = 0; i < N; i++) {
    const xl = inL[i] * 0.03, xr = inR[i] * 0.03; let l = 0, r = 0;
    for (let k = 0; k < 8; k++) { l += comb(cL[k], xl); r += comb(cR[k], xr); }
    for (let k = 0; k < 4; k++) { l = ap(aL[k], l); r = ap(aR[k], r); }
    outL[i] = l; outR[i] = r;
  }
  return [outL, outR];
}
function delayBus(inL, inR) {
  const d = Math.floor(BEAT * 0.75 * SR); const bufL = new Float32Array(d), bufR = new Float32Array(d);
  const outL = new Float32Array(N), outR = new Float32Array(N); let idx = 0; let fsL = 0, fsR = 0;
  for (let i = 0; i < N; i++) {
    const dl = bufL[idx], dr = bufR[idx];
    fsL = dl * 0.6 + fsL * 0.4; fsR = dr * 0.6 + fsR * 0.4;
    bufL[idx] = inL[i] + fsR * 0.38; bufR[idx] = inR[i] + fsL * 0.38;
    outL[i] = dl; outR[i] = dr; if (++idx >= d) idx = 0;
  }
  return [outL, outR];
}
console.log('rendering buses…');
const [rvL, rvR] = reverbBus(revL, revR);
const [dlL, dlR] = delayBus(dlyL, dlyR);
const outL = new Float32Array(N), outR = new Float32Array(N);
let peak = 0;
for (let i = 0; i < N; i++) {
  outL[i] = dryL[i] + rvL[i] * 1.0 + dlL[i] * 0.5; outR[i] = dryR[i] + rvR[i] * 1.0 + dlR[i] * 0.5;
  peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
}
// 归一 + 软限幅 + 首尾淡入淡出
const norm = 0.92 / peak; let clipped = 0, sumsq = 0, peak2 = 0;
const fadeIn = Math.floor(0.01 * SR), fadeOut = Math.floor(2.0 * SR);
const lim = (x) => Math.tanh(x * 1.25) / Math.tanh(1.25);
for (let i = 0; i < N; i++) {
  let g = 1; if (i < fadeIn) g = i / fadeIn; if (i > N - fadeOut) g = Math.max(0, (N - i) / fadeOut);
  let l = lim(outL[i] * norm) * g, r = lim(outR[i] * norm) * g;
  if (Math.abs(l) > 0.99 || Math.abs(r) > 0.99) clipped++;
  outL[i] = l; outR[i] = r; sumsq += l * l + r * r; peak2 = Math.max(peak2, Math.abs(l), Math.abs(r));
}
const rms = Math.sqrt(sumsq / (2 * N));
console.log(`raw peak ${peak.toFixed(3)} → norm ${norm.toFixed(3)}; final peak ${peak2.toFixed(3)} (${(20 * Math.log10(peak2)).toFixed(2)} dBFS), RMS ${(20 * Math.log10(rms)).toFixed(2)} dBFS, samples>0.99: ${clipped}`);
// 分段响度（每 8 秒）
const segs = []; for (let s = 0; s < DUR; s += 8) { let ss = 0, n = 0; for (let i = s * SR; i < Math.min(N, (s + 8) * SR); i++) { ss += outL[i] * outL[i] + outR[i] * outR[i]; n += 2; } segs.push(`${s}s:${(20 * Math.log10(Math.sqrt(ss / n) + 1e-9)).toFixed(1)}`); }
console.log('segment RMS dBFS:', segs.join('  '));

const outDir = path.resolve('public/audio'); fs.mkdirSync(outDir, { recursive: true });
const iL = new Int16Array(N), iR = new Int16Array(N);
for (let i = 0; i < N; i++) { iL[i] = Math.max(-32768, Math.min(32767, Math.round(outL[i] * 32767))); iR[i] = Math.max(-32768, Math.min(32767, Math.round(outR[i] * 32767))); }

let wroteMp3 = false;
const lamePath = process.argv[2];
if (lamePath) {
  try {
    const require = createRequire(import.meta.url);
    // lamejs 1.2.1 在 Node 下缺少这几个全局引用，需手动补上
    const g = globalThis;
    g.MPEGMode = require(path.resolve(lamePath, 'src/js/MPEGMode'));
    g.Lame = require(path.resolve(lamePath, 'src/js/Lame'));
    g.BitStream = require(path.resolve(lamePath, 'src/js/BitStream'));
    const lamejs = require(path.resolve(lamePath));
    const enc = new lamejs.Mp3Encoder(2, SR, 160);
    const chunks = []; const CH_ = 1152;
    for (let i = 0; i < N; i += CH_) { const buf = enc.encodeBuffer(iL.subarray(i, i + CH_), iR.subarray(i, i + CH_)); if (buf.length) chunks.push(Buffer.from(buf)); }
    const end = enc.flush(); if (end.length) chunks.push(Buffer.from(end));
    const mp3 = Buffer.concat(chunks); fs.writeFileSync(path.join(outDir, 'theme.mp3'), mp3);
    console.log('wrote public/audio/theme.mp3', (mp3.length / 1024).toFixed(0), 'KB'); wroteMp3 = true;
  } catch (e) { console.warn('mp3 encode failed:', e.message); }
}
if (!wroteMp3) {
  const header = Buffer.alloc(44); const dataLen = N * 4;
  header.write('RIFF', 0); header.writeUInt32LE(36 + dataLen, 4); header.write('WAVE', 8); header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22); header.writeUInt32LE(SR, 24); header.writeUInt32LE(SR * 4, 28); header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(dataLen, 40);
  const pcm = Buffer.alloc(dataLen); for (let i = 0; i < N; i++) { pcm.writeInt16LE(iL[i], i * 4); pcm.writeInt16LE(iR[i], i * 4 + 2); }
  fs.writeFileSync(path.join(outDir, 'theme.wav'), Buffer.concat([header, pcm])); console.log('wrote public/audio/theme.wav');
}
