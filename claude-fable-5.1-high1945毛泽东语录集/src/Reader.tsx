import { useEffect, useMemo, useState } from "react";
import { chapters, type Block } from "./content/chapters";
import { Img, go, saveLast, useReveal, useScrollProgress, type Prefs } from "./lib";

function Blocks({ blocks }: { blocks: Block[] }) {
  let firstP = true;
  // group consecutive marginalia into one block
  const grouped: (Block | { t: "notes"; items: string[] })[] = [];
  for (const b of blocks) {
    const last = grouped[grouped.length - 1];
    if (b.t === "note" && last && last.t === "notes") last.items.push(b.s);
    else if (b.t === "note") grouped.push({ t: "notes", items: [b.s] });
    else grouped.push(b);
  }
  return (
    <>
      {grouped.map((b, i) => {
        if (b.t === "hr") return <div key={i} className="hr-orn reveal" aria-hidden><span>❖</span></div>;
        if (b.t === "quote")
          return (
            <blockquote key={i} className="quote-block reveal">
              <span className="quote-label">語錄集</span>
              {b.n && <span className="quote-num">【{b.n}】</span>}
              {b.s}
            </blockquote>
          );
        if (b.t === "notes")
          return (
            <div key={i} className="note-block reveal" aria-label="批注">
              {b.items.map((s, j) => (
                <p key={j}>{s}</p>
              ))}
            </div>
          );
        const cls = firstP ? "first-para reveal" : "reveal";
        firstP = false;
        return <p key={i} className={cls}>{b.s}</p>;
      })}
    </>
  );
}

export default function Reader({ id, prefs, setPrefs }: { id: string; prefs: Prefs; setPrefs: (p: Prefs) => void }) {
  const idx = Math.max(0, chapters.findIndex((c) => c.id === id));
  const ch = chapters[idx];
  const prev = chapters[idx - 1];
  const next = chapters[idx + 1];
  const [tocOpen, setTocOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const progress = useScrollProgress();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    saveLast(ch.id);
    setTocOpen(false);
    document.title = `${ch.num} ${ch.title} · 白紙本`;
  }, [ch.id, ch.num, ch.title]);

  useReveal([ch.id]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight" && next) go(`#/read/${next.id}`);
      if (e.key === "ArrowLeft" && prev) go(`#/read/${prev.id}`);
      if (e.key === "Escape") { setTocOpen(false); setToolsOpen(false); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [prev, next]);

  const minutes = useMemo(() => Math.max(1, Math.round(ch.chars / 420)), [ch.chars]);

  return (
    <div className="relative">
      <div className="progress" style={{ width: `${progress * 100}%` }} />

      {/* ---------- top bar ---------- */}
      <div
        className="fixed inset-x-0 top-0 z-40 border-b border-[var(--line)] backdrop-blur-md"
        style={{ background: "color-mix(in srgb, var(--paper) 82%, transparent)" }}
      >
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <button
              className="toc-item text-sm tracking-[0.25em] text-[var(--ink-2)] hover:text-[var(--vermilion)] lg:hidden"
              onClick={() => setTocOpen((v) => !v)}
              aria-label="目录"
            >
              目录
            </button>
            <a href="#/" className="font-kai text-base tracking-[0.3em] hover:text-[var(--vermilion)]">白紙本</a>
          </div>
          <div className="hidden items-center gap-2 text-xs tracking-[0.2em] text-[var(--muted)] sm:flex">
            <span className="text-[var(--vermilion)]">{ch.num}</span>
            <span>{ch.title}</span>
            <span className="mx-2 opacity-50">·</span>
            <span>{ch.date}</span>
          </div>
          <div className="relative flex items-center gap-3">
            <button
              className="text-xs tracking-[0.25em] text-[var(--ink-2)] hover:text-[var(--vermilion)]"
              onClick={() => setPrefs({ ...prefs, theme: prefs.theme === "paper" ? "night" : "paper" })}
              aria-label="切换日夜"
            >
              {prefs.theme === "paper" ? "夜读" : "纸色"}
            </button>
            <button
              className="text-xs tracking-[0.25em] text-[var(--ink-2)] hover:text-[var(--vermilion)]"
              onClick={() => setToolsOpen((v) => !v)}
              aria-label="字号"
            >
              字号
            </button>
            {toolsOpen && (
              <div
                className="anim-fade-up absolute right-0 top-10 w-60 border border-[var(--line)] p-4 shadow-xl"
                style={{ background: "var(--paper-2)" }}
              >
                <div className="mb-2 flex items-center justify-between text-xs tracking-[0.2em] text-[var(--muted)]">
                  <span>正文字号</span>
                  <span>{prefs.size}px</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={24}
                  step={1}
                  value={prefs.size}
                  onChange={(e) => setPrefs({ ...prefs, size: Number(e.target.value) })}
                  className="range w-full"
                />
                <div className="mt-3 flex justify-between font-kai text-[var(--ink-2)]">
                  <span className="text-sm">小</span>
                  <span className="text-xl">大</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1400px] gap-0 px-0 pt-14 lg:px-6">
        {/* ---------- sidebar toc (desktop) ---------- */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-[var(--line)] py-10 pr-6 lg:block">
          <div className="mb-5 text-xs tracking-[0.3em] text-[var(--muted)]">目 录</div>
          <ol className="space-y-1">
            {chapters.map((c) => (
              <li key={c.id}>
                <a
                  href={`#/read/${c.id}`}
                  className={`toc-item flex items-baseline gap-3 py-1.5 text-sm ${c.id === ch.id ? "active" : "text-[var(--ink-2)]"}`}
                >
                  <span className="font-kai w-7 shrink-0 text-xs text-[var(--muted)]">{c.num}</span>
                  <span className="tracking-[0.1em]">{c.title}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-8 border-t border-[var(--line)] pt-5 text-xs leading-6 tracking-[0.15em] text-[var(--muted)]">
            <a href="#/yulu" className="block hover:text-[var(--vermilion)]">附一 · 語錄集全文</a>
            <a href="#/notes" className="block hover:text-[var(--vermilion)]">附二 · 史实与虚构</a>
          </div>
        </aside>

        {/* ---------- mobile toc drawer ---------- */}
        {tocOpen && (
          <div className="fixed inset-0 z-30 lg:hidden" onClick={() => setTocOpen(false)}>
            <div className="absolute inset-0 bg-black/30 anim-fade-in" />
            <div
              className="anim-fade-up absolute left-0 top-14 bottom-0 w-72 overflow-y-auto border-r border-[var(--line)] p-6"
              style={{ background: "var(--paper)" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 text-xs tracking-[0.3em] text-[var(--muted)]">目 录</div>
              <ol className="space-y-1">
                {chapters.map((c) => (
                  <li key={c.id}>
                    <a href={`#/read/${c.id}`} className={`toc-item flex items-baseline gap-3 py-2 ${c.id === ch.id ? "active" : ""}`}>
                      <span className="font-kai w-7 shrink-0 text-xs text-[var(--muted)]">{c.num}</span>
                      <span className="tracking-[0.1em]">{c.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
              <div className="mt-6 border-t border-[var(--line)] pt-4 text-xs leading-7 tracking-[0.15em] text-[var(--muted)]">
                <a href="#/yulu" className="block">附一 · 語錄集全文</a>
                <a href="#/notes" className="block">附二 · 史实与虚构</a>
                <a href="#/" className="block">← 回到封面</a>
              </div>
            </div>
          </div>
        )}

        {/* ---------- article ---------- */}
        <article key={ch.id} className="min-w-0 flex-1">
          <header className="relative">
            <div className="relative aspect-[21/9] w-full overflow-hidden bg-[var(--paper-3)] sm:aspect-[21/8]">
              <Img name={ch.image} alt={`${ch.title} 章首木刻`} className="woodcut anim-zoom h-full w-full object-cover" loading="eager" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 40%, color-mix(in srgb, var(--paper) 70%, transparent) 75%, var(--paper) 100%)" }} />
            </div>
            <div className="mx-auto -mt-16 max-w-[42rem] px-6 sm:-mt-24 sm:px-8">
              <div className="flex items-end gap-6">
                <span className="seal anim-fade-in delay-1">{ch.num}</span>
                <h1 className="anim-ink text-4xl font-bold tracking-[0.2em] sm:text-5xl">{ch.title}</h1>
              </div>
              <div className="anim-fade-up delay-2 mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tracking-[0.25em] text-[var(--muted)]">
                <span>{ch.date}</span>
                <span className="opacity-50">·</span>
                <span>约 {ch.chars} 字 · {minutes} 分钟</span>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[42rem] px-6 pb-16 pt-12 sm:px-8">
            <div className="prose-cn">
              <Blocks blocks={ch.blocks} />
            </div>

            {/* ---------- chapter end ---------- */}
            <div className="mt-20 border-t border-[var(--line)] pt-10">
              <div className="flex items-center justify-between gap-4">
                {prev ? (
                  <a href={`#/read/${prev.id}`} className="group flex items-center gap-3 text-sm text-[var(--ink-2)] hover:text-[var(--vermilion)]">
                    <span className="transition-transform group-hover:-translate-x-1">←</span>
                    <span><span className="font-kai text-xs text-[var(--muted)]">{prev.num} </span>{prev.title}</span>
                  </a>
                ) : <span />}
                {next ? (
                  <a href={`#/read/${next.id}`} className="group flex items-center gap-3 text-sm text-[var(--ink-2)] hover:text-[var(--vermilion)]">
                    <span><span className="font-kai text-xs text-[var(--muted)]">{next.num} </span>{next.title}</span>
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </a>
                ) : (
                  <a href="#/notes" className="group flex items-center gap-3 text-sm text-[var(--ink-2)] hover:text-[var(--vermilion)]">
                    <span>附二 · 史实与虚构</span>
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </a>
                )}
              </div>

              {next && (
                <a
                  href={`#/read/${next.id}`}
                  className="group relative mt-10 block overflow-hidden border border-[var(--line)] transition-colors hover:border-[var(--vermilion)]"
                >
                  <div className="absolute inset-0 opacity-25 transition-opacity duration-700 group-hover:opacity-40">
                    <Img name={next.image} alt="" className="woodcut h-full w-full object-cover" />
                  </div>
                  <div className="relative flex items-center justify-between p-6">
                    <div>
                      <div className="text-xs tracking-[0.3em] text-[var(--muted)]">下一章</div>
                      <div className="mt-2 flex items-baseline gap-3">
                        <span className="font-kai text-[var(--vermilion)]">{next.num}</span>
                        <span className="text-2xl font-bold tracking-[0.2em]">{next.title}</span>
                      </div>
                      <div className="mt-1 text-xs tracking-[0.2em] text-[var(--muted)]">{next.date}</div>
                    </div>
                    <span className="text-2xl text-[var(--muted)] transition-transform group-hover:translate-x-2">→</span>
                  </div>
                </a>
              )}
              {!next && (
                <div className="mt-10 text-center font-kai text-[var(--muted)]">
                  <div className="text-2xl tracking-[0.5em]">全书完</div>
                  <div className="mt-3 text-xs tracking-[0.3em]">一九四五年八月 — 一九六四年一月</div>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
