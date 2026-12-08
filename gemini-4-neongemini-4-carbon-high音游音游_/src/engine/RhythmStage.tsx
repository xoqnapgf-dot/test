import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CHART_SECTIONS,
  CRASH_TIMES,
  SONG_META,
  type FingerId,
  type FlickDir,
  buildChart,
  getBpmAtTime,
  getSectionAtTime,
  interpolateHoldAt,
} from '../data/chartData';
import { getActiveLyric } from '../data/lyricsData';
import { soundEngine } from '../audio/soundEngine';
import type { GameSettings, JudgeGrade, PlayResult, SectionResult, TimingSample } from '../types/game';
import { ParticleSystem } from './particles';
import {
  type HoldRuntimeState,
  type StageGeometry,
  type VirtualFingerVisual,
  computeGeometry,
  laneToX,
  renderStage,
  screenToLane,
} from './renderer';

interface RhythmStageProps {
  settings: GameSettings;
  isAutoInitial: boolean;
  onFinish: (result: PlayResult) => void;
  onExit: () => void;
  onOpenSettings: () => void;
  onToggleViewportFrame: () => void;
}

interface ActivePointer {
  id: string;
  lane: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  prevT: number;
  originX: number;
  originY: number;
  flickCooldown: number;
  usedForFlick: boolean;
}

const FINGER_IDS: FingerId[] = ['L3', 'L2', 'L1', 'R1', 'R2', 'R3'];
const FINGER_HOME: Record<FingerId, number> = {
  L3: 1, L2: 3, L1: 5, R1: 7, R2: 9, R3: 11,
};

// Optional desktop 6-finger keyboard shortcuts for casual testing
const KEY_LANE_MAP: Record<string, { lane: number; finger: FingerId; isFlick?: boolean }> = {
  KeyS: { lane: 1, finger: 'L3' },
  KeyD: { lane: 3, finger: 'L2' },
  KeyF: { lane: 5, finger: 'L1' },
  KeyJ: { lane: 7, finger: 'R1' },
  KeyK: { lane: 9, finger: 'R2' },
  KeyL: { lane: 11, finger: 'R3' },
  KeyW: { lane: 1, finger: 'L3', isFlick: true },
  KeyE: { lane: 3, finger: 'L2', isFlick: true },
  KeyR: { lane: 5, finger: 'L1', isFlick: true },
  KeyU: { lane: 7, finger: 'R1', isFlick: true },
  KeyI: { lane: 9, finger: 'R2', isFlick: true },
  KeyO: { lane: 11, finger: 'R3', isFlick: true },
};

const LEAD_IN_SEC = 1.65;

function getWindows(system: 'pjsk' | 'ournotes') {
  if (system === 'ournotes') {
    return { pjust: 0.025, perfect: 0.050, great: 0.090, good: 0.112, bad: 0.128, miss: 0.145 };
  }
  return { pjust: 0.020, perfect: 0.0417, great: 0.0833, good: 0.1083, bad: 0.125, miss: 0.142 };
}

export const RhythmStage: React.FC<RhythmStageProps> = ({
  settings,
  isAutoInitial,
  onFinish,
  onExit,
  onOpenSettings,
  onToggleViewportFrame,
}) => {
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [isAuto, setIsAuto] = useState(isAutoInitial);
  const isAutoRef = useRef(isAuto);
  isAutoRef.current = isAuto;

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  const [resumeCount, setResumeCount] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [showSectionJump, setShowSectionJump] = useState(false);

  // Throttled HUD snapshot state (~15fps DOM update so React NEVER slows down 60/120fps Canvas!)
  const [hud, setHud] = useState({
    score: 0,
    accuracy: 100,
    life: 1000,
    combo: 0,
    progress: 0,
    time: 0,
    bpm: 187,
    nps: 0,
    sectionNum: '01',
    sectionName: 'INTRO',
    sectionZh: '晨光琶音',
    lyricJp: '',
    lyricZh: '',
    comboTier: 'ap' as 'ap' | 'fc' | 'normal',
    leadCountdown: '',
    counts: { pjust: 0, perfect: 0, great: 0, good: 0, bad: 0, miss: 0 },
    meanMs: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const geoRef = useRef<StageGeometry>(computeGeometry(960, 540));

  const chart = useMemo(() => buildChart(settings.gameplay.mirror), [settings.gameplay.mirror]);
  const chartRef = useRef(chart);
  chartRef.current = chart;

  const startSecObj = useMemo(
    () => CHART_SECTIONS.find((s) => s.id === settings.gameplay.startSectionId) ?? CHART_SECTIONS[0],
    [settings.gameplay.startSectionId],
  );
  const isPractice = startSecObj.id !== 'intro' || settings.gameplay.enableLoop || Math.abs(settings.gameplay.playbackRate - 1.0) > 0.01;

  // Mutable high-frequency engine state
  const rtRef = useRef({
    songTime: -LEAD_IN_SEC,
    startTimeTarget: 0,
    audioStarted: false,
    finished: false,
    failed: false,
    lastFrameMs: 0,
    singleJudged: new Uint8Array(0),
    holdStates: [] as HoldRuntimeState[],
    laneGlow: new Float32Array(12),
    laneGlowColor: Array.from({ length: 12 }, () => 'rgba(125,211,252,0.75)'),
    laneTouch: new Uint8Array(12),
    pointers: new Map<string, ActivePointer>(),
    particles: new ParticleSystem(),
    crashCursor: 0,
    bridgeBlend: 0,
    holdSparkTimer: 0,
    lastHudMs: 0,
    // Scoring
    combo: 0,
    maxCombo: 0,
    weightedScore: 0,
    activeMaxWeight: 1,
    activeTotalNotes: 1,
    accSum: 0,
    judgedCount: 0,
    life: 1000,
    counts: { pjust: 0, perfect: 0, great: 0, good: 0, bad: 0, miss: 0 } as Record<JudgeGrade, number>,
    fastCount: 0,
    lateCount: 0,
    samples: [] as TimingSample[],
    recentDeltas: [] as number[],
    sectionMap: new Map<string, SectionResult>(),
    recentHitTimes: [] as number[],
    // Virtual 6 fingers for AUTO PLAY showcase
    vf: FINGER_IDS.map((id): VirtualFingerVisual => ({
      id,
      laneX: FINGER_HOME[id],
      active: false,
      pressAge: 0,
      holding: false,
      flickAge: 0,
      flickDir: 'none',
    })),
    vfHoldLock: new Map<FingerId, number>(),
  });

  // Preload 3 stage background images once
  const bgImagesRef = useRef<{
    day: HTMLImageElement | null;
    bridge: HTMLImageElement | null;
    midnight: HTMLImageElement | null;
  }>({ day: null, bridge: null, midnight: null });

  useEffect(() => {
    const load = (src: string, key: 'day' | 'bridge' | 'midnight') => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      img.onload = () => { bgImagesRef.current[key] = img; };
      if (img.complete) bgImagesRef.current[key] = img;
    };
    load(SONG_META.stageBgSrc, 'day');
    load(SONG_META.bridgeBgSrc, 'bridge');
    load(SONG_META.resultBgSrc, 'midnight');
  }, []);

  // Initialize / reset play session at given target time
  const resetSession = useCallback((seekSec: number, withLeadIn = true) => {
    const c = chartRef.current;
    const rt = rtRef.current;
    const clampedSeek = Math.max(0, Math.min(SONG_META.duration - 2, seekSec));

    rt.startTimeTarget = clampedSeek;
    rt.songTime = withLeadIn ? clampedSeek - LEAD_IN_SEC : clampedSeek;
    rt.audioStarted = !withLeadIn;
    rt.finished = false;
    rt.failed = false;
    rt.lastFrameMs = performance.now();
    rt.singleJudged = new Uint8Array(c.singles.length);
    rt.holdStates = c.holds.map((h) => ({
      headJudged: false,
      headMissed: false,
      tailJudged: false,
      active: false,
      everHit: false,
      ticksJudged: new Uint8Array(h.ticks.length),
    }));
    rt.laneGlow.fill(0);
    rt.laneTouch.fill(0);
    rt.pointers.clear();
    rt.particles.clear();
    rt.bridgeBlend = clampedSeek >= 136 && clampedSeek <= 166 ? 1 : 0;
    rt.combo = 0;
    rt.maxCombo = 0;
    rt.weightedScore = 0;
    rt.accSum = 0;
    rt.judgedCount = 0;
    rt.life = 1000;
    rt.counts = { pjust: 0, perfect: 0, great: 0, good: 0, bad: 0, miss: 0 };
    rt.fastCount = 0;
    rt.lateCount = 0;
    rt.samples = [];
    rt.recentDeltas = [];
    rt.recentHitTimes = [];
    rt.vfHoldLock.clear();
    for (const vf of rt.vf) {
      vf.laneX = FINGER_HOME[vf.id];
      vf.active = false;
      vf.pressAge = 0;
      vf.holding = false;
      vf.flickAge = 0;
    }

    // Build section summary buckets
    rt.sectionMap = new Map();
    for (const sec of CHART_SECTIONS) {
      rt.sectionMap.set(sec.id, {
        id: sec.id, num: sec.num, name: sec.name,
        total: 0, perfect: 0, great: 0, other: 0, miss: 0,
      });
    }

    // Skip notes strictly before seekSec
    const skipCutoff = clampedSeek > 0.05 ? clampedSeek - 0.01 : -99;
    let activeWeight = 0;
    let activeNotes = 0;

    for (let i = 0; i < c.singles.length; i++) {
      const n = c.singles[i];
      if (n.time < skipCutoff) {
        rt.singleJudged[i] = 1;
      } else {
        activeNotes++;
        const w = n.kind === 'crit' ? 2.0 : (n.kind === 'cflick' ? 2.5 : (n.kind === 'ctrace' ? 1.5 : (n.kind === 'flick' ? 1.2 : (n.kind === 'trace' ? 0.6 : 1.0))));
        activeWeight += w;
        rt.sectionMap.get(getSectionAtTime(n.time).id)!.total++;
      }
    }
    for (let i = 0; i < c.holds.length; i++) {
      const h = c.holds[i];
      const hs = rt.holdStates[i];
      if (h.endTime < skipCutoff) {
        hs.headJudged = true;
        hs.tailJudged = true;
        hs.ticksJudged.fill(1);
      } else {
        if (h.headType !== 'none') {
          if (h.startTime < skipCutoff) {
            hs.headJudged = true;
          } else {
            activeNotes++;
            activeWeight += (h.crit || h.headType === 'crit') ? 2.0 : 1.0;
            rt.sectionMap.get(getSectionAtTime(h.startTime).id)!.total++;
          }
        }
        for (let k = 0; k < h.ticks.length; k++) {
          if (h.ticks[k].time < skipCutoff) {
            hs.ticksJudged[k] = 1;
          } else {
            activeNotes++;
            activeWeight += h.crit ? 0.5 : 0.25;
            rt.sectionMap.get(getSectionAtTime(h.ticks[k].time).id)!.total++;
          }
        }
        if (h.tailType !== 'none') {
          activeNotes++;
          activeWeight += h.tailType === 'cflick' ? 2.5 : (h.tailType === 'flick' ? 1.2 : (h.crit ? 1.5 : 0.8));
          rt.sectionMap.get(getSectionAtTime(h.endTime).id)!.total++;
        }
      }
    }

    rt.activeMaxWeight = Math.max(1, activeWeight);
    rt.activeTotalNotes = Math.max(1, activeNotes);
    rt.crashCursor = CRASH_TIMES.findIndex((ct) => ct >= clampedSeek - 0.01);
    if (rt.crashCursor < 0) rt.crashCursor = CRASH_TIMES.length;

    soundEngine.stopHoldLoop();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.playbackRate = settingsRef.current.gameplay.playbackRate;
      audio.volume = Math.max(0, Math.min(1, settingsRef.current.audio.masterVol * settingsRef.current.audio.bgmVol));
      try {
        audio.currentTime = clampedSeek;
      } catch {}
      if (!withLeadIn) {
        audio.play().catch((err) => {
          setAudioError(`音频播放受阻：${err?.message || '请轻触屏幕恢复'}`);
        });
      }
    }
    setPaused(false);
    setResumeCount(null);
  }, []);

  // Build final PlayResult object
  const finalizePlay = useCallback((failed: boolean) => {
    const rt = rtRef.current;
    if (rt.finished) return;
    rt.finished = true;
    rt.failed = failed;
    soundEngine.stopHoldLoop();
    const audio = audioRef.current;
    if (audio) audio.pause();

    const total = rt.activeTotalNotes;
    const assistOn = settingsRef.current.gameplay.playAssist && !isAutoRef.current;
    const rawScore = isAutoRef.current
      ? 1000000
      : Math.min(1000000, Math.round((rt.weightedScore / rt.activeMaxWeight) * 1000000));
    const score = assistOn ? Math.round(rawScore * 0.88) : rawScore;
    const accuracy = rt.judgedCount > 0
      ? Math.min(100, (rt.accSum / total) * 100)
      : (isAutoRef.current ? 100 : 0);

    const deltas = rt.samples.map((s) => s.deltaMs);
    const meanDeltaMs = deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : 0;
    const variance = deltas.length ? deltas.reduce((a, d) => a + (d - meanDeltaMs) ** 2, 0) / deltas.length : 0;
    const stdDeltaMs = Math.sqrt(variance);

    const isAP = !failed && !isAutoRef.current && !assistOn && rt.counts.great === 0 && rt.counts.good === 0 && rt.counts.bad === 0 && rt.counts.miss === 0 && rt.judgedCount >= total;
    const isFC = !failed && !isAutoRef.current && rt.counts.good === 0 && rt.counts.bad === 0 && rt.counts.miss === 0 && rt.judgedCount >= total;
    const clearRank: PlayResult['clearRank'] = isAutoRef.current ? 'AUTO' : (failed ? 'FAIL' : (isAP ? 'AP' : (isFC ? 'FC' : 'CLEAR')));

    const letterGrade: PlayResult['letterGrade'] =
      score >= 990000 ? 'S+' :
      score >= 950000 ? 'S' :
      score >= 880000 ? 'A' :
      score >= 780000 ? 'B' :
      score >= 650000 ? 'C' : 'D';

    soundEngine.playUiTone('result');
    const actualStartSec = getSectionAtTime(rt.startTimeTarget);
    onFinish({
      isAuto: isAutoRef.current,
      isPractice: isPractice || rt.startTimeTarget > 0.5,
      isAssist: assistOn,
      failed,
      startSectionName: `${actualStartSec.num} · ${actualStartSec.name}`,
      playbackRate: settingsRef.current.gameplay.playbackRate,
      mirror: settingsRef.current.gameplay.mirror,
      judgeSystem: settingsRef.current.gameplay.judgeSystem,
      score,
      accuracy,
      maxCombo: rt.maxCombo,
      totalNotes: total,
      counts: { ...rt.counts },
      fastCount: rt.fastCount,
      lateCount: rt.lateCount,
      meanDeltaMs,
      stdDeltaMs,
      clearRank,
      letterGrade,
      samples: rt.samples,
      sectionResults: Array.from(rt.sectionMap.values()).filter((sr) => sr.total > 0),
      lifeRemaining: Math.max(0, Math.round(rt.life)),
      timestamp: Date.now(),
    });
  }, [isPractice, onFinish, startSecObj]);

  // Core judgment recorder
  const recordJudge = useCallback((
    grade: JudgeGrade,
    weight: number,
    noteTime: number,
    lane: number,
    width: number,
    deltaSec: number,
    fxPalette: 'tap' | 'crit' | 'flick' | 'cflick' | 'hold' | 'trace',
    seType: 'tap' | 'crit' | 'flick' | 'cflick' | 'trace' | 'tick' | 'miss',
    flickDir: FlickDir = 'none',
    isTick = false,
  ) => {
    const rt = rtRef.current;
    const s = settingsRef.current;
    const geo = geoRef.current;
    const deltaMs = deltaSec * 1000;

    rt.counts[grade]++;
    rt.judgedCount++;

    const secBucket = rt.sectionMap.get(getSectionAtTime(noteTime).id);
    if (secBucket) {
      if (grade === 'pjust' || grade === 'perfect') secBucket.perfect++;
      else if (grade === 'great') secBucket.great++;
      else if (grade === 'miss') secBucket.miss++;
      else secBucket.other++;
    }

    const mult = grade === 'pjust' || grade === 'perfect' ? 1.0
      : grade === 'great' ? 0.72
      : grade === 'good' ? 0.45
      : grade === 'bad' ? 0.15 : 0;

    rt.weightedScore += weight * mult;
    rt.accSum += (grade === 'pjust' ? 1.0 : grade === 'perfect' ? 0.996 : grade === 'great' ? 0.75 : grade === 'good' ? 0.45 : grade === 'bad' ? 0.15 : 0);

    if (grade === 'pjust' || grade === 'perfect' || grade === 'great') {
      rt.combo++;
      if (rt.combo > rt.maxCombo) rt.maxCombo = rt.combo;
      rt.particles.comboPop = 1.0;
    } else {
      rt.combo = 0;
    }

    if (!isAutoRef.current) {
      // Life update
      const lm = s.gameplay.lifeMode;
      if (lm !== 'nofail') {
        const hard = lm === 'hard';
        if (grade === 'pjust' || grade === 'perfect') rt.life = Math.min(1000, rt.life + (hard ? 1 : 2));
        else if (grade === 'great') rt.life = Math.min(1000, rt.life + (hard ? 0 : 1));
        else if (grade === 'good') rt.life -= hard ? 35 : 0;
        else if (grade === 'bad') rt.life -= hard ? 95 : 50;
        else if (grade === 'miss') rt.life -= hard ? 140 : 80;
        if (rt.life <= 0) {
          rt.life = 0;
          finalizePlay(true);
          return;
        }
      }
      if (grade !== 'miss' && !isTick && Math.abs(deltaMs) <= 150) {
        rt.samples.push({ time: noteTime, deltaMs, grade });
        rt.recentDeltas.push(deltaMs);
        if (rt.recentDeltas.length > 26) rt.recentDeltas.shift();
        if (grade !== 'pjust' && Math.abs(deltaMs) > 20) {
          if (deltaMs < 0) rt.fastCount++;
          else rt.lateCount++;
        }
      }
    }

    // Track rolling 1s NPS
    rt.recentHitTimes.push(noteTime);

    // Stereo pan from lane position (-1..+1)
    const centerLane = lane + width * 0.5;
    const pan = (centerLane - 6) / 6;

    if (grade !== 'miss') {
      soundEngine.playSe(seType, pan);
      // Light up touched lanes with refined beam color
      const l0 = Math.max(0, Math.floor(lane));
      const l1 = Math.min(11, Math.ceil(lane + width) - 1);
      const beamCol = fxPalette === 'crit' || fxPalette === 'cflick'
        ? 'rgba(253, 224, 71, 0.85)'
        : (fxPalette === 'flick' ? 'rgba(251, 113, 133, 0.85)'
        : (fxPalette === 'hold' ? 'rgba(94, 234, 212, 0.8)'
        : (fxPalette === 'trace' ? 'rgba(196, 181, 253, 0.78)'
        : 'rgba(125, 211, 252, 0.82)')));
      for (let l = l0; l <= l1; l++) {
        rt.laneGlow[l] = Math.max(rt.laneGlow[l], isTick ? 0.52 : 1.0);
        rt.laneGlowColor[l] = beamCol;
      }

      const px = laneToX(geo.cx, geo.botHalfW, centerLane);
      const pw = (width / 12) * geo.botHalfW * 2;
      const effPal = grade === 'great' ? 'great' : (grade === 'good' ? 'good' : fxPalette);
      if (isTick) {
        rt.particles.spawnHoldSpark(px, geo.judgeY, fxPalette === 'crit', s.visual.particleQuality, s.visual.fxScale * 1.15, s.visual.hitFx);
      } else {
        rt.particles.spawnHit(px, geo.judgeY, pw, effPal, s.visual.hitFx, s.visual.particleQuality, s.visual.fxScale, flickDir);
      }
    } else if (!isTick) {
      soundEngine.playSe('miss', pan);
    }

    // Instant Auto-Retry for FC / AP hunters (inspired by BanG Dream! Our Notes & PJSK!)
    if (!isAutoRef.current && s.gameplay.autoRetry !== 'off') {
      const brokeAp = s.gameplay.autoRetry === 'ap' && (grade !== 'pjust' && grade !== 'perfect');
      const brokeFc = s.gameplay.autoRetry === 'fc' && (grade === 'good' || grade === 'bad' || grade === 'miss');
      if (brokeAp || brokeFc) {
        soundEngine.playUiTone('click');
        resetSession(rt.startTimeTarget, true);
        return;
      }
    }

    // Floating judgment label (supports Our Notes JUST rainbow & detailed ±ms inside PERFECT!)
    if (!isTick || !rt.particles.judge) {
      const isCritNote = fxPalette === 'crit' || fxPalette === 'cflick';
      const isOurnotes = s.gameplay.judgeSystem === 'ournotes';
      let txt = 'PERFECT';
      let col = isCritNote ? '#FEF08A' : '#E0F2FE';
      let glow = isCritNote ? '#F59E0B' : '#38BDF8';
      let sub = '';
      let subCol = '#94A3B8';
      let isRainbowJust = false;

      if (grade === 'pjust') {
        txt = isOurnotes ? 'JUST PERFECT' : 'PERFECT';
        col = isCritNote ? '#FEF08A' : '#FFFFFF';
        isRainbowJust = true;
      } else if (grade === 'perfect') {
        txt = 'PERFECT';
        col = isCritNote ? '#FDE68A' : '#BAE6FD';
      } else if (grade === 'great') {
        txt = 'GREAT';
        col = '#FBCFE8';
        glow = '#EC4899';
      } else if (grade === 'good') {
        txt = 'GOOD';
        col = '#A7F3D0';
        glow = '#10B981';
      } else if (grade === 'bad') {
        txt = 'BAD';
        col = '#CBD5E1';
        glow = '#64748B';
      } else {
        txt = 'MISS';
        col = '#FDA4AF';
        glow = '#E11D48';
      }

      if (!isAutoRef.current && !isTick && grade !== 'miss' && s.assist.fastLateMode !== 'off') {
        const rd = Math.round(deltaMs);
        if (s.assist.fastLateMode === 'all') {
          if (Math.abs(rd) <= 2) {
            sub = `JUST  ${rd >= 0 ? `+${rd}` : rd}ms`;
            subCol = '#FFFFFF';
          } else {
            const lateWord = isOurnotes ? 'SLOW' : 'LATE';
            sub = rd < 0 ? `FAST  ${rd}ms` : `${lateWord}  +${rd}ms`;
            subCol = rd < 0 ? '#60A5FA' : '#FB7185';
          }
        } else if (grade !== 'pjust' && grade !== 'perfect' && Math.abs(rd) > 15) {
          const lateWord = isOurnotes ? 'SLOW' : 'LATE';
          sub = rd < 0 ? `FAST  ${rd}ms` : `${lateWord}  +${rd}ms`;
          subCol = rd < 0 ? '#7DD3FC' : '#FDA4AF';
        }
      }
      rt.particles.setJudge(txt, col, glow, isCritNote, sub, subCol, isRainbowJust);
    }
  }, [finalizePlay, resetSession]);

  // Evaluate manual tap press at lane
  const triggerTapAtLane = useCallback((lane: number, allowFlickDirect = false) => {
    if (isAutoRef.current || pausedRef.current) return;
    const rt = rtRef.current;
    const c = chartRef.current;
    const s = settingsRef.current;
    const win = getWindows(s.gameplay.judgeSystem);
    const chartTime = rt.songTime - s.gameplay.audioOffsetMs / 1000;
    const pad = 0.92;

    // Candidate best single note or hold head
    let bestKind: 'single' | 'holdHead' | null = null;
    let bestIdx = -1;
    let bestAbsDt = win.bad + 0.001;
    let bestDt = 0;

    for (let i = 0; i < c.singles.length; i++) {
      if (rt.singleJudged[i]) continue;
      const n = c.singles[i];
      const dt = chartTime - n.time; // negative = early (FAST)
      if (dt < -win.bad) break;
      if (dt > win.bad) continue;
      if ((n.kind === 'flick' || n.kind === 'cflick') && !allowFlickDirect && !s.gameplay.playAssist) continue;
      if (lane < n.lane - pad || lane > n.lane + n.width + pad) continue;
      const ad = Math.abs(dt);
      if (ad < bestAbsDt) {
        bestAbsDt = ad;
        bestDt = dt;
        bestKind = 'single';
        bestIdx = i;
      }
    }

    for (let i = 0; i < c.holds.length; i++) {
      const hs = rt.holdStates[i];
      if (hs.headJudged) continue;
      const h = c.holds[i];
      if (h.headType === 'none') continue;
      const dt = chartTime - h.startTime;
      if (dt < -win.bad) break;
      if (dt > win.bad) continue;
      const p0 = h.points[0];
      if (lane < p0.lane - pad || lane > p0.lane + p0.width + pad) continue;
      const ad = Math.abs(dt);
      if (ad < bestAbsDt) {
        bestAbsDt = ad;
        bestDt = dt;
        bestKind = 'holdHead';
        bestIdx = i;
      }
    }

    if (bestKind === null) {
      // Visual tap feedback flash even on empty lane
      const li = Math.max(0, Math.min(11, Math.floor(lane)));
      rt.laneGlow[li] = Math.max(rt.laneGlow[li], 0.32);
      rt.laneGlowColor[li] = 'rgba(226, 232, 240, 0.55)';
      return;
    }

    const grade: JudgeGrade =
      bestAbsDt <= win.pjust ? 'pjust' :
      bestAbsDt <= win.perfect ? 'perfect' :
      bestAbsDt <= win.great ? 'great' :
      bestAbsDt <= win.good ? 'good' : 'bad';

    if (bestKind === 'single') {
      const n = c.singles[bestIdx];
      rt.singleJudged[bestIdx] = 1;
      const isCrit = n.kind === 'crit' || n.kind === 'cflick' || n.kind === 'ctrace';
      const weight = n.kind === 'crit' ? 2.0 : (n.kind === 'cflick' ? 2.5 : (n.kind === 'ctrace' ? 1.5 : (n.kind === 'flick' ? 1.2 : (n.kind === 'trace' ? 0.6 : 1.0))));
      const pal = n.kind === 'cflick' ? 'cflick' : (n.kind === 'flick' ? 'flick' : (n.kind === 'trace' || n.kind === 'ctrace' ? 'trace' : (isCrit ? 'crit' : 'tap')));
      const se = n.kind === 'cflick' ? 'cflick' : (n.kind === 'flick' ? 'flick' : (n.kind === 'trace' || n.kind === 'ctrace' ? 'trace' : (isCrit ? 'crit' : 'tap')));
      recordJudge(grade, weight, n.time, n.lane, n.width, bestDt, pal, se, n.dir);
    } else {
      const h = c.holds[bestIdx];
      const hs = rt.holdStates[bestIdx];
      hs.headJudged = true;
      hs.active = true;
      hs.everHit = true;
      const p0 = h.points[0];
      const isCrit = h.crit || h.headType === 'crit';
      const se = h.headType === 'trace' ? 'trace' : (isCrit ? 'crit' : 'tap');
      recordJudge(grade, isCrit ? 2.0 : 1.0, h.startTime, p0.lane, p0.width, bestDt, isCrit ? 'crit' : 'hold', se);
    }
  }, [recordJudge]);

  // Evaluate directional flick impulse at lane
  const triggerFlickAtLane = useCallback((lane: number, dirX: number) => {
    if (isAutoRef.current || pausedRef.current) return false;
    const rt = rtRef.current;
    const c = chartRef.current;
    const s = settingsRef.current;
    const win = getWindows(s.gameplay.judgeSystem);
    const chartTime = rt.songTime - s.gameplay.audioOffsetMs / 1000;
    const pad = 1.25; // generous PJSK flick width!

    // 1. Check single flicks
    let bestIdx = -1;
    let bestAbs = win.good + 0.015;
    let bestDt = 0;
    for (let i = 0; i < c.singles.length; i++) {
      if (rt.singleJudged[i]) continue;
      const n = c.singles[i];
      if (n.kind !== 'flick' && n.kind !== 'cflick') continue;
      const dt = chartTime - n.time;
      if (dt < -bestAbs) break;
      if (dt > bestAbs) continue;
      if (lane < n.lane - pad || lane > n.lane + n.width + pad) continue;
      if (Math.abs(dt) < bestAbs) {
        bestAbs = Math.abs(dt);
        bestDt = dt;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      const n = c.singles[bestIdx];
      rt.singleJudged[bestIdx] = 1;
      // Authentic OURNOTES rule: any swipe direction registers PERFECT! PJSK checks diagonal direction.
      const checkDir = s.gameplay.judgeSystem === 'pjsk' && !s.gameplay.playAssist;
      const wrongDir = checkDir && ((n.dir === 'left' && dirX > 0.72) || (n.dir === 'right' && dirX < -0.72));
      let grade: JudgeGrade =
        bestAbs <= win.pjust ? 'pjust' :
        bestAbs <= win.perfect + 0.014 ? 'perfect' :
        bestAbs <= win.great + 0.012 ? 'great' : 'good';
      if (wrongDir && (grade === 'pjust' || grade === 'perfect')) grade = 'great';
      const isCrit = n.kind === 'cflick';
      recordJudge(grade, isCrit ? 2.5 : 1.2, n.time, n.lane, n.width, bestDt, isCrit ? 'cflick' : 'flick', isCrit ? 'cflick' : 'flick', n.dir);
      return true;
    }

    // 2. Check hold tail flicks
    for (let i = 0; i < c.holds.length; i++) {
      const hs = rt.holdStates[i];
      if (hs.tailJudged) continue;
      const h = c.holds[i];
      if (h.tailType !== 'flick' && h.tailType !== 'cflick') continue;
      const dt = chartTime - h.endTime;
      if (Math.abs(dt) > win.good + 0.018) continue;
      const pe = h.points[h.points.length - 1];
      if (lane < pe.lane - pad || lane > pe.lane + pe.width + pad) continue;
      hs.tailJudged = true;
      hs.active = false;
      const isCrit = h.tailType === 'cflick';
      const ad = Math.abs(dt);
      const grade: JudgeGrade = ad <= win.pjust ? 'pjust' : (ad <= win.perfect + 0.018 ? 'perfect' : 'great');
      recordJudge(grade, isCrit ? 2.5 : 1.2, h.endTime, pe.lane, pe.width, dt, isCrit ? 'cflick' : 'flick', isCrit ? 'cflick' : 'flick', h.tailDir);
      return true;
    }
    return false;
  }, [recordJudge]);

  // Mount & start session
  useEffect(() => {
    soundEngine.applySettings(settingsRef.current.audio);
    soundEngine.prewarm(settingsRef.current.audio.pack);
    resetSession(startSecObj.start, true);
    return () => {
      soundEngine.stopHoldLoop();
      if (audioRef.current) audioRef.current.pause();
    };
  }, [resetSession, startSecObj.start, chart]);

  // Keep audio volume & playbackRate synced live when settings change
  useEffect(() => {
    soundEngine.applySettings(settings.audio);
    const audio = audioRef.current;
    if (audio) {
      audio.volume = Math.max(0, Math.min(1, settings.audio.masterVol * settings.audio.bgmVol));
      audio.playbackRate = settings.gameplay.playbackRate;
    }
  }, [settings.audio, settings.gameplay.playbackRate]);

  // Pause & buffered 3-2-1 resume
  const handlePause = useCallback(() => {
    if (rtRef.current.finished) return;
    setPaused(true);
    setResumeCount(null);
    soundEngine.stopHoldLoop();
    audioRef.current?.pause();
    soundEngine.playUiTone('click');
  }, []);

  const handleResume = useCallback(() => {
    soundEngine.unlock();
    if (isAutoRef.current || rtRef.current.songTime < rtRef.current.startTimeTarget) {
      setPaused(false);
      rtRef.current.lastFrameMs = performance.now();
      if (rtRef.current.audioStarted && audioRef.current) {
        audioRef.current.play().catch(() => {});
      }
      return;
    }
    // Crisp 3-2-1 resume for active manual play so player can place all 6 fingers!
    setResumeCount(3);
    soundEngine.playUiTone('countdown');
    const t1 = window.setTimeout(() => { setResumeCount(2); soundEngine.playUiTone('countdown'); }, 520);
    const t2 = window.setTimeout(() => { setResumeCount(1); soundEngine.playUiTone('countdown'); }, 1040);
    const t3 = window.setTimeout(() => {
      setResumeCount(null);
      setPaused(false);
      soundEngine.playUiTone('go');
      rtRef.current.lastFrameMs = performance.now();
      if (rtRef.current.audioStarted && audioRef.current) {
        audioRef.current.play().catch(() => {});
      }
    }, 1560);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // Multi-touch + Mouse + Keyboard input listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getLocal = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      soundEngine.unlock();
      if (audioError && audioRef.current && rtRef.current.audioStarted && !pausedRef.current) {
        audioRef.current.play().then(() => setAudioError(null)).catch(() => {});
      }
      const now = performance.now();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        const { x, y } = getLocal(t.clientX, t.clientY);
        const lane = screenToLane(geoRef.current, x, y);
        const pid = `t_${t.identifier}`;
        rtRef.current.pointers.set(pid, {
          id: pid, lane, x, y, prevX: x, prevY: y, prevT: now,
          originX: x, originY: y, flickCooldown: 0, usedForFlick: false,
        });
        triggerTapAtLane(lane, false);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const now = performance.now();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        const pid = `t_${t.identifier}`;
        const p = rtRef.current.pointers.get(pid);
        if (!p) continue;
        const { x, y } = getLocal(t.clientX, t.clientY);
        const dt = Math.max(1, now - p.prevT);
        const dx = x - p.prevX;
        const dy = y - p.prevY;
        const speed = Math.hypot(dx, dy) / dt;
        const odx = x - p.originX;
        const ody = y - p.originY;
        const oDist = Math.hypot(odx, ody);
        const lane = screenToLane(geoRef.current, x, y);

        if (now > p.flickCooldown && (speed >= 0.38 || oDist >= 18)) {
          const mag = Math.max(1, Math.hypot(dx, dy));
          if (triggerFlickAtLane(lane, dx / mag) || triggerFlickAtLane(p.lane, dx / mag)) {
            p.flickCooldown = now + 75;
            p.originX = x;
            p.originY = y;
          }
        }
        p.prevX = x; p.prevY = y; p.prevT = now; p.x = x; p.y = y; p.lane = lane;
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        rtRef.current.pointers.delete(`t_${e.changedTouches[i].identifier}`);
      }
    };

    // Mouse fallback for desktop click/drag testing
    let mouseDown = false;
    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      soundEngine.unlock();
      if (audioError && audioRef.current && rtRef.current.audioStarted && !pausedRef.current) {
        audioRef.current.play().then(() => setAudioError(null)).catch(() => {});
      }
      mouseDown = true;
      const { x, y } = getLocal(e.clientX, e.clientY);
      const lane = screenToLane(geoRef.current, x, y);
      const now = performance.now();
      rtRef.current.pointers.set('mouse', {
        id: 'mouse', lane, x, y, prevX: x, prevY: y, prevT: now,
        originX: x, originY: y, flickCooldown: 0, usedForFlick: false,
      });
      triggerTapAtLane(lane, false);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!mouseDown) return;
      const p = rtRef.current.pointers.get('mouse');
      if (!p) return;
      const now = performance.now();
      const { x, y } = getLocal(e.clientX, e.clientY);
      const dx = x - p.prevX;
      const dy = y - p.prevY;
      const speed = Math.hypot(dx, dy) / Math.max(1, now - p.prevT);
      const lane = screenToLane(geoRef.current, x, y);
      if (now > p.flickCooldown && speed >= 0.35) {
        if (triggerFlickAtLane(lane, dx / Math.max(1, Math.hypot(dx, dy)))) {
          p.flickCooldown = now + 75;
        }
      }
      p.prevX = x; p.prevY = y; p.prevT = now; p.x = x; p.y = y; p.lane = lane;
    };

    const onMouseUp = () => {
      mouseDown = false;
      rtRef.current.pointers.delete('mouse');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (pausedRef.current) handleResume();
        else handlePause();
        return;
      }
      if (e.code === 'KeyA' && !e.metaKey && !e.ctrlKey) {
        setIsAuto((prev) => !prev);
        soundEngine.playUiTone('click');
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        // Trigger flick on all active keyboard fingers
        for (const p of rtRef.current.pointers.values()) {
          triggerFlickAtLane(p.lane, 0);
        }
        return;
      }
      const km = KEY_LANE_MAP[e.code];
      if (km) {
        soundEngine.unlock();
        const pid = `k_${e.code}`;
        const now = performance.now();
        rtRef.current.pointers.set(pid, {
          id: pid, lane: km.lane, x: 0, y: 0, prevX: 0, prevY: 0, prevT: now,
          originX: 0, originY: 0, flickCooldown: 0, usedForFlick: false,
        });
        if (km.isFlick) {
          if (!triggerFlickAtLane(km.lane, 0)) triggerTapAtLane(km.lane, true);
        } else {
          triggerTapAtLane(km.lane, false);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      rtRef.current.pointers.delete(`k_${e.code}`);
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [audioError, handlePause, handleResume, triggerFlickAtLane, triggerTapAtLane]);

  // Auto-pause if browser tab hides (prevents instant miss death!)
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && !pausedRef.current && !rtRef.current.finished) {
        handlePause();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [handlePause]);

  // High-FPS ResizeObserver + Main Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2.25);
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      geoRef.current = computeGeometry(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;

    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);
      const rt = rtRef.current;
      const s = settingsRef.current;
      const c = chartRef.current;
      const rate = s.gameplay.playbackRate;

      const rawDt = Math.min(0.05, Math.max(0, (nowMs - rt.lastFrameMs) / 1000));
      rt.lastFrameMs = nowMs;

      if (!pausedRef.current && !rt.finished) {
        const audio = audioRef.current;
        if (!rt.audioStarted) {
          rt.songTime += rawDt * rate;
          if (rt.songTime >= rt.startTimeTarget) {
            rt.audioStarted = true;
            if (audio) {
              try { audio.currentTime = rt.startTimeTarget; } catch {}
              audio.playbackRate = rate;
              audio.volume = Math.max(0, Math.min(1, s.audio.masterVol * s.audio.bgmVol));
              audio.play().then(() => setAudioError(null)).catch(() => {
                // Keep playing visually in preview/headless & allow 1-tap audio unlock
                setAudioError('轻触屏幕以开启原曲音频');
              });
            }
          }
        } else if (audio && !audio.paused && !audio.ended) {
          // Ultra-smooth PLL audio clock smoothing (zero frame jitter!)
          rt.songTime += rawDt * rate;
          const err = audio.currentTime - rt.songTime;
          if (Math.abs(err) > 0.045) rt.songTime = audio.currentTime;
          else rt.songTime += err * Math.min(1, rawDt * 8.5);
        } else {
          // Fallback clock if audio ended or browser blocked autoplay
          rt.songTime += rawDt * rate;
        }

        const chartTime = rt.songTime - s.gameplay.audioOffsetMs / 1000;
        const win = getWindows(s.gameplay.judgeSystem);
        const auto = isAutoRef.current;

        // Loop practice section if enabled
        if (s.gameplay.enableLoop && rt.songTime >= startSecObj.end - 0.05) {
          resetSession(startSecObj.start, true);
          return;
        }

        // Trigger synchronized crash spotlights on exact MIDI crash timestamps
        while (rt.crashCursor < CRASH_TIMES.length && chartTime >= CRASH_TIMES[rt.crashCursor]) {
          const ct = CRASH_TIMES[rt.crashCursor];
          const hue = ct >= 166 ? 'gold' : (ct >= 113 ? 'rose' : (ct >= 57 ? 'gold' : 'azure'));
          rt.particles.triggerCrash(hue, s.visual.screenPulse);
          rt.crashCursor++;
        }

        // Smooth Bridge twilight background crossfade (135.2s..166.7s)
        const targetBridge = (chartTime >= 135.2 && chartTime < 165.8) ? 1.0 : 0.0;
        rt.bridgeBlend += (targetBridge - rt.bridgeBlend) * Math.min(1, rawDt * 1.6);

        // Update lane touch indicator array
        rt.laneTouch.fill(0);
        const pointerLanes: number[] = [];
        for (const p of rt.pointers.values()) {
          pointerLanes.push(p.lane);
          const l0 = Math.max(0, Math.floor(p.lane - 0.35));
          const l1 = Math.min(11, Math.floor(p.lane + 0.35));
          for (let l = l0; l <= l1; l++) rt.laneTouch[l] = 1;
        }

        const hasFingerIn = (lane: number, width: number, pad: number) => {
          const lo = lane - pad;
          const hi = lane + width + pad;
          for (let i = 0; i < pointerLanes.length; i++) {
            if (pointerLanes[i] >= lo && pointerLanes[i] <= hi) return true;
          }
          return false;
        };

        // Helper to animate virtual finger during AUTO PLAY
        const moveVf = (fid: FingerId, laneX: number, holding: boolean, isFlick = false, fdir: FlickDir = 'none') => {
          const vf = rt.vf[FINGER_IDS.indexOf(fid)];
          if (!vf) return;
          vf.laneX = laneX;
          vf.active = true;
          vf.pressAge = 1.0;
          vf.holding = holding;
          if (isFlick) {
            vf.flickAge = 1.0;
            vf.flickDir = fdir;
          }
        };

        // Decay lane glow & virtual finger animations
        for (let l = 0; l < 12; l++) {
          rt.laneGlow[l] = Math.max(0, rt.laneGlow[l] - rawDt * 5.4);
        }
        for (const vf of rt.vf) {
          vf.pressAge = Math.max(0, vf.pressAge - rawDt * 7.5);
          vf.flickAge = Math.max(0, vf.flickAge - rawDt * 5.2);
          if (!vf.holding && vf.pressAge <= 0.01) {
            vf.active = false;
            // Gently drift toward natural home or next upcoming note for realistic look!
            vf.laneX += (FINGER_HOME[vf.id] - vf.laneX) * Math.min(1, rawDt * 3.5);
          }
        }

        // AUTO PLAY & Manual TRACE / MISS updates for Single Notes
        for (let i = 0; i < c.singles.length; i++) {
          if (rt.singleJudged[i]) continue;
          const n = c.singles[i];
          const dt = chartTime - n.time;
          if (dt < -0.15) break;

          if (auto) {
            if (dt >= 0) {
              rt.singleJudged[i] = 1;
              const isCrit = n.kind === 'crit' || n.kind === 'cflick' || n.kind === 'ctrace';
              const isFlick = n.kind === 'flick' || n.kind === 'cflick';
              const weight = n.kind === 'crit' ? 2.0 : (n.kind === 'cflick' ? 2.5 : (n.kind === 'ctrace' ? 1.5 : (n.kind === 'flick' ? 1.2 : (n.kind === 'trace' ? 0.6 : 1.0))));
              const pal = n.kind === 'cflick' ? 'cflick' : (n.kind === 'flick' ? 'flick' : (n.kind === 'trace' || n.kind === 'ctrace' ? 'trace' : (isCrit ? 'crit' : 'tap')));
              const se = n.kind === 'cflick' ? 'cflick' : (n.kind === 'flick' ? 'flick' : (n.kind === 'trace' || n.kind === 'ctrace' ? 'trace' : (isCrit ? 'crit' : 'tap')));
              moveVf(n.finger, n.lane + n.width * 0.5, false, isFlick, n.dir);
              recordJudge('pjust', weight, n.time, n.lane, n.width, 0, pal, se, n.dir);
            }
          } else {
            // Manual TRACE pass-through judgment
            if ((n.kind === 'trace' || n.kind === 'ctrace') && dt >= -0.025 && dt <= 0.048) {
              if (hasFingerIn(n.lane, n.width, 1.05)) {
                rt.singleJudged[i] = 1;
                const w = n.kind === 'ctrace' ? 1.5 : 0.6;
                recordJudge('pjust', w, n.time, n.lane, n.width, dt, n.kind === 'ctrace' ? 'crit' : 'trace', 'trace');
                continue;
              }
            }
            // Past miss window
            if (dt > win.miss) {
              rt.singleJudged[i] = 1;
              recordJudge('miss', 0, n.time, n.lane, n.width, dt, 'tap', 'miss');
            }
          }
        }

        // HOLD / SLIDE updates
        let activeHoldCnt = 0;
        for (const vf of rt.vf) vf.holding = false;

        for (let i = 0; i < c.holds.length; i++) {
          const h = c.holds[i];
          const hs = rt.holdStates[i];
          if (hs.tailJudged) continue;
          if (h.startTime > chartTime + 0.16) break;

          // 1. Head
          if (!hs.headJudged && h.headType !== 'none') {
            const dtH = chartTime - h.startTime;
            const p0 = h.points[0];
            const isCrit = h.crit || h.headType === 'crit';
            if (auto && dtH >= 0) {
              hs.headJudged = true;
              hs.active = true;
              hs.everHit = true;
              moveVf(h.finger, p0.lane + p0.width * 0.5, true);
              recordJudge('pjust', isCrit ? 2.0 : 1.0, h.startTime, p0.lane, p0.width, 0, isCrit ? 'crit' : 'hold', h.headType === 'trace' ? 'trace' : (isCrit ? 'crit' : 'tap'));
            } else if (!auto) {
              if (h.headType === 'trace' && dtH >= -0.025 && dtH <= 0.048 && hasFingerIn(p0.lane, p0.width, 1.05)) {
                hs.headJudged = true;
                hs.active = true;
                hs.everHit = true;
                recordJudge('pjust', isCrit ? 2.0 : 1.0, h.startTime, p0.lane, p0.width, dtH, isCrit ? 'crit' : 'hold', 'trace');
              } else if (dtH > win.miss) {
                hs.headJudged = true;
                hs.headMissed = true;
                recordJudge('miss', 0, h.startTime, p0.lane, p0.width, dtH, 'hold', 'miss');
              }
            }
          }

          // 2. Body active state (supports seamless hand-swap & recovery!)
          if (chartTime >= h.startTime && chartTime <= h.endTime) {
            const cur = interpolateHoldAt(h.points, chartTime);
            if (auto) {
              hs.active = true;
              hs.headJudged = true;
              const vf = rt.vf[FINGER_IDS.indexOf(h.finger)];
              if (vf) {
                vf.laneX = cur.lane + cur.width * 0.5;
                vf.active = true;
                vf.holding = true;
              }
            } else if (hs.headJudged) {
              hs.active = hasFingerIn(cur.lane, cur.width, 1.15);
            }
            if (hs.active) {
              activeHoldCnt++;
              // Light corridor lanes softly while held
              const l0 = Math.max(0, Math.floor(cur.lane));
              const l1 = Math.min(11, Math.ceil(cur.lane + cur.width) - 1);
              for (let l = l0; l <= l1; l++) {
                rt.laneGlow[l] = Math.max(rt.laneGlow[l], 0.42);
                rt.laneGlowColor[l] = h.crit ? 'rgba(253, 224, 71, 0.72)' : 'rgba(94, 234, 212, 0.72)';
              }
            }
          }

          // 3. Intermediate diamond ticks
          for (let k = 0; k < h.ticks.length; k++) {
            if (hs.ticksJudged[k]) continue;
            const tk = h.ticks[k];
            if (chartTime >= tk.time) {
              hs.ticksJudged[k] = 1;
              if (auto || hs.active || hasFingerIn(tk.lane, tk.width, 1.15)) {
                recordJudge('pjust', h.crit ? 0.5 : 0.25, tk.time, tk.lane, tk.width, 0, h.crit ? 'crit' : 'hold', 'tick', 'none', true);
              } else {
                recordJudge('miss', 0, tk.time, tk.lane, tk.width, 0, 'hold', 'miss', 'none', true);
              }
            }
          }

          // 4. Tail
          if (chartTime >= h.endTime) {
            const pe = h.points[h.points.length - 1];
            const dtT = chartTime - h.endTime;
            if (h.tailType === 'none') {
              hs.tailJudged = true;
              hs.active = false;
            } else if (auto) {
              hs.tailJudged = true;
              hs.active = false;
              const isFl = h.tailType === 'flick' || h.tailType === 'cflick';
              const isCrit = h.crit || h.tailType === 'cflick';
              const w = h.tailType === 'cflick' ? 2.5 : (h.tailType === 'flick' ? 1.2 : (h.crit ? 1.5 : 0.8));
              moveVf(h.finger, pe.lane + pe.width * 0.5, false, isFl, h.tailDir);
              recordJudge(
                'pjust', w, h.endTime, pe.lane, pe.width, 0,
                h.tailType === 'cflick' ? 'cflick' : (h.tailType === 'flick' ? 'flick' : (isCrit ? 'crit' : 'hold')),
                h.tailType === 'cflick' ? 'cflick' : (h.tailType === 'flick' ? 'flick' : (h.tailType === 'trace' ? 'trace' : 'tick')),
                h.tailDir,
              );
            } else if (h.tailType === 'release' || h.tailType === 'trace') {
              hs.tailJudged = true;
              const held = hs.active || hasFingerIn(pe.lane, pe.width, 1.2);
              hs.active = false;
              if (held) {
                recordJudge('pjust', h.crit ? 1.5 : 0.8, h.endTime, pe.lane, pe.width, 0, h.crit ? 'crit' : 'hold', h.tailType === 'trace' ? 'trace' : 'tick');
              } else {
                recordJudge('miss', 0, h.endTime, pe.lane, pe.width, dtT, 'hold', 'miss');
              }
            } else if (dtT > win.good + 0.015) {
              // Flick tail reached grace end: if player was holding it through cleanly, give friendly GREAT instead of harsh MISS (classic forgiving feel!)
              hs.tailJudged = true;
              const held = hs.active || hasFingerIn(pe.lane, pe.width, 1.2);
              hs.active = false;
              if (held) {
                const isCrit = h.tailType === 'cflick';
                recordJudge('great', isCrit ? 2.5 : 1.2, h.endTime, pe.lane, pe.width, dtT, isCrit ? 'cflick' : 'flick', 'tap');
              } else {
                recordJudge('miss', 0, h.endTime, pe.lane, pe.width, dtT, 'flick', 'miss');
              }
            }
          }
        }

        soundEngine.setActiveHoldCount(activeHoldCnt);

        // Continuous subtle sparks on active hold ribbons
        rt.holdSparkTimer += rawDt;
        if (activeHoldCnt > 0 && rt.holdSparkTimer >= 0.048) {
          rt.holdSparkTimer = 0;
          for (let i = 0; i < c.holds.length; i++) {
            const hs = rt.holdStates[i];
            if (!hs.active) continue;
            const h = c.holds[i];
            const cur = interpolateHoldAt(h.points, chartTime);
            const px = laneToX(geoRef.current.cx, geoRef.current.botHalfW, cur.lane + cur.width * 0.5);
            rt.particles.spawnHoldSpark(px, geoRef.current.judgeY, h.crit, s.visual.particleQuality, s.visual.fxScale, s.visual.hitFx);
          }
        }

        // AUTO virtual finger subtle look-ahead glide (makes watching 6-finger demos look genuinely alive!)
        if (auto) {
          const nextByFinger = new Map<FingerId, number>();
          for (let i = 0; i < c.singles.length; i++) {
            if (rt.singleJudged[i]) continue;
            const n = c.singles[i];
            if (n.time > chartTime + 0.24) break;
            if (!nextByFinger.has(n.finger)) {
              nextByFinger.set(n.finger, n.lane + n.width * 0.5);
            }
          }
          for (const vf of rt.vf) {
            if (!vf.holding && nextByFinger.has(vf.id)) {
              const tx = nextByFinger.get(vf.id)!;
              vf.laneX += (tx - vf.laneX) * Math.min(1, rawDt * 18);
            }
          }
        }

        // Update particles
        const curSec = getSectionAtTime(Math.max(0, chartTime));
        rt.particles.update(rawDt, curSec.mood);

        // Trim rolling 1s NPS tracker
        while (rt.recentHitTimes.length > 0 && rt.recentHitTimes[0] < chartTime - 1.0) {
          rt.recentHitTimes.shift();
        }

        // Finish trigger shortly after last note (201.589s) or audio end
        if (!s.gameplay.enableLoop && rt.songTime >= SONG_META.duration + 0.9) {
          finalizePlay(false);
        }
      }

      // Render 3D stage frame
      const chartTime = rt.songTime - s.gameplay.audioOffsetMs / 1000;
      const approachTime = 6.2 / Math.max(4, s.gameplay.noteSpeed);
      const curSec = getSectionAtTime(Math.max(0, chartTime));
      const comboTier: 'ap' | 'fc' | 'normal' =
        isAutoRef.current || (rt.counts.great === 0 && rt.counts.good === 0 && rt.counts.bad === 0 && rt.counts.miss === 0)
          ? 'ap'
          : (rt.counts.good === 0 && rt.counts.bad === 0 && rt.counts.miss === 0 ? 'fc' : 'normal');

      renderStage(ctx, geoRef.current, {
        chart: c,
        time: chartTime,
        approachTime,
        settings: s,
        mood: curSec.mood,
        combo: rt.combo,
        comboTier,
        singleJudged: rt.singleJudged,
        holdStates: rt.holdStates,
        laneGlow: rt.laneGlow,
        laneGlowColor: rt.laneGlowColor,
        laneTouch: rt.laneTouch,
        recentDeltas: rt.recentDeltas,
        particles: rt.particles,
        virtualFingers: rt.vf,
        bgImages: bgImagesRef.current,
        isAuto: isAutoRef.current,
        bridgeBlend: rt.bridgeBlend,
      });

      // Throttled HUD state sync (~15Hz)
      if (nowMs - rt.lastHudMs >= 66) {
        rt.lastHudMs = nowMs;
        const lyr = s.assist.showLyrics ? getActiveLyric(Math.max(0, rt.songTime)) : null;
        const displayScore = isAutoRef.current
          ? Math.round((rt.weightedScore / rt.activeMaxWeight) * 1000000)
          : Math.min(1000000, Math.round((rt.weightedScore / rt.activeMaxWeight) * 1000000));
        const acc = rt.judgedCount > 0 ? Math.min(100, (rt.accSum / rt.judgedCount) * 100) : 100;
        const leadRemain = rt.startTimeTarget - rt.songTime;
        const leadCountdown = leadRemain > 0.08
          ? (leadRemain > 1.1 ? 'READY' : (leadRemain > 0.55 ? 'SET' : 'ENCORE'))
          : '';
        const meanMs = rt.recentDeltas.length > 0
          ? rt.recentDeltas.reduce((a, b) => a + b, 0) / rt.recentDeltas.length
          : 0;
        setHud({
          score: s.gameplay.playAssist && !isAutoRef.current ? Math.round(displayScore * 0.88) : displayScore,
          accuracy: acc,
          life: Math.max(0, Math.round(rt.life)),
          combo: rt.combo,
          progress: Math.max(0, Math.min(1, rt.songTime / SONG_META.duration)),
          time: Math.max(0, rt.songTime),
          bpm: Math.round(getBpmAtTime(Math.max(0, chartTime)) * 10) / 10,
          nps: rt.recentHitTimes.length,
          sectionNum: curSec.num,
          sectionName: curSec.name,
          sectionZh: curSec.labelZh,
          lyricJp: lyr?.text ?? '',
          lyricZh: lyr?.zh ?? '',
          comboTier,
          leadCountdown,
          counts: { ...rt.counts },
          meanMs,
        });
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [finalizePlay, recordJudge, resetSession, startSecObj]);

  // Determine whether to display desktop mobile-device frame
  const usePhoneFrame = settings.assist.viewportFrame === 'phone';
  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const handleProgressSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAuto) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.985, (e.clientX - rect.left) / rect.width));
    soundEngine.playUiTone('click');
    resetSession(ratio * SONG_META.duration, false);
  };

  const stageBody = (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden select-none touch-none bg-[#0b1324]"
      style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
    >
      <audio
        ref={audioRef}
        src={SONG_META.audioSrc}
        preload="auto"
        playsInline
      />

      {/* 3D Perspective Stage Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full cursor-pointer" />

      {/* Top Ultra-Slim Prism Song Progress Bar */}
      <div
        onClick={handleProgressSeek}
        title={isAuto ? 'AUTO 观赏模式：点击任意位置空降' : undefined}
        className={`absolute top-0 left-0 right-0 h-2 z-20 bg-white/10 ${isAuto ? 'cursor-pointer hover:h-3 transition-all' : ''}`}
      >
        <div
          className="h-full transition-[width] duration-75"
          style={{
            width: `${(hud.progress * 100).toFixed(2)}%`,
            background: hud.comboTier === 'ap'
              ? 'linear-gradient(90deg, #38BDF8 0%, #A78BFA 45%, #FDE047 100%)'
              : 'linear-gradient(90deg, #38BDF8 0%, #2DD4BF 100%)',
          }}
        />
        {/* Section tick notches */}
        {CHART_SECTIONS.slice(1).map((sec) => (
          <span
            key={sec.id}
            className="absolute top-0 bottom-0 w-px bg-white/35 pointer-events-none"
            style={{ left: `${(sec.start / SONG_META.duration) * 100}%` }}
          />
        ))}
      </div>

      {/* Minimalist Top HUD — Left: Track & Section Badge */}
      <div className="absolute top-3 left-3 sm:left-4 z-20 flex items-start gap-2 pointer-events-none max-w-[44%]">
        <div className="bg-[#0f172a]/55 backdrop-blur-md border border-white/15 rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-white shadow-lg">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold tracking-wider bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white">
              APD 31
            </span>
            <span className="font-jp text-xs sm:text-sm font-bold tracking-tight truncate max-w-[140px] sm:max-w-none">
              {SONG_META.title}
            </span>
            {settings.gameplay.mirror && (
              <span className="text-[10px] font-mono px-1 rounded bg-sky-400/25 text-sky-200 border border-sky-300/30">M</span>
            )}
            {Math.abs(settings.gameplay.playbackRate - 1) > 0.01 && (
              <span className="text-[10px] font-mono px-1 rounded bg-amber-400/25 text-amber-200 border border-amber-300/30">
                {settings.gameplay.playbackRate.toFixed(2)}×
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[10px] sm:text-[11px] text-slate-200/85 font-mono">
            <span className="text-amber-200/95 font-semibold">{hud.sectionNum} · {hud.sectionName}</span>
            <span className="hidden xl:inline text-white/65 font-sans">{hud.sectionZh}</span>
            {settings.assist.showLiveNps && (
              <span className="hidden lg:inline text-sky-200/85">
                {hud.bpm.toFixed(0)} BPM · {hud.nps} NPS
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Center-Top Floating Synced Bilingual Lyrics (desktop >=1024px, never overlaps left/right HUD!) */}
      {settings.assist.showLyrics && hud.lyricJp && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none text-center hidden lg:block max-w-[36%]">
          <div className="inline-block px-4 py-1 rounded-full bg-[#0f172a]/45 backdrop-blur-sm border border-white/12">
            <p className="font-jp text-[13px] font-bold tracking-wide text-white/95 leading-snug">
              {hud.lyricJp}
            </p>
            {hud.lyricZh && (
              <p className="text-[11px] text-amber-100/80 tracking-normal leading-tight mt-0.5">
                {hud.lyricZh}
              </p>
            )}
          </div>
        </div>
      )}
      {/* Compact mobile & landscape-phone lyrics (cleanly centered between HUD pills or above horizon) */}
      {settings.assist.showLyrics && hud.lyricJp && (
        <div className="absolute top-3.5 max-sm:top-[14.5%] left-1/2 -translate-x-1/2 z-10 pointer-events-none text-center lg:hidden max-w-[42%] max-sm:max-w-[88%]">
          <p className="font-jp text-xs font-bold text-white/92 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] truncate">
            {hud.lyricJp}
          </p>
        </div>
      )}

      {/* Minimalist Top HUD — Right: Life, Score, Controls */}
      <div className="absolute top-3 right-3 sm:right-4 z-20 flex items-start gap-2">
        <div className="bg-[#0f172a]/55 backdrop-blur-md border border-white/15 rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-right text-white shadow-lg pointer-events-none">
          <div className="flex items-center justify-end gap-2">
            {isAuto ? (
              <span className="text-[10px] font-mono font-bold tracking-widest px-1.5 py-0.5 rounded bg-amber-300/20 text-amber-200 border border-amber-200/40">
                AUTO 6-FINGER
              </span>
            ) : (
              <div className="flex items-center gap-1.5">
                <div className="w-16 sm:w-24 h-2 rounded-full bg-white/15 overflow-hidden border border-white/15">
                  <div
                    className="h-full rounded-full transition-[width] duration-150"
                    style={{
                      width: `${Math.max(0, Math.min(100, hud.life / 10))}%`,
                      background: settings.gameplay.lifeMode === 'nofail'
                        ? 'linear-gradient(90deg, #38BDF8, #A78BFA)'
                        : (hud.life > 350 ? 'linear-gradient(90deg, #2DD4BF, #38BDF8)' : 'linear-gradient(90deg, #FB7185, #F59E0B)'),
                    }}
                  />
                </div>
                <span className="text-[10px] font-mono text-white/80 tabular-nums w-7 text-left">
                  {settings.gameplay.lifeMode === 'nofail' ? '∞' : hud.life}
                </span>
              </div>
            )}
          </div>
          <div className="mt-0.5 flex items-baseline justify-end gap-2">
            <span className="text-sm sm:text-lg font-extrabold font-mono tracking-tight tabular-nums leading-none">
              {String(hud.score).padStart(7, '0').replace(/(\d)(?=(\d{3})+$)/g, '$1,')}
            </span>
            <span className="text-[10px] sm:text-[11px] font-mono text-sky-200/90 tabular-nums">
              {hud.accuracy.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Desktop phone-frame toggle button (hidden on narrow mobile) */}
        <button
          onClick={onToggleViewportFrame}
          title={usePhoneFrame ? '切换全屏剧场' : '切换手机横屏画框'}
          className="hidden lg:flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center rounded-xl bg-[#0f172a]/55 hover:bg-[#0f172a]/80 backdrop-blur-md border border-white/15 text-white/85 hover:text-white transition cursor-pointer"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            {usePhoneFrame ? (
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            ) : (
              <rect x="2" y="6" width="20" height="12" rx="3" />
            )}
          </svg>
        </button>

        {/* 1-Tap Quick Retry Button */}
        <button
          onClick={() => {
            soundEngine.playUiTone('start');
            resetSession(rtRef.current.startTimeTarget, true);
          }}
          title="一键重开本段 (Quick Retry)"
          aria-label="快速重开"
          className="hidden sm:flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center rounded-xl bg-[#0f172a]/55 hover:bg-[#0f172a]/80 backdrop-blur-md border border-white/15 text-white/85 hover:text-amber-200 transition cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>

        {/* Pause Button */}
        <button
          onClick={handlePause}
          aria-label="暂停"
          className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-[#0f172a]/55 hover:bg-[#0f172a]/80 backdrop-blur-md border border-white/15 text-white transition cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1.5" />
            <rect x="14" y="4" width="4" height="16" rx="1.5" />
          </svg>
        </button>
      </div>

      {/* Optional Top-Right Combo Pill (when comboPos === 'top') */}
      {settings.assist.comboPos === 'top' && hud.combo >= 2 && (
        <div className="absolute top-[74px] right-3 sm:right-4 z-10 pointer-events-none px-3 py-1 rounded-xl bg-[#0f172a]/50 backdrop-blur-md border border-white/12 text-right">
          <div className="text-[10px] font-mono text-amber-200/90 tracking-wider">COMBO</div>
          <div className="text-xl font-black font-mono text-white tabular-nums leading-none">{hud.combo}</div>
        </div>
      )}

      {/* Pro Side Live Judgment Breakdown Counter (desktop / wide landscape, zero track overlap!) */}
      {settings.assist.showJudgeCounter && (
        <div className="hidden md:flex flex-col gap-1 absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none bg-[#0f172a]/48 backdrop-blur-md border border-white/12 rounded-2xl px-3 py-2.5 text-[11px] font-mono text-white/90 min-w-[116px] shadow-lg">
          <div className="flex items-center justify-between gap-2 pb-1 mb-0.5 border-b border-white/12">
            <span className="text-[10px] tracking-wider text-white/60">LIVE JUDGE</span>
            <span className={`px-1.5 py-0.2 rounded text-[9.5px] font-bold ${
              hud.comboTier === 'ap' ? 'bg-amber-300/25 text-amber-200' : (hud.comboTier === 'fc' ? 'bg-sky-400/25 text-sky-200' : 'bg-white/15 text-slate-200')
            }`}>
              {hud.comboTier === 'ap' ? 'AP' : (hud.comboTier === 'fc' ? 'FC' : 'CLR')}
            </span>
          </div>
          {[
            { k: settings.gameplay.judgeSystem === 'ournotes' ? 'JUST' : 'P-JUST', v: hud.counts.pjust, c: 'text-amber-300' },
            { k: 'PERFECT', v: hud.counts.perfect, c: 'text-sky-300' },
            { k: 'GREAT',   v: hud.counts.great,   c: 'text-pink-300' },
            { k: 'GOOD',    v: hud.counts.good,    c: 'text-emerald-300' },
            { k: 'MISS',    v: hud.counts.bad + hud.counts.miss, c: 'text-rose-300' },
          ].map((r) => (
            <div key={r.k} className="flex items-center justify-between gap-3">
              <span className={`${r.c} font-semibold text-[10.5px]`}>{r.k}</span>
              <span className="tabular-nums font-bold">{r.v}</span>
            </div>
          ))}
          {!isAuto && (
            <div className="pt-1 mt-0.5 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-300">
              <span>AVG</span>
              <span className="tabular-nums">{hud.meanMs >= 0 ? `+${hud.meanMs.toFixed(1)}` : hud.meanMs.toFixed(1)}ms</span>
            </div>
          )}
          {settings.gameplay.playAssist && !isAuto && (
            <div className="mt-0.5 text-center text-[9.5px] font-bold text-amber-200 bg-amber-400/20 rounded py-0.5">
              ASSIST MODE
            </div>
          )}
          {settings.gameplay.autoRetry !== 'off' && !isAuto && (
            <div className="mt-0.5 text-center text-[9.5px] font-bold text-rose-200 bg-rose-500/25 rounded py-0.5">
              RETRY: {settings.gameplay.autoRetry.toUpperCase()}
            </div>
          )}
        </div>
      )}

      {/* AUTO Showcase Quick Section Jump Pill (bottom-left unobtrusive drawer) */}
      {isAuto && !paused && (
        <div className="absolute bottom-3 left-3 z-20 flex flex-col items-start gap-1.5">
          {showSectionJump && (
            <div className="bg-[#0f172a]/90 backdrop-blur-2xl border border-white/25 rounded-2xl p-2.5 shadow-2xl grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-w-[360px] sm:max-w-[460px]">
              {CHART_SECTIONS.map((sec) => {
                const active = hud.sectionNum === sec.num;
                return (
                  <button
                    key={sec.id}
                    onClick={() => {
                      soundEngine.playUiTone('click');
                      resetSession(sec.start, false);
                      setShowSectionJump(false);
                    }}
                    className={`text-left px-2.5 py-2 rounded-xl text-xs transition cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-amber-400/30 to-amber-500/20 text-amber-100 border border-amber-300/60 font-black shadow-sm'
                        : 'bg-white/5 hover:bg-white/15 text-white/85 border border-white/10'
                    }`}
                  >
                    <div className="font-mono flex items-center justify-between gap-1">
                      <span className="font-bold">{sec.num} {sec.labelZh}</span>
                      <span className={`text-[10px] px-1 rounded ${active ? 'bg-amber-400/40 text-amber-100' : 'bg-white/15 text-sky-200'}`}>
                        {sec.maxFingers}K
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setShowSectionJump((v) => !v)}
              className="px-3.5 py-1.5 rounded-full bg-[#0f172a]/80 hover:bg-[#0f172a]/95 backdrop-blur-md border border-white/25 text-xs text-white flex items-center gap-2 transition cursor-pointer shadow-md"
            >
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0" />
              <span className="font-mono tabular-nums">{formatTime(hud.time)} / 3:22</span>
              <span className="text-white/60">·</span>
              <span className="font-bold text-amber-200">{hud.sectionNum} {hud.sectionZh}</span>
            </button>
            <button
              onClick={() => {
                setIsAuto(false);
                setShowSectionJump(false);
                soundEngine.playUiTone('click');
              }}
              className="px-3 py-1.5 rounded-full bg-sky-500/30 hover:bg-sky-500/50 backdrop-blur-md border border-sky-300/40 text-xs font-bold text-sky-100 transition cursor-pointer shadow-sm"
            >
              切回亲自手打
            </button>
          </div>
        </div>
      )}

      {/* Subtle Lead-in Opening Cue */}
      {hud.leadCountdown && !paused && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="text-center -mt-20">
            <p className="font-serif italic text-amber-200/90 text-sm sm:text-base tracking-[0.28em]">
              {startSecObj.num} · {startSecObj.name}
            </p>
            <p className="font-display font-extrabold text-3xl sm:text-5xl tracking-[0.18em] text-white drop-shadow-[0_2px_12px_rgba(15,23,42,0.8)] mt-1">
              {hud.leadCountdown}
            </p>
          </div>
        </div>
      )}

      {/* Audio autoplay unlock banner if needed */}
      {audioError && !paused && (
        <button
          onClick={() => {
            soundEngine.unlock();
            audioRef.current?.play().then(() => setAudioError(null)).catch(() => {});
          }}
          className="absolute bottom-4 right-4 z-30 px-3.5 py-2 rounded-full bg-amber-400 text-slate-950 text-xs font-bold shadow-xl cursor-pointer"
        >
          ♪ {audioError}
        </button>
      )}

      {/* Resume 3-2-1 Countdown Overlay */}
      {resumeCount !== null && (
        <div className="absolute inset-0 z-40 bg-[#0b1324]/45 backdrop-blur-sm flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-7xl sm:text-8xl font-display font-black text-white tabular-nums drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)]">
              {resumeCount}
            </div>
            <p className="mt-2 text-xs font-mono tracking-[0.25em] text-amber-200/90">PLACE FINGERS READY</p>
          </div>
        </div>
      )}

      {/* Refined Recital-Paper Frosted Pause Menu (NOT cyberpunk!) */}
      {paused && resumeCount === null && (
        <div className="absolute inset-0 z-40 bg-[#0f172a]/52 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#F8F6F1]/95 text-[#172033] border border-white shadow-[0_24px_64px_rgba(15,23,42,0.45)] p-6">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5">
              <div>
                <p className="font-serif italic text-xs tracking-[0.2em] text-amber-700">INTERMISSION</p>
                <h2 className="text-xl font-black tracking-tight mt-0.5">{SONG_META.title}</h2>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-[#7C3AED] to-[#DB2777] text-white">
                APPEND 31
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 my-4 text-center">
              <div className="rounded-xl bg-white/80 border border-slate-200/70 py-2">
                <div className="text-[10px] text-slate-500 font-mono">PROGRESS</div>
                <div className="text-sm font-bold font-mono tabular-nums mt-0.5">{formatTime(hud.time)}</div>
              </div>
              <div className="rounded-xl bg-white/80 border border-slate-200/70 py-2">
                <div className="text-[10px] text-slate-500 font-mono">ACCURACY</div>
                <div className="text-sm font-bold font-mono tabular-nums mt-0.5">{hud.accuracy.toFixed(1)}%</div>
              </div>
              <div className="rounded-xl bg-white/80 border border-slate-200/70 py-2">
                <div className="text-[10px] text-slate-500 font-mono">COMBO</div>
                <div className="text-sm font-bold font-mono tabular-nums mt-0.5">{hud.combo}</div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={handleResume}
                className="w-full py-3 rounded-2xl bg-[#172033] hover:bg-[#23304d] text-white font-bold text-sm tracking-wide shadow-md transition cursor-pointer"
              >
                继续演奏 · RESUME
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    soundEngine.playUiTone('start');
                    resetSession(startSecObj.start, true);
                  }}
                  className="py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-xs transition cursor-pointer"
                >
                  重新开始
                </button>
                <button
                  onClick={() => {
                    soundEngine.playUiTone('click');
                    onOpenSettings();
                  }}
                  className="py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-xs transition cursor-pointer"
                >
                  调音与设置
                </button>
              </div>
              <button
                onClick={() => {
                  soundEngine.playUiTone('click');
                  setIsAuto((v) => !v);
                }}
                className={`w-full py-2.5 rounded-2xl border text-xs font-semibold transition cursor-pointer ${
                  isAuto
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-sky-50 border-sky-200 text-sky-900'
                }`}
              >
                {isAuto ? '当前：AUTO 6指演示（点击切回手打）' : '切换为 AUTO 6指自动演示'}
              </button>
              <button
                onClick={() => {
                  soundEngine.stopHoldLoop();
                  soundEngine.playUiTone('click');
                  onExit();
                }}
                className="w-full py-2 rounded-2xl text-slate-500 hover:text-rose-600 text-xs font-medium transition cursor-pointer mt-0.5"
              >
                返回演出大厅
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Keep a single stable DOM tree so switching between full-screen and 19.5:9 mobile frame
  // NEVER unmounts <canvas> or interrupts <audio> playback!
  return (
    <div
      className={
        usePhoneFrame
          ? 'fixed inset-0 bg-gradient-to-br from-[#EFECE4] via-[#E8EFF8] to-[#F6F1E7] flex flex-col items-center justify-center p-4 sm:p-7'
          : 'fixed inset-0'
      }
    >
      {usePhoneFrame && (
        <div className="mb-2.5 flex items-center gap-3 text-xs text-slate-600 font-mono">
          <span className="font-serif italic text-slate-800 text-sm">Mobile 6-Finger Preview</span>
          <span className="opacity-40">·</span>
          <span>19.5 : 9 Landscape</span>
          <button
            onClick={onToggleViewportFrame}
            className="px-2.5 py-0.5 rounded-full bg-white/80 hover:bg-white border border-slate-300 text-slate-800 font-sans text-xs font-medium shadow-xs cursor-pointer"
          >
            展开全屏观赏
          </button>
        </div>
      )}
      <div
        className={
          usePhoneFrame
            ? 'relative w-full max-w-[1040px] aspect-[19.5/9] max-h-[82vh] rounded-[36px] p-[11px] bg-gradient-to-b from-[#FAF8F4] via-[#D8DDE6] to-[#B7C0CE] shadow-[0_32px_90px_rgba(23,32,51,0.28),inset_0_1px_2px_rgba(255,255,255,0.9)]'
            : 'relative w-full h-full'
        }
      >
        {usePhoneFrame && (
          <div className="absolute left-[18px] top-1/2 -translate-y-1/2 w-[6px] h-[52px] rounded-full bg-slate-900/80 z-30 pointer-events-none" />
        )}
        <div
          className={
            usePhoneFrame
              ? 'w-full h-full rounded-[26px] overflow-hidden ring-1 ring-slate-900/20'
              : 'w-full h-full'
          }
        >
          {stageBody}
        </div>
        {usePhoneFrame && (
          <div className="absolute bottom-[17px] left-1/2 -translate-x-1/2 w-24 h-1 rounded-full bg-white/40 z-30 pointer-events-none" />
        )}
      </div>
      {usePhoneFrame && (
        <p className="mt-2.5 text-xs text-slate-500">
          电脑快捷键：<span className="font-mono text-slate-700">S D F J K L</span> 对应 6 指 · <span className="font-mono text-slate-700">W E R U I O / Space</span> Flick · <span className="font-mono text-slate-700">A</span> 切换 AUTO · <span className="font-mono text-slate-700">Esc</span> 暂停
        </p>
      )}
    </div>
  );
};
