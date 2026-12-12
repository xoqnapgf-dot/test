import { FontScript } from '../types/font';

export interface ScriptMeta {
  /** Native language label shown in the UI */
  native: string;
  /** English/Chinese gloss */
  label: string;
  direction: 'ltr' | 'rtl';
  /** Relative specimen size multiplier (complex scripts render tall) */
  sizeScale: number;
  lineHeight: number;
  letterSpacing: string;
  /** Alphabet strip shown in the detail drawer */
  alphabet: string;
  /** Accent hue used for badges and specimen tints */
  hue: string;
}

const M = (meta: Partial<ScriptMeta> & { native: string; label: string }) => ({
  direction: 'ltr' as const,
  sizeScale: 1,
  lineHeight: 1.5,
  letterSpacing: 'normal',
  alphabet: '',
  hue: 'var(--seal)',
  ...meta,
});

export const SCRIPT_META: Record<FontScript, ScriptMeta> = {
  'zh-Hans': M({ native: '简体中文', label: 'Simplified Chinese', lineHeight: 1.55, letterSpacing: '0.03em', alphabet: '山 水 风 月 花 鸟 Aa 12', hue: '#b5332a' }),
  'zh-Hant': M({ native: '繁體中文', label: 'Traditional Chinese', lineHeight: 1.55, letterSpacing: '0.03em', alphabet: '漢 字 字 形 山 水 風 月 Aa 12', hue: '#a8452a' }),
  ja: M({ native: '日本語', label: 'Japanese', lineHeight: 1.6, letterSpacing: '0.02em', alphabet: 'あ い う か 山 川 花 月 Aa 12', hue: '#8d3f5a' }),
  en: M({ native: 'English', label: 'Latin', lineHeight: 1.42, alphabet: 'Aa Bb Gg Qq Rr 0123', hue: '#2d6a4f' }),
  ko: M({ native: '한국어', label: 'Korean', lineHeight: 1.78, letterSpacing: '0.01em', alphabet: '가 나 다 라 마 바 사 아 자 Aa', hue: '#3a5fa8' }),
  ar: M({ native: 'العربية', label: 'Arabic', direction: 'rtl', sizeScale: 0.92, lineHeight: 1.85, alphabet: 'ا ب ت ث ج ح خ د ذ ر ز س ش', hue: '#8a5a19' }),
  he: M({ native: 'עברית', label: 'Hebrew', direction: 'rtl', lineHeight: 1.62, alphabet: 'א ב ג ד ה ו ז ח ט י', hue: '#4a5aa8' }),
  ru: M({ native: 'Русский', label: 'Cyrillic', lineHeight: 1.5, alphabet: 'А Б В Г Д Ж З И К Л М Н', hue: '#a3323a' }),
  el: M({ native: 'Ελληνικά', label: 'Greek', lineHeight: 1.5, alphabet: 'Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ', hue: '#2f6b8f' }),
  hi: M({ native: 'हिन्दी', label: 'Devanagari', sizeScale: 0.9, lineHeight: 1.98, alphabet: 'अ आ इ ई उ ऊ ए ऐ ओ औ क ख', hue: '#b05a1f' }),
  th: M({ native: 'ไทย', label: 'Thai', sizeScale: 0.92, lineHeight: 2.1, alphabet: 'ก ข ค ง จ ฉ ช ซ ญ ฎ ฐ ฑ', hue: '#8f4fa8' }),
  vi: M({ native: 'Tiếng Việt', label: 'Vietnamese', lineHeight: 1.52, alphabet: 'Aa Ă â Â ê Ô ơ Ư ư Đ đ Ế ỗ', hue: '#1f7a5c' }),
  ta: M({ native: 'தமிழ்', label: 'Tamil', sizeScale: 0.9, lineHeight: 1.95, alphabet: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ', hue: '#a83a52' }),
  bn: M({ native: 'বাংলা', label: 'Bengali', sizeScale: 0.9, lineHeight: 1.98, alphabet: 'অ আ ই ঈ উ ঊ এ ঐ ও ঔ ক খ', hue: '#2f6b52' }),
  te: M({ native: 'తెలుగు', label: 'Telugu', sizeScale: 0.9, lineHeight: 1.98, alphabet: 'అ ఆ ఇ ఈ ఉ ఊ ఎ ఏ ఐ ఒ ఓ ఔ', hue: '#7a4a9a' }),
  kn: M({ native: 'ಕನ್ನಡ', label: 'Kannada', sizeScale: 0.9, lineHeight: 1.98, alphabet: 'ಅ ಆ ಇ ಈ ಉ ಊ ಎ ಏ ಐ ಒ ಓ ಔ', hue: '#9a5a2f' }),
  ml: M({ native: 'മലയാളം', label: 'Malayalam', sizeScale: 0.9, lineHeight: 1.98, alphabet: 'അ ആ ഇ ഈ ഉ ഊ എ ഏ ഐ ഒ ഓ ഔ', hue: '#3f7a5a' }),
  gu: M({ native: 'ગુજરાતી', label: 'Gujarati', sizeScale: 0.9, lineHeight: 1.98, alphabet: 'અ આ ઇ ઈ ઉ ઊ એ એ ઐ ઓ ઔ ક', hue: '#a8683a' }),
  pa: M({ native: 'ਪੰਜਾਬੀ', label: 'Gurmukhi', sizeScale: 0.9, lineHeight: 1.95, alphabet: 'ਅ ਆ ਇ ਈ ਉ ਊ ਏ ਐ ਓ ਔ ਕ ਖ', hue: '#4a6aa8' }),
  or: M({ native: 'ଓଡ଼ିଆ', label: 'Odia', sizeScale: 0.9, lineHeight: 1.98, alphabet: 'ଅ ଆ ଇ ଈ ଉ ଊ ଏ ଐ ଓ ଔ କ ଖ', hue: '#8a5aa8' }),
  km: M({ native: 'ខ្មែរ', label: 'Khmer', sizeScale: 0.86, lineHeight: 2.25, alphabet: 'ក ខ គ ឃ ង ច ឆ ជ ឈ ញ ដ ឋ', hue: '#a8452a' }),
  am: M({ native: 'አማርኛ', label: 'Ethiopic', sizeScale: 0.9, lineHeight: 1.8, alphabet: 'ሀ ሁ ሂ ሃ ሄ ህ ሆ ለ ሉ ሊ ላ ሌ', hue: '#2f7a52' }),
  lo: M({ native: 'ລາວ', label: 'Lao', sizeScale: 0.92, lineHeight: 2.05, alphabet: 'ກ ຂ ຄ ງ ຈ ສ ຊ ຍ ດ ຕ ຖ ທ', hue: '#3a7a6a' }),
  si: M({ native: 'සිංහල', label: 'Sinhala', sizeScale: 0.9, lineHeight: 2.0, alphabet: 'අ ආ ඇ ඉ ඊ උ ඌ ඍ එ ඔ ක ග', hue: '#7a5a2f' }),
  ka: M({ native: 'ქართული', label: 'Georgian', lineHeight: 1.55, alphabet: 'ა ბ გ დ ე ვ ზ თ ი კ ლ მ', hue: '#a8324a' }),
  hy: M({ native: 'հայերեն', label: 'Armenian', lineHeight: 1.55, alphabet: 'Ա Բ Գ Դ Ե Զ Է Ը Թ Ժ Ի Լ', hue: '#4a5aa8' }),
  adlam: M({ native: '𞤢𞤁𞤂𞤢𞤥', label: 'ADLaM', lineHeight: 1.8, alphabet: '𞤀 𞤁 𞤂 𞤃 𞤄 𞤅 𞤆 𞤇 𞤈 𞤉', hue: '#2f5a8a' }),
  chr: M({ native: 'ᏣᎳᎩ', label: 'Cherokee', lineHeight: 1.75, alphabet: 'Ꭰ Ꭱ Ꭲ Ꭳ Ꭴ Ꭵ Ꭶ Ꭷ Ꭸ Ꭹ Ꭺ Ꭻ', hue: '#8a6a1f' }),
  tifinagh: M({ native: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', label: 'Tifinagh', lineHeight: 1.85, alphabet: 'ⴰ ⴱ ⴳ ⴴ ⴵ ⶀ ⴷ ⴹ ⴻ ⴼ ⴽ ⴾ', hue: '#3a5a7a' }),
  iu: M({ native: 'ᐃᓄᒃᑎᑐᑦ', label: 'Canadian Syllabics', lineHeight: 1.8, alphabet: 'ᐁ ᐃ ᐅ ᐊ ᐄ ᐆ ᐋ ᐏ ᐓ ᐕ ᐘ ᐚ', hue: '#2f6b8f' }),
  syr: M({ native: 'ܣܘܪܝܝܐ', label: 'Syriac', direction: 'rtl', lineHeight: 1.95, alphabet: 'ܐ ܒ ܓ ܕ ܗ ܘ ܙ ܚ ܛ ܝ ܟ ܠ', hue: '#8a4a3a' }),
  nko: M({ native: 'ߒߞߏ', label: "N'Ko", direction: 'rtl', lineHeight: 1.9, alphabet: 'ߊ ߋ ߌ ߍ ߎ ߏ ߐ ߑ ߒ ߓ ߔ ߕ', hue: '#2f5a3a' }),
  tgl: M({ native: 'ᜊᜌ᜔ᜊᜌᜒᜈ᜔', label: 'Baybayin', lineHeight: 1.85, alphabet: 'ᜀ ᜁ ᜂ ᜃ ᜄ ᜅ ᜆ ᜇ ᜈ ᜉ ᜊ ᜋ', hue: '#a85a2f' }),
  jav: M({ native: 'ꦲꦏ꧀ꦱꦫ', label: 'Javanese', sizeScale: 0.92, lineHeight: 2.0, alphabet: 'ꦲ ꦤ ꦕ ꦫ ꦏ ꦝ ꦠ ꦱ ꦮ ꦭ ꦥ ꦝ', hue: '#5a4a8a' }),
  bug: M({ native: 'ᬅᬓ᭄ᬱᬭ', label: 'Balinese', sizeScale: 0.92, lineHeight: 2.0, alphabet: 'ᬅ ᬆ ᬇ ᬈ ᬉ ᬊ ᬋ ᬌ ᬏ ᬐ ᬓ ᬔ', hue: '#a83a5a' }),
  mong: M({ native: 'ᠮᠤᠨᠭᠭᠣᠯ', label: 'Mongolian', lineHeight: 2.0, alphabet: 'ᠠ ᠡ ᠢ ᠣ ᠤ ᠥ ᠦ ᠧ ᠨ ᠩ ᠬ ᠭ', hue: '#3a5a4a' }),
  osage: M({ native: '𐒻𐓟𐒻𐓤𐓣', label: 'Osage', lineHeight: 1.8, alphabet: '𐓀 𐓁 𐓂 𐓃 𐓄 𐓅 𐓆 𐓇 𐓈 𐓉 𐓊 𐓋', hue: '#6a5a2f' }),
  vai: M({ native: 'ꕙꔤ', label: 'Vai', lineHeight: 1.8, alphabet: 'ꕀ ꕁ ꕂ ꕃ ꕄ ꕅ ꕆ ꕇ ꕈ ꕉ ꕊ ꕋ', hue: '#2f6b5a' }),
  bamum: M({ native: 'ꚠꚛꚳ', label: 'Bamum', lineHeight: 1.8, alphabet: 'ꚠ ꚡ ꚢ ꚣ ꚤ ꚥ ꚦ ꚧ ꚨ ꚩ ꚪ ꚫ', hue: '#8a5a3a' }),
  tai: M({ native: 'ᨴᩱ᩠ᨿ', label: 'Tai Tham', sizeScale: 0.9, lineHeight: 2.2, alphabet: 'ᨠ ᨡ ᨢ ᨣ ᨤ ᨥ ᨦ ᨧ ᨨ ᨩ ᨪ ᨫ', hue: '#3a6a7a' }),
};

export function getScriptMeta(script: FontScript): ScriptMeta {
  return SCRIPT_META[script];
}
