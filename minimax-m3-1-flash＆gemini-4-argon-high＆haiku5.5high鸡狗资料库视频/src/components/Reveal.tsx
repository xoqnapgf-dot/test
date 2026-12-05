import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { clock } from '../video/clock';
import { clamp, easeOutCubic, easeInOutCubic } from '../lib/ease';

/* ------------------------------------------------------------------ *
 * 场景上下文：把「章节起止时间」下发给场景内的所有动画元件。
 * ------------------------------------------------------------------ */
export const SceneCtx = createContext<{ start: number; end: number }>({ start: 0, end: 1 });

export const useScene = () => useContext(SceneCtx);

/* ------------------------------------------------------------------ *
 * useTick：订阅全局时钟，回调里直接改 DOM，避免 React 重渲染。
 * ------------------------------------------------------------------ */
export function useTick(fn: (t: number, dt: number) => void, deps: unknown[] = []) {
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => clock.on((t, dt) => cb.current(t, dt)), deps);
}

/** 场景是否处于激活区间（用 React state，变化次数很少） */
export function useActive(start: number, end: number) {
  const [active, setActive] = useState(false);
  const ref = useRef(false);
  useEffect(() => {
    const off = clock.on((t) => {
      const a = t >= start - 0.08 && t <= end + 0.08;
      if (a !== ref.current) {
        ref.current = a;
        setActive(a);
      }
    });
    return off;
  }, [start, end]);
  return active;
}

/* ------------------------------------------------------------------ *
 * 样式插值
 * ------------------------------------------------------------------ */
export type StyleSpec = Record<string, string | number>;

const NUM_RE = /-?[\d.]+/g;

function interp(a: string | number | undefined, b: string | number | undefined, p: number) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * p;
  if (typeof a === 'string' && typeof b === 'string') {
    const fa = a.match(NUM_RE);
    const fb = b.match(NUM_RE);
    const sameShape = a.replace(NUM_RE, '#') === b.replace(NUM_RE, '#');
    if (sameShape && fa && fb && fa.length === fb.length) {
      const out = fb.map((v, i) => {
        const av = parseFloat(fa[i]);
        const bv = parseFloat(v);
        const r = av + (bv - av) * p;
        return String(Math.round(r * 100) / 100);
      });
      return a.replace(NUM_RE, () => out.shift() as string);
    }
    return p < 0.5 ? a : b;
  }
  return p < 0.5 ? a : b;
}

function applyStyle(el: HTMLElement, spec: StyleSpec) {
  for (const k in spec) {
    const v = spec[k];
    if (v === undefined || v === null) continue;
    if (k === 'opacity') el.style.opacity = String(v);
    else if (k === 'transform') el.style.transform = String(v);
    else if (k === 'filter') el.style.filter = String(v);
    else if (k === 'letterSpacing') el.style.letterSpacing = String(v);
    else if (k === 'clipPath') el.style.clipPath = String(v);
    else if (k === 'width') el.style.width = String(v);
    else if (k === 'height') el.style.height = String(v);
    else if (k === 'backgroundSize') el.style.backgroundSize = String(v);
    else if (k === 'backgroundPosition') el.style.backgroundPosition = String(v);
    else if (k === 'color') el.style.color = String(v);
    else if (k === 'textShadow') el.style.textShadow = String(v);
    else if (k === 'boxShadow') el.style.boxShadow = String(v);
    else if (k === 'borderColor') el.style.borderColor = String(v);
    else el.style.setProperty(k, String(v));
  }
}

/* ------------------------------------------------------------------ *
 * Reveal —— 通用入场动画元件
 *   at    入场延迟（场景局部秒）
 *   dur   动画时长
 *   from  起始样式
 *   to    结束样式
 * ------------------------------------------------------------------ */
export function Reveal({
  at,
  dur = 0.9,
  from,
  to,
  ease = 'out',
  className,
  style,
  children,
  tag = 'div',
}: {
  at: number;
  dur?: number;
  from?: StyleSpec;
  to?: StyleSpec;
  ease?: 'out' | 'inout';
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  tag?: 'div' | 'span' | 'li';
}) {
  const ref = useRef<HTMLElement>(null);
  const { start } = useScene();
  const easeFn = ease === 'out' ? easeOutCubic : easeInOutCubic;

  useTick((t) => {
    const el = ref.current;
    if (!el) return;
    const local = t - start;
    const p = easeFn(clamp((local - at) / dur));
    if (p <= 0) {
      if (from) applyStyle(el, from);
      return;
    }
    const merged: StyleSpec = {};
    const keys = new Set([...Object.keys(from ?? {}), ...Object.keys(to ?? {})]);
    keys.forEach((k) => {
      const f = (from ?? {})[k];
      const tv = (to ?? {})[k];
      const v = interp(f, tv, p);
      if (v !== undefined) merged[k] = v;
    });
    applyStyle(el, merged);
  }, [at, dur, from, to, start, ease]);

  const Tag = tag as 'div';
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} style={style}>
      {children}
    </Tag>
  );
}
