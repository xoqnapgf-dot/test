// 全部由 WebAudio 实时合成，无外部音频文件
let ctx: AudioContext | null = null;
let master: GainNode, droneBus: GainNode, sfxBus: GainNode, verb: ConvolverNode;
let droneNodes: { o: OscillatorNode; g: GainNode }[] = [];
let enabled = true;

const CHORDS = [
  [55, 82.4, 110, 164.8],      // A 空
  [49, 73.4, 98, 146.8, 185],  // G 盒
  [65.4, 98, 130.8, 196, 247], // C 梦
  [46.2, 69.3, 92.5, 110],     // F# 渊
  [58.3, 87.3, 116.5, 174.6, 233], // Bb ？
  [41.2, 61.7, 82.4, 123.5, 164.8, 246.9],
];

function impulse(c: AudioContext, sec = 4) {
  const len = c.sampleRate * sec, b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  return b;
}

export function initAudio() {
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = enabled ? 0.8 : 0;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  master.connect(comp).connect(ctx.destination);
  verb = ctx.createConvolver(); verb.buffer = impulse(ctx);
  const wet = ctx.createGain(); wet.gain.value = 0.55; verb.connect(wet).connect(master);
  droneBus = ctx.createGain(); droneBus.gain.value = 0.11; droneBus.connect(master); droneBus.connect(verb);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.5; sfxBus.connect(master); sfxBus.connect(verb);
  setEra(0);
}

export function setEra(era: number) {
  if (!ctx) return;
  const t = ctx.currentTime;
  droneNodes.forEach(({ o, g }) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 1.2); o.stop(t + 6); });
  droneNodes = [];
  CHORDS[Math.min(era, CHORDS.length - 1)].forEach((f, i) => {
    for (const det of [-4, 4]) {
      const o = ctx!.createOscillator(), g = ctx!.createGain(), lp = ctx!.createBiquadFilter();
      o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = det + Math.random() * 3;
      lp.type = 'lowpass'; lp.frequency.value = 600 + i * 200;
      const lfo = ctx!.createOscillator(), lg = ctx!.createGain();
      lfo.frequency.value = 0.04 + Math.random() * 0.08; lg.gain.value = 0.35 / (i + 1);
      lfo.connect(lg).connect(g.gain); lfo.start();
      g.gain.value = 0; g.gain.setTargetAtTime(0.5 / (i + 1.5), t, 2.5);
      o.connect(lp).connect(g).connect(droneBus); o.start();
      droneNodes.push({ o, g });
    }
  });
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, glide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(sfxBus); o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur: number, vol: number, f0: number, f1: number) {
  if (!ctx) return;
  const t = ctx.currentTime, len = ctx.sampleRate * dur, b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(sfxBus); s.start();
}

const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
export function sfxFuse(era: number, isNew: boolean) {
  const base = 220 * Math.pow(2, (CHORDS[era % 6][0] % 12) / 48);
  noise(0.9, 0.25, 300, 4000);
  tone(base / 2, 1.6, 'sine', 0.5, 0, 0.5);
  const n = isNew ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const st = PENT[(i * 2 + era) % PENT.length];
    tone(base * 2 * Math.pow(2, st / 12), 2.2, 'sine', 0.22, 0.08 + i * 0.09);
    tone(base * 4 * Math.pow(2, st / 12), 1.2, 'triangle', 0.05, 0.08 + i * 0.09);
  }
}
export function sfxFail() { tone(110, 0.35, 'sawtooth', 0.12, 0, 0.6); noise(0.2, 0.15, 600, 200); }
export function sfxPick() { tone(880 + Math.random() * 200, 0.12, 'sine', 0.08); }
export function sfxDrop() { tone(330, 0.2, 'sine', 0.08, 0, 0.7); }
export function sfxLink() { tone(1320, 0.4, 'sine', 0.05, 0, 1.5); }
export function sfxAscend() {
  noise(5, 0.35, 80, 8000);
  [0, 7, 12, 16, 19, 24, 28, 31].forEach((s, i) => tone(110 * Math.pow(2, s / 12), 5, 'sine', 0.16, i * 0.35));
}
export function setEnabled(v: boolean) { enabled = v; if (ctx) master.gain.setTargetAtTime(v ? 0.8 : 0, ctx.currentTime, 0.2); }
export function isEnabled() { return enabled; }
