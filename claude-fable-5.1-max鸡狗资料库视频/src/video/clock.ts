import { useSyncExternalStore } from 'react';
import { DURATION } from './timeline';
import { asset } from '../assets.gen';

/**
 * 主时钟：以 requestAnimationFrame 推进；音频可播放时以 audio.currentTime 为准周期校正，
 * 保证画面与配乐严格同步，同时避免 currentTime 粗粒度更新造成的抖动。
 */
class Clock {
  t = 0;
  playing = false;
  ended = false;
  started = false;
  muted = false;
  audioBlocked = false;
  version = 0;
  private audio: HTMLAudioElement | null = null;
  private raf = 0;
  private last = 0;
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      const a = new Audio();
      a.preload = 'auto';
      // 配乐以 data URI 内联：完整资源、可任意 seek，不依赖服务器的 Range 支持，也没有外链。
      const src = asset('audio/theme.mp3');
      if (!src) return;
      a.src = src;
      a.addEventListener('error', () => { this.audio = null; this.emit(); });
      this.audio = a;
    }
  }

  subscribe = (cb: () => void) => { this.listeners.add(cb); return () => { this.listeners.delete(cb); }; };
  getSnapshot = () => this.version;
  private emit() { this.version++; this.listeners.forEach((l) => l()); }

  private loop = (now: number) => {
    const elapsed = Math.max(0, (now - this.last) / 1000);
    const dt = Math.min(0.1, elapsed);
    this.last = now;
    this.raf = 0;
    if (!this.playing) return;
    let t = this.t + dt;
    const a = this.audio;
    if (a && !a.paused && a.readyState < 2) {
      // Hold the image at its current frame until the music can resume, not rewind it later.
      t = this.t;
    } else if (a && !a.paused && a.readyState >= 2 && !a.ended) {
      const at = a.currentTime;
      const diff = Math.abs(at - t);
      if (diff > 2.5 && elapsed < .5) {
        // A failed seek on a no-Range server: continue silently instead of looping a wrong section.
        a.pause();
        this.audioBlocked = true;
      } else if (diff > .08) {
        t = at;
      }
    }
    if (t >= DURATION) { t = DURATION; this.playing = false; this.ended = true; this.audio?.pause(); }
    this.t = t;
    this.emit();
    if (this.playing) this.raf = requestAnimationFrame(this.loop);
  };

  private ensureLoop() {
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); }
  }

  /** 用户手势内调用：启动并尝试播放音频 */
  play() {
    this.started = true;
    if (this.ended || this.t >= DURATION) { this.t = 0; this.ended = false; }
    this.playing = true;
    this.ensureLoop();
    const a = this.audio;
    if (a) {
      try { a.currentTime = this.t; } catch { /* not ready yet */ }
      a.muted = this.muted;
      a.play().then(() => { this.audioBlocked = false; this.emit(); }).catch(() => { this.audioBlocked = true; this.emit(); });
    }
    this.emit();
  }
  pause() {
    this.playing = false;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
    this.audio?.pause(); this.emit();
  }
  toggle() { this.playing ? this.pause() : this.play(); }
  seek(t: number) {
    this.t = Math.max(0, Math.min(DURATION, t));
    this.ended = false;
    const a = this.audio;
    if (a) { try { a.currentTime = this.t; } catch { /* ignore */ } }
    if (this.playing) this.ensureLoop();
    this.emit();
  }
  setMuted(m: boolean) { this.muted = m; if (this.audio) this.audio.muted = m; this.emit(); }
  /** 在用户手势内重试播放被拦截的音频 */
  retryAudio() { const a = this.audio; if (!a) return; a.currentTime = this.t; a.play().then(() => { this.audioBlocked = false; this.emit(); }).catch(() => undefined); }
  get hasAudio() { return !!this.audio; }
}

export const clock = new Clock();
// 调试 / 抽帧用：window.__trailer.seek(秒)
if (typeof window !== 'undefined') {
  (window as unknown as { __trailer: unknown }).__trailer = {
    seek: (t: number) => { clock.started = true; clock.pause(); clock.seek(t); },
    play: () => clock.play(),
    pause: () => clock.pause(),
    clock,
  };
}

/** 每帧触发重渲染的订阅钩子 */
export function useClock() {
  useSyncExternalStore(clock.subscribe, clock.getSnapshot, clock.getSnapshot);
  return clock;
}
