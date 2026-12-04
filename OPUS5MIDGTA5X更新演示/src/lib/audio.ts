// ---------------------------------------------------------------------------
// Procedural soundtrack. No audio files: everything is synthesised with the
// Web Audio API and scheduled against the same 125 BPM grid the visuals use,
// so every slam / cut lands on a hit.  Scheduling is absolute (one pass for the
// whole 25s) because the piece is short — seeking just reschedules from offset.
// ---------------------------------------------------------------------------

import { BAR, BEAT, DURATION } from "./anim";

type Ctx = AudioContext;

let noiseBuf: AudioBuffer | null = null;
function noise(ctx: Ctx) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = Math.floor(ctx.sampleRate * 2);
  const b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  noiseBuf = b;
  return b;
}

const NOTES: Record<string, number> = {
  A1: 55, C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98,
  A2: 110, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196,
  A3: 220, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392,
  A4: 440, C5: 523.25, E5: 659.25, A5: 880,
};
const n = (name: string) => NOTES[name] ?? 220;

export class Soundtrack {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private live: AudioScheduledSourceNode[] = [];
  private startedAt = 0;
  muted = false;

  private ensure() {
    if (!this.ctx) {
      const AC: typeof AudioContext =
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext ?? window.AudioContext;
      this.ctx = new AC();
      const g = this.ctx.createGain();
      g.gain.value = this.muted ? 0 : 0.85;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 18;
      comp.ratio.value = 7;
      comp.attack.value = 0.003;
      comp.release.value = 0.2;
      g.connect(comp).connect(this.ctx.destination);
      this.master = g;
    }
    return this.ctx;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx)
      this.master.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.02);
  }

  stop() {
    for (const s of this.live) {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    }
    this.live = [];
  }

  /** (re)start the score from `offset` seconds into the piece */
  play(offset: number) {
    const ctx = this.ensure();
    void ctx.resume();
    this.stop();
    this.startedAt = ctx.currentTime - offset;
    this.build(offset);
  }

  dispose() {
    this.stop();
    this.ctx?.close();
    this.ctx = null;
  }

  // -- voices ---------------------------------------------------------------
  private at(tl: number) {
    return this.startedAt + tl;
  }
  private track<T extends AudioScheduledSourceNode>(s: T) {
    this.live.push(s);
    return s;
  }

  private kick(tl: number, gain = 1) {
    const ctx = this.ctx!, t = this.at(tl);
    const o = this.track(ctx.createOscillator());
    const g = ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.95 * gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.42);
    // click
    const c = this.track(ctx.createBufferSource());
    c.buffer = noise(ctx);
    const cg = ctx.createGain();
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1200;
    cg.gain.setValueAtTime(0.25 * gain, t);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    c.connect(hp).connect(cg).connect(this.master!);
    c.start(t);
    c.stop(t + 0.05);
  }

  private clap(tl: number, gain = 0.8) {
    const ctx = this.ctx!, t = this.at(tl);
    for (let i = 0; i < 3; i++) {
      const s = this.track(ctx.createBufferSource());
      s.buffer = noise(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1700;
      bp.Q.value = 1.1;
      const g = ctx.createGain();
      const o = t + i * 0.011;
      g.gain.setValueAtTime(0.0001, o);
      g.gain.exponentialRampToValueAtTime(0.5 * gain, o + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, o + (i === 2 ? 0.17 : 0.045));
      s.connect(bp).connect(g).connect(this.master!);
      s.start(o);
      s.stop(o + 0.22);
    }
  }

  private hat(tl: number, gain = 0.3, open = false) {
    const ctx = this.ctx!, t = this.at(tl);
    const s = this.track(ctx.createBufferSource());
    s.buffer = noise(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const g = ctx.createGain();
    const d = open ? 0.17 : 0.035;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(hp).connect(g).connect(this.master!);
    s.start(t);
    s.stop(t + d + 0.02);
  }

  private bass(tl: number, freq: number, dur: number, gain = 0.5) {
    const ctx = this.ctx!, t = this.at(tl);
    const o = this.track(ctx.createOscillator());
    o.type = "sawtooth";
    o.frequency.value = freq;
    const o2 = this.track(ctx.createOscillator());
    o2.type = "square";
    o2.frequency.value = freq / 2;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.Q.value = 7;
    f.frequency.setValueAtTime(freq * 9, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.6, 90), t + dur * 0.85);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.setValueAtTime(gain, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f);
    o2.connect(f);
    f.connect(g).connect(this.master!);
    o.start(t); o.stop(t + dur + 0.05);
    o2.start(t); o2.stop(t + dur + 0.05);
  }

  private pluck(tl: number, freq: number, dur = 0.22, gain = 0.16) {
    const ctx = this.ctx!, t = this.at(tl);
    const o = this.track(ctx.createOscillator());
    o.type = "square";
    o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(freq * 7, t);
    f.frequency.exponentialRampToValueAtTime(freq * 2, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const dly = ctx.createDelay();
    dly.delayTime.value = BEAT / 2;
    const fb = ctx.createGain();
    fb.gain.value = 0.26;
    o.connect(f).connect(g).connect(this.master!);
    g.connect(dly).connect(fb).connect(dly);
    fb.connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private pad(tl: number, freqs: number[], dur: number, gain = 0.1) {
    const ctx = this.ctx!, t = this.at(tl);
    for (const fq of freqs) {
      const o = this.track(ctx.createOscillator());
      o.type = "sawtooth";
      o.frequency.value = fq;
      o.detune.value = (Math.random() - 0.5) * 14;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 2200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.25);
      g.gain.setValueAtTime(gain, t + dur * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f).connect(g).connect(this.master!);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }

  private impact(tl: number, gain = 0.6) {
    const ctx = this.ctx!, t = this.at(tl);
    const s = this.track(ctx.createBufferSource());
    s.buffer = noise(ctx);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(5200, t);
    f.frequency.exponentialRampToValueAtTime(220, t + 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    s.connect(f).connect(g).connect(this.master!);
    s.start(t);
    s.stop(t + 0.85);
    const o = this.track(ctx.createOscillator());
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(32, t + 0.6);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.5 * gain, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    o.connect(og).connect(this.master!);
    o.start(t);
    o.stop(t + 0.75);
  }

  private riser(tl: number, dur: number, gain = 0.22) {
    const ctx = this.ctx!, t = this.at(tl);
    const s = this.track(ctx.createBufferSource());
    s.buffer = noise(ctx);
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(7000, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.92);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
    s.connect(f).connect(g).connect(this.master!);
    s.start(t);
    s.stop(t + dur + 0.1);
  }

  private swoosh(tl: number, gain = 0.3) {
    const ctx = this.ctx!, t = this.at(tl);
    const s = this.track(ctx.createBufferSource());
    s.buffer = noise(ctx);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(5200, t + 0.18);
    f.frequency.exponentialRampToValueAtTime(700, t + 0.42);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    s.connect(f).connect(g).connect(this.master!);
    s.start(t);
    s.stop(t + 0.5);
  }

  // -- arrangement ----------------------------------------------------------
  private build(from: number) {
    const ev: Array<[number, () => void]> = [];
    const add = (tl: number, fn: () => void) => ev.push([tl, fn]);

    // chord roots per 2-bar section: Am – F – G – Am ... (driving, major lift at end)
    const roots = ["A1", "A1", "F2", "G2", "A1", "F2", "C2"];

    // ---- hook (bar 0): impact + riser, no drums yet
    add(0.0, () => this.impact(0, 0.85));
    add(0.0, () => this.pad(0, [n("A3"), n("E4"), n("A4")], BAR, 0.08));
    add(0.0, () => this.riser(BAR * 0.25, BAR * 0.75, 0.26));
    add(0.9, () => this.swoosh(0.9, 0.22));

    // ---- main groove from bar 1 to the end
    const grooveStart = BAR * 1;
    const grooveEnd = DURATION - 0.1;
    for (let b = 0; grooveStart + b * BEAT < grooveEnd; b++) {
      const t = grooveStart + b * BEAT;
      const beatInBar = b % 4;
      const breakdown = t >= BAR * 9 && t < BAR * 10; // "also in the drop" lift
      // kick: four-on-the-floor, drops out in the breakdown's first bar
      if (!breakdown || beatInBar === 0) add(t, () => this.kick(t, breakdown ? 0.8 : 1));
      if (beatInBar === 2) add(t, () => this.clap(t, breakdown ? 0.5 : 0.85));
      // offbeat + 16th hats
      for (let s = 0; s < 4; s++) {
        const ht = t + (s * BEAT) / 4;
        if (ht >= grooveEnd) break;
        const vel = s === 2 ? 0.26 : s % 2 === 1 ? 0.12 : 0.07;
        add(ht, () => this.hat(ht, vel, s === 2 && beatInBar === 3));
      }
      // bass: driving 8ths on the section root
      const root = n(roots[Math.min(roots.length - 1, Math.floor((t - BAR) / (BAR * 2)))]);
      if (!breakdown) {
        add(t, () => this.bass(t, root, BEAT * 0.55, 0.42));
        add(t + BEAT / 2, () => this.bass(t + BEAT / 2, root * (beatInBar === 3 ? 1.5 : 1), BEAT * 0.35, 0.3));
      } else if (beatInBar === 0) {
        add(t, () => this.bass(t, root, BEAT * 0.5, 0.3));
      }
      // arp sparkle on feature shots
      if (t >= BAR * 3 && t < BAR * 9) {
        const scale = [n("A4"), n("C5"), n("E5"), n("D4"), n("E4"), n("A5")];
        for (let s = 0; s < 2; s++) {
          const pt = t + (s * BEAT) / 2;
          const f = scale[(b * 2 + s) % scale.length];
          add(pt, () => this.pluck(pt, f, 0.2, 0.11));
        }
      }
    }

    // ---- section accents
    [BAR * 1, BAR * 3, BAR * 5, BAR * 7, BAR * 9, BAR * 11].forEach((t) => {
      add(t, () => this.impact(t, 0.5));
      add(t - 0.35, () => this.swoosh(t - 0.35, 0.26));
    });
    add(BAR * 11 - BEAT * 4, () => this.riser(BAR * 11 - BEAT * 4, BEAT * 4, 0.24));

    // ---- title stabs + end card chord
    add(BAR * 2, () => this.pad(BAR * 2, [n("A3"), n("C4"), n("E4")], BAR, 0.09));
    add(BAR * 11, () => this.pad(BAR * 11, [n("A3"), n("C4"), n("E4"), n("A4")], BAR * 2, 0.12));
    add(DURATION - 1.4, () => this.impact(DURATION - 1.4, 0.55));
    add(DURATION - 1.4, () => this.pad(DURATION - 1.4, [n("A2"), n("A3"), n("E4"), n("A4")], 1.5, 0.13));

    for (const [tl, fn] of ev) if (tl >= from - 0.01) fn();
  }
}
