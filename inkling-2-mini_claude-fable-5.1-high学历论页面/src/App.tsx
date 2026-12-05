import { useEffect, useMemo, useState } from "react";
import { Reveal } from "./components/Reveal";
import {
  DefinitionChain,
  ExchangeFlow,
  IQLoop,
  IllegalWaysCard,
  PartOneFacts,
  SuperiorityFork,
  VirtueVsMorals,
} from "./components/Figures";
import {
  ALL_TEXT,
  ABOUT_ABSOLUTE,
  AFTER_DEFINITION,
  BEFORE_DEFINITION,
  CLOSING,
  DEFINITION,
  INTRO_TO_SECTIONS,
  LEDE,
  PRIVATE_PUBLIC,
  SECTIONS,
  SIX_LEAD_IN,
  SIX_POINTS,
} from "./content";

/* ------------------------------------------------------------------ */
/* 常量                                                                 */
/* ------------------------------------------------------------------ */

const TITLE = "《“学历论”批判》";

const STATS = (() => {
  const chars = ALL_TEXT.replace(/\s/g, "").length;
  const minutes = Math.max(1, Math.round(chars / 380 / 5) * 5);
  return { chars, minutes };
})();

/* 章首图：图像内容来自各分论的核心意象 */
const ART: Record<string, { src: string; alt: string; pos: string; mpos: string }> = {
  "sec-1": { src: "./images/s1.jpg", alt: "筛子只漏下圆润一致的石子，形状各异的留在筛面", pos: "50% 45%", mpos: "50% 32%" },
  "sec-2": { src: "./images/s2.jpg", alt: "衣架上空悬的长袍与一盏未点亮的纸灯", pos: "50% 50%", mpos: "50% 78%" },
  "sec-3": { src: "./images/s3.jpg", alt: "灯下独自读书的人，窗外远处是灯火通明的学府", pos: "50% 60%", mpos: "50% 62%" },
  "sec-4": { src: "./images/s4.jpg", alt: "手持同样卷轴的长队通向高墙上唯一的窄门", pos: "60% 50%", mpos: "60% 50%" },
  "sec-5": { src: "./images/s5.jpg", alt: "一人立于高耸的文书堆顶端俯视下方的几个小人", pos: "50% 30%", mpos: "55% 18%" },
  "sec-6": { src: "./images/s6.jpg", alt: "对坐交谈的两人，一方举起盖印的卷轴挡在中间", pos: "50% 50%", mpos: "50% 50%" },
};

/* 在哪一段之后插入哪张图示（段落下标以分论内部计） */
function figureAfter(sectionId: string, paragraphIndex: number) {
  if (sectionId === "sec-1" && paragraphIndex === 4) return <IQLoop />;
  if (sectionId === "sec-1" && paragraphIndex === 5) return <IllegalWaysCard />;
  if (sectionId === "sec-1" && paragraphIndex === 7) return <PartOneFacts />;
  if (sectionId === "sec-2" && paragraphIndex === 3) return <VirtueVsMorals />;
  if (sectionId === "sec-5" && paragraphIndex === 1) return <SuperiorityFork />;
  if (sectionId === "sec-6" && paragraphIndex === 0) return <ExchangeFlow />;
  return null;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/* ------------------------------------------------------------------ */
/* 钩子                                                                 */
/* ------------------------------------------------------------------ */

function useScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        setPct(max <= 0 ? 0 : Math.round(Math.min(1, window.scrollY / max) * 100));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return pct;
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("opening");
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

/* ------------------------------------------------------------------ */
/* 小部件                                                               */
/* ------------------------------------------------------------------ */

function Seal({ char, kind, size = "md" }: { char: string; kind: "red" | "indigo"; size?: "sm" | "md" | "lg" }) {
  const cls = {
    sm: "h-7 w-7 text-[13px] rounded-[4px]",
    md: "h-11 w-11 text-[18px] rounded-[6px]",
    lg: "h-16 w-16 text-[26px] rounded-[8px]",
  }[size];
  return <span className={`seal ${kind === "red" ? "seal-red" : "seal-indigo"} ${cls}`}>{char}</span>;
}

function HairlineDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden>
      <span className="hairline flex-1" />
      <span className="h-1.5 w-1.5 rotate-45 bg-line" />
      <span className="hairline flex-1" />
    </div>
  );
}

function Eyebrow({ children, center = false }: { children: React.ReactNode; center?: boolean }) {
  return (
    <p className={`text-[10.5px] font-bold tracking-[0.32em] text-seal ${center ? "text-center" : ""}`}>{children}</p>
  );
}

/* ------------------------------------------------------------------ */
/* 页面                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const pct = useScrollProgress();
  const [toast, setToast] = useState<string | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
  const ids = useMemo(() => ["opening", "six-points", ...SECTIONS.map((s) => s.id), "ending"], []);
  const active = useActiveSection(ids);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };
  const handleCopy = async () => {
    const ok = await copyToClipboard(ALL_TEXT);
    showToast(ok ? "已复制全文（原文一字不改）" : "复制失败，请手动选择复制");
  };

  const rejects = SECTIONS.filter((s) => s.verdict === "驳").length;
  const accepts = SECTIONS.length - rejects;

  return (
    <div id="top" className="min-h-screen bg-paper font-serif text-ink">
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />

      {/* ============ 顶栏 ============ */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-md">
        <div className="relative mx-auto grid h-14 w-full max-w-6xl grid-cols-[1fr_auto] items-center gap-3 px-4 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex min-w-0 items-center gap-2.5"
            aria-label="回到页首"
          >
            <Seal char="判" kind="red" size="sm" />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate text-[15px] font-bold tracking-[0.08em]">{TITLE}</span>
              <span className="mt-1 hidden text-[10px] tracking-[0.26em] text-ink-3 sm:block">学历论者 · 六点主张 · 逐一检验</span>
            </span>
          </a>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="hidden items-baseline gap-1.5 pr-1 text-[11px] tracking-[0.12em] text-ink-3 md:flex">
              已读
              <span className="font-bold tabular-nums text-seal">{pct}%</span>
            </span>
            <button
              onClick={handleCopy}
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-paper-card px-3.5 text-[12px] font-bold text-ink-2 transition-colors duration-300 hover:border-seal hover:text-seal"
              aria-label="复制全文"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="9" y="9" width="12" height="12" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span className="hidden sm:inline">复制全文</span>
            </button>
            <button
              onClick={() => setTocOpen(true)}
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper-card text-ink-2 transition-colors duration-300 hover:border-seal hover:text-seal lg:hidden"
              aria-label="打开目录"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h10" />
              </svg>
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-ink/10">
          <div id="progress-fill" className="h-full bg-seal" style={{ width: `${pct}%` }} />
        </div>
      </header>

      {/* ============ 首屏 ============ */}
      <section className="relative isolate overflow-hidden px-5 pb-16 pt-24 sm:px-8 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pb-20 lg:pt-24">
        <div className="double-frame pointer-events-none absolute inset-3 hidden sm:block md:inset-5" aria-hidden />
        <div
          className="pointer-events-none absolute -right-[5vw] -top-[2%] select-none text-[42vw] font-bold leading-none text-ink/[0.04] lg:text-[24rem]"
          aria-hidden
        >
          六
        </div>

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          {/* 左：题名与六条 */}
          <div className="flex flex-col">
            <div className="flex items-center gap-4">
              <Seal char="判" kind="red" size="lg" />
              <div className="text-[10px] font-bold leading-[1.9] tracking-[0.38em] text-ink-3 sm:text-[11px]">
                论证性文章
                <br />
                全文转录
              </div>
            </div>
            <h1 className="mt-7 text-[2.3rem] font-bold leading-[1.3] tracking-[0.02em] text-ink sm:text-[3.1rem] xl:text-[3.6rem]">
              {TITLE}
            </h1>
            <p className="mt-5 max-w-[34em] text-[15px] leading-[2.05] tracking-[0.03em] text-ink-2 sm:text-[16.5px]">
              把「学历高于一切」这类论调归纳为六点主张，逐一检验其逻辑与事实：
              四点被驳回，两点被承认。
            </p>

            <ol className="hero-claims mt-7 border-y border-line py-3">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="hero-claim">
                    <span className="hero-claim-no">{String(i + 1).padStart(2, "0")}</span>
                    <span>{s.claim}</span>
                    <span className={`hero-claim-v ${s.verdict === "驳" ? "bg-seal" : "bg-lapis"}`}>{s.verdict}</span>
                  </a>
                </li>
              ))}
            </ol>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#opening"
                className="inline-flex items-center gap-3 border border-ink bg-ink px-7 py-3.5 text-[13.5px] font-bold tracking-[0.24em] text-paper transition-all duration-300 hover:border-seal hover:bg-seal"
              >
                从头读起
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 4v16" />
                  <path d="m6 14 6 6 6-6" />
                </svg>
              </a>
              <span className="text-[12px] font-bold tracking-[0.14em] text-ink-3">
                全篇约 {(STATS.chars / 10000).toFixed(1)} 万字 · 约 {STATS.minutes} 分钟
              </span>
            </div>
          </div>

          {/* 右：卷轴图 */}
          <figure className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
            <div className="sec-art aspect-[4/3] lg:aspect-[4/5]">
              <img
                src="./images/hero.jpg"
                alt="水墨画：一卷空白的书面凭证，右下角盖着一枚朱红印章"
                width={1024}
                height={1536}
                style={{ objectPosition: "50% 62%" }}
                fetchPriority="high"
              />
            </div>
            <figcaption className="mt-3 flex items-start gap-3 text-[12px] leading-[1.8] text-ink-2">
              <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-seal" aria-hidden />
              <span>
                原文对「学历」的概括：由法定权威提供确定性的依据与证明的书面认可。
              </span>
            </figcaption>
          </figure>
        </div>

        <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex" aria-hidden>
          <span className="h-10 w-px bg-ink/25" style={{ animation: "cue-drop 2.2s ease-in-out infinite" }} />
        </div>
      </section>

      {/* ============ 正文 ============ */}
      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          {/* 桌面目录 */}
          <aside className="hidden self-start lg:sticky lg:top-20 lg:block lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:py-10 lg:pr-2">
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.36em] text-ink-3">目录</p>
            <nav aria-label="目录">
              <ol className="space-y-0.5">
                <TocLink id="opening" active={active} kicker="序" label="学历论者与「学历」" />
                <TocLink id="six-points" active={active} kicker="总" label="六点主张" />
                {SECTIONS.map((s) => (
                  <TocLink key={s.id} id={s.id} active={active} kicker={`分论 ${s.roman}`} label={s.claim} verdict={s.verdict} />
                ))}
                <TocLink id="ending" active={active} kicker="终" label="结语" />
              </ol>
            </nav>
            <div className="mx-3 mt-5 flex items-center justify-between border border-line bg-paper-card px-3.5 py-2.5 text-[11px] font-bold tracking-[0.12em] text-ink-2">
              <span>
                驳 {rejects} <span className="mx-1 text-ink-3">｜</span> 认 {accepts}
              </span>
              <span className="text-ink-3">六点定论</span>
            </div>
            <p className="mx-3 mt-4 border-t border-line pt-3 text-[10.5px] leading-[1.9] tracking-[0.06em] text-ink-3">
              驳 — 原文判定在逻辑或事实上不成立
              <br />
              认 — 原文判定在现实中成立
            </p>
          </aside>

          {/* 正文栏 */}
          <main className="mx-auto w-full max-w-[720px] pb-6 pt-14 lg:pt-16">
            {/* -------- 序 -------- */}
            <section id="opening" className="scroll-mt-24">
              <Reveal>
                <header className="mb-8 flex items-center gap-4">
                  <Eyebrow>序 · 学历论者与「学历」</Eyebrow>
                  <span className="hairline flex-1" />
                </header>
              </Reveal>
              <Reveal as="p" className="body-lead mb-8">
                {LEDE}
              </Reveal>
              <Reveal as="p" className="body-p">
                {BEFORE_DEFINITION}
              </Reveal>

              <Reveal>
                <div className="relative my-10 border-2 border-ink/85 bg-paper-card px-6 py-9 shadow-[4px_4px_0_rgba(37,33,26,0.12)] sm:px-10">
                  <span className="absolute -top-3 left-6 bg-paper px-3 text-[11px] font-bold tracking-[0.3em] text-seal">原文 · 学历的定义</span>
                  <p className="text-[16.5px] leading-[2.15] tracking-[0.02em] text-ink sm:text-[18px]">{DEFINITION}</p>
                </div>
              </Reveal>

              <DefinitionChain />

              <Reveal>
                <aside className="my-8 border-y border-line px-2 py-5">
                  <p className="flex items-start gap-3 text-[14.5px] leading-[1.95] text-ink-2">
                    <span className="mt-[0.6rem] h-2 w-2 shrink-0 rotate-45 bg-seal" aria-hidden />
                    <span>{PRIVATE_PUBLIC}</span>
                  </p>
                </aside>
              </Reveal>

              <Reveal as="p" className="body-p">
                {AFTER_DEFINITION}
              </Reveal>
              <Reveal as="p" className="body-p">
                {SIX_LEAD_IN}
              </Reveal>
            </section>

            {/* -------- 总：六点 -------- */}
            <section id="six-points" className="mt-14 scroll-mt-24">
              <div className="grid gap-3.5 sm:grid-cols-2">
                {SIX_POINTS.map((line, i) => {
                  const section = SECTIONS[i];
                  const reject = section.verdict === "驳";
                  const m = line.match(/^(\d+\.)(.*)$/);
                  const no = m ? m[1] : "";
                  const rest = m ? m[2] : line;
                  return (
                    <Reveal key={i} delay={i * 60}>
                      <a
                        href={`#${section.id}`}
                        className="group relative flex h-full flex-col rounded-md border border-line bg-paper-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-seal hover:shadow-[4px_5px_0_rgba(176,59,38,0.16)]"
                      >
                        <span className="absolute right-5 top-5 flex flex-col items-end gap-2">
                          <Seal char={section.verdict} kind={reject ? "red" : "indigo"} size="sm" />
                          <span className="text-[10px] font-bold tracking-[0.16em] text-ink-3">分论 {section.roman}</span>
                        </span>
                        {/* 原文条目：编号「1.」放大显示，与文字同属一段，顺序不变 */}
                        <p className="text-[15.5px] font-bold leading-[1.9] text-ink">
                          <span className="block text-[40px] leading-none tracking-tight text-seal/85">{no}</span>
                          <span className="mt-4 block border-t border-line/80 pt-4">{rest}</span>
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-ink-3 transition-colors duration-300 group-hover:text-seal">
                          至分论 {section.roman} →
                        </span>
                      </a>
                    </Reveal>
                  );
                })}
              </div>
              <Reveal as="p" className="body-p mt-10">
                {ABOUT_ABSOLUTE}
              </Reveal>
              <Reveal as="p" className="body-p">
                {INTRO_TO_SECTIONS}
              </Reveal>
            </section>

            {/* -------- 分论 -------- */}
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="mt-24 scroll-mt-24">
                <SectionHeader section={s} />
                {s.body.map((p, j) => (
                  <div key={j}>
                    <Reveal as="p" className="body-p">
                      {p}
                    </Reveal>
                    {figureAfter(s.id, j)}
                  </div>
                ))}
              </section>
            ))}

            {/* -------- 结语 -------- */}
            <section id="ending" className="mt-24 scroll-mt-24">
              <Reveal>
                <header className="mb-8 text-center">
                  <Eyebrow center>结语</Eyebrow>
                  <HairlineDivider className="mx-auto mt-5 w-36" />
                </header>
              </Reveal>
              <Reveal as="p" className="body-p">
                {CLOSING}
              </Reveal>
              <Reveal>
                <div className="mt-12 flex flex-col items-center gap-5">
                  <Seal char="完" kind="red" size="md" />
                  <p className="text-[11px] font-bold tracking-[0.28em] text-ink-3">全文完 · 原文一字不改</p>
                  <HairlineDivider className="mt-1 w-64" />
                </div>
              </Reveal>
            </section>
          </main>
        </div>
      </div>

      {/* ============ 页脚 ============ */}
      <footer className="relative mt-16 border-t border-line bg-paper-deep/60">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-3 sm:py-14">
          <div className="flex flex-col items-start gap-3">
            <Seal char="判" kind="red" size="sm" />
            <p className="text-[13px] font-bold leading-relaxed tracking-[0.06em]">
              {TITLE}
              <span className="mt-1 block text-[10px] font-bold tracking-[0.3em] text-ink-3">学历论者 · 六点主张 · 逐一检验</span>
            </p>
          </div>
          <div className="flex flex-col gap-2.5 text-[12.5px] leading-[1.95] text-ink-2">
            <p>本页是对原文的完整转录与阅读版式：所有段落、章节标题、列举、专名均按原文保留，未删减、未改写；图示中的文字均为原文片段。</p>
            <p className="text-ink-3">原文 · GitHub 仓库 xoqnapgf-dot/test · 临时 · 《“学历论”批判》.docx</p>
          </div>
          <div className="flex flex-col items-start justify-between gap-4 sm:items-end sm:text-right">
            <ul className="space-y-1.5 text-[11px] font-bold tracking-[0.18em] text-ink-2">
              <li>六点主张 · 驳 {rejects} · 认 {accepts}</li>
              <li>
                全文约 {(STATS.chars / 10000).toFixed(1)} 万字 · 约 {STATS.minutes} 分钟
              </li>
            </ul>
            <button
              onClick={handleCopy}
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-ink bg-ink px-5 py-2 text-[12px] font-bold tracking-[0.16em] text-paper transition-colors duration-300 hover:border-seal hover:bg-seal"
            >
              复制全文
            </button>
          </div>
        </div>
      </footer>

      {/* toast */}
      <div
        role="status"
        className={`pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4 transition-all duration-500 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        <span className="rounded-full bg-ink px-5 py-2.5 text-[12px] font-bold tracking-[0.14em] text-paper shadow-lg">{toast}</span>
      </div>

      <MobileToc open={tocOpen} onClose={() => setTocOpen(false)} active={active} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 目录                                                                 */
/* ------------------------------------------------------------------ */

function TocLink({
  id,
  active,
  kicker,
  label,
  verdict,
}: {
  id: string;
  active: string;
  kicker: string;
  label: string;
  verdict?: "驳" | "认";
}) {
  const isActive = active === id;
  return (
    <li>
      <a
        href={`#${id}`}
        className={`toc-item flex gap-3 rounded-md px-3 py-2.5 ${isActive ? "is-active bg-paper-card" : "hover:bg-paper-card/60"}`}
      >
        <span className="toc-bar mt-[0.6rem] block h-[2px] shrink-0 rounded-full" />
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] text-ink-3">
            <span>{kicker}</span>
            {verdict && (
              <span
                className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] text-[8px] font-bold leading-none text-paper ${
                  verdict === "驳" ? "bg-seal" : "bg-lapis"
                }`}
              >
                {verdict}
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-[13px] font-bold leading-snug text-ink">{label}</span>
        </span>
      </a>
    </li>
  );
}

function MobileToc({ open, onClose, active }: { open: boolean; onClose: () => void; active: string }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const rows: { id: string; mark: string; label: string; sub: string; verdict?: "驳" | "认" }[] = [
    { id: "opening", mark: "序", label: "学历论者与「学历」", sub: "开篇 · 定义" },
    { id: "six-points", mark: "总", label: "六点主张", sub: "总论" },
    ...SECTIONS.map((s) => ({ id: s.id, mark: s.roman, label: s.claim, sub: `分论 ${s.roman}`, verdict: s.verdict })),
    { id: "ending", mark: "终", label: "结语", sub: "全文收束" },
  ];

  return (
    <div className={`fixed inset-0 z-[70] lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-ink/45 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <div
        className={`absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col border-l border-line bg-paper shadow-2xl transition-transform duration-500 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="目录"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <p className="text-[11px] font-bold tracking-[0.3em] text-ink-3">目录</p>
          <button
            onClick={onClose}
            type="button"
            aria-label="关闭目录"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-2 transition-colors hover:border-seal hover:text-seal"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 py-5" aria-label="目录导航">
          <ol className="space-y-1">
            {rows.map((r) => (
              <li key={r.id}>
                <a
                  href={`#${r.id}`}
                  onClick={onClose}
                  className={`flex items-center gap-4 rounded-md px-3 py-3 transition-colors ${active === r.id ? "bg-paper-card" : ""}`}
                >
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center border text-[15px] font-bold ${
                      r.verdict === "驳" ? "border-seal/50 text-seal" : r.verdict === "认" ? "border-lapis/50 text-lapis" : "border-line text-ink-2"
                    }`}
                  >
                    {r.mark}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold leading-snug">{r.label}</span>
                    <span className="mt-1 block text-[10px] font-bold tracking-[0.2em] text-ink-3">
                      {r.sub}
                      {r.verdict && <span className="ml-2">{r.verdict}</span>}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="border-t border-line px-6 py-4 text-[11px] font-bold tracking-[0.14em] text-ink-3">
          驳 {SECTIONS.filter((s) => s.verdict === "驳").length} · 认 {SECTIONS.filter((s) => s.verdict === "认").length}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 分论标题                                                             */
/* ------------------------------------------------------------------ */

function SectionHeader({ section }: { section: (typeof SECTIONS)[number] }) {
  const reject = section.verdict === "驳";
  const art = ART[section.id];
  const portrait = !["sec-4", "sec-6"].includes(section.id);
  return (
    <Reveal as="header" className="mb-10">
      <div className="flex items-center gap-4">
        <Eyebrow>分论 {section.roman}</Eyebrow>
        <span className="hairline flex-1" />
      </div>

      <div className={`mt-6 grid gap-6 ${portrait ? "sm:grid-cols-[minmax(0,1fr)_200px]" : "sm:grid-cols-[minmax(0,1fr)_250px]"} sm:items-start`}>
        <div className="min-w-0">
          <h2 className="text-[1.65rem] font-bold leading-[1.5] tracking-[0.02em] text-ink sm:text-[1.95rem]">{section.title}</h2>
          <div className="mt-6 flex items-start gap-4 border-t border-line pt-6">
            <Seal char={section.verdict} kind={reject ? "red" : "indigo"} size="md" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.3em] text-ink-3">原文定论</p>
              <p className="mt-2 text-[15px] leading-[1.95] text-ink-2 sm:text-[16px]">
                <span className="mr-1 font-bold text-ink">“</span>
                {section.quote}
                <span className="ml-0.5 font-bold text-ink">”</span>
              </p>
            </div>
          </div>
        </div>
        <figure className="order-first sm:order-none">
          <div className={`sec-art ${portrait ? "aspect-[16/10] sm:aspect-[3/4]" : "aspect-[16/10] sm:aspect-[4/3]"}`}>
            <img src={art.src} alt={art.alt} loading="lazy" decoding="async" width={portrait ? 900 : 1300} height={portrait ? 1350 : 867} style={{ "--pos-m": art.mpos, "--pos-d": art.pos } as React.CSSProperties} />
          </div>
        </figure>
      </div>
    </Reveal>
  );
}
