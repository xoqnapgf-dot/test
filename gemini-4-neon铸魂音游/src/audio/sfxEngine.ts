import type { GameSettings, SfxPackId } from '../state/settings';

export type SfxKind =
  | 'tapPerfect'
  | 'tapGreat'
  | 'tapGood'
  | 'trace'
  | 'critTap'
  | 'flick'
  | 'critFlick'
  | 'tick'
  | 'slideEnd'
  | 'uiClick'
  | 'uiConfirm'
  | 'metronome';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function softClip(x: number): number {
  return Math.tanh(x * 1.15) / Math.tanh(1.15);
}

/**
 * Pure offline PCM synthesizer for all 6 bespoke sound packs.
 * Capped safely <= 0.80 (-1.94 dBFS) with smooth 2ms fade-out tail to guarantee zero clipping.
 */
export function synthesizeSfxPcm(pack: SfxPackId, kind: SfxKind, sr = 44100): Float32Array {
  const rand = mulberry32(pack.charCodeAt(0) * 1337 + pack.charCodeAt(1) * 53 + kind.charCodeAt(0) * 97 + kind.length * 31);
  const durMap: Record<SfxKind, number> = {
    tapPerfect: 0.145,
    tapGreat: 0.12,
    tapGood: 0.10,
    trace: 0.11,
    critTap: 0.27,
    flick: 0.22,
    critFlick: 0.29,
    tick: 0.065,
    slideEnd: 0.135,
    uiClick: 0.06,
    uiConfirm: 0.24,
    metronome: 0.085,
  };
  const dur = durMap[kind];
  const len = Math.floor(sr * dur);
  const out = new Float32Array(len);

  let lp = 0;
  let hp = 0;
  let prevNoise = 0;
  const noise = (cutoff: number, highpass = 0) => {
    const w = rand() * 2 - 1;
    lp += cutoff * (w - lp);
    if (highpass > 0) {
      hp = highpass * (hp + lp - prevNoise);
      prevNoise = lp;
      return hp;
    }
    return lp;
  };

  if (kind === 'metronome') {
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const env = Math.exp(-t * 62);
      // Warm antique wooden metronome tock
      out[i] =
        (Math.sin(2 * Math.PI * 1140 * t) * 0.65 +
          Math.sin(2 * Math.PI * 2280 * t) * 0.26 +
          Math.sin(2 * Math.PI * 570 * t) * 0.22) *
          env +
        Math.exp(-t * 280) * noise(0.6) * 0.28;
    }
    return normalizeSafe(out, 0.76);
  }
  if (kind === 'uiClick') {
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const env = Math.exp(-t * 88);
      // Soft brass watch-crown detent click
      out[i] =
        (Math.sin(2 * Math.PI * 920 * t) * 0.5 + Math.sin(2 * Math.PI * 1840 * t) * 0.25) * env +
        Math.exp(-t * 310) * noise(0.45) * 0.22;
    }
    return normalizeSafe(out, 0.48);
  }
  if (kind === 'uiConfirm') {
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      // B♭ minor warm fifth harp flourish
      const e1 = Math.exp(-t * 14);
      const e2 = t > 0.042 ? Math.exp(-(t - 0.042) * 12) : 0;
      out[i] =
        (Math.sin(2 * Math.PI * 466.16 * t) * 0.45 + Math.sin(2 * Math.PI * 932.33 * t) * 0.22) * e1 +
        (Math.sin(2 * Math.PI * 698.46 * t) * 0.45 + Math.sin(2 * Math.PI * 1396.91 * t) * 0.20) * e2;
    }
    return normalizeSafe(out, 0.60);
  }

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const attack = Math.min(1, t / 0.0018);
    let s = 0;

    if (pack === 'prism') {
      if (kind === 'tapPerfect' || kind === 'slideEnd') {
        const f0 = kind === 'slideEnd' ? 1174.66 : 1046.5;
        const body = Math.sin(2 * Math.PI * (240 + 420 * Math.exp(-t * 90)) * t) * Math.exp(-t * 52) * 0.55;
        const bell = (Math.sin(2 * Math.PI * f0 * t) * 0.45 + Math.sin(2 * Math.PI * f0 * 2.01 * t) * 0.24 + Math.sin(2 * Math.PI * f0 * 3.0 * t) * 0.12) * Math.exp(-t * 38);
        const snap = noise(0.75, 0.65) * Math.exp(-t * 160) * 0.55;
        s = body + bell + snap;
      } else if (kind === 'trace') {
        s = (Math.sin(2 * Math.PI * 1864.66 * t) * 0.48 + Math.sin(2 * Math.PI * 2793.83 * t) * 0.26) * Math.exp(-t * 48) + noise(0.85, 0.8) * Math.exp(-t * 210) * 0.18;
      } else if (kind === 'tapGreat') {
        s = Math.sin(2 * Math.PI * (210 + 260 * Math.exp(-t * 85)) * t) * Math.exp(-t * 55) * 0.5 + Math.sin(2 * Math.PI * 784 * t) * Math.exp(-t * 42) * 0.38;
      } else if (kind === 'tapGood') {
        s = Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 60) * 0.45 + noise(0.35) * Math.exp(-t * 140) * 0.22;
      } else if (kind === 'critTap') {
        const sub = Math.sin(2 * Math.PI * (165 + 480 * Math.exp(-t * 75)) * t) * Math.exp(-t * 32) * 0.62;
        const shimmer = (Math.sin(2 * Math.PI * 932.33 * t) * 0.36 + Math.sin(2 * Math.PI * 1396.91 * t) * 0.28 + Math.sin(2 * Math.PI * 1864.66 * t) * 0.24 + Math.sin(2 * Math.PI * 2793.83 * t) * 0.14) * Math.exp(-t * 15);
        s = sub + shimmer + noise(0.85, 0.72) * Math.exp(-t * 110) * 0.48;
      } else if (kind === 'flick') {
        const freq = 620 + 2400 * (1 - Math.exp(-t * 22));
        s = Math.sin(2 * Math.PI * freq * t * 0.72) * Math.exp(-t * 18) * 0.45 + Math.sin(2 * Math.PI * 2217.46 * t) * Math.exp(-t * 22) * 0.24 + noise(0.88, 0.82) * Math.exp(-t * 16) * 0.72;
      } else if (kind === 'critFlick') {
        const freq = 740 + 3100 * (1 - Math.exp(-t * 20));
        const chord = (Math.sin(2 * Math.PI * 1396.91 * t) * 0.3 + Math.sin(2 * Math.PI * 1864.66 * t) * 0.28 + Math.sin(2 * Math.PI * 2349.32 * t) * 0.2) * Math.exp(-t * 12);
        s = Math.sin(2 * Math.PI * freq * t * 0.68) * Math.exp(-t * 14) * 0.42 + chord + noise(0.92, 0.84) * Math.exp(-t * 14) * 0.72 + Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 42) * 0.45;
      } else if (kind === 'tick') {
        s = (Math.sin(2 * Math.PI * 1760 * t) * 0.45 + Math.sin(2 * Math.PI * 2637 * t) * 0.25) * Math.exp(-t * 78);
      }
    } else if (pack === 'harp') {
      // NEW: DEEMO-inspired antique salon felt-piano + harp harmonics tuned to B♭ Minor!
      if (kind === 'tapPerfect' || kind === 'slideEnd') {
        const f = kind === 'slideEnd' ? 698.46 : 466.16; // B♭4 / F5
        const felt = noise(0.45) * Math.exp(-t * 140) * 0.34;
        const stringBody =
          (Math.sin(2 * Math.PI * f * t) * 0.56 +
            Math.sin(2 * Math.PI * f * 2 * t) * 0.32 * Math.exp(-t * 12) +
            Math.sin(2 * Math.PI * f * 3 * t) * 0.18 * Math.exp(-t * 22) +
            Math.sin(2 * Math.PI * f * 4 * t) * 0.08 * Math.exp(-t * 36)) *
          Math.exp(-t * 20);
        s = stringBody + felt;
      } else if (kind === 'trace') {
        // Delicate plucked harp dewdrop (D♭6)
        s = (Math.sin(2 * Math.PI * 1108.73 * t) * 0.55 + Math.sin(2 * Math.PI * 2217.46 * t) * 0.28) * Math.exp(-t * 34);
      } else if (kind === 'tapGreat') {
        s = (Math.sin(2 * Math.PI * 415.3 * t) * 0.52 + Math.sin(2 * Math.PI * 830.6 * t) * 0.22) * Math.exp(-t * 24) + noise(0.35) * Math.exp(-t * 150) * 0.2;
      } else if (kind === 'tapGood') {
        s = Math.sin(2 * Math.PI * 349.23 * t) * Math.exp(-t * 32) * 0.48;
      } else if (kind === 'critTap') {
        // Grand B♭ minor octave + fifth salon piano chord
        const freqs = [466.16, 698.46, 932.33, 1396.91];
        let p = 0;
        for (let k = 0; k < freqs.length; k++) {
          const dt = t - k * 0.0025;
          if (dt > 0) p += (Math.sin(2 * Math.PI * freqs[k] * dt) * 0.36 + Math.sin(2 * Math.PI * freqs[k] * 2 * dt) * 0.14) * Math.exp(-dt * 11.5);
        }
        s = p + noise(0.55) * Math.exp(-t * 110) * 0.35;
      } else if (kind === 'flick' || kind === 'critFlick') {
        // Rapid upward harp glissando across B♭ minor pentatonic!
        const notes = kind === 'critFlick' ? [554.37, 698.46, 932.33, 1108.73, 1396.91, 1864.66] : [698.46, 932.33, 1108.73, 1396.91];
        let g = 0;
        for (let k = 0; k < notes.length; k++) {
          const dt = t - k * 0.015;
          if (dt > 0) g += (Math.sin(2 * Math.PI * notes[k] * dt) * 0.42 + Math.sin(2 * Math.PI * notes[k] * 2 * dt) * 0.16) * Math.exp(-dt * 18);
        }
        s = g + noise(0.75, 0.7) * Math.exp(-t * 18) * 0.25;
      } else if (kind === 'tick') {
        s = Math.sin(2 * Math.PI * 1396.91 * t) * Math.exp(-t * 68) * 0.46;
      }
    } else if (pack === 'forge') {
      if (kind === 'tapPerfect' || kind === 'slideEnd') {
        const thud = Math.sin(2 * Math.PI * (140 + 320 * Math.exp(-t * 95)) * t) * Math.exp(-t * 44) * 0.65;
        const anvil = (Math.sin(2 * Math.PI * 740 * t) * 0.35 + Math.sin(2 * Math.PI * 1192 * t) * 0.28 + Math.sin(2 * Math.PI * 1875 * t) * 0.16) * Math.exp(-t * 36);
        s = thud + anvil + noise(0.65, 0.55) * Math.exp(-t * 130) * 0.45;
      } else if (kind === 'trace') {
        s = (Math.sin(2 * Math.PI * 1480 * t) * 0.35 + Math.sin(2 * Math.PI * 2380 * t) * 0.28) * Math.exp(-t * 58);
      } else if (kind === 'tapGreat') {
        s = Math.sin(2 * Math.PI * (125 + 180 * Math.exp(-t * 80)) * t) * Math.exp(-t * 46) * 0.6 + Math.sin(2 * Math.PI * 610 * t) * Math.exp(-t * 42) * 0.28;
      } else if (kind === 'tapGood') {
        s = Math.sin(2 * Math.PI * 115 * t) * Math.exp(-t * 50) * 0.55 + noise(0.3) * Math.exp(-t * 120) * 0.25;
      } else if (kind === 'critTap') {
        const boom = Math.sin(2 * Math.PI * (110 + 380 * Math.exp(-t * 68)) * t) * Math.exp(-t * 24) * 0.72;
        const bell = (Math.sin(2 * Math.PI * 466.16 * t) * 0.36 + Math.sin(2 * Math.PI * 932.33 * t) * 0.28 + Math.sin(2 * Math.PI * 1412 * t) * 0.22 + Math.sin(2 * Math.PI * 2245 * t) * 0.15) * Math.exp(-t * 12.5);
        s = boom + bell + noise(0.8, 0.62) * Math.exp(-t * 90) * 0.45;
      } else if (kind === 'flick' || kind === 'critFlick') {
        const steam = noise(0.92, 0.78) * Math.exp(-t * (kind === 'critFlick' ? 11 : 15)) * 0.85;
        const blade = Math.sin(2 * Math.PI * (520 + 1800 * t * 6) * t) * Math.exp(-t * 19) * 0.35;
        s = steam + blade + (kind === 'critFlick' ? Math.sin(2 * Math.PI * 1396.9 * t) * Math.exp(-t * 11) * 0.34 : 0);
      } else if (kind === 'tick') {
        s = (Math.sin(2 * Math.PI * 1320 * t) * 0.35 + Math.sin(2 * Math.PI * 2140 * t) * 0.28) * Math.exp(-t * 82);
      }
    } else if (pack === 'frost') {
      if (kind === 'tapPerfect' || kind === 'slideEnd') {
        const f = kind === 'slideEnd' ? 1396.91 : 1174.66;
        const glass = (Math.sin(2 * Math.PI * f * t) * 0.48 + Math.sin(2 * Math.PI * f * 2.0 * t) * 0.28 + Math.sin(2 * Math.PI * f * 4.02 * t) * 0.12) * Math.exp(-t * 32);
        s = glass + Math.sin(2 * Math.PI * 310 * t) * Math.exp(-t * 68) * 0.38 + noise(0.88, 0.84) * Math.exp(-t * 190) * 0.35;
      } else if (kind === 'trace') {
        s = (Math.sin(2 * Math.PI * 2793.83 * t) * 0.42 + Math.sin(2 * Math.PI * 1864.66 * t) * 0.3) * Math.exp(-t * 42);
      } else if (kind === 'tapGreat') {
        s = (Math.sin(2 * Math.PI * 932.33 * t) * 0.45 + Math.sin(2 * Math.PI * 1864.66 * t) * 0.2) * Math.exp(-t * 38);
      } else if (kind === 'tapGood') {
        s = Math.sin(2 * Math.PI * 698.46 * t) * Math.exp(-t * 48) * 0.42;
      } else if (kind === 'critTap') {
        const notes = [932.33, 1108.73, 1396.91, 1864.66];
        let ch = 0;
        for (let k = 0; k < notes.length; k++) {
          const dt = t - k * 0.004;
          if (dt > 0) ch += Math.sin(2 * Math.PI * notes[k] * dt) * Math.exp(-dt * 12.5) * 0.28;
        }
        s = ch + Math.sin(2 * Math.PI * 233.08 * t) * Math.exp(-t * 36) * 0.45;
      } else if (kind === 'flick' || kind === 'critFlick') {
        s = noise(0.96, 0.88) * Math.exp(-t * 14) * 0.78 + (Math.sin(2 * Math.PI * 2793.83 * t) * 0.28 + Math.sin(2 * Math.PI * 3729.31 * t) * 0.2) * Math.exp(-t * 15) + (kind === 'critFlick' ? Math.sin(2 * Math.PI * 1396.91 * t) * Math.exp(-t * 11) * 0.34 : 0);
      } else if (kind === 'tick') {
        s = Math.sin(2 * Math.PI * 2217.46 * t) * Math.exp(-t * 85) * 0.5;
      }
    } else if (pack === 'clockwork') {
      if (kind === 'tapPerfect' || kind === 'slideEnd') {
        const keyClick = noise(0.82, 0.58) * Math.exp(-t * 185) * 0.72;
        const mech = (Math.sin(2 * Math.PI * 520 * t) * 0.45 + Math.sin(2 * Math.PI * 1680 * t) * 0.32) * Math.exp(-t * 65);
        const rebound = t > 0.018 ? noise(0.7, 0.65) * Math.exp(-(t - 0.018) * 240) * 0.25 : 0;
        s = keyClick + mech + rebound;
      } else if (kind === 'trace') {
        s = (Math.sin(2 * Math.PI * 2800 * t) * 0.35 + noise(0.85, 0.78) * 0.42) * Math.exp(-t * 115);
      } else if (kind === 'tapGreat') {
        s = noise(0.6, 0.5) * Math.exp(-t * 170) * 0.55 + Math.sin(2 * Math.PI * 420 * t) * Math.exp(-t * 68) * 0.35;
      } else if (kind === 'tapGood') {
        s = noise(0.4) * Math.exp(-t * 160) * 0.45;
      } else if (kind === 'critTap') {
        const ding = (Math.sin(2 * Math.PI * 2093 * t) * 0.45 + Math.sin(2 * Math.PI * 4186 * t) * 0.2 + Math.sin(2 * Math.PI * 6215 * t) * 0.1) * Math.exp(-t * 13);
        s = ding + noise(0.8, 0.55) * Math.exp(-t * 140) * 0.58 + Math.sin(2 * Math.PI * 280 * t) * Math.exp(-t * 48) * 0.42;
      } else if (kind === 'flick' || kind === 'critFlick') {
        let zip = 0;
        for (let k = 0; k < 5; k++) {
          const dt = t - k * 0.018;
          if (dt > 0) zip += Math.sin(2 * Math.PI * (1400 + k * 280) * dt) * Math.exp(-dt * 120) * 0.45;
        }
        s = zip + noise(0.85, 0.72) * Math.exp(-t * 18) * 0.38 + (kind === 'critFlick' ? Math.sin(2 * Math.PI * 2489 * t) * Math.exp(-t * 12) * 0.35 : 0);
      } else if (kind === 'tick') {
        s = (Math.sin(2 * Math.PI * 2400 * t) * 0.3 + noise(0.85, 0.75) * 0.4) * Math.exp(-t * 140);
      }
    } else {
      // arcade woodblock & rimshot
      if (kind === 'tapPerfect' || kind === 'slideEnd') {
        s = (Math.sin(2 * Math.PI * 820 * t) * 0.55 + Math.sin(2 * Math.PI * 1640 * t) * 0.25) * Math.exp(-t * 72) + Math.sin(2 * Math.PI * (260 + 220 * Math.exp(-t * 140)) * t) * Math.exp(-t * 82) * 0.55 + noise(0.75, 0.5) * Math.exp(-t * 230) * 0.48;
      } else if (kind === 'trace') {
        s = Math.sin(2 * Math.PI * 1380 * t) * Math.exp(-t * 95) * 0.52 + noise(0.75, 0.65) * Math.exp(-t * 210) * 0.22;
      } else if (kind === 'tapGreat') {
        s = Math.sin(2 * Math.PI * 620 * t) * Math.exp(-t * 78) * 0.55 + noise(0.5) * Math.exp(-t * 200) * 0.3;
      } else if (kind === 'tapGood') {
        s = Math.sin(2 * Math.PI * 380 * t) * Math.exp(-t * 82) * 0.48;
      } else if (kind === 'critTap') {
        let clap = 0;
        for (let k = 0; k < 3; k++) {
          const dt = t - k * 0.008;
          if (dt > 0) clap += noise(0.82, 0.62) * Math.exp(-dt * 65) * 0.38;
        }
        s = clap + Math.sin(2 * Math.PI * (195 + 360 * Math.exp(-t * 110)) * t) * Math.exp(-t * 42) * 0.62 + Math.sin(2 * Math.PI * 1568 * t) * Math.exp(-t * 32) * 0.28;
      } else if (kind === 'flick' || kind === 'critFlick') {
        s = noise(0.92, 0.80) * Math.exp(-t * 22) * 0.75 + Math.sin(2 * Math.PI * (900 + 2200 * (1 - Math.exp(-t * 35))) * t * 0.65) * Math.exp(-t * 26) * 0.45 + (kind === 'critFlick' ? Math.sin(2 * Math.PI * 2093 * t) * Math.exp(-t * 18) * 0.32 : 0);
      } else if (kind === 'tick') {
        s = Math.sin(2 * Math.PI * 1480 * t) * Math.exp(-t * 115) * 0.48;
      }
    }

    out[i] = softClip(s * attack);
  }

  return normalizeSafe(
    out,
    kind.startsWith('crit') ? 0.80 : kind === 'tick' ? 0.46 : kind === 'trace' ? 0.56 : 0.72
  );
}

function normalizeSafe(buf: Float32Array, targetPeak: number): Float32Array {
  let peak = 0;
  for (let i = 0; i < buf.length; i++) {
    const a = Math.abs(buf[i]);
    if (a > peak) peak = a;
  }
  if (peak > 1e-6) {
    const scale = targetPeak / peak;
    for (let i = 0; i < buf.length; i++) buf[i] *= scale;
  }
  const tail = Math.min(88, Math.floor(buf.length * 0.1));
  for (let i = 0; i < tail; i++) buf[buf.length - 1 - i] *= i / tail;
  return buf;
}

export function getPackPreviewWave(pack: SfxPackId, kind: SfxKind, bars = 40): number[] {
  const pcm = synthesizeSfxPcm(pack, kind, 22050);
  const step = Math.max(1, Math.floor(pcm.length / bars));
  const out: number[] = [];
  for (let b = 0; b < bars; b++) {
    let mx = 0;
    const end = Math.min(pcm.length, (b + 1) * step);
    for (let i = b * step; i < end; i++) {
      const a = Math.abs(pcm[i]);
      if (a > mx) mx = a;
    }
    out.push(Number(Math.min(1, mx / 0.8).toFixed(3)));
  }
  return out;
}

class SfxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private cache = new Map<string, AudioBuffer>();
  private slideOsc: OscillatorNode | null = null;
  private slideOsc2: OscillatorNode | null = null;
  private slideFilter: BiquadFilterNode | null = null;
  private slideGain: GainNode | null = null;
  private slideActive = false;
  private lastPlayed = new Map<string, number>();

  public ensureUnlocked(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC({ latencyHint: 'interactive' });
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -8;
        this.compressor.knee.value = 12;
        this.compressor.ratio.value = 8;
        this.compressor.attack.value = 0.002;
        this.compressor.release.value = 0.08;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.92;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.72;

        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public prewarmPack(pack: SfxPackId): void {
    const ctx = this.ensureUnlocked();
    if (!ctx) return;
    const kinds: SfxKind[] = [
      'tapPerfect', 'tapGreat', 'tapGood', 'trace', 'critTap',
      'flick', 'critFlick', 'tick', 'slideEnd',
      'uiClick', 'uiConfirm', 'metronome',
    ];
    for (const k of kinds) this.getBuffer(ctx, pack, k);
  }

  private getBuffer(ctx: AudioContext, pack: SfxPackId, kind: SfxKind): AudioBuffer {
    const key = `${pack}:${kind}`;
    const hit = this.cache.get(key);
    if (hit) return hit;
    const pcm = synthesizeSfxPcm(pack, kind, ctx.sampleRate);
    const buf = ctx.createBuffer(1, pcm.length, ctx.sampleRate);
    buf.getChannelData(0).set(pcm);
    this.cache.set(key, buf);
    return buf;
  }

  public play(kind: SfxKind, settings: GameSettings, overridePack?: SfxPackId, semitoneOffset = 0): void {
    const ctx = this.ensureUnlocked();
    if (!ctx || !this.masterGain) return;

    let vol = 0.7;
    if (kind === 'tapPerfect' || kind === 'tapGreat' || kind === 'tapGood' || kind === 'trace') vol = settings.tapVolume;
    else if (kind === 'critTap') vol = settings.criticalVolume;
    else if (kind === 'flick') vol = settings.flickVolume;
    else if (kind === 'critFlick') vol = Math.max(settings.flickVolume, settings.criticalVolume);
    else if (kind === 'tick' || kind === 'slideEnd') vol = settings.slideVolume;
    else if (kind === 'uiClick' || kind === 'uiConfirm') vol = settings.uiVolume;
    else if (kind === 'metronome') vol = Math.max(0.58, settings.tapVolume);

    if (vol <= 0.005) return;

    const now = ctx.currentTime;
    const last = this.lastPlayed.get(kind) ?? -1;
    let chordScale = 1.0;
    if (now - last < 0.012) {
      chordScale = 0.42;
      if (now - last < 0.004 && kind === 'tick') return;
    }
    this.lastPlayed.set(kind, now);

    const pack = overridePack ?? settings.sfxPack;
    const buf = this.getBuffer(ctx, pack, kind);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    if (kind !== 'uiClick' && kind !== 'uiConfirm' && kind !== 'metronome') {
      src.playbackRate.value = Math.pow(2, (settings.sfxPitch + semitoneOffset) / 12);
    }

    const g = ctx.createGain();
    g.gain.value =
      vol *
      chordScale *
      (kind === 'tapGreat' ? 0.85 : kind === 'tapGood' ? 0.65 : kind === 'trace' ? 0.78 : 1.0);
    src.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  public setSlideHoldActive(count: number, hasCritical: boolean, settings: GameSettings): void {
    const want = count > 0 && settings.slideLoopEnabled && settings.slideVolume > 0.02;
    if (!want) {
      if (this.slideActive && this.ctx && this.slideGain) {
        this.slideGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.025);
        this.slideActive = false;
      }
      return;
    }
    const ctx = this.ensureUnlocked();
    if (!ctx || !this.masterGain) return;

    if (!this.slideOsc || !this.slideGain || !this.slideFilter || !this.slideOsc2) {
      this.slideOsc = ctx.createOscillator();
      this.slideOsc2 = ctx.createOscillator();
      this.slideFilter = ctx.createBiquadFilter();
      this.slideGain = ctx.createGain();

      this.slideOsc.type = 'triangle';
      this.slideOsc2.type = 'sine';
      this.slideFilter.type = 'bandpass';
      this.slideFilter.Q.value = 2.4;
      this.slideGain.gain.value = 0.0001;

      this.slideOsc.connect(this.slideFilter);
      this.slideOsc2.connect(this.slideFilter);
      this.slideFilter.connect(this.slideGain);
      this.slideGain.connect(this.masterGain);

      this.slideOsc.start();
      this.slideOsc2.start();
    }

    const pitchMul = Math.pow(2, settings.sfxPitch / 12);
    const baseFreq =
      settings.sfxPack === 'forge' ? 233.08 :
      settings.sfxPack === 'harp' ? 466.16 :
      settings.sfxPack === 'frost' ? 698.46 :
      settings.sfxPack === 'clockwork' ? 466.16 :
      587.33;

    const now = ctx.currentTime;
    this.slideOsc.frequency.setTargetAtTime(baseFreq * pitchMul, now, 0.03);
    this.slideOsc2.frequency.setTargetAtTime(baseFreq * (hasCritical ? 1.5 : 1.004) * pitchMul, now, 0.03);
    this.slideFilter.frequency.setTargetAtTime(hasCritical ? 2100 : 1450, now, 0.04);
    const level = Math.min(0.105, settings.slideVolume * 0.065 * (1 + Math.min(2, count - 1) * 0.2));
    this.slideGain.gain.setTargetAtTime(level, now, 0.02);
    this.slideActive = true;
  }

  public silenceAll(): void {
    if (this.ctx && this.slideGain) {
      this.slideGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.015);
      this.slideActive = false;
    }
  }
}

export const sfxEngine = new SfxEngine();
