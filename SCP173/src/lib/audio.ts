/**
 * 完全程序化生成的音效引擎 —— 不依赖任何外部音频文件。
 * 所有声音由 WebAudio 振荡器 / 噪声缓冲实时合成。
 */

type Ctx = AudioContext & { _scpNoise?: AudioBuffer };

let ctx: Ctx | null = null;
let master: GainNode | null = null;
let droneNodes: { stop: () => void } | null = null;
let enabled = false;

function ac(): Ctx {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC() as Ctx;
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }
  return ctx;
}

function noiseBuffer(c: Ctx): AudioBuffer {
  if (c._scpNoise) return c._scpNoise;
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    d[i] = last * 3.2;
  }
  c._scpNoise = buf;
  return buf;
}

export function isAudioOn() {
  return enabled;
}

export async function setAudio(on: boolean) {
  const c = ac();
  if (c.state === "suspended") await c.resume();
  enabled = on;
  if (!master) return;
  master.gain.cancelScheduledValues(c.currentTime);
  master.gain.setTargetAtTime(on ? 0.85 : 0, c.currentTime, 0.35);
  if (on && !droneNodes) droneNodes = startDrone();
}

/** 低频环境嗡鸣 + 荧光灯电流声 */
function startDrone() {
  const c = ac();
  if (!master) return null;
  const bus = c.createGain();
  bus.gain.value = 0.22;
  bus.connect(master);

  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 210;
  lp.Q.value = 0.8;
  lp.connect(bus);

  const oscs: OscillatorNode[] = [];
  [41.2, 55, 82.4, 61.7].forEach((f, i) => {
    const o = c.createOscillator();
    o.type = i % 2 ? "sawtooth" : "sine";
    o.frequency.value = f;
    o.detune.value = (i - 1.5) * 9;
    const g = c.createGain();
    g.gain.value = i === 0 ? 0.5 : 0.16;
    o.connect(g).connect(lp);
    o.start();
    oscs.push(o);
  });

  // 灯管 50Hz 嗡声
  const hum = c.createOscillator();
  hum.type = "square";
  hum.frequency.value = 100;
  const humG = c.createGain();
  humG.gain.value = 0.012;
  const humF = c.createBiquadFilter();
  humF.type = "bandpass";
  humF.frequency.value = 1100;
  hum.connect(humF).connect(humG).connect(bus);
  hum.start();

  // 通风系统噪声
  const air = c.createBufferSource();
  air.buffer = noiseBuffer(c);
  air.loop = true;
  const airF = c.createBiquadFilter();
  airF.type = "bandpass";
  airF.frequency.value = 420;
  airF.Q.value = 0.5;
  const airG = c.createGain();
  airG.gain.value = 0.1;
  air.connect(airF).connect(airG).connect(bus);
  air.start();

  // 缓慢起伏
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoG = c.createGain();
  lfoG.gain.value = 60;
  lfo.connect(lfoG).connect(lp.frequency);
  lfo.start();

  return {
    stop() {
      oscs.forEach((o) => o.stop());
      hum.stop();
      air.stop();
      lfo.stop();
    },
  };
}

/** 混凝土在地面上拖动 / 瞬移的刮擦声 */
export function sfxScrape(intensity = 1) {
  if (!enabled || !master) return;
  const c = ac();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.playbackRate.value = 0.7 + Math.random() * 0.5;

  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(900 + Math.random() * 600, t);
  bp.frequency.exponentialRampToValueAtTime(220, t + 0.3);
  bp.Q.value = 1.4;

  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5 * intensity, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

  src.connect(bp).connect(g).connect(master);
  src.start(t);
  src.stop(t + 0.4);

  // 低频冲击
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(38, t + 0.22);
  const og = c.createGain();
  og.gain.setValueAtTime(0.5 * intensity, t);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.connect(og).connect(master);
  o.start(t);
  o.stop(t + 0.4);
}

/** 心跳 */
export function sfxHeart(intensity = 1) {
  if (!enabled || !master) return;
  const c = ac();
  const t = c.currentTime;
  const beat = (at: number, amp: number) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(78, at);
    o.frequency.exponentialRampToValueAtTime(34, at + 0.13);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(amp * intensity, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
    o.connect(g).connect(master!);
    o.start(at);
    o.stop(at + 0.25);
  };
  beat(t, 0.5);
  beat(t + 0.19, 0.3);
}

/** 眨眼 —— 眼睑闭合的柔和摩擦 */
export function sfxBlink() {
  if (!enabled || !master) return;
  const c = ac();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2600;
  bp.Q.value = 0.9;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  src.connect(bp).connect(g).connect(master);
  src.start(t);
  src.stop(t + 0.15);
}

/** 颈椎断裂 */
export function sfxSnap() {
  if (!enabled || !master) return;
  const c = ac();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.playbackRate.value = 1.8;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  const g = c.createGain();
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  src.connect(hp).connect(g).connect(master);
  src.start(t);
  src.stop(t + 0.12);

  const o = c.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(220, t);
  o.frequency.exponentialRampToValueAtTime(28, t + 0.5);
  const og = c.createGain();
  og.gain.setValueAtTime(0.7, t);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  o.connect(og).connect(master);
  o.start(t);
  o.stop(t + 0.75);
}

/** UI 提示音 */
export function sfxBeep(freq = 880, dur = 0.07, amp = 0.09) {
  if (!enabled || !master) return;
  const c = ac();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "square";
  o.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(amp, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** 警报 */
export function sfxAlarm() {
  if (!enabled || !master) return;
  const c = ac();
  const t = c.currentTime;
  for (let i = 0; i < 3; i++) {
    const at = t + i * 0.5;
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(420, at);
    o.frequency.linearRampToValueAtTime(680, at + 0.22);
    o.frequency.linearRampToValueAtTime(420, at + 0.44);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1400;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.18, at + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.46);
    o.connect(f).connect(g).connect(master);
    o.start(at);
    o.stop(at + 0.5);
  }
}
