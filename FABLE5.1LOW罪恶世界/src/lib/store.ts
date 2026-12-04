import { useCallback, useEffect, useState } from "react";

const KEY = "dossier.v1";

export type Theme = "day" | "lamp" | "night";

export interface Settings {
  fontSize: number; // px
  lineHeight: number;
  theme: Theme;
  paraGap: number;
}

export interface Bookmark {
  chapter: number;
  para: number;
  note: string;
  createdAt: number;
  excerpt: string;
}

export interface State {
  settings: Settings;
  lastChapter: number | null;
  scroll: Record<number, number>; // chapter -> paragraph index
  finished: number[]; // chapter indexes finished
  bookmarks: Bookmark[];
  opened: boolean;
}

const defaultState: State = {
  settings: { fontSize: 18, lineHeight: 1.95, theme: "lamp", paraGap: 0.55 },
  lastChapter: null,
  scroll: {},
  finished: [],
  bookmarks: [],
  opened: false,
};

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed, settings: { ...defaultState.settings, ...(parsed.settings || {}) } };
  } catch {
    return defaultState;
  }
}

let memory: State = typeof window !== "undefined" ? load() : defaultState;
const listeners = new Set<() => void>();

function commit(next: State) {
  memory = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
  listeners.forEach((l) => l());
}

export function useStore() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  const update = useCallback((fn: (s: State) => State) => commit(fn(memory)), []);

  return {
    state: memory,
    setSettings: (patch: Partial<Settings>) =>
      update((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
    setLastChapter: (chapter: number) => update((s) => ({ ...s, lastChapter: chapter })),
    setScroll: (chapter: number, para: number) =>
      update((s) => (s.scroll[chapter] === para ? s : { ...s, scroll: { ...s.scroll, [chapter]: para } })),
    markFinished: (chapter: number) =>
      update((s) => (s.finished.includes(chapter) ? s : { ...s, finished: [...s.finished, chapter] })),
    addBookmark: (b: Bookmark) => update((s) => ({ ...s, bookmarks: [b, ...s.bookmarks].slice(0, 60) })),
    removeBookmark: (createdAt: number) =>
      update((s) => ({ ...s, bookmarks: s.bookmarks.filter((b) => b.createdAt !== createdAt) })),
    setOpened: (opened: boolean) => update((s) => ({ ...s, opened })),
    reset: () => commit(defaultState),
  };
}
