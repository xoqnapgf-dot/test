import { useEffect, useState } from "react";
import { FishtailMark, SealStamp, WorkbenchCorners } from "./components/BookOrnaments";
import { ReadingMode, ReadingProvider } from "./components/ReadingHelpers";
import { ReferenceAppendix } from "./components/ReferenceAppendix";
import { RulerNav } from "./components/RulerNav";
import { StoryPartOne } from "./components/StoryPartOne";
import { StoryPartTwo } from "./components/StoryPartTwo";

const JOURNEY_STAGES = [
  {
    target: "ch1",
    seal: "初程",
    title: "地上加环（一至三折）",
    desc: "单瓶墨不够用了，换双环铜盘、多环铜匣、直到无穷长槽自己追上自己。",
  },
  {
    target: "ch4",
    seal: "二程",
    title: "向天借影（四至五折）",
    desc: "不再从地上硬垒，请不可数的天外悬钟与远山往下投光，专找地上的头一块空白。",
  },
  {
    target: "ch6",
    seal: "终程",
    title: "雾前止刀（第六折与尾声）",
    desc: "为什么一切有限图纸都会在白雾前失明？为什么它在机器眼里是绝崖、在真图上却是缓坡？",
  },
];

export function App() {
  const [mode, setMode] = useState<ReadingMode>("plain");
  const [largeText, setLargeText] = useState<boolean>(false);

  useEffect(() => {
    const raw = window.location.hash.replace(/^#/, "");
    if (!raw) return;
    const target = document.getElementById(raw);
    if (target) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
        window.dispatchEvent(new Event("scroll"));
      });
    }
  }, []);

  const jumpToSection = (id: string, targetMode?: ReadingMode) => {
    if (targetMode) setMode(targetMode);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <ReadingProvider value={{ mode, setMode, largeText, setLargeText }}>
      <div className={`reader-root min-h-screen w-full ${largeText ? "reader-large" : ""}`}>
        <RulerNav />

        <main>
          {/* Full-bleed Opening Frontispiece (Warm Pine-Soot Book Cover) */}
          <section
            id="hero"
            className="relative flex min-h-[580px] w-full flex-col justify-end overflow-hidden bg-[#161411] pt-20 text-[#f5eee1] sm:min-h-[630px] sm:justify-center lg:min-h-[680px] xl:min-h-[710px]"
          >
            <img
              src="./images/hero-monolith.jpg"
              alt="深玄墨石山谷中蜿蜒上升的古石阶与镶嵌旧黄铜同心圆环的黑玄武岩巨碑，极高处淡青金云雾间悬着一座遥不可及的无字巨钟"
              className="absolute inset-0 h-full w-full object-cover object-[86%_center] md:object-[92%_center] lg:object-[90%_center] 2xl:object-center"
            />

            {/* Warm pine-soot rubbing vignette keeping right monolith luminous and left calligraphy crisp */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(22,19,15,0.93) 0%, rgba(22,19,15,0.8) 39%, rgba(22,19,15,0.28) 71%, rgba(22,19,15,0.18) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 sm:hidden"
              style={{
                background:
                  "linear-gradient(180deg, rgba(22,19,15,0.34) 0%, rgba(22,19,15,0.7) 48%, rgba(22,19,15,0.95) 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-24"
              style={{
                background: "linear-gradient(180deg, transparent 0%, #161411 100%)",
              }}
            />

            {/* Subtle framed book-cover hairline inside hero */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-5 top-16 bottom-5 hidden border border-[#c8a362]/20 lg:block"
            />

            {/* Editorial Title Composition */}
            <div className="relative z-10 mx-auto flex w-full max-w-[74rem] items-start gap-8 px-6 pt-14 pb-16 sm:px-10 sm:py-24">
              {/* Vertical woodblock slip title on md+ */}
              <div
                aria-hidden="true"
                className="hidden shrink-0 flex-col items-center gap-3 border-r border-[#c8a362]/35 pr-4 pt-1 md:flex"
              >
                <SealStamp glyph="拓" dark />
                <span className="vertical-label text-[0.78rem] text-[#d2bc91]">
                  刻碑记事 · 全一卷
                </span>
              </div>

              <div className="max-w-[32rem]">
                <div className="flex items-center gap-2.5 md:hidden">
                  <SealStamp glyph="拓" dark />
                  <span className="text-[0.8rem] tracking-[0.24em] text-[#d4b377]">
                    刻碑记事 · 数学寓言长卷
                  </span>
                </div>

                <h1 className="mt-3 text-[2.85rem] leading-[1.12] font-bold tracking-[0.14em] text-[#f8f2e7] sm:text-[4rem] md:mt-0 lg:text-[4.55rem]">
                  无名之雾
                </h1>
                <p className="mt-5 text-[1.08rem] leading-[1.84] tracking-[0.05em] text-[#e6dfd0] sm:text-[1.2rem]">
                  从「排队号追上碑身」的自吻碑出发，走过双环、长匣与天外悬钟的折影，一直走到程序再也写不出名字的地方。
                </p>

                <div className="mt-6 flex items-center gap-3" aria-hidden="true">
                  <span className="h-[1px] w-14 bg-[#c8a362]/70" />
                  <FishtailMark className="text-[#8a6d3b]" />
                  <span className="h-[1px] w-14 bg-[#c8a362]/35" />
                </div>

                <p className="mt-5 text-[0.92rem] leading-[1.88] text-[#c7beae]">
                  专为你从「自吻碑」往后接通整段可数大序数而写。正文用大白话讲故事，默认不塞字母；四件测量器物可亲手拨动，每折末尾藏有严格定义、拆条件反例与证明草图。
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => jumpToSection("prologue", "plain")}
                    className="cursor-pointer border border-[#c8a362] bg-[#a63826] px-6 py-3 text-[0.94rem] font-bold tracking-[0.14em] text-[#faf6ed] transition-colors hover:bg-[#8d2d1d]"
                  >
                    素卷入道（纯白话）
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToSection("prologue", "glossed")}
                    className="cursor-pointer border border-[#c8a362]/60 bg-[#211e1a]/80 px-5 py-3 text-[0.9rem] tracking-[0.08em] text-[#ede5d6] transition-colors hover:border-[#c8a362] hover:bg-[#2b2620]"
                  >
                    携夹注同读（附记号）
                  </button>
                </div>
              </div>
            </div>

            {/* Quiet downward brass plumb line */}
            <div className="relative z-10 flex justify-center pb-5 sm:absolute sm:inset-x-0 sm:bottom-6 sm:pb-0">
              <button
                type="button"
                onClick={() => jumpToSection("journey-map")}
                className="flex cursor-pointer flex-col items-center gap-2 border-0 bg-transparent text-[0.78rem] tracking-[0.26em] text-[#cabfa9] hover:text-[#f8f2e7]"
              >
                <span>先览三程路引</span>
                <span aria-hidden="true" className="block h-6 w-[1px] bg-[#c8a362]/70" />
              </button>
            </div>
          </section>

          {/* 15-Second Plain-Language 3-Act Overview Ribbon ("三程总引") */}
          <section
            id="journey-map"
            aria-label="全卷三程总引"
            className="border-b-2 border-[#967843] bg-[#ebe2cf] px-5 py-8 sm:px-8 sm:py-10"
          >
            <div className="relative mx-auto max-w-[66rem] border border-[#c5b69a] bg-[#faf6ed] p-5 sm:p-6">
              <WorkbenchCorners />
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#dfd5c1] pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[0.8rem] font-bold tracking-[0.2em] text-[#922e1e]">
                    【全卷三程路引 · 半分钟先看清全景】
                  </span>
                </div>
                <span className="text-[0.8rem] text-[#665d50]">
                  点任意一程可直接跳读
                </span>
              </div>
              <div className="grid grid-cols-1 divide-y divide-[#dfd5c1] md:grid-cols-3 md:divide-x md:divide-y-0">
                {JOURNEY_STAGES.map((st, idx) => (
                  <button
                    key={st.target}
                    type="button"
                    onClick={() => jumpToSection(st.target)}
                    className={`group cursor-pointer border-0 bg-transparent py-3 text-left transition-colors hover:bg-[#f2ead9] md:py-1 ${
                      idx === 0 ? "md:pr-5" : idx === 1 ? "md:px-5" : "md:pl-5"
                    }`}
                  >
                    <span className="inline-block border border-[#b79d6e] bg-[#efe6d4] px-2 py-0.5 text-[0.76rem] font-bold tracking-[0.12em] text-[#7a5820] group-hover:border-[#a63826] group-hover:bg-[#a63826] group-hover:text-[#faf6ed]">
                      {st.seal}
                    </span>
                    <span className="mt-2 block text-[1rem] font-bold text-[#1d1b17] group-hover:text-[#922e1e]">
                      {st.title}
                    </span>
                    <span className="mt-1.5 block text-[0.87rem] leading-[1.72] text-[#453f35]">
                      {st.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <StoryPartOne />
          <StoryPartTwo />
          <ReferenceAppendix />
        </main>
      </div>
    </ReadingProvider>
  );
}

export default App;
