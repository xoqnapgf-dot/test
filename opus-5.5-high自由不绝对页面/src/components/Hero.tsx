import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import InkFire from "./InkFire";
import Seal from "./Seal";
import type { Theme } from "../hooks";
import { TEXT } from "../content/text";

interface Props {
  theme: Theme;
}

type Pt = { x: number; y: number };

/** 交错配列（chiasmus）：自由·不·绝对 / 即·绝对·不·自由 */
function Chiasmus() {
  const wrap = useRef<HTMLDivElement | null>(null);
  const r1a = useRef<HTMLSpanElement | null>(null);
  const r1c = useRef<HTMLSpanElement | null>(null);
  const r2a = useRef<HTMLSpanElement | null>(null);
  const r2c = useRef<HTMLSpanElement | null>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; l1: [Pt, Pt]; l2: [Pt, Pt] } | null>(null);
  const [hover, setHover] = useState<"free" | "abs" | null>(null);

  const measure = useCallback(() => {
    const w = wrap.current;
    if (!w || !r1a.current || !r1c.current || !r2a.current || !r2c.current) return;
    const base = w.getBoundingClientRect();
    const b = (el: HTMLElement, edge: "bottom" | "top"): Pt => {
      const r = el.getBoundingClientRect();
      const inset = r.height * 0.1;
      return { x: r.left - base.left + r.width / 2, y: (edge === "bottom" ? r.bottom - inset : r.top + inset) - base.top };
    };
    setGeo({
      w: base.width,
      h: base.height,
      l1: [b(r1a.current, "bottom"), b(r2c.current, "top")],
      l2: [b(r1c.current, "bottom"), b(r2a.current, "top")],
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (wrap.current) ro?.observe(wrap.current);
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const len = (l: [Pt, Pt]) => Math.hypot(l[1].x - l[0].x, l[1].y - l[0].y);
  const cross = geo
    ? (() => {
        // 两线交点
        const [a, b] = geo.l1;
        const [c, d] = geo.l2;
        const den = (a.x - b.x) * (c.y - d.y) - (a.y - b.y) * (c.x - d.x);
        if (Math.abs(den) < 1e-6) return null;
        const t = ((a.x - c.x) * (c.y - d.y) - (a.y - c.y) * (c.x - d.x)) / den;
        return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
      })()
    : null;

  const ch = (s: string, i: number) =>
    s.split("").map((c, k) => (
      <span key={k} className="inline-block chz" style={{ animationDelay: `${0.25 + (i + k) * 0.09}s` }}>
        {c}
      </span>
    ));

  return (
    <div ref={wrap} className="chiasmus relative mx-auto select-none" aria-hidden="true" data-hover={hover ?? ""}>
      {geo && (
        <svg className="absolute inset-0 overflow-visible pointer-events-none" width={geo.w} height={geo.h}>
          <defs>
            <linearGradient id="chx-free" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.95" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <line
            x1={geo.l1[0].x}
            y1={geo.l1[0].y}
            x2={geo.l1[1].x}
            y2={geo.l1[1].y}
            className="chx-line chx-free"
            style={{ ["--len" as string]: len(geo.l1) }}
          />
          <line
            x1={geo.l2[0].x}
            y1={geo.l2[0].y}
            x2={geo.l2[1].x}
            y2={geo.l2[1].y}
            className="chx-line chx-abs"
            style={{ ["--len" as string]: len(geo.l2) }}
          />
          {cross && (
            <g transform={`translate(${cross.x} ${cross.y})`} className="chx-node">
              <circle r="14" className="chx-ring" />
              <circle r="4.5" className="chx-dot" />
            </g>
          )}
        </svg>
      )}
      <div className="chx-grid">
        <span ref={r1a} className="chx-w w-free" onMouseEnter={() => setHover("free")} onMouseLeave={() => setHover(null)}>
          {ch("自由", 0)}
        </span>
        <span className="chx-w w-not">{ch("不", 2)}</span>
        <span ref={r1c} className="chx-w w-abs relative" onMouseEnter={() => setHover("abs")} onMouseLeave={() => setHover(null)}>
          {ch("绝对", 3)}
          <span className="chx-comma">，</span>
        </span>
        <span ref={r2a} className="chx-w w-abs relative" onMouseEnter={() => setHover("abs")} onMouseLeave={() => setHover(null)}>
          <span className="chx-ji">即</span>
          {ch("绝对", 6)}
        </span>
        <span className="chx-w w-not">{ch("不", 8)}</span>
        <span ref={r2c} className="chx-w w-free" onMouseEnter={() => setHover("free")} onMouseLeave={() => setHover(null)}>
          {ch("自由", 9)}
        </span>
      </div>
    </div>
  );
}

export default function Hero({ theme }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const minutes = Math.round(TEXT.charCount / 360);
  const paraCount = TEXT.sections.reduce((a, s) => a + s.length, 0);

  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = ref.current;
        if (!el) return;
        const p = Math.min(1, Math.max(0, window.scrollY / (el.offsetHeight || 1)));
        el.style.setProperty("--hp", p.toFixed(4));
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header ref={ref} id="top" className="hero relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <div className="hero-fallback absolute inset-0 -z-20" />
      <InkFire theme={theme} className="absolute inset-0 -z-10 h-full w-full" />
      <div className="hero-veil pointer-events-none absolute inset-0 -z-10" />

      <div className="hero-inner relative flex flex-1 flex-col items-center justify-center px-5 pt-24 pb-28 text-center">
        <p className="kicker hero-fade" style={{ animationDelay: "0.1s" }}>
          Selected Essays of Shizhi
        </p>
        <p className="label-sm mt-3 hero-fade" style={{ animationDelay: "0.2s" }}>
          适 之 选 集
        </p>

        <h1 className="sr-only">{TEXT.title}</h1>
        <div className="mt-8 sm:mt-10">
          <Chiasmus />
        </div>

        <p className="hero-title mt-9 sm:mt-12 hero-fade" style={{ animationDelay: "1.5s" }}>
          {TEXT.title}
        </p>
        <div className="mt-5 flex items-center gap-3 hero-fade" style={{ animationDelay: "1.7s" }}>
          <span className="hero-author">{TEXT.author}</span>
          <Seal size={34} className="seal-stamp" />
        </div>

        <dl className="hero-meta mt-10 hero-fade" style={{ animationDelay: "1.95s" }}>
          <div>
            <dt>全文</dt>
            <dd>
              {TEXT.charCount.toLocaleString("zh-CN")}
              <small>字</small>
            </dd>
          </div>
          <div>
            <dt>分节</dt>
            <dd>
              {TEXT.sections.length}
              <small>节 · {paraCount} 段</small>
            </dd>
          </div>
          <div>
            <dt>阅读</dt>
            <dd>
              约 {minutes}
              <small>分钟</small>
            </dd>
          </div>
        </dl>
      </div>

      <a href="#s1" className="scroll-cue absolute bottom-7 left-1/2 -translate-x-1/2 hero-fade" style={{ animationDelay: "2.3s" }}>
        <span className="label-sm">展 卷</span>
        <span className="scroll-cue-line" aria-hidden="true">
          <i />
        </span>
      </a>
    </header>
  );
}
