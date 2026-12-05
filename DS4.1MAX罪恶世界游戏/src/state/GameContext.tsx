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
import type { GameSave, Scene, SceneProgress } from "../types";
import { evidence, deductions } from "../data/caseData";
import { scenes, scenesById } from "../data/scenes";

const STORAGE_KEY = "dibabingshui.case.save.v1";
const SAVE_VERSION = 1;

const emptySave = (): GameSave => ({
  version: SAVE_VERSION,
  started: false,
  sceneStates: {},
  currentScene: "prologue",
  evidence: [],
  hotspots: [],
  deductions: {},
  verdict: { attempted: 0 },
  readingFlags: [],
  unread: [],
  viewedEvidence: [],
  soundOn: false,
  boardPositions: {},
  boardLinks: [],
  notes: "",
  lastActive: Date.now(),
  lastView: "archive",
  introDismissed: false,
});

function readSave(): GameSave {
  if (typeof window === "undefined") return emptySave();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptySave();
    const parsed = JSON.parse(raw) as Partial<GameSave>;
    if (!parsed || parsed.version !== SAVE_VERSION) return emptySave();
    const base = emptySave();
    return {
      ...base,
      ...parsed,
      evidence: Array.isArray(parsed.evidence) ? parsed.evidence : [],
      hotspots: Array.isArray(parsed.hotspots) ? parsed.hotspots : [],
      readingFlags: Array.isArray(parsed.readingFlags)
        ? parsed.readingFlags
        : [],
      unread: Array.isArray(parsed.unread) ? parsed.unread : [],
      viewedEvidence: Array.isArray(parsed.viewedEvidence)
        ? parsed.viewedEvidence
        : [],
      sceneStates:
        parsed.sceneStates && typeof parsed.sceneStates === "object"
          ? parsed.sceneStates
          : {},
      deductions:
        parsed.deductions && typeof parsed.deductions === "object"
          ? parsed.deductions
          : {},
      verdict:
        parsed.verdict && typeof parsed.verdict === "object"
          ? parsed.verdict
          : { attempted: 0 },
      boardPositions:
        parsed.boardPositions && typeof parsed.boardPositions === "object"
          ? parsed.boardPositions
          : {},
      boardLinks: Array.isArray(parsed.boardLinks) ? parsed.boardLinks : [],
    };
  } catch {
    return emptySave();
  }
}

const unique = <T,>(items: T[]): T[] => Array.from(new Set(items));

function grantsFromScene(scene: Scene, index: number): string[] {
  const beat = scene.beats[index];
  if (!beat) return [];
  if (beat.type === "narration" || beat.type === "dialogue") {
    return beat.grants ?? [];
  }
  return [];
}

export interface GameApi {
  save: GameSave;
  scene: Scene;
  currentProgress: SceneProgress;
  unlockedScenes: Record<string, boolean>;
  evidenceItems: typeof evidence;
  collectedEvidence: typeof evidence;
  correctDeductions: number;
  deductionAnswered: number;
  caseReady: boolean;
  caseClosed: boolean;
  started: boolean;
  start: () => void;
  reset: () => void;
  openScene: (id: string, options?: { restart?: boolean }) => void;
  advance: () => void;
  goBack: () => void;
  choose: (beatIdx: number, optionId: string, reply?: string) => void;
  ask: (beatIdx: number, optionId: string, grants?: string[]) => void;
  inspectHotspot: (sceneId: string, hotspotId: string) => void;
  unlockEvidence: (ids: string[]) => void;
  selectDeduction: (id: string, option: string) => void;
  setVerdict: (part: "suspect" | "method" | "motive", value: string) => void;
  confirmVerdict: () => boolean;
  setEpilogueChoice: (choice: "publish" | "keep") => void;
  toggleSound: () => void;
  markEvidenceViewed: (id: string) => void;
  setNotes: (value: string) => void;
  moveBoardNode: (id: string, x: number, y: number) => void;
  resetBoard: () => void;
  toggleUserLink: (a: string, b: string) => void;
  sceneProgress: (id: string) => SceneProgress;
  isSceneUnlocked: (id: string) => boolean;
  totalEvidence: number;
  correctTotal: number;
}

const GameContext = createContext<GameApi | null>(null);

const newSceneProgress = (): SceneProgress => ({
  beat: 0,
  asked: {},
  choices: {},
  completed: false,
  visitedAt: Date.now(),
});

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<GameSave>(readSave);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    const persist = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
      } catch {
        /* A full or blocked storage should never break the case. */
      }
    }, 120);
    return () => window.clearTimeout(persist);
  }, [save]);

  useEffect(() => {
    const flush = () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saveRef.current));
      } catch {
        /* noop */
      }
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, []);

  const addEvidence = useCallback((ids: string[]) => {
    if (!ids.length) return;
    setSave((prev) => {
      const fresh = ids.filter((id) => !prev.evidence.includes(id));
      if (!fresh.length) return prev;
      return {
        ...prev,
        evidence: unique([...prev.evidence, ...ids]),
        unread: unique([...prev.unread, ...fresh]),
      };
    });
  }, []);

  const isUnlockedOn = (state: GameSave, id: string): boolean => {
    const order = [
      "prologue",
      "eight-bottles",
      "refill",
      "desk",
      "village",
      "eraser",
      "dusk",
      "epilogue",
    ];
    const idx = order.indexOf(id);
    if (idx <= 0) return true;
    if (id === "epilogue") return Boolean(state.verdict.caseClosed);
    return Boolean(state.sceneStates[order[idx - 1]]?.completed);
  };

  const openScene = useCallback(
    (id: string, options?: { restart?: boolean }) => {
      const target = scenesById(id);
      if (!target) return;
      setSave((prev) => {
        if (!isUnlockedOn(prev, id)) return prev;
        const prevState = prev.sceneStates[id];
        if (prevState && !options?.restart) {
          return {
            ...prev,
            currentScene: id,
            started: true,
            lastActive: Date.now(),
          };
        }
        const grants = grantsFromScene(target, 0);
        const progress = newSceneProgress();
        if (prevState) {
          progress.asked = prevState.asked;
          progress.choices = prevState.choices;
          progress.completed = prevState.completed;
        }
        return {
          ...prev,
          started: true,
          currentScene: id,
          sceneStates: { ...prev.sceneStates, [id]: progress },
          evidence: unique([...prev.evidence, ...grants]),
          lastActive: Date.now(),
        };
      });
    },
    [],
  );

  const start = useCallback(() => {
    setSave((prev) => {
      if (prev.started) return { ...prev, started: true };
      const first = scenesById("prologue");
      const progress = newSceneProgress();
      const grants = first ? grantsFromScene(first, 0) : [];
      return {
        ...prev,
        started: true,
        currentScene: "prologue",
        sceneStates: { prologue: progress },
        evidence: unique([...prev.evidence, ...grants]),
        lastActive: Date.now(),
      };
    });
  }, []);

  const advance = useCallback(() => {
    setSave((prev) => {
      const scene = scenesById(prev.currentScene);
      if (!scene) return prev;
      const progress = prev.sceneStates[scene.id] ?? newSceneProgress();
      const beat = scene.beats[progress.beat];
      if (beat?.type === "choice" && !progress.choices[progress.beat]) {
        return prev;
      }
      if (beat?.type === "questions") {
        const asked = progress.asked[progress.beat] ?? [];
        if (asked.length < Math.min(3, beat.options.length)) return prev;
      }
      const last = progress.beat >= scene.beats.length - 1;
      const nextIndex = last ? progress.beat : progress.beat + 1;
      const grants = last ? [] : grantsFromScene(scene, nextIndex);
      const updated: SceneProgress = {
        ...progress,
        beat: nextIndex,
        completed: progress.completed || last,
        visitedAt: Date.now(),
      };
      return {
        ...prev,
        sceneStates: { ...prev.sceneStates, [scene.id]: updated },
        evidence: unique([...prev.evidence, ...grants]),
        lastActive: Date.now(),
      };
    });
  }, []);

  const goBack = useCallback(() => {
    setSave((prev) => {
      const scene = scenesById(prev.currentScene);
      if (!scene) return prev;
      const progress = prev.sceneStates[scene.id] ?? newSceneProgress();
      return {
        ...prev,
        sceneStates: {
          ...prev.sceneStates,
          [scene.id]: { ...progress, beat: Math.max(0, progress.beat - 1) },
        },
        lastActive: Date.now(),
      };
    });
  }, []);

  const choose = useCallback(
    (beatIdx: number, optionId: string, reply?: string) => {
      setSave((prev) => {
        const scene = scenesById(prev.currentScene);
        if (!scene) return prev;
        const progress = prev.sceneStates[scene.id] ?? newSceneProgress();
        const beat = scene.beats[beatIdx];
        if (beat?.type !== "choice") return prev;
        const option = beat.options.find((o) => o.id === optionId);
        if (!option) return prev;
        const updatedChoices = {
          ...progress.choices,
          [beatIdx]: optionId,
        };
        const noteFlag = option.flag ? [option.flag] : [];
        void reply;
        return {
          ...prev,
          sceneStates: {
            ...prev.sceneStates,
            [scene.id]: {
              ...progress,
              choices: updatedChoices,
              visitedAt: Date.now(),
            },
          },
          evidence: unique([...prev.evidence, ...(option.grants ?? [])]),
          readingFlags: unique([...prev.readingFlags, ...noteFlag]),
          lastActive: Date.now(),
        };
      });
    },
    [],
  );

  const ask = useCallback(
    (beatIdx: number, optionId: string, granted?: string[]) => {
      setSave((prev) => {
        const scene = scenesById(prev.currentScene);
        if (!scene) return prev;
        const progress = prev.sceneStates[scene.id] ?? newSceneProgress();
        const current = progress.asked[beatIdx] ?? [];
        if (current.includes(optionId)) return prev;
        return {
          ...prev,
          sceneStates: {
            ...prev.sceneStates,
            [scene.id]: {
              ...progress,
              asked: {
                ...progress.asked,
                [beatIdx]: [...current, optionId],
              },
            },
          },
          evidence: unique([...prev.evidence, ...(granted ?? [])]),
          lastActive: Date.now(),
        };
      });
    },
    [],
  );

  const inspectHotspot = useCallback((sceneId: string, hotspotId: string) => {
    const key = `${sceneId}:${hotspotId}`;
    setSave((prev) => {
      if (prev.hotspots.includes(key)) return prev;
      const scene = scenesById(sceneId);
      const spot = scene?.hotspots.find((h) => h.id === hotspotId);
      const grants = spot?.evidenceId ? [spot.evidenceId] : [];
      return {
        ...prev,
        hotspots: [...prev.hotspots, key],
        evidence: unique([...prev.evidence, ...grants]),
        lastActive: Date.now(),
      };
    });
  }, []);

  const unlockEvidence = useCallback(
    (ids: string[]) => {
      addEvidence(ids);
    },
    [addEvidence],
  );

  const selectDeduction = useCallback((id: string, option: string) => {
    setSave((prev) => ({
      ...prev,
      deductions: { ...prev.deductions, [id]: option },
      lastActive: Date.now(),
    }));
  }, []);

  const setVerdict = useCallback(
    (part: "suspect" | "method" | "motive", value: string) => {
      setSave((prev) => ({
        ...prev,
        verdict: { ...prev.verdict, [part]: value, attempted: prev.verdict.attempted ?? 0 },
        lastActive: Date.now(),
      }));
    },
    [],
  );

  const correctDeductions = useMemo(
    () =>
      deductions.filter((d) => save.deductions[d.id] === d.answer).length,
    [save.deductions],
  );

  const deductionAnswered = useMemo(
    () => Object.keys(save.deductions).length,
    [save.deductions],
  );

  const confirmVerdict = useCallback(() => {
    const state = saveRef.current;
    const correct = deductions.filter(
      (d) => state.deductions[d.id] === d.answer,
    ).length;
    const selected =
      state.verdict.suspect === "qizhao" &&
      state.verdict.method === "swap" &&
      state.verdict.motive === "silence";
    const attempt = (state.verdict.attempted ?? 0) + 1;
    if (selected && correct >= 3) {
      setSave((prev) => ({
        ...prev,
        verdict: {
          ...prev.verdict,
          attempted: (prev.verdict.attempted ?? 0) + 1,
          caseClosed: true,
        },
        unread: unique([...prev.unread, "ev-2026"]),
      }));
      return true;
    }
    setSave((prev) => ({
      ...prev,
      verdict: { ...prev.verdict, attempted: attempt, caseClosed: false },
      lastActive: Date.now(),
    }));
    return false;
  }, []);

  const setEpilogueChoice = useCallback((choice: "publish" | "keep") => {
    setSave((prev) => ({
      ...prev,
      verdict: { ...prev.verdict, epilogueChoice: choice },
      lastActive: Date.now(),
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setSave((prev) => ({ ...prev, soundOn: !prev.soundOn }));
  }, []);

  const markEvidenceViewed = useCallback((id: string) => {
    setSave((prev) => ({
      ...prev,
      viewedEvidence: unique([...prev.viewedEvidence, id]),
      unread: prev.unread.filter((item) => item !== id),
    }));
  }, []);

  const setNotes = useCallback((value: string) => {
    setSave((prev) => ({ ...prev, notes: value, lastActive: Date.now() }));
  }, []);

  const moveBoardNode = useCallback((id: string, x: number, y: number) => {
    setSave((prev) => ({
      ...prev,
      boardPositions: {
        ...prev.boardPositions,
        [id]: {
          x: Math.max(7, Math.min(93, x)),
          y: Math.max(8, Math.min(92, y)),
        },
      },
    }));
  }, []);

  const resetBoard = useCallback(() => {
    setSave((prev) => ({ ...prev, boardPositions: {}, boardLinks: [] }));
  }, []);

  const toggleUserLink = useCallback((a: string, b: string) => {
    if (a === b) return;
    const key = [a, b].sort().join("|");
    setSave((prev) => {
      const exists = prev.boardLinks.includes(key);
      return {
        ...prev,
        boardLinks: exists
          ? prev.boardLinks.filter((link) => link !== key)
          : [...prev.boardLinks, key],
      };
    });
  }, []);

  const sceneProgress = useCallback(
    (id: string) => save.sceneStates[id] ?? newSceneProgress(),
    [save.sceneStates],
  );

  const isSceneUnlocked = useCallback(
    (id: string) => isUnlockedOn(save, id),
    [save],
  );

  const unlockedScenes = useMemo(() => {
    const result: Record<string, boolean> = {};
    scenes.forEach((scene) => {
      result[scene.id] = isUnlockedOn(save, scene.id);
    });
    return result;
  }, [save]);

  const scene = scenesById(save.currentScene) ?? scenes[0];
  const currentProgress = sceneProgress(scene.id);
  const collectedEvidence = useMemo(
    () => evidence.filter((item) => save.evidence.includes(item.id)),
    [save.evidence],
  );
  const caseReady = Boolean(save.sceneStates.dusk?.completed);
  const caseClosed = Boolean(save.verdict.caseClosed);

  const reset = useCallback(() => {
    const sound = saveRef.current.soundOn;
    const fresh = emptySave();
    fresh.soundOn = sound;
    setSave(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      /* noop */
    }
  }, []);

  const value: GameApi = {
    save,
    scene,
    currentProgress,
    unlockedScenes,
    evidenceItems: evidence,
    collectedEvidence,
    correctDeductions,
    deductionAnswered,
    caseReady,
    caseClosed,
    started: save.started,
    start,
    reset,
    openScene,
    advance,
    goBack,
    choose,
    ask,
    inspectHotspot,
    unlockEvidence,
    selectDeduction,
    setVerdict,
    confirmVerdict,
    setEpilogueChoice,
    toggleSound,
    markEvidenceViewed,
    setNotes,
    moveBoardNode,
    resetBoard,
    toggleUserLink,
    sceneProgress,
    isSceneUnlocked,
    totalEvidence: evidence.length,
    correctTotal: deductions.length,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameApi {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used inside GameProvider");
  return context;
}

