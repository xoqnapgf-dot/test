import type { ChartId, PlatformId, DiffLevel } from '../data/chartsData';

export type SfxPackId = 'prism' | 'harp' | 'forge' | 'frost' | 'clockwork' | 'arcade';
export type NoteSkinId = 'soulforger' | 'sekai' | 'aurora' | 'ivory';
export type HitFxStyleId = 'festival' | 'axiom' | 'ember' | 'clean';
export type UiThemeId = 'salon' | 'forge' | 'bluebook';
export type PcFlickMode = 'hybrid' | 'tap-assist' | 'strict';
export type LyricsMode = 'stage' | 'compact' | 'off';

export interface SfxPackMeta {
  id: SfxPackId;
  name: string;
  en: string;
  tag: string;
  desc: string;
  accent: string;
}

export const SFX_PACKS: SfxPackMeta[] = [
  {
    id: 'prism',
    name: 'SEKAI 棱镜',
    en: 'Prism Classic',
    tag: '经典晶透',
    desc: '高解析水晶击锤、丝滑风切滑键与 B♭ 调金钟重音',
    accent: '#8CDFFF',
  },
  {
    id: 'harp',
    name: '古董钢琴竖琴',
    en: 'Deemo Chamber',
    tag: '剧场诗意',
    desc: '仿 DEEMO 沙龙钢琴弱音击弦与竖琴泛音，与原曲无缝融合',
    accent: '#E8CFA0',
  },
  {
    id: 'forge',
    name: '伦敦铸铁钟',
    en: 'Iron Foundry',
    tag: 'Marx 主题',
    desc: '沉稳锻铁敲击、煤气蒸汽嘶鸣 Flick 与大教堂青铜洪钟',
    accent: '#E26A4A',
  },
  {
    id: 'frost',
    name: '彼得堡冰琴',
    en: 'Frost Celesta',
    tag: 'Dmitri 主题',
    desc: '冷冽钢片琴与玻璃琴晶鸣、冰刃切线滑音与清澈八度泛音',
    accent: '#5CC0F5',
  },
  {
    id: 'clockwork',
    name: '怀表与铅字',
    en: 'Clockwork Press',
    tag: '机械手稿',
    desc: '19 世纪铅字印刷机击锤、擒纵轮滴答与黄铜拉杆拨动',
    accent: '#D8B468',
  },
  {
    id: 'arcade',
    name: '原木鼓边',
    en: 'Crisp Rimshot',
    tag: '高难竞技',
    desc: '极短瞬态鼓边与响板，LV.29 高密度十六分交互最清晰',
    accent: '#F0AE5B',
  },
];

export interface UiThemeMeta {
  id: UiThemeId;
  name: string;
  subtitle: string;
  accent: string;
  secondary: string;
  surface: string;
}

export const UI_THEMES: UiThemeMeta[] = [
  {
    id: 'salon',
    name: '歌剧暮金',
    subtitle: '暗胡桃木 · 烫金羊皮 · 暖雾',
    accent: '#E3C27A',
    secondary: '#7EC4E8',
    surface: '#16120F',
  },
  {
    id: 'forge',
    name: '伦敦炉火',
    subtitle: '酒红天鹅绒 · 煤气琥珀 · 锻铜',
    accent: '#E68A5C',
    secondary: '#E5C37A',
    surface: '#1A100F',
  },
  {
    id: 'bluebook',
    name: '彼得堡蓝书',
    subtitle: '普鲁士靛蓝 · 月霜银 · 观星铜',
    accent: '#8DD0F5',
    secondary: '#DEC488',
    surface: '#0E151F',
  },
];

export interface NoteSkinMeta {
  id: NoteSkinId;
  name: string;
  tag: string;
  desc: string;
  swatches: [string, string, string, string];
}

export const NOTE_SKINS: NoteSkinMeta[] = [
  {
    id: 'soulforger',
    name: '铸魂典藏',
    tag: '专属',
    desc: '普鲁士蓝宝石 · 烫金浮雕 · 绯红蜡封 · 孔雀铜绿',
    swatches: ['#3EA8E8', '#E9BE56', '#DF4F56', '#2EC4A6'],
  },
  {
    id: 'sekai',
    name: 'SEKAI 棱镜',
    tag: '高辨识',
    desc: 'PJSK 经典天青 · 璀璨明黄 · 荧光玫粉 · 翡翠薄荷',
    swatches: ['#1EB2F5', '#F6C72E', '#FF4587', '#22D68E'],
  },
  {
    id: 'aurora',
    name: '极光琉璃',
    tag: '水晶折射',
    desc: '仿 Arcaea 冰透鸢尾蓝 · 圣光香槟金 · 蔷薇晶 · 碧玉',
    swatches: ['#6BA8FF', '#F7DC8C', '#F26CA7', '#5CE6D0'],
  },
  {
    id: 'ivory',
    name: '典雅象牙',
    tag: '古典护眼',
    desc: '仿 DEEMO 暖象牙白 · 古铜金 · 朱砂红 · 墨玉青',
    swatches: ['#EFE6D5', '#D9A74A', '#C94B43', '#4A9E8E'],
  },
];

export interface HitFxStyleMeta {
  id: HitFxStyleId;
  name: string;
  desc: string;
}

export const HIT_FX_STYLES: HitFxStyleMeta[] = [
  { id: 'festival', name: '盛典星爆', desc: '多层波纹 + 八芒星光柱 + 满屏缤纷晶屑（最华丽）' },
  { id: 'axiom', name: '公理符阵', desc: '几何星盘刻环 + 黄金比例切线 + 棱镜碎晶' },
  { id: 'ember', name: '炉火冰霜', desc: 'Marx 暖火星与 Dmitri 冰晶随乐章双色迸发' },
  { id: 'clean', name: '极简竞技', desc: '清透短瞬态光环，零遮挡专注 29 级读谱' },
];

export interface GameSettings {
  // Personalization theme
  uiTheme: UiThemeId;

  // Audio
  sfxPack: SfxPackId;
  bgmVolume: number;      // 0..1
  tapVolume: number;      // 0..1
  flickVolume: number;    // 0..1
  slideVolume: number;    // 0..1
  criticalVolume: number; // 0..1
  uiVolume: number;       // 0..1
  sfxPitch: number;       // -6..+6 semitones
  slideLoopEnabled: boolean;
  audioOffsetMs: number;  // -200..+200

  // Gameplay & Visual
  noteSpeed: number;        // 5.0..12.0
  noteScale: number;        // 0.8..1.25
  laneWidthScale: number;   // 0.85..1.15
  judgeLineOffset: number;  // -6..+6 (% of viewport height)
  bgBrightness: number;     // 0.15..0.92
  laneOpacity: number;      // 0.45..0.95
  noteSkin: NoteSkinId;
  hitFxStyle: HitFxStyleId;
  particleDensity: number;  // 0.3..1.6
  showSimLines: boolean;
  showGuideRibbons: boolean;
  showFastLate: boolean;
  showErrorBar: boolean;
  showKeyHints: boolean;
  showStageBalance: boolean;
  showSpotlights: boolean;
  showCutIns: boolean;
  lyricsMode: LyricsMode;
  mirrorMode: boolean;
  playbackRate: 0.75 | 1 | 1.25;
  noFail: boolean;

  // PC Controls
  pcKeys: [string, string, string, string, string, string];
  pcFlickMode: PcFlickMode;
  mouseHybridEnabled: boolean;
  mouseFlickSensitivity: number; // 0.6..1.8
}

export const KEY_PRESETS: { label: string; keys: [string, string, string, string, string, string] }[] = [
  { label: 'S D F · J K L', keys: ['KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'] },
  { label: 'A S D · J K L', keys: ['KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'KeyL'] },
  { label: 'D F G · H J K', keys: ['KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK'] },
  { label: 'Z X C · , . /', keys: ['KeyZ', 'KeyX', 'KeyC', 'Comma', 'Period', 'Slash'] },
];

export function formatKeyCode(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const map: Record<string, string> = {
    Comma: ',',
    Period: '.',
    Slash: '/',
    Semicolon: ';',
    Quote: "'",
    BracketLeft: '[',
    BracketRight: ']',
    Space: 'SPC',
  };
  return map[code] ?? code.slice(0, 3).toUpperCase();
}

export const DEFAULT_SETTINGS: GameSettings = {
  uiTheme: 'salon',

  sfxPack: 'prism',
  bgmVolume: 0.84,
  tapVolume: 0.78,
  flickVolume: 0.85,
  slideVolume: 0.66,
  criticalVolume: 0.90,
  uiVolume: 0.55,
  sfxPitch: 0,
  slideLoopEnabled: true,
  audioOffsetMs: 0,

  noteSpeed: 9.4,
  noteScale: 1.0,
  laneWidthScale: 1.0,
  judgeLineOffset: 0,
  bgBrightness: 0.50,
  laneOpacity: 0.76,
  noteSkin: 'soulforger',
  hitFxStyle: 'festival',
  particleDensity: 1.0,
  showSimLines: true,
  showGuideRibbons: true,
  showFastLate: true,
  showErrorBar: true,
  showKeyHints: true,
  showStageBalance: true,
  showSpotlights: true,
  showCutIns: true,
  lyricsMode: 'stage',
  mirrorMode: false,
  playbackRate: 1,
  noFail: false,

  pcKeys: ['KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'],
  pcFlickMode: 'hybrid',
  mouseHybridEnabled: true,
  mouseFlickSensitivity: 1.0,
};

export interface BestRecord {
  score: number;
  accuracy: number;
  maxCombo: number;
  rank: 'S' | 'A' | 'B' | 'C' | 'D';
  badge: 'AP' | 'FC' | 'CLEAR' | 'NONE';
  updatedAt: number;
}

export type RecordMap = Partial<Record<ChartId, BestRecord>>;

const SETTINGS_KEY = 'soulforger_pjsk_settings_v2';
const RECORDS_KEY = 'soulforger_pjsk_records_v1';

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      pcKeys:
        Array.isArray(parsed.pcKeys) && parsed.pcKeys.length === 6
          ? parsed.pcKeys
          : DEFAULT_SETTINGS.pcKeys,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore private quota
  }
}

export function loadRecords(): RecordMap {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveBestRecord(chartId: ChartId, next: BestRecord): RecordMap {
  const all = loadRecords();
  const prev = all[chartId];
  const badgeOrder = { NONE: 0, CLEAR: 1, FC: 2, AP: 3 };
  if (!prev) {
    all[chartId] = next;
  } else {
    all[chartId] = {
      score: Math.max(prev.score, next.score),
      accuracy: Math.max(prev.accuracy, next.accuracy),
      maxCombo: Math.max(prev.maxCombo, next.maxCombo),
      rank: next.score >= prev.score ? next.rank : prev.rank,
      badge: badgeOrder[next.badge] >= badgeOrder[prev.badge] ? next.badge : prev.badge,
      updatedAt: Date.now(),
    };
  }
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  return all;
}

export function detectDefaultPlatform(): PlatformId {
  if (typeof window === 'undefined') return 'pc';
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const narrow = window.innerWidth <= 900;
  return coarse || narrow ? 'mobile' : 'pc';
}

export function getChartId(platform: PlatformId, level: DiffLevel): ChartId {
  return `${platform}-${level}` as ChartId;
}
