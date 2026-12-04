/**
 * 程序化配乐与音效（WebAudio 实时合成，无任何音频文件）
 * - 水下底噪：布朗噪声 + 随“出水程度”开合的低通
 * - 古筝式拨弦：五声音阶 (宫商角徵羽)
 * - 竹笛长音：正弦 + 颤音
 * - 音效：气泡、破卵、出水、呱呱
 */
type AC = AudioContext & { _noise?: AudioBuffer };

let ctx: AC | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let waterLP: BiquadFilterNode | null = null;
let started = false;
let muted = false;
let timer = 0;
let nextBeat = 0;
let beat = 0;
let filmT = 0;
let playing = false;

// D 宫五声：D E F# A B
const PENTA = [0, 2, 4, 7, 9];
const ROOT = 293.66;

// 旋律（音阶级数，-1 为休止），每拍一格
const MELODY = [
  0, -1, 2, 3, 4, -1, 3, 2,
  1, -1, 2, -1, 0, -1, -1, -1,
  3, -1, 4, 5, 4, -1, 3, 2,
  3, -1, 2, 1, 0, -1, -1, -1,
];

function ac() {
  if (!ctx) {
    const K = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new K() as AC;
    master = ctx.createGain();
    master.gain.value = 0.0001;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.9;
    // 简易混响（多抽头延迟）
    const dry = ctx.createGain();
    dry.gain.value = 1;
    musicBus.connect(dry).connect(master);
    [0.13, 0.21, 0.34].forEach((d, i) => {
      const dl = ctx!.createDelay(1);
      dl.delayTime.value = d;
      const g = ctx!.createGain();
      g.gain.value = 0.22 - i * 0.05;
      const lp = ctx!.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2400 - i * 500;
      musicBus!.connect(dl).connect(lp).connect(g).connect(master!);
    });
  }
  return ctx;
}

function noise(c: AC) {
  if (c._noise) return c._noise;
  const n = c.sampleRate * 3;
  const b = c.createBuffer(1, n, c.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.4;
  }
  c._noise = b;
  return b;
}

function startBed() {
  const c = ac();
  const src = c.createBufferSource();
  src.buffer = noise(c);
  src.loop = true;
  waterLP = c.createBiquadFilter();
  waterLP.type = "lowpass";
  waterLP.frequency.value = 520;
  const g = c.createGain();
  g.gain.value = 0.2;
  src.connect(waterLP).connect(g).connect(master!);
  src.start();

  const lfo = c.createOscillator();
  lfo.frequency.value = 0.08;
  const lg = c.createGain();
  lg.gain.value = 140;
  lfo.connect(lg).connect(waterLP.frequency);
  lfo.start();

  // 温暖的低音持续音
  [ROOT / 4, ROOT / 2 * 1.5].forEach((f, i) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const og = c.createGain();
    og.gain.value = i ? 0.012 : 0.03;
    o.connect(og).connect(musicBus!);
    o.start();
  });
}

function freqOf(deg: number, oct = 0) {
  const o = Math.floor(deg / 5);
  const d = ((deg % 5) + 5) % 5;
  return ROOT * Math.pow(2, (PENTA[d] + 12 * (o + oct)) / 12);
}

/** 古筝拨弦：三角波 + 快速衰减 + 泛音 */
function zheng(f: number, at: number, amp = 0.06) {
  const c = ac();
  const g = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(4200, at);
  lp.frequency.exponentialRampToValueAtTime(700, at + 1.4);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(amp, at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 2.4);
  [1, 2.005, 3.01].forEach((m, i) => {
    const o = c.createOscillator();
    o.type = i === 0 ? "triangle" : "sine";
    o.frequency.value = f * m;
    const og = c.createGain();
    og.gain.value = [1, 0.35, 0.12][i];
    o.connect(og).connect(lp);
    o.start(at);
    o.stop(at + 2.5);
  });
  // 按弦滑音
  lp.connect(g).connect(musicBus!);
}

/** 竹笛：正弦 + 颤音 + 气声 */
function flute(f: number, at: number, dur: number, amp = 0.045) {
  const c = ac();
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(f * 0.985, at);
  o.frequency.exponentialRampToValueAtTime(f, at + 0.08);
  const vib = c.createOscillator();
  vib.frequency.value = 5.2;
  const vg = c.createGain();
  vg.gain.setValueAtTime(0, at);
  vg.gain.linearRampToValueAtTime(f * 0.012, at + dur * 0.6);
  vib.connect(vg).connect(o.frequency);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(amp, at + 0.09);
  g.gain.setValueAtTime(amp, at + dur - 0.12);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.25);
  o.connect(g).connect(musicBus!);
  o.start(at);
  vib.start(at);
  o.stop(at + dur + 0.3);
  vib.stop(at + dur + 0.3);
}

function schedule() {
  timer = 0;
  if (!ctx || muted) return;
  const tempo = filmT > 44 ? 0.34 : 0.42; // 秒/拍
  while (playing && nextBeat < ctx.currentTime + 0.4) {
    const i = beat % MELODY.length;
    // 古筝琶音伴奏
    const arp = [0, 2, 4, 5, 4, 2][beat % 6];
    zheng(freqOf(arp, -1), nextBeat, 0.035);
    if (beat % 4 === 0) zheng(freqOf(0, -2), nextBeat, 0.05);
    // 竹笛旋律：13 秒后进入
    const m = MELODY[i];
    if (filmT > 13 && m >= 0) {
      let len = 1;
      while (MELODY[(i + len) % MELODY.length] === -1 && len < 4) len++;
      flute(freqOf(m, filmT > 44 ? 1 : 0), nextBeat, tempo * len * 0.95, filmT > 44 ? 0.05 : 0.036);
    }
    beat++;
    nextBeat += tempo;
  }
  timer = window.setTimeout(schedule, 120);
}

export async function audioStart() {
  const c = ac();
  if (c.state === "suspended") await c.resume();
  if (!started) {
    started = true;
    startBed();
  }
  muted = false;
  master!.gain.setTargetAtTime(0.85, c.currentTime, 0.4);
}

export function audioPlaying(v: boolean) {
  playing = v;
  if (!ctx) return;
  if (v) {
    nextBeat = Math.max(nextBeat, ctx.currentTime + 0.05);
    if (!timer) schedule();
  }
}

export function audioMute(v: boolean) {
  muted = v;
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(v ? 0.0001 : 0.85, ctx.currentTime, 0.2);
  if (!v && playing && !timer) {
    nextBeat = ctx.currentTime + 0.05;
    schedule();
  }
}

/** 同步影片时间与出水程度（0 水下 → 1 水上） */
export function audioSync(t: number, air: number) {
  filmT = t;
  if (ctx && waterLP) waterLP.frequency.setTargetAtTime(520 + air * 3800, ctx.currentTime, 0.2);
}

export function sfxBubble(p = 1) {
  if (!ctx || muted || !master) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(360 * p, t);
  o.frequency.exponentialRampToValueAtTime(1100 * p, t + 0.09);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.14);
}

export function sfxPop() {
  if (!ctx || muted) return;
  for (let i = 0; i < 6; i++) setTimeout(() => sfxBubble(0.8 + Math.random() * 0.8), i * 110 + Math.random() * 60);
}

export function sfxSplash() {
  if (!ctx || muted || !master) return;
  const t = ctx.currentTime;
  const s = ctx.createBufferSource();
  s.buffer = noise(ctx);
  s.playbackRate.value = 1.6;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2600, t);
  bp.frequency.exponentialRampToValueAtTime(400, t + 0.7);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.25, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
  s.connect(bp).connect(g).connect(master);
  s.start(t);
  s.stop(t + 0.85);
}

/** 呱——：锯齿波 + 共振峰 + 脉冲调制 */
export function sfxCroak(pitch = 1, amp = 0.12) {
  if (!ctx || muted || !master) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(130 * pitch, t);
  o.frequency.linearRampToValueAtTime(95 * pitch, t + 0.28);
  const am = ctx.createOscillator();
  am.type = "square";
  am.frequency.value = 38;
  const amG = ctx.createGain();
  amG.gain.value = 0.5;
  const f1 = ctx.createBiquadFilter();
  f1.type = "bandpass";
  f1.frequency.value = 700 * pitch;
  f1.Q.value = 5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(amp, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  const mod = ctx.createGain();
  mod.gain.value = 0.5;
  am.connect(amG).connect(mod.gain);
  o.connect(f1).connect(mod).connect(g).connect(master);
  o.start(t);
  am.start(t);
  o.stop(t + 0.35);
  am.stop(t + 0.35);
}
