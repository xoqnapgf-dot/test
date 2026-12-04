import { T, DURATION } from "../core/timeline";

/* ------------------------------------------------------------------ */
/*  Procedural score + sound design, scheduled from the master         */
/*  timeline. Works with AudioContext and OfflineAudioContext (used    */
/*  for level checks).                                                 */
/* ------------------------------------------------------------------ */

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

type Ctx = BaseAudioContext;

function noiseBuffer(ctx: Ctx, secs = 2) {
  const b = ctx.createBuffer(2, Math.floor(ctx.sampleRate * secs), ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return b;
}
function impulse(ctx: Ctx, secs = 3.8, decay = 3.2) {
  const len = Math.floor(ctx.sampleRate * secs);
  const b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (i < 200 ? i / 200 : 1);
    }
  }
  return b;
}

type Bus = { dry: AudioNode; wet: AudioNode; ctx: Ctx; nodes: AudioScheduledSourceNode[]; noise: AudioBuffer };

function env(g: GainNode, t0: number, a: number, peak: number, d: number, sustainEnd?: number) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + a);
  if (sustainEnd !== undefined) {
    g.gain.setValueAtTime(peak, sustainEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, sustainEnd + d);
  } else g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
}

function out(b: Bus, node: AudioNode, wet = 0.3, pan = 0) {
  const p = b.ctx.createStereoPanner();
  p.pan.value = pan;
  node.connect(p);
  p.connect(b.dry);
  if (wet > 0) {
    const w = b.ctx.createGain();
    w.gain.value = wet;
    p.connect(w);
    w.connect(b.wet);
  }
}

function whoosh(b: Bus, t0: number, dur: number, vol = 0.35, panFrom = 0, panTo = 0, f0 = 300, f1 = 2400) {
  const { ctx } = b;
  const src = ctx.createBufferSource();
  src.buffer = b.noise;
  src.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(f0, t0);
  bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.65);
  bp.frequency.exponentialRampToValueAtTime(f0 * 0.8, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const p = ctx.createStereoPanner();
  p.pan.setValueAtTime(panFrom, t0);
  p.pan.linearRampToValueAtTime(panTo, t0 + dur);
  src.connect(bp).connect(g).connect(p);
  p.connect(b.dry);
  const w = ctx.createGain();
  w.gain.value = 0.35;
  p.connect(w).connect(b.wet);
  src.start(t0, Math.random());
  src.stop(t0 + dur + 0.05);
  b.nodes.push(src);
}

function click(b: Bus, t0: number, vol = 0.4, tone = 2600, pan = 0) {
  const { ctx } = b;
  const src = ctx.createBufferSource();
  src.buffer = b.noise;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  const g = ctx.createGain();
  env(g, t0, 0.001, vol, 0.04);
  src.connect(hp).connect(g);
  out(b, g, 0.15, pan);
  src.start(t0, Math.random());
  src.stop(t0 + 0.08);
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(tone, t0);
  o.frequency.exponentialRampToValueAtTime(tone * 0.6, t0 + 0.05);
  const og = ctx.createGain();
  env(og, t0, 0.001, vol * 0.35, 0.06);
  o.connect(og);
  out(b, og, 0.2, pan);
  o.start(t0);
  o.stop(t0 + 0.1);
  b.nodes.push(src, o);
}

function thump(b: Bus, t0: number, vol = 0.6, f = 90, dur = 0.5) {
  const { ctx } = b;
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(f * 1.8, t0);
  o.frequency.exponentialRampToValueAtTime(f * 0.5, t0 + dur);
  const g = ctx.createGain();
  env(g, t0, 0.004, vol, dur);
  o.connect(g);
  out(b, g, 0.25);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
  b.nodes.push(o);
}

function bell(b: Bus, t0: number, midi: number, vol = 0.2, dur = 3, pan = 0, ratio = 3.5) {
  const { ctx } = b;
  const f = mtof(midi);
  const car = ctx.createOscillator();
  car.frequency.value = f;
  const mod = ctx.createOscillator();
  mod.frequency.value = f * ratio;
  const mg = ctx.createGain();
  mg.gain.setValueAtTime(f * 2.2, t0);
  mg.gain.exponentialRampToValueAtTime(f * 0.05, t0 + dur * 0.6);
  mod.connect(mg).connect(car.frequency);
  const g = ctx.createGain();
  env(g, t0, 0.005, vol, dur);
  car.connect(g);
  out(b, g, 0.55, pan);
  car.start(t0);
  mod.start(t0);
  car.stop(t0 + dur + 0.1);
  mod.stop(t0 + dur + 0.1);
  b.nodes.push(car, mod);
}

function pad(b: Bus, t0: number, t1: number, notes: number[], vol = 0.05, cutoff = 1100) {
  const { ctx } = b;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = cutoff;
  lp.Q.value = 0.4;
  const g = ctx.createGain();
  const fade = 2.4;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + fade);
  g.gain.setValueAtTime(vol, Math.max(t0 + fade, t1));
  g.gain.linearRampToValueAtTime(0.0001, Math.max(t0 + fade, t1) + fade);
  lp.connect(g);
  out(b, g, 0.6);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lg = ctx.createGain();
  lg.gain.value = cutoff * 0.35;
  lfo.connect(lg).connect(lp.frequency);
  lfo.start(t0);
  lfo.stop(t1 + fade + 0.2);
  b.nodes.push(lfo);
  notes.forEach((n, i) => {
    for (const det of [-7, 7]) {
      const o = ctx.createOscillator();
      o.type = i === 0 ? "triangle" : "sawtooth";
      o.frequency.value = mtof(n);
      o.detune.value = det + (i % 2) * 3;
      const og = ctx.createGain();
      og.gain.value = i === 0 ? 0.9 : 0.35 / Math.sqrt(notes.length);
      o.connect(og).connect(lp);
      o.start(t0);
      o.stop(t1 + fade + 0.2);
      b.nodes.push(o);
    }
  });
}

function riser(b: Bus, t0: number, dur: number, vol = 0.25) {
  whoosh(b, t0, dur, vol, -0.3, 0.3, 200, 6000);
  const { ctx } = b;
  const o = ctx.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(mtof(38), t0);
  o.frequency.exponentialRampToValueAtTime(mtof(62), t0 + dur);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(300, t0);
  lp.frequency.exponentialRampToValueAtTime(3500, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol * 0.5, t0 + dur * 0.95);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.05);
  o.connect(lp).connect(g);
  out(b, g, 0.4);
  o.start(t0);
  o.stop(t0 + dur + 0.1);
  b.nodes.push(o);
}

function rumble(b: Bus, t0: number, dur: number, vol = 0.3) {
  const { ctx } = b;
  const o = ctx.createOscillator();
  o.type = "square";
  o.frequency.value = 52;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 180;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.08);
  g.gain.setValueAtTime(vol, t0 + dur - 0.2);
  g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  o.connect(lp).connect(g);
  out(b, g, 0.05);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
  b.nodes.push(o);
}

/** every sound cue in the film, in timeline seconds */
type Cue = { t: number; fn: (b: Bus, when: number) => void };
function cues(): Cue[] {
  const c: Cue[] = [];
  const I = T.internals[0];
  // prologue
  c.push({ t: 0.0, fn: (b, w) => whoosh(b, w, 4.0, 0.12, 0.6, -0.4, 150, 1400) });
  c.push({ t: 0.2, fn: (b, w) => thump(b, w, 0.35, 55, 2.2) });
  // internals
  [[0.1, 1.4], [0.5, 1.8], [0.9, 2.0], [1.5, 2.9], [2.3, 3.7]].forEach(([a, z], i) => {
    c.push({ t: I + a, fn: (b, w) => whoosh(b, w, (z - a) * 0.8, 0.16, i % 2 ? 0.4 : -0.4, 0, 400, 2800) });
    c.push({ t: I + a + (z - a) * 0.62, fn: (b, w) => click(b, w, 0.22, 2000 + i * 300, i % 2 ? 0.2 : -0.2) });
  });
  c.push({ t: I + 2.6, fn: (b, w) => whoosh(b, w, 3.0, 0.07, 0, 0, 600, 1800) }); // fan spin‑up
  // chassis
  c.push({ t: T.chassis[0], fn: (b, w) => whoosh(b, w, 1.05, 0.28, 0, 0, 250, 1800) });
  c.push({ t: T.chassis[0] + 1.02, fn: (b, w) => { thump(b, w, 0.75, 70, 0.6); click(b, w, 0.45, 1400); } });
  c.push({ t: T.chassis[0] + 1.25, fn: (b, w) => whoosh(b, w, 0.7, 0.12, 0, 0, 900, 3000) });
  // stripes
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? 1 : -1;
    const a = T.stripes[0] + (i % 3) * 0.22 + (side < 0 ? 0.11 : 0);
    c.push({ t: a, fn: (b, w) => whoosh(b, w, 0.75, 0.12, side * 0.8, side * 0.2, 600, 3600) });
    c.push({ t: a + 0.78, fn: (b, w) => click(b, w, 0.32, 3000 + (i % 3) * 400, side * 0.4) });
  }
  // covers
  for (let i = 0; i < 4; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const a = T.covers[0] + (i >= 2 ? 1.15 : 0) + (side < 0 ? 0.28 : 0);
    c.push({ t: a, fn: (b, w) => whoosh(b, w, 1.35, 0.22, side * 0.9, side * 0.15, 220, 2200) });
    c.push({ t: a + 1.3, fn: (b, w) => { click(b, w, 0.5, 1700, side * 0.3); thump(b, w, 0.28, 120, 0.25); } });
  }
  // stand + landing
  c.push({ t: T.stand[0], fn: (b, w) => whoosh(b, w, 1.3, 0.16, 0, 0, 180, 1200) });
  c.push({ t: T.stand[1] - 0.15, fn: (b, w) => { thump(b, w, 0.85, 60, 1.1); bell(b, w, 62, 0.06, 3, 0, 2); } });
  // controller
  const C = T.controller[0];
  c.push({ t: C - 0.1, fn: (b, w) => whoosh(b, w, 3.9, 0.3, 0.95, 0.1, 160, 2600) });
  c.push({ t: C + 3.8, fn: (b, w) => { thump(b, w, 0.4, 140, 0.18); click(b, w, 0.3, 1200, 0.2); } });
  c.push({ t: C + 3.85, fn: (b, w) => bell(b, w, 81, 0.05, 1.6, 0.3, 2) });
  for (let i = 0; i < 4; i++) c.push({ t: C + 5.2 + i * 0.32, fn: (b, w) => click(b, w, 0.28, 3400 - i * 200, 0.25) });
  c.push({ t: C + 6.6, fn: (b, w) => rumble(b, w, 0.95, 0.22) });
  c.push({ t: C + 6.6, fn: (b, w) => click(b, w, 0.2, 900, 0.3) });
  // power on
  c.push({ t: T.led[0], fn: (b, w) => { bell(b, w, 76, 0.08, 2.2, 0, 2); thump(b, w, 0.3, 50, 1.6); } });
  const B = T.boot[0];
  c.push({ t: B, fn: (b, w) => whoosh(b, w, 1.2, 0.18, -0.5, 0.5, 2000, 9000) });
  c.push({ t: B + 0.05, fn: (b, w) => thump(b, w, 0.5, 45, 2.4) });
  [69, 72, 76, 79].forEach((m, k) => c.push({ t: B + 2.15 + k * 0.38, fn: (b, w) => bell(b, w, m, 0.11, 3.2, -0.45 + k * 0.3) }));
  c.push({ t: B + 4.5, fn: (b, w) => riser(b, w, 2.3, 0.3) });
  c.push({
    t: B + 6.82,
    fn: (b, w) => {
      thump(b, w, 1.0, 42, 3.2);
      [50, 57, 62, 66, 69, 74].forEach((m, i) => bell(b, w, m, 0.075, 5.5, (i - 2.5) * 0.18, 2.0));
      whoosh(b, w, 2.2, 0.2, 0, 0, 4000, 800);
    },
  });
  c.push({ t: B + 8.35, fn: (b, w) => [86, 90, 93, 98].forEach((m, i) => bell(b, w + i * 0.07, m, 0.03, 1.8, 0.5 - i * 0.3, 1.5)) });
  // hero sweep
  c.push({ t: T.hero[0] + 0.5, fn: (b, w) => whoosh(b, w, 4.0, 0.1, -0.8, 0.8, 300, 3000) });
  return c;
}

const PADS: [number, number, number[], number][] = [
  [0, T.internals[0] + 1, [38, 50, 57, 60, 64, 69], 900],
  [T.internals[0], T.controller[0] + 0.5, [34, 46, 53, 57, 60, 65], 1100],
  [T.controller[0], T.led[0] + 0.6, [41, 53, 57, 60, 64, 67], 1300],
  [T.led[0], T.boot[0] + 6.8, [43, 55, 58, 62, 65, 70], 900],
  [T.boot[0] + 6.82, DURATION + 6, [38, 50, 57, 62, 66, 69, 76], 1600],
];

/** schedule everything from timeline second `from` into `dest` */
export function schedule(ctx: Ctx, dest: AudioNode, from: number, now: number): AudioScheduledSourceNode[] {
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.55;
  reverb.connect(wet).connect(dest);
  const b: Bus = { dry: dest, wet: reverb, ctx, nodes: [], noise: noiseBuffer(ctx) };
  const at = (t: number) => now + (t - from);
  for (const [a, z, notes, cut] of PADS) {
    if (z + 2 < from) continue;
    pad(b, Math.max(now, at(a)), at(z), notes, 0.045, cut);
  }
  for (const c of cues()) if (c.t >= from - 0.02) c.fn(b, at(c.t));
  return b.nodes;
}

export class AudioEngine {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  session: GainNode | null = null;
  nodes: AudioScheduledSourceNode[] = [];
  muted = false;

  ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.85;
    this.master.connect(comp).connect(this.ctx.destination);
    return this.ctx;
  }
  play(from: number) {
    const ctx = this.ensure();
    if (ctx.state === "suspended") ctx.resume();
    this.stop();
    this.session = ctx.createGain();
    this.session.connect(this.master!);
    this.nodes = schedule(ctx, this.session, from, ctx.currentTime + 0.03);
  }
  stop() {
    if (!this.ctx || !this.session) return;
    const s = this.session;
    const nodes = this.nodes;
    const t = this.ctx.currentTime;
    s.gain.setTargetAtTime(0, t, 0.05);
    setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          /* already stopped */
        }
      });
      s.disconnect();
    }, 400);
    this.session = null;
    this.nodes = [];
  }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.08);
  }
}

export const audio = new AudioEngine();
if (typeof window !== "undefined") (window as unknown as Record<string, unknown>).__audioSchedule = schedule;
