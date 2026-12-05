import { useEffect, useRef, useState } from "react";
import { CHAPTERS, splitTitle, type Block, type Chapter } from "./story/parse";
import { META, NOTES, TIMELINE } from "./story/meta";

/* ---------------- 图标：两只杯子 ---------------- */
/** 祥子：靛蓝边茶杯 */
function TeaCup({ className = "", size = 22 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M3.5 9.5h13v1.2a6.5 6.5 0 0 1-13 0z" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M3.6 9.5h12.8" stroke="var(--saki)" strokeWidth="1.6" />
      <path d="M16.4 11.2h1.3a2.2 2.2 0 0 1 0 4.4h-2.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 19.6h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M8.5 6.8c-.8-1 .8-1.6 0-2.8M11.5 6.8c-.8-1 .8-1.6 0-2.8" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}
/** 初音：白色马克杯 */
function Mug({ className = "", size = 22 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M5 8h10v9.2a2.3 2.3 0 0 1-2.3 2.3H7.3A2.3 2.3 0 0 1 5 17.2z" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.6 10.2h8.8" stroke="var(--uika)" strokeWidth="1.6" />
      <path d="M15 10.2h1.4a2.3 2.3 0 0 1 0 4.6H15" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8.5 5.8c-.8-1 .8-1.6 0-2.8M11.5 5.8c-.8-1 .8-1.6 0-2.8" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}
const PovIcon = ({ pov, size }: { pov: Chapter["pov"]; size?: number }) =>
  pov === "祥子" ? <TeaCup size={size} /> : <Mug size={size} />;

/* ---------------- 正文块 ---------------- */
function NoteBlock({ kind, lines }: { kind: string; lines: string[] }) {
  return (
    <div className={`note note-${kind} hand`}>
      {lines.map((l, i) => (
        <div key={i} className="ln">{l}</div>
      ))}
    </div>
  );
}

function BlockView({ b }: { b: Block }) {
  if (b.type === "p") return <p>{b.text}</p>;
  if (b.type === "break")
    return (
      <div className="scene-break" role="separator" aria-label="场景转换">
        <i style={{ background: "var(--saki)" }} />
        <i style={{ background: "var(--uika)" }} />
      </div>
    );
  return <NoteBlock kind={b.kind} lines={b.lines} />;
}

function ChapterView({ ch }: { ch: Chapter }) {
  const { num, name } = splitTitle(ch.title);
  const next = CHAPTERS[ch.index + 1];
  const isLatin = /^[a-z\s]+$/i.test(name);
  return (
    <section id={`ch-${ch.index}`} data-ch={ch.index} className="scroll-mt-20 px-5 sm:px-8 pt-24 pb-10">
      <header className="prose-cn mb-14">
        <div className="hand ledger-head text-[0.92em]">
          {ch.ledger.map((s, i) => (
            <span key={i}>{s}</span>
          ))}
        </div>
        <div className="mt-7 flex items-end gap-4">
          <span className="text-[var(--ink-3)] text-[0.95em] tracking-[0.3em] pb-[0.35em]">{num}</span>
          <h2 className={`m-0 font-semibold leading-tight text-[1.9em] sm:text-[2.2em] tracking-[0.06em] ${isLatin ? "latin font-normal tracking-normal text-[2.3em] sm:text-[2.6em]" : ""}`}>
            {name}
          </h2>
        </div>
        <div className="mt-5 flex items-center gap-2 text-[0.8em] text-[var(--ink-3)]">
          <span style={{ color: ch.pov === "祥子" ? "var(--saki)" : "var(--uika)" }}>
            <PovIcon pov={ch.pov} size={20} />
          </span>
          <span>{ch.pov}视角</span>
          <span className="flex-1 h-px bg-[var(--rule)] ml-3" />
        </div>
      </header>
      <div className="prose-cn">
        {ch.blocks.map((b, i) => (
          <BlockView key={i} b={b} />
        ))}
      </div>
      <div className="prose-cn mt-16 flex justify-between items-center text-[var(--ink-3)] [&>a]:text-[0.82em]">
        <a href="#toc" className="hover:text-[var(--ink)] transition-colors">回到目录</a>
        {next ? (
          <a href={`#ch-${next.index}`} className="group flex items-center gap-2 hover:text-[var(--ink)] transition-colors">
            <span>下一章 · {splitTitle(next.title).name}</span>
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
        ) : (
          <a href="#notes" className="hover:text-[var(--ink)] transition-colors">考据笔记 →</a>
        )}
      </div>
    </section>
  );
}

/* ---------------- 首屏 ---------------- */
function Hero() {
  return (
    <header className="relative">
      <div className="relative mx-auto max-w-[1400px] px-0 sm:px-6 pt-0 sm:pt-6">
        <div className="relative overflow-hidden sm:rounded-[3px] aspect-[3/2] max-h-[78vh] w-full">
          <img
            src="./images/cover.jpg"
            alt="清晨朝东的阳台栏杆上，一只盛着黑咖啡的白色马克杯，和一只盛着奶茶、杯口有一圈靛蓝细边的茶杯并排放着"
            className="absolute inset-0 h-full w-full object-cover object-[50%_62%]"
            width={1600}
            height={1067}
            fetchPriority="high"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[var(--paper)] via-[color-mix(in_srgb,var(--paper)_55%,transparent)] to-transparent" />
        </div>
      </div>
      <div className="relative -mt-4 sm:-mt-16 px-5 sm:px-8">
        <div className="mx-auto max-w-[34em] text-center">
          <p className="latin text-[var(--ink-3)] text-[1.15em] tracking-wide m-0">{META.latin}</p>
          <h1 className="m-0 mt-1 font-semibold text-[3.4em] sm:text-[4.4em] leading-none tracking-[0.18em] pl-[0.18em]">
            {META.title}
          </h1>
          <div className="mt-8 space-y-1 text-[1.02em] text-[var(--ink-2)] leading-[2]">
            {META.summary.map((s) => (
              <p key={s} className="m-0">{s}</p>
            ))}
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-2 gap-y-2 p-0 list-none text-[0.74em] text-[var(--ink-2)]">
            {META.tags.map((t, i) => (
              <li
                key={t}
                className="rounded-full border px-3 py-[0.2em]"
                style={{
                  borderColor: i === 0 ? "var(--saki)" : "var(--rule)",
                  color: i === 0 ? "var(--saki)" : undefined,
                }}
              >
                {t}
              </li>
            ))}
            <li className="rounded-full border border-[var(--rule)] px-3 py-[0.2em]">{META.wordCount}</li>
          </ul>
          <a
            href="#ch-0"
            className="mt-10 inline-flex items-center gap-3 rounded-full px-6 py-2.5 text-[0.88em] tracking-[0.2em] text-[var(--paper)] bg-[var(--ink)] hover:opacity-85 transition-opacity"
          >
            开始阅读
          </a>
        </div>
      </div>
    </header>
  );
}

function AuthorNote() {
  return (
    <section className="px-5 sm:px-8 pt-24">
      <div className="prose-cn">
        <h2 className="m-0 mb-6 text-[0.86em] font-normal tracking-[0.4em] text-[var(--ink-3)]">作者的话</h2>
        <div className="text-[0.9em] text-[var(--ink-2)] left-p">
          {META.authorNote.map((s) => (
            <p key={s} className="!leading-[1.95]">{s}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 目录：一页家计簿 ---------------- */
function Toc() {
  return (
    <section id="toc" className="scroll-mt-16 px-4 sm:px-8 pt-20">
      <div className="mx-auto max-w-[40rem]">
        <div className="flex items-baseline justify-between mb-4 px-1">
          <h2 className="m-0 text-[0.86em] font-normal tracking-[0.4em] text-[var(--ink-3)]">目录</h2>
          <span className="hand text-[0.82em] text-[var(--ink-3)]">家计簿 · 十月至四月</span>
        </div>
        <ol className="ledger-page grain list-none m-0 p-0 rounded-[2px] px-3 sm:px-6 pt-[3.4rem] pb-1 relative">
          <li className="absolute top-0 inset-x-0 h-[3.4rem] flex items-center px-3 sm:px-6 text-[0.7em] tracking-[0.3em] text-[var(--ink-3)]">
            <span className="hidden sm:block w-[7em]">日期</span>
            <span className="flex-1"><span className="sm:hidden">日期 · </span>摘要</span>
            <span>视角</span>
          </li>
          {CHAPTERS.map((ch) => {
            const { num, name } = splitTitle(ch.title);
            return (
              <li key={ch.index} className="ledger-row">
                <a
                  href={`#ch-${ch.index}`}
                  className="group flex items-center h-full px-1 -mx-1 rounded-[2px] hover:bg-[color-mix(in_srgb,var(--paper-2)_70%,transparent)] transition-colors"
                >
                  <span className="hand hidden sm:block w-[7em] shrink-0 text-[0.9em] text-[var(--ink-2)] truncate">{ch.ledger[0]}</span>
                  <span className="shrink-0 text-[0.78em] text-[var(--ink-3)] w-[1.8em]">{num}</span>
                  <span className="min-w-0 flex flex-col">
                    <span className="hand sm:hidden text-[0.66em] leading-tight text-[var(--ink-3)]">{ch.ledger[0]}</span>
                    <span className={`truncate text-[0.98em] leading-snug ${/^[a-z\s]+$/i.test(name) ? "latin text-[1.15em]" : ""}`}>{name}</span>
                  </span>
                  <span className="dot-leader hidden sm:block" />
                  <span className="hand hidden md:inline text-[0.78em] text-[var(--ink-3)] mr-3 max-w-[11em] truncate">{ch.ledger[1]}</span>
                  <span className="ml-auto sm:ml-0 shrink-0" style={{ color: ch.pov === "祥子" ? "var(--saki)" : "var(--uika)" }} title={`${ch.pov}视角`}>
                    <PovIcon pov={ch.pov} size={20} />
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[0.74em] text-[var(--ink-3)]">
          <span className="inline-flex items-center gap-1.5"><span style={{ color: "var(--saki)" }}><TeaCup size={17} /></span>祥子视角 · 红茶</span>
          <span className="inline-flex items-center gap-1.5"><span style={{ color: "var(--uika)" }}><Mug size={17} /></span>初音视角 · 咖啡</span>
        </p>
      </div>
    </section>
  );
}

/* ---------------- 考据笔记 ---------------- */
function Notes() {
  return (
    <section id="notes" className="scroll-mt-16 px-5 sm:px-8 pt-28 pb-24 mt-10 bg-[var(--paper-2)] grain">
      <div className="mx-auto max-w-[56rem]">
        <p className="latin text-[var(--ink-3)] text-[1.1em] m-0">post scriptum</p>
        <h2 className="m-0 mt-1 text-[1.7em] font-semibold tracking-[0.1em]">考据笔记</h2>
        <p className="mt-4 mb-0 text-[0.86em] text-[var(--ink-2)] leading-[1.9] max-w-[38em]">
          正文里哪些是原作，哪些是私设，分开写清楚。原作内容按资料库《00_剧情区》里的 Ave Mujica 剧情总纲、官方访谈汇总、剧场版资料汇总和 Our Notes 情节汇总核对。
        </p>

        <div className="mt-14 grid gap-14 md:grid-cols-[17rem_1fr] md:gap-12">
          {/* 时间轴 */}
          <div className="md:sticky md:top-20 md:self-start">
            <h3 className="m-0 mb-5 text-[0.8em] font-normal tracking-[0.35em] text-[var(--ink-3)]">时间轴</h3>
            <ol className="relative list-none m-0 p-0 pl-7">
              <span className="tl-line" />
              {TIMELINE.map((t, i) => {
                const inner = (
                  <>
                    <span
                      className="absolute -left-7 top-[0.42em] w-[15px] h-[15px] rounded-full border flex items-center justify-center bg-[var(--paper-2)]"
                      style={{ borderColor: t.canon ? "var(--ink-3)" : "var(--saki)" }}
                    >
                      {!t.canon && <span className="w-[7px] h-[7px] rounded-full" style={{ background: t.chapter !== undefined && CHAPTERS[t.chapter]?.pov === "初音" ? "var(--uika)" : "var(--saki)" }} />}
                    </span>
                    <span className={`hand block text-[0.8em] ${t.canon ? "text-[var(--ink-3)]" : "text-[var(--ink-2)]"}`}>
                      {t.date}{t.canon && " · 原作"}
                    </span>
                    <span className={`block text-[0.84em] leading-[1.7] ${t.canon ? "text-[var(--ink-3)]" : ""}`}>{t.text}</span>
                  </>
                );
                return (
                  <li key={i} className="relative mb-5">
                    {t.chapter !== undefined ? (
                      <a href={`#ch-${t.chapter}`} className="block hover:opacity-70 transition-opacity">{inner}</a>
                    ) : (
                      <div>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 笔记 */}
          <div className="space-y-12">
            {NOTES.map((n) => (
              <div key={n.head}>
                <h3 className="m-0 mb-4 text-[0.8em] font-normal tracking-[0.35em] text-[var(--ink-3)]">{n.head}</h3>
                <ul className="m-0 p-0 list-none space-y-3">
                  {n.items.map((it, i) => (
                    <li key={i} className="relative pl-5 text-[0.85em] leading-[1.9] text-[var(--ink-2)]">
                      <span className="absolute left-0 top-[0.85em] w-[6px] h-px bg-[var(--ink-3)]" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <footer className="mt-24 pt-8 border-t border-[var(--rule)] flex flex-wrap gap-x-6 gap-y-2 justify-between text-[0.72em] text-[var(--ink-3)]">
          <span>同人创作 · 角色与设定归 BanG Dream! / Bushiroad 所有</span>
          <span>两人份，不是同一份。</span>
        </footer>
      </div>
    </section>
  );
}

/* ---------------- 宽屏侧栏：账页的页边 ---------------- */
function SideRail({ current }: { current: number }) {
  return (
    <nav
      aria-label="章节"
      className="hidden 2xl:block fixed top-1/2 w-[12em] z-10 transition-opacity duration-500"
      style={{ left: "max(1.5rem, calc(50vw - 17em - 15em))", transform: "translateY(-50%)", opacity: current >= 0 ? 1 : 0, pointerEvents: current >= 0 ? "auto" : "none" }}
    >
      <p className="hand m-0 mb-3 text-[0.72em] text-[var(--ink-3)] tracking-[0.2em]">家计簿</p>
      <ol className="list-none m-0 p-0 border-l border-[var(--rule)]">
        {CHAPTERS.map((ch) => {
          const active = ch.index === current;
          return (
            <li key={ch.index}>
              <a
                href={`#ch-${ch.index}`}
                className="block py-[0.42em] pl-4 -ml-px border-l transition-colors"
                style={{
                  borderColor: active ? (ch.pov === "祥子" ? "var(--saki)" : "var(--uika)") : "transparent",
                  color: active ? "var(--ink)" : "var(--ink-3)",
                }}
              >
                <span className="hand block text-[0.66em] leading-tight opacity-80">{ch.ledger[0]}</span>
                <span className={`block text-[0.78em] leading-snug ${/^[a-z\s]+$/i.test(splitTitle(ch.title).name) ? "latin text-[0.9em]" : ""}`}>{splitTitle(ch.title).name}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------------- 顶栏 ---------------- */
function TopBar({ current, theme, setTheme, scale, setScale }: {
  current: number; theme: string; setTheme: (t: string) => void; scale: number; setScale: (n: number) => void;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        const p = max > 0 ? h.scrollTop / max : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        setVisible(h.scrollTop > window.innerHeight * 0.6);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  const ch = current >= 0 ? CHAPTERS[current] : null;
  const btn = "h-8 min-w-8 px-2 inline-flex items-center justify-center rounded-full text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)] transition-colors";
  return (
    <div
      className="fixed top-0 inset-x-0 z-20 transition-[transform,opacity] duration-300"
      style={{ transform: visible ? "none" : "translateY(-100%)", opacity: visible ? 1 : 0 }}
    >
      <div className="bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] backdrop-blur-md border-b border-[var(--rule)]">
        <div className="mx-auto max-w-[72rem] h-12 px-3 sm:px-5 flex items-center gap-2 text-[15px]">
          <a href="#top" className="font-semibold tracking-[0.15em] shrink-0">{META.title}</a>
          <span className="text-[var(--ink-3)] shrink-0">/</span>
          <span className="truncate text-[0.88em] text-[var(--ink-2)] min-w-0">
            {ch ? splitTitle(ch.title).name : current === -2 ? "考据笔记" : "目录"}
          </span>
          <div className="ml-auto flex items-center gap-0.5 shrink-0">
            <a href="#toc" className={btn} aria-label="目录" title="目录">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M5 7h14M5 12h14M5 17h9" /></svg>
            </a>
            <button className={btn} onClick={() => setScale(Math.max(0.88, +(scale - 0.06).toFixed(2)))} aria-label="缩小字号" title="缩小字号">
              <span className="text-[13px]">A</span>
            </button>
            <button className={btn} onClick={() => setScale(Math.min(1.3, +(scale + 0.06).toFixed(2)))} aria-label="放大字号" title="放大字号">
              <span className="text-[18px]">A</span>
            </button>
            <button className={btn} onClick={() => setTheme(theme === "night" ? "paper" : "night")} aria-label="切换日间/夜间" title="切换日间/夜间">
              {theme === "night" ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" /></svg>
              )}
            </button>
          </div>
        </div>
      </div>
      <div className="h-[2px] bg-transparent">
        <div
          ref={barRef}
          className="progress h-full"
          style={{ background: `linear-gradient(90deg, var(--saki), var(--uika))`, transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}

/* ---------------- App ---------------- */
function readPref<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
}

export default function App() {
  const [theme, setTheme] = useState<string>(() => readPref("lrf-theme", "paper"));
  const [scale, setScale] = useState<number>(() => readPref("lrf-scale", 1));
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("lrf-theme", JSON.stringify(theme)); } catch { /* file:// 下可能不可用 */ }
  }, [theme]);
  useEffect(() => {
    const apply = () => {
      const w = window.innerWidth;
      const base = w <= 640 ? 17 : w >= 2200 ? 22 : w >= 1700 ? 20 : 18;
      document.documentElement.style.setProperty("--fs", `${(base * scale).toFixed(2)}px`);
    };
    apply();
    window.addEventListener("resize", apply);
    try { localStorage.setItem("lrf-scale", JSON.stringify(scale)); } catch { /* ignore */ }
    return () => window.removeEventListener("resize", apply);
  }, [scale]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.innerHeight * 0.35;
      let cur = -1;
      document.querySelectorAll<HTMLElement>("[data-ch]").forEach((el) => {
        if (el.getBoundingClientRect().top < y) cur = Number(el.dataset.ch);
      });
      const notes = document.getElementById("notes");
      if (notes && notes.getBoundingClientRect().top < y) cur = -2;
      setCurrent(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div id="top" className="min-h-screen overflow-x-hidden">
      <TopBar current={current} theme={theme} setTheme={setTheme} scale={scale} setScale={setScale} />
      <SideRail current={current} />
      <main>
        <Hero />
        <AuthorNote />
        <Toc />
        {CHAPTERS.map((ch) => (
          <ChapterView key={ch.index} ch={ch} />
        ))}
        <Notes />
      </main>
    </div>
  );
}
