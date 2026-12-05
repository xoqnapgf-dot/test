export const BPM = 120;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const INTRO = BAR * 2.5;
export const SCENE_LENGTH = BAR * 3;
export const OUTRO = BAR * 6;
export const FILM_LENGTH = INTRO + SCENE_LENGTH * 20 + OUTRO;
export const EXPORT_FPS = 30;

export interface SceneMeta {
  id: number;
  key: string;
  chinese: string;
  english: string;
  era: string;
  tint: string;
  ink: string;
}

export const SCENES: SceneMeta[] = [
  { id: 1, key: 'sahara', chinese: '撒哈拉岩画', english: 'SAHARAN ROCK ART', era: '约前 4000', tint: '#c38a55', ink: '#f2d5a6' },
  { id: 2, key: 'egypt', chinese: '埃及壁画', english: 'EGYPTIAN WALL PAINTING', era: '约前 1300', tint: '#cdbb79', ink: '#2b4d4a' },
  { id: 3, key: 'han', chinese: '汉画像石拓片', english: 'HAN STONE RUBBING', era: '约 100', tint: '#c8bc9e', ink: '#f4ecd8' },
  { id: 4, key: 'tang', chinese: '唐代白描', english: 'TANG LINE DRAWING', era: '约 750', tint: '#82715b', ink: '#29231d' },
  { id: 5, key: 'song', chinese: '宋代山水', english: 'SONG LANDSCAPE', era: '约 1000', tint: '#5d635a', ink: '#242b27' },
  { id: 6, key: 'qingming', chinese: '清明上河图', english: 'ALONG THE RIVER', era: '约 1100', tint: '#747b65', ink: '#323a32' },
  { id: 7, key: 'maya', chinese: '玛雅抄本', english: 'MAYA CODEX', era: '约 1200', tint: '#a85034', ink: '#32251d' },
  { id: 8, key: 'mughal', chinese: '莫卧儿细密画', english: 'MUGHAL MINIATURE', era: '约 1600', tint: '#dab36c', ink: '#37494c' },
  { id: 9, key: 'bada', chinese: '八大山人写意', english: 'BADA SHANREN', era: '约 1690', tint: '#a3463c', ink: '#2a2924' },
  { id: 10, key: 'wayang', chinese: '爪哇皮影戏', english: 'WAYANG KULIT', era: '约 1800', tint: '#b78b43', ink: '#2f2019' },
  { id: 11, key: 'ukiyo', chinese: '浮世绘', english: 'UKIYO-E / TOKAIDO', era: '1830s', tint: '#d7bf90', ink: '#182e45' },
  { id: 12, key: 'vangogh', chinese: '星月夜', english: 'THE STARRY NIGHT', era: '1889', tint: '#eac97b', ink: '#f3e5ad' },
  { id: 13, key: 'munch', chinese: '呐喊', english: 'THE SCREAM', era: '1893', tint: '#efa16b', ink: '#ffe1ba' },
  { id: 14, key: 'nosferatu', chinese: '诺斯费拉图', english: 'NOSFERATU', era: '1922', tint: '#c5baa3', ink: '#f0e9d7' },
  { id: 15, key: 'scope', chinese: '示波器矢量图', english: 'OSCILLOSCOPE', era: '1950s', tint: '#70f5a5', ink: '#b0ffc8' },
  { id: 16, key: 'pixel', chinese: '8-BIT 像素游戏', english: '8-BIT ARCADE', era: '1980s', tint: '#f8df81', ink: '#fff0c2' },
  { id: 17, key: 'chat', chinese: '早期聊天窗口', english: 'DESKTOP MESSENGER', era: '2000s', tint: '#9cd7cc', ink: '#23525a' },
  { id: 18, key: 'vapor', chinese: '蒸汽波', english: 'VAPORWAVE', era: '2010s', tint: '#fbc7e8', ink: '#fff1fb' },
  { id: 19, key: 'short', chinese: '竖屏短视频', english: 'VERTICAL VIDEO', era: '2020s', tint: '#d1e9ea', ink: '#ffffff' },
  { id: 20, key: 'code', chinese: '代码美学', english: 'THE CODE ERA', era: '2020s', tint: '#8ac8c5', ink: '#e6f6ec' },
];

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

export function locate(t: number) {
  const time = clamp(t, 0, FILM_LENGTH);
  if (time < INTRO) return { kind: 'intro' as const, index: -1, local: time };
  if (time >= INTRO + SCENE_LENGTH * SCENES.length) {
    return { kind: 'outro' as const, index: SCENES.length, local: time - INTRO - SCENE_LENGTH * SCENES.length };
  }
  const filmScene = time - INTRO;
  const index = Math.floor(filmScene / SCENE_LENGTH);
  return { kind: 'scene' as const, index, local: filmScene - index * SCENE_LENGTH };
}

export function clock(t: number) {
  const seconds = Math.floor(clamp(t, 0, FILM_LENGTH));
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}