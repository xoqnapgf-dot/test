import { useSyncExternalStore } from "react";
import type { Quality } from "./core/post";

export interface Toast {
  id: number;
  title: string;
  sub?: string;
  kind?: "fragment" | "info" | "bridge";
}
export interface DialogState {
  speaker: string;
  lines: string[];
  index: number;
  onDone?: () => void;
}
export interface PromptState {
  text: string;
  hold?: boolean;
  progress?: number;
}
export interface Settings {
  quality: Quality;
  music: number;
  sfx: number;
  showFps: boolean;
  tiltShift: boolean;
}

export interface GameState {
  phase: "loading" | "title" | "playing" | "ending";
  loadProgress: number;
  loadText: string;
  currentBox: number;
  visited: boolean[];
  solved: boolean[];
  pending: boolean[];
  lastBox: number;
  lastPosition: [number, number] | null;
  prompt: PromptState | null;
  dialog: DialogState | null;
  toasts: Toast[];
  panel: null | "map" | "codex" | "settings";
  settings: Settings;
  boxStatus: string;
  fps: number;
  cycle: number;
  carrying: string[];
  banner: { title: string; sub: string; stage: string; key: number } | null;
  endingStep: number;
  isTouch: boolean;
  codexFocus: number;
}

const BOXES = 14;
const SAVE_KEY = "shenhe-save-v1";

const isTouch = typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0);
const defaultQuality: Quality = isTouch ? "medium" : "high";

function loadSave(): Partial<GameState> {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return {};
    const s = JSON.parse(raw);
    return {
      visited: Array.isArray(s.visited) && s.visited.length === BOXES ? s.visited.map(Boolean) : undefined,
      solved: Array.isArray(s.solved) && s.solved.length === BOXES ? s.solved.map(Boolean) : undefined,
      pending: Array.isArray(s.pending) && s.pending.length === BOXES ? s.pending.map(Boolean) : undefined,
      lastBox: Number.isInteger(s.lastBox) && s.lastBox >= 0 && s.lastBox < BOXES ? s.lastBox : 0,
      lastPosition: Array.isArray(s.lastPosition) && s.lastPosition.length === 2 && s.lastPosition.every(Number.isFinite) ? s.lastPosition : null,
      settings: s.settings ? { ...s.settings } : undefined,
      cycle: s.cycle ?? 1,
    };
  } catch {
    return {};
  }
}

const saved = loadSave();

let state: GameState = {
  phase: "loading",
  loadProgress: 0,
  loadText: "正在展开神盒……",
  currentBox: 0,
  visited: saved.visited ?? Array(BOXES).fill(false),
  solved: saved.solved ?? Array(BOXES).fill(false),
  pending: saved.pending ?? Array(BOXES).fill(false),
  lastBox: saved.lastBox ?? 0,
  lastPosition: saved.lastPosition ?? null,
  prompt: null,
  dialog: null,
  toasts: [],
  panel: null,
  settings: { quality: defaultQuality, music: 0.6, sfx: 0.8, showFps: false, tiltShift: true, ...(saved.settings ?? {}) },
  boxStatus: "",
  fps: 60,
  cycle: saved.cycle ?? 1,
  carrying: [],
  banner: null,
  endingStep: 0,
  isTouch,
  codexFocus: 0,
};

const listeners = new Set<() => void>();

export const store = {
  get: () => state,
  set(patch: Partial<GameState> | ((s: GameState) => Partial<GameState>)) {
    const p = typeof patch === "function" ? patch(state) : patch;
    state = { ...state, ...p };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  save() {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({ visited: state.visited, solved: state.solved, pending: state.pending, lastBox: state.lastBox, lastPosition: state.lastPosition, settings: state.settings, cycle: state.cycle })
      );
    } catch {
      /* ignore */
    }
  },
  resetProgress() {
    state = {
      ...state,
      visited: Array(BOXES).fill(false),
      solved: Array(BOXES).fill(false),
      pending: Array(BOXES).fill(false),
      lastBox: 0,
      lastPosition: null,
      carrying: [],
    };
    store.save();
    listeners.forEach((l) => l());
  },
};

let toastId = 1;
export function pushToast(t: Omit<Toast, "id">) {
  const id = toastId++;
  store.set((s) => ({ toasts: [...s.toasts, { ...t, id }].slice(-4) }));
  setTimeout(() => store.set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 4200);
}

export function useStore<T>(sel: (s: GameState) => T): T {
  return useSyncExternalStore(store.subscribe, () => sel(store.get()), () => sel(store.get()));
}
