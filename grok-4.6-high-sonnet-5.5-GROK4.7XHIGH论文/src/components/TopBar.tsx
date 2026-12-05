import { journal } from "../content/paper";
import { Seal } from "./Seal";

interface Props {
  show: boolean;
  progress: number;
  current: string;
  theme: "light" | "dark";
  onTheme: () => void;
  onFont: (delta: number | "reset") => void;
  onToc: () => void;
}

export function TopBar({ show, progress, current, theme, onTheme, onFont, onToc }: Props) {
  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-transform duration-500 ${
        show ? "translate-y-0" : "-translate-y-full"
      }`}
      inert={!show}
    >
      <div className="border-b border-[var(--rule)] bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-2 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex min-w-0 items-center gap-3 border-0 bg-transparent p-0 text-left"
            aria-label="回到封面"
          >
            <Seal size={30} />
            <span className="min-w-0">
              <span className="sans block text-[11px] tracking-[0.3em] text-[var(--vermillion)]">
                {journal.name}
              </span>
              <span className="sans block truncate text-[11.5px] tracking-[0.1em] text-[var(--ink-faint)]">
                {current}
              </span>
            </span>
          </button>

          <div className="sans flex shrink-0 items-center gap-1.5">
            <button type="button" className="tool-btn hidden sm:inline-flex" onClick={() => onFont(-1)} aria-label="减小字号">
              A−
            </button>
            <button type="button" className="tool-btn hidden sm:inline-flex" onClick={() => onFont("reset")} aria-label="默认字号">
              A
            </button>
            <button type="button" className="tool-btn hidden sm:inline-flex" onClick={() => onFont(1)} aria-label="增大字号">
              A+
            </button>
            <button
              type="button"
              className="tool-btn"
              onClick={onTheme}
              aria-label={theme === "dark" ? "切换为纸本" : "切换为夜读"}
              title={theme === "dark" ? "纸本" : "夜读"}
            >
              {theme === "dark" ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 13.2A8.5 8.5 0 1 1 10.8 3a6.6 6.6 0 0 0 10.2 10.2z" />
                </svg>
              )}
            </button>
            <button type="button" className="tool-btn hidden sm:inline-flex" onClick={() => window.print()} aria-label="打印或导出 PDF">
              打印
            </button>
            <button type="button" className="tool-btn lg:hidden" onClick={onToc}>
              目录
            </button>
          </div>
        </div>
        <div className="h-[2px]">
          <div
            className="h-full origin-left bg-[var(--vermillion)]"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>
    </header>
  );
}
