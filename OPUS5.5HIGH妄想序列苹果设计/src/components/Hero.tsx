import { useEffect, useRef } from "react";
import { Glass, useFrame, type GlassHandle } from "../glass/Glass";
import { engine } from "../glass/engine";
import { VERSE } from "../content";

const DROPS = [
  { r: 74, ax: 0.30, ay: 0.20, fx: 0.11, fy: 0.15, ph: 0.0, cx: 0.80, cy: 0.70 },
  { r: 34, ax: 0.10, ay: 0.12, fx: 0.23, fy: 0.19, ph: 1.7, cx: 0.86, cy: 0.62 },
  { r: 48, ax: 0.22, ay: 0.14, fx: 0.13, fy: 0.21, ph: 3.1, cx: 0.16, cy: 0.74 },
  { r: 20, ax: 0.08, ay: 0.10, fx: 0.31, fy: 0.27, ph: 4.4, cx: 0.22, cy: 0.66 },
  { r: 26, ax: 0.18, ay: 0.08, fx: 0.17, fy: 0.29, ph: 5.2, cx: 0.70, cy: 0.24 },
];

export function Hero() {
  const title = useRef<HTMLHeadingElement>(null);
  const drops = useRef<(GlassHandle | null)[]>([]);
  const sec = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = title.current;
    if (!el) return;
    engine.textEl = el;
    const fontReady = () => engine.markTextDirty();
    document.fonts?.ready.then(fontReady);
    document.fonts?.addEventListener?.("loadingdone", fontReady);
    const ro = new ResizeObserver(fontReady);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", fontReady);
      if (engine.textEl === el) engine.textEl = null;
    };
  }, []);

  useFrame((f) => {
    const s = sec.current;
    if (!s) return;
    const w = s.clientWidth;
    const h = s.clientHeight;
    const small = w < 760;
    const intro = Math.min(1, f.time / 2.2);
    const ease = 1 - Math.pow(1 - intro, 3);
    engine.textOpacity = Math.min(1, f.time / 1.4);
    DROPS.forEach((d, i) => {
      const g = drops.current[i];
      const el = g?.el;
      if (!el) return;
      const t = f.time;
      let x = (d.cx + Math.sin(t * d.fx + d.ph) * d.ax * 0.5) * w;
      let y = (d.cy + Math.cos(t * d.fy + d.ph * 1.3) * d.ay * 0.5) * h;
      if (f.pointer.active) {
        const dx = f.pointer.x - x;
        const dy = f.pointer.y + (s.getBoundingClientRect().top * -1) - y;
        const dist = Math.hypot(dx, dy);
        const pull = Math.exp(-dist / 260) * 0.35;
        x += dx * pull;
        y += dy * pull;
      }
      const r = d.r * (small ? 0.62 : 1) * (0.2 + 0.8 * ease);
      el.style.transform = `translate(${x - r}px, ${y - r}px)`;
      el.style.width = el.style.height = `${r * 2}px`;
    });
  });

  return (
    <section ref={sec} id="origin" data-scene="0" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pt-24 pb-28">
      {DROPS.map((d, i) => (
        <Glass
          key={i}
          ref={(g) => {
            drops.current[i] = g;
          }}
          className="pointer-events-none absolute left-0 top-0 rounded-full"
          style={{ width: d.r * 2, height: d.r * 2 }}
          glass={{ radius: 999, bezel: d.r, refraction: d.r * 0.9, frost: 0.4, merge: 46, order: 10 + i, spec: 1.1, tint: [0.9, 0.92, 1, 0.03] }}
          aria-hidden
        />
      ))}

      <div className="relative z-10 flex flex-col items-center text-center">
        <Glass className="mb-5 flex items-center gap-2.5 rounded-full px-4 py-2 glass-glow" glass={{ radius: 999, bezel: 12, refraction: 18, frost: 3, order: 20 }}>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a5b0ff] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#c4cbff]" />
          </span>
          <span className="whitespace-nowrap text-[10px] tracking-[0.26em] text-white/75 sm:text-[11px] sm:tracking-[0.3em]">DELUSION SEQUENCE<span className="hidden sm:inline"> · 高维辛秘观测档案</span></span>
        </Glass>

        <h1
          ref={title}
          data-glass-text="妄想序列"
          className="t-serif select-none font-semibold leading-none text-transparent"
          style={{ fontSize: "clamp(58px, 17.5vw, 196px)", letterSpacing: "0.06em", paddingLeft: "0.06em", lineHeight: 1.18 }}
        >
          妄想序列
        </h1>

        <p className="t-display mt-4 text-[18px] italic text-white/60 md:text-[22px]">“the delusion that holds infinite possibility”</p>
        <p className="t-serif mt-6 max-w-[34em] text-[16px] leading-[1.9] text-white/85 md:text-[19px]">
          当文明将数学与哲学推演到极致，
          <br />
          洛晨曦的脚步随之浮现。
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Glass as="button" interactive onClick={() => engine.scrollTo("#record")} className="glass-pulse flex h-12 items-center gap-2 rounded-full px-6 text-[14px] font-medium" glass={{ radius: 999, bezel: 16, refraction: 26, frost: 2.6, order: 21, tint: [0.42, 0.45, 1, 0.3] }}>
            开始上升
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2v10M3 8l4 4 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Glass>
          <Glass as="button" interactive onClick={() => engine.scrollTo("#ladder")} className="flex h-12 items-center rounded-full px-6 text-[14px] text-white/85 glass-glow" glass={{ radius: 999, bezel: 16, refraction: 26, frost: 2.6, order: 22 }}>
            直达描述数值
          </Glass>
        </div>

        {/* 中小屏：佛偈横卷（大屏为两侧竖排） */}
        <div className="verse-mask relative left-1/2 mt-12 w-screen -translate-x-1/2 overflow-hidden xl:hidden" aria-hidden>
          <div className="verse-marquee items-center gap-8 pr-8">
            {[...VERSE, ...VERSE].map((v, i) => (
              <span key={i} className="t-serif flex shrink-0 items-center gap-8 text-[14px] tracking-[0.35em] text-white/38">
                {v}
                <span className="h-1 w-1 rounded-full bg-white/20" />
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 gap-3 xl:flex">
        {VERSE.map((v, i) => (
          <span key={v} className="vertical t-serif text-[15px] tracking-[0.45em] text-white/40" style={{ animation: `fadein 1.6s ${0.4 + i * 0.15}s both` }}>
            {v}
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute left-6 top-1/2 hidden -translate-y-1/2 xl:block">
        <div className="vertical t-serif text-[13px] tracking-[0.5em] text-white/35">佛曰 · 这是纯粹的妄想</div>
      </div>

      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.4em] text-white/40">
        <span>SCROLL</span>
        <span className="h-10 w-px overflow-hidden bg-white/10">
          <span className="block h-4 w-px bg-white/70" style={{ animation: "floatY 2.4s ease-in-out infinite" }} />
        </span>
      </div>
    </section>
  );
}
