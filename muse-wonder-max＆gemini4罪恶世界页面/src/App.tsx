import { useEffect, useState } from "react";
import { BottleGlyph, DuckMark, Notch, Reveal } from "./components/ui";
import { SectionZero, SectionOne, SectionTwo } from "./sections/part1";
import { SectionThree, SectionFour } from "./sections/part2";
import { SectionFive, SectionSix } from "./sections/part3";
import { SectionSeven, SectionEight, SectionNine } from "./sections/part4";

const TOC = [
  { id: "s0", num: "零", label: "写在前面：这次重制改了什么", short: "写在前面" },
  { id: "s1", num: "一", label: "定位与基调", short: "定位与基调" },
  { id: "s2", num: "二", label: "舞台与时间", short: "舞台与时间" },
  { id: "s3", num: "三", label: "人物", short: "人物" },
  { id: "s4", num: "四", label: "真相（全卷谜底）", short: "真相 · 谜底" },
  { id: "s5", num: "五", label: "三层解答", short: "三层解答" },
  { id: "s6", num: "六", label: "线索与误导总表", short: "线索总表" },
  { id: "s7", num: "七", label: "分章梗概（定稿版）", short: "分章梗概" },
  { id: "s8", num: "八", label: "系列伏笔", short: "系列伏笔" },
  { id: "s9", num: "九", label: "文风守则", short: "文风守则" },
];

const SIZES = ["16.5px", "17.5px", "19.5px"];

export default function App() {
  const [active, setActive] = useState("s0");
  const [progress, setProgress] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [sizeIdx, setSizeIdx] = useState(1);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
      setShowTop(h.scrollTop > 900);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    TOC.forEach(({ id }) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);

  const tocList = (onClick?: () => void) => (
    <ol className="space-y-0.5">
      {TOC.map((t) => (
        <li key={t.id}>
          <a
            href={`#${t.id}`}
            onClick={onClick}
            aria-current={active === t.id ? "true" : undefined}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
              active === t.id ? "bg-camphor text-white shadow-[0_10px_24px_-12px_rgba(34,71,58,0.8)]" : "text-ink2 hover:bg-mist/60 hover:text-ink"
            }`}
          >
            <span className={`font-serifcn flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[15px] font-bold ${active === t.id ? "border-white/40 text-white" : "border-camphor/30 text-camphor"}`}>{t.num}</span>
            <span className="font-sanscn min-w-0 flex-1 truncate text-[13.5px] font-semibold">{t.label}</span>
            {t.id === "s4" && <span className={`font-sanscn shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-[0.12em] ${active === t.id ? "bg-seal text-white" : "bg-sealpale text-seal"}`}>谜底</span>}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="grain min-h-screen" style={{ "--read-size": SIZES[sizeIdx] } as React.CSSProperties}>
      {/* ================= header ================= */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line/80 bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center gap-2 px-3 sm:gap-3 sm:px-6">
          <button onClick={() => setDrawer(true)} className="font-sanscn flex shrink-0 items-center gap-1.5 rounded-full border border-camphor/30 px-3 py-1.5 text-[12.5px] font-bold whitespace-nowrap text-camphor transition hover:bg-camphor hover:text-white sm:px-3.5 sm:py-2 sm:text-[13px] lg:hidden" aria-label="打开目录">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" fill="none" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
            目录
          </button>
          <a href="#top" className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial sm:gap-2.5">
            <span className="shrink-0 text-camphor"><DuckMark className="h-8 w-8 sm:h-9 sm:w-9" /></span>
            <span className="min-w-0">
              <span className="font-serifcn block truncate text-[14.5px] font-bold tracking-wide text-ink sm:text-[16px]">
                <span className="sm:hidden">罪恶世界 · 第八瓶水</span>
                <span className="hidden sm:inline">罪恶世界 · 第一卷 设定与梗概</span>
              </span>
              <span className="font-sanscn hidden text-[10.5px] tracking-[0.22em] text-faint sm:block">第八瓶水 · 定稿版全文</span>
            </span>
          </a>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <nav className="font-sanscn mr-1 hidden items-center gap-1 text-[13px] font-semibold text-ink2 xl:flex" aria-label="快捷跳转">
              <a className="rounded-full px-3 py-2 transition hover:bg-mist/70 hover:text-ink" href="#s3">人物</a>
              <a className="rounded-full px-3 py-2 transition hover:bg-mist/70 hover:text-ink" href="#s4">真相</a>
              <a className="rounded-full px-3 py-2 transition hover:bg-mist/70 hover:text-ink" href="#s6">线索表</a>
              <a className="rounded-full px-3 py-2 transition hover:bg-mist/70 hover:text-ink" href="#s7">分章梗概</a>
            </nav>
            <div className="font-sanscn flex shrink-0 items-center rounded-full border border-line bg-card p-0.5 whitespace-nowrap sm:p-1" role="group" aria-label="正文字号">
              <button onClick={() => setSizeIdx((v) => Math.max(0, v - 1))} disabled={sizeIdx === 0} className="rounded-full px-2 py-1 text-[12px] font-bold whitespace-nowrap text-ink2 transition enabled:hover:bg-mist disabled:opacity-30 sm:px-2.5 sm:py-1.5" aria-label="减小字号">A−</button>
              <span className="hidden w-9 text-center text-[11px] font-bold text-faint sm:inline-block">{["小", "标准", "大"][sizeIdx]}</span>
              <button onClick={() => setSizeIdx((v) => Math.min(2, v + 1))} disabled={sizeIdx === 2} className="rounded-full px-2 py-1 text-[12.5px] font-bold whitespace-nowrap text-ink2 transition enabled:hover:bg-mist disabled:opacity-30 sm:px-2.5 sm:py-1.5 sm:text-[13px]" aria-label="增大字号">A＋</button>
            </div>
          </div>
        </div>
        {/* the line: reading progress */}
        <div className="relative h-[3px] bg-line/60" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="阅读进度">
          <div className="h-full bg-camphor transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
          <span className="absolute top-1/2 -translate-y-1/2 text-seal transition-[left] duration-150" style={{ left: `calc(${progress * 100}% - 5px)` }}>
            <Notch className="h-[9px] w-[9px] rotate-[225deg]" />
          </span>
        </div>
      </header>

      {/* mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-label="全文目录">
          <button className="absolute inset-0 bg-night/55 backdrop-blur-[2px]" onClick={() => setDrawer(false)} aria-label="关闭目录" />
          <div className="animate-fadeslide absolute inset-y-0 left-0 flex w-[300px] max-w-[86vw] flex-col bg-paper shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="font-serifcn text-[16px] font-bold text-ink">全文目录 · 十个部分</span>
              <button onClick={() => setDrawer(false)} className="font-sanscn rounded-full border border-line px-3 py-1.5 text-[12px] font-bold text-ink2" aria-label="关闭">关闭</button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3">{tocList(() => setDrawer(false))}</nav>
            <p className="font-sanscn border-t border-line px-5 py-3.5 text-[11.5px] leading-relaxed text-faint">第四部分起为全卷谜底。线索表的「首次出现」可跳回对应章节。</p>
          </div>
        </div>
      )}

      {/* ================= hero ================= */}
      <div id="top" className="pt-[63px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-6 pt-6 sm:pt-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
            <div className="flex flex-col justify-center py-2 lg:py-8">
              <Reveal>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-sanscn rounded-full bg-camphor px-3.5 py-1.5 text-[12px] font-bold tracking-[0.2em] text-white">创作设定 · 定稿版全文</span>
                  <span className="font-sanscn rounded-full border border-seal/45 bg-sealpale/60 px-3.5 py-1.5 text-[12px] font-bold tracking-[0.14em] text-seal">含完整谜底 · 慎入剧透</span>
                </div>
                <h1 className="font-serifcn mt-7 text-[56px] leading-[1.08] font-bold tracking-[0.06em] text-ink sm:text-[76px] lg:text-[84px]">罪恶世界</h1>
                <p className="font-serifcn mt-3 text-[24px] font-bold tracking-[0.18em] text-camphor sm:text-[30px]">第一卷　第八瓶水</p>
                <p className="font-sanscn mt-3 text-[14px] tracking-[0.14em] text-ink2">重制版创作设定与分章梗概（定稿版）</p>
                <blockquote className="mt-8 border-l-[3px] border-seal pl-5">
                  <p className="font-serifcn text-[21px] leading-relaxed font-bold text-ink sm:text-[24px]">天使与恶魔之间，只有一步之遥。</p>
                  <cite className="font-sanscn mt-1.5 block text-[12.5px] tracking-[0.18em] text-faint not-italic">——旧稿《罪恶世界》序言</cite>
                </blockquote>
                <p className="prose-body mt-8 max-w-[36em]">
                  二〇一六年五月，一台自动售货机吐出了八瓶有毒的水，三个孩子死去。十三岁的转学生傅天勤是全操场唯一喊出“别喝”的人，也因此成了第一个被怀疑的人。他花了十三天，证明了一件所有大人都不愿相信的事。
                </p>
                <div className="font-sanscn mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-ink2">
                  <span>作者 <strong className="text-ink">高松灯</strong></span>
                  <span>文档属性题名 <strong className="text-ink">罪恶世界 · 第一卷 设定与梗概</strong></span>
                </div>
              </Reveal>
              <Reveal delay={110}>
                <div className="mt-9 flex flex-wrap gap-2.5">
                  <a href="#s0" className="font-sanscn rounded-full bg-ink px-5 py-3 text-[13.5px] font-bold text-white shadow-[0_14px_30px_-14px_rgba(28,36,52,0.7)] transition hover:bg-camphor">从零开始顺序读</a>
                  <a href="#s7" className="font-sanscn rounded-full border border-camphor/40 bg-card px-5 py-3 text-[13.5px] font-bold text-camphor transition hover:bg-camphor hover:text-white">先看分章梗概</a>
                  <a href="#s6" className="font-sanscn rounded-full border border-line bg-card px-5 py-3 text-[13.5px] font-bold text-ink2 transition hover:border-camphor hover:text-camphor">查线索总表</a>
                </div>
                {/* eight bottles */}
                <div className="mt-9">
                  <div className="flex items-end gap-2 sm:gap-2.5" aria-hidden="true">
                    {["未开封", "重症脱险", "死亡", "死亡", "死亡", "重症脱险", "未开封", "未开封 · 被阻止"].map((f, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5">
                        <BottleGlyph className="h-9 w-[18px] sm:h-10" tone={f === "死亡" ? "#a83226" : f.includes("重症") ? "#b98f4e" : "#2e6f9e"} />
                        <span className="font-serifcn text-[11px] font-bold text-faint">{["一", "二", "三", "四", "五", "六", "七", "八"][i]}</span>
                      </div>
                    ))}
                    <div className="font-sanscn pb-5 pl-2 text-[11.5px] leading-snug text-faint">八瓶水的去向<br />详见第四部分</div>
                  </div>
                </div>
              </Reveal>
            </div>
            <Reveal delay={80} className="min-h-[320px]">
              <figure className="relative h-full min-h-[320px] overflow-hidden rounded-[28px] shadow-[0_30px_70px_-30px_rgba(28,36,52,0.6)] lg:min-h-[560px]">
                <img src="./images/hero-playground.jpg" alt="五月午后，蕴德中学操场跑道尽头，两棵老香樟的树荫下并排立着两台自动售货机，远处是江城天际线" className="absolute inset-0 h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/25 via-transparent to-transparent" />
                <span className="absolute top-4 right-5 text-white/90"><DuckMark className="h-11 w-11" missing /></span>
              </figure>
            </Reveal>
          </div>

          {/* stats + how to read */}
          <Reveal>
            <div className="mt-8 grid gap-4 pb-4 lg:grid-cols-[1.25fr_1fr]">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  ["十", "个部分 · 零至九"],
                  ["四部十七章", "另有序章 · 幕间 · 尾声"],
                  ["25 条", "线索与误导总表"],
                  ["18 个时点", "五月十三日逐分钟"],
                  ["三层", "解答 · 两层假答案"],
                ].map(([n, s]) => (
                  <div key={s} className="rounded-2xl border border-line bg-card px-4 py-4 text-center shadow-[0_12px_32px_-24px_rgba(28,36,52,0.45)]">
                    <div className="font-serifcn text-[19px] font-bold text-camphor sm:text-[21px]">{n}</div>
                    <div className="font-sanscn mt-1 text-[11px] leading-snug text-faint">{s}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl bg-night px-6 py-5 text-white">
                <div className="font-sanscn text-[12px] font-bold tracking-[0.24em] text-glasses">这份文件怎么读</div>
                <ul className="font-sanscn mt-3 space-y-2 text-[13px] leading-relaxed text-white/78">
                  <li><strong className="text-white">第一次读：</strong>零 → 九顺序读，先建立整个案子，再进谜底区。</li>
                  <li><strong className="text-white">写作 / 核对时：</strong>用左侧目录跳查人物、时间线与线索表；线索可跳回对应章节。</li>
                  <li><strong className="text-white">怕剧透：</strong>先读第七部分梗概，第四、五部分揭晓全部真相。</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ================= body with rail ================= */}
      <div className="mx-auto max-w-[1440px] lg:flex lg:items-start lg:gap-2 lg:px-6">
        <aside className="sticky top-[84px] hidden max-h-[calc(100vh-110px)] w-[248px] shrink-0 overflow-y-auto px-2 pt-16 pb-8 lg:block">
          <div className="font-sanscn mb-3 flex items-center justify-between px-3">
            <span className="text-[11.5px] font-bold tracking-[0.24em] text-faint">全文目录</span>
            <span className="num-tab text-[11px] font-bold text-camphor">{Math.round(progress * 100)}%</span>
          </div>
          <nav aria-label="全文目录">{tocList()}</nav>
          <div className="font-sanscn mt-5 rounded-2xl border border-line bg-card px-4 py-4 text-[12px] leading-relaxed text-ink2">
            <span className="mb-1 flex items-center gap-2 font-bold text-camphor"><DuckMark className="h-6 w-6" missing />缺角记号</span>
            红色小三角是那块橡皮缺掉的角——它既是凶器的一部分，也是决定性证据。本页以它标记每个部分的起点。
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <SectionZero />
          <SectionOne />
          <SectionTwo />
          <SectionThree />
          <SectionFour />
          <SectionFive />
          <SectionSix />
          <SectionSeven />
          <SectionEight />
          <SectionNine />
        </main>
      </div>

      {/* ================= footer ================= */}
      <footer className="grain-dark bg-night text-white">
        <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8">
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
            <div className="max-w-[34em]">
              <div className="flex items-center gap-3">
                <span className="text-glasses"><DuckMark className="h-11 w-11" missing /></span>
                <div>
                  <div className="font-serifcn text-[19px] font-bold">罪恶世界 · 第一卷 第八瓶水</div>
                  <div className="font-sanscn text-[11px] tracking-[0.22em] text-white/50">重制版创作设定与分章梗概（定稿版）</div>
                </div>
              </div>
              <p className="font-sanscn mt-5 text-[13px] leading-[1.9] text-white/65">
                本页完整呈现原文档全部十个部分：所有章节、条目、三张表格（五月十三日时间线、八瓶水的去向、线索与误导总表）均逐字、逐格保留，粗体领起与原文一致。文内图示（售货机剖面、十四岁线、双轨时间、三层解答、人物关系、四部结构）为帮助对照阅读而作，不替代、不改写原文任何一句。
              </p>
              <p className="font-sanscn mt-3 text-[12px] leading-relaxed text-white/45">
                来源文件：罪恶世界_第一卷_设定与梗概_定稿版.docx（文档属性题名「罪恶世界 · 第一卷 设定与梗概」，作者：高松灯）。页眉原文「罪恶世界 · 第一卷 设定与梗概」用作本站标题。插图为本页原创生成，无文字；示意图为版面绘制。
              </p>
            </div>
            <nav className="font-sanscn grid shrink-0 grid-cols-2 gap-x-10 gap-y-2 text-[13px]" aria-label="页脚目录">
              {TOC.map((t) => (
                <a key={t.id} href={`#${t.id}`} className="text-white/60 transition hover:text-white">
                  <span className="font-serifcn mr-2 font-bold text-glasses">{t.num}</span>
                  {t.short}
                </a>
              ))}
            </nav>
          </div>
          <div className="font-sanscn mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-6 text-[12px] text-white/45">
            <span>第一卷完。—— 第二卷从「吉苑路十七号」开始。</span>
            <a href="#top" className="rounded-full border border-white/25 px-4 py-2 font-bold text-white/80 transition hover:border-glasses hover:text-white">回到卷首 ↑</a>
          </div>
        </div>
      </footer>

      {showTop && (
        <a href="#top" className="font-sanscn animate-fadeslide fixed right-3 bottom-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-camphor/92 text-[14px] font-bold text-white shadow-[0_16px_36px_-14px_rgba(34,71,58,0.9)] backdrop-blur-sm transition hover:bg-camphor sm:right-6 sm:bottom-5 sm:h-auto sm:w-auto sm:px-4 sm:py-3 sm:text-[12.5px]" aria-label="回到顶部">
          <span>↑</span>
          <span className="hidden sm:inline sm:ml-1">卷首</span>
        </a>
      )}
    </div>
  );
}
