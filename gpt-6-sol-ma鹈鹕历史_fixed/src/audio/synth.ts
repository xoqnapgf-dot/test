import { hash } from '../kit/draw';

type AudioGraph = AudioContext | OfflineAudioContext;
export type Timbre =
  | 'voice' | 'harp' | 'bell' | 'pipa' | 'guqin' | 'flute' | 'ocarina'
  | 'sitar' | 'xiao' | 'gamelan' | 'shamisen' | 'strings' | 'organ'
  | 'piano' | 'sine' | 'chipA' | 'chipB' | 'triangle' | 'chime' | 'synth';

interface Spectrum { partials: number[]; attack: number; release: number; decay: number; cutoff: number; }

const VOICES: Record<Timbre, Spectrum> = {
  voice: { partials: [1, 0.19, 0.3, 0.16, 0.11], attack: 0.095, release: 0.25, decay: 0, cutoff: 2700 },
  harp: { partials: [1, 0.38, 0.2, 0.08, 0.03], attack: 0.008, release: 0.1, decay: 2.1, cutoff: 6800 },
  bell: { partials: [1, 0.12, 0.22, 0.15, 0.09, 0.09], attack: 0.004, release: 0.18, decay: 1.7, cutoff: 8800 },
  pipa: { partials: [1, 0.52, 0.28, 0.19, 0.1, 0.05], attack: 0.004, release: 0.08, decay: 2.7, cutoff: 5700 },
  guqin: { partials: [1, 0.42, 0.15, 0.09, 0.04], attack: 0.012, release: 0.15, decay: 1.25, cutoff: 2700 },
  flute: { partials: [1, 0.13, 0.05, 0.025], attack: 0.045, release: 0.16, decay: 0, cutoff: 4300 },
  ocarina: { partials: [1, 0.03, 0.14, 0.02], attack: 0.035, release: 0.16, decay: 0, cutoff: 3000 },
  sitar: { partials: [1, 0.61, 0.4, 0.24, 0.15, 0.08], attack: 0.004, release: 0.18, decay: 2.3, cutoff: 6200 },
  xiao: { partials: [1, 0.18, 0.035, 0.015], attack: 0.09, release: 0.28, decay: 0, cutoff: 2400 },
  gamelan: { partials: [1, 0.17, 0.21, 0.08, 0.09], attack: 0.004, release: 0.2, decay: 1.2, cutoff: 6700 },
  shamisen: { partials: [1, 0.65, 0.34, 0.14, 0.12], attack: 0.004, release: 0.08, decay: 2.9, cutoff: 5300 },
  strings: { partials: [1, 0.58, 0.31, 0.21, 0.12, 0.07], attack: 0.12, release: 0.35, decay: 0, cutoff: 4200 },
  organ: { partials: [1, 0.35, 0.24, 0.07, 0.1], attack: 0.06, release: 0.38, decay: 0, cutoff: 4800 },
  piano: { partials: [1, 0.38, 0.19, 0.085, 0.06], attack: 0.005, release: 0.15, decay: 1.1, cutoff: 6400 },
  sine: { partials: [1, 0.05], attack: 0.009, release: 0.12, decay: 0, cutoff: 6500 },
  chipA: { partials: [1, 0, 0.32, 0, 0.2, 0, 0.14], attack: 0.002, release: 0.008, decay: 0, cutoff: 11000 },
  chipB: { partials: [1, 0.12, 0.28, 0.09, 0.14, 0.08], attack: 0.002, release: 0.008, decay: 0, cutoff: 11000 },
  triangle: { partials: [1, 0, 0.1, 0, 0.04], attack: 0.005, release: 0.03, decay: 0, cutoff: 5500 },
  chime: { partials: [1, 0.19, 0.24, 0.05, 0.08], attack: 0.002, release: 0.22, decay: 1.3, cutoff: 8500 },
  synth: { partials: [1, 0.29, 0.11, 0.13, 0.04], attack: 0.03, release: 0.27, decay: 0, cutoff: 5100 },
};

const waveCache = new WeakMap<AudioGraph, Map<string, PeriodicWave>>();
const noiseCache = new WeakMap<AudioGraph, AudioBuffer>();

export const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function wave(ctx: AudioGraph, type: Timbre): PeriodicWave {
  let group = waveCache.get(ctx);
  if (!group) { group = new Map(); waveCache.set(ctx, group); }
  let result = group.get(type);
  if (!result) {
    const spectrum = VOICES[type].partials;
    const real = new Float32Array(spectrum.length + 1);
    const imag = new Float32Array(spectrum.length + 1);
    for (let i = 0; i < spectrum.length; i++) imag[i + 1] = spectrum[i];
    result = ctx.createPeriodicWave(real, imag);
    group.set(type, result);
  }
  return result;
}

function noise(ctx: AudioGraph): AudioBuffer {
  let result = noiseCache.get(ctx);
  if (!result) {
    result = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.55), ctx.sampleRate);
    const data = result.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = hash(i * 71 + 819) * 2 - 1;
    noiseCache.set(ctx, result);
  }
  return result;
}

export function note(
  ctx: AudioGraph, output: AudioNode, start: number, duration: number,
  midi: number, type: Timbre, gainLevel: number, detune = 0,
) {
  if (start < 0) return;
  const spec = VOICES[type];
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(wave(ctx, type));
  osc.frequency.setValueAtTime(frequency(midi), start);
  osc.detune.value = detune;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = spec.cutoff;
  const amp = ctx.createGain();
  const attack = Math.min(spec.attack, duration * 0.3);
  const end = Math.min(137.08, start + duration + spec.release);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.linearRampToValueAtTime(Math.max(0.0002, gainLevel), start + attack);
  if (spec.decay) {
    const decayEnd = Math.min(end - 0.005, start + Math.max(0.15, duration + spec.release));
    amp.gain.exponentialRampToValueAtTime(0.0001, decayEnd);
  } else {
    amp.gain.setValueAtTime(Math.max(0.0002, gainLevel * 0.79), Math.max(start + attack + 0.001, start + duration * 0.72));
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
  }
  osc.connect(filter).connect(amp).connect(output);
  osc.start(start); osc.stop(end + 0.01);
}

export type Drum = 'kick' | 'hand' | 'wood' | 'snare' | 'hat' | 'gong' | 'chain' | 'ring';

export function drum(ctx: AudioGraph, output: AudioNode, at: number, kind: Drum, gainLevel = 0.08) {
  if (at >= 137) return;
  if (kind === 'ring') {
    note(ctx, output, at, 0.65, 91, 'chime', gainLevel * 0.75);
    note(ctx, output, at, 0.74, 103, 'sine', gainLevel * 0.43);
    return;
  }
  if (kind === 'gong') {
    note(ctx, output, at, 1.0, 49, 'gamelan', gainLevel * 1.3);
    note(ctx, output, at + 0.018, 0.9, 51, 'sine', gainLevel * 0.54);
    return;
  }
  if (kind === 'kick') {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, at);
    osc.frequency.exponentialRampToValueAtTime(46, at + 0.14);
    amp.gain.setValueAtTime(gainLevel, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.23);
    osc.connect(amp).connect(output);
    osc.start(at); osc.stop(at + 0.24);
    return;
  }
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = kind === 'hat' || kind === 'chain' ? 'highpass' : 'bandpass';
  filter.frequency.value = {
    hand: 350, wood: 730, snare: 1450, hat: 6400, chain: 3600,
  }[kind];
  filter.Q.value = kind === 'hand' ? 0.7 : 1.1;
  const amp = ctx.createGain();
  const length = { hand: 0.21, wood: 0.115, snare: 0.16, hat: 0.068, chain: 0.095 }[kind];
  amp.gain.setValueAtTime(gainLevel, at);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  src.connect(filter).connect(amp).connect(output);
  src.start(at, (at * 0.133) % 0.2); src.stop(at + length + 0.01);
}

export function fmNote(
  ctx: AudioGraph, output: AudioNode, at: number, duration: number,
  midi: number, level: number, kind: 'epiano' | 'sax', previousMidi?: number,
) {
  const fundamental = frequency(midi);
  const carrier = ctx.createOscillator();
  const modulator = ctx.createOscillator();
  const modulation = ctx.createGain();
  const amp = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();
  carrier.type = kind === 'epiano' ? 'sine' : 'triangle';
  modulator.type = 'sine';
  modulator.frequency.value = fundamental * (kind === 'epiano' ? 2 : 1.003);
  modulation.gain.setValueAtTime(fundamental * (kind === 'epiano' ? 1.12 : 0.38), at);
  modulation.gain.exponentialRampToValueAtTime(fundamental * 0.065, at + Math.min(0.8, duration));
  modulator.connect(modulation).connect(carrier.frequency);
  carrier.frequency.setValueAtTime(frequency(previousMidi ?? midi), at);
  carrier.frequency.linearRampToValueAtTime(fundamental, at + (kind === 'sax' ? 0.12 : 0.01));
  const attack = kind === 'epiano' ? 0.012 : 0.09;
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.linearRampToValueAtTime(level, at + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + duration + (kind === 'epiano' ? 0.6 : 0.23));
  lowpass.type = 'lowpass'; lowpass.frequency.value = kind === 'epiano' ? 5600 : 3400;
  carrier.connect(lowpass).connect(amp).connect(output);
  carrier.start(at); modulator.start(at);
  carrier.stop(at + duration + 0.7); modulator.stop(at + duration + 0.7);
}

export function noiseBed(ctx: AudioGraph, output: AudioNode, at: number, duration: number, level: number, lowpassHz = 1800) {
  const src = ctx.createBufferSource(); src.buffer = noise(ctx); src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpassHz;
  const gain = ctx.createGain(); gain.gain.value = level;
  src.connect(filter).connect(gain).connect(output);
  src.start(at); src.stop(at + duration);
}

export function impulse(ctx: AudioGraph, duration: number): AudioBuffer {
  const buffer = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const time = i / ctx.sampleRate;
      const amount = Math.exp(-time * (duration > 2 ? 1.6 : 5.8));
      data[i] = (hash(i * 19 + ch * 117) * 2 - 1) * amount * 0.34;
    }
  }
  return buffer;
}