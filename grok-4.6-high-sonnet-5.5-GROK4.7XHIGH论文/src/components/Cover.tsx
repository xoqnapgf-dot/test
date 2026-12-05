import { useEffect, useRef } from "react";
import { epigraph, journal, title } from "../content/paper";
import { images } from "../lib/images";
import { bodyStats } from "../lib/stats";
import { Seal } from "./Seal";

export function Cover({ onStart }: { onStart: () => void }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let on = true;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const tick = () => {
      if (on) {
        cx += (tx - cx) * 0.06;
        cy += (ty - cy) * 0.06;
        el.style.setProperty("--mx", cx.toFixed(3));
        el.style.setProperty("--my", cy.toFixed(3));
        el.style.setProperty("--sy", `${Math.min(window.scrollY, window.innerHeight).toFixed(1)}px`);
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
    });
    io.observe(el);
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={ref}
      className="cover relative isolate flex min-h-svh flex-col overflow-hidden"
      aria-label="封面"
    >
      <div className="cover-mist" aria-hidden="true" />
      <svg className="ink-svg" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 280 C 80 240, 140 300, 220 250 C 300 200, 360 230, 440 190 C 520 150, 580 210, 680 170 C 780 130, 860 190, 960 150 C 1040 120, 1120 160, 1200 130 L 1200 420 L 0 420 Z" fill="currentColor" opacity="0.18" />
        <path d="M0 330 C 120 290, 200 340, 320 300 C 460 250, 540 310, 680 270 C 820 230, 920 290, 1040 250 C 1120 226, 1160 240, 1200 220 L 1200 420 L 0 420 Z" fill="currentColor" opacity="0.32" />
      </svg>
      <div
        className="ink-layer ink-far"
        style={{ backgroundImage: `url("${images.far}")` }}
        aria-hidden="true"
      />
      <div
        className="ink-layer ink-near"
        style={{ backgroundImage: `url("${images.near}")` }}
        aria-hidden="true"
      />
      <div className="cover-fade" aria-hidden="true" />

      {/* 竖排题辞 */}
      <div
        className="rise vertical absolute left-[5vw] top-1/2 z-10 hidden -translate-y-1/2 lg:flex lg:flex-row-reverse lg:items-start lg:gap-3"
        style={{ animationDelay: "1.6s" }}
      >
        <span className="text-[15px] tracking-[0.5em] text-[var(--ink-soft)]">{epigraph.zh}</span>
        <span className="sans text-[11px] tracking-[0.4em] text-[var(--ink-faint)]">{epigraph.who}</span>
      </div>
      <div
        className="rise vertical sans absolute right-[5vw] top-1/2 z-10 hidden -translate-y-1/2 text-[11px] tracking-[0.5em] text-[var(--ink-faint)] lg:block"
        style={{ animationDelay: "1.7s" }}
      >
        {journal.name}　{journal.issue.split(" · ")[0]}　二〇二六
      </div>

      <header className="rise relative z-10 flex items-start justify-between px-6 py-6 sm:px-12" style={{ animationDelay: "0.1s" }}>
        <div>
          <div className="sans text-[11px] tracking-[0.42em] text-[var(--vermillion)]">{journal.name}</div>
          <div className="latin mt-1 text-[14px] italic tracking-[0.1em] text-[var(--ink-faint)]">
            {journal.nameEn}
          </div>
        </div>
        <div className="sans text-right text-[11px] leading-5 tracking-[0.22em] text-[var(--ink-faint)]">
          <div>{journal.issue}</div>
          <div>{journal.articleType} · {journal.year}</div>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-20 pt-4 text-center">
        <div className="rise mb-7" style={{ animationDelay: "0.25s" }}>
          <Seal size={78} />
        </div>
        <p className="rise sans mb-6 text-[11px] tracking-[0.4em] text-[var(--gold)]" style={{ animationDelay: "0.35s" }}>
          理论论证　THEORETICAL ARTICLE
        </p>

        <h1 className="text-[var(--ink)]">
          <span className="block text-[clamp(1.25rem,3.4vw,2rem)] font-semibold tracking-[0.7em] text-[var(--ink-soft)]">
            {title.zhLines[0]}
          </span>
          <span className="mt-2 block text-[clamp(2.05rem,7vw,5rem)] font-bold leading-[1.25] tracking-[0.08em]">
            {title.zhLines[1]}
          </span>
        </h1>

        <div className="rise mx-auto my-7 h-px w-24 bg-[var(--vermillion)] opacity-70" style={{ animationDelay: "1.5s" }} />
        <p
          className="rise max-w-[30em] text-[0.95rem] leading-8 tracking-[0.1em] text-[var(--ink-soft)] [text-wrap:balance] sm:text-[1.05rem]"
          style={{ animationDelay: "1.6s" }}
        >
          {title.sub}
        </p>
        <p
          className="latin rise mt-4 max-w-[38em] px-2 text-[16px] italic leading-7 text-[var(--ink-faint)]"
          style={{ animationDelay: "1.7s" }}
        >
          {title.en}
        </p>

        <div className="rise mt-10" style={{ animationDelay: "1.9s" }}>
          <button
            type="button"
            onClick={onStart}
            className="btn-open sans px-10 py-3 text-[13px] tracking-[0.42em] text-[var(--ink)]"
          >
            展卷阅读
          </button>
          <div className="sans mt-4 text-[11.5px] tracking-[0.2em] text-[var(--ink-faint)]">
            全文约 {bodyStats.cjk.toLocaleString("en-US")} 汉字 · 阅读约 {bodyStats.minutes} 分钟
          </div>
          <span className="scroll-cue" aria-hidden="true" />
        </div>
      </main>
    </section>
  );
}
