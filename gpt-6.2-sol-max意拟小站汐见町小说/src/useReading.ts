import { useEffect, useRef, useState } from 'react';
import { chapters, clamp, loadMark, saveMark, type ReadingMark } from './reader';

const mastBottom = () => document.getElementById('masthead')?.getBoundingClientRect().height ?? 68;
const readingLine = () => mastBottom() + 70;

export function placeMark(mark: ReadingMark) {
  const section = document.getElementById(chapters[mark.chapter].id);
  if (!section) return;
  if (mark.paragraph < 0) {
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
    return;
  }
  const paragraph = section.querySelector<HTMLElement>(`[data-paragraph="${mark.paragraph}"]`);
  if (!paragraph) return;
  const box = paragraph.getBoundingClientRect();
  window.scrollTo({ top: window.scrollY + box.top + box.height * mark.fraction - readingLine(), behavior: 'instant' });
}

export function useReading() {
  const [resume, setResume] = useState(loadMark);
  const latest = useRef<ReadingMark | null>(resume);
  const [position, setPosition] = useState({ index: -1, progress: 0, onPaper: false });

  useEffect(() => {
    const cover = document.getElementById('cover');
    const ending = document.getElementById('ending');
    const sections = chapters.map(({ id }) => document.getElementById(id));
    const paragraphs = sections.map(section => Array.from(section?.querySelectorAll<HTMLElement>('[data-paragraph]') ?? []));
    if (!cover || !ending || !sections[0]) return;
    const first = sections[0];
    let frame = 0;
    let timer = 0;
    let dirty = false;

    const flush = () => {
      if (!latest.current || !dirty) return;
      saveMark(latest.current);
      dirty = false;
    };

    const update = () => {
      frame = 0;
      const line = readingLine();
      let index = -1;
      for (const [i, section] of sections.entries()) {
        if (section && section.getBoundingClientRect().top <= line) index = i;
      }
      const start = first.getBoundingClientRect().top;
      const finish = ending.getBoundingClientRect().top;
      const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2;
      const isEnd = finish <= line || (atBottom && finish < window.innerHeight);
      const progress = isEnd ? 100 : Math.min(99, Math.round(clamp((line - start) / Math.max(1, finish - start), 0, 1) * 100));
      const onPaper = cover.getBoundingClientRect().bottom < mastBottom() + 2;
      const displayIndex = isEnd ? chapters.length : index;
      setPosition(old => old.index === displayIndex && old.progress === progress && old.onPaper === onPaper ? old : { index: displayIndex, progress, onPaper });

      if (index < 0) {
        if (window.scrollY < 10) setResume(latest.current);
        return;
      }

      let mark: ReadingMark = { chapter: index, paragraph: -1, fraction: 0 };
      const nodes = paragraphs[index];
      // Paragraph-relative offsets survive font, width, and line-height changes.
      if (isEnd) mark = { chapter: index, paragraph: nodes.length - 1, fraction: 1 };
      else for (let i = nodes.length - 1; i >= 0; i--) {
        const rect = nodes[i].getBoundingClientRect();
        if (rect.top <= line) {
          mark = { chapter: index, paragraph: i, fraction: Math.round(clamp((line - rect.top) / Math.max(1, rect.height), 0, 1) * 1000) / 1000 };
          break;
        }
      }
      const last = latest.current;
      if (last?.chapter === mark.chapter && last.paragraph === mark.paragraph && last.fraction === mark.fraction) return;
      latest.current = mark;
      dirty = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(flush, 180);
    };

    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pagehide', flush);
    const reflow = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    const article = document.getElementById('manuscript');
    if (article) reflow?.observe(article);
    reflow?.observe(cover);
    schedule();
    return () => {
      flush();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pagehide', flush);
      reflow?.disconnect();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  return { resume, latest, position };
}