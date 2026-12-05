// 配乐编排：同一段原创主旋律（D 小调五声，3 小节 12 拍）贯穿全片，每个版块换成那个时代/地域的乐器
import { type S, at, mtof, pluck, bellNote, wind, voice, strings, organ, piano, chip, chipNoise, drum, noiseHit, swell, P, bass, hum, fmEP, fmSax, makeReverb, SR } from './engine';

export const TONIC = 62; // D4
// [拍, 相对主音半音, 时值(拍)]
export const THEME: [number, number, number][] = [
  [0, 0, 1], [1, 3, 0.5], [1.5, 5, 0.5], [2, 7, 1.5], [3.5, 5, 0.5],
  [4, 10, 1], [5, 7, 0.5], [5.5, 5, 0.5], [6, 3, 1], [7, 5, 1],
  [8, 7, 0.5], [8.5, 5, 0.5], [9, 3, 0.5], [9.5, 0, 0.5], [10, 3, 1], [11, -2, 0.5], [11.5, 0, 0.5],
];
// 半小节和声根音（相对 D）与三和弦
export const ROOTS = [0, 0, -4, -2, -7, -5]; // Dm Dm Bb C Gm A
export const CHORDS: number[][] = [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-7, -4, 0], [-5, -1, 2]];

type Arr = (s: S) => void;
const mel = (s: S, f: (t: number, m: number, d: number, i: number) => void, tr = 0, skip?: (b: number) => boolean) =>
  THEME.forEach(([b, n, d], i) => {
    if (skip && skip(b)) return;
    f(at(s, b), TONIC + n + tr, d * s.beat, i);
  });
const chain = (s: S, v = 0.05, from = 0, to = 12) => {
  for (let b = from; b < to; b += 0.5) P.tick(s, at(s, b), v * (b % 1 === 0 ? 1 : 0.6));
};
const outWhoosh = (s: S, v = 0.12) => swell(s, at(s, 10.5), s.beat * 3, v);
const downbeat = (s: S, v = 0.25) => P.cymbal(s, at(s, 0), v * 0.6, 0.9);

export const INTRO_ARR: Arr = (s) => {
  // 纪录片式庄重低音弦乐 + 定音鼓；第二条字幕落在强拍（t=2.0）
  strings(s, at(s, 0), TONIC - 24, 1.9, 0.22, { bright: 900 });
  strings(s, at(s, 0), TONIC - 12, 1.9, 0.14, { bright: 1200 });
  strings(s, at(s, 0), TONIC - 9, 1.9, 0.1, { bright: 1200 });
  for (let k = 0; k < 8; k++) drum(s, at(s, 2) - 0.6 + k * 0.07, 0.08 + k * 0.03, { f0: 75, f1: 70, decay: 0.3, noise: 0.2, nf: 200, rev: 0.4 });
  drum(s, at(s, 4), 0.9, { f0: 90, f1: 55, decay: 1.4, noise: 0.3, nf: 300, rev: 0.5 });
  strings(s, at(s, 4), TONIC - 26, 2.8, 0.25, { bright: 1000 });
  strings(s, at(s, 4), TONIC - 14, 2.8, 0.16, { bright: 1400 });
  strings(s, at(s, 4), TONIC - 7, 2.8, 0.12, { bright: 1600 });
  bellNote(s, at(s, 4), TONIC + 12, 0.18, 'chime', 0.3);
  // 鹈鹕骑入：链条 + 车铃
  chain(s, 0.05, 7, 10);
  P.bell(s, at(s, 8.5), 0.35);
  swell(s, at(s, 8.6), 0.7, 0.14);
};

const A: Arr[] = [];
// 1 撒哈拉：手鼓 + 人声吟唱
A[0] = (s) => {
  downbeat(s);
  voice(s, at(s, 0), TONIC - 12, 6, 0.1, 'o', -0.3);
  voice(s, at(s, 0), TONIC - 5, 6, 0.06, 'u', 0.3);
  mel(s, (t, m, d) => voice(s, t, m - 12, d * 0.95, 0.2, ['a', 'o', 'e'][Math.floor(t * 3) % 3]));
  for (let b = 0; b < 12; b++) {
    P.frameLow(s, at(s, b), b % 4 === 0 ? 0.8 : 0.5);
    P.frameHigh(s, at(s, b + 0.5), 0.35);
    if (b % 2 === 1) P.clap(s, at(s, b), 0.3);
  }
  voice(s, at(s, 4.2), 50, 0.9, 0.18, 'u', 0.4, 45); // 牛哞（原创共振峰合成）
  voice(s, at(s, 4.6), 60, 0.3, 0.2, 'e', -0.4, 64); // 牧人：嘿！
  chain(s);
  outWhoosh(s);
};
// 2 埃及：竖琴 + 叉铃；定格时整体停住
A[1] = (s) => {
  downbeat(s);
  const frozen = (b: number) => b >= 3.9 && b < 8.4;
  mel(s, (t, m) => pluck(s, t, m, 0.5, 'harp', { pan: 0.1 }), 0, frozen);
  for (const b of [0, 1, 2, 3]) CHORDS[Math.floor(b / 2)].forEach((n, k) => pluck(s, at(s, b + k * 0.12), TONIC - 12 + n, 0.25, 'harp', { pan: -0.3 }));
  for (const b of [8.5, 9.5, 10.5, 11]) CHORDS[4 + Math.floor((b - 8) / 2)].forEach((n, k) => pluck(s, at(s, b + k * 0.1), TONIC - 12 + n, 0.22, 'harp', { pan: -0.3 }));
  // 定格瞬间：竖琴刮奏 + 持续音
  for (let k = 0; k < 14; k++) pluck(s, at(s, 3.9) + k * 0.03, TONIC + [0, 3, 5, 7, 10][k % 5] + 12 * Math.floor(k / 5), 0.25, 'harp', { pan: 0.4 });
  strings(s, at(s, 4), TONIC - 12, 2.0, 0.08, { bright: 800 });
  for (let b = 0; b < 12; b += 1) {
    if (frozen(b)) continue;
    P.shaker(s, at(s, b + 0.5), 0.3);
    if (b % 2 === 0) P.frameLow(s, at(s, b), 0.6);
  }
  chain(s, 0.05, 0, 3.9);
  chain(s, 0.05, 8.5, 12);
  outWhoosh(s);
};
// 3 汉：编钟 + 建鼓
A[2] = (s) => {
  downbeat(s);
  mel(s, (t, m) => bellNote(s, t, m, 0.35, 'bianzhong', 0.15));
  for (let b = 0; b < 12; b += 2) bellNote(s, at(s, b), TONIC - 12 + ROOTS[b / 2], 0.25, 'bianzhong', -0.3);
  for (let b = 0; b < 12; b++) drum(s, at(s, b), b % 4 === 0 ? 0.8 : 0.35, { f0: 95, f1: 60, decay: 0.5, noise: 0.15, nf: 300, rev: 0.35 });
  bellNote(s, at(s, 4), TONIC - 24, 0.5, 'temple', 0); // 榜题出现
  chain(s);
  outWhoosh(s);
};
// 4 唐：琵琶（长音轮指）+ 拍板；风起
A[3] = (s) => {
  downbeat(s);
  mel(s, (t, m, d) => {
    if (d >= s.beat * 1) for (let k = 0; k < d / 0.07; k++) pluck(s, t + k * 0.07, m, 0.22 + (k === 0 ? 0.15 : 0), 'pipa', { pan: 0.1 });
    else pluck(s, t, m, 0.42, 'pipa', { pan: 0.1 });
  });
  for (let b = 0; b < 12; b += 4) P.wood(s, at(s, b), 0.6, 1500, -0.2);
  for (let b = 0; b < 12; b += 1) P.wood(s, at(s, b + 0.5), 0.15, 2200, 0.2);
  // 扫弦 + 风声
  [0, 3, 7, 12].forEach((n, k) => pluck(s, at(s, 4) + k * 0.02, TONIC - 12 + n, 0.4, 'pipa', { pan: -0.2 }));
  noiseHit(s, at(s, 3.8), 0.18, 4 * s.beat, 'bandpass', 400, 2, 0, 0.3, 2200);
  chain(s);
  outWhoosh(s);
};
// 5 宋：古琴（滑音、泛音），极疏
A[4] = (s) => {
  downbeat(s, 0.15);
  mel(s, (t, m, _d, i) => pluck(s, t, m - 12, 0.6, 'qin', { glide: i % 3 === 1 ? 0.94 : undefined }), 0, (b) => b >= 4 && b < 8);
  [12, 19, 24].forEach((n, k) => bellNote(s, at(s, 4.5 + k * 1.1), TONIC + n, 0.18, 'harmonic', 0.2 - k * 0.2));
  bellNote(s, at(s, 6), TONIC - 19, 0.18, 'temple', -0.5);
  P.tick(s, at(s, 0), 0.04);
  chain(s, 0.03);
  outWhoosh(s, 0.08);
};
// 6 清明上河图：笛子 + 锣鼓
A[5] = (s) => {
  downbeat(s);
  mel(s, (t, m, d) => wind(s, t, m + 12, d * 0.92, 0.2, 'dizi', 0.15));
  for (let b = 0; b < 12; b++) {
    drum(s, at(s, b), b % 2 ? 0.35 : 0.6, { f0: 180, f1: 120, decay: 0.2, noise: 0.3, nf: 900 });
    if (b % 2 === 1) noiseHit(s, at(s, b + 0.5), 0.15, 0.25, 'bandpass', 5000, 0.8, 0.3, 0.2);
  }
  for (let b = 0; b < 12; b += 2) P.gong(s, at(s, b), 0.25, 600, 1.2);
  for (let k = 0; k < 7; k++) voice(s, at(s, 4) + k * 0.05, 55 + (k % 4) * 3, 0.7, 0.07, 'a', (k - 3) * 0.2, 50 + k); // “哇”
  chain(s);
  outWhoosh(s);
};
// 7 玛雅：陶笛 + 木鼓；每圈踏板一声木响
A[6] = (s) => {
  downbeat(s);
  mel(s, (t, m, d) => wind(s, t, m + 12, d * 0.9, 0.22, 'ocarina', 0.1));
  for (let b = 0; b < 12; b++) P.slit(s, at(s, b), b % 2 ? 0.35 : 0.55, b % 2 ? 330 : 260);
  for (let b = 0; b < 12; b += 0.5) P.shaker(s, at(s, b), 0.12, -0.3);
  for (let r = 0; r < 6; r++) P.wood(s, at(s, r * 2), 0.5, 1200, 0.4);
  voice(s, at(s, 4), TONIC - 17, 1.4, 0.18, 'o'); // 海螺号
  chain(s, 0.04);
  outWhoosh(s);
};
// 8 莫卧儿：西塔琴 + 塔布拉鼓 + 坦普拉持续音
A[7] = (s) => {
  downbeat(s);
  for (let b = 0; b < 12; b += 1) pluck(s, at(s, b), [TONIC - 17, TONIC - 12, TONIC - 12, TONIC - 24][b % 4], 0.18, 'sitar', { pan: -0.4 });
  mel(s, (t, m, _d, i) => pluck(s, t, m, 0.42, 'sitar', { pan: 0.2, glide: i % 2 ? 0.94 : undefined }), 0, (b) => b >= 4 && b < 6);
  for (let k = 0; k < 16; k++) pluck(s, at(s, 4) + k * 0.06, TONIC + [0, 3, 5, 7, 10][k % 5] + 12 * Math.floor(k / 5), 0.3, 'sitar', { pan: 0.3 });
  const theka = 'GNNGGNNG';
  for (let b = 0; b < 12; b += 0.5) {
    const c = theka[(b * 2) % 8];
    if (c === 'G') P.tablaGe(s, at(s, b), 0.5);
    P.tablaNa(s, at(s, b), c === 'N' ? 0.35 : 0.2);
  }
  chain(s, 0.04);
  outWhoosh(s);
};
// 9 八大：箫，大量留白；翻白眼时一声木鱼
A[8] = (s) => {
  downbeat(s, 0.12);
  mel(s, (t, m, d) => wind(s, t, m, d * 0.95, 0.24, 'xiao'), 0, (b) => (b > 2 && b < 8) || b % 1 !== 0);
  wind(s, at(s, 4.6), TONIC - 5, s.beat * 3.2, 0.1, 'xiao', -0.2);
  noiseHit(s, at(s, 3), 0.02, s.beat * 6, 'bandpass', 600, 0.6, 0, 0.4);
  P.wood(s, at(s, 4.3), 0.6, 520);
  P.wood(s, at(s, 4.8), 0.4, 520);
  chain(s, 0.025, 0, 4);
  chain(s, 0.025, 6, 12);
  outWhoosh(s, 0.07);
};
// 10 皮影：甘美兰
A[9] = (s) => {
  downbeat(s, 0.15);
  P.gong(s, at(s, 0), 0.5, 65, 4);
  mel(s, (t, m) => bellNote(s, t, m, 0.32, 'saron', 0.2));
  for (let b = 0; b < 12; b += 0.5) bellNote(s, at(s, b), TONIC + 12 + [0, 7, 3, 7][(b * 2) % 4], 0.08, 'bonang', -0.4);
  for (let b = 2; b < 12; b += 4) P.gong(s, at(s, b), 0.3, 130, 2);
  for (let b = 0; b < 12; b += 0.5) drum(s, at(s, b), (b * 2) % 3 === 0 ? 0.4 : 0.2, { f0: 200, f1: 150, decay: 0.12, noise: 0.3, nf: 1200 });
  P.bell(s, at(s, 4.5), 0.35);
  for (let k = 0; k < 4; k++) noiseHit(s, at(s, 4 + k * 0.25), 0.3, 0.1, 'bandpass', 3800, 3, 0.4, 0.1); // 铁片 kecrek
  outWhoosh(s);
};
// 11 浮世绘：三味线 + 拍子木 + 太鼓；白雨
A[10] = (s) => {
  P.wood(s, at(s, 0), 0.8, 1900);
  P.wood(s, at(s, 0.25), 0.7, 1900);
  mel(s, (t, m) => pluck(s, t, m, 0.45, 'shamisen', { pan: 0.15 }));
  for (let b = 0; b < 12; b += 2) P.taiko(s, at(s, b), 0.5);
  noiseHit(s, at(s, 3.9), 0.25, 4.6 * s.beat, 'lowpass', 3500, 0.5, 0, 0.3);
  drum(s, at(s, 4), 0.6, { f0: 50, f1: 30, decay: 1.8, noise: 0.8, nf: 150, rev: 0.6 });
  chain(s);
  outWhoosh(s);
};
// 12 星月夜：弦乐
A[11] = (s) => {
  downbeat(s, 0.2);
  mel(s, (t, m, d) => strings(s, t, m + 12, d, 0.13, { pan: 0.2, bright: 3200 }));
  for (let h = 0; h < 6; h++) CHORDS[h].forEach((n) => strings(s, at(s, h * 2), TONIC - 12 + n, s.beat * 2, 0.06, { pan: -0.3, bright: 1500 }));
  for (let h = 0; h < 6; h++) bass(s, at(s, h * 2), TONIC - 24 + ROOTS[h], s.beat * 2, 0.25, 'sub');
  for (let k = 0; k < 16; k++) pluck(s, at(s, 4) + k * 0.05, TONIC + [0, 3, 7, 10][k % 4] + 12 * Math.floor(k / 4) - 12, 0.18, 'harp', { pan: 0.4 });
  chain(s, 0.04);
  outWhoosh(s);
};
// 13 呐喊：弦乐突然走调尖叫
A[12] = (s) => {
  downbeat(s, 0.2);
  mel(s, (t, m, d) => strings(s, t, m + 12, d, 0.13, { pan: 0.1, bright: 3000 }), 0, (b) => b >= 4 && b < 6.5);
  for (let h = 0; h < 6; h++) if (h !== 2) CHORDS[h].forEach((n) => strings(s, at(s, h * 2), TONIC - 12 + n, s.beat * 2, 0.06, { bright: 1500 }));
  [0, 1, 6, 11].forEach((n, k) => strings(s, at(s, 4), TONIC + 12 + n, s.beat * 2.4, 0.11, { bend: 700 + k * 80, trem: 14, bright: 5000, pan: (k - 1.5) * 0.3 }));
  for (let h = 0; h < 6; h++) bass(s, at(s, h * 2), TONIC - 24 + ROOTS[h], s.beat * 2, 0.22);
  chain(s, 0.04);
  outWhoosh(s);
};
// 14 诺斯费拉图：默片钢琴 + 管风琴；结尾“通电”
A[13] = (s) => {
  downbeat(s, 0.12);
  mel(s, (t, m) => piano(s, t, m + 12, 0.35, 0.15), 0, (b) => b >= 4 && b < 6);
  for (let b = 0; b < 12; b++) {
    const h = Math.floor(b / 2);
    if (b >= 4 && b < 6) continue;
    if (b % 2 === 0) piano(s, at(s, b), TONIC - 24 + ROOTS[h], 0.3, -0.2);
    else CHORDS[h].forEach((n) => piano(s, at(s, b), TONIC - 12 + n, 0.12, -0.2));
  }
  for (let k = 0; k < 18; k++) [0, 3, 6, 9].forEach((n) => piano(s, at(s, 4) + k * 0.055, TONIC + n, 0.06, 0, 0.1)); // 减七和弦震音
  organ(s, at(s, 4), TONIC - 24, s.beat * 2.2, 0.12);
  organ(s, at(s, 4), TONIC - 23, s.beat * 2.2, 0.08);
  organ(s, at(s, 8), TONIC - 12, s.beat * 2, 0.06);
  // 通电嗡鸣
  const ac = s.ac;
  const o = ac.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(60, at(s, 10));
  o.frequency.exponentialRampToValueAtTime(240, at(s, 12));
  const g = ac.createGain();
  g.gain.setValueAtTime(0, at(s, 10));
  g.gain.linearRampToValueAtTime(0.08, at(s, 12));
  g.gain.linearRampToValueAtTime(0, at(s, 12) + 0.05);
  o.connect(g);
  g.connect(s.out);
  o.start(at(s, 10));
  o.stop(at(s, 12) + 0.1);
  for (let k = 0; k < 10; k++) noiseHit(s, at(s, 10 + k * 0.2), 0.15, 0.03, 'highpass', 3000, 1, 0, 0.05);
};
// 15 示波器：正弦蜂鸣 + 电子管嗡声；转错旋钮时音高随李萨如扭曲
A[14] = (s) => {
  hum(s, at(s, 0), 12 * s.beat, 0.05);
  const ac = s.ac;
  mel(s, (t, m, d) => {
    const o = ac.createOscillator();
    o.frequency.value = mtof(m + 12);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.01);
    g.gain.setValueAtTime(0.16, t + d * 0.85);
    g.gain.linearRampToValueAtTime(0, t + d);
    // 李萨如扭曲：第 4 拍起一拍内大幅音高摆动，下一拍弹回
    const tw0 = at(s, 4);
    if (t + d > tw0 && t < tw0 + s.beat * 1.3) {
      const lfo = ac.createOscillator();
      lfo.frequency.value = 9;
      const lg = ac.createGain();
      lg.gain.setValueAtTime(0, tw0);
      lg.gain.linearRampToValueAtTime(900, tw0 + 0.04);
      lg.gain.setValueAtTime(900, tw0 + s.beat);
      lg.gain.linearRampToValueAtTime(0, tw0 + s.beat + 0.15);
      lfo.connect(lg);
      lg.connect(o.detune);
      lfo.start(t);
      lfo.stop(t + d + 0.1);
    }
    o.connect(g);
    g.connect(s.out);
    const r = ac.createGain();
    r.gain.value = 0.15;
    g.connect(r);
    r.connect(s.rev);
    o.start(t);
    o.stop(t + d + 0.05);
  });
  for (let b = 0; b < 12; b++) drum(s, at(s, b), 0.25, { f0: 1000, f1: 990, decay: 0.03 });
  noiseHit(s, at(s, 3.95), 0.2, 0.08, 'bandpass', 1200, 3, 0.4, 0); // 旋钮咔哒
  noiseHit(s, at(s, 4.95), 0.2, 0.08, 'bandpass', 1200, 3, 0.4, 0);
  outWhoosh(s, 0.08);
};
// 16 8-bit：两方波 + 三角 + 噪声
A[15] = (s) => {
  mel(s, (t, m, d) => chip(s, t, m + 12, d * 0.9, 0.11, 'sq25', 0.15));
  mel(s, (t, m, d) => chip(s, t, m + 5, d * 0.9, 0.06, 'sq50', -0.15));
  for (let b = 0; b < 12; b += 0.5) chip(s, at(s, b), TONIC - 24 + ROOTS[Math.floor(b / 2)] + (b % 1 ? 12 : 0), 0.22, 0.18, 'tri');
  for (let b = 0; b < 12; b += 0.5) chipNoise(s, at(s, b), b % 1 ? 0.04 : 0.12, b % 2 === 1 ? 0.12 : 0.06, b % 1 !== 0);
  // 跳跃
  for (const u of [1.45, 4.05]) chip(s, s.pre + u, 60, 0.18, 0.1, 'sq50', 0, 12);
  // 吃金币（原创：上行四度两连音）
  for (const u of [1.92, 4.48]) {
    chip(s, s.pre + u, 81, 0.06, 0.1, 'sq25');
    chip(s, s.pre + u + 0.06, 86, 0.25, 0.1, 'sq25');
  }
  // 1UP（原创琶音）
  [74, 78, 81, 86, 90, 93].forEach((m, k) => chip(s, at(s, 4) + k * 0.07, m, 0.07, 0.09, 'sq12'));
};
// 17 聊天窗口：MIDI 铃声 + 原创消息提示音
A[16] = (s) => {
  const ping = (t: number, v = 0.25) => {
    bellNote(s, t, 88, v, 'glock', 0.3);
    bellNote(s, t + 0.09, 83, v * 0.8, 'glock', 0.3);
  };
  mel(s, (t, m, d) => {
    chip(s, t, m + 12, d * 0.8, 0.05, 'sq50', 0.1);
    pluck(s, t, m + 12, 0.25, 'kalimba', { pan: 0.1 });
  });
  for (let h = 0; h < 6; h++) CHORDS[h].forEach((n) => pluck(s, at(s, h * 2 + 1), TONIC + n, 0.12, 'kalimba', { pan: -0.3 }));
  for (let b = 1; b < 12; b += 2) ping(s.pre + b * s.beat, 0.12);
  ping(at(s, 0.2), 0.3);
  // 窗口抖动（强拍）
  for (let k = 0; k < 10; k++) drum(s, at(s, 4) + k * 0.045, 0.4 - k * 0.03, { f0: 140, f1: 100, decay: 0.05, noise: 0.5, nf: 800, type: 'square' });
  for (let k = 0; k < 24; k++) if (k % 3 !== 2) P.tick(s, at(s, 8.8) + k * 0.09, 0.12); // 打字
  outWhoosh(s, 0.08);
};
// 19 竖屏：流行节拍
A[18] = (s) => {
  for (let b = 0; b < 12; b++) {
    if (b % 2 === 0) P.kick808(s, at(s, b), 0.8);
    if (b % 4 === 2) P.kick808(s, at(s, b + 1.5), 0.5);
    if (b % 2 === 1) P.clap(s, at(s, b), 0.45);
    P.hat(s, at(s, b), 0.12);
    P.hat(s, at(s, b + 0.5), 0.08);
    P.hat(s, at(s, b + 0.75), 0.05);
  }
  mel(s, (t, m, d) => {
    chip(s, t, m + 12, Math.min(d, 0.22), 0.06, 'sq25', 0.1);
    pluck(s, t, m + 12, 0.25, 'pipa', { pan: -0.1 });
  });
  for (let h = 0; h < 6; h++) bass(s, at(s, h * 2), TONIC - 24 + ROOTS[h], s.beat * 1.6, 0.3, 'sub');
  for (let k = 0; k < 8; k++) chip(s, at(s, 4) + k * 0.06, 72 + k * 3, 0.06, 0.06, 'sq50', 0.4, 5); // 点赞泡泡
  outWhoosh(s, 0.1);
};
// 20 代码美学：干净的钢琴 + 合成器
A[19] = (s) => {
  downbeat(s, 0.12);
  mel(s, (t, m) => piano(s, t, m + 12, 0.32, 0.1));
  for (let h = 0; h < 6; h++) {
    CHORDS[h].forEach((n) => strings(s, at(s, h * 2), TONIC + n - 12, s.beat * 2, 0.04, { bright: 1200, pan: -0.2 }));
    for (let k = 0; k < 4; k++) bellNote(s, at(s, h * 2 + k * 0.5), TONIC + 12 + CHORDS[h][k % 3] + (k === 3 ? 12 : 0), 0.06, 'glock', 0.35);
    bass(s, at(s, h * 2), TONIC - 24 + ROOTS[h], s.beat * 2, 0.18);
  }
  swell(s, at(s, 3.6), 0.8, 0.06, 2000, 12000);
  for (let k = 0; k < 40; k++) if (k % 5 !== 4) P.tick(s, at(s, 1.1) + k * 0.1, 0.05);
};

// 18 蒸汽波：先合成 151.2 BPM、高 4 半音的 80 年代商场音乐，再当磁带处理
export async function renderVaporSource() {
  const SB = 60 / 151.2;
  const PRE_B = 1;
  const nBeats = 18;
  const len = Math.ceil((PRE_B + nBeats) * SB * SR + SR * 2);
  const ac = new OfflineAudioContext(2, len, SR);
  const master = ac.createGain();
  master.gain.value = 0.9;
  master.connect(ac.destination);
  const rv = makeReverb(ac, 1.6, 3, 0.25);
  rv.output.connect(master);
  const s: S = { ac, out: master, rev: rv.input, pre: PRE_B * SB, beat: SB };
  const T = TONIC + 4;
  // 大七/小九和弦：Bbmaj7 Am9 Gm9 C9sus（原调）→ +4
  const prog: number[][] = [[-4, 0, 3, 7], [-5, -2, 2, 6], [-7, -4, 0, 2, 5], [-2, 3, 5, 8]];
  for (let bar = 0; bar < 4; bar++) {
    const ch = prog[bar];
    for (const b of [0, 1.5, 2.5]) ch.forEach((n) => fmEP(s, at(s, bar * 4 + b), T + n - 2, SB * (b === 0 ? 1.4 : 0.9), 0.07, -0.2));
    bass(s, at(s, bar * 4), T - 24 + ch[0] + 12, SB * 1.8, 0.28, 'fretless', bar ? T - 24 + prog[bar - 1][0] + 12 : undefined);
    bass(s, at(s, bar * 4 + 2.5), T - 24 + ch[0] + 19, SB * 1.2, 0.2, 'fretless', T - 24 + ch[0] + 12);
  }
  // FM 萨克斯：主旋律变奏
  THEME.forEach(([b, n, d], i) => fmSax(s, at(s, b + (i % 4 === 3 ? 0.25 : 0)), T + n, d * SB * 0.95, 0.11, 0.15));
  fmSax(s, at(s, 12), T + 7, SB * 2, 0.1, 0.15);
  fmSax(s, at(s, 14), T + 12, SB * 2, 0.1, 0.15);
  // 门限混响鼓
  const gate = ac.createGain();
  gate.gain.value = 0;
  const grv = makeReverb(ac, 0.8, 1.2, 1.0);
  grv.output.connect(gate);
  gate.connect(master);
  const gs: S = { ...s, rev: grv.input };
  for (let b = 0; b < 16; b++) {
    if (b % 2 === 0) P.kick(s, at(s, b), 0.5);
    if (b % 2 === 1) {
      P.snare(gs, at(s, b), 0.55);
      gate.gain.setValueAtTime(0.9, at(s, b));
      gate.gain.setValueAtTime(0.9, at(s, b) + 0.22);
      gate.gain.linearRampToValueAtTime(0, at(s, b) + 0.24);
    }
    P.shaker(s, at(s, b + 0.5), 0.1);
  }
  return { buf: await ac.startRendering(), SB, pre: PRE_B * SB };
}

export async function vaporArr(s: S) {
  const { buf, SB, pre } = await renderVaporSource();
  const ac = s.ac;
  const R = 0.7937;
  // 磁带链：detune 摇晃 → 4kHz 低通 → 长混响（湿声高）
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 4000;
  lp.Q.value = 0.5;
  const dry = ac.createGain();
  dry.gain.value = 0.55;
  const verb = makeReverb(ac, 4.2, 2.2, 0.75);
  lp.connect(dry);
  dry.connect(s.out);
  lp.connect(verb.input);
  verb.output.connect(s.out);
  const wow = ac.createOscillator();
  wow.frequency.value = 0.5;
  const wg = ac.createGain();
  wg.gain.value = 14;
  wow.connect(wg);
  wow.start(s.pre - 0.2);
  wow.stop(s.pre + 7);
  const seg = (when: number, offset: number, outDur: number, r0: number, r1: number, loop?: [number, number]) => {
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(r0, when);
    if (r1 !== r0) src.playbackRate.linearRampToValueAtTime(r1, when + outDur);
    wg.connect(src.detune);
    if (loop) {
      src.loop = true;
      src.loopStart = loop[0];
      src.loopEnd = loop[1];
    }
    const g = ac.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(1, when + 0.008);
    g.gain.setValueAtTime(1, when + outDur - 0.008);
    g.gain.linearRampToValueAtTime(0, when + outDur);
    src.connect(g);
    g.connect(lp);
    src.start(when, Math.max(0, offset));
    src.stop(when + outDur + 0.01);
  };
  // A：进入时“磁带减速”1 → 0.79（0.5 s），使第 4 拍对齐
  const consumedA = 0.5 * (1 + R) / 2 + 1.5 * R;
  const srcAt4 = pre + 4 * SB;
  seg(at(s, 0), srcAt4 - consumedA, 0.5, 1, R);
  seg(at(s, 0) + 0.5, srcAt4 - 1.5 * R, 1.5, R, R);
  // B：跳针——截取半拍循环 4 次
  seg(at(s, 4), srcAt4, 1.0, R, R, [srcAt4, srcAt4 + SB / 2]);
  // C：接回正常播放（从第 6 拍）
  seg(at(s, 6), pre + 6 * SB, 2.6, R, R);
  // D：离开时“磁带加速”回原速，落在强拍
  seg(at(s, 6) + 2.6, pre + 6 * SB + 2.6 * R, 0.4, R, 1);
  // 磁带底噪
  noiseHit(s, at(s, 0), 0.012, 6, 'bandpass', 5000, 0.4, 0, 0);
  noiseHit(s, at(s, 4), 0.06, 0.05, 'highpass', 3000, 1, 0, 0);
};

// Outro：所有年代的乐器齐奏主旋律，推镜时渐弱，结尾只剩一声车铃
export const OUTRO_ARR: Arr = (s) => {
  const fade = (b: number) => (b < 8 ? 1 : Math.max(0, 1 - (b - 8) / 6));
  mel(s, (t, m, d) => {
    const b = (t - s.pre) / s.beat;
    const v = fade(b);
    pluck(s, t, m, 0.3 * v, 'harp', { pan: -0.5 });
    bellNote(s, t, m, 0.18 * v, 'bianzhong', 0.4);
    pluck(s, t, m, 0.22 * v, 'pipa', { pan: 0.2 });
    wind(s, t, m + 12, d * 0.9, 0.08 * v, 'dizi', -0.2);
    pluck(s, t, m - 12, 0.2 * v, 'sitar', { pan: 0.5 });
    bellNote(s, t, m, 0.12 * v, 'saron', -0.4);
    pluck(s, t, m, 0.18 * v, 'shamisen', { pan: 0.3 });
    strings(s, t, m + 12, d, 0.06 * v, { bright: 3000 });
    chip(s, t, m + 12, d * 0.8, 0.035 * v, 'sq25', 0.1);
    piano(s, t, m, 0.18 * v, 0);
    wind(s, t, m + 12, d * 0.9, 0.06 * v, 'ocarina', 0.3);
  });
  for (let h = 0; h < 6; h++) {
    bass(s, at(s, h * 2), TONIC - 24 + ROOTS[h], s.beat * 2, 0.22 * fade(h * 2), 'sub');
    P.taiko(s, at(s, h * 2), 0.4 * fade(h * 2));
    P.frameLow(s, at(s, h * 2 + 1), 0.4 * fade(h * 2));
  }
  P.cymbal(s, at(s, 0), 0.2, 1.5);
  // 闪光灯快门（强拍）
  for (const u of [6.0, 6.5, 7.0, 7.25]) P.shutter(s, s.pre + u, 0.35);
  // 鹈鹕一闪而过 + 车铃（全片最后一个声音）
  swell(s, s.pre + 10.25, 0.25, 0.08, 800, 5000);
  P.bell(s, s.pre + 10.62, 0.55, 0.3);
};

export const SCENE_ARR = A;
