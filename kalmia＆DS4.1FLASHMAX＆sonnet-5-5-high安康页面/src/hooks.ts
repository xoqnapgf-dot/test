import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { sectionOfBlock } from './content/structure';

export type Theme = 'dark' | 'light';
export const FS_SIZES = [15, 16, 17, 18.5, 20, 22];
export const FS_LABELS = ['特小', '小', '标准', '大', '特大', '巨大'];

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    (document.documentElement.getAttribute('data-theme') as Theme) || 'dark',
  );
  const ref = useRef<Theme>(theme);
  ref.current = theme;

  const toggle = useCallback((origin?: { x: number; y: number }) => {
    const next: Theme = ref.current === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('ankang-theme', next); } catch { /* ignore */ }
      ref.current = next;
      setTheme(next);
    };
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    if (!doc.startViewTransition || reduced) { apply(); return; }
    let x = origin?.x, y = origin?.y;
    if (x === undefined || y === undefined) {
      const el = document.querySelector('[data-theme-toggle]');
      const r = el?.getBoundingClientRect();
      x = r ? r.left + r.width / 2 : window.innerWidth - 80;
      y = r ? r.top + r.height / 2 : 28;
    }
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add('theme-switching');
    const vt = doc.startViewTransition(() => { flushSync(apply); });
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => { /* ignore */ });
    vt.finished.finally(() => root.classList.remove('theme-switching'));
  }, []);
  return { theme, toggle };
}

export function useFontSize() {
  const [idx, setIdx] = useState<number>(() => {
    try {
      const v = parseInt(localStorage.getItem('ankang-fs') || '2', 10);
      return isNaN(v) || v < 0 || v > 5 ? 2 : v;
    } catch { return 2; }
  });
  useEffect(() => {
    document.documentElement.style.setProperty('--reader-size', FS_SIZES[idx] + 'px');
    try { localStorage.setItem('ankang-fs', String(idx)); } catch { /* ignore */ }
  }, [idx]);
  const inc = useCallback(() => setIdx((i) => Math.min(5, i + 1)), []);
  const dec = useCallback(() => setIdx((i) => Math.max(0, i - 1)), []);
  return { idx, inc, dec };
}

/* global scroll-reveal: observes every .rv element, adds .rv-in once visible */
export function useRevealObserver() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('rv-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
    );
    const scan = () => document.querySelectorAll('.rv:not(.rv-in)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}

/* reading progress 0..1 */
export function useProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        setP(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return p;
}

/* scrollspy over section ids */
export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? '');
  const idsRef = useRef(ids);
  idsRef.current = ids;
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const probe = window.innerHeight * 0.32;
        let cur = idsRef.current[0] ?? '';
        for (const id of idsRef.current) {
          const el = document.getElementById(id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= probe) cur = id;
        }
        setActive(cur);
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return active;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 72;
  window.scrollTo({ top: y, behavior: 'smooth' });
}

/* ---------------- continuation of reading ---------------- */
const POS_KEY = 'ankang-pos';

export interface SavedPos { y: number; id: string; p: number; t: number }

export function readLastPos(): SavedPos | null {
  try {
    const raw = localStorage.getItem(POS_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as SavedPos;
    if (!o || typeof o.y !== 'number' || typeof o.p !== 'number') return null;
    if (o.y < 800) return null;
    return o;
  } catch { return null; }
}

export function useSavePosition(activeId: string) {
  const idRef = useRef(activeId);
  idRef.current = activeId;
  useEffect(() => {
    let timer = 0;
    const save = () => {
      const y = window.scrollY;
      if (y < window.innerHeight * 0.6) return;
      const h = document.documentElement;
      const p = y / Math.max(1, h.scrollHeight - h.clientHeight);
      try {
        localStorage.setItem(POS_KEY, JSON.stringify({ y, id: idRef.current, p, t: Date.now() }));
      } catch { /* ignore */ }
    };
    const on = () => { window.clearTimeout(timer); timer = window.setTimeout(save, 700); };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); window.clearTimeout(timer); };
  }, []);
}

export function clearLastPos() {
  try { localStorage.removeItem(POS_KEY); } catch { /* ignore */ }
}

/** Jump to a source block; falls back to its section, then flashes a highlight. */
export function jumpToBlock(idx: number) {
  const sec = sectionOfBlock(idx);
  const el = document.querySelector<HTMLElement>(`[data-idx="${idx}"]`);
  if (!el) {
    if (sec) scrollToId(sec.id);
    return;
  }
  el.classList.add('rv-in');
  const y = el.getBoundingClientRect().top + window.scrollY - 92;
  window.scrollTo({ top: Math.max(0, y), behavior: 'instant' as ScrollBehavior });
  el.classList.add('flash-target');
  window.setTimeout(() => el.classList.remove('flash-target'), 2800);
}

/* ---------------- focus reading ---------------- */
export function useFocusMode() {
  const [on, setOn] = useState<boolean>(() => {
    try { return localStorage.getItem('ankang-focus') === '1'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.classList.toggle('focus-mode', on);
    try { localStorage.setItem('ankang-focus', on ? '1' : '0'); } catch { /* ignore */ }
  }, [on]);
  return { focus: on, toggleFocus: () => setOn((v) => !v) };
}

/* ---------------- keyboard shortcuts ---------------- */
export function useShortcuts(map: Record<string, () => void>) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    const isTyping = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };
    const on = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); ref.current['search']?.(); return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === '/' || k === 'k') { e.preventDefault(); ref.current['search']?.(); }
      else if (k === 'f') { e.preventDefault(); ref.current['focus']?.(); }
      else if (k === 't') { ref.current['theme']?.(); }
      else if (k === 'escape') { ref.current['escape']?.(); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); ref.current['inc']?.(); }
      else if (e.key === '-' || e.key === '_') { e.preventDefault(); ref.current['dec']?.(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
}


/* ---------------- pointer-driven light: lantern + card glare ---------------- */
export function usePointerLight() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;
    const root = document.documentElement;
    let raf = 0;
    let last: PointerEvent | null = null;
    const frame = () => {
      raf = 0;
      const e = last;
      if (!e) return;
      root.style.setProperty('--mx', e.clientX + 'px');
      root.style.setProperty('--my', e.clientY + 'px');
      const el = (e.target as HTMLElement | null)?.closest?.('.node-card, .plate, .stat-tile, .vs-col, .gate, .next-chapter') as HTMLElement | null;
      if (el) {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--px', e.clientX - r.left + 'px');
        el.style.setProperty('--py', e.clientY - r.top + 'px');
      }
    };
    const on = (e: PointerEvent) => { last = e; if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener('pointermove', on, { passive: true });
    return () => { window.removeEventListener('pointermove', on); cancelAnimationFrame(raf); };
  }, []);
}

/* animate a number from 0 once its element is visible */
export function useCountUp(target: number, ms = 1100) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { setV(target); return; }
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / ms);
        setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [target, ms]);
  return { ref, v };
}
