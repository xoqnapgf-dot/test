/**
 * Original score and effects, rendered once in an OfflineAudioContext.
 * 50.000s, stereo, phase-locked so the pad loops without a click.
 * Pip never speaks. Chirps are FM blips, not words.
 */
import { FPS, M } from "../film/timeline";

const SR = 44100;
const DUR = 50;

function note(freq: number): number {
  const n = Math.round(freq * DUR);
  return n / DUR;
}

export async function renderScore(): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, SR * DUR, SR);
  const master = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 18;
  comp.ratio.value = 2.2;
  comp.attack.value = 0.012;
  comp.release.value = 0.28;
  master.connect(comp);
  comp.connect(ctx.destination);
  master.gain.setValueAtTime(0.85, 0);

  const noise = noiseBuffer(ctx);

  // Musical pad — integer cycles over 50s, same level at both ends.
  const pad = ctx.createGain();
  pad.gain.value = 0.11;
  pad.connect(master);
  chord(ctx, pad, 0, DUR, [note(146.83), note(220), note(293.66), note(369.99)], 0.09);

  // A light motif every two seconds, skipping the freeze.
  for (let bar = 0; bar < 22; bar++) {
    const t = bar * 2;
    if (t > M.freeze / FPS - 0.2) break;
    const root = [note(293.66), note(369.99), note(329.63), note(440)][bar % 4];
    pluck(ctx, master, t, root, 0.16);
    pluck(ctx, master, t + 0.5, root * 1.25, 0.08);
    if (bar % 2 === 0) pluck(ctx, master, t + 1, root * 1.5, 0.1);
    hat(ctx, master, noise, t + 0.5, 0.04);
    hat(ctx, master, noise, t + 1.5, 0.03);
  }
  // bass
  for (let bar = 0; bar < 22; bar++) {
    const t = bar * 2;
    if (t > M.freeze / FPS - 0.2) break;
    bass(ctx, master, t, note(73.42 + (bar % 4 === 2 ? 20 : 0)), 0.9);
  }

  // World color: a filtered shimmer that changes, not a new theme.
  shimmer(ctx, master, M.anime / FPS, M.regenClay / FPS, 880);
  shimmer(ctx, master, M.clay / FPS, M.regenMed / FPS, 520);
  drum(ctx, master, noise, M.med / FPS, M.regenBrick / FPS);
  tickPlastic(ctx, master, noise, M.brick / FPS, M.regenWater / FPS);
  // underwater: the pad is simply quieter via a lowpass swell
  lowSwell(ctx, master, M.water / FPS, 1.3);

  // Regens
  for (const at of [M.regenAnime, M.regenClay, M.regenMed, M.regenBrick, M.regenWater, M.regenSketch, M.regenBase]) {
    whoosh(ctx, master, noise, at / FPS);
  }
  whoosh(ctx, master, noise, 0.02);

  // Chirps — emotional vocabulary, never words
  chirp(ctx, master, 0.55, 620, 0.18, 1.4);
  chirp(ctx, master, M.regenAnime / FPS + 0.08, 780, 0.12, 1.8);
  chirp(ctx, master, M.anime / FPS + 0.2, 740, 0.28, 1.5);
  chirp(ctx, master, M.med / FPS + 0.45, 540, 0.16, 1.3);
  chirp(ctx, master, M.brick / FPS + 0.3, 400, 0.22, 0.85);
  chirp(ctx, master, M.sketch / FPS + 1.3, 280, 0.2, 0.7);
  chirp(ctx, master, M.lookup / FPS + 0.3, 660, 0.24, 1.6);
  chirp(ctx, master, M.recoil / FPS + 0.08, 900, 0.1, 2.1);
  chirp(ctx, master, M.stage1 / FPS + 0.7, 500, 0.16, 0.8);
  chirp(ctx, master, M.shatter / FPS + 0.05, 240, 0.18, 0.6);
  chirp(ctx, master, M.tuck / FPS + 0.4, 480, 0.3, 1.05);
  chirp(ctx, master, M.reveal / FPS + 2.2, 420, 0.22, 0.9);

  // Wheel crunch while rolling
  wheel(ctx, master, noise, 0.05, M.sketch / FPS + 1.5, 0.08);
  wheel(ctx, master, noise, M.race / FPS, M.race / FPS + 1.6, 0.1);

  // Typing
  typeClicks(ctx, master, noise, M.typeCine / FPS, 1.9, 14);
  typeClicks(ctx, master, noise, M.typeBoom / FPS, 1.2, 12);
  typeClicks(ctx, master, noise, M.typeCute / FPS, 2.4, 13);
  typeClicks(ctx, master, noise, M.typeOut / FPS + 0.45, 1.5, 8);
  for (const at of [M.cine, M.boom, M.stage1, M.enter + 8]) {
    thunk(ctx, master, noise, at / FPS);
  }

  // Explosions
  for (let i = 0; i < 4; i++) boom(ctx, master, noise, M.boom / FPS + i * 0.22, 0.7 + i * 0.08);
  boom(ctx, master, noise, M.recoil / FPS + 0.05, 1);

  // Cinematic swell
  swell(ctx, master, M.cine / FPS, 3.2);

  // Choir sting on MORE
  choir(ctx, master, M.stage3 / FPS + 0.1, 2.4);

  // Glass
  glass(ctx, master, noise, M.shatter / FPS);

  // Hatch
  thunk(ctx, master, noise, (M.tuck + 48) / FPS);
  chirp(ctx, master, (M.tuck + 20) / FPS, 520, 0.16, 1.1);

  // Freeze: total silence
  const freezeAt = M.freeze / FPS;
  const revealAt = M.reveal / FPS;
  master.gain.setValueAtTime(0.85, freezeAt - 0.04);
  master.gain.linearRampToValueAtTime(0.0001, freezeAt + 0.02);
  master.gain.setValueAtTime(0.0001, revealAt);
  master.gain.linearRampToValueAtTime(0.55, revealAt + 0.4);

  // Workshop
  hum(ctx, master, revealAt, 4.6);
  for (let i = 0; i < 4; i++) tick(ctx, master, noise, revealAt + 0.4 + i * 1.0);

  // Last half-second: pad is already running (integer cycles). Bring master
  // back to the opening gain so the loop seam is level-matched.
  master.gain.setValueAtTime(0.55, 49.2);
  master.gain.linearRampToValueAtTime(0.85, 49.85);

  return ctx.startRendering();
}

function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const len = SR * 2;
  const buf = ctx.createBuffer(1, len, SR);
  const d = buf.getChannelData(0);
  let s = 1234567;
  for (let i = 0; i < len; i++) {
    s = (s * 16807) % 2147483647;
    d[i] = s / 2147483647 * 2 - 1;
  }
  return buf;
}

function envGain(ctx: BaseAudioContext, t: number, a: number, dur: number, peak: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}

function chord(ctx: OfflineAudioContext, dest: AudioNode, t: number, dur: number, freqs: number[], peak: number) {
  for (const f of freqs) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = peak / freqs.length;
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur);
  }
}

function pluck(ctx: OfflineAudioContext, dest: AudioNode, t: number, freq: number, peak: number) {
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 0.97, t + 0.4);
  const g = envGain(ctx, t, 0.012, 0.45, peak);
  const f = ctx.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 2400;
  o.connect(f);
  f.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + 0.5);
}

function bass(ctx: OfflineAudioContext, dest: AudioNode, t: number, freq: number, dur: number) {
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = freq;
  const g = envGain(ctx, t, 0.02, dur, 0.16);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + dur);
}

function hat(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number, peak: number) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = 4000;
  const g = envGain(ctx, t, 0.005, 0.06, peak);
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + 0.08);
}

function shimmer(ctx: OfflineAudioContext, dest: AudioNode, t: number, end: number, freq: number) {
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = note(freq);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.2);
  g.gain.linearRampToValueAtTime(0.0001, end);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(end + 0.05);
}

function drum(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number, end: number) {
  for (let i = 0; t + i * 0.5 < end; i++) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 400;
    const g = envGain(ctx, t + i * 0.5, 0.005, 0.18, 0.18);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t + i * 0.5);
    src.stop(t + i * 0.5 + 0.2);
  }
}

function tickPlastic(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number, end: number) {
  for (let i = 0; t + i * 0.25 < end; i++) hat(ctx, dest, noise, t + i * 0.25, 0.05);
}

function lowSwell(ctx: OfflineAudioContext, dest: AudioNode, t: number, dur: number) {
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = note(110);
  const g = envGain(ctx, t, 0.3, dur, 0.08);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + dur);
}

function whoosh(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.setValueAtTime(400, t);
  f.frequency.exponentialRampToValueAtTime(2400, t + 0.28);
  f.Q.value = 0.7;
  const g = envGain(ctx, t, 0.02, 0.36, 0.2);
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + 0.4);
}

function chirp(ctx: OfflineAudioContext, dest: AudioNode, t: number, freq: number, dur: number, bend: number) {
  const o = ctx.createOscillator();
  const m = ctx.createOscillator();
  const mg = ctx.createGain();
  o.type = "sine";
  m.type = "sine";
  m.frequency.value = freq * 1.5;
  mg.gain.value = freq * 0.4;
  m.connect(mg);
  mg.connect(o.frequency);
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * bend), t + dur);
  const g = envGain(ctx, t, 0.015, dur, 0.16);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  m.start(t);
  o.stop(t + dur + 0.02);
  m.stop(t + dur + 0.02);
}

function wheel(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number, end: number, peak: number) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 900;
  f.Q.value = 0.6;
  const g = ctx.createGain();
  g.gain.setValueAtTime(peak, t);
  g.gain.linearRampToValueAtTime(0.0001, end);
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(end);
}

function typeClicks(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number, dur: number, rate: number) {
  const n = Math.floor(dur * rate);
  for (let i = 0; i < n; i++) {
    const jitter = ((i * 17) % 5) * 0.008;
    hat(ctx, dest, noise, t + i / rate + jitter, 0.045);
  }
}

function thunk(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number) {
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(50, t + 0.16);
  const g = envGain(ctx, t, 0.005, 0.2, 0.28);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + 0.22);
  hat(ctx, dest, noise, t, 0.08);
}

function boom(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number, peak: number) {
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(90, t);
  o.frequency.exponentialRampToValueAtTime(32, t + 0.4);
  const g = envGain(ctx, t, 0.01, 0.55, 0.4 * peak);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + 0.6);
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.setValueAtTime(1800, t);
  f.frequency.exponentialRampToValueAtTime(200, t + 0.4);
  const ng = envGain(ctx, t, 0.005, 0.45, 0.28 * peak);
  src.connect(f);
  f.connect(ng);
  ng.connect(dest);
  src.start(t);
  src.stop(t + 0.5);
}

function swell(ctx: OfflineAudioContext, dest: AudioNode, t: number, dur: number) {
  for (const f of [note(440), note(554.37), note(659.25)]) {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(400, t);
    filter.frequency.linearRampToValueAtTime(2200, t + dur * 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.04, t + dur * 0.5);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(filter);
    filter.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur);
  }
}

function choir(ctx: OfflineAudioContext, dest: AudioNode, t: number, dur: number) {
  // stacked sines approximating an "aah" formant, not a sample
  const partials = [note(220), note(277), note(330), note(440), note(554)];
  for (const f of partials) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = envGain(ctx, t, 0.18, dur, 0.07);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur);
  }
}

function glass(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = 1800;
  const g = envGain(ctx, t, 0.005, 0.4, 0.22);
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + 0.45);
  pluck(ctx, dest, t, note(1568), 0.08);
  pluck(ctx, dest, t + 0.04, note(2093), 0.05);
}

function hum(ctx: OfflineAudioContext, dest: AudioNode, t: number, dur: number) {
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = note(60);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.06, t + 0.4);
  g.gain.linearRampToValueAtTime(0.04, t + dur);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + dur);
}

function tick(ctx: OfflineAudioContext, dest: AudioNode, noise: AudioBuffer, t: number) {
  hat(ctx, dest, noise, t, 0.03);
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = 1800;
  const g = envGain(ctx, t, 0.002, 0.04, 0.04);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + 0.05);
}
