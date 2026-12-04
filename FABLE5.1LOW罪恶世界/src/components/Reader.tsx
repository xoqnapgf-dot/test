import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ARCHIVE_UNIT, book, CASE_NO, chapters, partEvidence, totalPages } from "../lib/book";
import type { Settings, State } from "../lib/store";
import Photo from "./Photo";
import { IconBack, IconBookmark, IconList, IconNext, IconPrev, IconSettings } from "./Icons";

interface Props {
  chapter: number;
  initialPara: number;
  state: State;
  onNavigate: (chapter: number, para?: number) => void;
  onIndex: () => void;
  onScroll: (chapter: number, para: number) => void;
  onFinished: (chapter: number) => void;
  onBookmark: (chapter: number, para: number, excerpt: string) => void;
  onRemoveBookmark: (createdAt: number) => void;
  setSettings: (p: Partial<Settings>) => void;
}

export default function Reader(props: Props) {
  const { chapter, initialPara, state, onNavigate, onIndex, onScroll, onFinished, onBookmark, onRemoveBookmark, setSettings } = props;
  const ch = chapters[chapter];
  const { settings } = state;
  const [curPara, setCurPara] = useState(initialPara);
  const [showSettings, setShowSettings] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [reachedEnd, setReachedEnd] = useState(state.finished.includes(chapter));
  const [stampNow, setStampNow] = useState(false);
  const [toolbarHidden, setToolbarHidden] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);

  const bookmarkedParas = useMemo(() => {
    const m = new Map<number, number>();
    state.bookmarks.filter((b) => b.chapter === chapter).forEach((b) => m.set(b.para, b.createdAt));
    return m;
  }, [state.bookmarks, chapter]);

  // Reset per chapter & restore scroll position
  useEffect(() => {
    setSelected(null);
    setShowSettings(false);
    setReachedEnd(state.finished.includes(chapter));
    setStampNow(false);
    setCurPara(initialPara);
    const t = setTimeout(() => {
      const el = sheetRef.current?.querySelector<HTMLElement>(`[data-para="${initialPara}"]`);
      if (el && initialPara > 0) {
        const y = el.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: y, behavior: "auto" });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter]);

  // Track paragraphs in view
  useEffect(() => {
    const root = sheetRef.current;
    if (!root) return;
    const paras = Array.from(root.querySelectorAll<HTMLElement>("[data-para]"));
    const visible = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const i = Number((e.target as HTMLElement).dataset.para);
          if (e.isIntersecting) visible.add(i);
          else visible.delete(i);
        });
        if (visible.size) {
          const min = Math.min(...visible);
          setCurPara(min);
          onScroll(chapter, min);
          if (visible.has(paras.length - 1)) {
            setReachedEnd((r) => {
              if (!r) setStampNow(true);
              return true;
            });
            onFinished(chapter);
          }
        }
      },
      { rootMargin: "-80px 0px -40% 0px", threshold: 0 }
    );
    paras.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [chapter, onScroll, onFinished, settings.fontSize, settings.lineHeight]);

  // Scroll progress + toolbar auto-hide
  useEffect(() => {
    const onS = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setScrollPct(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      const dy = window.scrollY - lastY.current;
      if (Math.abs(dy) > 6) {
        setToolbarHidden(dy > 0 && window.scrollY > 160);
        lastY.current = window.scrollY;
      }
    };
    window.addEventListener("scroll", onS, { passive: true });
    onS();
    return () => window.removeEventListener("scroll", onS);
  }, []);

  // Keyboard
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" && chapter < chapters.length - 1) onNavigate(chapter + 1, 0);
      if (e.key === "ArrowLeft" && chapter > 0) onNavigate(chapter - 1, 0);
      if (e.key === "Escape") {
        if (showSettings) setShowSettings(false);
        else if (selected != null) setSelected(null);
        else onIndex();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [chapter, onNavigate, onIndex, showSettings, selected]);

  const toggleBookmark = useCallback(
    (i: number) => {
      const existing = bookmarkedParas.get(i);
      if (existing) onRemoveBookmark(existing);
      else onBookmark(chapter, i, ch.paragraphs[i].slice(0, 60));
      setSelected(null);
    },
    [bookmarkedParas, onBookmark, onRemoveBookmark, chapter, ch]
  );

  const page = ch.pageStart + Math.min(ch.pageCount - 1, Math.floor((curPara / Math.max(1, ch.paragraphs.length)) * ch.pageCount));
  const ev = ch.firstOfPart ? partEvidence[ch.partIndex] : undefined;
  const themeClass = settings.theme === "night" ? "paper-night" : settings.theme === "lamp" ? "paper-lamp" : "";
  const inkColor = settings.theme === "night" ? "#2a241e" : "var(--ink)";

  return (
    <div className="relative z-10 min-h-screen w-full">
      {/* scroll progress line */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-black/30">
        <div className="h-full bg-[color:var(--red)] transition-[width] duration-150" style={{ width: `${scrollPct * 100}%` }} />
      </div>

      {/* toolbar */}
      <motion.div
        animate={{ y: toolbarHidden ? -80 : 0, opacity: toolbarHidden ? 0 : 1 }}
        transition={{ duration: 0.3 }}
        className="fixed top-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-[880px]"
      >
        <div className="tool rounded-md flex items-center gap-1 px-1.5 py-1.5">
          <ToolBtn onClick={onIndex} label="目录"><IconList /></ToolBtn>
          <ToolBtn onClick={() => onNavigate(chapter - 1, 0)} disabled={chapter === 0} label="上一章"><IconPrev /></ToolBtn>
          <ToolBtn onClick={() => onNavigate(chapter + 1, 0)} disabled={chapter === chapters.length - 1} label="下一章"><IconNext /></ToolBtn>
          <div className="flex-1 min-w-0 text-center px-2">
            <div className="truncate text-[13px] sm:text-sm tracking-[0.12em] text-[#f0e6d2]">
              <span className="hand-mono text-[#d8c7a4]/80 mr-2">{ch.label}</span>
              {ch.title}
            </div>
            <div className="typewriter text-[9px] text-[#d8c7a4]/50 tracking-[0.25em] hidden sm:block">
              P.{String(page).padStart(3, "0")} / {totalPages} · {Math.round(scrollPct * 100)}%
            </div>
          </div>
          <ToolBtn onClick={() => toggleBookmark(curPara)} label="书签" active={bookmarkedParas.has(curPara)}><IconBookmark filled={bookmarkedParas.has(curPara)} /></ToolBtn>
          <ToolBtn onClick={() => setShowSettings((s) => !s)} label="设置" active={showSettings}><IconSettings /></ToolBtn>
        </div>

        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="tool mt-2 rounded-md p-4 sm:p-5 ml-auto w-full sm:w-[360px]"
            >
              <SettingsPanel settings={settings} setSettings={setSettings} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* sheet */}
      <div className="px-2 sm:px-4 pt-[84px] pb-16 sm:pt-24 flex justify-center" onClick={() => showSettings && setShowSettings(false)}>
        <AnimatePresence mode="wait">
          <motion.article
            key={chapter}
            ref={sheetRef}
            initial={{ opacity: 0, y: 40, rotate: 0.8 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -30, rotate: -0.6, transition: { duration: 0.25 } }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
            className={`paper ${themeClass} sheet-enter relative w-full max-w-[880px] rounded-[3px] px-5 py-10 sm:px-14 sm:py-14 md:px-20`}
            style={{ color: inkColor }}
          >
            <div className="paper-under rotate-[0.4deg]" />
            <div className="paper-under -rotate-[0.5deg] translate-x-[3px]" />

            {/* running head */}
            <header className="flex items-center justify-between typewriter text-[9px] sm:text-[10px] text-[color:var(--ink-faint)] tracking-[0.25em] border-b border-[color:var(--ink)]/25 pb-2">
              <span className="truncate">{ARCHIVE_UNIT} · {CASE_NO}</span>
              <span className="shrink-0 ml-3">{ch.part.label} · {ch.part.title}</span>
            </header>

            {/* vertical side label (desktop) */}
            <div className="hidden md:block absolute left-6 top-28 [writing-mode:vertical-rl] typewriter text-[10px] text-[color:var(--ink-faint)]/70 tracking-[0.4em]">
              {book.title} · {book.volume}
            </div>

            {/* Part divider */}
            {ch.firstOfPart && ch.partIndex > 0 && (
              <div className="mt-8 mb-10">
                <div className="kraft relative -mx-5 sm:-mx-14 md:-mx-20 px-6 sm:px-14 md:px-20 py-8 sm:py-10 shadow-[inset_0_6px_12px_rgba(0,0,0,0.12),inset_0_-6px_12px_rgba(0,0,0,0.12)]">
                  <div className="typewriter text-[10px] tracking-[0.35em] text-[#3b2a16]/70">PART {["0", "I", "II", "III", "IV"][ch.partIndex]}</div>
                  <div className="mt-2 flex items-baseline gap-4">
                    <span className="text-lg sm:text-xl font-bold tracking-[0.3em] text-[#2b1f12]">{ch.part.label}</span>
                    <span className="text-3xl sm:text-5xl font-bold tracking-[0.25em] text-[#2b1f12]">{ch.part.title}</span>
                  </div>
                  <div className="absolute right-6 sm:right-14 top-1/2 -translate-y-1/2 rotate-[8deg]">
                    <span className="stamp !text-[11px] sm:!text-xs">归档</span>
                  </div>
                </div>
              </div>
            )}

            {/* chapter heading */}
            <div className={`${ch.firstOfPart && ch.partIndex > 0 ? "" : "mt-10 sm:mt-14"} text-center`}>
              <div className="hand-mono text-base sm:text-lg text-[color:var(--ink-soft)] tracking-[0.3em]">{ch.label}</div>
              {ch.title && (
                <h1 className="mt-2 text-3xl sm:text-[2.6rem] font-bold tracking-[0.3em] leading-tight">{ch.title}</h1>
              )}
              <div className="mx-auto mt-5 flex items-center justify-center gap-2">
                <span className="h-px w-10 bg-[color:var(--ink)]/50" />
                <span className="h-1.5 w-1.5 rotate-45 bg-[color:var(--red)]/80" />
                <span className="h-px w-10 bg-[color:var(--ink)]/50" />
              </div>
            </div>

            {/* evidence photo for first chapter of part */}
            {ev && (
              <div className="mt-10 flex justify-center sm:justify-end sm:float-right sm:ml-8 sm:mb-4 sm:w-[260px]">
                <Photo src={ev.src} caption={ev.caption} tag={ev.tag} rotate={ch.partIndex % 2 ? 1.8 : -2.2} />
              </div>
            )}

            {/* body */}
            <div
              className="prose-book mt-10"
              style={{
                fontSize: settings.fontSize,
                lineHeight: settings.lineHeight,
                ["--para-gap" as string]: settings.paraGap,
              }}
            >
              {ch.paragraphs.map((p, i) => {
                const marked = bookmarkedParas.has(i);
                const isSel = selected === i;
                return (
                  <p
                    key={i}
                    data-para={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(isSel ? null : i);
                    }}
                    className={`relative cursor-text transition-colors duration-200 rounded-[2px] ${isSel ? "bg-[color:var(--red)]/[0.07]" : ""}`}
                  >
                    {marked && (
                      <span className="absolute -left-4 sm:-left-8 top-[0.35em] h-[1.1em] w-[5px] bg-[color:var(--red)]/80 rounded-r-sm shadow-[1px_1px_2px_rgba(0,0,0,0.3)]" aria-hidden />
                    )}
                    {p}
                    {isSel && (
                      <span className="absolute -right-1 -bottom-3 translate-y-full z-20" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => toggleBookmark(i)} className="btn-paper rounded-sm px-3 py-1 text-[12px] tracking-[0.2em] whitespace-nowrap">
                          {marked ? "撤下书签" : "夹入书签"}
                        </button>
                      </span>
                    )}
                  </p>
                );
              })}
              <div className="clear-both" />
            </div>

            {/* chapter end */}
            <div className="mt-14 relative">
              <div className="flex items-center justify-center gap-3 text-[color:var(--ink-faint)]">
                <span className="h-px w-16 bg-current/40" />
                <span className="hand text-sm tracking-[0.4em]">{chapter === chapters.length - 1 ? (book.ending ?? "全卷完") : "本章完"}</span>
                <span className="h-px w-16 bg-current/40" />
              </div>
              {reachedEnd && (
                <div className={`absolute right-2 sm:right-10 -top-8 ${stampNow ? "stamp-anim" : "rotate-[-11deg]"}`}>
                  <div className="stamp stamp-round !text-[10px] sm:!text-[12px]">
                    <span className="text-[0.7em] tracking-[0.15em]">渡州市公安局</span>
                    <span className="my-[1px] text-[1.7em] font-bold tracking-[0.3em]">已阅</span>
                    <span className="typewriter text-[0.65em] tracking-widest">2026.06.01</span>
                  </div>
                </div>
              )}
            </div>

            {/* nav */}
            <div className="mt-14 flex items-center justify-between gap-3">
              <button
                onClick={() => onNavigate(chapter - 1, 0)}
                disabled={chapter === 0}
                className="btn-paper rounded-sm px-4 py-2.5 text-sm tracking-[0.2em] flex items-center gap-2"
              >
                <IconBack /> <span className="hidden sm:inline">{chapter > 0 ? `${chapters[chapter - 1].label}` : "—"}</span><span className="sm:hidden">上一章</span>
              </button>
              <button onClick={onIndex} className="hand text-sm text-[color:var(--ink-soft)] underline underline-offset-4 decoration-dotted">
                回到目录
              </button>
              {chapter < chapters.length - 1 ? (
                <button
                  onClick={() => onNavigate(chapter + 1, 0)}
                  className="btn-paper rounded-sm px-4 py-2.5 text-sm tracking-[0.2em] font-bold flex items-center gap-2"
                >
                  <span className="hidden sm:inline">{chapters[chapter + 1].label}　{chapters[chapter + 1].title}</span>
                  <span className="sm:hidden">下一章</span> <IconNext />
                </button>
              ) : (
                <button onClick={onIndex} className="btn-paper rounded-sm px-4 py-2.5 text-sm tracking-[0.2em] font-bold">
                  归档完成
                </button>
              )}
            </div>

            {/* footer */}
            <footer className="mt-10 flex items-center justify-between typewriter text-[9px] sm:text-[10px] text-[color:var(--ink-faint)] tracking-[0.25em] border-t border-[color:var(--ink)]/25 pt-2">
              <span>{ch.label} {ch.title}</span>
              <span>P.{String(page).padStart(3, "0")} — {String(ch.pageStart + ch.pageCount - 1).padStart(3, "0")}</span>
            </footer>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}

function ToolBtn({ children, onClick, label, disabled, active }: { children: React.ReactNode; onClick: () => void; label: string; disabled?: boolean; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`h-10 w-10 sm:h-10 sm:w-11 rounded flex items-center justify-center disabled:opacity-30 ${active ? "bg-[rgba(255,220,170,0.14)] text-[#ffd79a]" : ""}`}
    >
      {children}
    </button>
  );
}

function SettingsPanel({ settings, setSettings }: { settings: Settings; setSettings: (p: Partial<Settings>) => void }) {
  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex items-center gap-3 py-2 border-b border-white/10 last:border-0">
      <div className="w-[4.5em] shrink-0 text-[12px] tracking-[0.2em] text-[#d8c7a4]">{label}</div>
      <div className="flex-1 flex items-center gap-2">{children}</div>
    </div>
  );
  const Step = ({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
    <button onClick={onClick} disabled={disabled} className="h-8 w-9 rounded border border-white/15 text-sm disabled:opacity-30 hover:bg-white/10">
      {children}
    </button>
  );
  return (
    <div className="text-[#f0e6d2]">
      <div className="typewriter text-[10px] text-[#d8c7a4]/60 tracking-[0.3em] mb-1">READING SETTINGS · 阅读设置</div>
      <Row label="字号">
        <Step onClick={() => setSettings({ fontSize: Math.max(14, settings.fontSize - 1) })} disabled={settings.fontSize <= 14}>A−</Step>
        <span className="hand-mono w-10 text-center text-sm">{settings.fontSize}</span>
        <Step onClick={() => setSettings({ fontSize: Math.min(26, settings.fontSize + 1) })} disabled={settings.fontSize >= 26}>A+</Step>
      </Row>
      <Row label="行距">
        {[1.7, 1.95, 2.2].map((v) => (
          <button key={v} onClick={() => setSettings({ lineHeight: v })} className={`h-8 px-3 rounded border text-xs ${settings.lineHeight === v ? "border-[#ffd79a] text-[#ffd79a]" : "border-white/15 hover:bg-white/10"}`}>
            {v === 1.7 ? "紧" : v === 1.95 ? "中" : "松"}
          </button>
        ))}
      </Row>
      <Row label="段距">
        {[0.3, 0.55, 0.9].map((v) => (
          <button key={v} onClick={() => setSettings({ paraGap: v })} className={`h-8 px-3 rounded border text-xs ${settings.paraGap === v ? "border-[#ffd79a] text-[#ffd79a]" : "border-white/15 hover:bg-white/10"}`}>
            {v === 0.3 ? "密" : v === 0.55 ? "中" : "疏"}
          </button>
        ))}
      </Row>
      <Row label="光线">
        {([["day", "日光"], ["lamp", "台灯"], ["night", "夜读"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setSettings({ theme: k })} className={`h-8 px-3 rounded border text-xs ${settings.theme === k ? "border-[#ffd79a] text-[#ffd79a]" : "border-white/15 hover:bg-white/10"}`}>
            {l}
          </button>
        ))}
      </Row>
      <div className="typewriter text-[9px] text-[#d8c7a4]/40 tracking-widest mt-2">← → 翻章 · ESC 返回 · 点击段落可夹书签</div>
    </div>
  );
}
