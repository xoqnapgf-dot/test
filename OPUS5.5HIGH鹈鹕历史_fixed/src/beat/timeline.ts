// 节拍与时间轴：120 BPM，一拍 0.5 s，一小节 2 s
export const BPM = 120;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const INTRO = BAR * 2.5; // 5 s
export const SCENE_LEN = BAR * 3; // 6 s
export const N_SCENES = 20;
export const OUTRO_START = INTRO + SCENE_LEN * N_SCENES; // 125 s
export const OUTRO_LEN = BAR * 6; // 12 s
export const TOTAL = OUTRO_START + OUTRO_LEN; // 137 s

// 单位空间：高 1000，宽 16:9
export const W = 1000 * (16 / 9);
export const H = 1000;
// 过画框时鹈鹕所在的标准屏幕锚点（地面接触点）与比例
export const P0 = { x: 760, y: 800 };
export const K0 = 0.92;
export const WHEEL_R = 58;

export interface SceneMeta {
  key: string;
  zh: string;
  en: string;
  era: string;
  eraEn: string;
}

export const META: SceneMeta[] = [
  { key: 'sahara', zh: '撒哈拉岩画', en: "Saharan Rock Art · Tassili n'Ajjer", era: '约公元前 4000 年', eraEn: 'c. 4000 BCE' },
  { key: 'egypt', zh: '古埃及墓室壁画', en: 'Egyptian Tomb Painting', era: '约公元前 1300 年', eraEn: 'c. 1300 BCE' },
  { key: 'han', zh: '汉画像石拓片', en: 'Han Stone-Relief Rubbing', era: '约公元 100 年', eraEn: 'c. 100 CE' },
  { key: 'tang', zh: '唐代白描', en: 'Tang Baimiao · “Wu’s Sashes in the Wind”', era: '约 750 年', eraEn: 'c. 750' },
  { key: 'song', zh: '宋代山水', en: 'Song Monumental Landscape', era: '约 1000 年', eraEn: 'c. 1000' },
  { key: 'qingming', zh: '清明上河图', en: 'Along the River During Qingming', era: '约 1100 年', eraEn: 'c. 1100' },
  { key: 'maya', zh: '玛雅抄本', en: 'Maya Screenfold Codex', era: '约 1200 年', eraEn: 'c. 1200' },
  { key: 'mughal', zh: '莫卧儿细密画', en: 'Mughal Miniature', era: '约 1600 年', eraEn: 'c. 1600' },
  { key: 'bada', zh: '八大山人写意', en: 'Bada Shanren · Xieyi', era: '约 1690 年', eraEn: 'c. 1690' },
  { key: 'wayang', zh: '爪哇皮影戏', en: 'Wayang Kulit', era: '约 1800 年', eraEn: 'c. 1800' },
  { key: 'ukiyoe', zh: '浮世绘 · 东海道', en: 'Ukiyo-e · The Tōkaidō Road', era: '1830 年代', eraEn: '1830s' },
  { key: 'starry', zh: '星月夜', en: 'The Starry Night, after van Gogh', era: '1889 年', eraEn: '1889' },
  { key: 'scream', zh: '呐喊', en: 'The Scream, after Munch', era: '1893 年', eraEn: '1893' },
  { key: 'nosferatu', zh: '诺斯费拉图', en: 'Nosferatu · A Symphony of Horror', era: '1922 年', eraEn: '1922' },
  { key: 'scope', zh: '示波器矢量图', en: 'Oscilloscope Vector Art', era: '1950 年代', eraEn: '1950s' },
  { key: 'pixel', zh: '8-bit 像素游戏', en: '8-bit Platformer', era: '1980 年代', eraEn: '1980s' },
  { key: 'chat', zh: '早期聊天窗口', en: 'Early Instant Messenger', era: '2000 年代', eraEn: '2000s' },
  { key: 'vapor', zh: '蒸汽波', en: 'Vaporwave', era: '2010 年代', eraEn: '2010s' },
  { key: 'vertical', zh: '竖屏短视频', en: 'Vertical Short Video', era: '2020 年代', eraEn: '2020s' },
  { key: 'code', zh: '代码美学', en: 'Code Aesthetics · The LLM Era', era: '2020 年代', eraEn: '2020s' },
];

export const sceneStart = (i: number) => INTRO + i * SCENE_LEN;

export type Section = { kind: 'intro'; u: number } | { kind: 'scene'; i: number; u: number } | { kind: 'outro'; u: number };

export function sectionAt(t: number): Section {
  if (t < INTRO) return { kind: 'intro', u: t };
  if (t >= OUTRO_START) return { kind: 'outro', u: t - OUTRO_START };
  const i = Math.min(N_SCENES - 1, Math.floor((t - INTRO) / SCENE_LEN));
  return { kind: 'scene', i, u: t - sceneStart(i) };
}

export function sectionLabel(t: number) {
  const s = sectionAt(t);
  if (s.kind === 'intro') return { no: '序', zh: '绪论：一本正经地胡说', en: 'Prologue' };
  if (s.kind === 'outro') return { no: '终', zh: '新闻发布会', en: 'Press Conference' };
  const m = META[s.i];
  return { no: String(s.i + 1).padStart(2, '0'), zh: m.zh, en: m.en };
}

// 版块内部节拍位置
export const beatOf = (u: number) => Math.floor(u / BEAT);
export const barOf = (u: number) => Math.floor(u / BAR);
