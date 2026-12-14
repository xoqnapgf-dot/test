/**
 * 配乐 / soundtrack — 没有音频文件。
 * 鼓、贝斯、和弦、打字机、喷罐的嘶声，全部用 WebAudio 振荡器和白噪声现场合成，
 * 按十六分音符步进排程，与画面共用同一条时间轴。
 */
import { LOCKUP } from "./glyphs";
import { STEP, TOTAL_BARS } from "./timeline";

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const pat = (s: string) => s.replace(/\s/g, "");

const K_A = pat("x... ..x. x... ....");
const S_A = pat(".... x... .... x...");
const H_A = pat("x.x. x.x. x.x. x.xx");
const K_B = pat("x... ..x. x.x. ....");
const S_B = pat(".... x... .... x..x");
const K_R = pat("x... x... x... x...");
const S_R = pat(".... x... .... x...");
const O_R = pat("..x. ..x. ..x. ..x.");

const RIFF_1 = [33, 0, 0, 33, 0, 0, 33, 0, 0, 33, 0, 0, 36, 0, 34, 0];
const RIFF_2 = [33, 0, 0, 33, 0, 0, 33, 0, 0, 33, 0, 0, 31, 0, 34, 0];
const RIFF_R1 = [33, 0, 45, 33, 0, 33, 45, 0, 33, 0, 45, 33, 36, 0, 34, 0];
const RIFF_R2 = [33, 0, 45, 33, 0, 33, 45, 0, 31, 0, 43, 31, 34, 0, 34, 40];

const CH_A = [57, 64, 69];
const CH_BB = [58, 65, 70];
const CH_C = [60, 67, 72];
const CH_G = [55, 62, 67];
const CHORDS = [CH_A, CH_A, CH_BB, CH_C];
const CHORDS_R = [CH_A, CH_C, CH_BB, CH_G];

export class Synth {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private pre!: GainNode;
  private bassBus!: GainNode;
  private stabBus!: GainNode;
  private noiseBuf!: AudioBuffer;
  private droneGain!: GainNode;
  private droneFilter!: BiquadFilterNode;
  private next = -1;
  private lastT = -1;
  muted = true;

  private ensure() {
    if (this.ctx) return;
    const AC: typeof AudioContext | undefined =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 10;
    comp.ratio.value = 6;
    comp.attack.value = 0.004;
    comp.release.value = 0.16;
    this.pre = ctx.createGain();
    this.pre.gain.value = 0.9;
    this.pre.connect(comp);
    comp.connect(this.master);
    this.master.connect(ctx.destination);

    // bass → tanh drive
    this.bassBus = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1;
      curve[i] = Math.tanh(x * 3.2) / Math.tanh(3.2);
    }
    shaper.curve = curve;
    shaper.oversample = "2x";
    const bassOut = ctx.createGain();
    bassOut.gain.value = 0.5;
    this.bassBus.connect(shaper);
    shaper.connect(bassOut);
    bassOut.connect(this.pre);

    // stabs → dotted-eighth echo
    this.stabBus = ctx.createGain();
    this.stabBus.gain.value = 0.55;
    const delay = ctx.createDelay(1);
    delay.delayTime.value = STEP * 3;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    this.stabBus.connect(this.pre);
    this.stabBus.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(this.pre);

    // white noise
    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    // drone: two detuned saws, A1
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0;
    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = "lowpass";
    this.droneFilter.frequency.value = 160;
    this.droneFilter.Q.value = 3;
    for (const det of [-9, 0, 8]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = det === 0 ? 55 : 110;
      o.detune.value = det;
      o.connect(this.droneFilter);
      o.start();
    }
    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.pre);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (!m) {
      this.ensure();
      void this.ctx?.resume();
    }
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.03);
    this.next = -1;
  }

  reset() {
    this.next = -1;
  }

  /** call every frame with the timeline position */
  tick(T: number, playing: boolean) {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    if (!playing) {
      this.droneGain.gain.setTargetAtTime(0, now, 0.08);
      this.next = -1;
      this.lastT = T;
      return;
    }
    if (this.next < 0 || Math.abs(T - this.lastT) > 0.3) this.next = Math.ceil(T / STEP - 1e-6);
    this.lastT = T;
    const total = TOTAL_BARS * 16;
    while (this.next < total && this.next * STEP < T + 0.16) {
      const when = Math.max(now + 0.005, now + (this.next * STEP - T));
      this.step(this.next, when);
      this.next++;
    }
  }

  // ---------------------------------------------------------------- voices
  private noise(t: number, dur: number, type: BiquadFilterType, f0: number, vol: number, q = 0.8, f1 = 0, attack = 0) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, t);
    if (f1 > 0) flt.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    if (attack > 0) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    } else {
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    src.connect(flt);
    flt.connect(g);
    g.connect(this.pre);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.03);
  }

  private tone(t: number, type: OscillatorType, f0: number, f1: number, glide: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + glide);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.pre);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  private kick(t: number, v = 1) {
    this.tone(t, "sine", 165, 43, 0.11, 0.34, 0.95 * v);
    this.noise(t, 0.018, "highpass", 1800, 0.25 * v);
  }
  private snare(t: number, v = 1) {
    this.noise(t, 0.17, "bandpass", 1900, 0.6 * v, 0.6);
    this.noise(t, 0.09, "highpass", 5000, 0.3 * v);
    this.tone(t, "triangle", 230, 150, 0.06, 0.1, 0.35 * v);
  }
  private hat(t: number, v = 1, open = false) {
    this.noise(t, open ? 0.2 : 0.035, "highpass", 7500, (open ? 0.2 : 0.16) * v);
  }
  private tom(t: number, f: number, v = 1) {
    this.tone(t, "sine", f * 1.6, f, 0.06, 0.22, 0.7 * v);
    this.noise(t, 0.05, "bandpass", 900, 0.3 * v, 1.5);
  }
  private tickSnd(t: number, v = 1) {
    this.noise(t, 0.022, "bandpass", 3200 + Math.random() * 1400, 0.3 * v, 4);
    this.tone(t, "square", 95, 60, 0.02, 0.03, 0.12 * v);
  }
  private ding(t: number) {
    this.tone(t, "sine", 2093, 2093, 0.01, 0.5, 0.09);
  }
  private crash(t: number, v = 1, dur = 1.3) {
    this.noise(t, dur, "highpass", 3500, 0.34 * v);
    this.noise(t, dur * 0.6, "bandpass", 900, 0.2 * v, 0.5);
  }
  private swish(t: number) {
    this.noise(t, 0.22, "bandpass", 7000, 0.5, 2.5, 500);
  }
  private spray(t: number, dur: number) {
    this.noise(t, dur, "highpass", 5200, 0.14, 0.7, 0, 0.04);
    this.noise(t, dur, "bandpass", 2600, 0.07, 3, 3400, 0.04);
  }
  private riser(t: number, dur: number, v = 0.4) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.Q.value = 2.2;
    flt.frequency.setValueAtTime(260, t);
    flt.frequency.exponentialRampToValueAtTime(7500, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + dur);
    g.gain.setValueAtTime(0.0001, t + dur + 0.005);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.pre);
    src.start(t);
    src.stop(t + dur + 0.05);
  }
  private impact(t: number, v = 1) {
    this.kick(t, 1.1 * v);
    this.tone(t, "sine", 90, 30, 0.7, 1.1, 0.8 * v);
    this.crash(t, v, 1.6);
    this.bass(t, 33, 0.8, 1);
  }
  private bass(t: number, midi: number, dur: number, v = 1, cutoff = 1500) {
    const ctx = this.ctx!;
    const f = mtof(midi);
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.Q.value = 5;
    flt.frequency.setValueAtTime(cutoff, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff * 0.14), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9 * v, t + 0.006);
    g.gain.setValueAtTime(0.9 * v, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [type, mul, vol] of [["sawtooth", 1, 0.7], ["square", 0.5, 0.5]] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f * mul;
      const og = ctx.createGain();
      og.gain.value = vol;
      o.connect(og);
      og.connect(flt);
      o.start(t);
      o.stop(t + dur + 0.03);
    }
    flt.connect(g);
    g.connect(this.bassBus);
  }
  private stab(t: number, notes: number[], dur: number, v = 1) {
    const ctx = this.ctx!;
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.Q.value = 2;
    flt.frequency.setValueAtTime(4200, t);
    flt.frequency.exponentialRampToValueAtTime(700, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const n of notes) {
      for (const det of [-11, 10]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = mtof(n);
        o.detune.value = det;
        o.connect(flt);
        o.start(t);
        o.stop(t + dur + 0.03);
      }
    }
    flt.connect(g);
    g.connect(this.stabBus);
  }
  private drone(t: number, level: number, cutoff: number) {
    this.droneGain.gain.setTargetAtTime(level, t, 0.12);
    this.droneFilter.frequency.setTargetAtTime(cutoff, t, 0.2);
  }

  // ---------------------------------------------------------------- score
  private step(n: number, t: number) {
    const bar = Math.floor(n / 16);
    const s = n % 16;
    const on = (p: string) => p[s] === "x";

    if (bar < 4) {
      // 条文：打字机 + 逼近的低鸣
      const k = n / 64;
      this.drone(t, 0.05 + 0.3 * k, 120 + 500 * k * k);
      for (let i = 0; i < 5; i++) {
        const st = 6 + i * 8;
        if (n >= st && n < st + 5) this.tickSnd(t, 0.8 + Math.random() * 0.4);
        if (n === st + 5) this.ding(t);
      }
      if (n === 44) this.riser(t, 2.0, 0.45);
      if (n >= 44) {
        const v = 0.4 + ((n - 44) / 20) * 0.8;
        this.tickSnd(t, v);
        if (n >= 54) this.tickSnd(t + STEP / 2, v);
      }
      if (n === 56) {
        this.kick(t, 1);
        this.noise(t, 0.25, "lowpass", 400, 0.6);
      }
      if (n >= 58 && s % 2 === 0) this.kick(t, 0.5 + (n - 58) * 0.08);
    } else if (bar < 8) {
      // 破：一笔一锤
      const g = bar - 4;
      this.drone(t, 0.16, 300);
      if (s === 0) {
        this.impact(t);
        const strokes = LOCKUP[g].strokes.length;
        for (let i = 1; i < strokes; i++) this.tom(t + (i * 0.8) / strokes, 150 - i * 9, 0.9);
      }
      if (s === 8) {
        this.swish(t);
        this.snare(t + 0.03, 1.1);
        this.bass(t + 0.03, 34, 0.5, 0.9);
      }
      if (s === 12 || s === 14) this.kick(t, 0.8);
      if (bar === 7 && s >= 12) this.snare(t, 0.5 + (s - 12) * 0.15);
    } else if (bar < 12) {
      // 喷
      this.drone(t, 0.07, 260);
      if (on(K_A)) this.kick(t);
      if (on(S_A)) this.snare(t, 0.9);
      if (on(H_A)) this.hat(t, s % 4 === 2 ? 1 : 0.6);
      const riff = bar % 2 ? RIFF_2 : RIFF_1;
      if (riff[s]) this.bass(t, riff[s], STEP * 1.7, 0.9, 1100);
      const rel = n - 8 * 16;
      if (rel % 12 === 0 && rel <= 36) this.spray(t, 0.72);
      if (bar === 8 && s === 0) this.crash(t, 0.7);
      if (bar === 11 && s >= 12) this.snare(t, 0.5 + (s - 12) * 0.12);
    } else if (bar < 16) {
      // 传单
      this.drone(t, 0.06, 300);
      if (on(K_B)) this.kick(t);
      if (on(S_B)) this.snare(t);
      this.hat(t, s % 2 ? 0.45 : 0.8, s === 14);
      const riff = bar % 2 ? RIFF_2 : RIFF_1;
      if (riff[s]) this.bass(t, riff[s], STEP * 1.7, 1, 1700);
      const ch = CHORDS[(bar - 12) % 4];
      if (s === 0) this.stab(t, ch, 0.5, 1);
      if (s === 6 || s === 10) this.stab(t, ch, 0.16, 0.8);
      if (bar === 12 && s === 0) this.crash(t, 0.8);
      if (bar === 15 && s >= 8) this.snare(t, 0.4 + (s - 8) * 0.08);
    } else if (bar < 20) {
      // 字样：抽掉鼓，只剩脉搏
      const rel = n - 16 * 16;
      this.drone(t, 0.2, 220 + rel * 6);
      if (s % 2 === 0) this.hat(t, 0.35);
      if (s === 0 || s === 6) this.bass(t, 33, STEP * 2.5, 0.75, 500);
      if (rel === 0) this.crash(t, 0.5, 2);
      if (rel === 12 || rel === 15 || rel === 18 || rel === 21) this.tickSnd(t, 1.2);
      if (rel === 24) {
        this.kick(t);
        this.stab(t, CH_A, 0.7, 1);
      }
      if (rel === 32 || rel === 34 || rel === 36 || rel === 38) this.tickSnd(t, 1.2);
      if (rel === 40) this.riser(t, 2.4, 0.5);
      if (rel >= 48) {
        if (s % 4 === 0) {
          this.kick(t);
          this.tom(t, 120 + (s / 4) * 16, 1);
        }
        this.snare(t, 0.3 + (s / 16) * 0.6);
        if (s >= 12) this.snare(t + STEP / 2, 0.5 + (s - 12) * 0.12);
      }
    } else if (bar < 28) {
      // 暴动
      const rb = bar - 20;
      this.drone(t, 0.05, 320);
      if (rb < 6) {
        if (on(K_R)) this.kick(t);
        if (on(S_R)) this.snare(t);
        this.hat(t, s % 2 ? 0.4 : 0.7);
        if (on(O_R)) this.hat(t, 1, true);
        const riff = rb % 2 ? RIFF_R2 : RIFF_R1;
        if (riff[s]) this.bass(t, riff[s], STEP * 1.5, 1, 2000);
        const ch = CHORDS_R[Math.floor(rb / 2 + (s >= 8 && rb % 2 ? 1 : 0)) % 4];
        if (s === 0 || s === 3 || s === 6 || s === 10 || s === 12) this.stab(t, ch, s === 0 ? 0.4 : 0.15, s === 0 ? 1 : 0.8);
        if (s === 0 && rb % 2 === 0) this.crash(t, 0.9);
      } else if (rb === 6) {
        if (s % 2 === 0) this.kick(t);
        if (s === 4 || s === 12) this.snare(t);
        this.hat(t, 0.7, s % 4 === 2);
        if (s % 2 === 0) this.bass(t, s >= 12 ? 34 : 33, STEP * 1.6, 1, 2400);
        if (s % 2 === 0) this.stab(t, s >= 8 ? CH_BB : CH_A, 0.14, 0.9);
        if (s === 0) {
          this.crash(t, 0.9);
          this.riser(t, 3.1, 0.5);
        }
      } else {
        if (s % 4 === 0) this.kick(t);
        this.snare(t, 0.35 + (s / 16) * 0.7);
        if (s >= 8) this.snare(t + STEP / 2, 0.3 + (s / 16) * 0.6);
        if (s % 4 === 0) this.bass(t, 33 + s / 4, STEP * 3, 1, 2400);
        if (s % 4 === 0) this.stab(t, [57 + s / 4, 64 + s / 4, 69 + s / 4], 0.3, 0.9);
      }
    } else {
      // 落款
      const eb = bar - 28;
      const fade = eb < 5 ? 0.26 : Math.max(0, 0.26 * (1 - (n - 33 * 16) / 44));
      this.drone(t, fade, 380);
      if (eb === 0 && s === 0) {
        this.impact(t, 1.2);
        this.stab(t, [45, 52, 57], 2.2, 1);
      }
      if (eb === 1 && s === 0) {
        this.kick(t, 1.1);
        this.tom(t, 70, 1);
        this.stab(t, CH_A, 1.2, 1);
      }
      if (eb === 2 && s % 4 === 0) {
        this.kick(t, 0.9);
        this.tom(t, 150 - s * 6, 1);
        this.bass(t, 33, 0.3, 0.9, 900);
      }
      if (eb === 3 && s === 0) {
        this.kick(t);
        this.crash(t, 0.5, 2.2);
        this.stab(t, [57, 64, 69, 76], 1.8, 1);
      }
      if (eb === 4 && s === 0) {
        this.kick(t, 0.8);
        this.stab(t, [57, 60, 64, 69], 2.6, 0.9);
        this.bass(t, 33, 1.4, 0.8, 500);
      }
      if (eb >= 5 && s === 0) this.kick(t, 0.6 - (eb - 5) * 0.15);
    }
  }
}
