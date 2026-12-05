import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Mark } from '../content/annotations';
import { pad2 } from '../content/text';

/* ───────── reader context ───────── */
export interface ReaderApi {
  jump: (to: string, from?: number) => void;
  openXref: (m: Extract<Mark, { k: 'xref' }>, el: HTMLElement, from: number) => void;
  toast: (msg: string) => void;
}
export const ReaderCtx = createContext<ReaderApi>({ jump: () => {}, openXref: () => {}, toast: () => {} });
export const useReader = () => useContext(ReaderCtx);

/* ───────── in-view ───────── */
export function useInView<T extends Element>(threshold = 0.22) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/* ───────── shared filters（只含几何，不含颜色） ───────── */
export function Defs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        {/* 粗粝：给“物理实在”的线条一点手感与岩面的不规则 */}
        <filter id="f-rough" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="800">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="f-rough-strong" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="800">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* 颜料：像吹喷在岩面上的赭石粉末 */}
        <filter id="f-pigment" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="800">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="a" />
          <feComposite in="SourceGraphic" in2="a" operator="in" result="sp" />
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="5" result="n2" />
          <feDisplacementMap in="sp" in2="n2" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/* 箭头：手动绘制，以便跟随所在段落的配色（marker 不会继承局部 CSS 变量） */
export function Head({ x, y, a, cls = 'f-s', s = 6 }: { x: number; y: number; a: number; cls?: string; s?: number }) {
  return (
    <path
      d={`M0 0 L${-s * 1.5} ${-s * 0.62} L${-s * 1.15} 0 L${-s * 1.5} ${s * 0.62} Z`}
      transform={`translate(${x} ${y}) rotate(${a})`}
      className={cls}
    />
  );
}

/* 文字底衬：让标签压在线条之上仍可读 */
export function Label({
  x, y, children, cls = '', size = 12, anchor = 'middle', w, weight,
}: {
  x: number; y: number; children: ReactNode; cls?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; w?: number; weight?: number;
}) {
  const width = w ?? 0;
  const rx = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  return (
    <g>
      {width > 0 && <rect x={rx - 3} y={y - size * 0.95} width={width + 6} height={size * 1.32} className="f-g" />}
      <text x={x} y={y} fontSize={size} textAnchor={anchor} className={cls} fontWeight={weight}>
        {children}
      </text>
    </g>
  );
}

/* ───────── figure wrapper ───────── */
export function Fig({
  no, title, refs, caption, children, wide, className = '',
}: {
  no: number; title: string; refs?: number[]; caption?: ReactNode; children: ReactNode; wide?: boolean; className?: string;
}) {
  const [ref, inView] = useInView<HTMLElement>();
  const { jump } = useReader();
  return (
    <figure ref={ref} className={`fig ed ${wide ? 'fig-wide' : ''} ${inView ? 'in' : ''} ${className}`}>
      <div className="fig-head">
        <span className="fig-title">{title}</span>
        <span className="fig-no">图 {pad2(no)}</span>
      </div>
      {children}
      {(caption || refs) && (
        <figcaption>
          {caption}
          {refs && (
            <span className="refs">
              {refs.map((r) => (
                <button key={r} onClick={() => jump('p' + pad2(r))} aria-label={`跳至第 ${r} 段`}>
                  ¶{pad2(r)}
                </button>
              ))}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
