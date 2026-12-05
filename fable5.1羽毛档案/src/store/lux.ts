import { useSyncExternalStore } from "react";

export const LUX_MAX = 80000;
export const LUX_THRESHOLD = 10;
export const LOG_MAX = Math.log10(LUX_MAX);
export const T_THRESHOLD = Math.log10(LUX_THRESHOLD) / LOG_MAX; // ≈ 0.204

export const ACTIVE_MS = 6200; // 激活持续时间（展示用，非档案中的 45 秒）
export const RESTORE_MS = 2200; // 备用电源恢复过程

export type Phase = "nominal" | "active" | "restoring";

export function tToLux(t: number) {
  if (t <= 0.004) return 0;
  return Math.pow(10, t * LOG_MAX);
}
export function luxToT(lux: number) {
  if (lux <= 0) return 0;
  return Math.max(0, Math.min(1, Math.log10(lux) / LOG_MAX));
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  x = clamp01(x);
  return x * x * (3 - 2 * x);
};

export interface LuxSnapshot {
  t: number;
  lux: number;
  phase: Phase;
  breaches: number;
  audio: boolean;
  booted: boolean;
  locked: boolean;
  /** 0..1, how close to the threshold (1 = at threshold) when still nominal */
  warn: number;
  /** 0..1 page brightness factor */
  lit: number;
  /** milliseconds remaining in active phase */
  remaining: number;
}

type Listener = () => void;

class LuxStore {
  private listeners = new Set<Listener>();
  private snap: LuxSnapshot;
  // continuous values (read by WebGL each frame, no React re-render)
  flood = 0; // 0..1 eased white flood coverage
  restore = 0; // 0..1 restore progress
  activeTime = 0; // seconds since activation
  private phaseStart = 0;
  private raf = 0;
  private lastEmit = 0;
  private restoreFromT = 0;

  constructor() {
    this.snap = this.compute(1, "nominal", 0, false, false);
    this.applyCssVars();
  }

  private compute(t: number, phase: Phase, breaches: number, audio: boolean, booted: boolean): LuxSnapshot {
    const lux = tToLux(t);
    const lit = smooth((t - T_THRESHOLD) / (1 - T_THRESHOLD));
    const warn = phase === "nominal" ? clamp01(1 - (t - T_THRESHOLD) / 0.25) : 0;
    return {
      t,
      lux,
      phase,
      breaches,
      audio,
      booted,
      locked: phase !== "nominal",
      warn,
      lit,
      remaining: phase === "active" ? Math.max(0, ACTIVE_MS - (performance.now() - this.phaseStart)) : 0,
    };
  }

  private set(partial: Partial<Pick<LuxSnapshot, "t" | "phase" | "breaches" | "audio" | "booted">>) {
    const s = this.snap;
    this.snap = this.compute(
      partial.t ?? s.t,
      partial.phase ?? s.phase,
      partial.breaches ?? s.breaches,
      partial.audio ?? s.audio,
      partial.booted ?? s.booted,
    );
    this.applyCssVars();
    this.emit();
  }

  private applyCssVars() {
    const root = document.documentElement;
    const { lit, warn, phase } = this.snap;
    root.style.setProperty("--lit", lit.toFixed(3));
    root.style.setProperty("--dim", (Math.pow(1 - lit, 1.4) * 0.82).toFixed(3));
    root.style.setProperty("--warn", warn.toFixed(3));
    root.dataset.phase = phase;
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };
  getSnapshot = () => this.snap;

  setT(t: number) {
    if (this.snap.locked) return;
    t = clamp01(t);
    this.set({ t });
    if (tToLux(t) < LUX_THRESHOLD) this.activate();
  }
  nudge(delta: number) {
    this.setT(this.snap.t + delta);
  }
  setAudio(on: boolean) {
    this.set({ audio: on });
  }
  boot() {
    this.set({ booted: true });
  }

  /** Force a breach (e.g. the “阅后即焚” button). */
  activate() {
    if (this.snap.phase !== "nominal") return;
    this.phaseStart = performance.now();
    this.activeTime = 0;
    this.flood = 0;
    this.restore = 0;
    this.set({ phase: "active", breaches: this.snap.breaches + 1, t: Math.min(this.snap.t, T_THRESHOLD * 0.9) });
    this.loop();
  }

  private loop = () => {
    cancelAnimationFrame(this.raf);
    const tick = () => {
      const now = performance.now();
      const el = now - this.phaseStart;
      if (this.snap.phase === "active") {
        this.activeTime = el / 1000;
        // flood: fast ignition then thick saturation
        const p = clamp01(el / 3600);
        this.flood = 1 - Math.pow(1 - p, 2.4);
        if (now - this.lastEmit > 90) {
          this.lastEmit = now;
          this.set({}); // update remaining
        }
        if (el >= ACTIVE_MS) {
          this.phaseStart = now;
          this.restoreFromT = this.snap.t;
          this.set({ phase: "restoring" });
        }
        this.raf = requestAnimationFrame(tick);
      } else if (this.snap.phase === "restoring") {
        const p = clamp01(el / RESTORE_MS);
        this.restore = p;
        // lamps come back: t climbs with the restore, flood recedes
        const tt = this.restoreFromT + (1 - this.restoreFromT) * smooth(clamp01((p - 0.15) / 0.75));
        this.flood = 1 - smooth(clamp01((p - 0.1) / 0.8));
        if (now - this.lastEmit > 60) {
          this.lastEmit = now;
          this.set({ t: tt });
        }
        if (p >= 1) {
          this.flood = 0;
          this.restore = 0;
          this.set({ phase: "nominal", t: 1 });
          return;
        }
        this.raf = requestAnimationFrame(tick);
      }
    };
    this.raf = requestAnimationFrame(tick);
  };
}

export const luxStore = new LuxStore();

export function useLux(): LuxSnapshot {
  return useSyncExternalStore(luxStore.subscribe, luxStore.getSnapshot, luxStore.getSnapshot);
}

export function formatLux(lux: number) {
  if (lux >= 1000) return Math.round(lux).toLocaleString("en-US");
  if (lux >= 100) return lux.toFixed(0);
  if (lux >= 10) return lux.toFixed(1);
  return lux.toFixed(2);
}
