import { useEffect } from 'react';

/**
 * 全局时钟 —— 整个宣传片只有这一个时间源。
 *
 * 设计要点：
 * 1. rAF 常驻循环，所有场景通过 on() 订阅，回调里直接写 DOM style，
 *    不触发 React 重渲染 —— 保证长时间播放不掉帧。
 * 2. 暂停时同样派发（dt=0），这样 seek 之后静态画面也能立刻收敛到正确状态。
 * 3. seek 时强制派发一次，保证进度条、场景显隐立即同步。
 */

type TickFn = (time: number, dt: number) => void;

class Clock {
  time = 0;
  duration = 118;
  playing = false;
  /** 播放倍速，用于慢镜头 */
  rate = 1;

  private subs = new Set<TickFn>();
  private raf = 0;
  private last = 0;
  private forced = true;
  private started = false;

  /** 注册每帧回调，返回取消函数 */
  on(fn: TickFn): () => void {
    this.subs.add(fn);
    return () => {
      this.subs.delete(fn);
    };
  }

  play() {
    if (this.playing) return;
    if (this.time >= this.duration - 0.001) this.time = 0;
    this.playing = true;
    this.last = performance.now();
  }

  pause() {
    this.playing = false;
  }

  toggle() {
    this.playing ? this.pause() : this.play();
  }

  seek(t: number) {
    this.time = Math.max(0, Math.min(this.duration, t));
    this.forced = true;
  }

  setDuration(d: number) {
    this.duration = d;
    if (this.time > d) this.time = d;
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    const raw = (now - this.last) / 1000;
    this.last = now;
    // 标签页切回来时避免一次性跳过大段时间
    const dt = Math.min(raw, 0.05);
    if (this.playing) {
      this.time += dt * this.rate;
      if (this.time >= this.duration) {
        this.time = this.duration;
        this.playing = false;
      }
    }
    if (this.playing || this.forced) {
      this.forced = false;
      for (const fn of this.subs) fn(this.time, dt);
    }
  };

  start() {
    if (this.started) return;
    this.started = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.subs.clear();
    this.started = false;
  }
}

export const clock = new Clock();
if (typeof window !== 'undefined') {
  (window as unknown as { __clock?: Clock }).__clock = clock;
}

/** 在组件里订阅时钟（不触发 React 重渲染） */
export function useTick(fn: TickFn, deps: unknown[] = []) {
  useEffect(() => clock.on(fn), deps);
}
