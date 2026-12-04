import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { chapters, bookMeta, type Chapter as ChapterType } from "@/data/cases";
import {
  chapterMeta,
  parts,
  evidence,
  isUnlocked,
} from "@/data/dossier";
import { useDossier } from "@/lib/store";
import { Icon } from "./Icon";
import { Chapter } from "./Chapter";
import { Panels } from "./Panels";
import { Toaster } from "./Toaster";

const CHAPTER_LOOKUP = new Map(chapters.map((c) => [c.id, c]));

function circleStroke(value: number) {
  const c = 2 * Math.PI * 22;
  return { dasharray: c, offset: c - (Math.min(100, Math.max(0, value)) / 100) * c };
}

function chapterIndexForScroll(chapter: ChapterType) {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>("[data-p]"));
  if (!candidates.length) return 0;
  const center = window.innerHeight * 0.36;
  let best = candidates[0];
  let distance = Number.POSITIVE_INFINITY;
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    const d = Math.abs(rect.top + Math.min(rect.height, 40) / 2 - center);
    if (d < distance) {
      distance = d;
      best = el;
    }
  }
  const raw = Number(best.dataset.p ?? 0);
  const clamped = Math.max(0, Math.min(chapter.paragraphs.length - 1, raw));
  return clamped;
}

export function Reader() {
  const {
    currentId,
    currentIndex,
    settings,
    progress,
    notes,
    openChapter,
    goHome,
    setPanel,
    panel,
    markProgress,
    toggleBookmark,
    target,
    clearTarget,
    addNote,
    notify,
    toggleAmbient,
    ambient,
    setFocus,
    focus,
    bookmarks: allBookmarks,
    updateSettings,
  } = useDossier();
  const chapter = currentId ? CHAPTER_LOOKUP.get(currentId) ?? chapters[0] : chapters[0];
  const meta = chapterMeta[chapter.id];
  const pct = progress[chapter.id] ?? 0;
  const prev = chapters[currentIndex - 1];
  const next = chapters[currentIndex + 1];
  const scrollRaf = useRef<number | null>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<{
    quote: string;
    index: number;
    top: number;
    left: number;
  } | null>(null);
  const [composer, setComposer] = useState<{ quote: string; index: number } | null>(null);
  const [noteBody, setNoteBody] = useState("");
  const [condensed, setCondensed] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const part = chapter.part > 0 ? parts[chapter.part - 1] : null;
  const notesHere = notes.filter((n) => n.chapterId === chapter.id);
  const bookmarkedHere = allBookmarks.some((b) => b.chapterId === chapter.id);
  const unlockedEvidence = evidence.filter((e) => isUnlocked(e.unlockAt, chapter.id));
  const spineEvidence = unlockedEvidence.slice(0, 2);

  // Scroll progress and a condensed toolbar once the sheet is underway.
  useEffect(() => {
    const onScroll = () => {
      if (scrollRaf.current !== null) return;
      scrollRaf.current = window.requestAnimationFrame(() => {
        scrollRaf.current = null;
        const sheet = document.querySelector<HTMLElement>(`#p-${chapter.id}-0`);
        const targetEl = document.querySelector<HTMLElement>(`[data-chapter-body]`);
        setCondensed(window.scrollY > 88);
        if (!sheet || !targetEl) return;
        const rect = targetEl.getBoundingClientRect();
        const seen = window.innerHeight * 0.82 - rect.top;
        const raw = (seen / Math.max(1, rect.height)) * 100;
        markProgress(chapter.id, Math.max(0, Math.min(100, raw)));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollRaf.current !== null) cancelAnimationFrame(scrollRaf.current);
      scrollRaf.current = null;
    };
  }, [chapter.id, markProgress]);

  // Reset the reading surface when a different document is opened.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setSelection(null);
    setComposer(null);
    setNoteBody("");
  }, [chapter.id]);

  // Jump to a search result or a saved bookmark.
  useEffect(() => {
    if (!target || target.chapterId !== chapter.id) return;
    const timer = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(
        `[data-p="${target.index}"]`,
      );
      el?.scrollIntoView({
        behavior: settings.motion ? "smooth" : "auto",
        block: "center",
      });
    }, 260);
    const clear = window.setTimeout(() => clearTarget(), 4000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clear);
    };
  }, [target, chapter.id, settings.motion, clearTarget]);

  // Escape closes the nearest overlay; body scroll is paused behind drawers.
  useEffect(() => {
    const locked = panel !== null;
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [panel]);

  const handleBookmark = useCallback(() => {
    const index = chapterIndexForScroll(chapter);
    toggleBookmark({ chapterId: chapter.id, index, quote: chapter.paragraphs[index] ?? "" });
  }, [chapter, toggleBookmark]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const el = event.target as HTMLElement | null;
      const typing =
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        el?.isContentEditable;
      if (event.key === "Escape") {
        if (composer) setComposer(null);
        else if (panel) setPanel(null);
        else if (focus) setFocus(false);
        else if (selection) setSelection(null);
        return;
      }
      if (typing || panel || composer) return;
      if (event.key === "/") {
        event.preventDefault();
        setPanel("search");
      } else if (event.key.toLowerCase() === "b") {
        event.preventDefault();
        handleBookmark();
      } else if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        setFocus(!focus);
      } else if (event.key.toLowerCase() === "t") {
        event.preventDefault();
        const order = ["archive", "night", "evidence"] as const;
        const at = order.indexOf(settings.theme);
        updateSettings({ theme: order[(at + 1) % order.length] });
      } else if (event.key === "ArrowLeft" && prev) {
        openChapter(prev.id);
      } else if (event.key === "ArrowRight" && next) {
        openChapter(next.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    panel,
    composer,
    focus,
    selection,
    handleBookmark,
    prev,
    next,
    openChapter,
    setFocus,
    setPanel,
    settings.theme,
    updateSettings,
  ]);

  const readSelection = () => {
    window.setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      const quote = sel.toString().replace(/\s+/g, " ").trim();
      if (quote.length < 2 || quote.length > 280) return;
      const range = sel.getRangeAt(0);
      const node =
        range.startContainer.nodeType === Node.TEXT_NODE
          ? range.startContainer.parentElement
          : (range.startContainer as HTMLElement);
      const container = node?.closest<HTMLElement>("[data-p]");
      if (!container) return;
      const rect = range.getBoundingClientRect();
      setSelection({
        quote,
        index: Number(container.dataset.p ?? 0),
        top: Math.max(76, rect.top - 54),
        left: Math.min(window.innerWidth - 190, Math.max(14, rect.left + rect.width / 2 - 96)),
      });
    }, 10);
  };

  const saveNote = () => {
    if (!composer || !noteBody.trim()) return;
    addNote({
      chapterId: chapter.id,
      index: composer.index,
      quote: composer.quote,
      body: noteBody,
    });
    setComposer(null);
    setNoteBody("");
    setSelection(null);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !lampRef.current) return;
    lampRef.current.style.setProperty("--lamp-x", `${event.clientX}px`);
    lampRef.current.style.setProperty("--lamp-y", `${event.clientY}px`);
  };

  useEffect(() => {
    if (composer) {
      const timer = window.setTimeout(() => composerRef.current?.focus(), 120);
      return () => window.clearTimeout(timer);
    }
  }, [composer]);

  const readingMinutes = Math.max(1, Math.round(bookMeta.totalChars / 400));
  const stroke = circleStroke(pct);

  const partChapters = useMemo(
    () =>
      parts.map((p) => ({
        ...p,
        items: chapters.filter((c) => c.part === p.number),
      })),
    [],
  );

  return (
    <div
      className={`reader-world${focus ? " is-focus" : ""}${condensed ? " is-condensed" : ""}`}
      onPointerMove={onPointerMove}
      data-theme-surface={settings.theme}
    >
      <div className="room-light" aria-hidden="true" />
      <div className="lamp-follow" ref={lampRef} aria-hidden="true" />
      <div className="grain-layer" aria-hidden="true" />

      <header className="reader-bar">
        <div className="bar-left">
          <button
            className="bar-icon bar-menu"
            onClick={() => setPanel("contents")}
            aria-label="打开卷宗目录"
            title="目录"
          >
            <Icon name="menu" />
          </button>
          <button className="bar-brand" onClick={goHome} aria-label="返回卷宗封面">
            <span className="bar-brand-mark">卷</span>
            <span className="bar-brand-text">
              <b>罪恶世界</b>
              <em>THE EIGHTH BOTTLE</em>
            </span>
          </button>
          <span className="bar-divider" aria-hidden="true" />
          <button className="bar-crumb" onClick={() => setPanel("contents")}>
            {part ? part.kicker : "卷前"} <span>/</span> {chapter.short}
          </button>
        </div>

        <div className="bar-center">
          <span className="bar-center-label">
            {chapter.kind === "interlude"
              ? "幕间"
              : chapter.kind === "prologue"
                ? "序章"
                : chapter.kind === "epilogue"
                  ? "尾声"
                  : `第${chapter.num}章`}
          </span>
          <b>{chapter.short}</b>
        </div>

        <div className="bar-right">
          <button
            className={`bar-icon${panel === "search" ? " is-active" : ""}`}
            onClick={() => setPanel("search")}
            aria-label="全文检索"
            title="全文检索 /"
          >
            <Icon name="search" size={17} />
          </button>
          <button
            className={`bar-icon not-mobile${panel === "dossier" ? " is-active" : ""}`}
            onClick={() => setPanel("dossier")}
            aria-label="打开证物与人物卷宗"
            title="卷宗档案"
          >
            <Icon name="folder" size={17} />
            <span className="tiny-badge">{unlockedEvidence.length}</span>
          </button>
          <button
            className={`bar-icon not-mobile bookmarked${bookmarkedHere ? " is-active" : ""}`}
            onClick={handleBookmark}
            aria-label={bookmarkedHere ? "本章已有书签，点击可再夹一枚" : "当前位置夹书签"}
            title="夹书签 / B"
          >
            <Icon name={bookmarkedHere ? "bookmarkFill" : "bookmark"} size={17} />
          </button>
          <button
            className={`bar-icon not-mobile${ambient ? " is-active" : ""}`}
            onClick={() => {
              toggleAmbient();
              notify(ambient ? "雨声已关" : "雨声已开 · 现场环境音");
            }}
            aria-label="切换雨声环境音"
            title="雨声环境音"
          >
            <Icon name={ambient ? "volume" : "volumeOff"} size={17} />
          </button>
          <span className="bar-divider not-mobile" aria-hidden="true" />
          <button
            className={`bar-icon not-mobile${focus ? " is-active" : ""}`}
            onClick={() => setFocus(!focus)}
            aria-label="进入专注阅读"
            title="专注阅读 / F"
          >
            <Icon name="focus" size={17} />
          </button>
          <button
            className="bar-icon"
            onClick={() => setPanel("settings")}
            aria-label="阅读设置"
            title="阅读设置"
          >
            <Icon name="settings" size={17} />
          </button>
          <button
            className="bar-icon mobile-only"
            onClick={() => setPanel("notes")}
            aria-label="书签与批注"
          >
            <Icon name="note" size={17} />
          </button>
        </div>
        <span className="bar-progress" style={{ width: `${pct}%` }} />
      </header>

      <div className="reader-grid">
        <aside className="side-index" aria-label="卷宗索引">
          <div className="index-top">
            <div className="index-volume">
              <span>卷宗总目</span>
              <em>INDEX · VOL. 01</em>
            </div>
            <div className="index-progress">
              <svg viewBox="0 0 52 52" aria-hidden="true">
                <circle cx="26" cy="26" r="22" className="ring-track" />
                <circle
                  cx="26"
                  cy="26"
                  r="22"
                  className="ring-value"
                  strokeDasharray={stroke.dasharray}
                  strokeDashoffset={stroke.offset}
                />
              </svg>
              <b>{pct}%</b>
            </div>
          </div>
          <button className="index-search-trigger" onClick={() => setPanel("search")}>
            <Icon name="search" size={14} />
            <span>检索全部原文</span>
            <kbd>/</kbd>
          </button>
          <div className="index-scroll">
            <div className="index-current">
              <span>正在阅读</span>
              <b>{chapter.title}</b>
              <em>{meta.date}</em>
            </div>
            {partChapters.map((group) => (
              <section className="index-part" key={group.number}>
                <div className="index-part-label">
                  <span>0{group.number}</span>
                  <b>{group.title}</b>
                  <i>{group.latin}</i>
                </div>
                {group.items.map((item) => {
                  const active = item.id === chapter.id;
                  const done = (progress[item.id] ?? 0) >= 92;
                  return (
                    <button
                      key={item.id}
                      className={`index-chapter${active ? " is-current" : ""}${done ? " is-done" : ""}`}
                      onClick={() => openChapter(item.id)}
                      aria-current={active ? "page" : undefined}
                    >
                      <span className="chapter-dot">
                        {done ? <Icon name="check" size={9} /> : null}
                      </span>
                      <span className="index-chapter-text">
                        <b>{item.short}</b>
                        <em>
                          {item.kind === "chapter"
                            ? `第${item.num}章`
                            : item.kind === "prologue"
                              ? "PROLOGUE"
                              : item.kind === "epilogue"
                                ? "EPILOGUE"
                                : "INTERLUDE"}
                        </em>
                      </span>
                      {active && <span className="reading-pip" aria-hidden="true" />}
                    </button>
                  );
                })}
              </section>
            ))}
          </div>
          <div className="index-footer">
            <div className="index-footer-progress">
              <span>全卷已读</span>
              <b>{Math.round(
                (chapters.slice(0, currentIndex).reduce((s, c) => s + c.chars, 0) +
                  (pct / 100) * chapter.chars) /
                  bookMeta.totalChars *
                  100,
              )}%</b>
            </div>
            <div className="index-actions">
              <button onClick={() => setPanel("dossier")}>
                <Icon name="folder" size={14} />
                卷证
              </button>
              <button onClick={() => setPanel("notes")}>
                <Icon name="note" size={14} />
                批注{notes.length > 0 && ` ${notes.length}`}
              </button>
              <button onClick={() => setPanel("settings")} aria-label="阅读设置">
                <Icon name="settings" size={14} />
              </button>
            </div>
            <span className="index-fineprint">文学卷宗 · 全本 {readingMinutes} 分钟</span>
          </div>
        </aside>

        <main>
          <div className="reading-stage" onPointerUp={readSelection} onKeyUp={readSelection}>
            <div className="stage-rail-note" aria-hidden="true">
              <span>渡州</span>
              <span>卷宗</span>
              <span>DZ—016—008</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={chapter.id}
                initial={settings.motion ? { opacity: 0, y: 18, filter: "blur(5px)" } : false}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={settings.motion ? { opacity: 0, y: -10, filter: "blur(4px)" } : undefined}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                <Chapter chapter={chapter} />
              </motion.div>
            </AnimatePresence>

            <nav className="chapter-pager" aria-label="章节目录导航">
              <button
                className="pager-side pager-prev"
                onClick={() => (prev ? openChapter(prev.id) : goHome())}
              >
                <span className="pager-side-icon">
                  <Icon name="left" size={16} />
                </span>
                <span>
                  <em>{prev ? "上一卷" : "卷首"}</em>
                  <b>{prev ? prev.title : "回到封面"}</b>
                </span>
              </button>
              <div className="pager-ornament" aria-hidden="true">
                <span />
                <i>·</i>
                <span />
              </div>
              {next ? (
                <button className="pager-side pager-next" onClick={() => openChapter(next.id)}>
                  <span>
                    <em>继续翻阅</em>
                    <b>{next.title}</b>
                    <small>{chapterMeta[next.id].teaser}</small>
                  </span>
                  <span className="pager-side-icon">
                    <Icon name="right" size={16} />
                  </span>
                </button>
              ) : (
                <button className="pager-side pager-next" onClick={goHome}>
                  <span>
                    <em>本卷已终</em>
                    <b>回到卷首</b>
                    <small>所有的线索都已归档。第二卷尚未启封。</small>
                  </span>
                  <span className="pager-side-icon">
                    <Icon name="home" size={16} />
                  </span>
                </button>
              )}
            </nav>

            {chapter.kind === "epilogue" ? (
              <section className="volume-end">
                <div className="volume-end-heading">
                  <span>卷终记录</span>
                  <em>END OF VOLUME I</em>
                  <div className="volume-end-stamp" aria-hidden="true">
                    完
                  </div>
                </div>
                <h2>第八瓶水</h2>
                <p>
                  二〇二六年六月一日，另一瓶没有开封的水立在吉苑路十七号的地下车库。
                  粉笔圈里画着一个十字。十年的旧案刚刚合上，新的卷宗已经打开。
                </p>
                <div className="volume-end-meta">
                  <span>{bookMeta.totalChars.toLocaleString("en-US")} 字全文完读</span>
                  <span>全书 {chapters.length} 节</span>
                  <span>第一卷 · 罪恶世界</span>
                </div>
                <div className="volume-end-actions">
                  <button onClick={() => setPanel("dossier")}>
                    <Icon name="folder" size={15} />
                    复查全部卷证
                  </button>
                  <button onClick={goHome}>
                    <Icon name="archive" size={15} />
                    归卷 · 返回封面
                  </button>
                  <button onClick={() => setPanel("about")}>
                    <Icon name="book" size={15} />
                    关于本卷
                  </button>
                </div>
                <div className="chalk-mark" aria-hidden="true">
                  <svg viewBox="0 0 300 180">
                    <ellipse cx="116" cy="92" rx="63" ry="48" />
                    <path d="M194 35v104M142 87h104" />
                    <path d="M258 116c-7 28-20 60-26 60" className="bottle-line" />
                  </svg>
                </div>
              </section>
            ) : null}

            <div className="stage-colophon">
              <span>DZ—016—008 / 第 {String(currentIndex + 1).padStart(2, "0")} 篇</span>
              <span>原文完整收录 · 未删节</span>
              <span>{chapter.chars.toLocaleString("en-US")} 字</span>
            </div>
          </div>
        </main>

        <aside className="margin-rail" aria-label="本卷边栏">
          <div className="rail-header">
            <span>本卷</span>
            <em>MARGINALIA</em>
          </div>
          <div className="rail-progress">
            <div className="rail-ring">
              <svg viewBox="0 0 72 72" aria-hidden="true">
                <circle cx="36" cy="36" r="31" className="ring-track" />
                <circle
                  cx="36"
                  cy="36"
                  r="31"
                  className="ring-value"
                  strokeDasharray={circleStroke(pct).dasharray}
                  strokeDashoffset={circleStroke(pct).offset}
                />
              </svg>
              <span>{pct}<i>%</i></span>
            </div>
            <div>
              <b>{part?.title ?? "序章"}</b>
              <span>{meta.date}</span>
            </div>
          </div>
          <div className="rail-card rail-quote">
            <span className="rail-label">原文摘句</span>
            <p>{meta.epigraph}</p>
            <button onClick={() => setPanel("dossier")}>查看卷证</button>
          </div>
          <div className="rail-card rail-exhibits">
            <div className="rail-label-row">
              <span className="rail-label">随卷附件</span>
              <button onClick={() => setPanel("dossier")}>{unlockedEvidence.length} 件</button>
            </div>
            {spineEvidence.length ? (
              spineEvidence.map((item) => (
                <button
                  className="rail-exhibit"
                  key={item.id}
                  onClick={() => setPanel("dossier")}
                >
                  {item.image ? (
                    <img src={`./images/${item.image}.jpg`} alt="" loading="lazy" />
                  ) : (
                    <span className="rail-doc">
                      <Icon name="note" size={18} />
                    </span>
                  )}
                  <span>
                    <em>{item.code} / {item.kind}</em>
                    <b>{item.title}</b>
                  </span>
                  <Icon name="arrowUpRight" size={13} />
                </button>
              ))
            ) : (
              <p className="rail-empty">随阅读解锁更多卷证。</p>
            )}
          </div>
          <button className="rail-notes" onClick={() => setPanel("notes")}>
            <Icon name="note" size={15} />
            <span>
              <b>书签与批注</b>
              <em>{allBookmarks.length} 枚书签 · {notesHere.length} 条本章批注</em>
            </span>
            <Icon name="right" size={14} />
          </button>
          <div className="rail-stamp" aria-hidden="true">
            <span>虚构</span>
            <em>READING COPY</em>
          </div>
          <div className="rail-shortcuts">
            <span><kbd>/</kbd> 检索</span>
            <span><kbd>B</kbd> 书签</span>
            <span><kbd>F</kbd> 专注</span>
            <span><kbd>←</kbd><kbd>→</kbd> 翻篇</span>
          </div>
        </aside>
      </div>

      {focus && (
        <button className="focus-exit" onClick={() => setFocus(false)}>
          <Icon name="close" size={14} />
          退出专注
        </button>
      )}

      <nav className="mobile-dock" aria-label="移动阅读工具栏">
        <button onClick={() => setPanel("contents")}>
          <Icon name="menu" size={18} />
          <span>目录</span>
        </button>
        <button onClick={() => setPanel("search")}>
          <Icon name="search" size={18} />
          <span>检索</span>
        </button>
        <button onClick={handleBookmark} className={bookmarkedHere ? "is-on" : ""}>
          <Icon name={bookmarkedHere ? "bookmarkFill" : "bookmark"} size={18} />
          <span>书签</span>
        </button>
        <button onClick={() => setPanel("notes")}>
          <Icon name="note" size={18} />
          <span>批注</span>
          {notesHere.length > 0 && <i>{notesHere.length}</i>}
        </button>
        <button onClick={() => setPanel("dossier")}>
          <Icon name="folder" size={18} />
          <span>卷证</span>
        </button>
      </nav>

      <Panels />

      <AnimatePresence>
        {selection && !composer && (
          <motion.div
            className="selection-bar"
            style={{ top: selection.top, left: selection.left }}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onPointerDown={(event) => event.preventDefault()}
          >
            <span className="selection-quote">“{selection.quote.slice(0, 22)}{selection.quote.length > 22 ? "…" : ""}”</span>
            <button
              onMouseDown={() => {
                setComposer({ quote: selection.quote, index: selection.index });
                setSelection(null);
              }}
            >
              <Icon name="note" size={14} />
              批注
            </button>
            <button
              onMouseDown={async () => {
                try {
                  await navigator.clipboard.writeText(selection.quote);
                  notify("摘录已复制");
                } catch {
                  notify("当前环境不允许写入剪贴板");
                }
                setSelection(null);
              }}
            >
              <Icon name="copy" size={14} />
              摘录
            </button>
            <button className="selection-close" onClick={() => setSelection(null)} aria-label="关闭选句工具">
              <Icon name="close" size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {composer && (
          <motion.div
            className="composer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setComposer(null);
            }}
          >
            <motion.div
              className="note-composer"
              role="dialog"
              aria-modal="true"
              aria-label="写下批注"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <header>
                <span>PRIVATE MARGINALIA</span>
                <b>写一条页边批注</b>
                <button onClick={() => setComposer(null)} aria-label="关闭批注">
                  <Icon name="close" size={16} />
                </button>
              </header>
              <blockquote>“{composer.quote}”</blockquote>
              <textarea
                ref={composerRef}
                value={noteBody}
                maxLength={1200}
                onChange={(event) => setNoteBody(event.target.value)}
                placeholder="这条线索让你想到了什么？批注只保存在这台设备上。"
                aria-label="批注内容"
              />
              <footer>
                <span>{noteBody.length} / 1200 · 仅本机可见</span>
                <div>
                  <button className="ghost-small" onClick={() => setComposer(null)}>
                    取消
                  </button>
                  <button className="primary-small" onClick={saveNote} disabled={!noteBody.trim()}>
                    写进卷宗
                  </button>
                </div>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Toaster />
    </div>
  );
}
