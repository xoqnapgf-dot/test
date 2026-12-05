import { NoTopBox, Arrow } from "./ui";
import { cn } from "../utils/cn";

export const navItems = [
  { id: "judgement", label: "判断", no: "00" },
  { id: "source", label: "原典", no: "01" },
  { id: "engine", label: "引擎", no: "02" },
  { id: "volumes", label: "三卷", no: "03" },
  { id: "opening", label: "试写", no: "04" },
  { id: "outline", label: "细纲", no: "05" },
  { id: "characters", label: "人物", no: "06" },
  { id: "mysteries", label: "谜题", no: "07" },
  { id: "timeline", label: "时间", no: "08" },
  { id: "rules", label: "纪律", no: "09" },
  { id: "delivery", label: "说明", no: "10" },
];

export function Header({
  active,
  progress,
  menuOpen,
  setMenuOpen,
  onNavigate,
}: {
  active: string;
  progress: number;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  onNavigate: (id: string) => void;
}) {
  const pct = Math.min(100, Math.max(0, Math.round(progress * 100)));

  const handlePrint = () => {
    window.dispatchEvent(new Event("expand-all"));
    window.setTimeout(() => window.print(), 180);
  };

  return (
    <>
      <header className="no-print fixed inset-x-0 top-0 z-50 border-b border-[rgba(242,236,223,.14)] bg-[rgba(12,17,14,.94)] text-[var(--cream)] backdrop-blur-md">
        <div className="shell-wide flex h-14 items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex min-w-0 items-center gap-3 text-left"
            aria-label="回到封面"
          >
            <NoTopBox className="h-7 w-7 shrink-0 text-[var(--copper-light)]" />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-bold leading-none tracking-[0.04em]">无顶之盒</span>
              <span className="folio mt-1.5 block text-[8px] leading-none text-[rgba(242,236,223,.52)]">创作档案 / 未定稿</span>
            </span>
          </button>

          <nav className="hidden items-center gap-5 xl:flex" aria-label="全站目录">
            {navItems.slice(0, 8).map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                className={cn(
                  "folio relative py-2 text-[9px] tracking-[0.12em] transition-colors",
                  active === item.id ? "text-[var(--copper-light)]" : "text-[rgba(242,236,223,.62)] hover:text-[var(--cream)]",
                )}
                aria-current={active === item.id ? "true" : undefined}
              >
                <span className="mr-1.5 opacity-60">{item.no}</span>
                {item.label}
                {active === item.id ? <span className="absolute inset-x-0 -bottom-1 h-px bg-[var(--copper-light)]" /> : null}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden items-baseline gap-1.5 sm:flex" aria-label={`阅读进度 ${pct}%`}>
              <span className="font-mono text-[11px] tabular-nums text-[var(--copper-light)]">{String(pct).padStart(2, "0")}</span>
              <span className="folio text-[8px] text-[rgba(242,236,223,.44)]">% RD</span>
            </div>
            <button type="button" onClick={handlePrint} className="folio hidden border border-[rgba(242,236,223,.26)] px-2.5 py-1.5 text-[8px] text-[rgba(242,236,223,.75)] transition-colors hover:bg-[var(--cream)] hover:text-[var(--ink)] md:block">
              打印 / PDF
            </button>
            <button
              type="button"
              className="flex items-center gap-2 border border-[rgba(242,236,223,.26)] px-2.5 py-1.5 xl:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "关闭目录" : "打开目录"}
            >
              <span className="flex flex-col gap-[3px]" aria-hidden="true">
                <span className={cn("block h-px w-4 bg-current transition-transform", menuOpen && "translate-y-[4px] rotate-45")} />
                <span className={cn("block h-px w-4 bg-current transition-opacity", menuOpen && "opacity-0")} />
                <span className={cn("block h-px w-4 bg-current transition-transform", menuOpen && "-translate-y-[4px] -rotate-45")} />
              </span>
              <span className="folio text-[8px]">目录</span>
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-[rgba(242,236,223,.13)]">
          <div className="h-px bg-[var(--copper-light)] transition-[width] duration-150" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="全站目录"
        className={cn(
          "no-print fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto bg-[var(--ink)] text-[var(--cream)] transition-opacity duration-200 xl:hidden",
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="shell flex min-h-full flex-col py-6">
          <div className="mb-6 flex items-center justify-between border-b border-[rgba(242,236,223,.16)] pb-4">
            <span className="folio text-[var(--copper-light)]">档案目录 / INDEX</span>
            <button type="button" onClick={() => setMenuOpen(false)} className="folio text-[9px] text-[rgba(242,236,223,.65)]">
              关闭 ×
            </button>
          </div>
          <nav className="grid flex-1 content-start" aria-label="移动端目录">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(false);
                  onNavigate(item.id);
                }}
                className="group flex items-baseline justify-between border-b border-[rgba(242,236,223,.12)] py-4"
              >
                <span className="flex items-baseline gap-4">
                  <span className="folio text-[9px] text-[var(--copper-light)]">{item.no}</span>
                  <span className="serif text-2xl">{item.label}</span>
                </span>
                <Arrow className="w-5 text-[rgba(242,236,223,.35)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--copper-light)]" />
              </a>
            ))}
          </nav>
          <div className="mt-10 grid gap-3 border-t border-[rgba(242,236,223,.16)] pt-5 text-[13px] leading-7 text-[rgba(242,236,223,.56)]">
            <p>一部从《旧神盒世界》长出来的三卷犯罪小说。</p>
            <p className="folio text-[8px] text-[var(--copper-light)]">2016 → 2028 / 渡州</p>
          </div>
        </div>
      </div>
    </>
  );
}

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="no-print fixed bottom-5 right-5 z-30 flex h-11 w-11 items-center justify-center border border-[var(--line-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-sm transition-colors hover:bg-[var(--ink)] hover:text-[var(--cream)]"
      aria-label="回到顶部"
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
        <path d="M10 17V3M4 9l6-6 6 6" stroke="currentColor" strokeWidth="1" />
      </svg>
    </button>
  );
}
