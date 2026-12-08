export type StageThemeId = 'daybreak' | 'twilight' | 'midnight';
export type NoteSkinId = 'prism' | 'sekai' | 'honeycomb' | 'goldleaf' | 'crystal';
export type HitFxId = 'prism' | 'symphony' | 'petal' | 'ripple' | 'minimal';
export type JudgeLineStyleId = 'prism' | 'classic' | 'gold';
export type SoundPackId = 'prism' | 'sekai' | 'arcade' | 'piano' | 'velvet' | 'chip';
export type JudgeSystemId = 'pjsk' | 'ournotes';
export type LifeModeId = 'normal' | 'hard' | 'nofail';
export type ParticleQualityId = 'high' | 'medium' | 'low';
export type ViewportFrameMode = 'auto' | 'phone' | 'full';
export type JudgePosId = 'low' | 'mid' | 'high' | 'off';
export type ComboPosId = 'center' | 'top' | 'off';
export type FastLateModeId = 'off' | 'nonperfect' | 'all';
export type AutoRetryModeId = 'off' | 'fc' | 'ap';

export type JudgeGrade = 'pjust' | 'perfect' | 'great' | 'good' | 'bad' | 'miss';

export interface AudioSettings {
  pack: SoundPackId;
  masterVol: number;   // 0..1
  bgmVol: number;      // 0..1
  seVol: number;       // 0..1
  tapVol: number;      // 0..1.3
  critVol: number;     // 0..1.3
  flickVol: number;    // 0..1.3
  traceVol: number;    // 0..1.3
  tickVol: number;     // 0..1.3
  uiVol: number;       // 0..1
  holdLoop: boolean;
  brightnessDb: number; // -6..+6 dB
  pitchSemi: number;    // -4..+4 semitones
}

export interface VisualSettings {
  stageTheme: StageThemeId;
  dynamicBridgeBg: boolean; // auto crossfade into twilight hall during Bridge
  noteSkin: NoteSkinId;
  hitFx: HitFxId;
  judgeLineStyle: JudgeLineStyleId;
  particleQuality: ParticleQualityId;
  laneCover: number;      // 0..0.45 (Sudden+ upper lane cover 上隠条)
  bgBrightness: number;   // 0.2..1.0
  bgBlur: number;         // 0..14 px
  laneOpacity: number;    // 0.45..0.96
  laneDividerAlpha: number; // 0..1
  noteHeightScale: number; // 0.75..1.35
  fxScale: number;        // 0.6..1.4
  stageFx: boolean;       // spotlights, confetti rain in chorus, crash flashes
  simLines: boolean;      // simultaneous connector lines
  laneBeams: boolean;     // vertical touch/hit lane beams
  beatLines: boolean;     // horizontal measure bar lines
  screenPulse: boolean;   // subtle depth breathing on crashes
}

export interface AssistSettings {
  showFingerHints: boolean;    // L3 L2 L1 R1 R2 R3 guide tags on notes
  fingerColorRing: boolean;    // subtle left/right hand cue on chords
  showLyrics: boolean;         // floating translucent Japanese + Chinese lyrics
  fastLateMode: FastLateModeId;// off | nonperfect | all (shows ±ms inside PERFECT too!)
  judgePos: JudgePosId;        // low | mid | high | off
  comboPos: ComboPosId;        // center | top | off
  showJudgeCounter: boolean;   // live side breakdown panel (P / GR / GD / BD / MS + mean ms)
  showSyncMeter: boolean;      // live timing error bar under judge line
  showAutoFingers: boolean;    // virtual 6-finger glass halos during AUTO PLAY
  showLiveNps: boolean;        // miniature NPS & BPM telemetry badge
  viewportFrame: ViewportFrameMode; // desktop viewing mode: full or mobile frame
}

export interface GameplaySettings {
  noteSpeed: number;      // 6.0..12.0 (step 0.1)
  audioOffsetMs: number;  // -200..+200 ms (positive = audio later / delay notes)
  judgeSystem: JudgeSystemId;
  lifeMode: LifeModeId;
  autoRetry: AutoRetryModeId; // off | fc | ap (instant restart when FC/AP breaks!)
  playAssist: boolean;    // Our Notes-style Assist Mode (tap-flick & 5-finger friendly)
  mirror: boolean;
  playbackRate: number;   // 0.5..1.5
  startSectionId: string; // 'intro' or any section id for direct practice
  enableLoop: boolean;    // loop chosen section
}

export interface GameSettings {
  gameplay: GameplaySettings;
  audio: AudioSettings;
  visual: VisualSettings;
  assist: AssistSettings;
}

export interface TimingSample {
  time: number;
  deltaMs: number; // negative = FAST (early), positive = SLOW/LATE
  grade: JudgeGrade;
}

export interface SectionResult {
  id: string;
  num: string;
  name: string;
  total: number;
  perfect: number;
  great: number;
  other: number;
  miss: number;
}

export interface PlayResult {
  isAuto: boolean;
  isPractice: boolean;
  isAssist: boolean;
  failed: boolean;
  startSectionName: string;
  playbackRate: number;
  mirror: boolean;
  judgeSystem: JudgeSystemId;
  score: number;          // 0..1,000,000
  accuracy: number;       // 0..100
  maxCombo: number;
  totalNotes: number;
  counts: Record<JudgeGrade, number>;
  fastCount: number;
  lateCount: number;
  meanDeltaMs: number;
  stdDeltaMs: number;
  clearRank: 'AP' | 'FC' | 'CLEAR' | 'FAIL' | 'AUTO';
  letterGrade: 'S+' | 'S' | 'A' | 'B' | 'C' | 'D';
  samples: TimingSample[];
  sectionResults: SectionResult[];
  lifeRemaining: number;
  timestamp: number;
}

export interface BestRecord {
  score: number;
  accuracy: number;
  maxCombo: number;
  clearRank: PlayResult['clearRank'];
  letterGrade: PlayResult['letterGrade'];
  perfectTotal: number;
  playCount: number;
  updatedAt: number;
}

export const DEFAULT_SETTINGS: GameSettings = {
  gameplay: {
    noteSpeed: 10.2,
    audioOffsetMs: 0,
    judgeSystem: 'pjsk',
    lifeMode: 'normal',
    autoRetry: 'off',
    playAssist: false,
    mirror: false,
    playbackRate: 1.0,
    startSectionId: 'intro',
    enableLoop: false,
  },
  audio: {
    pack: 'prism',
    masterVol: 0.85,
    bgmVol: 0.82,
    seVol: 0.9,
    tapVol: 1.0,
    critVol: 1.08,
    flickVol: 1.02,
    traceVol: 0.85,
    tickVol: 0.65,
    uiVol: 0.6,
    holdLoop: true,
    brightnessDb: 0.5,
    pitchSemi: 0,
  },
  visual: {
    stageTheme: 'daybreak',
    dynamicBridgeBg: true,
    noteSkin: 'prism',
    hitFx: 'prism',
    judgeLineStyle: 'prism',
    particleQuality: 'high',
    laneCover: 0,
    bgBrightness: 0.72,
    bgBlur: 2,
    laneOpacity: 0.84,
    laneDividerAlpha: 0.45,
    noteHeightScale: 1.0,
    fxScale: 1.0,
    stageFx: true,
    simLines: true,
    laneBeams: true,
    beatLines: true,
    screenPulse: true,
  },
  assist: {
    showFingerHints: true,
    fingerColorRing: true,
    showLyrics: true,
    fastLateMode: 'nonperfect',
    judgePos: 'mid',
    comboPos: 'center',
    showJudgeCounter: true,
    showSyncMeter: true,
    showAutoFingers: true,
    showLiveNps: true,
    viewportFrame: 'auto',
  },
};

export interface SoundPackMeta {
  id: SoundPackId;
  name: string;
  nameZh: string;
  tagline: string;
  accent: string;
}

export const SOUND_PACKS: ReadonlyArray<SoundPackMeta> = [
  { id: 'prism',  name: 'Prism Glass',    nameZh: '棱镜玻璃', tagline: '清澈晶莹马林巴与风铃泛音（本曲推荐）', accent: '#2563EB' },
  { id: 'sekai',  name: 'SEKAI Classic',  nameZh: '世界清脆', tagline: '正统脆爽拍手复合打击与空气上扬 Flick', accent: '#0D9488' },
  { id: 'arcade', name: 'Justice Tactile',nameZh: '街机金轴', tagline: '紧致街机微动咔嗒，高速多押楼梯极清晰', accent: '#7C3AED' },
  { id: 'piano',  name: 'Grand Piano',    nameZh: '琴键共鸣', tagline: '柔暖木槌击弦与 F 大调微光泛音',         accent: '#D97706' },
  { id: 'velvet', name: 'Our Notes Soft', nameZh: '柔雾木击', tagline: '低疲劳温润木鱼与细沙锤，久打不累耳',    accent: '#E11D48' },
  { id: 'chip',   name: 'Chiptune Spark', nameZh: '像素星屑', tagline: '干净日系 8-bit 脉冲，呼应 Verse 2',     accent: '#0284C7' },
];
