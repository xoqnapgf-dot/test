// A small, dependency-free music-box / vintage-waltz synthesizer.
// Built directly on the Web Audio API using a look-ahead scheduler
// (the "two clocks" pattern) so the score stays perfectly sample-accurate
// and loops exactly every 20 seconds (96 BPM, 4/4, 8 bars).

import { BAR_SEC, BEAT_SEC, LOOP_SEC } from "../scene/stages";

const STEPS_PER_BAR = 8; // eighth-note grid
const BARS = 8;
const TOTAL_STEPS = STEPS_PER_BAR * BARS;
const STEP_SEC = BAR_SEC / STEPS_PER_BAR;
const SCHEDULE_AHEAD = 0.12;
const TICK_MS = 25;

// Triads as semitone offsets from A4 (root, third, fifth), chosen to sit in a
// warm music-box register. Progression: Am - F - C - G - Am - F - Dm - E,
// the closing E (dominant) resolves straight back into Am when the 20s
// animation loop repeats.
const CHORDS: [number, number, number][] = [
  [0, 3, 7], // Am
  [-4, 0, 3], // F
  [3, 7, 10], // C
  [-2, 2, 5], // G
  [0, 3, 7], // Am
  [-4, 0, 3], // F
  [5, 8, 12], // Dm
  [7, 11, 14], // E (raised 3rd for a dominant pull)
];

const PATTERN_A = [0, 1, 2, 1, 3, 2, 1, 2];
const PATTERN_B = [2, 1, 0, 1, 2, 3, 2, 1];

function freqFromSemitone(semi: number) {
  return 440 * Math.pow(2, semi / 12);
}

export type Toggle = { melody: boolean; bass: boolean; perc: boolean };

export class MusicEngine {
  ctx: AudioContext;
  private master: GainNode;
  private recordDest: MediaStreamAudioDestinationNode;
  private noiseBuffer: AudioBuffer;
  private timer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private started = false;
  loopStartTime = 0;
  mix: Toggle = { melody: true, bass: true, perc: true };

  constructor() {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.85;
    this.master.connect(this.ctx.destination);
    this.recordDest = this.ctx.createMediaStreamDestination();
    this.master.connect(this.recordDest);
    this.noiseBuffer = this.makeNoiseBuffer();
  }

  get recordStream(): MediaStream {
    return this.recordDest.stream;
  }

  setVolume(v: number) {
    this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
  }

  private makeNoiseBuffer() {
    const len = Math.floor(this.ctx.sampleRate * 0.3);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  /** Current position inside the 20s loop, in seconds, driven by the audio clock. */
  get progressSeconds(): number {
    if (!this.started) return 0;
    const t = this.ctx.currentTime - this.loopStartTime;
    return ((t % LOOP_SEC) + LOOP_SEC) % LOOP_SEC;
  }

  get isRunning() {
    return this.started && this.ctx.state === "running";
  }

  async play() {
    if (this.ctx.state === "suspended") await this.ctx.resume();
    if (!this.started) {
      this.started = true;
      this.loopStartTime = this.ctx.currentTime + 0.08;
      this.stepIndex = 0;
      this.nextStepTime = this.loopStartTime;
    }
    if (this.timer == null) {
      this.tick();
      this.timer = window.setInterval(() => this.tick(), TICK_MS);
    }
  }

  async pause() {
    if (this.timer != null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx.state === "running") await this.ctx.suspend();
  }

  seek(progress: number) {
    const p = ((progress % 1) + 1) % 1;
    this.loopStartTime = this.ctx.currentTime - p * LOOP_SEC;
    this.started = true;
    this.stepIndex = Math.ceil(p * TOTAL_STEPS);
    this.nextStepTime = this.loopStartTime + this.stepIndex * STEP_SEC;
  }

  private tick() {
    while (this.nextStepTime < this.ctx.currentTime + SCHEDULE_AHEAD) {
      this.scheduleStep(this.stepIndex, this.nextStepTime);
      this.stepIndex += 1;
      this.nextStepTime += STEP_SEC;
    }
  }

  private scheduleStep(stepIdxRaw: number, time: number) {
    const stepIdx = ((stepIdxRaw % TOTAL_STEPS) + TOTAL_STEPS) % TOTAL_STEPS;
    const barIndex = Math.floor(stepIdx / STEPS_PER_BAR) % BARS;
    const stepInBar = stepIdx % STEPS_PER_BAR;
    const [root, third, fifth] = CHORDS[barIndex];
    const tones = [root, third, fifth, root + 12, third + 12];
    const pattern = barIndex % 2 === 0 ? PATTERN_A : PATTERN_B;

    if (this.mix.melody) {
      const semi = tones[pattern[stepInBar]];
      this.pluck(freqFromSemitone(semi), time, 0.2, 0.11);
      if (stepInBar === 4) {
        // a soft echo an octave down, like a music box's secondary comb
        this.pluck(freqFromSemitone(semi - 12), time + STEP_SEC * 0.5, 0.1, 0.09);
      }
    }

    if (this.mix.bass) {
      if (stepInBar === 0) {
        this.bassNote(freqFromSemitone(root - 12), time, 0.5);
        this.thump(time);
      } else if (stepInBar === 4) {
        this.bassNote(freqFromSemitone(fifth - 12), time, 0.38);
      }
    }

    if (this.mix.perc && stepInBar % 2 === 1) {
      this.shaker(time, stepInBar === 7 ? 0.09 : 0.055);
    }
  }

  private pluck(freq: number, time: number, gainPeak: number, decay: number) {
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    const filt = this.ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(freq * 4 + 800, time);
    filt.Q.value = 0.4;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0015, time + decay);
    osc.connect(filt).connect(gain).connect(this.master);
    osc.start(time);
    osc.stop(time + decay + 0.05);
  }

  private bassNote(freq: number, time: number, decay: number) {
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    const osc2 = this.ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 1.004, time);
    const filt = this.ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 900;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.32, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.002, time + decay);
    osc.connect(filt);
    osc2.connect(filt);
    filt.connect(gain).connect(this.master);
    osc.start(time);
    osc2.start(time);
    osc.stop(time + decay + 0.05);
    osc2.stop(time + decay + 0.05);
  }

  private shaker(time: number, peak: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = 7000;
    filt.Q.value = 0.6;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    src.connect(filt).connect(gain).connect(this.master);
    src.start(time);
    src.stop(time + 0.08);
  }

  private thump(time: number) {
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(95, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.14);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.002, time + 0.16);
    osc.connect(gain).connect(this.master);
    osc.start(time);
    osc.stop(time + 0.18);
  }
}

export { BEAT_SEC };
