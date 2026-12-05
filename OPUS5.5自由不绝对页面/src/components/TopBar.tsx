import { useEffect, useState } from "react";
import type { Theme } from "../lib/hooks";
import { CHAPTERS } from "../lib/chapters";

type Props = {
  theme: Theme;
  onToggleTheme: (o?: { x: number; y: number }) => void;
  scaleIdx: number;
  scaleMax: number;
  scale: number;
  onInc: () => void;
  onDec: () => void;
  onReset: () => void;
  progress: number;
  active: string;
  onOpenToc: () => void;
};

export default function TopBar(p: Props) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const cur = CHAPTERS.find((c) => c.id === p.active);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-all duration-500 ${
          scrolled ? "border-b border-line bg-[var(--surface)] backdrop-blur-xl" : "border-b border-transparent"
        }`}
        style={scrolled ? { WebkitBackdropFilter: "blur(18px)" } : undefined}
      >
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
          <a href="#top" className="group flex min-w-0 items-center gap-2.5" aria-label="回到顶部">
            <span className="seal grid h-8 w-8 shrink-0 place-items-center text-[17px] leading-none sm:h-9 sm:w-9 sm:text-[19px]">
              适
            </span>
            <span className="hidden min-w-0 flex-col leading-tight min-[420px]:flex">
              <span className="truncate font-serif text-[13px] font-bold tracking-[0.2em] text-ink sm:text-sm">
                自由不绝对
              </span>
              <span className="truncate font-mono text-[9.5px] uppercase tracking-[0.18em] text-mute sm:text-[10px]">
                {cur ? `${cur.num} · ${cur.title}` : "适之选集"}
              </span>
            </span>
          </a>

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            {/* 字号 */}
            <div className="flex items-center rounded-full border border-line bg-[var(--surface)] p-0.5">
              <button
                type="button"
                onClick={p.onDec}
                disabled={p.scaleIdx <= 0}
                className="grid h-8 w-8 place-items-center rounded-full font-serif text-[13px] text-ink2 transition hover:bg-[var(--accent-soft)] hover:text-accent disabled:opacity-30 sm:h-9 sm:w-9"
                aria-label="缩小字号"
                title="缩小字号"
              >
                A<span className="text-[9px]">−</span>
              </button>
              <button
                type="button"
                onClick={p.onReset}
                className="hidden h-8 min-w-[44px] place-items-center rounded-full font-mono text-[10.5px] tabular-nums text-mute transition hover:text-accent min-[380px]:grid sm:h-9"
                aria-label="重置字号"
                title="重置字号"
              >
                {Math.round(p.scale * 100)}%
              </button>
              <button
                type="button"
                onClick={p.onInc}
                disabled={p.scaleIdx >= p.scaleMax}
                className="grid h-8 w-8 place-items-center rounded-full font-serif text-[17px] text-ink2 transition hover:bg-[var(--accent-soft)] hover:text-accent disabled:opacity-30 sm:h-9 sm:w-9"
                aria-label="放大字号"
                title="放大字号"
              >
                A<span className="text-[10px]">+</span>
              </button>
            </div>

            {/* 主题 */}
            <button
              type="button"
              onClick={(e) => {
                const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                p.onToggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
              className="group relative grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-line bg-[var(--surface)] text-ink2 transition hover:text-accent sm:h-10 sm:w-10"
              aria-label={p.theme === "dark" ? "切换到亮色" : "切换到暗色"}
              title={p.theme === "dark" ? "宣纸 · 亮色" : "长夜 · 暗色"}
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6">
                {p.theme === "dark" ? (
                  // 火焰
                  <path
                    d="M12 3c1.5 3 4.5 4.6 4.5 9a4.5 4.5 0 0 1-9 0c0-2 .9-3.2 1.8-4.2.2 1.5 1 2.4 1.9 2.7C11 8.2 10.8 5.6 12 3Z"
                    strokeLinejoin="round"
                    className="flicker"
                    style={{ transformOrigin: "center" }}
                  />
                ) : (
                  // 毛笔/日
                  <g strokeLinecap="round">
                    <circle cx="12" cy="12" r="4" />
                    {Array.from({ length: 8 }).map((_, i) => {
                      const a = (i * Math.PI) / 4;
                      return (
                        <line
                          key={i}
                          x1={12 + Math.cos(a) * 6.8}
                          y1={12 + Math.sin(a) * 6.8}
                          x2={12 + Math.cos(a) * 9}
                          y2={12 + Math.sin(a) * 9}
                        />
                      );
                    })}
                  </g>
                )}
              </svg>
            </button>

            {/* 目录 */}
            <button
              type="button"
              onClick={p.onOpenToc}
              className="grid h-9 w-9 place-items-center rounded-full border border-line bg-[var(--surface)] text-ink2 transition hover:text-accent sm:h-10 sm:w-10"
              aria-label="打开目录"
              title="目录"
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M5 7h14M5 12h10M5 17h12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      {/* 进度 */}
      <div className="h-[2px] w-full bg-transparent">
        <div
          className="h-full origin-left bg-accent"
          style={{ transform: `scaleX(${p.progress})`, boxShadow: "var(--glow)", transition: "transform .15s linear" }}
        />
      </div>
    </header>
  );
}
