import { create } from "zustand";

export type Phase = "loading" | "intro" | "tour" | "free";
export type ArtifactState = "sealed" | "breathing" | "bloom";
export type LightMode = "day" | "night";
export type Quality = "ultra" | "high" | "medium";

export interface FocusPoint {
  id: string;
  name: string;
  cn: string;
  line: string;
  /** camera position */
  pos: [number, number, number];
  /** look target */
  target: [number, number, number];
  /** world side effect when selected */
  effect: "openShells" | "cutaway" | "bellows" | "hearth" | "veins" | "crown";
}

export const FOCUS_POINTS: FocusPoint[] = [
  { id: "crown", name: "Wind Scoop", cn: "引风冠", line: "The bronze vane turns the funnel into the night wind; the scoop feeds cold air to the gills.", pos: [9, 30.5, 11], target: [0, 27, 0], effect: "crown" },
  { id: "shells", name: "Gill Shells", cn: "鳃瓣", line: "Twelve thrown stoneware shells. Sealed by day to hold heat, unfurled by night to breathe.", pos: [13, 15, 9], target: [3, 14, 2], effect: "openShells" },
  { id: "core", name: "Condensation Stack", cn: "凝露栈", line: "Blown-glass gill rings chill in the night air; dew beads, runs the spiral and drops into the flue.", pos: [8, 16, 4], target: [0, 14, 0], effect: "cutaway" },
  { id: "bellows", name: "Bellows Train", cn: "风箱列", line: "Six hide bellows on a rocker train. The hearth's stored heat drives the stroke that draws the night in.", pos: [12.5, 6.5, 5.5], target: [7, 5, 0], effect: "bellows" },
  { id: "hearth", name: "Ember Hearth", cn: "余烬炉", line: "A bronze drum of banked coals. It is the Lung's battery: charged by the sun, spent by the night.", pos: [7.5, 3.2, 7.5], target: [0, 1.8, 0], effect: "hearth" },
  { id: "veins", name: "Glass Veins", cn: "玻璃脉", line: "Eight blown-glass veins carry the yield to the terraced cisterns. Salt blooms wherever they sweat.", pos: [20, 5, 16], target: [12, 0.5, 9], effect: "veins" },
];

interface State {
  phase: Phase;
  progress: number;
  readyFlags: Record<string, boolean>;
  error: string | null;
  artifact: ArtifactState;
  light: LightMode;
  cutaway: boolean;
  quality: Quality;
  muted: boolean;
  uiHidden: boolean;
  photoMode: boolean;
  focus: string | null;
  tourStep: string;
  tourKey: number;
  resetKey: number;
  shotRequest: number;
  audioStarted: boolean;

  setPhase: (p: Phase) => void;
  markReady: (k: string) => void;
  setError: (e: string | null) => void;
  setArtifact: (a: ArtifactState) => void;
  cycleArtifact: () => void;
  setLight: (l: LightMode) => void;
  toggleLight: () => void;
  setCutaway: (c: boolean) => void;
  setQuality: (q: Quality) => void;
  toggleMuted: () => void;
  toggleUI: () => void;
  setPhotoMode: (p: boolean) => void;
  setFocus: (f: string | null) => void;
  setTourStep: (s: string) => void;
  startTour: () => void;
  resetCamera: () => void;
  requestShot: () => void;
  setAudioStarted: () => void;
}

const READY_KEYS = ["world", "artifact", "lighting", "compiled"];

export const useStore = create<State>((set, get) => ({
  phase: "loading",
  progress: 0,
  readyFlags: {},
  error: null,
  artifact: "sealed",
  light: "day",
  cutaway: false,
  quality: "ultra",
  muted: false,
  uiHidden: false,
  photoMode: false,
  focus: null,
  tourStep: "",
  tourKey: 0,
  resetKey: 0,
  shotRequest: 0,
  audioStarted: false,

  setPhase: (phase) => set({ phase }),
  markReady: (k) => {
    const flags = { ...get().readyFlags, [k]: true };
    const done = READY_KEYS.filter((x) => flags[x]).length;
    set({ readyFlags: flags, progress: done / READY_KEYS.length });
    if (done === READY_KEYS.length && get().phase === "loading") {
      setTimeout(() => set({ phase: "intro" }), 400);
    }
  },
  setError: (error) => set({ error }),
  setArtifact: (artifact) => set({ artifact }),
  cycleArtifact: () => {
    const a = get().artifact;
    const next: ArtifactState = a === "sealed" ? "breathing" : a === "breathing" ? "bloom" : "sealed";
    set({ artifact: next, focus: null });
  },
  setLight: (light) => set({ light }),
  toggleLight: () => set({ light: get().light === "day" ? "night" : "day" }),
  setCutaway: (cutaway) => set({ cutaway }),
  setQuality: (quality) => set({ quality }),
  toggleMuted: () => set({ muted: !get().muted }),
  toggleUI: () => set({ uiHidden: !get().uiHidden }),
  setPhotoMode: (photoMode) => set({ photoMode }),
  setFocus: (focus) => set({ focus }),
  setTourStep: (tourStep) => set({ tourStep }),
  startTour: () =>
    set({
      phase: "tour",
      tourKey: get().tourKey + 1,
      focus: null,
      cutaway: false,
      artifact: "sealed",
      light: "day",
      photoMode: false,
    }),
  resetCamera: () => set({ resetKey: get().resetKey + 1, focus: null }),
  requestShot: () => set({ shotRequest: get().shotRequest + 1 }),
  setAudioStarted: () => set({ audioStarted: true }),
}));
