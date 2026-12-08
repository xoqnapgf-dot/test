import type { AudioSettings, SoundPackId } from '../types/game';

export type SeType = 'tap' | 'crit' | 'flick' | 'cflick' | 'trace' | 'tick' | 'miss';

interface PackBuffers {
  tap: AudioBuffer;
  crit: AudioBuffer;
  flick: AudioBuffer;
  cflick: AudioBuffer;
  trace: AudioBuffer;
  tick: AudioBuffer;
  miss: AudioBuffer;
  holdLoop: AudioBuffer;
}

// Deterministic fast PRNG for crisp reproducible percussion noise synthesis
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 0x100000000) * 2 - 1;
  };
}

function softClip(x: number): number {
  return Math.tanh(x * 1.15) / Math.tanh(1.15);
}

function normalizePeak(chL: Float32Array, chR: Float32Array, target = 0.86) {
  let pk = 0;
  for (let i = 0; i < chL.length; i++) {
    const a = Math.abs(chL[i]);
    const b = Math.abs(chR[i]);
    if (a > pk) pk = a;
    if (b > pk) pk = b;
  }
  if (pk > 1e-5) {
    const g = target / pk;
    for (let i = 0; i < chL.length; i++) {
      chL[i] *= g;
      chR[i] *= g;
    }
  }
}

function createStereoBuffer(ctx: AudioContext, durationSec: number): [AudioBuffer, Float32Array, Float32Array, number] {
  const sr = ctx.sampleRate;
  const len = Math.max(64, Math.floor(sr * durationSec));
  const buf = ctx.createBuffer(2, len, sr);
  return [buf, buf.getChannelData(0), buf.getChannelData(1), sr];
}

// One-pole resonant bandpass helper (simple crisp state-variable filter)
function makeSVF(sr: number) {
  let low = 0;
  let band = 0;
  return (x: number, freq: number, q: number): [number, number, number] => {
    const f = Math.min(0.85, 2 * Math.sin(Math.PI * Math.min(freq, sr * 0.42) / sr));
    const damp = 1 / Math.max(0.5, q);
    low += f * band;
    const high = x - low - damp * band;
    band += f * high;
    return [low, band, high];
  };
}

function synthesizePack(ctx: AudioContext, pack: SoundPackId): PackBuffers {
  const rng = makeRng(pack.split('').reduce((a, c) => a * 131 + c.charCodeAt(0), 7919));

  const buildTap = (): AudioBuffer => {
    const [buf, L, R, sr] = createStereoBuffer(ctx, 0.14);
    const svf = makeSVF(sr);
    for (let i = 0; i < L.length; i++) {
      const t = i / sr;
      const n = rng();
      let sL = 0, sR = 0;
      if (pack === 'prism') {
        // Crystal marimba click + airy sparkle
        const env = Math.exp(-t * 48);
        const body = Math.sin(2 * Math.PI * (740 + 420 * Math.exp(-t * 140)) * t) * Math.exp(-t * 58);
        const glass = Math.sin(2 * Math.PI * 2218 * t) * Math.exp(-t * 72) * 0.45;
        const wood = Math.sin(2 * Math.PI * 220 * Math.exp(-t * 28) * t) * Math.exp(-t * 65) * 0.65;
        const [, bp] = svf(n, 4800, 1.8);
        const click = bp * Math.exp(-t * 220) * 0.6;
        sL = (body * 0.72 + glass + wood + click) * (0.4 + 0.6 * env);
        sR = (body * 0.72 + Math.sin(2 * Math.PI * 2232 * t) * Math.exp(-t * 72) * 0.45 + wood + click) * (0.4 + 0.6 * env);
      } else if (pack === 'sekai') {
        // Classic bright PJSK crisp clap-click
        const pop = Math.sin(2 * Math.PI * (340 + 980 * Math.exp(-t * 260)) * t) * Math.exp(-t * 82);
        const chime = Math.sin(2 * Math.PI * 1760 * t) * Math.exp(-t * 95) * 0.32;
        const [, bp, hp] = svf(n, 3600, 1.3);
        const snap = (bp * 0.8 + hp * 0.45) * (Math.exp(-t * 165) + 0.35 * Math.exp(-Math.max(0, t - 0.008) * 210));
        sL = pop * 0.75 + chime + snap * 0.85;
        sR = pop * 0.75 + chime * 0.96 + snap * 0.82;
      } else if (pack === 'arcade') {
        // Tight mechanical microswitch + sub thump
        const thump = Math.sin(2 * Math.PI * (160 + 620 * Math.exp(-t * 320)) * t) * Math.exp(-t * 90);
        const [, bp] = svf(n, 6200, 2.6);
        const sw1 = bp * Math.exp(-t * 420) * 1.1;
        const sw2 = t > 0.0045 ? bp * Math.exp(-(t - 0.0045) * 380) * 0.55 : 0;
        const ping = Math.sin(2 * Math.PI * 1320 * t) * Math.exp(-t * 140) * 0.25;
        sL = sR = thump * 0.82 + sw1 + sw2 + ping;
      } else if (pack === 'piano') {
        // Warm F-major hammer strike
        const f0 = 698.46; // F5
        const f1 = f0 * 2.001;
        const f2 = f0 * 3.004;
        const env = Math.exp(-t * 28);
        const tone = (Math.sin(2 * Math.PI * f0 * t) + 0.45 * Math.sin(2 * Math.PI * f1 * t) * Math.exp(-t * 16) + 0.18 * Math.sin(2 * Math.PI * f2 * t) * Math.exp(-t * 32)) * env;
        const [lp] = svf(n, 1900, 0.9);
        const felt = lp * Math.exp(-t * 190) * 0.75;
        sL = tone * 0.68 + felt;
        sR = tone * 0.66 + felt * 0.95;
      } else if (pack === 'velvet') {
        // Soft woodblock & warm rim
        const wb = Math.sin(2 * Math.PI * (520 + 180 * Math.exp(-t * 190)) * t) * Math.exp(-t * 62);
        const sub = Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 70) * 0.55;
        const [lp, bp] = svf(n, 2100, 1.4);
        const brush = (lp * 0.4 + bp * 0.5) * Math.exp(-t * 150) * 0.48;
        sL = sR = wb * 0.8 + sub + brush;
      } else {
        // Crisp 8-bit chiptune spark
        const freq = 980 * Math.exp(-t * 24) + 320;
        const sq = Math.sin(2 * Math.PI * freq * t) >= 0 ? 1 : -1;
        const tri = (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * freq * 0.5 * t));
        const env = Math.exp(-t * 68);
        sL = sR = (sq * 0.35 + tri * 0.65) * env;
      }
      L[i] = softClip(sL);
      R[i] = softClip(sR);
    }
    normalizePeak(L, R, 0.84);
    return buf;
  };

  const buildCrit = (): AudioBuffer => {
    const [buf, L, R, sr] = createStereoBuffer(ctx, 0.24);
    const svf = makeSVF(sr);
    for (let i = 0; i < L.length; i++) {
      const t = i / sr;
      const n = rng();
      let sL = 0, sR = 0;
      if (pack === 'prism' || pack === 'sekai') {
        // Punchy layered hit + golden starlight fifth/octave shimmer (F6 + C7)
        const punch = Math.sin(2 * Math.PI * (290 + 1100 * Math.exp(-t * 240)) * t) * Math.exp(-t * 65);
        const bell1L = Math.sin(2 * Math.PI * 1396.9 * t) * Math.exp(-t * 22);
        const bell1R = Math.sin(2 * Math.PI * 1401.5 * t) * Math.exp(-t * 22);
        const bell2L = Math.sin(2 * Math.PI * 2093.0 * t) * Math.exp(-t * 26) * 0.65;
        const bell2R = Math.sin(2 * Math.PI * 2088.0 * t) * Math.exp(-t * 26) * 0.65;
        const sparkle = Math.sin(2 * Math.PI * 3520 * t) * Math.exp(-t * 36) * 0.34;
        const [, bp, hp] = svf(n, pack === 'sekai' ? 5200 : 6800, 1.7);
        const crisp = (bp * 0.65 + hp * 0.5) * Math.exp(-t * 145) * 0.82;
        sL = punch * 0.78 + (bell1L + bell2L + sparkle) * 0.48 + crisp;
        sR = punch * 0.78 + (bell1R + bell2R + sparkle) * 0.48 + crisp * 0.95;
      } else if (pack === 'arcade') {
        const sub = Math.sin(2 * Math.PI * (145 + 780 * Math.exp(-t * 280)) * t) * Math.exp(-t * 65);
        const chordL = (Math.sin(2 * Math.PI * 1396.9 * t) + 0.6 * Math.sin(2 * Math.PI * 2093 * t)) * Math.exp(-t * 32) * 0.42;
        const chordR = (Math.sin(2 * Math.PI * 1403 * t) + 0.6 * Math.sin(2 * Math.PI * 2086 * t)) * Math.exp(-t * 32) * 0.42;
        const [, bp] = svf(n, 7400, 2.2);
        const click = bp * Math.exp(-t * 260) * 1.05;
        sL = sub * 0.88 + chordL + click;
        sR = sub * 0.88 + chordR + click;
      } else if (pack === 'piano') {
        // Golden Fmaj7 shimmer chord
        const freqs = [698.46, 1046.5, 1318.5, 1760.0];
        let cL = 0, cR = 0;
        for (let k = 0; k < freqs.length; k++) {
          const dt = Math.max(0, t - k * 0.004);
          const e = t >= k * 0.004 ? Math.exp(-dt * (16 + k * 4)) : 0;
          cL += Math.sin(2 * Math.PI * freqs[k] * dt) * e * (0.45 - k * 0.07);
          cR += Math.sin(2 * Math.PI * (freqs[k] * 1.0018) * dt) * e * (0.45 - k * 0.07);
        }
        const [lp] = svf(n, 2400, 1.0);
        sL = cL + lp * Math.exp(-t * 150) * 0.55;
        sR = cR + lp * Math.exp(-t * 150) * 0.55;
      } else if (pack === 'velvet') {
        const body = Math.sin(2 * Math.PI * 698.46 * t) * Math.exp(-t * 36) * 0.65;
        const fifth = Math.sin(2 * Math.PI * 1046.5 * t) * Math.exp(-t * 26) * 0.45;
        const sub = Math.sin(2 * Math.PI * 210 * t) * Math.exp(-t * 58) * 0.6;
        const [, bp] = svf(n, 3200, 1.5);
        sL = body + fifth + sub + bp * Math.exp(-t * 130) * 0.45;
        sR = body + fifth * 0.96 + sub + bp * Math.exp(-t * 130) * 0.42;
      } else {
        // Arpeggiated 8-bit gold fanfare blip
        const step = Math.floor(t / 0.022);
        const arp = [698.46, 880, 1046.5, 1396.9, 1760];
        const f = arp[Math.min(step, arp.length - 1)];
        const env = Math.exp(-t * 20);
        const sq = Math.sin(2 * Math.PI * f * t) >= 0 ? 0.4 : -0.4;
        const si = Math.sin(2 * Math.PI * f * 2 * t) * 0.35;
        sL = (sq + si) * env;
        sR = (sq * 0.95 + Math.sin(2 * Math.PI * f * 2.005 * t) * 0.35) * env;
      }
      L[i] = softClip(sL);
      R[i] = softClip(sR);
    }
    normalizePeak(L, R, 0.9);
    return buf;
  };

  const buildFlick = (critical: boolean): AudioBuffer => {
    const dur = critical ? 0.25 : 0.19;
    const [buf, L, R, sr] = createStereoBuffer(ctx, dur);
    const svfL = makeSVF(sr);
    const svfR = makeSVF(sr);
    let phase = 0;
    for (let i = 0; i < L.length; i++) {
      const t = i / sr;
      const u = t / dur;
      const n = rng();
      // Rising airy silk swoosh + bright snap!
      const sweepF = (pack === 'velvet' ? 1400 : 1800) + (critical ? 7200 : 5600) * Math.pow(u, 0.55);
      const [, bpL, hpL] = svfL(n, sweepF, pack === 'sekai' ? 2.4 : 2.0);
      const [, bpR, hpR] = svfR(rng(), sweepF * 1.04, 2.0);
      const swooshEnv = Math.sin(Math.min(1, t / 0.022) * Math.PI * 0.5) * Math.exp(-t * (critical ? 18 : 26));

      const fPitch = (pack === 'chip' ? 520 : 620) * Math.pow(critical ? 3.8 : 3.0, Math.min(1, t * 8.5));
      phase += (2 * Math.PI * fPitch) / sr;
      const tone = (pack === 'chip' ? (Math.sin(phase) >= 0 ? 0.55 : -0.55) : Math.sin(phase)) * Math.exp(-t * (critical ? 24 : 34));

      const snap = Math.sin(2 * Math.PI * (320 + 900 * Math.exp(-t * 240)) * t) * Math.exp(-t * 85) * 0.55;
      const shimmerL = critical ? (Math.sin(2 * Math.PI * 2093 * t) + 0.5 * Math.sin(2 * Math.PI * 2793.8 * t)) * Math.exp(-t * 17) * 0.36 : 0;
      const shimmerR = critical ? (Math.sin(2 * Math.PI * 2101 * t) + 0.5 * Math.sin(2 * Math.PI * 2786 * t)) * Math.exp(-t * 17) * 0.36 : 0;

      const airL = (bpL * 0.85 + hpL * 0.35) * swooshEnv;
      const airR = (bpR * 0.85 + hpR * 0.35) * swooshEnv;
      L[i] = softClip(airL * 0.9 + tone * 0.52 + snap + shimmerL);
      R[i] = softClip(airR * 0.9 + tone * 0.52 + snap + shimmerR);
    }
    normalizePeak(L, R, critical ? 0.9 : 0.84);
    return buf;
  };

  const buildTrace = (): AudioBuffer => {
    const [buf, L, R, sr] = createStereoBuffer(ctx, 0.11);
    const svf = makeSVF(sr);
    for (let i = 0; i < L.length; i++) {
      const t = i / sr;
      const f = pack === 'velvet' ? 1175 : (pack === 'chip' ? 1568 : 1760);
      const pingL = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 52);
      const pingR = Math.sin(2 * Math.PI * (f * 1.006) * t) * Math.exp(-t * 52);
      const over = Math.sin(2 * Math.PI * f * 1.5 * t) * Math.exp(-t * 85) * 0.32;
      const [, bp] = svf(rng(), 5400, 3.0);
      const dust = bp * Math.exp(-t * 180) * 0.38;
      L[i] = softClip((pingL + over) * 0.65 + dust);
      R[i] = softClip((pingR + over) * 0.65 + dust);
    }
    normalizePeak(L, R, 0.72);
    return buf;
  };

  const buildTick = (): AudioBuffer => {
    const [buf, L, R, sr] = createStereoBuffer(ctx, 0.065);
    for (let i = 0; i < L.length; i++) {
      const t = i / sr;
      const f = pack === 'arcade' ? 1980 : (pack === 'velvet' ? 920 : 1480);
      const s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 95) * 0.75 +
                Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 140) * 0.28;
      L[i] = R[i] = softClip(s);
    }
    normalizePeak(L, R, 0.58);
    return buf;
  };

  const buildMiss = (): AudioBuffer => {
    const [buf, L, R, sr] = createStereoBuffer(ctx, 0.14);
    for (let i = 0; i < L.length; i++) {
      const t = i / sr;
      const s = Math.sin(2 * Math.PI * (125 * Math.exp(-t * 8)) * t) * Math.exp(-t * 32) * 0.55;
      L[i] = R[i] = s;
    }
    normalizePeak(L, R, 0.35);
    return buf;
  };

  const buildHoldLoop = (): AudioBuffer => {
    // Seamless 1.0s gentle shimmering sustain bed (zero click at loop boundary)
    const dur = 1.0;
    const [buf, L, R, sr] = createStereoBuffer(ctx, dur);
    for (let i = 0; i < L.length; i++) {
      const t = i / sr;
      // Integer multiples of 1Hz so loop wraps seamlessly!
      const w1 = Math.sin(2 * Math.PI * 523 * t) * 0.25;
      const w2 = Math.sin(2 * Math.PI * 698 * t) * 0.32;
      const w3 = Math.sin(2 * Math.PI * 1047 * t) * 0.18;
      const lfoL = 0.75 + 0.25 * Math.sin(2 * Math.PI * 4 * t);
      const lfoR = 0.75 + 0.25 * Math.cos(2 * Math.PI * 4 * t);
      L[i] = (w1 + w2 + w3) * lfoL * 0.28;
      R[i] = (w1 + w2 + w3) * lfoR * 0.28;
    }
    return buf;
  };

  return {
    tap: buildTap(),
    crit: buildCrit(),
    flick: buildFlick(false),
    cflick: buildFlick(true),
    trace: buildTrace(),
    tick: buildTick(),
    miss: buildMiss(),
    holdLoop: buildHoldLoop(),
  };
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private seGain: GainNode | null = null;
  private eqNode: BiquadFilterNode | null = null;
  private compNode: DynamicsCompressorNode | null = null;
  private cache = new Map<SoundPackId, PackBuffers>();
  private settings: AudioSettings | null = null;

  private holdSrc: AudioBufferSourceNode | null = null;
  private holdGain: GainNode | null = null;
  private holdActiveCount = 0;

  // Anti-clipping polyphony tracker (per-window simultaneous hits)
  private lastBurstTime = 0;
  private burstCount = 0;

  // Real-time stereo level telemetry for Studio VU Meter
  public lastPeak = 0;
  public lastPeakL = 0;
  public lastPeakR = 0;
  public lastPeakTime = 0;

  public sampleStereoLevels(): [number, number] {
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const elapsed = Math.max(0, (now - this.lastPeakTime) / 1000);
    const decay = Math.exp(-elapsed * 8.5);
    const holdFloor = this.holdActiveCount > 0 ? 0.24 : 0;
    return [
      Math.min(1, Math.max(holdFloor, this.lastPeakL * decay)),
      Math.min(1, Math.max(holdFloor, this.lastPeakR * decay)),
    ];
  }

  public unlock(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC({ latencyHint: 'interactive' });
      this.eqNode = this.ctx.createBiquadFilter();
      this.eqNode.type = 'highshelf';
      this.eqNode.frequency.value = 3200;

      this.compNode = this.ctx.createDynamicsCompressor();
      this.compNode.threshold.value = -10;
      this.compNode.knee.value = 14;
      this.compNode.ratio.value = 6;
      this.compNode.attack.value = 0.002;
      this.compNode.release.value = 0.08;

      this.seGain = this.ctx.createGain();
      this.masterGain = this.ctx.createGain();

      this.seGain.connect(this.eqNode);
      this.eqNode.connect(this.compNode);
      this.compNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      if (this.settings) {
        this.applySettings(this.settings);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public applySettings(s: AudioSettings) {
    this.settings = s;
    if (!this.ctx || !this.masterGain || !this.seGain || !this.eqNode) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(s.masterVol, now, 0.015);
    this.seGain.gain.setTargetAtTime(s.seVol, now, 0.015);
    this.eqNode.gain.setTargetAtTime(s.brightnessDb, now, 0.02);
    // Warm current pack buffer asynchronously
    this.getPack(s.pack);
    if (!s.holdLoop && this.holdGain) {
      this.holdGain.gain.setTargetAtTime(0, now, 0.04);
    }
  }

  private getPack(pack: SoundPackId): PackBuffers | null {
    if (!this.ctx) return null;
    let p = this.cache.get(pack);
    if (!p) {
      p = synthesizePack(this.ctx, pack);
      this.cache.set(pack, p);
    }
    return p;
  }

  public prewarm(pack: SoundPackId) {
    const ctx = this.unlock();
    if (!ctx) return;
    this.getPack(pack);
  }

  public playSe(type: SeType, pan = 0, packOverride?: SoundPackId, delaySec = 0) {
    const ctx = this.unlock();
    if (!ctx || !this.seGain || !this.settings) return;
    const s = this.settings;
    if (s.masterVol <= 0.001 || s.seVol <= 0.001) return;

    const pack = this.getPack(packOverride ?? s.pack);
    if (!pack) return;
    const buf = pack[type];

    const now = ctx.currentTime + Math.max(0, delaySec);
    // Smooth energy scaling for 3..6 finger simultaneous chords so chords feel massive without clipping
    if (Math.abs(now - this.lastBurstTime) < 0.014) {
      this.burstCount++;
    } else {
      this.lastBurstTime = now;
      this.burstCount = 1;
    }
    const chordScale = 1 / Math.pow(this.burstCount, 0.42);
    const microStagger = Math.min(0.003, (this.burstCount - 1) * 0.00055);

    let subVol = 1.0;
    if (type === 'tap') subVol = s.tapVol;
    else if (type === 'crit') subVol = s.critVol;
    else if (type === 'flick' || type === 'cflick') subVol = s.flickVol;
    else if (type === 'trace') subVol = s.traceVol;
    else if (type === 'tick') subVol = s.tickVol;
    else if (type === 'miss') subVol = s.tapVol * 0.32;

    if (subVol <= 0.001) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    if (s.pitchSemi !== 0) {
      src.detune.value = s.pitchSemi * 100;
    }
    const gain = ctx.createGain();
    const finalGain = Math.min(1.2, subVol * chordScale);
    gain.gain.value = finalGain;
    const pk = Math.min(1, finalGain * s.seVol * s.masterVol * 1.08);
    const cPan = Math.max(-1, Math.min(1, pan));
    this.lastPeak = pk;
    this.lastPeakL = Math.min(1, pk * (cPan <= 0 ? 1 : 1 - cPan * 0.45));
    this.lastPeakR = Math.min(1, pk * (cPan >= 0 ? 1 : 1 + cPan * 0.45));
    this.lastPeakTime = typeof performance !== 'undefined' ? performance.now() : 0;

    if (typeof ctx.createStereoPanner === 'function' && Math.abs(pan) > 0.02) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.42, Math.min(0.42, pan * 0.42));
      src.connect(panner);
      panner.connect(gain);
    } else {
      src.connect(gain);
    }
    gain.connect(this.seGain);
    src.start(now + microStagger);
  }

  public setActiveHoldCount(count: number) {
    this.holdActiveCount = count;
    if (!this.ctx || !this.seGain || !this.settings) return;
    const want = this.settings.holdLoop && count > 0 && this.settings.tickVol > 0.01;
    const now = this.ctx.currentTime;
    if (want) {
      if (!this.holdSrc) {
        const pack = this.getPack(this.settings.pack);
        if (!pack) return;
        const src = this.ctx.createBufferSource();
        src.buffer = pack.holdLoop;
        src.loop = true;
        const g = this.ctx.createGain();
        g.gain.value = 0;
        src.connect(g);
        g.connect(this.seGain);
        src.start(now);
        this.holdSrc = src;
        this.holdGain = g;
      }
      if (this.holdGain) {
        const target = Math.min(0.28, 0.14 * Math.sqrt(count) * this.settings.tickVol);
        this.holdGain.gain.setTargetAtTime(target, now, 0.03);
      }
    } else if (this.holdGain) {
      this.holdGain.gain.setTargetAtTime(0, now, 0.045);
    }
  }

  public stopHoldLoop() {
    this.holdActiveCount = 0;
    if (this.holdGain && this.ctx) {
      this.holdGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    }
    if (this.holdSrc) {
      try { this.holdSrc.stop(); } catch {}
      this.holdSrc.disconnect();
      this.holdSrc = null;
    }
    if (this.holdGain) {
      this.holdGain.disconnect();
      this.holdGain = null;
    }
  }

  public playUiTone(kind: 'click' | 'start' | 'countdown' | 'go' | 'metronome' | 'result') {
    const ctx = this.unlock();
    if (!ctx || !this.masterGain || !this.settings) return;
    const vol = this.settings.uiVol * 0.35;
    if (vol <= 0.001) return;
    const now = ctx.currentTime;

    const tone = (freq: number, startOffset: number, dur: number, amp: number, type: OscillatorType = 'sine') => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      g.gain.setValueAtTime(0.0001, now + startOffset);
      g.gain.exponentialRampToValueAtTime(amp * vol, now + startOffset + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.01);
    };

    if (kind === 'click') {
      tone(1046.5, 0, 0.055, 0.55, 'triangle');
      tone(1568, 0, 0.04, 0.25, 'sine');
    } else if (kind === 'metronome') {
      tone(1396.9, 0, 0.05, 0.9, 'triangle');
    } else if (kind === 'countdown') {
      tone(698.46, 0, 0.14, 0.65, 'triangle');
    } else if (kind === 'go') {
      tone(1046.5, 0, 0.22, 0.7, 'triangle');
      tone(1396.9, 0.03, 0.28, 0.55, 'sine');
    } else if (kind === 'start') {
      // Bright Fmaj9 glass chime arpeggio
      [523.25, 698.46, 880, 1046.5, 1396.9].forEach((f, idx) => {
        tone(f, idx * 0.045, 0.35, 0.45, 'sine');
      });
    } else if (kind === 'result') {
      [698.46, 880, 1046.5, 1318.5, 1568].forEach((f, idx) => {
        tone(f, idx * 0.07, 0.55, 0.4, 'triangle');
      });
    }
  }

  public playSixFingerDemo(packOverride?: SoundPackId) {
    // 16th 4-finger stairs into a massive 6-finger critical chord + flick!
    const step = 0.082;
    this.playSe('tap', -0.7, packOverride, 0);
    this.playSe('tap', -0.25, packOverride, step);
    this.playSe('tap', 0.25, packOverride, step * 2);
    this.playSe('tap', 0.7, packOverride, step * 3);
    // 6-finger crit chord
    [-0.9, -0.55, -0.2, 0.2, 0.55, 0.9].forEach((p) => {
      this.playSe('crit', p, packOverride, step * 4.5);
    });
    // twin flick finish
    this.playSe('cflick', -0.6, packOverride, step * 6.5);
    this.playSe('cflick', 0.6, packOverride, step * 6.5);
  }

  public getHoldActiveCount() {
    return this.holdActiveCount;
  }
}

export const soundEngine = new SoundEngine();
