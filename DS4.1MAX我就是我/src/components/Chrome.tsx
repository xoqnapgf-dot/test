import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CloseIcon,
  ExternalIcon,
  Mark,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  UpIcon,
} from "./ui";
import {
  debatedItems,
  cosmologyNodes,
  cosmosNotes,
  glossary,
  nameEntries,
  pantheonCards,
  sections,
  sources,
  tierRows,
  relatedEntries,
} from "../data/archive";
import { abilityTabs } from "../data/abilities";

type Theme = "dark" | "light";

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
}

export function Header({ theme, onToggleTheme, onOpenSearch }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("prologue");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > 18);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
        let current = "prologue";
        for (const section of sections) {
          const el = document.getElementById(section.id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= 150) current = section.id;
        }
        setActive(current);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const navItems = sections.filter((s) => s.id !== "prologue");

  return (
    <>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="container-editorial header-inner">
          <a
            href="#prologue"
            className="brand group"
            aria-label="返回卷首：不可名者档案"
            onClick={() => setMenuOpen(false)}
          >
            <Mark className="h-8 w-8 shrink-0 text-gold transition-transform duration-500 group-hover:rotate-45" />
            <span className="min-w-0">
              <span className="brand-name block">不可名者档案</span>
              <span className="brand-sub block">THE UNNAMEABLE ARCHIVE</span>
            </span>
          </a>

          <nav aria-label="章节导航" className="hidden items-center gap-4 lg:flex xl:gap-5">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active === item.id ? "true" : undefined}
                className={`nav-item ${active === item.id ? "is-active" : ""}`}
              >
                {item.nav}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-2 border border-linesoft px-2.5 py-2 text-[0.65rem] tracking-[0.1em] text-muted transition-colors hover:border-line hover:text-gold2"
              aria-label="打开全站检索"
            >
              <SearchIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">检索</span>
              <kbd className="hidden xl:inline-flex">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="icon-btn"
              aria-label={theme === "dark" ? "切换到纸本浅色阅读模式" : "切换到夜读深色模式"}
              title={theme === "dark" ? "纸本模式" : "夜读模式"}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="icon-btn lg:hidden"
              aria-label="打开章节菜单"
              aria-expanded={menuOpen}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
        <div className="progress-line" style={{ width: `${progress * 100}%` }} aria-hidden="true" />
      </header>

      {menuOpen
        ? createPortal(
            <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="章节菜单">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <Mark className="h-8 w-8 text-gold" />
                  <div>
                    <div className="brand-name">不可名者档案</div>
                    <div className="brand-sub">I AM THAT I AM</div>
                  </div>
                </div>
                <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="关闭菜单">
                  <CloseIcon />
                </button>
              </div>
              <nav aria-label="移动端章节导航" className="mt-5">
                {sections.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="mobile-nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>{item.label}</span>
                    <span className="num">{item.num}</span>
                  </a>
                ))}
              </nav>
              <div className="mt-auto pt-8">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="btn w-full"
                >
                  <SearchIcon /> 全站检索
                </button>
                <p className="copy-sm mt-5">
                  虚构作品研究档案 · 非官方出版物
                  <br />
                  原文依据 All Fiction Battles Wiki 与《World of Darkness》。
                </p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

/* ————— Search ————— */

interface SearchEntry {
  kind: string;
  label: string;
  meta: string;
  target: string;
  abilityHash?: string;
}

const quickQueries = ["Tier 0", "本质神性", "太初", "九域", "对手", "全知", "盖亚", "勘误"];

function buildIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const section of sections) {
    entries.push({
      kind: "章节",
      label: `${section.num} · ${section.label}`,
      meta: section.en,
      target: section.id,
    });
  }

  for (const tab of abilityTabs) {
    for (const item of tab.items) {
      entries.push({
        kind: "权能",
        label: `${item.name} · ${item.en}`,
        meta: `${tab.label}${item.group ? ` / ${item.group}` : ""}`,
        target: "powers",
        abilityHash: item.id,
      });
    }
  }

  for (const item of nameEntries) {
    entries.push({
      kind: "名讳",
      label: `${item.zh} · ${item.en}`,
      meta: `${item.type} / ${item.teaser}`,
      target: "names",
    });
  }

  for (const node of cosmologyNodes) {
    entries.push({ kind: "诸界", label: `${node.zh} · ${node.en}`, meta: node.short, target: "world" });
  }
  for (const item of cosmosNotes) {
    entries.push({ kind: "诸界", label: `${item.zh} · ${item.en}`, meta: item.source, target: "world" });
  }
  for (const item of glossary) {
    entries.push({ kind: "术语", label: `${item[0]} · ${item[1]}`, meta: item[2], target: "sources" });
  }
  for (const card of pantheonCards) {
    entries.push({
      kind: "谱系",
      label: `${card.zh} · ${card.en}`,
      meta: `${card.kind} / ${card.cert}`,
      target: "pantheon",
    });
  }
  for (const tier of tierRows) {
    entries.push({ kind: "分级", label: `${tier.label} · ${tier.name}`, meta: tier.en, target: "scaling" });
  }
  for (const item of debatedItems) {
    entries.push({ kind: "校勘", label: item.title, meta: item.status, target: "erratum" });
  }
  for (const item of sources) {
    entries.push({ kind: "出处", label: item.title, meta: item.type, target: "sources" });
  }
  for (const item of relatedEntries) {
    entries.push({ kind: "邻近", label: `${item.title} · ${item.zh}`, meta: item.wiki, target: "scaling" });
  }

  return entries;
}

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function SearchPalette({ open, onClose }: SearchPaletteProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const index = useMemo(buildIndex, []);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return index.filter((entry) =>
        ["Tier 0", "本质神性", "太初", "九域", "对手", "全知"].some(
          (seed) => entry.label.toLowerCase().includes(seed.toLowerCase()) || entry.meta.toLowerCase().includes(seed.toLowerCase()),
        ),
      ).slice(0, 10);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return index
      .filter((entry) => {
        const haystack = `${entry.kind} ${entry.label} ${entry.meta}`.toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      })
      .slice(0, 32);
  }, [index, query]);

  const navigate = (entry: SearchEntry) => {
    onClose();
    window.setTimeout(() => {
      if (entry.abilityHash) {
        window.location.hash = `ability-${entry.abilityHash}`;
        return;
      }
      const el = document.getElementById(entry.target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `#${entry.target}`);
      }
    }, 30);
  };

  if (!open) return null;

  const groups: { label: string; items: { entry: SearchEntry; idx: number }[] }[] = [];
  results.forEach((entry, idx) => {
    const last = groups[groups.length - 1];
    if (last && last.label === entry.kind) last.items.push({ entry, idx });
    else groups.push({ label: entry.kind, items: [{ entry, idx }] });
  });

  return createPortal(
    <div
      className="search-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="search-panel"
        role="dialog"
        aria-modal="true"
        aria-label="全站检索"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((value) => Math.min(results.length - 1, value + 1));
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((value) => Math.max(0, value - 1));
          }
          if (event.key === "Enter" && results[active]) {
            event.preventDefault();
            navigate(results[active]);
          }
        }}
      >
        <div className="search-input-wrap">
          <SearchIcon className="h-4 w-4 shrink-0 text-gold" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="检索名讳、权能、诸界、断语或出处……"
            aria-label="输入检索关键词"
            autoComplete="off"
            spellCheck={false}
          />
          {query ? (
            <button type="button" className="icon-btn !h-7 !w-7" onClick={() => setQuery("")} aria-label="清除关键词">
              <CloseIcon className="h-3 w-3" />
            </button>
          ) : (
            <kbd>ESC</kbd>
          )}
        </div>

        <div className="search-chips" aria-label="检索建议">
          {quickQueries.map((seed) => (
            <button
              key={seed}
              type="button"
              className="search-chip"
              onClick={() => {
                setQuery(seed);
                inputRef.current?.focus();
              }}
            >
              {seed}
            </button>
          ))}
        </div>

        <div className="search-results">
          {results.length === 0 ? (
            <div className="search-empty">
              没有在档案里找到“{query}”。
              <br />
              可试试更短的词，或检索九域名称、能力英文名与 Tier 编号。
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.label}>
                <div className="search-group-label">
                  <span>{group.label}</span>
                  <span>{group.items.length}</span>
                </div>
                {group.items.map(({ entry, idx }) => (
                  <button
                    key={`${entry.kind}-${entry.label}-${idx}`}
                    type="button"
                    className={`search-result ${active === idx ? "is-active" : ""}`}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => navigate(entry)}
                  >
                    <span className="kind">{entry.kind}</span>
                    <span className="label">{entry.label}</span>
                    <span className="desc">{entry.meta}</span>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="search-footer">
          <span>
            {query ? `${results.length} 条结果 · 仅显示前 32 条` : "检索建议 · 输入以筛除"}
          </span>
          <span className="flex items-center gap-2">
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            移动
            <kbd>↵</kbd>
            前往
            <kbd>esc</kbd>
            关闭
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ————— Footer ————— */

export function Footer() {
  return (
    <footer className="colophon" aria-label="页脚">
      <div className="container-editorial">
        <div className="grid gap-10 border-b border-linesoft pb-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              <Mark className="h-10 w-10 text-gold" />
              <div>
                <div className="footer-brand">不可名者档案</div>
                <div className="eyebrow mt-1 text-faint">The Unnameable Archive</div>
              </div>
            </div>
            <p className="mt-5 max-w-md font-serif text-sm leading-8 text-muted">
              从一页被命名束缚的维基条目出发，读完它没有说出口的那一部分。
              <br />
              本档案是中文同人整理，不是官方出版物。
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="tag">I AM THAT I AM</span>
              <span className="tag">World of Darkness</span>
              <span className="tag">Tier 0</span>
              <span className="tag">M20</span>
            </div>
          </div>

          <nav className="md:col-span-3" aria-label="页脚章节">
            <div className="eyebrow-plain mb-3">SECTIONS</div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {sections.map((item) => (
                <li key={item.id}>
                  <a className="footer-link" href={`#${item.id}`}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <div className="eyebrow-plain mb-3">COLOUR</div>
            <ul className="space-y-1.5">
              <li>
                <a className="footer-link inline-flex items-center gap-1.5" href="#sources">
                  资料来源与许可 <ExternalIcon className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a className="footer-link" href="#erratum">
                  校勘与边界声明
                </a>
              </li>
              <li className="footer-link">图片：AFB Wiki / 本站生成</li>
              <li className="footer-link">字体：Noto Serif SC / Cormorant</li>
            </ul>
            <a href="#prologue" className="to-top mt-6">
              <UpIcon className="h-3.5 w-3.5" /> 回到卷首
            </a>
          </div>
        </div>

        <div className="grid gap-5 pt-6 md:grid-cols-12">
          <p className="license-copy md:col-span-8">
            本站文字为翻译、整理与编辑性写作。原始条目内容来自 All Fiction Battles Wiki（Fandom），依社区
            CC-BY-SA 条款引用；《World of Darkness》、Mage: The Ascension 及相关专有名词归 White Wolf /
            Paradox Interactive 所有。生成图像为编辑性视觉，不是原作插图。文中涉及现实宗教的名称，只在本作品与分级社群的语境中讨论，不代表或评判任何现实信仰。
          </p>
          <div className="md:col-span-4 md:text-right">
            <div className="latin-label text-sm text-faint">All errors are ours, all sources are theirs.</div>
            <div className="mt-2 font-mono text-[0.58rem] tracking-widest text-faint">
              AFB-14464 / IATIA / EDITION I
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

