import narration from '../data/narration.json';

export interface Word { t: number; d: number; w: string }
export interface Line { file: string; text: string; dur: number; words: Word[]; start: number; idx: number; scene: string }
export interface Scene { id: string; title: string; start: number; end: number; lines: Line[] }

const TITLES: Record<string, string> = {
  open: '序 · 天记账', moxu: '壹 · 墨序', laws: '贰 · 三律', pillars: '叁 · 四柱',
  map: '肆 · 中界账图', cities: '伍 · 十三京', beings: '陆 · 众生', levels: '柒 · 九阶',
  five: '捌 · 鉴真五问', eras: '玖 · 七账期', year: '拾 · 岁令', omens: '拾壹 · 异兆', end: '终 · 年结',
};
// extra breathing room per scene: [lead-in, tail]
const PAD: Record<string, [number, number]> = {
  open: [2.2, 6.5], moxu: [1.6, 2.4], laws: [1.4, 2.2], pillars: [1.4, 2.6], map: [2.0, 0.6],
  cities: [0.4, 2.4], beings: [1.4, 2.2], levels: [1.4, 2.4], five: [1.2, 3.2], eras: [1.4, 2.6],
  year: [1.4, 2.4], omens: [1.4, 2.2], end: [1.6, 12],
};
const GAP = 0.7;

let t = 0, idx = 0;
export const SCENES: Scene[] = (narration as { scene: string; lines: Omit<Line, 'start' | 'idx' | 'scene'>[] }[]).map((s) => {
  const [lead, tail] = PAD[s.scene] ?? [1.2, 2];
  const start = t;
  t += lead;
  const lines: Line[] = s.lines.map((l, i) => {
    const line = { ...l, start: t, idx: idx++, scene: s.scene };
    t += l.dur + (i < s.lines.length - 1 ? GAP : 0);
    return line;
  });
  t += tail;
  return { id: s.scene, title: TITLES[s.scene] ?? s.scene, start, end: t, lines };
});
export const TOTAL = t;
export const LINES: Line[] = SCENES.flatMap((s) => s.lines);

export function sceneAt(time: number) {
  for (let i = 0; i < SCENES.length; i++) if (time < SCENES[i].end) return i;
  return SCENES.length - 1;
}
export function lineAt(time: number): Line | null {
  for (const l of LINES) if (time >= l.start - 0.05 && time < l.start + l.dur + 0.5) return l;
  return null;
}
/** time (global) when the n-th occurrence of `word` substring is spoken in a scene line */
export function wordTime(line: Line, needle: string, nth = 0): number {
  let k = 0;
  for (const w of line.words) {
    if (w.w.includes(needle) || needle.includes(w.w) && w.w.length > 1 && needle.startsWith(w.w)) {
      if (k++ === nth) return line.start + w.t;
    }
  }
  // fallback: proportional by char position
  const pos = line.text.indexOf(needle);
  return line.start + (pos < 0 ? 0 : (pos / line.text.length) * line.dur);
}
