/** Original procedural sound design. No sampled or external audio assets. */
type Ctx = AudioContext & { _noise?: AudioBuffer };

let ctx: Ctx | null = null;
let master: GainNode | null = null;
let bedBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let muted = false;
let playing = false;
let scheduled = 0;
let nextNote = 0;
let step = 0;
let lastEvent = -1;

function ac() {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new C() as Ctx;
    master = ctx.createGain();
    master.gain.value = 0.0001;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -22;
    compressor.knee.value = 16;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.012;
    compressor.release.value = 0.35;
    master.connect(compressor).connect(ctx.destination);

    bedBus = ctx.createGain();
    bedBus.gain.value = 0.42;
    bedBus.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.6;
    musicBus.connect(master);
    startDrone();
  }
  return ctx;
}

function noise(c: Ctx) {
  if (c._noise) return c._noise;
  const size = c.sampleRate * 2;
  const buffer = c.createBuffer(1, size, c.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < size; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.018 * white) / 1.018;
    data[i] = last * 3.4;
  }
  c._noise = buffer;
  return buffer;
}

function startDrone() {
  const c = ctx!;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 180;
  lp.Q.value = 0.7;
  const g = c.createGain();
  g.gain.value = 0.1;
  src.connect(lp).connect(g).connect(bedBus!);
  src.start();

  const hum = c.createOscillator();
  hum.type = "sine";
  hum.frequency.value = 55;
  const hg = c.createGain();
  hg.gain.value = 0.08;
  hum.connect(hg).connect(bedBus!);
  hum.start();

  const lfo = c.createOscillator();
  lfo.frequency.value = 0.08;
  const lg = c.createGain();
  lg.gain.value = 28;
  lfo.connect(lg).connect(lp.frequency);
  lfo.start();
}

function note(freq: number, at: number, length = 1.2, amp = 0.045, wave: OscillatorType = "sine") {
  if (!ctx || !musicBus || muted) return;
  const c = ctx;
  const o = c.createOscillator();
  o.type = wave;
  o.frequency.setValueAtTime(freq, at);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(amp, at + 0.025);
  g.gain.setValueAtTime(amp * 0.72, at + length * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2600;
  o.connect(lp).connect(g).connect(musicBus);
  o.start(at);
  o.stop(at + length + 0.03);
}

const scale = [0, 3, 5, 7, 10, 12, 15, 17]; // restrained Dorian palette

function schedule() {
  scheduled = 0;
  if (!ctx || !playing || muted) return;
  const c = ctx;
  const bpm = 84;
  const interval = 60 / bpm / 2;
  while (nextNote < c.currentTime + 0.32) {
    const octave = step % 8 === 0 ? 0 : step % 4 === 2 ? 1 : 0;
    const semitone = scale[(step * 3 + Math.floor(step / 8)) % scale.length] + octave * 12;
    const frequency = 110 * Math.pow(2, semitone / 12);
    note(frequency, nextNote, step % 4 === 0 ? 1.5 : 0.68, step % 4 === 0 ? 0.026 : 0.018, step % 8 === 0 ? "triangle" : "sine");
    if (step % 8 === 0) note(frequency / 2, nextNote, 1.8, 0.016, "sine");
    nextNote += interval;
    step++;
  }
  scheduled = window.setTimeout(schedule, 100);
}

export async function audioStart() {
  const c = ac();
  if (c.state === "suspended") await c.resume();
  muted = false;
  if (master) master.gain.setTargetAtTime(0.8, c.currentTime, 0.35);
}

export function audioState(on: boolean) {
  playing = on;
  if (!ctx || !musicBus) return;
  musicBus.gain.setTargetAtTime(on ? 0.62 : 0.18, ctx.currentTime, 0.35);
  if (on && !scheduled && !muted) {
    nextNote = ctx.currentTime + 0.06;
    schedule();
  }
  if (!on && scheduled) {
    clearTimeout(scheduled);
    scheduled = 0;
  }
}

export function audioMute(on: boolean) {
  muted = on;
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(on ? 0.0001 : 0.8, ctx.currentTime, 0.22);
  if (!on && playing && !scheduled) {
    nextNote = ctx.currentTime + 0.05;
    schedule();
  }
}

function ping(freq: number, amp = 0.065, duration = 0.16, type: OscillatorType = "sine") {
  if (!ctx || !master || muted) return;
  const c = ctx;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  const f = c.createBiquadFilter();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 0.73, t + duration);
  f.type = "lowpass";
  f.frequency.value = 3400;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(amp, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(f).connect(g).connect(master);
  o.start(t);
  o.stop(t + duration + 0.02);
}

export function cueEvents(from: number, to: number) {
  const cues: [number, () => void][] = [
    [5.55, () => ping(380, 0.07, 0.34, "triangle")],
    [7.3, () => ping(720, 0.045, 0.12)],
    [12.9, () => ping(620, 0.05, 0.22, "triangle")],
    [20.45, () => ping(940, 0.04, 0.11)],
    [28.25, () => ping(205, 0.06, 0.54, "sine")],
    [36.85, () => ping(1180, 0.05, 0.2)],
    [39.02, () => ping(680, 0.055, 0.08, "square")],
    [41.5, () => ping(820, 0.045, 0.08, "square")],
    [45.25, () => ping(540, 0.05, 0.26, "triangle")],
    [53.05, () => ping(880, 0.045, 0.4, "sine")],
  ];
  cues.forEach(([t, fn], i) => {
    if (from < t && to >= t && lastEvent !== i) {
      fn();
      lastEvent = i;
    }
  });
  if (to < from) lastEvent = -1;
}

export function uiClick() {
  ping(660, 0.03, 0.075, "sine");
}