// 离线渲染整片配乐：每个段落单独用 OfflineAudioContext 渲染，按段落响度对齐后混入主缓冲，软限幅，导出 WAV
import { SR, type S, makeReverb } from './engine';
import { INTRO_ARR, SCENE_ARR, OUTRO_ARR, vaporArr } from './score';
import { BEAT, INTRO, TOTAL, N_SCENES, sceneStart, OUTRO_START, OUTRO_LEN, SCENE_LEN } from '../beat/timeline';

const PRE = 0.5;
const TAIL = 2.8;

// 每个段落的混响空间
const ROOM: Record<number, [number, number]> = { 4: [3.5, 0.5], 8: [3.2, 0.45], 9: [2.2, 0.35], 13: [2.0, 0.4], 14: [0.6, 0.1], 15: [0.3, 0.05], 16: [0.8, 0.12], 18: [0.9, 0.15], 2: [3, 0.4] };

export interface SectionStat { name: string; rms: number; peak: number; gain: number }
export interface MixResult { L: Float32Array; R: Float32Array; stats: SectionStat[]; peak: number; clipped: number }

async function renderOne(start: number, len: number, idx: number, arr: (s: S) => void | Promise<void>) {
  const total = Math.ceil((PRE + len + TAIL) * SR);
  const ac = new OfflineAudioContext(2, total, SR);
  const bus = ac.createGain();
  bus.gain.value = 0.8;
  // 轻压缩，让各乐器更融合
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 3;
  comp.attack.value = 0.01;
  comp.release.value = 0.2;
  bus.connect(comp);
  comp.connect(ac.destination);
  const [sec, wet] = ROOM[idx] ?? [1.8, 0.3];
  const rv = makeReverb(ac, sec, 2.6, wet);
  rv.output.connect(bus);
  const s: S = { ac, out: bus, rev: rv.input, pre: PRE, beat: BEAT };
  await arr(s);
  const buf = await ac.startRendering();
  void start;
  return buf;
}

export async function renderSoundtrack(onProgress?: (p: number, label: string) => void): Promise<MixResult> {
  const N = Math.ceil(TOTAL * SR) + SR;
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const jobs: { name: string; start: number; len: number; idx: number; arr: (s: S) => void | Promise<void>; target: number }[] = [];
  jobs.push({ name: '序', start: 0, len: INTRO, idx: -1, arr: INTRO_ARR, target: 0.09 });
  for (let i = 0; i < N_SCENES; i++) {
    const arr = i === 17 ? vaporArr : SCENE_ARR[i];
    jobs.push({ name: String(i + 1), start: sceneStart(i), len: SCENE_LEN, idx: i, arr, target: [4, 8].includes(i) ? 0.075 : 0.11 });
  }
  jobs.push({ name: '终', start: OUTRO_START, len: OUTRO_LEN, idx: 99, arr: OUTRO_ARR, target: 0.1 });
  const stats: SectionStat[] = [];
  // 并行渲染（每批 4 段），再按顺序混入
  const bufs: AudioBuffer[] = [];
  let done = 0;
  for (let j = 0; j < jobs.length; j += 4) {
    const batch = jobs.slice(j, j + 4);
    const rs = await Promise.all(batch.map((jb) => renderOne(jb.start, jb.len, jb.idx, jb.arr).then((b) => {
      done++;
      onProgress?.(done / jobs.length, jb.name);
      return b;
    })));
    bufs.push(...rs);
  }
  for (let j = 0; j < jobs.length; j++) {
    const jb = jobs[j];
    const buf = bufs[j];
    const a = buf.getChannelData(0);
    const b = buf.getChannelData(1);
    // 响度（主体窗口 RMS）
    const s0 = Math.floor(PRE * SR);
    const s1 = Math.floor((PRE + jb.len) * SR);
    let sum = 0;
    let pk = 0;
    for (let k = s0; k < s1; k++) {
      sum += a[k] * a[k] + b[k] * b[k];
      pk = Math.max(pk, Math.abs(a[k]), Math.abs(b[k]));
    }
    const rms = Math.sqrt(sum / (2 * (s1 - s0)));
    const gain = Math.min(3, Math.max(0.35, jb.target / Math.max(1e-5, rms)));
    stats.push({ name: jb.name, rms, peak: pk, gain });
    // 混入：段首 10ms 淡入；尾巴在下一段起点后 0.25 s 内淡出（保留一点交叠）
    const off = Math.floor((jb.start - PRE) * SR);
    const endKeep = Math.floor((PRE + jb.len + (jb.idx === 99 ? TAIL : 0.25)) * SR);
    const fadeLen = Math.floor(0.2 * SR);
    for (let k = 0; k < a.length; k++) {
      const o = off + k;
      if (o < 0 || o >= N) continue;
      let w = gain;
      if (k > endKeep) continue;
      if (jb.idx !== 99 && k > endKeep - fadeLen) w *= (endKeep - k) / fadeLen;
      L[o] += a[k] * w;
      R[o] += b[k] * w;
    }
  }
  onProgress?.(0.98, '混音');
  // 软限幅 + 峰值归一（-1 dBFS）
  let peak = 0;
  for (let k = 0; k < N; k++) peak = Math.max(peak, Math.abs(L[k]), Math.abs(R[k]));
  const pre = peak > 0.9 ? 0.9 / peak : 1;
  let clipped = 0;
  let p2 = 0;
  const sc = (x: number) => {
    const y = x * pre * 1.1;
    const ay = Math.abs(y);
    const o = ay < 0.7 ? y : Math.sign(y) * (0.7 + 0.3 * Math.tanh((ay - 0.7) / 0.3));
    return o;
  };
  for (let k = 0; k < N; k++) {
    L[k] = sc(L[k]);
    R[k] = sc(R[k]);
    p2 = Math.max(p2, Math.abs(L[k]), Math.abs(R[k]));
  }
  const norm = 0.891 / (p2 || 1);
  for (let k = 0; k < N; k++) {
    L[k] *= norm;
    R[k] *= norm;
    if (Math.abs(L[k]) >= 0.999 || Math.abs(R[k]) >= 0.999) clipped++;
  }
  // 结尾 1.2 s 淡出到静音
  const endS = Math.floor(TOTAL * SR);
  for (let k = endS - SR * 0.2; k < N; k++) {
    const w = Math.max(0, (endS + SR * 0.8 - k) / (SR * 1.0));
    L[k] *= Math.min(1, w);
    R[k] *= Math.min(1, w);
  }
  onProgress?.(1, '完成');
  return { L, R, stats, peak: 0.891, clipped };
}

export function encodeWav(L: Float32Array, R: Float32Array, len = Math.floor(TOTAL * SR)) {
  const n = Math.min(len, L.length);
  const buf = new ArrayBuffer(44 + n * 4);
  const v = new DataView(buf);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF');
  v.setUint32(4, 36 + n * 4, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 2, true);
  v.setUint32(24, SR, true);
  v.setUint32(28, SR * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    v.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true);
    v.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true);
    o += 4;
  }
  return new Blob([buf], { type: 'audio/wav' });
}

// 实时播放器：主缓冲 + AudioBufferSourceNode，按偏移量起播，保证音画同步与拖动
export class LivePlayer {
  ctx: AudioContext | null = null;
  buf: AudioBuffer | null = null;
  src: AudioBufferSourceNode | null = null;
  gain: GainNode | null = null;
  startedAt = 0;
  offset = 0;
  playing = false;
  muted = false;
  setMix(m: MixResult) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC({ sampleRate: SR });
    this.buf = this.ctx.createBuffer(2, m.L.length, SR);
    this.buf.copyToChannel(m.L as Float32Array<ArrayBuffer>, 0);
    this.buf.copyToChannel(m.R as Float32Array<ArrayBuffer>, 1);
    this.gain = this.ctx.createGain();
    this.gain.connect(this.ctx.destination);
  }
  time() {
    if (!this.ctx || !this.playing) return this.offset;
    return this.offset + (this.ctx.currentTime - this.startedAt);
  }
  play(from: number) {
    if (!this.ctx || !this.buf || !this.gain) return false;
    this.stopSrc();
    this.ctx.resume();
    const s = this.ctx.createBufferSource();
    s.buffer = this.buf;
    s.connect(this.gain);
    this.offset = from;
    this.startedAt = this.ctx.currentTime + 0.02;
    s.start(this.startedAt, Math.max(0, from));
    this.src = s;
    this.playing = true;
    return true;
  }
  pause() {
    this.offset = this.time();
    this.stopSrc();
    this.playing = false;
  }
  seek(t: number) {
    if (this.playing) this.play(t);
    else this.offset = t;
  }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.gain) this.gain.gain.value = m ? 0 : 1;
  }
  private stopSrc() {
    if (this.src) {
      try {
        this.src.stop();
      } catch {
        /* noop */
      }
      this.src.disconnect();
      this.src = null;
    }
  }
}
