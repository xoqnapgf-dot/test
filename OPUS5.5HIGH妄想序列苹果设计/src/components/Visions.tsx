import { useEffect, useRef, useState } from "react";
import { Glass, Spring, useFrame, type GlassHandle } from "../glass/Glass";
import { engine } from "../glass/engine";
import { VISIONS, type Vision } from "../content";
import { SectionHead, useReveal } from "./common";
import { IMG } from "../assets";

const LAYOUT = [
  "row-span-2 md:col-span-4 md:row-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "col-span-1 md:col-span-3",
  "col-span-1 md:col-span-3",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
];

export function Visions() {
  const ref = useReveal<HTMLElement>(0.08);
  const [open, setOpen] = useState<Vision | null>(null);
  return (
    <section ref={ref} id="visions" data-scene="6" className="relative mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
      <SectionHead index="06" en="Visions from Higher Dimensions" title={<>高维异象</>} sub="摘自《万物序列》的若干段落。点开任意一幅，读原文。图像为依据原文意象生成的插画。" />
      <div className="grid auto-rows-[220px] grid-cols-1 gap-4 md:auto-rows-[240px] md:grid-cols-6 md:gap-5">
        {VISIONS.map((v, i) => (
          <Glass
            key={v.id}
            as="button"
            interactive
            onClick={() => setOpen(v)}
            className={`reveal group overflow-hidden rounded-[30px] p-2 text-left ${LAYOUT[i]}`}
            glass={{ radius: 30, bezel: 20, refraction: 36, frost: 3, order: 8 }}
            style={{ transitionDelay: `${(i % 3) * 80}ms` }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[23px]">
              <img src={IMG[v.img].sm} srcSet={`${IMG[v.img].sm} 800w, ${IMG[v.img].full} 1600w`} sizes="(min-width: 768px) 60vw, 100vw" alt={v.title} className="img-fade h-full w-full object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]" onLoad={(e) => e.currentTarget.classList.add("img-in")} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <div className="t-kicker !text-white/55">{v.en}</div>
                  <div className="t-serif mt-1 text-[22px] md:text-[26px]">{v.title}</div>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white/80 transition-all duration-500 group-hover:bg-white group-hover:text-black">
                  <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 10L10 2M4 2h6v6" stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinecap="round" /></svg>
                </span>
              </div>
            </div>
          </Glass>
        ))}
      </div>
      <Sheet v={open} onClose={() => setOpen(null)} />
    </section>
  );
}

function Sheet({ v, onClose }: { v: Vision | null; onClose: () => void }) {
  const [shown, setShown] = useState<Vision | null>(v);
  const g = useRef<GlassHandle>(null);
  const inner = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const s = useRef(new Spring(0, 190, 23));
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    if (v) {
      setShown(v);
      s.current.target = 1;
      engine.lenis?.stop();
      // 触屏上 Lenis 不接管原生滚动：显式锁住背景，防止弹层后页面跟着滚
      const prevH = html.style.overflow;
      const prevB = body.style.overflow;
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
      return () => {
        html.style.overflow = prevH;
        body.style.overflow = prevB;
      };
    }
    s.current.target = 0;
    engine.lenis?.start();
  }, [v]);
  useEffect(() => {
    if (!v) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [v, onClose]);
  useFrame((f) => {
    if (!shown) return;
    const x = s.current.step(f.dt);
    const c = Math.max(0, Math.min(1, x));
    g.current?.set({ opacity: c });
    const el = g.current?.el;
    if (el) el.style.transform = `translateY(${(1 - x) * 60}px) scale(${0.92 + 0.08 * x})`;
    if (inner.current) inner.current.style.opacity = String(Math.max(0, (x - 0.3) / 0.7));
    if (veil.current) veil.current.style.opacity = String(c);
    if (back.current) back.current.style.opacity = String(c);
    if (!v && x < 0.01) setShown(null);
  });
  if (!shown) return null;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-10"
      style={{ paddingTop: "max(1rem, env(safe-area-inset-top))", paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      role="dialog"
      aria-modal="true"
      aria-label={shown.title}
    >
      <div ref={veil} className="absolute inset-0 bg-black/55 backdrop-blur-md" onClick={onClose} />
      <Glass ref={g} className="relative w-full max-w-5xl rounded-[38px] p-3" glass={{ radius: 38, bezel: 28, refraction: 54, frost: 4, order: 95, opacity: 0, tint: [0.03, 0.03, 0.07, 0.4] }}>
        <div ref={back} aria-hidden className="pointer-events-none absolute inset-[3px] rounded-[35px] bg-[rgba(9,9,22,0.62)] backdrop-blur-2xl" />
        <div ref={inner} className="relative grid max-h-[86vh] gap-0 overflow-y-auto md:grid-cols-[1.3fr_1fr]" data-lenis-prevent>
          <div className="overflow-hidden rounded-[28px]">
            <img src={IMG[shown.img].full} alt={shown.title} className="img-fade h-full max-h-[50vh] w-full object-cover md:max-h-none" onLoad={(e) => e.currentTarget.classList.add("img-in")} />
          </div>
          <div className="flex flex-col p-6 md:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="t-kicker">{shown.en}</div>
                <div className="t-serif mt-2 text-[32px] md:text-[40px]">{shown.title}</div>
              </div>
              <button onClick={onClose} aria-label="关闭" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20">
                <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="white" strokeWidth="1.5" strokeLinecap="round" /></svg>
              </button>
            </div>
            <p className="t-serif mt-6 flex-1 text-[17px] leading-[2] text-white/85">{shown.quote}</p>
            <div className="mt-6 border-t border-white/10 pt-4 text-[12px] text-white/45">{shown.source}</div>
          </div>
        </div>
      </Glass>
    </div>
  );
}
