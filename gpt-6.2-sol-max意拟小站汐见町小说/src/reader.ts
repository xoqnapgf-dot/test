import manuscript from './story.md?raw';

export const title = '潮到第七阶';
const chapterNumbers = ['一', '二', '三', '四', '五', '六'];

export const chapters = manuscript.trim().split(/^## /m).slice(1).map((entry, index) => {
  const [heading, ...paragraphs] = entry.trim().split(/\n\s*\n/);
  return {
    id: `chapter-${index + 1}`,
    title: heading,
    number: String(index + 1).padStart(2, '0'),
    label: `第${chapterNumbers[index]}章`,
    paragraphs,
  };
});

export const words = chapters.reduce((sum, chapter) => sum + (chapter.paragraphs.join('').match(/\p{Script=Han}/gu)?.length ?? 0), 0);
export const minutes = Math.round(words / 300);

const settingsKey = 'shiomi.reader.settings.1';
const markKey = 'shiomi.reader.position.1';

export const sizes = [17, 19, 21, 23, 25];
export type Settings = { size: number; spacing: 'open' | 'close'; tone: 'paper' | 'night' };
export type ReadingMark = { chapter: number; paragraph: number; fraction: number };
export const defaults: Settings = { size: 1, spacing: 'open', tone: 'paper' };
export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

function load<T>(key: string): Partial<T> | null {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; }
}

function save<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private or restricted browsing. */ }
}

export function loadSettings(): Settings {
  const data = load<Settings>(settingsKey);
  return {
    size: typeof data?.size === 'number' && Number.isInteger(data.size) ? clamp(data.size, 0, sizes.length - 1) : defaults.size,
    spacing: data?.spacing === 'close' ? 'close' : 'open',
    tone: data?.tone === 'night' ? 'night' : 'paper',
  };
}

export const saveSettings = (value: Settings) => save(settingsKey, value);

export function loadMark(): ReadingMark | null {
  const data = load<ReadingMark>(markKey);
  if (typeof data?.chapter !== 'number' || !Number.isInteger(data.chapter) || !chapters[data.chapter]) return null;
  if (typeof data.paragraph !== 'number' || !Number.isInteger(data.paragraph) || data.paragraph < -1 || data.paragraph >= chapters[data.chapter].paragraphs.length) return null;
  return {
    chapter: data.chapter,
    paragraph: data.paragraph,
    fraction: typeof data.fraction === 'number' && Number.isFinite(data.fraction) ? clamp(data.fraction, 0, 1) : 0,
  };
}

export const saveMark = (value: ReadingMark) => save(markKey, value);

export function downloadText() {
  const text = manuscript.replace(/^# /, '').replace(/^## /gm, '');
  const link = document.createElement('a');
  link.href = `data:text/plain;charset=utf-8,${encodeURIComponent('\uFEFF' + text)}`;
  link.download = 'chao-dao-di-qi-jie.txt';
  document.body.append(link);
  link.click();
  link.remove();
}