import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { chapters, bookMeta } from "@/data/cases";
import { chapterIndexOf, type Evidence } from "@/data/dossier";

export type Panel = "contents" | "search" | "notes" | "settings" | "dossier" | "about" | null;

export interface Settings {
  theme: "archive" | "night" | "evidence";
  font: "serif" | "sans";
  fontSize: number;
  leading: number;
  measure: number;
  annotations: boolean;
  motion: boolean;
}

export interface Bookmark {
  id: string;
  chapterId: string;
  index: number;
  quote: string;
  createdAt: number;
}

export interface ReaderNote {
  id: string;
  chapterId: string;
  index: number;
  quote: string;
  body: string;
  createdAt: number;
}

interface Target {
  chapterId: string;
  index: number;
  nonce: number;
}

interface StoreValue {
  currentId: string | null;
  currentIndex: number;
  lastReadId: string | null;
  target: Target | null;
  panel: Panel;
  settings: Settings;
  bookmarks: Bookmark[];
  notes: ReaderNote[];
  progress: Record<string, number>;
  overallProgress: number;
  lightbox: Evidence | null;
  toast: { id: number; message: string } | null;
  focus: boolean;
  ambient: boolean;
  openChapter: (id: string, index?: number) => void;
  goHome: () => void;
  setPanel: (panel: Panel) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setFocus: (value: boolean) => void;
  markProgress: (id: string, pct: number) => void;
  toggleBookmark: (payload: { chapterId: string; index: number; quote: string }) => void;
  removeBookmark: (id: string) => void;
  addNote: (payload: { chapterId: string; index: number; quote: string; body: string }) => void;
  removeNote: (id: string) => void;
  openLightbox: (evidence: Evidence | null) => void;
  notify: (message: string) => void;
  toggleAmbient: () => void;
  clearTarget: () => void;
  resetReading: () => void;
}

const DEFAULTS: Settings = {
  theme: "archive",
  font: "serif",
  fontSize: 18,
  leading: 2.0,
  measure: 37,
  annotations: true,
  motion: true,
};

const KEY = "dossier.eighthbottle.v1";

interface Persisted {
  settings?: Settings;
  bookmarks?: Bookmark[];
  notes?: ReaderNote[];
  progress?: Record<string, number>;
  lastReadId?: string | null;
}

function loadPersisted(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Persisted;
  } catch {
    return {};
  }
}

const StoreContext = createContext<StoreValue | null>(null);

function parseHash(): string | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (!hash.startsWith("read/")) return null;
  const raw = hash.slice(5).split(/[?/]/)[0];
  return chapters.some((c) => c.id === raw) ? raw : chapters[0].id;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const stored = useMemo(loadPersisted, []);
  const [currentId, setCurrentId] = useState<string | null>(() => parseHash());
  const [target, setTarget] = useState<Target | null>(null);
  const [panel, setPanelState] = useState<Panel>(null);
  const [settings, setSettings] = useState<Settings>({
    ...DEFAULTS,
    ...(stored.settings ?? {}),
  });
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(stored.bookmarks ?? []);
  const [notes, setNotes] = useState<ReaderNote[]>(stored.notes ?? []);
  const [progress, setProgress] = useState<Record<string, number>>(stored.progress ?? {});
  const [lastReadId, setLastReadId] = useState<string | null>(stored.lastReadId ?? null);
  const [lightbox, setLightbox] = useState<Evidence | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const [focus, setFocus] = useState(false);
  const [ambient, setAmbient] = useState(false);
  const audio = useRef<{ stop: () => void } | null>(null);
  const persistTimer = useRef<number | null>(null);

  // Sync the route whenever the hash changes, including browser back/forward.
  useEffect(() => {
    const onHash = () => {
      const id = parseHash();
      setCurrentId(id);
      if (!id) setFocus(false);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Remember the last chapter and cache settings efficiently.
  useEffect(() => {
    if (currentId) setLastReadId(currentId);
  }, [currentId]);

  useEffect(() => {
    if (persistTimer.current) window.clearTimeout(persistTimer.current);
    persistTimer.current = window.setTimeout(() => {
      try {
        const data: Persisted = { settings, bookmarks, notes, progress, lastReadId };
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch {
        /* A private window or file:// sandbox can refuse storage. Reading still works. */
      }
    }, 400);
    return () => {
      if (persistTimer.current) window.clearTimeout(persistTimer.current);
    };
  }, [settings, bookmarks, notes, progress, lastReadId]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.font = settings.font;
    document.documentElement.dataset.motion = settings.motion ? "on" : "off";
    document.documentElement.style.setProperty("--reader-size", `${settings.fontSize}px`);
    document.documentElement.style.setProperty("--reader-leading", String(settings.leading));
    document.documentElement.style.setProperty("--reader-measure", `${settings.measure}rem`);
  }, [settings]);

  const openChapter = useCallback((id: string, index?: number) => {
    setPanelState(null);
    setTarget(index === undefined ? null : { chapterId: id, index, nonce: Date.now() });
    const nextHash = `#/read/${id}`;
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
    if (!index) window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const goHome = useCallback(() => {
    setPanelState(null);
    setFocus(false);
    window.location.hash = "#/";
  }, []);

  const markProgress = useCallback((id: string, pct: number) => {
    const clean = Math.max(0, Math.min(100, Math.round(pct)));
    setProgress((prev) =>
      prev[id] !== undefined && prev[id] >= clean ? prev : { ...prev, [id]: clean },
    );
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleBookmark = useCallback(
    ({ chapterId, index, quote }: { chapterId: string; index: number; quote: string }) => {
      setBookmarks((prev) => {
        const existing = prev.find(
          (b) => b.chapterId === chapterId && Math.abs(b.index - index) < 3,
        );
        if (existing) {
          setToast({ id: Date.now(), message: "已取下这枚书签" });
          return prev.filter((b) => b.id !== existing.id);
        }
        setToast({ id: Date.now(), message: "书签已夹入卷宗" });
        return [
          {
            id: `${chapterId}-${index}-${Date.now()}`,
            chapterId,
            index,
            quote: quote.slice(0, 70),
            createdAt: Date.now(),
          },
          ...prev,
        ];
      });
    },
    [],
  );

  const removeBookmark = useCallback((id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const addNote = useCallback(
    ({ chapterId, index, quote, body }: { chapterId: string; index: number; quote: string; body: string }) => {
      const trimmed = body.trim();
      if (!trimmed) return;
      setNotes((prev) => [
        {
          id: `${chapterId}-${Date.now()}`,
          chapterId,
          index,
          quote: quote.slice(0, 120),
          body: trimmed.slice(0, 1200),
          createdAt: Date.now(),
        },
        ...prev,
      ]);
      setToast({ id: Date.now(), message: "批注已写进卷宗" });
    },
    [],
  );

  const removeNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const clearTarget = useCallback(() => setTarget(null), []);

  const resetReading = useCallback(() => {
    setBookmarks([]);
    setNotes([]);
    setProgress({});
    setLastReadId(null);
    setSettings(DEFAULTS);
    setToast({ id: Date.now(), message: "卷宗已恢复初始状态" });
  }, []);

  const setPanel = useCallback((next: Panel) => {
    setPanelState(next);
  }, []);

  // Ambient rain is generated in the browser; no outside media is fetched.
  useEffect(() => {
    let cancelled = false;
    async function sync() {
      if (cancelled) return;
      if (ambient && !audio.current) {
        const { startRain } = await import("@/lib/ambience");
        const engine = startRain();
        audio.current = engine;
        if (!engine) setAmbient(false);
      } else if (!ambient && audio.current) {
        audio.current.stop();
        audio.current = null;
      }
    }
    void sync();
    return () => {
      cancelled = true;
    };
  }, [ambient]);

  useEffect(() => {
    return () => {
      audio.current?.stop();
    };
  }, []);

  const currentIndex = currentId ? Math.max(0, chapterIndexOf(currentId)) : -1;
  const currentChapter = currentId ? chapters[currentIndex] : null;

  const overallProgress = useMemo(() => {
    if (!currentChapter) {
      const values = Object.values(progress);
      return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / chapters.length) : 0;
    }
    const before = chapters.slice(0, currentIndex).reduce((sum, c) => sum + c.chars, 0);
    const within = (progress[currentChapter.id] ?? 0) * currentChapter.chars * 0.01;
    return Math.min(100, Math.round(((before + within) / bookMeta.totalChars) * 100));
  }, [currentChapter, currentIndex, progress]);

  const value: StoreValue = {
    currentId,
    currentIndex,
    lastReadId,
    target,
    panel,
    settings,
    bookmarks,
    notes,
    progress,
    overallProgress,
    lightbox,
    toast,
    focus,
    ambient,
    openChapter,
    goHome,
    setPanel,
    updateSettings,
    setFocus,
    markProgress,
    toggleBookmark,
    removeBookmark,
    addNote,
    removeNote,
    openLightbox: setLightbox,
    notify,
    toggleAmbient: () => setAmbient((v) => !v),
    clearTarget,
    resetReading,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useDossier() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useDossier must be used inside StoreProvider");
  return ctx;
}

export const chapterNumber = (index: number) => `${index + 1}`.padStart(2, "0");
