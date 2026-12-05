// Audio: all sounds are pre-recorded assets in public/audio (Mixkit free license).
// Nothing is synthesised; code only schedules playback and gain envelopes on the film clock.
import { clamp } from './util';

const BASE = 'audio/';

export interface OneShot {
  t: number;
  file: string;
  gain?: number;
  rate?: number;
  offset?: number; // seek into the file
  dur?: number; // optional hard stop (with short fade)
}

export interface Bed {
  file: string;
  loop?: boolean;
  /** piecewise-linear gain envelope: [time, gain] pairs */
  env: [number, number][];
  rate?: number;
  offset?: number;
}

export const ONE_SHOTS: OneShot[] = [
  // S1 Genesis
  { t: 1.05, file: 'wood_hit', gain: 0.9 },
  { t: 1.55, file: 'wood_hit', gain: 0.35, rate: 1.3 },
  { t: 1.85, file: 'wood_hit', gain: 0.15, rate: 1.6 },
  { t: 2.9, file: 'harp_sweep', gain: 0.7 },
  { t: 3.2, file: 'fairy_glow', gain: 0.55 },
  { t: 6.1, file: 'wood_hit', gain: 0.6, rate: 0.9 },
  { t: 6.35, file: 'wood_hit', gain: 0.6, rate: 0.95 },
  { t: 7.3, file: 'ui_hint', gain: 0.9, rate: 1.4 },
  // S2 Terminal
  { t: 9.5, file: 'light_sweep', gain: 0.7 },
  { t: 9.6, file: 'ui_zoom', gain: 0.5 },
  { t: 11.4, file: 'robot_click', gain: 0.35, rate: 0.9 },
  { t: 11.85, file: 'robot_click', gain: 0.35, rate: 1.0 },
  { t: 12.3, file: 'robot_click', gain: 0.35, rate: 0.9 },
  { t: 12.75, file: 'robot_click', gain: 0.35, rate: 1.0 },
  { t: 13.2, file: 'robot_click', gain: 0.35, rate: 0.9 },
  { t: 13.65, file: 'robot_click', gain: 0.35, rate: 1.0 },
  { t: 14.3, file: 'whoosh_fast', gain: 0.5, rate: 1.2 },
  { t: 14.9, file: 'ui_confirm', gain: 0.9 },
  { t: 14.95, file: 'big_impact', gain: 0.55 },
  { t: 15.4, file: 'astral_sweep', gain: 0.6 },
  { t: 16.0, file: 'chime', gain: 0.5 },
  { t: 17.2, file: 'chime', gain: 0.35, rate: 1.25 },
  { t: 18.3, file: 'bleep', gain: 0.25, rate: 0.8 },
  { t: 20.0, file: 'whoosh_cine', gain: 0.9 },
  // S3 Bloom
  { t: 21.0, file: 'trailer_whoosh', gain: 0.5, offset: 1.0 },
  { t: 21.6, file: 'glitter', gain: 1.0 },
  { t: 22.4, file: 'fairy_sparkle', gain: 0.5 },
  { t: 23.6, file: 'fairy_sparkle', gain: 0.4, rate: 0.9 },
  { t: 25.1, file: 'stomp', gain: 0.35, rate: 1.1, dur: 1.2 },
  { t: 25.4, file: 'leaves', gain: 0.6 },
  { t: 27.0, file: 'leaves', gain: 0.4, rate: 1.1 },
  { t: 28.2, file: 'leaves', gain: 0.4, rate: 0.95 },
  { t: 29.4, file: 'leaves', gain: 0.4, rate: 1.05 },
  // S4 Reflection / underwater
  { t: 35.6, file: 'bubble', gain: 0.9 },
  { t: 36.0, file: 'cave_drop', gain: 0.7 },
  { t: 37.2, file: 'water_jump', gain: 0.9 },
  { t: 37.4, file: 'deep_bubbles', gain: 0.7 },
  { t: 40.5, file: 'bubble', gain: 0.5, rate: 0.8 },
  { t: 42.0, file: 'deep_bubbles', gain: 0.4, rate: 0.9 },
  // S5 Ascension
  { t: 45.0, file: 'whoosh_tunnel', gain: 0.8 },
  { t: 47.1, file: 'splash', gain: 0.9 },
  { t: 47.3, file: 'rocket_landing', gain: 0.35, rate: 1.1, dur: 4 },
  { t: 49.0, file: 'astral_sweep', gain: 0.8, rate: 0.85 },
  { t: 51.6, file: 'choir', gain: 0.9 },
  { t: 53.2, file: 'bell', gain: 0.6 },
  { t: 53.3, file: 'ui_hint', gain: 0.6, rate: 1.4 },
  // S6 Return
  { t: 55.0, file: 'whoosh_cine', gain: 0.8, rate: 0.9 },
  { t: 55.0, file: 'teleport', gain: 0.5 },
  { t: 57.6, file: 'wood_hit', gain: 0.7 },
  { t: 58.3, file: 'wood_hit', gain: 0.3, rate: 1.3 },
  { t: 59.2, file: 'heartbeat', gain: 0.6 },
];

export const BEDS: Bed[] = [
  { file: 'music', env: [[0, 0.0], [0.5, 0.55], [50, 0.6], [58, 0.5], [61, 0]] },
  { file: 'forest_birds', loop: true, env: [[21, 0], [23, 0.55], [34, 0.5], [37.5, 0]], offset: 4 },
  { file: 'frogs', loop: true, env: [[29, 0], [33, 0.2], [37, 0]], offset: 10 },
  { file: 'underwater', loop: true, env: [[37, 0], [37.3, 0.9], [45, 0.8], [47.2, 0]] },
  { file: 'night_insects', loop: true, env: [[47, 0], [48.5, 0.45], [54, 0.3], [56, 0]], offset: 6 },
];

function envGain(env: [number, number][], t: number) {
  if (t <= env[0][0]) return env[0][1];
  for (let i = 1; i < env.length; i++) {
    if (t <= env[i][0]) {
      const [t0, g0] = env[i - 1];
      const [t1, g1] = env[i];
      return g0 + (g1 - g0) * clamp((t - t0) / (t1 - t0));
    }
  }
  return env[env.length - 1][1];
}

export class FilmAudio {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  buffers = new Map<string, AudioBuffer>();
  fired = new Set<number>();
  bedNodes: { bed: Bed; src: AudioBufferSourceNode; gain: GainNode; startedAt: number }[] = [];
  loaded = false;
  muted = false;
  private lastT = -1;

  async load(onProgress?: (p: number) => void) {
    const files = new Set<string>();
    ONE_SHOTS.forEach((o) => files.add(o.file));
    BEDS.forEach((b) => files.add(b.file));
    const list = [...files];
    let done = 0;
    await Promise.all(
      list.map(async (f) => {
        try {
          const res = await fetch(`${BASE}${f}.mp3`);
          const arr = await res.arrayBuffer();
          // decode lazily once context exists; keep raw for now
          this.raw.set(f, arr);
        } catch (e) {
          console.warn('audio load failed', f, e);
        }
        done++;
        onProgress?.(done / list.length);
      }),
    );
    this.loaded = true;
  }
  private raw = new Map<string, ArrayBuffer>();

  /** Must be called from a user gesture. */
  async start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    // Gentle bus compressor to keep peaks tidy.
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.2;
    this.master.connect(comp);
    comp.connect(this.ctx.destination);
    await Promise.all(
      [...this.raw.entries()].map(async ([k, arr]) => {
        try {
          const buf = await this.ctx!.decodeAudioData(arr.slice(0));
          this.buffers.set(k, buf);
        } catch (e) {
          console.warn('decode failed', k, e);
        }
      }),
    );
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.05);
  }

  private playOne(o: OneShot, late = 0) {
    if (!this.ctx || !this.master) return;
    const buf = this.buffers.get(o.file);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = o.rate ?? 1;
    const g = this.ctx.createGain();
    g.gain.value = o.gain ?? 1;
    src.connect(g);
    g.connect(this.master);
    const now = this.ctx.currentTime;
    const offset = (o.offset ?? 0) + late;
    if (o.dur) {
      g.gain.setValueAtTime(o.gain ?? 1, now + Math.max(0, o.dur - late - 0.4));
      g.gain.linearRampToValueAtTime(0, now + Math.max(0.01, o.dur - late));
      src.start(now, offset, Math.max(0.01, o.dur - late));
    } else {
      src.start(now, Math.min(offset, buf.duration - 0.01));
    }
  }

  /** Start/stop/reposition beds and fire one-shots. Called every frame with film time. */
  update(t: number, playing: boolean) {
    if (!this.ctx || !this.master) return;
    const jumped = this.lastT < 0 || Math.abs(t - this.lastT) > 0.5;
    if (jumped) {
      // Re-sync: mark all cues before t as fired, restart beds at the right offset.
      this.fired.clear();
      ONE_SHOTS.forEach((o, i) => {
        if (o.t < t) this.fired.add(i);
      });
      this.stopBeds();
      if (playing) this.startBeds(t);
    } else if (playing && this.bedNodes.length === 0) {
      this.startBeds(t);
    } else if (!playing && this.bedNodes.length) {
      this.stopBeds();
    }
    if (playing) {
      ONE_SHOTS.forEach((o, i) => {
        if (!this.fired.has(i) && t >= o.t && t - o.t < 0.5) {
          this.fired.add(i);
          this.playOne(o, Math.max(0, t - o.t));
        }
      });
      const now = this.ctx.currentTime;
      for (const b of this.bedNodes) {
        b.gain.gain.setTargetAtTime(envGain(b.bed.env, t), now, 0.08);
      }
    }
    this.lastT = t;
  }

  private startBeds(t: number) {
    if (!this.ctx || !this.master) return;
    for (const bed of BEDS) {
      const buf = this.buffers.get(bed.file);
      if (!buf) continue;
      const g0 = envGain(bed.env, t);
      const future = bed.env[bed.env.length - 1][0] < t;
      if (future) continue;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = !!bed.loop;
      src.playbackRate.value = bed.rate ?? 1;
      const gain = this.ctx.createGain();
      gain.gain.value = g0;
      src.connect(gain);
      gain.connect(this.master);
      const startT = bed.env[0][0];
      let offset = (bed.offset ?? 0) + Math.max(0, t - startT);
      if (bed.loop) offset = offset % buf.duration;
      else if (offset >= buf.duration) continue;
      const when = this.ctx.currentTime + Math.max(0, startT - t);
      src.start(when, offset);
      this.bedNodes.push({ bed, src, gain, startedAt: t });
    }
  }

  private stopBeds() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const b of this.bedNodes) {
      try {
        b.gain.gain.setTargetAtTime(0, now, 0.03);
        b.src.stop(now + 0.15);
      } catch {
        /* already stopped */
      }
    }
    this.bedNodes = [];
  }

  dispose() {
    this.stopBeds();
    this.ctx?.close();
    this.ctx = null;
  }
}
