import { useEffect, useState, type ReactNode } from "react";
import { confidenceMeta, navItems, site, type Confidence, type PageKey } from "../data/content";
import { filterModeDescription, filterModeLabel, useEvidenceFilter, type FilterMode } from "../lib/context";
import { cn } from "../utils/cn";
import { Icon } from "./Icon";
import { Seal } from "./ui";
import { LogoMark } from "./visuals";

function NavList({ page, onNavigate }: { page: PageKey; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="站内导航">
      {navItems.map((item) => {
        const isActive = page === item.key;
        return (
          <a
            key={item.key}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "group relative flex items-center gap-3 px-3 py-[11px] transition-colors",
              isActive ? "bg-gradient-to-r from-gold/[0.09] to-transparent" : "hover:bg-parchment/[0.025]"
            )}
          >
            <span
              className={cn(
                "absolute bottom-2 left-0 top-2 w-[2px] transition-all",
                isActive ? "bg-cinnabar" : "bg-transparent group-hover:bg-gold/30"
              )}
            />
            <span className={cn("numeral w-5 text-[10px] tracking-[0.08em]", isActive ? "text-gold" : "text-faint")}>
              {item.index}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn("block text-[13px] tracking-[0.04em]", isActive ? "text-parchment" : "text-parchment-3 group-hover:text-parchment")}>
                {item.label}
              </span>
              <span className="mt-0.5 block text-[8.5px] tracking-[0.16em] text-faint/80">{item.en}</span>
            </span>
            {item.key === "artifacts" ? (
              <span className="shrink-0 border border-cinnabar/35 bg-cinnabar/[0.08] px-1 py-px text-[7px] tracking-[0.06em] text-cinnabar-2">NEW</span>
            ) : (
              isActive && <span className="h-1 w-1 rounded-full bg-cinnabar" />
            )}
          </a>
        );
      })}
    </nav>
  );
}

function EvidenceLegend() {
  const { mode, setMode } = useEvidenceFilter();
  return (
    <div className="border border-line bg-ink-850/60 p-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[10px] tracking-[0.16em] text-gold/80">证据分级 · 点击筛选</span>
        <Icon name="filter" size={12} className={mode === "all" ? "text-gold/50" : "text-gold"} />
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {(Object.keys(confidenceMeta) as Confidence[]).map((key) => {
          const meta = confidenceMeta[key];
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setMode(active ? "all" : key)}
              aria-pressed={active}
              title={meta.description}
              className={cn(
                "inline-flex items-center gap-1.5 border px-1.5 py-1.5 text-left text-[10px] leading-4 tracking-[0.06em] whitespace-nowrap transition-all",
                meta.className,
                active ? "ring-1 ring-current/60 brightness-110" : "opacity-75 hover:opacity-100"
              )}
            >
              <span className={cn("h-1 w-1 rounded-full", meta.dot)} />
              {meta.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMode("all")}
          aria-pressed={mode === "all"}
          className={cn(
            "col-span-2 inline-flex items-center justify-between gap-2 border px-2 py-1.5 text-[10px] transition-colors",
            mode === "all" ? "border-gold/45 bg-gold/[0.08] text-gold-2" : "border-line text-faint hover:border-gold/35 hover:text-parchment-3"
          )}
        >
          <span className="inline-flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-gold" /> 显示全部证据</span>
          <span className="font-latin text-[8px] tracking-[0.12em]">{mode === "all" ? "ACTIVE" : "RESET"}</span>
        </button>
      </div>
      <p className="mt-2.5 text-[9.5px] leading-[1.75] text-faint">
        已确认 / 推测 / 存疑来自底本；灰蓝色为本站补入的公开资料。点击任一级别，人物、法宝、境界与数据表会同步筛选。
      </p>
    </div>
  );
}

const dotTone: Record<FilterMode, string> = {
  all: "bg-gold",
  confirmed: "bg-jade",
  inferred: "bg-gold",
  disputed: "bg-cinnabar",
  supplement: "bg-[#8d99a8]",
};

const shortLabel: Record<FilterMode, string> = {
  all: "全部",
  confirmed: "确认",
  inferred: "推测",
  disputed: "存疑",
  supplement: "补充",
};

function FilterControl({ compact = false }: { compact?: boolean }) {
  const { mode, setMode } = useEvidenceFilter();
  const options: FilterMode[] = ["all", "confirmed", "inferred", "disputed", "supplement"];
  return (
    <div
      className={cn(
        "flex items-center gap-0.5 border border-line bg-ink-850/70 p-0.5",
        compact ? "w-full justify-between" : ""
      )}
      role="group"
      aria-label="证据视角筛选"
    >
      {options.map((option) => (
        <button
          key={option}
          onClick={() => setMode(option)}
          className={cn(
            "flex items-center justify-center gap-1.5 px-2 py-1.5 text-[10px] tracking-[0.05em] transition-colors",
            compact ? "min-w-0 flex-1" : "",
            mode === option ? "bg-gold/14 text-gold-2 shadow-[inset_0_-1px_0_rgba(201,169,106,0.65)]" : "text-faint hover:bg-parchment/[0.035] hover:text-parchment-3"
          )}
          aria-pressed={mode === option}
          title={`${filterModeLabel[option]} · ${filterModeDescription[option]}`}
        >
          <span className={cn("h-1 w-1 shrink-0 rounded-full", dotTone[option])} />
          <span className="truncate">{compact ? shortLabel[option] : filterModeLabel[option]}</span>
        </button>
      ))}
    </div>
  );
}

function PagePager({ page }: { page: PageKey }) {
  const index = navItems.findIndex((item) => item.key === page);
  const prev = index > 0 ? navItems[index - 1] : null;
  const next = index >= 0 && index < navItems.length - 1 ? navItems[index + 1] : null;
  return (
    <div className="border-t border-line bg-ink-900/35">
      <div className="mx-auto grid max-w-[1180px] grid-cols-2 gap-px bg-line md:px-10">
        {prev ? (
          <a href={prev.href} className="group flex items-center gap-3 bg-ink-950/80 px-4 py-4 transition-colors hover:bg-ink-850 md:px-5">
            <Icon name="arrow-right" size={15} className="shrink-0 rotate-180 text-gold/45 transition-colors group-hover:text-gold" />
            <span className="min-w-0">
              <span className="numeral block text-[8px] tracking-[0.14em] text-faint">PREV · {prev.index}</span>
              <span className="mt-1 block truncate text-[12px] text-parchment-3 transition-colors group-hover:text-parchment">{prev.label}</span>
            </span>
          </a>
        ) : (
          <div className="bg-ink-950/80 px-4 py-4 md:px-5">
            <span className="numeral block text-[8px] tracking-[0.14em] text-faint">ARCHIVE START</span>
            <span className="mt-1 block text-[12px] text-faint">你正在读第一页</span>
          </div>
        )}
        {next ? (
          <a href={next.href} className="group flex items-center justify-end gap-3 bg-ink-950/80 px-4 py-4 text-right transition-colors hover:bg-ink-850 md:px-5">
            <span className="min-w-0">
              <span className="numeral block text-[8px] tracking-[0.14em] text-faint">NEXT · {next.index}</span>
              <span className="mt-1 block truncate text-[12px] text-parchment-3 transition-colors group-hover:text-parchment">{next.label}</span>
            </span>
            <Icon name="arrow-right" size={15} className="shrink-0 text-gold/55 transition-transform group-hover:translate-x-1 group-hover:text-gold" />
          </a>
        ) : (
          <div className="bg-ink-950/80 px-4 py-4 text-right md:px-5">
            <span className="numeral block text-[8px] tracking-[0.14em] text-faint">ARCHIVE END</span>
            <span className="mt-1 block text-[12px] text-faint">所有未确认处皆已标注</span>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterBanner() {
  const { mode, setMode } = useEvidenceFilter();
  if (mode === "all") return null;
  return (
    <div role="status" aria-live="polite" className="border-b border-gold/20 bg-gradient-to-r from-gold/[0.07] via-ink-900/60 to-transparent">
      <div className="page-wrap flex flex-wrap items-center justify-between gap-2 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotTone[mode])} />
          <span className="text-[10px] text-gold/85">证据视角 · {filterModeLabel[mode]}</span>
          <span className="hidden text-[9px] text-faint sm:inline">{filterModeDescription[mode]}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-[9px] text-faint md:inline">在人物、法宝、境界、数据表中生效</span>
          <button onClick={() => setMode("all")} className="inline-flex items-center gap-1 border border-gold/30 px-2 py-1 text-[9.5px] text-gold-2 transition-colors hover:bg-gold/10">
            <Icon name="close" size={10} /> 清除筛选
          </button>
        </div>
      </div>
    </div>
  );
}

export function Layout({
  page,
  children,
  onSearch,
}: {
  page: PageKey;
  children: ReactNode;
  onSearch: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { mode: globalFilter } = useEvidenceFilter();
  const current = navItems.find((item) => item.key === page) ?? navItems[0];

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(100, (window.scrollY / height) * 100) : 0);
      setShowTop(window.scrollY > 720);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="site-shell">
      <a
        href="#main-content"
        className="sr-only rounded-none border border-gold/45 bg-ink-900 px-4 py-2 text-[12px] text-gold-2 focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[100]"
      >
        跳到主要内容
      </a>

      {/* Desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line bg-ink-950/85 backdrop-blur-xl lg:flex">
        <a href="#/" className="flex items-center gap-3 border-b border-line px-5 pb-5 pt-6">
          <LogoMark className="h-11 w-11 shrink-0 text-gold" />
          <span>
            <span className="block font-display text-[22px] leading-none tracking-[0.08em] text-parchment">龙符·天宪考</span>
            <span className="mt-1.5 flex items-center gap-1.5">
              <span className="block text-[8.5px] tracking-[0.2em] text-gold/65">COSMOLOGY ARCHIVE</span>
              <span className="border border-gold/25 bg-gold/[0.06] px-1 py-px text-[7px] tracking-[0.08em] text-gold/85">V1.2</span>
            </span>
          </span>
        </a>

        <div className="flex-1 overflow-y-auto px-3.5 py-5">
          <div className="mb-2 flex items-center justify-between px-3">
            <span className="text-[9px] tracking-[0.18em] text-faint">目 录</span>
            <span className="numeral text-[9px] text-faint">I — VIII</span>
          </div>
          <NavList page={page} />
          <div className="mx-3 my-5 h-px bg-line" />
          <div className="px-2">
            <EvidenceLegend />
          </div>
          <div className="mt-3 px-3">
            <p className="text-[9px] leading-[1.75] text-faint">
              筛选只作用于带等级标签的列表；叙述性段落与图像保持完整。
            </p>
          </div>
        </div>

        <div className="border-t border-line px-5 py-4">
          <p className="text-[9px] leading-[1.8] tracking-[0.06em] text-faint">
            底本 · 《龙符》世界观与战力综合分析
            <br />
            {site.edition}
          </p>
          <a
            href="#/sources"
            className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] text-gold/75 transition-colors hover:text-gold-2"
          >
            查阅信源与待补清单 <Icon name="arrow-right" size={11} />
          </a>
        </div>
      </aside>

      {/* Main column */}
      <div className="relative min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-line bg-ink-950/82 backdrop-blur-xl">
          <div className="absolute left-0 top-0 h-px bg-gradient-to-r from-gold/60 via-gold-2/80 to-transparent" style={{ width: `${progress}%` }} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />
          <div className="flex h-[58px] items-center justify-between gap-3 px-4 md:h-[64px] md:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="relative flex h-8 w-8 shrink-0 items-center justify-center border border-line text-parchment-3 lg:hidden"
                aria-label="打开导航"
              >
                <Icon name="menu" size={16} />
                {globalFilter !== "all" && <span className="absolute right-1 top-1 h-1 w-1 rounded-full bg-cinnabar shadow-[0_0_6px_rgba(198,86,65,0.9)]" />}
              </button>
              <a href="#/" className="flex items-center gap-2 lg:hidden">
                <Seal char="龙" size="xs" />
              </a>
              <div className="hidden min-w-0 items-center gap-2 text-[11px] md:flex">
                <a href="#/" className="text-faint transition-colors hover:text-parchment-3">
                  天宪考
                </a>
                <Icon name="chevron-right" size={10} className="text-faint/60" />
                <span className="numeral flex h-5 min-w-5 items-center justify-center border border-gold/25 bg-gold/[0.04] px-1 text-[9px] text-gold/85">{current.index}</span>
                <span className="truncate text-parchment-2">{current.label}</span>
                <span className="hidden text-[9px] tracking-[0.16em] text-faint xl:inline">{current.en}</span>
                <span className="hidden h-2.5 w-px bg-line lg:block" />
                <span className="hidden text-[9px] text-faint/85 lg:inline">{current.description}</span>
              </div>
              <span className="truncate text-[12px] text-parchment-2 md:hidden">{current.label}</span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden xl:block">
                <FilterControl />
              </div>
              <button
                onClick={onSearch}
                className="group flex h-8 items-center gap-2 border border-line bg-ink-850/70 px-2.5 text-[10.5px] text-muted transition-colors hover:border-gold/40 hover:text-parchment"
                aria-label="搜索全站（Ctrl 或 Command + K）"
              >
                <Icon name="search" size={13} className="text-gold/70" />
                <span className="hidden sm:inline">搜索全站</span>
                <span className="hidden items-center gap-0.5 border border-line px-1 py-0.5 text-[9px] text-faint lg:flex">
                  <Icon name="command" size={8} /> K
                </span>
              </button>
            </div>
          </div>
        </header>

        <FilterBanner />
        <main id="main-content" tabIndex={-1} className="relative outline-none">{children}</main>

        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="back-top"
            aria-label="回到顶部"
            title="回到顶部"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </button>
        )}

        <PagePager page={page} />

        <footer className="relative border-t border-line bg-ink-950/60">
          <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-10 md:grid-cols-[1.3fr_0.7fr_0.7fr] md:px-10 md:py-12">
            <div>
              <div className="flex items-center gap-3">
                <LogoMark className="h-9 w-9 text-gold/80" />
                <div>
                  <p className="font-display text-[19px] leading-none text-parchment">龙符·天宪考</p>
                  <p className="mt-1 text-[8.5px] tracking-[0.18em] text-gold/55">A FAN-MADE LORE & POWER ARCHIVE</p>
                </div>
              </div>
              <p className="mt-4 max-w-md text-[10.5px] leading-[1.9] text-faint">
                本站为非官方同人考据站，不代表作者、平台或任何官方立场。《龙符》原作版权归梦入神机及原载平台所有。
                底本中的判定与数值均保留原始证据等级；补充资料不代表原文。
              </p>
            </div>
            <div>
              <p className="mb-3 text-[9px] tracking-[0.18em] text-gold/65">章节索引</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                {navItems.slice(0, 6).map((item) => (
                  <a key={item.key} href={item.href} className="text-[10.5px] text-parchment-3/80 transition-colors hover:text-gold-2">
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-3 text-[9px] tracking-[0.18em] text-gold/65">研究记录</p>
              <div className="space-y-1.5 text-[10.5px] text-parchment-3/80">
                <a href="#/sources" className="block transition-colors hover:text-gold-2">信源分级 →</a>
                <a href="#/sources?tab=contradictions" className="block transition-colors hover:text-gold-2">异文与矛盾 →</a>
                <a href="#/sources?tab=questions" className="block transition-colors hover:text-gold-2">待补清单 →</a>
                <span className="block pt-1 text-faint">底本 · 2026 · 独立整理</span>
              </div>
            </div>
          </div>
          <div className="border-t border-line px-5 py-3.5 text-center text-[9px] tracking-[0.12em] text-faint/70 md:px-10">
            一符定天宪 · 万界问真龙 · 所有未确认处皆已标注
          </div>
        </footer>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="站内导航">
          <button className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="关闭导航" />
          <div className="fade-in absolute inset-y-0 left-0 flex w-[86%] max-w-[340px] flex-col border-r border-gold/20 bg-ink-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-5">
              <div className="flex items-center gap-3">
                <LogoMark className="h-9 w-9 text-gold" />
                <div>
                  <p className="font-display text-[20px] leading-none text-parchment">龙符·天宪考</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[8px] tracking-[0.18em] text-gold/60">
                    COSMOLOGY ARCHIVE <span className="border border-gold/25 px-1 py-px text-[7px] tracking-[0.06em] text-gold/85">V1.2</span>
                  </p>
                </div>
              </div>
              <button onClick={() => setMobileOpen(false)} className="flex h-8 w-8 items-center justify-center border border-line text-muted" aria-label="关闭导航">
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <NavList page={page} onNavigate={() => setMobileOpen(false)} />
              <div className="mx-3 my-4 h-px bg-line" />
              <div
                className="px-2"
                onClick={(event) => {
                  if ((event.target as Element).closest("button")) {
                    window.setTimeout(() => setMobileOpen(false), 120);
                  }
                }}
              >
                <EvidenceLegend />
              </div>
            </div>
            <div className="border-t border-line px-5 py-4 text-[9px] leading-[1.8] text-faint">
              {site.edition} · 非官方同人考据
              <br />
              底本：《龙符》世界观与战力综合分析
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
