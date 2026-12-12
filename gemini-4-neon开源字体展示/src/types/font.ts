export type FontLang = 'zh' | 'en' | 'jp' | 'world';

export type FontScript =
  | 'zh-Hans'
  | 'zh-Hant'
  | 'ja'
  | 'en'
  | 'ko'
  | 'ar'
  | 'he'
  | 'ru'
  | 'el'
  | 'hi'
  | 'th'
  | 'vi'
  | 'ta'
  | 'bn'
  | 'te'
  | 'kn'
  | 'ml'
  | 'gu'
  | 'pa'
  | 'or'
  | 'km'
  | 'am'
  | 'lo'
  | 'si'
  | 'ka'
  | 'hy'
  | 'adlam'
  | 'chr'
  | 'tifinagh'
  | 'iu'
  | 'syr'
  | 'nko'
  | 'tgl'
  | 'jav'
  | 'bug'
  | 'mong'
  | 'osage'
  | 'vai'
  | 'bamum'
  | 'tai';

export type ZhCategory =
  | '宋体 / 明体'
  | '黑体'
  | '楷体 / 仿宋'
  | '书法 / 手写'
  | '圆体'
  | '艺术 / 标题'
  | '像素 / 点阵'
  | '等宽 / 拼音';

export type EnCategory =
  | 'Serif'
  | 'Sans-Serif'
  | 'Display'
  | 'Monospace'
  | 'Script';

export type JpCategory =
  | 'Gothic / ゴシック'
  | 'Mincho / 明朝'
  | 'Rounded / 丸ゴシック'
  | 'Handwriting / 手書き'
  | 'Display / ディスプレイ'
  | 'Monospace / 等幅';

export type WorldCategory =
  | '手写 / Handwriting'
  | '艺术字 / Display'
  | '书法 / Calligraphy'
  | '装饰 / Decorative'
  | '传统 / Traditional'
  | '像素 / Pixel'
  | '稀有文字 / Rare Script';

export type FontCategory =
  | ZhCategory
  | EnCategory
  | JpCategory
  | WorldCategory;

export type LicenseFilter = 'all' | 'oss' | 'free';

export type ViewMode = 'list' | 'grid' | 'gallery';

export type ActiveTab = 'zh' | 'en' | 'jp' | 'world' | 'saved';

export type FontLoadStatus = 'idle' | 'loading' | 'loaded' | 'fallback';

export interface FontEntry {
  id: string;
  index: number;
  lang: FontLang;
  script: FontScript;
  name: string;
  englishName?: string;
  category: string;
  designer: string;
  license: string;
  /** true for standard open-source font licenses (OFL, IPA, MIT, GPL, OGDL, Apache) */
  isOpenSource: boolean;
  fontFamily: string;
  fontWeight: number;
  fontStyle?: 'normal' | 'italic';
  /** Fallback stack matching the visual classification */
  fallbackStack: 'serif' | 'sans-serif' | 'cursive' | 'monospace';
  /** Live WOFF2 webfont stylesheet URL (Google Fonts or jsDelivr) */
  cssUrl: string;
  /** Verified downloadable repository or official font page URL */
  downloadUrl: string;
  /** Short readable source name (e.g. GitHub, Google Fonts) */
  downloadSource: string;
  /** Original poem/verse composed specifically for this typeface */
  poem: string;
  /** Short poetic title shown in specimen inspection drawer */
  poemTitle: string;
  /** Optional concise design note for the specimen drawer */
  note: string;
  /** Per-font line-height override for scripts with stacked diacritics */
  lineHeight?: number;
  /** Per-font size scale override for very tall or very wide scripts */
  sizeScale?: number;
}

export const ZH_CATEGORIES: ZhCategory[] = [
  '宋体 / 明体',
  '黑体',
  '楷体 / 仿宋',
  '书法 / 手写',
  '圆体',
  '艺术 / 标题',
  '像素 / 点阵',
  '等宽 / 拼音',
];

export const EN_CATEGORIES: EnCategory[] = [
  'Serif',
  'Sans-Serif',
  'Display',
  'Monospace',
  'Script',
];

export const JP_CATEGORIES: JpCategory[] = [
  'Gothic / ゴシック',
  'Mincho / 明朝',
  'Rounded / 丸ゴシック',
  'Handwriting / 手書き',
  'Display / ディスプレイ',
  'Monospace / 等幅',
];

export const WORLD_CATEGORIES: WorldCategory[] = [
  '手写 / Handwriting',
  '艺术字 / Display',
  '书法 / Calligraphy',
  '装饰 / Decorative',
  '传统 / Traditional',
  '像素 / Pixel',
  '稀有文字 / Rare Script',
];

export const TAB_META: Record<
  Exclude<ActiveTab, 'saved'>,
  { label: string; sub: string }
> = {
  zh: { label: '中文', sub: 'Chinese' },
  en: { label: 'English', sub: '英文' },
  jp: { label: '日本語', sub: '日文' },
  world: { label: '其他语言', sub: 'World Scripts' },
};
