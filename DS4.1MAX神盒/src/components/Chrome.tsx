import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Close, Menu, Search, StarMark } from "./Icons";
import { sourceStats } from "../data/archive";

export type PageId = "home" | "stages" | "atlas" | "archive" | "notes";

const navigation: { id: PageId; href: string; label: string; en: string }[] = [
  { id: "home", href: "#/", label: "封面", en: "COVER" },
  { id: "stages", href: "#/stages", label: "十二阶段", en: "STAGES" },
  { id: "atlas", href: "#/atlas", label: "概念谱系", en: "ATLAS" },
  { id: "archive", href: "#/archive", label: "原典库", en: "ARCHIVE" },
  { id: "notes", href: "#/notes", label: "阅读说明", en: "NOTES" },
];

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#/" className="group flex items-center gap-3" aria-label="旧神盒世界 · 返回封面">
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--line-strong)] transition-colors duration-300 group-hover:border-[var(--jade)]">
        <span className="font-serif-cn text-[1.02rem] leading-none text-[var(--paper)]">盒</span>
        <span className="absolute -right-px -top-px h-1.5 w-1.5 border-r border-t border-[var(--jade)]" />
        <span className="absolute -bottom-px -left-px h-1.5 w-1.5 border-b border-l border-[var(--jade)]" />
      </span>
      <span className="flex flex-col gap-1">
        <span className="font-serif-cn text-[0.98rem] leading-none tracking-[0.12em] text-[var(--paper)]">
          旧神盒世界
        </span>
        {!compact && (
          <span className="text-[0.54rem] leading-none tracking-[0.27em] text-[var(--muted-2)]">
            THE OLD GOD-BOX WORLD
          </span>
        )}
      </span>
    </a>
  );
}

export function SiteHeader({ current, onOpenSearch }: { current: PageId; onOpenSearch: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "border-b border-[var(--line)] bg-[rgba(8,11,9,0.9)] backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <BrandMark />
          <nav aria-label="主导航" className="hidden items-center gap-1 md:flex">
            {navigation.map((item) => {
              const active = item.id === current;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`group relative px-3 py-2.5 text-[0.78rem] tracking-[0.09em] transition-colors duration-300 lg:px-4 ${
                    active ? "text-[var(--paper)]" : "text-[var(--muted)] hover:text-[var(--paper)]"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-3 bottom-0 h-px origin-left bg-[var(--jade)] transition-transform duration-300 lg:inset-x-4 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </a>
              );
            })}
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={onOpenSearch}
              className="hidden h-9 items-center gap-2 border border-[var(--line)] px-3 text-[0.68rem] tracking-[0.08em] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--paper)] sm:flex"
              aria-label="检索原典"
            >
              <Search size={13} />
              <span>检索</span>
              <span className="ml-1 hidden text-[0.58rem] text-[var(--muted-2)] lg:inline">⌘ K</span>
            </button>
            <a
              href="#/archive/preface"
              className="hidden items-center gap-1.5 px-2 py-2 text-[0.72rem] tracking-[0.06em] text-[var(--muted)] transition-colors hover:text-[var(--paper)] lg:flex"
            >
              读原文
              <ArrowUpRight size={12} />
            </a>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center text-[var(--paper)] md:hidden"
              aria-label="打开目录"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={21} />
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-[var(--line)]">
          <div
            className="h-px bg-[var(--jade)] opacity-70 transition-[width] duration-150"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-[#080b09] md:hidden">
          <div className="flex h-[72px] items-center justify-between border-b border-[var(--line)] px-5">
            <BrandMark compact />
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center text-[var(--paper)]"
              aria-label="关闭目录"
              onClick={() => setMenuOpen(false)}
            >
              <Close size={22} />
            </button>
          </div>
          <nav aria-label="移动端主导航" className="flex-1 overflow-y-auto px-5 py-8">
            {navigation.map((item, index) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="group flex items-baseline justify-between border-b border-[var(--line)] py-5"
              >
                <span className="flex items-baseline gap-4">
                  <span className="w-5 text-[0.62rem] text-[var(--muted-2)]">0{index + 1}</span>
                  <span
                    className={`font-serif-cn text-[1.8rem] tracking-[0.05em] ${
                      item.id === current ? "text-[var(--jade-bright)]" : "text-[var(--paper)]"
                    }`}
                  >
                    {item.label}
                  </span>
                </span>
                <span className="text-[0.56rem] tracking-[0.22em] text-[var(--muted-2)]">{item.en}</span>
              </a>
            ))}
            <div className="mt-10 flex flex-col gap-2">
              <a href="#/archive/preface" onClick={() => setMenuOpen(false)} className="btn-primary">
                进入原典库
                <ArrowUpRight size={15} />
              </a>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSearch();
                }}
                className="btn-ghost"
              >
                全文检索
                <Search size={15} />
              </button>
            </div>
            <div className="mt-10 flex items-start gap-3 border-t border-[var(--line)] pt-6 text-[0.66rem] leading-relaxed text-[var(--muted)]">
              <StarMark size={18} className="mt-0.5 shrink-0 text-[var(--jade)]" />
              <span>
                本网站是一次阅读、索引与再编辑的尝试。
                <br />
                世界观属于原文作者，页面的编排与阐释属于本档案。
              </span>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative mt-20 border-t border-[var(--line)]">
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-14 sm:px-8 lg:px-12 lg:pt-20">
        <div className="grid gap-12 border-b border-[var(--line)] pb-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <div className="flex items-center gap-3">
              <StarMark size={24} className="text-[var(--jade)]" />
              <span className="eyebrow">AN UNCLOSED COSMOGONY</span>
            </div>
            <p className="font-serif-cn mt-6 max-w-[28em] text-[clamp(1.5rem,3.1vw,2.35rem)] leading-[1.5] tracking-[0.02em] text-[var(--paper)]">
              根本没有所谓的“尽头”。
              <br />
              <span className="text-[var(--muted)]">只有从一个起始点，走到下一个起始点。</span>
            </p>
            <p className="mt-6 max-w-[44em] text-[0.8rem] leading-[1.9] text-[var(--muted)]">
              旧神盒世界 · 设定原典阅读档案。全文、术语阐释、阶段索引与阅读路径均来自同一份原文本。
              网站不声称解释作者，也不试图为“无限”寻找一个可以收束的答案。
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#/stages" className="btn-primary">
                开始攀登
                <ArrowUpRight size={15} />
              </a>
              <a href="#/notes" className="btn-ghost">
                阅读说明
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-2">
            <div>
              <p className="eyebrow mb-5">档案索引</p>
              <ul className="space-y-3">
                {navigation.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className="link-underline inline-block text-[0.8rem] tracking-[0.05em] text-[var(--muted)] hover:text-[var(--paper)]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-5">版本记录</p>
              <dl className="space-y-4 text-[0.73rem] leading-relaxed">
                <div>
                  <dt className="text-[var(--muted-2)]">文本来源</dt>
                  <dd className="mt-1 text-[var(--muted)]">GitHub · testonly / 旧神盒世界.txt</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted-2)]">收录范围</dt>
                  <dd className="mt-1 text-[var(--muted)]">全文 · {sourceStats.rawChars.toLocaleString("zh-CN")} 字符</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted-2)]">档案编号</dt>
                  <dd className="mt-1 text-[var(--muted)]">OBW — 001 / 中文阅读版</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.6rem] tracking-[0.16em] text-[var(--muted-2)]">
            THE OLD GOD-BOX WORLD · A READER'S ARCHIVE
          </p>
          <div className="flex flex-wrap items-center gap-4 text-[0.66rem] text-[var(--muted-2)]">
            <span>非官方阅读档案</span>
            <span className="h-3 w-px bg-[var(--line-strong)]" />
            <a
              href="https://github.com/zhishixuebao2026/testonly/blob/main/%E6%97%A7%E7%A5%9E%E7%9B%92%E4%B8%96%E7%95%8C.txt"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 hover:text-[var(--paper)]"
            >
              查看原始文本
              <ArrowUpRight size={11} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PageMasthead({
  kicker,
  index,
  title,
  description,
  meta,
  children,
}: {
  kicker: string;
  index: string;
  title: ReactNode;
  description: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative border-b border-[var(--line)] pt-32 sm:pt-40">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-32 top-6 h-[480px] w-[480px] rounded-full border border-[var(--line)] opacity-60" />
        <div className="absolute -right-12 top-28 h-[320px] w-[320px] rounded-full border border-[var(--line)] opacity-40" />
        <div className="absolute right-16 top-44 h-[200px] w-[200px] rounded-full border border-[var(--line)] opacity-30" />
      </div>
      <div className="relative mx-auto max-w-[1440px] px-5 pb-14 sm:px-8 lg:px-12 lg:pb-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-[880px]">
            <div className="flex items-center gap-4">
              <span className="eyebrow">{kicker}</span>
              <span className="h-px w-10 bg-[var(--line-strong)]" />
              <span className="font-serif-cn text-[0.72rem] text-[var(--muted-2)]">{index}</span>
            </div>
            <h1 className="display mt-7 text-[clamp(2.7rem,6.4vw,5.6rem)] text-[var(--paper)]">{title}</h1>
            <div className="mt-7 max-w-[46em] text-[0.92rem] leading-[1.95] text-[var(--muted)]">{description}</div>
            {children}
          </div>
          {meta && <div className="lg:pb-2">{meta}</div>}
        </div>
      </div>
    </section>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center border border-[var(--line-strong)] bg-[rgba(12,16,13,0.85)] text-[var(--muted)] backdrop-blur transition-all duration-300 hover:text-[var(--paper)] sm:bottom-8 sm:right-8 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
      aria-label="回到顶部"
    >
      <ArrowUpRight size={17} className="-rotate-45" />
    </button>
  );
}

export function PageFootNav({
  previous,
  next,
}: {
  previous?: { label: string; href: string; meta?: string };
  next?: { label: string; href: string; meta?: string };
}) {
  return (
    <div className="mx-auto grid max-w-[1440px] border-t border-[var(--line)] sm:grid-cols-2">
      {previous ? (
        <a
          href={previous.href}
          className="group flex flex-col gap-2 border-b border-[var(--line)] px-5 py-8 transition-colors hover:bg-white/[0.025] sm:border-b-0 sm:border-r sm:px-8 lg:px-12"
        >
          <span className="text-[0.6rem] tracking-[0.18em] text-[var(--muted-2)]">上一章 · PREVIOUS</span>
          <span className="font-serif-cn flex items-center gap-3 text-[1.1rem] text-[var(--paper)]">
            <span className="text-[var(--muted-2)] transition-transform duration-300 group-hover:-translate-x-1">←</span>
            {previous.label}
          </span>
          {previous.meta && <span className="text-[0.68rem] text-[var(--muted-2)]">{previous.meta}</span>}
        </a>
      ) : (
        <div className="hidden sm:block" />
      )}
      {next ? (
        <a
          href={next.href}
          className="group flex flex-col items-start gap-2 px-5 py-8 text-left transition-colors hover:bg-white/[0.025] sm:items-end sm:px-8 lg:px-12"
        >
          <span className="text-[0.6rem] tracking-[0.18em] text-[var(--muted-2)]">下一章 · NEXT</span>
          <span className="font-serif-cn flex items-center gap-3 text-[1.1rem] text-[var(--paper)]">
            {next.label}
            <span className="text-[var(--muted-2)] transition-transform duration-300 group-hover:translate-x-1">→</span>
          </span>
          {next.meta && <span className="text-[0.68rem] text-[var(--muted-2)]">{next.meta}</span>}
        </a>
      ) : (
        <div className="hidden sm:block" />
      )}
    </div>
  );
}
