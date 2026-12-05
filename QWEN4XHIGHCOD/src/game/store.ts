// ------- Shared state + tiny event bus (no external deps) -------
export type Screen = 'boot' | 'menu' | 'countdown' | 'playing' | 'paused' | 'dying' | 'dead' | 'error';
export type Difficulty = 'recruit' | 'regular' | 'veteran';
export type Quality = 'high' | 'medium' | 'low';

export interface Settings {
  fpsTarget: number;          // 30 | 45 | 60 | 90
  thermal: boolean;           // Thermal Guard adaptive governor
  autoRes: boolean;           // adaptive render scale
  resScale: number;           // manual scale when autoRes = false
  quality: Quality;
  sens: number;               // 0.3 .. 2.2
  invertY: boolean;
  volume: number;             // 0..1
  muted: boolean;
  showPerf: boolean;
}

export interface Meta { best: number; xp: number; level: number; kills: number; games: number; }

export interface HudState {
  hp: number; ammo: number; magSize: number; reloading: boolean;
  score: number; kills: number; wave: number; left: number;
  streak: number; ads: boolean; sprint: boolean;
  uavT: number; overT: number;
  fps: number; res: number; fpsTarget: number; thermal: 0 | 1 | 2;
}

export interface Debrief {
  score: number; kills: number; headshots: number; waves: number;
  accuracy: number; bestMulti: number; time: number; xpGain: number; newBest: boolean;
}

export interface Snapshot {
  screen: Screen;
  bootP: number; bootLabel: string;
  hud: HudState;
  settings: Settings;
  meta: Meta;
  difficulty: Difficulty;
  countdown: number;
  debrief: Debrief | null;
  errorMsg: string;
  touch: boolean;
  intermission: number; // seconds until next wave, 0 = none
}

export const DEFAULT_SETTINGS: Settings = {
  fpsTarget: 60, thermal: true, autoRes: true, resScale: 1, quality: 'high',
  sens: 1, invertY: false, volume: 0.8, muted: false, showPerf: true,
};

const clampNum = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem('blockstrike.settings');
    if (raw) {
      const s = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      s.fpsTarget = [30, 45, 60, 90].includes(s.fpsTarget) ? s.fpsTarget : 60;
      s.resScale = clampNum(Number(s.resScale) || 1, 0.5, 1);
      s.sens = clampNum(Number(s.sens) || 1, 0.3, 2.2);
      s.volume = clampNum(Number(s.volume ?? 0.8), 0, 1);
      return s;
    }
  } catch { /* storage unavailable */ }
  return { ...DEFAULT_SETTINGS };
}
export function saveSettings(s: Settings) { try { localStorage.setItem('blockstrike.settings', JSON.stringify(s)); } catch { /* ignore */ } }

export function loadMeta(): Meta {
  try {
    const raw = localStorage.getItem('blockstrike.meta');
    if (raw) return { best: 0, xp: 0, level: 1, kills: 0, games: 0, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return { best: 0, xp: 0, level: 1, kills: 0, games: 0 };
}
export function saveMeta(m: Meta) { try { localStorage.setItem('blockstrike.meta', JSON.stringify(m)); } catch { /* ignore */ } }

export function xpForLevel(level: number) { return level * 1000; }

function initialHud(): HudState {
  return {
    hp: 100, ammo: 32, magSize: 32, reloading: false,
    score: 0, kills: 0, wave: 0, left: 0, streak: 0, ads: false, sprint: false,
    uavT: 0, overT: 0, fps: 0, res: 1, fpsTarget: 60, thermal: 0,
  };
}

export class GameStore {
  private snap: Snapshot;
  private subs = new Set<() => void>();
  constructor() {
    this.snap = {
      screen: 'boot', bootP: 0, bootLabel: 'INITIALIZING',
      hud: initialHud(), settings: loadSettings(), meta: loadMeta(),
      difficulty: 'regular', countdown: 3, debrief: null, errorMsg: '',
      touch: false, intermission: 0,
    };
  }
  get = () => this.snap;
  subscribe = (fn: () => void) => { this.subs.add(fn); return () => { this.subs.delete(fn); }; };
  set(patch: Partial<Snapshot>) {
    this.snap = { ...this.snap, ...patch };
    this.subs.forEach(f => f());
  }
  setHud(patch: Partial<HudState>) { this.set({ hud: { ...this.snap.hud, ...patch } }); }
  setSettings(patch: Partial<Settings>) {
    const settings = { ...this.snap.settings, ...patch };
    saveSettings(settings);
    this.set({ settings });
  }
  resetHud() { this.set({ hud: { ...initialHud(), fpsTarget: this.snap.settings.fpsTarget } }); }
}

// ------- transient FX events -------
export interface BusEvents {
  hit: { kill: boolean; head: boolean };
  popup: { text: string; x: number; y: number; kind: 'score' | 'head' | 'bonus' };
  banner: { title: string; sub?: string; tone: 'info' | 'good' | 'warn' | 'bad' };
  feed: { text: string; head: boolean; you: boolean };
  damage: { angle: number };
  toast: { text: string; tone: 'info' | 'warn' | 'good' };
}
type Handler<T> = (payload: T) => void;

export class Bus {
  private map = new Map<keyof BusEvents, Set<Handler<never>>>();
  on<K extends keyof BusEvents>(k: K, fn: Handler<BusEvents[K]>): () => void {
    let set = this.map.get(k);
    if (!set) { set = new Set(); this.map.set(k, set); }
    set.add(fn as Handler<never>);
    return () => { set!.delete(fn as Handler<never>); };
  }
  emit<K extends keyof BusEvents>(k: K, payload: BusEvents[K]) {
    this.map.get(k)?.forEach(fn => (fn as Handler<BusEvents[K]>)(payload));
  }
}

export const DIFF_INFO: Record<Difficulty, { label: string; desc: string; dmg: number; acc: number; count: number; hp: number }> = {
  recruit: { label: 'RECRUIT', desc: 'Lighter squads, forgiving aim', dmg: 0.6, acc: 0.62, count: 0.8, hp: 0.85 },
  regular: { label: 'REGULAR', desc: 'The intended frontline', dmg: 1, acc: 1, count: 1, hp: 1 },
  veteran: { label: 'VETERAN', desc: 'Deadly aim, heavy squads', dmg: 1.35, acc: 1.32, count: 1.25, hp: 1.15 },
};