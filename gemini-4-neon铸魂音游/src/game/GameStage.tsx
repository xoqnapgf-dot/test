import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChartData, ChartNote, FlickDir } from '../data/chartsData';
import type { BgKey, Faction, SongSection } from '../data/songMeta';
import {
  BAR_ENERGY,
  DRUM_PULSES,
  PORTRAIT_URLS,
  SONG_META,
  SONG_SECTIONS,
  STAGE_BG_URLS,
} from '../data/songMeta';
import { LYRIC_LINES } from '../data/lyricsData';
import type { GameSettings } from '../state/settings';
import { sfxEngine } from '../audio/sfxEngine';
import {
  AutoClockIcon,
  BackIcon,
  CompassIcon,
  GearIcon,
  PauseIcon,
  PlayIcon,
  RetryIcon,
  TuningForkIcon,
} from '../components/BrassIcons';
import type {
  AmbientMote,
  ErrorTick,
  HitEffect,
  JudgeBanner,
  LaneFlash,
  LayoutMetrics,
  NoteRuntime,
  Particle,
  SlashEffect,
  VirtualFinger,
} from './renderer';
import {
  computeLayout,
  interpSlide,
  laneToScreen,
  renderGameStage,
  screenXToLane,
} from './renderer';
import type { JudgeType, OffsetSample, PlayResult } from './types';
import { computeBadge, computeRank, WINDOWS } from './types';

interface GameStageProps {
  chart: ChartData;
  settings: GameSettings;
  autoPlay: boolean;
  startSectionSec?: number;
  onToggleAuto: (next: boolean) => void;
  onOpenSfx: () => void;
  onOpenSettings: () => void;
  onFinish: (result: PlayResult) => void;
  onExit: () => void;
}

interface TouchPointerState {
  id: number;
  lane: number;
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  lastMoveT: number;
  vx: number;
  vy: number;
  color: string;
}

interface HudSnapshot {
  score: number;
  accuracy: number;
  life: number;
  songTime: number;
  section: SongSection;
  lyricIdx: number;
  multiAlert: { active: boolean; maxF: number };
  combo: number;
  apAlive: boolean;
  fcAlive: boolean;
  perfect: number;
  great: number;
  good: number;
  bad: number;
  miss: number;
}

interface CutInEvent {
  key: number;
  title: string;
  quote: string;
  zh: string;
  side: 'left' | 'right' | 'center';
  color: string;
  portrait?: string;
}

function getSectionAt(t: number): SongSection {
  for (const s of SONG_SECTIONS) {
    if (t >= s.start && t < s.end) return s;
  }
  return SONG_SECTIONS[SONG_SECTIONS.length - 1];
}

function computeTotalWeight(chart: ChartData): number {
  let w = 0;
  for (const n of chart.notes) {
    const mult = n.critical ? 2.0 : 1.0;
    if (n.type === 'slide') {
      w += mult + n.ticks.length * 0.1 * mult + mult;
    } else if (n.type === 'trace') {
      w += 0.5 * mult;
    } else {
      w += mult;
    }
  }
  return Math.max(1, w);
}

function createFreshRuntime(chart: ChartData, skipBeforeSec = -999): Map<number, NoteRuntime> {
  const map = new Map<number, NoteRuntime>();
  for (const n of chart.notes) {
    if (n.type === 'slide') {
      const skipped = n.endTime < skipBeforeSec;
      const headSkipped = n.time < skipBeforeSec;
      map.set(n.id, {
        judged: skipped,
        missed: false,
        headJudged: headSkipped,
        holding: headSkipped && !skipped,
        everHeld: headSkipped,
        missedHoldTime: 0,
        ticksJudged: n.ticks.map((tk) => tk.time < skipBeforeSec),
        tailJudged: skipped,
        broken: false,
      });
    } else {
      const skipped = n.time < skipBeforeSec;
      map.set(n.id, {
        judged: skipped,
        missed: false,
        headJudged: skipped,
        holding: false,
        everHeld: false,
        missedHoldTime: 0,
        ticksJudged: [],
        tailJudged: skipped,
        broken: false,
      });
    }
  }
  return map;
}

function makeAmbientMotes(count = 54): AmbientMote[] {
  const out: AmbientMote[] = [];
  for (let i = 0; i < count; i++) {
    const side: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right';
    out.push({
      x: side === 'left' ? Math.random() * 0.44 : 0.56 + Math.random() * 0.44,
      y: Math.random(),
      vy: -(0.014 + Math.random() * 0.032),
      vx: (Math.random() - 0.5) * 0.008,
      r: 1.0 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      side,
    });
  }
  return out;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

function makeCutInForSection(sec: SongSection, key: number): CutInEvent | null {
  if (sec.id === 'v1') {
    return {
      key, title: 'ACT I · MARX', quote: 'Nebel über London, Gaslicht stirbt im Rauch…',
      zh: '第一乐章 · 门前蓝书', side: 'left', color: '#E87352', portrait: PORTRAIT_URLS.marx,
    };
  }
  if (sec.id === 'c1a' || sec.id === 'c2') {
    return {
      key, title: sec.id === 'c1a' ? 'CHORUS I' : 'CHORUS II',
      quote: "You can't shoot a theorem, can't hang an axiom.",
      zh: sec.zh, side: 'center', color: '#F2D07A',
    };
  }
  if (sec.id === 'v2') {
    return {
      key, title: 'ACT II · DMITRI', quote: 'Я не стреляю, доктор. Я просто считаю.',
      zh: '第二乐章 · 彼得堡算式', side: 'right', color: '#6CCAF8', portrait: PORTRAIT_URLS.dmitri,
    };
  }
  if (sec.id === 'v3') {
    return {
      key, title: 'ACT III · MARX', quote: 'Seelenhändler! Wem gehört das Licht?',
      zh: '第三乐章 · 贩魂者', side: 'left', color: '#EE684A', portrait: PORTRAIT_URLS.marx,
    };
  }
  if (sec.id === 'bridge') {
    return {
      key, title: 'INTERLUDE · DUEL', quote: 'Wem gehören die Produktionsmittel? — Тому, кто создал их.',
      zh: '间奏对诘 · 天平之上', side: 'center', color: '#E8C984',
    };
  }
  if (sec.id === 'v4') {
    return {
      key, title: 'ACT IV · DMITRI', quote: 'Ковчег не ждёт потопа, он сам потоп начнёт.',
      zh: '第四乐章 · 方舟与洪水', side: 'right', color: '#7AD4FF', portrait: PORTRAIT_URLS.dmitri,
    };
  }
  if (sec.id === 'fc2') {
    return {
      key, title: 'GRAND FINALE', quote: "Who owns the world when every man's a kingdom?",
      zh: '终章 · 铸魂大合唱', side: 'center', color: '#FFE08A',
    };
  }
  return null;
}

export const GameStage: React.FC<GameStageProps> = ({
  chart,
  settings,
  autoPlay,
  startSectionSec = 0,
  onToggleAuto,
  onOpenSfx,
  onOpenSettings,
  onFinish,
  onExit,
}) => {
  const initialStart = startSectionSec > 0.5 ? Math.max(0, startSectionSec - 1.2) : -0.9;
  const isPracticeStart = startSectionSec > 0.5;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const settingsRef = useRef<GameSettings>(settings);
  const autoRef = useRef<boolean>(autoPlay);
  settingsRef.current = settings;
  autoRef.current = autoPlay;

  const totalWeight = useMemo(() => computeTotalWeight(chart), [chart]);

  const [phase, setPhase] = useState<'playing' | 'paused' | 'countdown' | 'failed' | 'finishing'>('playing');
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const [countdownNum, setCountdownNum] = useState(3);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [showChapterDrawer, setShowChapterDrawer] = useState(false);
  const [cutIn, setCutIn] = useState<CutInEvent | null>(null);
  const [usedAutoDuringRun, setUsedAutoDuringRun] = useState(autoPlay || isPracticeStart || settings.playbackRate !== 1);
  const usedAutoRef = useRef(autoPlay || isPracticeStart || settings.playbackRate !== 1);
  if (autoPlay && !usedAutoRef.current) usedAutoRef.current = true;

  const [hud, setHud] = useState<HudSnapshot>({
    score: 0,
    accuracy: 100,
    life: 1000,
    songTime: Math.max(0, initialStart),
    section: getSectionAt(Math.max(0, initialStart)),
    lyricIdx: -1,
    multiAlert: { active: false, maxF: 2 },
    combo: 0,
    apAlive: true,
    fcAlive: true,
    perfect: 0,
    great: 0,
    good: 0,
    bad: 0,
    miss: 0,
  });

  const eng = useRef({
    songTime: initialStart,
    lastAudioTime: Math.max(0, initialStart),
    audioStarted: initialStart >= 0,
    audioFallbackMode: false,
    lastFrameNow: 0,
    runtime: createFreshRuntime(chart, isPracticeStart ? startSectionSec : -999),
    earnedWeight: 0,
    judgedWeight: 0,
    combo: 0,
    maxCombo: 0,
    perfect: 0,
    critPerfect: 0,
    great: 0,
    good: 0,
    bad: 0,
    miss: 0,
    fastCount: 0,
    lateCount: 0,
    life: 1000,
    offsets: [] as OffsetSample[],
    recentErrors: [] as ErrorTick[],
    banner: null as JudgeBanner | null,
    layout: computeLayout(1280, 720, chart.platform === 'mobile', settings.laneWidthScale, settings.judgeLineOffset) as LayoutMetrics,
    bgImages: {} as Partial<Record<BgKey, HTMLImageElement>>,
    bgOpacities: { intro: 1, marx: 0, dmitri: 0, chorus: 0, bridge: 0 } as Record<BgKey, number>,
    lastSectionId: getSectionAt(Math.max(0, initialStart)).id,
    cutInSeq: 1,
    drumPulse: 0,
    pulseIdx: 0,
    balanceTilt: 0,
    laneFlashes: Array.from({ length: 12 }, (): LaneFlash => ({ alpha: 0, color: '#64C8FF' })),
    hitEffects: [] as HitEffect[],
    particles: [] as Particle[],
    slashes: [] as SlashEffect[],
    ambientMotes: makeAmbientMotes(54),
    slideDustAccum: 0,
    activeKeys: [false, false, false, false, false, false],
    flickModHeld: false,
    flickModLastAt: -10,
    flickModDir: 'up' as FlickDir,
    pointers: new Map<number, TouchPointerState>(),
    mouseLane: 6,
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    mouseActive: false,
    mouseLastMoveT: 0,
    mouseTrail: [] as { lane: number; t: number }[],
    autoFingerGhosts: [] as { lane: number; born: number; critical: boolean; faction: Faction }[],
    autoCompassTarget: 6,
    lastHudSync: 0,
    finishedTriggered: false,
    finishBannerType: null as null | 'AP' | 'FC' | 'CLEAR',
  });

  // Update layout live whenever user adjusts lane width or judge height in Settings Studio!
  useEffect(() => {
    eng.current.layout = computeLayout(
      window.innerWidth,
      window.innerHeight,
      chart.platform === 'mobile',
      settings.laneWidthScale,
      settings.judgeLineOffset
    );
  }, [chart.platform, settings.judgeLineOffset, settings.laneWidthScale]);

  // Sync audio volume & playback rate
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = Math.max(0, Math.min(1, settings.bgmVolume));
    try {
      a.playbackRate = settings.playbackRate;
      (a as unknown as { preservesPitch?: boolean }).preservesPitch = true;
    } catch {}
  }, [settings.bgmVolume, settings.playbackRate]);

  // Preload 5 backdrops & seek to practice start if requested
  useEffect(() => {
    const keys: BgKey[] = ['intro', 'marx', 'dmitri', 'chorus', 'bridge'];
    for (const k of keys) {
      const img = new Image();
      img.decoding = 'async';
      img.src = STAGE_BG_URLS[k];
      eng.current.bgImages[k] = img;
    }
    const sec = getSectionAt(Math.max(0, initialStart));
    eng.current.bgOpacities = { intro: 0, marx: 0, dmitri: 0, chorus: 0, bridge: 0 };
    eng.current.bgOpacities[sec.bg] = 1;
    while (eng.current.pulseIdx < DRUM_PULSES.length && DRUM_PULSES[eng.current.pulseIdx][0] < Math.max(0, initialStart)) {
      eng.current.pulseIdx++;
    }
    if (isPracticeStart && audioRef.current) {
      const a = audioRef.current;
      a.volume = settingsRef.current.bgmVolume;
      try {
        a.currentTime = Math.max(0, initialStart);
        a.playbackRate = settingsRef.current.playbackRate;
      } catch {}
      a.play().catch(() => {
        setAudioBlocked(true);
        eng.current.audioFallbackMode = true;
      });
    }
    sfxEngine.prewarmPack(settingsRef.current.sfxPack);
  }, [initialStart, isPracticeStart]);

  const resetEngine = useCallback(
    (startAt = initialStart, autoStart = true) => {
      const e = eng.current;
      e.songTime = startAt;
      e.lastAudioTime = Math.max(0, startAt);
      e.audioStarted = startAt >= 0;
      e.audioFallbackMode = false;
      e.runtime = createFreshRuntime(chart, startAt > 0.2 ? startAt + 1.1 : -999);
      e.earnedWeight = 0;
      e.judgedWeight = 0;
      e.combo = 0;
      e.maxCombo = 0;
      e.perfect = 0;
      e.critPerfect = 0;
      e.great = 0;
      e.good = 0;
      e.bad = 0;
      e.miss = 0;
      e.fastCount = 0;
      e.lateCount = 0;
      e.life = 1000;
      e.offsets = [];
      e.recentErrors = [];
      e.banner = null;
      e.hitEffects = [];
      e.particles = [];
      e.slashes = [];
      e.autoFingerGhosts = [];
      e.activeKeys.fill(false);
      e.pointers.clear();
      e.finishedTriggered = false;
      e.finishBannerType = null;
      e.drumPulse = 0;
      e.pulseIdx = 0;
      while (e.pulseIdx < DRUM_PULSES.length && DRUM_PULSES[e.pulseIdx][0] < Math.max(0, startAt)) {
        e.pulseIdx++;
      }
      for (const fl of e.laneFlashes) fl.alpha = 0;
      sfxEngine.silenceAll();

      const sec = getSectionAt(Math.max(0, startAt));
      e.lastSectionId = sec.id;
      e.bgOpacities = { intro: 0, marx: 0, dmitri: 0, chorus: 0, bridge: 0 };
      e.bgOpacities[sec.bg] = 1;
      setCutIn(null);

      const nonStd = autoRef.current || startAt > 0.2 || settingsRef.current.playbackRate !== 1;
      usedAutoRef.current = nonStd;
      setUsedAutoDuringRun(nonStd);
      setAudioBlocked(false);

      const a = audioRef.current;
      if (a) {
        a.pause();
        a.volume = settingsRef.current.bgmVolume;
        try {
          a.currentTime = Math.max(0, startAt);
          a.playbackRate = settingsRef.current.playbackRate;
        } catch {}
        if (autoStart && startAt >= 0) {
          a.play().catch(() => {
            setAudioBlocked(true);
            e.audioFallbackMode = true;
          });
        }
      }
      setPhase(autoStart ? 'playing' : 'paused');
      setHud({
        score: 0,
        accuracy: 100,
        life: 1000,
        songTime: Math.max(0, startAt),
        section: sec,
        lyricIdx: -1,
        multiAlert: { active: false, maxF: 2 },
        combo: 0,
        apAlive: true,
        fcAlive: true,
        perfect: 0,
        great: 0,
        good: 0,
        bad: 0,
        miss: 0,
      });
    },
    [chart, initialStart]
  );

  const seekTo = useCallback(
    (targetSec: number) => {
      const clamped = Math.max(0, Math.min(SONG_META.duration - 2, targetSec));
      const e = eng.current;
      e.songTime = clamped;
      e.lastAudioTime = clamped;
      e.audioStarted = true;
      e.runtime = createFreshRuntime(chart, clamped + 0.06);
      e.hitEffects = [];
      e.particles = [];
      e.slashes = [];
      e.autoFingerGhosts = [];
      e.banner = null;
      e.pulseIdx = 0;
      while (e.pulseIdx < DRUM_PULSES.length && DRUM_PULSES[e.pulseIdx][0] < clamped) e.pulseIdx++;
      const sec = getSectionAt(clamped);
      e.lastSectionId = sec.id;
      e.bgOpacities = { intro: 0, marx: 0, dmitri: 0, chorus: 0, bridge: 0 };
      e.bgOpacities[sec.bg] = 1;
      usedAutoRef.current = true;
      setUsedAutoDuringRun(true);
      sfxEngine.silenceAll();

      if (settingsRef.current.showCutIns) {
        const ci = makeCutInForSection(sec, ++e.cutInSeq);
        if (ci) setCutIn(ci);
      }

      const a = audioRef.current;
      if (a) {
        try { a.currentTime = clamped; } catch {}
        if (phaseRef.current === 'playing') {
          a.play().catch(() => { e.audioFallbackMode = true; });
        }
      }
      sfxEngine.play('uiClick', settingsRef.current);
    },
    [chart]
  );

  const buildResult = useCallback(
    (failed: boolean): PlayResult => {
      const e = eng.current;
      const score = Math.min(1000000, Math.round((e.earnedWeight / totalWeight) * 1000000));
      const accuracy = e.judgedWeight > 0 ? Math.min(100, (e.earnedWeight / e.judgedWeight) * 100) : 0;
      const validMs = e.offsets.filter((o) => o.judge !== 'MISS').map((o) => o.ms);
      const avgOffsetMs = validMs.length ? validMs.reduce((a, b) => a + b, 0) / validMs.length : 0;
      const stdOffsetMs = validMs.length
        ? Math.sqrt(validMs.reduce((a, b) => a + (b - avgOffsetMs) ** 2, 0) / validMs.length)
        : 0;
      const isAp = !failed && e.great === 0 && e.good === 0 && e.bad === 0 && e.miss === 0 && e.perfect > 0;
      return {
        chartId: chart.id,
        platform: chart.platform,
        level: chart.level,
        diffName: chart.diffName,
        isAuto: usedAutoRef.current || autoRef.current,
        failed,
        score: isAp && e.perfect >= chart.stats.totalCombo ? 1000000 : score,
        accuracy: Number((isAp ? 100 : accuracy).toFixed(2)),
        maxCombo: e.maxCombo,
        totalCombo: chart.stats.totalCombo,
        perfect: e.perfect,
        critPerfect: e.critPerfect,
        great: e.great,
        good: e.good,
        bad: e.bad,
        miss: e.miss,
        fastCount: e.fastCount,
        lateCount: e.lateCount,
        avgOffsetMs: Number(avgOffsetMs.toFixed(1)),
        stdOffsetMs: Number(stdOffsetMs.toFixed(1)),
        lifeLeft: Math.max(0, Math.round(e.life)),
        rank: computeRank(isAp ? 100 : accuracy, failed),
        badge: computeBadge(e.perfect, e.great, e.good, e.bad, e.miss, failed),
        offsets: e.offsets.slice(),
      };
    },
    [chart, totalWeight]
  );

  const spawnVisualHit = useCallback(
    (
      rawLane: number,
      width: number,
      kind: HitEffect['kind'],
      color: string,
      faction: Faction,
      now: number,
      rawDir?: FlickDir
    ) => {
      const e = eng.current;
      const s = settingsRef.current;
      const lane = s.mirrorMode ? 12 - rawLane - width : rawLane;
      const dir: FlickDir | undefined = rawDir
        ? s.mirrorMode
          ? rawDir === 'left' ? 'right' : rawDir === 'right' ? 'left' : 'up'
          : rawDir
        : undefined;
      const center = lane + width * 0.5;

      const u0 = Math.max(0, Math.floor(lane));
      const u1 = Math.min(11, Math.ceil(lane + width) - 1);
      for (let u = u0; u <= u1; u++) {
        e.laneFlashes[u].alpha = Math.max(
          e.laneFlashes[u].alpha,
          kind === 'tick' ? 0.36 : kind === 'trace' ? 0.48 : kind === 'crit' || kind === 'critFlick' ? 0.96 : 0.72
        );
        e.laneFlashes[u].color =
          s.hitFxStyle === 'ember' && kind !== 'crit' && kind !== 'critFlick'
            ? faction === 'marx' ? '#FF8454' : faction === 'dmitri' ? '#66CEFF' : color
            : color;
      }

      if (kind === 'miss') return;

      e.hitEffects.push({
        lane: center,
        width,
        born: now,
        dur: kind === 'tick' ? 0.2 : kind === 'trace' ? 0.24 : kind === 'crit' || kind === 'critFlick' ? 0.42 : 0.30,
        color,
        kind,
        dir,
        faction,
      });

      if (s.hitFxStyle === 'clean' || kind === 'tick') return;
      const pt = laneToScreen(e.layout, center, 1.0);
      const baseCnt =
        kind === 'crit' || kind === 'critFlick' ? 18 :
        kind === 'flick' ? 13 :
        kind === 'trace' ? 5 : 9;
      const count = Math.round(baseCnt * s.particleDensity);
      const pCol =
        s.hitFxStyle === 'ember' && kind !== 'crit' && kind !== 'critFlick'
          ? faction === 'marx' ? '#FF8759' : '#6FD4FF'
          : color;

      for (let i = 0; i < count; i++) {
        const ang =
          kind === 'flick' || kind === 'critFlick'
            ? -Math.PI * 0.5 + (dir === 'left' ? -0.45 : dir === 'right' ? 0.45 : 0) + (Math.random() - 0.5) * 0.88
            : -Math.PI + Math.random() * Math.PI;
        const spd = (kind === 'crit' || kind === 'critFlick' ? 190 : 125) + Math.random() * 260;
        const shape: Particle['shape'] =
          s.hitFxStyle === 'festival'
            ? (i % 4 === 0 ? 'star' : i % 2 === 0 ? 'diamond' : 'spark')
            : s.hitFxStyle === 'axiom'
            ? (i % 3 === 0 ? 'diamond' : 'spark')
            : (i % 3 === 0 ? 'dot' : 'spark');

        e.particles.push({
          x: pt.x + (Math.random() - 0.5) * 32,
          y: pt.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          size: 2.6 + Math.random() * (kind === 'crit' || kind === 'critFlick' ? 4.8 : 3.2),
          color: i % 4 === 0 ? '#FFFFFF' : i % 5 === 0 && (kind === 'crit' || s.hitFxStyle === 'festival') ? '#FFE89A' : pCol,
          alpha: 0.96,
          life: 0,
          maxLife: 0.30 + Math.random() * 0.28,
          shape,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 10,
        });
      }
      if (e.particles.length > 360) {
        e.particles.splice(0, e.particles.length - 360);
      }
    },
    []
  );

  const recordJudge = useCallback(
    (
      judge: JudgeType,
      weight: number,
      critical: boolean,
      deltaSec: number,
      lane: number,
      width: number,
      faction: Faction,
      noteKind: 'tap' | 'trace' | 'flick' | 'tick' | 'slideHead' | 'slideEnd',
      now: number,
      dir?: FlickDir,
      isAutoHit = false
    ) => {
      const e = eng.current;
      const s = settingsRef.current;

      const mult = critical ? 2.0 : 1.0;
      const w = weight * mult;
      e.judgedWeight += w;

      const ratioMap: Record<JudgeType, number> = { PERFECT: 1.0, GREAT: 0.7, GOOD: 0.5, BAD: 0.25, MISS: 0 };
      e.earnedWeight += w * ratioMap[judge];

      if (judge === 'PERFECT') {
        e.perfect++;
        if (critical) e.critPerfect++;
        e.combo++;
        e.life = Math.min(1000, e.life + 1.5);
      } else if (judge === 'GREAT') {
        e.great++;
        e.combo++;
      } else if (judge === 'GOOD') {
        e.good++;
        e.combo = 0;
      } else if (judge === 'BAD') {
        e.bad++;
        e.combo = 0;
        if (!s.noFail && !isAutoHit) e.life = Math.max(0, e.life - 50);
      } else {
        e.miss++;
        e.combo = 0;
        if (!s.noFail && !isAutoHit) e.life = Math.max(0, e.life - 80);
      }
      if (e.combo > e.maxCombo) e.maxCombo = e.combo;

      const ms = Math.round(deltaSec * 1000);
      if (noteKind !== 'tick') {
        e.offsets.push({ time: Number(Math.max(0, e.songTime).toFixed(2)), ms: judge === 'MISS' ? 160 : ms, judge });
        if (judge !== 'MISS' && !isAutoHit) {
          e.recentErrors.push({ ms, born: now, judge });
          if (e.recentErrors.length > 26) e.recentErrors.shift();
        }
        if (judge === 'GREAT' || judge === 'GOOD' || judge === 'BAD') {
          if (ms < -15) e.fastCount++;
          else if (ms > 15) e.lateCount++;
        }
      }

      if (noteKind !== 'tick' || judge === 'MISS') {
        const fastLate: 'FAST' | 'LATE' | null =
          judge === 'PERFECT' || judge === 'MISS' || Math.abs(ms) < 20 ? null : ms < 0 ? 'FAST' : 'LATE';
        e.banner = { judge, fastLate, critical, ms, born: now };
      }

      // Low-latency synthesized SFX
      if (judge !== 'MISS' && judge !== 'BAD') {
        if (noteKind === 'tick') sfxEngine.play('tick', s);
        else if (noteKind === 'trace') sfxEngine.play(critical ? 'critTap' : 'trace', s);
        else if (noteKind === 'flick') sfxEngine.play(critical ? 'critFlick' : 'flick', s);
        else if (noteKind === 'slideEnd') sfxEngine.play(critical ? 'critTap' : 'slideEnd', s);
        else if (critical && judge === 'PERFECT') sfxEngine.play('critTap', s);
        else if (judge === 'PERFECT') sfxEngine.play('tapPerfect', s);
        else if (judge === 'GREAT') sfxEngine.play('tapGreat', s);
        else sfxEngine.play('tapGood', s);
      }

      const fxColor =
        judge === 'MISS' ? '#6E7480' :
        critical ? '#F7D472' :
        noteKind === 'flick' ? '#FF6B7C' :
        noteKind === 'trace' ? '#A6ECFF' :
        noteKind === 'tick' || noteKind === 'slideHead' || noteKind === 'slideEnd' ? '#4CEAC2' :
        judge === 'GREAT' ? '#FF93B8' :
        judge === 'GOOD' ? '#6CE6C0' :
        '#7FD6FF';

      const fxKind: HitEffect['kind'] =
        judge === 'MISS' ? 'miss' :
        noteKind === 'tick' ? 'tick' :
        noteKind === 'trace' ? (critical ? 'crit' : 'trace') :
        noteKind === 'flick' ? (critical ? 'critFlick' : 'flick') :
        critical ? 'crit' : 'tap';

      spawnVisualHit(lane, width, fxKind, fxColor, faction, now, dir);

      const visLane = s.mirrorMode ? 12 - lane - width : lane;
      const sideBias = (visLane + width * 0.5 - 6) / 6;
      e.balanceTilt = Math.max(-1, Math.min(1, e.balanceTilt + sideBias * (critical ? 0.08 : 0.025)));

      if (e.life <= 0 && !s.noFail && !autoRef.current && phaseRef.current === 'playing') {
        audioRef.current?.pause();
        sfxEngine.silenceAll();
        setPhase('failed');
      }
    },
    [spawnVisualHit]
  );

  // Convert visual input range [laneMin, laneMax] back into chart-logical space when MIRROR is on
  const tryHitRange = useCallback(
    (visMin: number, visMax: number, isFlickAction: boolean, visFlickDir: FlickDir | null, isKeyboard: boolean) => {
      if (phaseRef.current !== 'playing' || autoRef.current) return;
      const e = eng.current;
      const s = settingsRef.current;
      const laneMin = s.mirrorMode ? 12 - visMax : visMin;
      const laneMax = s.mirrorMode ? 12 - visMin : visMax;
      const flickDir: FlickDir | null = visFlickDir && s.mirrorMode
        ? (visFlickDir === 'left' ? 'right' : visFlickDir === 'right' ? 'left' : 'up')
        : visFlickDir;

      const now = performance.now() / 1000;
      const songT = e.songTime - s.audioOffsetMs / 1000;
      const pad = chart.platform === 'pc' && isKeyboard ? 0.14 : 1.15;

      let bestNote: ChartNote | null = null;
      let bestAbsDt = 999;
      let bestDelta = 0;

      for (let i = 0; i < chart.notes.length; i++) {
        const n = chart.notes[i];
        if (n.time > songT + WINDOWS.BAD + 0.03) break;
        if (n.time < songT - WINDOWS.BAD - 0.03) continue;
        const rt = e.runtime.get(n.id);
        if (!rt) continue;
        if (n.type === 'slide' ? rt.headJudged : rt.judged) continue;
        if (!(n.lane < laneMax + pad && laneMin - pad < n.lane + n.width)) continue;
        if (isFlickAction && n.type !== 'flick') continue;

        const delta = songT - n.time;
        const absDt = Math.abs(delta);
        if (absDt < bestAbsDt) {
          bestAbsDt = absDt;
          bestDelta = delta;
          bestNote = n;
        }
      }

      if (!bestNote) {
        if (isFlickAction) {
          for (const n of chart.notes) {
            if (n.type !== 'slide' || !n.endFlick) continue;
            const rt = e.runtime.get(n.id);
            if (!rt || rt.tailJudged || !rt.headJudged) continue;
            const delta = songT - n.endTime;
            if (Math.abs(delta) <= WINDOWS.SLIDE_END_GREAT + 0.04) {
              const endPt = n.points[n.points.length - 1];
              if (endPt.lane < laneMax + pad + 0.6 && laneMin - pad - 0.6 < endPt.lane + endPt.width) {
                rt.tailJudged = true; rt.holding = false; rt.judged = true;
                const wrongDir = flickDir && n.endFlick !== 'up' && flickDir !== 'up' && flickDir !== n.endFlick;
                const j: JudgeType = !wrongDir && Math.abs(delta) <= WINDOWS.SLIDE_END_PERFECT ? 'PERFECT' : 'GREAT';
                recordJudge(j, 1, n.critical, delta, endPt.lane, endPt.width, n.faction, 'flick', now, n.endFlick);
                return;
              }
            }
          }
        }
        return;
      }

      const rt = e.runtime.get(bestNote.id)!;
      if (bestNote.type === 'tap') {
        const j: JudgeType =
          bestAbsDt <= WINDOWS.PERFECT ? 'PERFECT' :
          bestAbsDt <= WINDOWS.GREAT ? 'GREAT' :
          bestAbsDt <= WINDOWS.GOOD ? 'GOOD' : 'BAD';
        rt.judged = true;
        recordJudge(j, 1, bestNote.critical, bestDelta, bestNote.lane, bestNote.width, bestNote.faction, 'tap', now);
      } else if (bestNote.type === 'trace') {
        // Generous jewel TRACE note: ±65ms PERFECT!
        const j: JudgeType = bestAbsDt <= 0.068 ? 'PERFECT' : bestAbsDt <= WINDOWS.GOOD ? 'GREAT' : 'GOOD';
        rt.judged = true;
        recordJudge(j, 0.5, bestNote.critical, bestDelta, bestNote.lane, bestNote.width, bestNote.faction, 'trace', now);
      } else if (bestNote.type === 'slide') {
        const j: JudgeType =
          bestAbsDt <= WINDOWS.PERFECT + 0.008 ? 'PERFECT' :
          bestAbsDt <= WINDOWS.GREAT ? 'GREAT' :
          bestAbsDt <= WINDOWS.GOOD ? 'GOOD' : 'BAD';
        rt.headJudged = true;
        rt.holding = j !== 'BAD';
        rt.everHeld = rt.holding;
        recordJudge(j, 1, bestNote.critical, bestDelta, bestNote.lane, bestNote.width, bestNote.faction, 'slideHead', now);
      } else if (bestNote.type === 'flick') {
        if (!isKeyboard && !isFlickAction && chart.platform === 'mobile') return;
        let j: JudgeType =
          bestAbsDt <= WINDOWS.FLICK_PERFECT ? 'PERFECT' :
          bestAbsDt <= WINDOWS.FLICK_GREAT ? 'GREAT' :
          bestAbsDt <= WINDOWS.GOOD ? 'GOOD' : 'BAD';
        if (isKeyboard && chart.platform === 'pc' && s.pcFlickMode === 'strict') {
          if (!(e.flickModHeld || now - e.flickModLastAt < 0.14) && j === 'PERFECT') j = 'GREAT';
        }
        if (isFlickAction && flickDir && bestNote.dir !== 'up' && flickDir !== 'up' && flickDir !== bestNote.dir) {
          if (j === 'PERFECT') j = 'GREAT';
        }
        rt.judged = true;
        recordJudge(j, 1, bestNote.critical, bestDelta, bestNote.lane, bestNote.width, bestNote.faction, 'flick', now, bestNote.dir);
      }
    },
    [chart, recordJudge]
  );

  const triggerMouseSlash = useCallback(
    (fromLane: number, toLane: number, dir: FlickDir) => {
      const e = eng.current;
      const now = performance.now() / 1000;
      tryHitRange(Math.min(fromLane, toLane) - 1.3, Math.max(fromLane, toLane) + 1.3, true, dir, false);
      const p0 = laneToScreen(e.layout, Math.max(0, Math.min(12, fromLane)), 1.0);
      const p1 = laneToScreen(e.layout, Math.max(0, Math.min(12, toLane)), 1.0);
      if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 22) {
        e.slashes.push({ x0: p0.x, y0: p0.y + 8, x1: p1.x, y1: p1.y - 28, color: '#A8ECFF', born: now, dur: 0.22 });
      }
    },
    [tryHitRange]
  );

  const isLogicalRangeCovered = useCallback(
    (rawLane: number, width: number): boolean => {
      const e = eng.current;
      const s = settingsRef.current;
      const lane = s.mirrorMode ? 12 - rawLane - width : rawLane;
      const pad = chart.platform === 'pc' ? 0.55 : 1.35;
      const a0 = lane - pad;
      const a1 = lane + width + pad;
      for (let slot = 0; slot < 6; slot++) {
        if (e.activeKeys[slot] && slot * 2 < a1 && a0 < slot * 2 + 2) return true;
      }
      if (chart.platform === 'pc' && s.mouseHybridEnabled && e.mouseDown) {
        if (e.mouseLane >= a0 - 0.5 && e.mouseLane <= a1 + 0.5) return true;
      }
      for (const p of e.pointers.values()) {
        if (p.lane >= a0 && p.lane <= a1) return true;
      }
      return false;
    },
    [chart.platform]
  );

  const handlePause = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    audioRef.current?.pause();
    sfxEngine.silenceAll();
    sfxEngine.play('uiClick', settingsRef.current);
    setPhase('paused');
  }, []);

  const handleResume = useCallback(() => {
    if (phaseRef.current !== 'paused') return;
    sfxEngine.play('uiClick', settingsRef.current);
    setCountdownNum(3);
    setPhase('countdown');
  }, []);

  useEffect(() => {
    if (phase !== 'countdown') return;
    let c = 3;
    setCountdownNum(c);
    sfxEngine.play('tick', settingsRef.current);
    const id = window.setInterval(() => {
      c -= 1;
      if (c <= 0) {
        window.clearInterval(id);
        eng.current.lastFrameNow = performance.now() / 1000;
        const a = audioRef.current;
        if (a && eng.current.songTime >= 0) {
          try {
            a.currentTime = Math.max(0, eng.current.songTime);
            a.playbackRate = settingsRef.current.playbackRate;
          } catch {}
          a.play().catch(() => { eng.current.audioFallbackMode = true; });
        }
        setPhase('playing');
      } else {
        setCountdownNum(c);
        sfxEngine.play('tick', settingsRef.current);
      }
    }, 580);
    return () => window.clearInterval(id);
  }, [phase]);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.repeat) return;
      const code = ev.code;
      if (code === 'Escape' || code === 'KeyP') {
        ev.preventDefault();
        if (phaseRef.current === 'playing') handlePause();
        else if (phaseRef.current === 'paused') handleResume();
        return;
      }
      if (code === 'KeyR' && phaseRef.current === 'paused') {
        ev.preventDefault();
        resetEngine(initialStart, true);
        return;
      }
      if (phaseRef.current !== 'playing') return;
      sfxEngine.ensureUnlocked();
      const s = settingsRef.current;
      const e = eng.current;
      const now = performance.now() / 1000;

      if (
        code === 'Space' || code === 'ArrowUp' || code === 'ArrowLeft' ||
        code === 'ArrowRight' || code === 'ShiftLeft' || code === 'ShiftRight'
      ) {
        ev.preventDefault();
        e.flickModHeld = true;
        e.flickModLastAt = now;
        e.flickModDir = code === 'ArrowLeft' ? 'left' : code === 'ArrowRight' ? 'right' : 'up';
        tryHitRange(0, 12, true, e.flickModDir, true);
        return;
      }
      const slot = s.pcKeys.indexOf(code);
      if (slot !== -1) {
        ev.preventDefault();
        e.activeKeys[slot] = true;
        const l0 = slot * 2;
        e.laneFlashes[l0].alpha = Math.max(e.laneFlashes[l0].alpha, 0.28);
        e.laneFlashes[l0 + 1].alpha = Math.max(e.laneFlashes[l0 + 1].alpha, 0.28);
        tryHitRange(l0, l0 + 2, false, null, true);
      }
    };

    const onKeyUp = (ev: KeyboardEvent) => {
      const code = ev.code;
      const s = settingsRef.current;
      const e = eng.current;
      if (
        code === 'Space' || code === 'ArrowUp' || code === 'ArrowLeft' ||
        code === 'ArrowRight' || code === 'ShiftLeft' || code === 'ShiftRight'
      ) {
        e.flickModHeld = false;
        return;
      }
      const slot = s.pcKeys.indexOf(code);
      if (slot !== -1) {
        e.activeKeys[slot] = false;
        if (phaseRef.current === 'playing' && !autoRef.current) {
          const songT = e.songTime - s.audioOffsetMs / 1000;
          const now = performance.now() / 1000;
          const vl0 = slot * 2;
          const vl1 = vl0 + 2;
          const l0 = s.mirrorMode ? 12 - vl1 : vl0;
          const l1 = s.mirrorMode ? 12 - vl0 : vl1;
          for (const n of chart.notes) {
            if (n.type !== 'slide') continue;
            const rt = e.runtime.get(n.id);
            if (!rt || rt.tailJudged || !rt.headJudged || !rt.holding) continue;
            const endPt = n.points[n.points.length - 1];
            if (endPt.lane < l1 + 0.4 && l0 - 0.4 < endPt.lane + endPt.width) {
              const delta = songT - n.endTime;
              if (Math.abs(delta) <= WINDOWS.SLIDE_END_GREAT) {
                rt.tailJudged = true; rt.holding = false; rt.judged = true;
                const j: JudgeType = Math.abs(delta) <= WINDOWS.SLIDE_END_PERFECT ? 'PERFECT' : 'GREAT';
                recordJudge(j, 1, n.critical, delta, endPt.lane, endPt.width, n.faction, n.endFlick ? 'flick' : 'slideEnd', now, n.endFlick ?? undefined);
              }
            }
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [chart.notes, handlePause, handleResume, initialStart, recordJudge, resetEngine, tryHitRange]);

  // Multi-touch & PC Mouse Hybrid Pointer Handlers
  const handlePointerDown = useCallback(
    (ev: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      sfxEngine.ensureUnlocked();
      if (audioBlocked && audioRef.current && phaseRef.current === 'playing') {
        audioRef.current.currentTime = Math.max(0, eng.current.songTime);
        audioRef.current.play().then(() => {
          setAudioBlocked(false);
          eng.current.audioFallbackMode = false;
        }).catch(() => {});
      }
      if (phaseRef.current !== 'playing' || autoRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const e = eng.current;
      const lane = screenXToLane(e.layout, ev.clientX, rect.left);

      if (ev.pointerType === 'mouse' && chart.platform === 'pc') {
        if (!settingsRef.current.mouseHybridEnabled) return;
        e.mouseActive = true; e.mouseDown = true; e.mouseLane = lane;
        e.mouseX = ev.clientX; e.mouseY = ev.clientY;
        try { canvas.setPointerCapture(ev.pointerId); } catch {}
        tryHitRange(lane - 0.65, lane + 0.65, false, null, false);
        return;
      }

      try { canvas.setPointerCapture(ev.pointerId); } catch {}
      const colors = ['#7FD6FF', '#F08860', '#F7D472', '#4CEAC2', '#FF93B8'];
      e.pointers.set(ev.pointerId, {
        id: ev.pointerId, lane, x: ev.clientX, y: ev.clientY,
        lastX: ev.clientX, lastY: ev.clientY, lastMoveT: performance.now() / 1000,
        vx: 0, vy: 0, color: colors[e.pointers.size % colors.length],
      });
      const u = Math.max(0, Math.min(11, Math.floor(lane)));
      e.laneFlashes[u].alpha = Math.max(e.laneFlashes[u].alpha, 0.36);
      tryHitRange(lane - 0.55, lane + 0.55, false, null, false);
    },
    [audioBlocked, chart.platform, tryHitRange]
  );

  const handlePointerMove = useCallback(
    (ev: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || phaseRef.current !== 'playing' || autoRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const e = eng.current;
      const s = settingsRef.current;
      const now = performance.now() / 1000;
      const lane = screenXToLane(e.layout, ev.clientX, rect.left);

      if (ev.pointerType === 'mouse' && chart.platform === 'pc') {
        if (!s.mouseHybridEnabled || s.pcFlickMode === 'tap-assist') return;
        const dt = Math.max(0.004, now - e.mouseLastMoveT);
        const dx = ev.clientX - e.mouseX;
        const dy = ev.clientY - e.mouseY;
        const prevLane = e.mouseLane;
        const speed = Math.hypot(dx, dy) / dt;
        e.mouseActive = true; e.mouseLane = lane; e.mouseX = ev.clientX; e.mouseY = ev.clientY;
        e.mouseLastMoveT = now;
        e.mouseTrail.push({ lane, t: now });
        if (e.mouseTrail.length > 18) e.mouseTrail.shift();
        const thresh = 720 / Math.max(0.5, s.mouseFlickSensitivity);
        if (speed >= thresh && Math.hypot(dx, dy) >= 14) {
          const dir: FlickDir = Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx < 0 ? 'left' : 'right') : 'up';
          triggerMouseSlash(prevLane, lane, dir);
        }
        return;
      }

      const pt = e.pointers.get(ev.pointerId);
      if (!pt) return;
      const dx = ev.clientX - pt.lastX;
      const dy = ev.clientY - pt.lastY;
      const dt = Math.max(0.004, now - pt.lastMoveT);
      const prevLane = pt.lane;
      pt.lane = lane; pt.lastX = ev.clientX; pt.lastY = ev.clientY; pt.lastMoveT = now;
      pt.vx = dx / dt; pt.vy = dy / dt;
      if (Math.hypot(dx, dy) >= 10 || Math.hypot(pt.vx, pt.vy) >= 340) {
        const dir: FlickDir = Math.abs(dx) > Math.abs(dy) * 0.85 ? (dx < 0 ? 'left' : 'right') : 'up';
        tryHitRange(Math.min(prevLane, lane) - 0.8, Math.max(prevLane, lane) + 0.8, true, dir, false);
      }
    },
    [chart.platform, triggerMouseSlash, tryHitRange]
  );

  const handlePointerUp = useCallback(
    (ev: React.PointerEvent<HTMLCanvasElement>) => {
      const e = eng.current;
      const s = settingsRef.current;
      if (ev.pointerType === 'mouse' && chart.platform === 'pc') {
        e.mouseDown = false;
        return;
      }
      const pt = e.pointers.get(ev.pointerId);
      if (pt) {
        if (phaseRef.current === 'playing' && !autoRef.current) {
          const songT = e.songTime - s.audioOffsetMs / 1000;
          const now = performance.now() / 1000;
          const logLane = s.mirrorMode ? 12 - pt.lane : pt.lane;
          for (const n of chart.notes) {
            if (n.type !== 'slide') continue;
            const rt = e.runtime.get(n.id);
            if (!rt || rt.tailJudged || !rt.headJudged || !rt.holding) continue;
            const endPt = n.points[n.points.length - 1];
            if (logLane >= endPt.lane - 1.4 && logLane <= endPt.lane + endPt.width + 1.4) {
              const delta = songT - n.endTime;
              if (Math.abs(delta) <= WINDOWS.SLIDE_END_GREAT) {
                rt.tailJudged = true; rt.holding = false; rt.judged = true;
                const j: JudgeType = Math.abs(delta) <= WINDOWS.SLIDE_END_PERFECT ? 'PERFECT' : 'GREAT';
                recordJudge(j, 1, n.critical, delta, endPt.lane, endPt.width, n.faction, n.endFlick ? 'flick' : 'slideEnd', now, n.endFlick ?? undefined);
              }
            }
          }
        }
        e.pointers.delete(ev.pointerId);
      }
    },
    [chart.notes, chart.platform, recordJudge]
  );

  // Main 60/120fps Loop
  useEffect(() => {
    let rafId = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      eng.current.layout = computeLayout(
        w,
        h,
        chart.platform === 'mobile',
        settingsRef.current.laneWidthScale,
        settingsRef.current.judgeLineOffset
      );
    };
    resize();
    window.addEventListener('resize', resize);
    eng.current.lastFrameNow = performance.now() / 1000;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const now = performance.now() / 1000;
      const e = eng.current;
      const s = settingsRef.current;
      const isAuto = autoRef.current;
      const dt = Math.min(0.05, Math.max(0, now - e.lastFrameNow));
      e.lastFrameNow = now;
      const rate = s.playbackRate;

      // Advance PLL-smoothed audio clock
      if (phaseRef.current === 'playing' || phaseRef.current === 'finishing') {
        const audio = audioRef.current;
        if (!e.audioStarted) {
          e.songTime += dt * rate;
          if (e.songTime >= 0) {
            e.audioStarted = true;
            if (audio) {
              audio.volume = s.bgmVolume;
              audio.currentTime = 0;
              try { audio.playbackRate = rate; } catch {}
              audio.play().catch(() => {
                setAudioBlocked(true);
                e.audioFallbackMode = true;
              });
            }
          }
        } else if (audio && !audio.paused && !e.audioFallbackMode) {
          e.songTime += dt * rate;
          const aT = audio.currentTime;
          if (aT !== e.lastAudioTime) {
            e.lastAudioTime = aT;
            const drift = aT - e.songTime;
            if (Math.abs(drift) > 0.095) e.songTime = aT;
            else if (Math.abs(drift) > 0.003) e.songTime += drift * 0.18;
          }
        } else if (e.audioFallbackMode || (audio && audio.ended)) {
          e.songTime += dt * rate;
        }
      }

      const songT = e.songTime;
      const judgeT = songT - s.audioOffsetMs / 1000;
      const sec = getSectionAt(Math.max(0, songT));

      // Trigger theatrical Cut-In when crossing into a major act!
      if (sec.id !== e.lastSectionId) {
        e.lastSectionId = sec.id;
        if (s.showCutIns && phaseRef.current === 'playing') {
          const ci = makeCutInForSection(sec, ++e.cutInSeq);
          if (ci) setCutIn(ci);
        }
      }

      // Drum pulses
      while (e.pulseIdx < DRUM_PULSES.length && DRUM_PULSES[e.pulseIdx][0] <= songT) {
        e.drumPulse = Math.max(e.drumPulse, DRUM_PULSES[e.pulseIdx][1]);
        e.pulseIdx++;
      }
      e.drumPulse *= Math.exp(-dt * 8.2);

      // Cross-fade 5 backdrops
      const bgKeys: BgKey[] = ['intro', 'marx', 'dmitri', 'chorus', 'bridge'];
      for (const k of bgKeys) {
        e.bgOpacities[k] += ((k === sec.bg ? 1 : 0) - e.bgOpacities[k]) * Math.min(1, dt * 1.9);
      }

      const targetTilt =
        sec.faction === 'marx' ? -0.68 :
        sec.faction === 'dmitri' ? 0.68 :
        sec.faction === 'bridge' ? Math.sin(songT * 0.9) * 0.72 : 0;
      e.balanceTilt += (targetTilt - e.balanceTilt) * Math.min(1, dt * 2.2);

      // Ambient motes
      if (s.hitFxStyle !== 'clean') {
        for (const m of e.ambientMotes) {
          m.y += m.vy * dt * (sec.faction === 'chorus' ? 1.8 : 1.0);
          m.x += m.vx * dt;
          if (m.y < -0.04) {
            m.y = 1.04;
            m.x = m.side === 'left' ? Math.random() * 0.44 : 0.56 + Math.random() * 0.44;
          }
        }
      }

      for (let u = 0; u < 12; u++) e.laneFlashes[u].alpha *= Math.exp(-dt * 10.5);

      for (let i = e.particles.length - 1; i >= 0; i--) {
        const p = e.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) { e.particles.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 410 * dt;
        p.vx *= 0.97;
        p.rot += p.vrot * dt;
      }
      e.hitEffects = e.hitEffects.filter((fx) => now - fx.born < fx.dur);
      e.slashes = e.slashes.filter((sl) => now - sl.born < sl.dur);
      e.recentErrors = e.recentErrors.filter((er) => now - er.born < 2.5);

      if (isAuto && chart.platform === 'pc') e.activeKeys.fill(false);

      let activeSlidesCount = 0;
      let activeSlidesCrit = false;
      const activeSlideFingers: { lane: number; critical: boolean; faction: Faction }[] = [];
      let compassLocked = false;
      e.slideDustAccum += dt;
      const emitSlideDust = e.slideDustAccum >= 0.045 && s.hitFxStyle !== 'clean';
      if (emitSlideDust) e.slideDustAccum = 0;

      if (phaseRef.current === 'playing') {
        for (let i = 0; i < chart.notes.length; i++) {
          const n = chart.notes[i];
          const rt = e.runtime.get(n.id);
          if (!rt) continue;

          if (n.type !== 'slide') {
            if (rt.judged) continue;
            if (isAuto) {
              if (songT >= n.time) {
                rt.judged = true;
                recordJudge(
                  'PERFECT',
                  n.type === 'trace' ? 0.5 : 1,
                  n.critical,
                  0,
                  n.lane,
                  n.width,
                  n.faction,
                  n.type === 'flick' ? 'flick' : n.type === 'trace' ? 'trace' : 'tap',
                  now,
                  n.type === 'flick' ? n.dir : undefined,
                  true
                );
                const visLane = s.mirrorMode ? 12 - n.lane - n.width : n.lane;
                const center = visLane + n.width * 0.5;
                e.autoFingerGhosts.push({ lane: center, born: now, critical: n.critical, faction: n.faction });
                if (chart.platform === 'pc' && s.mouseHybridEnabled && n.type === 'flick') {
                  const prevL = e.mouseLane;
                  e.autoCompassTarget = center;
                  e.mouseActive = true;
                  const dir = s.mirrorMode ? (n.dir === 'left' ? 'right' : n.dir === 'right' ? 'left' : 'up') : n.dir;
                  const p0 = laneToScreen(e.layout, center + (dir === 'left' ? 1.5 : dir === 'right' ? -1.5 : 0), 1.0);
                  const p1 = laneToScreen(e.layout, center + (dir === 'left' ? -1.4 : dir === 'right' ? 1.4 : 0), 1.0);
                  e.slashes.push({ x0: p0.x, y0: p0.y + 8, x1: p1.x, y1: p1.y - 32, color: n.critical ? '#F7D472' : '#A6ECFF', born: now, dur: 0.23 });
                  e.mouseTrail.push({ lane: prevL, t: now - 0.04 }, { lane: center, t: now });
                }
              }
            } else {
              // TRACE note auto-triggers PERFECT if finger/key is already resting on its lane!
              if (n.type === 'trace' && Math.abs(judgeT - n.time) <= 0.048 && isLogicalRangeCovered(n.lane, n.width)) {
                rt.judged = true;
                recordJudge('PERFECT', 0.5, n.critical, judgeT - n.time, n.lane, n.width, n.faction, 'trace', now);
                continue;
              }
              if (judgeT - n.time > WINDOWS.BAD) {
                rt.judged = true;
                rt.missed = true;
                recordJudge('MISS', n.type === 'trace' ? 0.5 : 1, n.critical, 0.16, n.lane, n.width, n.faction, n.type === 'flick' ? 'flick' : n.type === 'trace' ? 'trace' : 'tap', now);
              }
            }
          } else {
            if (rt.tailJudged) continue;
            if (isAuto) {
              if (!rt.headJudged && songT >= n.time) {
                rt.headJudged = true; rt.holding = true; rt.everHeld = true;
                recordJudge('PERFECT', 1, n.critical, 0, n.lane, n.width, n.faction, 'slideHead', now, undefined, true);
              }
              if (rt.headJudged && songT >= n.time && songT <= n.endTime) {
                rt.holding = true;
                activeSlidesCount++;
                if (n.critical) activeSlidesCrit = true;
                const pos = interpSlide(n.points, songT);
                const visL = s.mirrorMode ? 12 - pos.lane - pos.width : pos.lane;
                const center = visL + pos.width * 0.5;
                activeSlideFingers.push({ lane: center, critical: n.critical, faction: n.faction });

                // Continuous sparkling stardust fountain while holding slide!
                if (emitSlideDust) {
                  const pt = laneToScreen(e.layout, center, 1.0);
                  e.particles.push({
                    x: pt.x + (Math.random() - 0.5) * 26,
                    y: pt.y,
                    vx: (Math.random() - 0.5) * 90,
                    vy: -(90 + Math.random() * 140),
                    size: 2.2 + Math.random() * 2.4,
                    color: n.critical ? '#FFE68C' : '#8CFFE6',
                    alpha: 0.88,
                    life: 0,
                    maxLife: 0.36,
                    shape: 'star',
                    rot: Math.random() * Math.PI,
                    vrot: 6,
                  });
                }

                if (chart.platform === 'pc') {
                  const s0 = Math.max(0, Math.floor(visL / 2));
                  const s1 = Math.min(5, Math.ceil((visL + pos.width) / 2) - 1);
                  for (let k = s0; k <= s1; k++) e.activeKeys[k] = true;
                  if (s.mouseHybridEnabled && n.hybrid && !compassLocked) {
                    e.autoCompassTarget = center;
                    e.mouseActive = true;
                    compassLocked = true;
                  }
                }
                for (let ti = 0; ti < n.ticks.length; ti++) {
                  if (!rt.ticksJudged[ti] && songT >= n.ticks[ti].time) {
                    rt.ticksJudged[ti] = true;
                    const tk = n.ticks[ti];
                    recordJudge('PERFECT', 0.1, n.critical, 0, tk.lane, tk.width, n.faction, 'tick', now, undefined, true);
                  }
                }
              }
              if (!rt.tailJudged && songT >= n.endTime) {
                rt.tailJudged = true; rt.holding = false; rt.judged = true;
                const endPt = n.points[n.points.length - 1];
                recordJudge('PERFECT', 1, n.critical, 0, endPt.lane, endPt.width, n.faction, n.endFlick ? 'flick' : 'slideEnd', now, n.endFlick ?? undefined, true);
                const visL = s.mirrorMode ? 12 - endPt.lane - endPt.width : endPt.lane;
                e.autoFingerGhosts.push({ lane: visL + endPt.width * 0.5, born: now, critical: n.critical, faction: n.faction });
              }
            } else {
              if (!rt.headJudged && judgeT - n.time > WINDOWS.BAD) {
                rt.headJudged = true; rt.missed = true; rt.broken = true;
                recordJudge('MISS', 1, n.critical, 0.16, n.lane, n.width, n.faction, 'slideHead', now);
              }
              if (rt.headJudged && judgeT >= n.time && judgeT < n.endTime) {
                const pos = interpSlide(n.points, judgeT);
                const covered = isLogicalRangeCovered(pos.lane, pos.width);
                if (covered) {
                  rt.holding = true; rt.broken = false; rt.missedHoldTime = 0;
                  activeSlidesCount++;
                  if (n.critical) activeSlidesCrit = true;
                  if (emitSlideDust) {
                    const visL = s.mirrorMode ? 12 - pos.lane - pos.width : pos.lane;
                    const pt = laneToScreen(e.layout, visL + pos.width * 0.5, 1.0);
                    e.particles.push({
                      x: pt.x + (Math.random() - 0.5) * 26, y: pt.y,
                      vx: (Math.random() - 0.5) * 85, vy: -(85 + Math.random() * 130),
                      size: 2.2 + Math.random() * 2.2,
                      color: n.critical ? '#FFE68C' : '#8CFFE6',
                      alpha: 0.85, life: 0, maxLife: 0.34, shape: 'star', rot: 0, vrot: 6,
                    });
                  }
                } else {
                  rt.missedHoldTime += dt;
                  if (rt.missedHoldTime > 0.13) { rt.holding = false; rt.broken = true; }
                }
                for (let ti = 0; ti < n.ticks.length; ti++) {
                  if (rt.ticksJudged[ti]) continue;
                  const tk = n.ticks[ti];
                  if (judgeT >= tk.time) {
                    rt.ticksJudged[ti] = true;
                    const ok = rt.holding || isLogicalRangeCovered(tk.lane, tk.width);
                    recordJudge(ok ? 'PERFECT' : 'MISS', 0.1, n.critical, 0, tk.lane, tk.width, n.faction, 'tick', now);
                  }
                }
              }
              if (!rt.tailJudged && judgeT >= n.endTime) {
                const endPt = n.points[n.points.length - 1];
                if (!n.endFlick) {
                  if (rt.holding || isLogicalRangeCovered(endPt.lane, endPt.width)) {
                    rt.tailJudged = true; rt.holding = false; rt.judged = true;
                    recordJudge('PERFECT', 1, n.critical, 0, endPt.lane, endPt.width, n.faction, 'slideEnd', now);
                  } else if (judgeT - n.endTime > WINDOWS.SLIDE_END_GREAT) {
                    rt.tailJudged = true; rt.holding = false; rt.judged = true;
                    recordJudge('MISS', 1, n.critical, 0.16, endPt.lane, endPt.width, n.faction, 'slideEnd', now);
                  }
                } else {
                  if (judgeT - n.endTime > WINDOWS.SLIDE_END_PERFECT && (rt.holding || isLogicalRangeCovered(endPt.lane, endPt.width)) && chart.platform === 'pc' && s.pcFlickMode !== 'strict') {
                    rt.tailJudged = true; rt.holding = false; rt.judged = true;
                    recordJudge('PERFECT', 1, n.critical, 0.02, endPt.lane, endPt.width, n.faction, 'flick', now, n.endFlick);
                  }
                  if (!rt.tailJudged && judgeT - n.endTime > WINDOWS.SLIDE_END_GREAT) {
                    rt.tailJudged = true; rt.holding = false; rt.judged = true;
                    recordJudge(rt.holding ? 'GREAT' : 'MISS', 1, n.critical, 0.12, endPt.lane, endPt.width, n.faction, 'flick', now, n.endFlick);
                  }
                }
              }
            }
          }
        }

        sfxEngine.setSlideHoldActive(activeSlidesCount, activeSlidesCrit, s);

        if (isAuto && chart.platform === 'pc' && s.mouseHybridEnabled) {
          e.mouseDown = compassLocked;
          e.mouseLane += (e.autoCompassTarget - e.mouseLane) * Math.min(1, dt * 20);
          if (compassLocked) {
            e.mouseTrail.push({ lane: e.mouseLane, t: now });
            if (e.mouseTrail.length > 20) e.mouseTrail.shift();
          }
        }

        if (!e.finishedTriggered && songT >= SONG_META.duration - 0.8) {
          e.finishedTriggered = true;
          sfxEngine.silenceAll();
          const b = computeBadge(e.perfect, e.great, e.good, e.bad, e.miss, false);
          e.finishBannerType = b === 'AP' ? 'AP' : b === 'FC' ? 'FC' : 'CLEAR';
          setPhase('finishing');
          window.setTimeout(() => {
            audioRef.current?.pause();
            onFinish(buildResult(false));
          }, 2100);
        }
      }

      // Build AUTO virtual finger annotations (L2/L1/R1/R2)
      e.autoFingerGhosts = e.autoFingerGhosts.filter((g) => now - g.born < 0.22);
      const virtualFingers: VirtualFinger[] = [];
      if (isAuto) {
        const raw: { lane: number; alpha: number; holding: boolean; critical: boolean; faction: Faction }[] = [];
        for (const sf of activeSlideFingers) {
          raw.push({ lane: sf.lane, alpha: 0.98, holding: true, critical: sf.critical, faction: sf.faction });
        }
        for (const g of e.autoFingerGhosts) {
          if (chart.platform === 'pc') {
            const slot = Math.max(0, Math.min(5, Math.floor(g.lane / 2)));
            if (now - g.born < 0.095) e.activeKeys[slot] = true;
          }
          if (raw.some((r) => Math.abs(r.lane - g.lane) < 0.7 && r.holding)) continue;
          raw.push({ lane: g.lane, alpha: Math.max(0, 1 - (now - g.born) / 0.22), holding: false, critical: g.critical, faction: g.faction });
        }
        raw.sort((a, b) => a.lane - b.lane);
        const lefts = raw.filter((r) => r.lane < 6);
        const rights = raw.filter((r) => r.lane >= 6);
        lefts.forEach((r, idx) => virtualFingers.push({ ...r, id: lefts.length >= 2 && idx === 0 ? 'L2' : idx >= 2 ? `L${idx + 1}` : 'L1' }));
        rights.forEach((r, idx) => virtualFingers.push({ ...r, id: rights.length >= 2 && idx === rights.length - 1 ? 'R2' : idx >= 2 ? `R${idx + 1}` : 'R1' }));
      }

      const barIdx = Math.max(0, Math.min(BAR_ENERGY.length - 1, Math.floor((songT - SONG_META.t0) / SONG_META.barSec)));
      const barEnergyNow = BAR_ENERGY[barIdx] ?? { p: 0, b: 0, c: 0, s: 0, d: 0 };

      let multiAlert = { active: false, maxF: 2 };
      if (chart.platform === 'mobile' && chart.level === 29) {
        for (const sp of chart.multiFingerSpans) {
          if (songT >= sp.start - 0.8 && songT <= sp.end) {
            multiAlert = { active: true, maxF: sp.maxF };
            break;
          }
        }
      }

      const apAlive = e.great === 0 && e.good === 0 && e.bad === 0 && e.miss === 0;
      const fcAlive = e.good === 0 && e.bad === 0 && e.miss === 0;

      renderGameStage(ctx, e.layout, {
        now,
        songTime: songT,
        chart,
        runtime: e.runtime,
        settings: s,
        autoPlay: isAuto,
        faction: sec.faction,
        bgKey: sec.bg,
        bgImages: e.bgImages,
        bgOpacities: e.bgOpacities,
        drumPulse: e.drumPulse,
        combo: e.combo,
        maxCombo: e.maxCombo,
        apAlive,
        fcAlive,
        banner: e.banner,
        recentErrors: e.recentErrors,
        activeKeys: e.activeKeys,
        activeLanes: Array.from(e.pointers.values()).map((p) => ({ lane: p.lane, color: p.color, id: String(p.id) })),
        mouseLane: e.mouseLane,
        mouseDown: e.mouseDown,
        mouseActive: e.mouseActive,
        mouseTrail: e.mouseTrail,
        laneFlashes: e.laneFlashes,
        hitEffects: e.hitEffects,
        particles: e.particles,
        slashes: e.slashes,
        ambientMotes: e.ambientMotes,
        virtualFingers,
        balanceTilt: e.balanceTilt,
        barEnergyNow,
        inMultiFingerSpan: multiAlert,
      });

      if (now - e.lastHudSync >= 0.062) {
        e.lastHudSync = now;
        const score = Math.min(1000000, Math.round((e.earnedWeight / totalWeight) * 1000000));
        const acc = e.judgedWeight > 0 ? Math.min(100, (e.earnedWeight / e.judgedWeight) * 100) : 100;
        let lIdx = -1;
        for (let li = 0; li < LYRIC_LINES.length; li++) {
          if (songT >= LYRIC_LINES[li].start - 0.12 && songT <= LYRIC_LINES[li].end + 0.35) {
            lIdx = li;
            break;
          }
        }
        setHud({
          score: apAlive && e.perfect >= chart.stats.totalCombo ? 1000000 : score,
          accuracy: Number(acc.toFixed(2)),
          life: e.life,
          songTime: Math.max(0, songT),
          section: sec,
          lyricIdx: lIdx,
          multiAlert,
          combo: e.combo,
          apAlive,
          fcAlive,
          perfect: e.perfect,
          great: e.great,
          good: e.good,
          bad: e.bad,
          miss: e.miss,
        });
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      sfxEngine.silenceAll();
    };
  }, [buildResult, chart, isLogicalRangeCovered, onFinish, recordJudge, totalWeight]);

  // Auto-clear cut-in after animation finishes
  useEffect(() => {
    if (!cutIn) return;
    const id = window.setTimeout(() => setCutIn(null), 2150);
    return () => window.clearTimeout(id);
  }, [cutIn]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden && phaseRef.current === 'playing') handlePause();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [handlePause]);

  const activeLyric = hud.lyricIdx >= 0 ? LYRIC_LINES[hud.lyricIdx] : null;
  const progressPct = Math.min(100, Math.max(0, (hud.songTime / SONG_META.duration) * 100));
  const lifePct = Math.max(0, Math.min(100, (hud.life / 1000) * 100));
  const diffColor = chart.level === 12 ? '#F0B85A' : chart.level === 23 ? '#EA6D52' : '#CFAFFF';
  const factionColor =
    hud.section.faction === 'marx' ? '#F0835A' :
    hud.section.faction === 'dmitri' ? '#7AD4FF' :
    hud.section.faction === 'chorus' ? '#F4D484' : '#CFC5B0';

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#09080A]">
      <audio ref={audioRef} src={SONG_META.audioUrl} preload="auto" playsInline />

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className="block h-full w-full touch-none cursor-crosshair"
      />

      {/* ==================== TOP BORDERLESS OPERA HUD ==================== */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1.5 px-3.5 pt-2.5 sm:px-6 sm:pt-3.5">
        {/* Sleek full-width gilded progress filament */}
        <div
          className={`relative mx-auto h-1.5 w-full max-w-[1440px] overflow-hidden rounded-full bg-white/10 ${
            autoPlay ? 'pointer-events-auto cursor-pointer hover:h-2.5 transition-all' : ''
          }`}
          onClick={(e) => {
            if (!autoPlay) return;
            const rect = e.currentTarget.getBoundingClientRect();
            seekTo(((e.clientX - rect.left) / rect.width) * SONG_META.duration);
          }}
        >
          {SONG_SECTIONS.map((s) => (
            <span
              key={s.id}
              style={{
                left: `${(s.start / SONG_META.duration) * 100}%`,
                width: `${((s.end - s.start) / SONG_META.duration) * 100}%`,
                backgroundColor:
                  s.faction === 'marx' ? 'rgba(228,99,66,0.42)' :
                  s.faction === 'dmitri' ? 'rgba(74,182,242,0.42)' :
                  s.faction === 'chorus' ? 'rgba(232,197,112,0.52)' :
                  'rgba(180,188,196,0.22)',
              }}
              className="absolute inset-y-0 border-r border-black/35"
            />
          ))}
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#E46342] via-[#FAE096] to-[#9EE8FF]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mx-auto flex w-full max-w-[1440px] items-start justify-between gap-2">
          {/* LEFT: Pill badge + clean metallic score */}
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span
                className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-xs font-bold tracking-wide backdrop-blur-sm"
                style={{
                  color: diffColor,
                  backgroundColor: 'rgba(18, 15, 14, 0.72)',
                  boxShadow: `inset 0 0 0 1px ${diffColor}66`,
                }}
              >
                <span className="sm:hidden">{chart.platform === 'pc' ? 'PC' : 'MOB'} {chart.level}</span>
                <span className="hidden sm:inline">{chart.platform === 'pc' ? 'PC' : 'MOBILE'} · {chart.diffName} {chart.level}</span>
              </span>

              <span className="hidden whitespace-nowrap font-mono text-xs text-[#F2E9D6]/72 sm:inline">
                {formatClock(hud.songTime)} / {formatClock(SONG_META.duration)}
              </span>

              {autoPlay && (
                <button
                  type="button"
                  onClick={() => setShowChapterDrawer((v) => !v)}
                  className="pointer-events-auto inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#2A2112]/88 px-2.5 py-0.5 font-mono text-xs font-bold text-[#F9DF92] backdrop-blur-sm transition hover:bg-[#3B2E18]"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(245, 206, 107, 0.65)' }}
                >
                  <AutoClockIcon size={12} />
                  <span className="sm:hidden">AUTO</span>
                  <span className="hidden sm:inline">AUTO 演示</span>
                  <span className="hidden md:inline opacity-80">· 跳段</span>
                </button>
              )}

              {settings.mirrorMode && (
                <span className="hidden rounded-full bg-white/10 px-2 py-0.5 font-mono text-xs text-[#E8DFC8] sm:inline">
                  MIRROR
                </span>
              )}
              {settings.playbackRate !== 1 && (
                <span className="rounded-full bg-[#47B2F0]/20 px-2 py-0.5 font-mono text-xs text-[#BFEAFF]">
                  {settings.playbackRate}×
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-xl font-extrabold tracking-tight text-[#FFFBF2] drop-shadow sm:text-3xl tabular-nums">
                {hud.score.toString().padStart(7, '0')}
              </span>
              <span className="font-mono text-xs font-bold text-[#F2D384] sm:text-sm tabular-nums">
                {hud.accuracy.toFixed(2)}%
              </span>
            </div>

            <div className="hidden items-center gap-1.5 text-xs font-medium tracking-wide sm:flex" style={{ color: factionColor }}>
              <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: factionColor }} />
              <span>{hud.section.zh}</span>
            </div>
          </div>

          {/* RIGHT: Rounded luminous LIFE bar + circular brass pause medallion */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-[#F2E9D6]/80">
                <span className="hidden sm:inline">LIFE</span>
                <span className="font-bold tabular-nums" style={{ color: lifePct > 35 ? '#FFF3D2' : '#FF766B' }}>
                  {Math.round(hud.life)}
                </span>
              </div>
              <div className="h-2.5 w-20 overflow-hidden rounded-full bg-black/65 p-[1.5px] sm:w-44" style={{ boxShadow: 'inset 0 0 0 1px rgba(235, 206, 134, 0.42)' }}>
                <div
                  className="h-full rounded-full transition-[width] duration-150"
                  style={{
                    width: `${lifePct}%`,
                    background: hud.apAlive
                      ? 'linear-gradient(90deg, #E3B958, #FFF7CC, #8AE0FF)'
                      : lifePct > 35
                      ? 'linear-gradient(90deg, #4AB6F2, #6CE6C0)'
                      : 'linear-gradient(90deg, #D93A3A, #FF8A65)',
                  }}
                />
              </div>
              <div className="whitespace-nowrap font-mono text-xs">
                {hud.apAlive ? (
                  <span className="text-[#F8DA82]">
                    <span className="sm:hidden">AP PACE</span>
                    <span className="hidden sm:inline">✦ ALL PERFECT PACE</span>
                  </span>
                ) : hud.fcAlive ? (
                  <span className="text-[#8CE0FF]">
                    <span className="sm:hidden">FC PACE</span>
                    <span className="hidden sm:inline">✦ FULL COMBO PACE</span>
                  </span>
                ) : (
                  <span className="text-[#E8DFC8]/62">P:{hud.perfect} G:{hud.great} M:{hud.miss}</span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handlePause}
              aria-label="暂停游戏"
              className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#191512]/82 text-[#F8F0DF] shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#2A221B]"
              style={{ boxShadow: 'inset 0 0 0 1px rgba(232, 200, 128, 0.5), 0 4px 16px rgba(0,0,0,0.45)' }}
            >
              <PauseIcon size={17} />
            </button>
          </div>
        </div>

        {/* AUTO CHAPTER SCRUBBER PILL DRAWER */}
        {autoPlay && showChapterDrawer && (
          <div className="pointer-events-auto folio-panel mx-auto mt-1 w-full max-w-[1040px] rounded-2xl px-4 py-3 backdrop-blur-md" style={{ boxShadow: 'inset 0 0 0 1px rgba(227,194,122,0.38), 0 16px 40px rgba(0,0,0,0.65)' }}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#F6DA8E]">剧场章节直跳 · 点击任意乐章或上方进度条</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleAuto(false)}
                  className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#F7F1E5] hover:bg-[#4AB6F2]/25 hover:text-[#CBEFFF]"
                >
                  立即手动接管
                </button>
                <button
                  type="button"
                  onClick={() => setShowChapterDrawer(false)}
                  className="rounded-full px-2.5 py-1 text-xs text-[#E8DFC8]/75 hover:bg-white/10 hover:text-white"
                >
                  收起
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SONG_SECTIONS.map((s) => {
                const active = hud.section.id === s.id;
                const col = s.faction === 'marx' ? '#E46342' : s.faction === 'dmitri' ? '#4AB6F2' : s.faction === 'chorus' ? '#E5C169' : '#9AAEB8';
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => seekTo(s.start)}
                    className="rounded-full px-3 py-1 font-mono text-xs transition"
                    style={{
                      backgroundColor: active ? `${col}36` : 'rgba(255,248,234,0.06)',
                      boxShadow: `inset 0 0 0 1px ${active ? col : `${col}48`}`,
                      color: active ? '#FFFFFF' : '#ECE3D0',
                    }}
                  >
                    {s.name} <span className="opacity-65">{formatClock(s.start)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MOBILE / COMPACT FLOWING LYRICS */}
        {!showChapterDrawer && settings.lyricsMode !== 'off' && activeLyric && (
          <div className={`mx-auto max-w-[600px] pt-0.5 text-center ${settings.lyricsMode === 'stage' ? 'lg:hidden' : 'block'}`}>
            <div className="inline-block max-w-full rounded-full bg-[#120F0D]/80 px-4 py-1.5 backdrop-blur-sm">
              <p className="truncate font-editorial text-sm italic leading-tight text-[#FFFBF2]">{activeLyric.text}</p>
              <p className="mt-0.5 truncate text-xs text-[#F0D388]">{activeLyric.zh}</p>
            </div>
          </div>
        )}

        {/* MULTI-FINGER ALERT (Mobile LV.29) */}
        {!showChapterDrawer && hud.multiAlert.active && (
          <div className="mx-auto text-center lg:fixed lg:top-6 lg:left-1/2 lg:-translate-x-1/2">
            <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#291E0B]/88 px-3.5 py-1 font-mono text-xs font-bold tracking-widest text-[#FCE192] backdrop-blur-sm" style={{ boxShadow: 'inset 0 0 0 1px rgba(248, 212, 114, 0.72)' }}>
              <span className="h-2 w-2 rounded-full bg-[#FAD466] animate-pulse" />
              <span>{hud.multiAlert.maxF}-FINGER MULTI</span>
            </div>
          </div>
        )}
      </header>

      {/* ==================== THEATRICAL ACT CUT-IN (PJSK / Opera Style, Never Blocks Scale!) ==================== */}
      {cutIn && settings.showCutIns && (
        <div
          key={cutIn.key}
          className={`animate-cutin pointer-events-none fixed z-10 hidden lg:flex items-center gap-3.5 rounded-2xl px-4 py-2 backdrop-blur-md ${
            cutIn.side === 'right'
              ? 'right-6 top-[19%] flex-row-reverse text-right'
              : cutIn.side === 'left'
              ? 'left-6 top-[19%] text-left'
              : 'left-1/2 top-5 -translate-x-1/2 text-center'
          }`}
          style={{
            background: 'linear-gradient(135deg, rgba(20,16,14,0.82), rgba(12,11,14,0.58))',
            boxShadow: `inset 0 0 0 1px ${cutIn.color}66, 0 14px 36px rgba(0,0,0,0.45)`,
          }}
        >
          {cutIn.portrait && (
            <img
              src={cutIn.portrait}
              alt={cutIn.title}
              className="h-14 w-14 rounded-full object-cover shadow-md"
              style={{ boxShadow: `0 0 0 2px ${cutIn.color}` }}
            />
          )}
          <div>
            <div className="font-display text-xs font-bold tracking-[0.26em]" style={{ color: cutIn.color }}>
              {cutIn.title}
            </div>
            <div className="mt-0.5 text-sm font-bold text-[#FFFBF2]">{cutIn.zh}</div>
            <div className="font-editorial text-xs italic text-[#EDE3CE]/80">“{cutIn.quote}”</div>
          </div>
        </div>
      )}

      {/* ==================== WIDE DESKTOP WING LYRICS (Soft Poetic Typography, No Box!) ==================== */}
      {settings.lyricsMode === 'stage' && activeLyric && (
        <div
          className={`pointer-events-none fixed z-10 hidden max-w-[280px] xl:max-w-[320px] transition-all duration-300 lg:block ${
            activeLyric.speaker === 'dmitri' ? 'right-6 top-[38%] text-right' : 'left-6 top-[38%] text-left'
          }`}
        >
          <div className={`mb-2.5 flex items-center gap-3 ${activeLyric.speaker === 'dmitri' ? 'flex-row-reverse' : 'flex-row'}`}>
            {(activeLyric.speaker === 'marx' || activeLyric.speaker === 'dmitri') && (
              <img
                src={activeLyric.speaker === 'marx' ? PORTRAIT_URLS.marx : PORTRAIT_URLS.dmitri}
                alt={activeLyric.speaker}
                className="h-12 w-12 rounded-full object-cover shadow-lg"
                style={{ boxShadow: `0 0 0 2px ${activeLyric.speaker === 'marx' ? '#E46342' : '#4AB6F2'}, 0 8px 20px rgba(0,0,0,0.5)` }}
              />
            )}
            <div>
              <div
                className="font-display text-xs font-bold tracking-[0.24em]"
                style={{
                  color: activeLyric.speaker === 'marx' ? '#F59373' : activeLyric.speaker === 'dmitri' ? '#8BD8FF' : '#F8DA8A',
                }}
              >
                {activeLyric.speaker === 'marx' ? 'MARX · DE' : activeLyric.speaker === 'dmitri' ? 'DMITRI · RU' : activeLyric.speaker === 'narrator' ? 'PROLOGUE' : 'CHOIR · EN'}
              </div>
              <div
                className={`mt-1 h-[1.5px] w-16 rounded-full ${
                  activeLyric.speaker === 'dmitri'
                    ? 'ml-auto bg-gradient-to-l from-[#7AD4FF]/80 to-transparent'
                    : 'bg-gradient-to-r from-[#E8C570]/80 to-transparent'
                }`}
              />
            </div>
          </div>

          <div
            className="rounded-2xl px-4 py-3 backdrop-blur-sm"
            style={{
              background: activeLyric.speaker === 'dmitri'
                ? 'linear-gradient(270deg, rgba(11,20,30,0.72) 0%, rgba(11,20,30,0.18) 100%)'
                : 'linear-gradient(90deg, rgba(24,16,14,0.72) 0%, rgba(24,16,14,0.18) 100%)',
            }}
          >
            <p className="font-editorial text-[17px] leading-snug italic">
              {activeLyric.words.map((w, wi) => {
                const lit = hud.songTime >= w.t - 0.04;
                return (
                  <span
                    key={wi}
                    style={{
                      color: lit
                        ? activeLyric.speaker === 'marx' ? '#FFF0E6' : activeLyric.speaker === 'dmitri' ? '#E8F7FF' : '#FFFBEF'
                        : 'rgba(242,235,222,0.42)',
                    }}
                  >
                    {w.w}
                  </span>
                );
              })}
            </p>
            <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#EFE4CE]/92">{activeLyric.zh}</p>
          </div>
        </div>
      )}

      {/* Subtle PC hybrid compass pill */}
      {chart.platform === 'pc' && settings.mouseHybridEnabled && settings.pcFlickMode !== 'tap-assist' && (
        <div className="pointer-events-none fixed bottom-3.5 left-5 z-10 hidden items-center gap-1.5 rounded-full bg-[#151210]/72 px-3 py-1 text-xs text-[#EDE3CE]/72 backdrop-blur-sm lg:flex">
          <CompassIcon size={14} className="text-[#E6C57A]" />
          <span>圆规联动 · 按住拖滑条 · 甩动斩 Flick</span>
        </div>
      )}

      {audioBlocked && phase === 'playing' && (
        <button
          type="button"
          onClick={() => {
            sfxEngine.ensureUnlocked();
            if (audioRef.current) {
              audioRef.current.currentTime = Math.max(0, eng.current.songTime);
              audioRef.current.play().then(() => { setAudioBlocked(false); eng.current.audioFallbackMode = false; }).catch(() => {});
            }
          }}
          className="fixed bottom-4 right-5 z-30 flex items-center gap-2 rounded-full bg-[#2E220E]/95 px-4 py-2 text-xs font-bold text-[#FFF4CE] shadow-xl hover:bg-[#3F2F14]"
          style={{ boxShadow: 'inset 0 0 0 1px #F5CE6B' }}
        >
          <PlayIcon size={13} />
          <span>点击恢复原曲声音</span>
        </button>
      )}

      {/* FINISH CURTAIN */}
      {phase === 'finishing' && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-black/48 backdrop-blur-xs">
          <div className="folio-panel rounded-3xl px-12 py-8 text-center" style={{ boxShadow: 'inset 0 0 0 1px rgba(245,206,107,0.65), 0 28px 80px rgba(0,0,0,0.85)' }}>
            <div className="font-editorial text-sm italic tracking-[0.28em] text-[#E6C77E]">
              {autoPlay ? 'Automaton Recital Complete' : 'The Verdict Is Sealed'}
            </div>
            <div
              className="mt-1 font-display text-4xl font-black tracking-[0.18em] sm:text-5xl"
              style={{
                color: eng.current.finishBannerType === 'AP' ? '#FFE48E' : eng.current.finishBannerType === 'FC' ? '#92E4FF' : '#F4EBD6',
              }}
            >
              {eng.current.finishBannerType === 'AP' ? 'ALL PERFECT' : eng.current.finishBannerType === 'FC' ? 'FULL COMBO' : 'STAGE CLEAR'}
            </div>
          </div>
        </div>
      )}

      {/* COUNTDOWN */}
      {phase === 'countdown' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/45">
          <div className="wax-seal-ring flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#3B2C16] to-[#1A130B] font-display text-6xl font-black text-[#FFF4CE]" style={{ boxShadow: '0 0 0 2px #E5C169, 0 20px 50px rgba(0,0,0,0.75)' }}>
            {countdownNum}
          </div>
        </div>
      )}

      {/* ==================== ANTIQUE FOLIO PAUSE OVERLAY ==================== */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-4 backdrop-blur-md">
          <div className="folio-panel w-full max-w-md rounded-3xl p-6 text-[#F5EFE3]" style={{ boxShadow: 'inset 0 0 0 1px rgba(227,194,122,0.38), 0 32px 90px rgba(0,0,0,0.85)' }}>
            <div className="flex items-start justify-between gap-2 pb-4" style={{ borderBottom: '1px solid rgba(227,194,122,0.2)' }}>
              <div>
                <div className="font-editorial text-sm italic text-[#E3C27A]">Intermission · 幕间暂歇</div>
                <h2 className="mt-0.5 text-2xl font-black tracking-wider">
                  {SONG_META.title}
                </h2>
                <div className="mt-0.5 font-mono text-xs text-[#E8DEC8]/68">
                  {chart.platform === 'pc' ? 'PC 电脑版' : 'MOBILE 手机版'} · {chart.diffName} LV.{chart.level}
                </div>
              </div>
              <span className="rounded-full bg-white/[0.06] px-3 py-1 font-mono text-xs text-[#E8DEC8]/78">
                {formatClock(hud.songTime)} / {formatClock(SONG_META.duration)}
              </span>
            </div>

            <div className="my-4 grid grid-cols-5 gap-1.5 rounded-2xl bg-black/30 p-3 text-center font-mono">
              {[
                ['PERF', hud.perfect, '#F8DA82'],
                ['GREAT', hud.great, '#FF93B8'],
                ['GOOD', hud.good, '#6CE6C0'],
                ['BAD', hud.bad, '#A4B0FF'],
                ['MISS', hud.miss, '#B0B4BC'],
              ].map(([lbl, val, col]) => (
                <div key={String(lbl)}>
                  <div className="text-xs opacity-80" style={{ color: String(col) }}>{lbl}</div>
                  <div className="mt-0.5 text-base font-extrabold text-white tabular-nums">{val}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleResume}
                className="btn-foil-sweep relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full py-3 text-sm font-black tracking-[0.2em] text-[#1A1309] shadow-lg transition hover:brightness-105"
                style={{ background: 'linear-gradient(135deg, #F6E0A0 0%, #D9AC54 55%, #F2D68A 100%)' }}
              >
                <PlayIcon size={15} />
                <span>继续演奏 (ESC)</span>
              </button>

              <button
                type="button"
                onClick={() => { sfxEngine.play('uiConfirm', settings); resetEngine(initialStart, true); }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white/[0.08] py-2.5 text-sm font-semibold text-[#F7F1E5] transition hover:bg-white/[0.15]"
              >
                <RetryIcon size={15} />
                <span>重新开始 (R)</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => { sfxEngine.play('uiClick', settings); onOpenSfx(); }}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-white/[0.05] py-2.5 text-xs font-medium text-[#F2E9D6] transition hover:bg-white/[0.12]"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(255,248,232,0.12)' }}
                >
                  <TuningForkIcon size={15} className="text-[#E3C27A]" />
                  <span>留声调音台</span>
                </button>
                <button
                  type="button"
                  onClick={() => { sfxEngine.play('uiClick', settings); onOpenSettings(); }}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-white/[0.05] py-2.5 text-xs font-medium text-[#F2E9D6] transition hover:bg-white/[0.12]"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(255,248,232,0.12)' }}
                >
                  <GearIcon size={15} className="text-[#8CD2F5]" />
                  <span>舞台与键位</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !autoPlay;
                  onToggleAuto(next);
                  if (next) { usedAutoRef.current = true; setUsedAutoDuringRun(true); }
                  sfxEngine.play('uiClick', settings);
                }}
                className="flex items-center justify-between rounded-full px-4 py-2.5 text-xs transition"
                style={{
                  background: autoPlay ? 'rgba(227,194,122,0.18)' : 'rgba(255,248,232,0.04)',
                  boxShadow: autoPlay ? 'inset 0 0 0 1px rgba(245,206,107,0.65)' : 'inset 0 0 0 1px rgba(255,248,232,0.12)',
                }}
              >
                <span className="flex items-center gap-2 font-semibold text-[#F7F1E5]">
                  <AutoClockIcon size={14} className="text-[#F5CE6B]" />
                  <span>AUTO 自动演示模式</span>
                </span>
                <span className="font-mono font-bold text-[#F5CE6B]">{autoPlay ? '开启' : '关闭'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => { audioRef.current?.pause(); sfxEngine.silenceAll(); onFinish(buildResult(false)); }}
                  className="rounded-full py-2 text-xs text-[#E8DEC8]/78 transition hover:bg-white/[0.07] hover:text-[#9EE6FF]"
                >
                  提前结算查看误差
                </button>
                <button
                  type="button"
                  onClick={() => { audioRef.current?.pause(); sfxEngine.silenceAll(); onExit(); }}
                  className="flex items-center justify-center gap-1 rounded-full py-2 text-xs text-[#F3A089] transition hover:bg-[#E25B3A]/18"
                >
                  <BackIcon size={14} />
                  <span>返回歌剧沙龙</span>
                </button>
              </div>
            </div>

            {usedAutoDuringRun && (
              <p className="mt-3 text-center text-xs text-[#E3C27A]/78">
                本局含 AUTO / 跳段 / 变速演练，成绩将标为演示不覆盖手动纪录
              </p>
            )}
          </div>
        </div>
      )}

      {/* LIFE DEPLETED OVERLAY */}
      {phase === 'failed' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md">
          <div className="folio-panel w-full max-w-md rounded-3xl p-7 text-center text-[#F5EFE3]" style={{ boxShadow: 'inset 0 0 0 1px rgba(226,91,58,0.55)' }}>
            <div className="font-editorial text-sm italic tracking-widest text-[#F08568]">The Balance Shattered</div>
            <h2 className="mt-1 font-display text-3xl font-black tracking-widest text-[#FCE0D8]">演出中止</h2>
            <p className="mt-2 text-xs text-[#E8DEC8]/75">
              生命值耗尽于 {formatClock(hud.songTime)}（{hud.section.zh}）
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => resetEngine(initialStart, true)}
                className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F2D68A] to-[#D4A44C] py-3 text-sm font-black tracking-wider text-[#1A1309]"
              >
                <RetryIcon size={16} />
                <span>重新挑战</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleAuto(true);
                  usedAutoRef.current = true;
                  resetEngine(initialStart, true);
                }}
                className="flex items-center justify-center gap-2 rounded-full bg-[#4AB6F2]/18 py-2.5 text-sm font-semibold text-[#D0F0FF] hover:bg-[#4AB6F2]/28"
              >
                <AutoClockIcon size={15} />
                <span>开启 AUTO 观摩全谱</span>
              </button>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button type="button" onClick={() => onFinish(buildResult(true))} className="rounded-full bg-white/[0.06] py-2 text-xs hover:bg-white/[0.12]">
                  查看裁决证书
                </button>
                <button type="button" onClick={onExit} className="rounded-full bg-white/[0.06] py-2 text-xs hover:bg-white/[0.12]">
                  返回沙龙
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
