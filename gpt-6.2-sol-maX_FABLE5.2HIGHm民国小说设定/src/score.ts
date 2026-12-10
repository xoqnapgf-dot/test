export const TAKE_LENGTH = 10;
export const TAKE_RATE = 24000;
export const BEAT = .625;
export const LEAD = .09;

let master: Float32Array | undefined;
export function takeMaster() {
  return master ??= cutTake();
}

export function cutTake() {
  const track = new Float32Array(TAKE_LENGTH * TAKE_RATE);
  let seed = 19190508;
  const noise = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return (seed / 4294967296) * 2 - 1;
  };
  const beat = .625;
  function hit(at: number, voice: 'low' | 'wood' | 'brush' | 'tick' | 'needle', amp: number) {
    const start = Math.round((at * beat + .09) * TAKE_RATE);
    const span = { low: .23, wood: .12, brush: .074, tick: .036, needle: .19 }[voice];
    let low = 0;
    for (let i = 0; i < span * TAKE_RATE && i + start < track.length; i++) {
      const t = i / TAKE_RATE;
      const n = noise();
      low += .24 * (n - low);
      const attack = Math.min(1, t / .004);
      const envelope = attack * Math.exp(-4.8 * t / span);
      const phase = 2 * Math.PI * t;
      let signal: number;
      switch (voice) {
        case 'low': signal = Math.sin(51 * phase + 2.4 * Math.PI * (1 - Math.exp(-35 * t))) * .88 + low * .14; break;
        case 'wood': signal = Math.sin(159 * phase) * .31 + Math.sin(296 * phase) * .23 + low * .75; break;
        case 'brush': signal = (n - low) * .72 + low * .18; break;
        case 'tick': signal = (n - low) * .45 + Math.sin(830 * phase) * .22; break;
        case 'needle': signal = low * .51 + Math.sin((232 - 420 * t) * phase) * .4; break;
      }
      track[i + start] += signal * amp * envelope;
    }
  }
  for (const [index, backbeat] of [[0, 0], [4, .28], [8, -.18], [12, .16]]) {
    hit(index, 'low', .88);
    hit(index + 1, 'wood', .63);
    hit(index + 1.73 + backbeat, 'low', .49);
    hit(index + 2.48, 'wood', .44);
    if (index !== 8) {
      hit(index + 3, 'brush', .46);
      hit(index + 3.55, 'tick', .42);
    }
    for (const eighth of [.5, 1.51, 2.01]) hit(index + eighth, 'tick', .28);
  }
  hit(3.18, 'needle', .37);
  hit(7.0, 'needle', .51);
  hit(14.85, 'needle', .45);
  // Keep a full empty beat after the third phrase; the hiss remains on the groove.
  let flutter = 0;
  let peak = 0;
  for (let i = 0; i < track.length; i++) {
    const t = i / TAKE_RATE;
    flutter += .35 * (noise() - flutter);
    const ease = Math.min(1, t / .12, (TAKE_LENGTH - t) / .30);
    track[i] = Math.tanh(track[i] + flutter * .053 * (1 + .18 * Math.sin(t * 2.2))) * ease;
    peak = Math.max(peak, Math.abs(track[i]));
  }
  for (let i = 0; i < track.length; i++) track[i] *= .79 / peak;
  return track;
}

export function traceTake(track: Float32Array, columns: number) {
  return Array.from({ length: columns }, (_, index) => {
    const start = Math.floor(index * track.length / columns);
    const end = Math.floor((index + 1) * track.length / columns);
    let max = 0;
    for (let i = start; i < end; i++) max = Math.max(max, Math.abs(track[i]));
    return Math.max(9, Math.round(100 * max / .79));
  });
}