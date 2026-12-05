import { useEffect, useRef, useState } from "react";
import { chapters, collection } from "../lib/essay";
import { SCALE_MAX, SCALE_MIN, type Theme } from "../lib/hooks";

interface Props {
  active: string;
  theme: Theme;
  onToggleTheme: () => void;
  scale: number;
  setScale: (v: number) => void;
}

export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

const IconSun = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
  </svg>
);
const IconMoon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2Z" />
  </svg>
);

const btn =
  "relative inline-flex h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-[3px] border border-rule px-2 text-ink transition-colors hover:border-accent hover:text-accent";

export default function Header({ active, theme, onToggleTheme, scale, setScale }: Props) {
  const [open, setOpen] = useState<"menu" | "size" | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cur = chapters.find((c) => c.id === active);
  const label = cur ? `${cur.no} · ${cur.name}` : active === "end" ? "终 · 恢复" : collection;
  const pct = Math.round(scale * 100);

  return (
    <header
      ref={wrap as unknown as React.RefObject<HTMLElement>}
      className="fixed inset-x-0 top-0 z-50 h-[58px] border-b border-rule backdrop-blur-md"
      style={{ background: "var(--header-bg)", fontSize: 16, ["--spacing" as string]: "4px" }}
    >
      {/* 阅读进度线 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-0 h-[2px] w-full origin-left bg-accent"
        style={{ transform: "scaleX(var(--read,0))" }}
      />
      <div className="mx-auto flex h-full max-w-[1344px] items-center gap-2 px-3 sm:px-6">
        {/* 左：印章 + 章节菜单 */}
        <button
          type="button"
          aria-expanded={open === "menu"}
          aria-controls="chapter-menu"
          onClick={() => setOpen(open === "menu" ? null : "menu")}
          className="group flex h-[40px] min-w-0 items-center gap-2.5 rounded-[3px] pr-2 text-left"
        >
          <span
            className="grid h-[34px] w-[34px] flex-none place-items-center rounded-[5px] bg-accent text-[19px] leading-none"
            style={{ color: "var(--accent-ink)", fontFamily: "var(--font-brush)", transform: "rotate(-4deg)" }}
            aria-hidden="true"
          >
            适
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[13px] font-semibold tracking-[0.12em] text-ink">{label}</span>
            <span className="block text-[10.5px] tracking-[0.3em] text-faint transition-colors group-hover:text-accent">
              {open === "menu" ? "收起目录" : "展开目录"}
            </span>
          </span>
        </button>

        <div className="flex-1" />

        {/* 自由刻度 */}
        <div className="mr-1 flex items-center gap-2" title="自由刻度：随阅读进程变化">
          <span className="hidden text-[11px] font-semibold tracking-[0.25em] text-faint sm:inline">自由刻度</span>
          <span className="text-[11px] font-semibold tracking-[0.15em] text-faint sm:hidden">自由</span>
          <span className="relative block h-[6px] w-[52px] overflow-hidden rounded-full bg-rule sm:w-[96px]">
            <i
              className="absolute inset-0 block origin-left rounded-full bg-accent"
              style={{ transform: "scaleX(var(--free,1))", transition: "transform .2s linear" }}
            />
          </span>
        </div>

        {/* 字号 */}
        <div className="relative">
          <button
            type="button"
            className={btn}
            aria-label="调整字号"
            aria-expanded={open === "size"}
            onClick={() => setOpen(open === "size" ? null : "size")}
          >
            <span className="text-[13px] font-semibold leading-none">A</span>
            <span className="text-[19px] font-semibold leading-none">A</span>
          </button>
          {open === "size" && (
            <div
              className="absolute right-0 top-[50px] w-[min(304px,calc(100vw-24px))] border border-rule bg-card p-4"
              style={{ boxShadow: "var(--card-shadow)", fontSize: 16 }}
              role="dialog"
              aria-label="字号设置"
            >
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-[13px] font-semibold tracking-[0.2em] text-ink">字号</span>
                <span className="text-[13px] tabular-nums text-accent">{pct}%</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className={btn + " !px-0 text-[15px]"}
                  aria-label="缩小字号"
                  onClick={() => setScale(scale - 0.05)}
                  disabled={scale <= SCALE_MIN}
                >
                  A−
                </button>
                <input
                  type="range"
                  min={SCALE_MIN}
                  max={SCALE_MAX}
                  step={0.05}
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  aria-label="字号滑块"
                  className="h-2 flex-1 cursor-pointer accent-[var(--accent)]"
                />
                <button
                  type="button"
                  className={btn + " !px-0 text-[19px]"}
                  aria-label="放大字号"
                  onClick={() => setScale(scale + 0.05)}
                  disabled={scale >= SCALE_MAX}
                >
                  A+
                </button>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  ["小", 0.88],
                  ["标准", 1],
                  ["大", 1.2],
                  ["特大", 1.45],
                ].map(([n, v]) => (
                  <button
                    key={n as string}
                    type="button"
                    onClick={() => setScale(v as number)}
                    className={
                      "h-[36px] rounded-[3px] border text-[13px] transition-colors " +
                      (Math.abs(scale - (v as number)) < 0.025
                        ? "border-ink bg-ink text-paper"
                        : "border-rule text-ink hover:border-accent")
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-faint">字号设置会自动记住；所有版式随之缩放。</p>
            </div>
          )}
        </div>

        {/* 主题 */}
        <button
          type="button"
          className={btn}
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "切换为亮色" : "切换为暗色"}
          title={theme === "dark" ? "切换为亮色" : "切换为暗色"}
        >
          {theme === "dark" ? <IconSun /> : <IconMoon />}
        </button>
      </div>

      {/* 目录 */}
      {open === "menu" && (
        <nav
          id="chapter-menu"
          aria-label="章节目录"
          className="absolute left-0 right-0 top-[58px] max-h-[calc(100svh-58px)] overflow-y-auto border-b border-rule bg-card sm:left-6 sm:right-auto sm:w-[384px] sm:border sm:border-t-0"
          style={{ boxShadow: "var(--card-shadow)", fontSize: 16 }}
        >
          <ul className="m-0 list-none p-2">
            {[{ id: "top", no: "首", name: "标题页", sub: collection }, ...chapters].map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(null);
                    goTo(c.id);
                  }}
                  className={
                    "flex w-full items-center gap-4 rounded-[3px] px-3 py-2.5 text-left transition-colors hover:bg-[var(--accent-soft)] " +
                    (active === c.id ? "bg-[var(--accent-soft)]" : "")
                  }
                >
                  <span
                    className={"w-9 flex-none text-center text-[28px] leading-none " + (active === c.id ? "text-accent" : "text-faint")}
                    style={{ fontFamily: "var(--font-brush)" }}
                  >
                    {c.no}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold tracking-[0.1em] text-ink">{c.name}</span>
                    <span className="block text-[12px] leading-snug text-muted">{c.sub}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

/** 桌面端左侧章节轨 */
export function Rail({ active, scale }: { active: string; scale: number }) {
  if (scale > 1.25) return null;
  return (
    <nav
      aria-label="章节轨"
      className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
      style={{ fontSize: 16, ["--spacing" as string]: "4px" }}
    >
      <ul className="m-0 flex list-none flex-col items-start gap-1 p-0">
        {chapters.map((c) => {
          const on = active === c.id;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => goTo(c.id)}
                className="group flex items-center gap-3 py-1.5"
                aria-label={`${c.no} ${c.name}`}
                aria-current={on ? "true" : undefined}
              >
                <span
                  className={
                    "grid place-items-center rounded-[4px] border transition-all duration-300 " +
                    (on
                      ? "h-9 w-9 border-accent bg-accent text-[22px]"
                      : "h-7 w-7 border-rule text-[17px] text-faint group-hover:border-accent group-hover:text-accent")
                  }
                  style={{ fontFamily: "var(--font-brush)", color: on ? "var(--accent-ink)" : undefined }}
                >
                  {c.no}
                </span>
                <span
                  className={
                    "text-[12px] tracking-[0.2em] transition-all duration-300 " +
                    (on ? "translate-x-0 text-ink opacity-100" : "-translate-x-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100")
                  }
                >
                  {c.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
