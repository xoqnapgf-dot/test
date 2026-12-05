import { series, volumes } from "../data";
import { characters } from "../data/characters";
import { Arrow, NoTopBox } from "./ui";

export function Hero({ onNavigate }: { onNavigate: (id: string) => void }) {
  const years = "2016—2028";
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-[var(--ink)] text-[var(--cream)]" aria-labelledby="cover-title">
      <img
        src="./images/hero-archive.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[64%_center] opacity-[0.92]"
        fetchPriority="high"
        decoding="async"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,17,14,.98)_0%,rgba(12,17,14,.9)_31%,rgba(12,17,14,.5)_62%,rgba(12,17,14,.18)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(12,17,14,.98)_0%,rgba(12,17,14,.08)_35%,rgba(12,17,14,.28)_100%)]" />
      <div className="absolute inset-y-0 left-[7vw] hidden w-px bg-[rgba(242,236,223,.16)] lg:block" aria-hidden="true" />

      <div className="shell-wide relative flex min-h-[100svh] flex-col pb-8 pt-24 md:pb-10 md:pt-28">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(242,236,223,.2)] pb-4">
          <div className="folio flex items-center gap-3 text-[var(--copper-light)]">
            <span className="inline-block h-1.5 w-1.5 bg-[var(--copper-light)]" />
            <span>私人创作档案 / 未定稿</span>
            <span className="hidden text-[rgba(242,236,223,.38)] sm:inline">NO. 01</span>
          </div>
          <div className="folio text-[8px] leading-5 tracking-[0.12em] text-[rgba(242,236,223,.5)] sm:text-[9px]">
            旧神盒世界 <span className="mx-1 text-[var(--copper-light)]">→</span> 渡州三部曲
          </div>
        </div>

        <div className="grid flex-1 content-center gap-10 py-12 md:py-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-6 flex items-center gap-3 text-[11px] tracking-[0.18em] text-[rgba(242,236,223,.62)] md:mb-8">
              <NoTopBox className="h-5 w-5 text-[var(--copper-light)]" />
              <span className="font-mono text-[9px]">THE BOX HAS NO LID</span>
              <span className="h-px w-8 bg-[rgba(242,236,223,.28)]" />
              <span className="font-mono text-[9px]">叙事重制</span>
            </div>
            <h1 id="cover-title" className="display whitespace-nowrap text-[clamp(4rem,11vw,10.5rem)]">
              无顶之盒
            </h1>
            <div className="mt-6 grid max-w-[760px] gap-5 border-l border-[rgba(242,236,223,.3)] pl-5 md:mt-8 md:pl-7">
              <p className="serif text-[clamp(1.15rem,2.4vw,1.85rem)] leading-[1.65] text-[rgba(242,236,223,.93)]">
                没有最高的那一层，<br className="hidden sm:block" />
                才有必须承担的这一层。
              </p>
              <p className="max-w-[58ch] text-[13px] leading-[1.95] text-[rgba(242,236,223,.62)] md:text-[14px]">
                {series.deck}。这不是一篇解说世界观的设定集，而是一次把“无限嵌套”降维成“责任被谁拿走”的叙事工程。
              </p>
            </div>
          </div>

          <div className="hidden lg:col-span-3 lg:col-start-10 lg:block">
            <div className="relative ml-auto w-full max-w-[230px] border border-[rgba(242,236,223,.18)] bg-[rgba(12,17,14,.28)] p-5 backdrop-blur-[2px]">
              <div className="folio mb-6 flex items-center justify-between text-[8px] text-[var(--copper-light)]">
                <span>档案摘要</span>
                <span>00—10</span>
              </div>
              <dl className="space-y-4">
                {[
                  ["卷数", `${volumes.length} 卷`],
                  ["叙事单元", `${series.count} 个`],
                  ["核心人物", `${characters.length} 人`],
                  ["跨度", years],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 border-b border-[rgba(242,236,223,.12)] pb-3">
                    <dt className="text-[11px] text-[rgba(242,236,223,.5)]">{k}</dt>
                    <dd className="font-mono text-[13px] tracking-[0.04em] text-[var(--cream)]">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-[10px] leading-[1.9] text-[rgba(242,236,223,.42)]">
                源文件：旧神盒世界.txt，约 5.6 万字。它没有人物；人物来自同项目内的《罪恶世界·第一卷》。
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 border-t border-[rgba(242,236,223,.2)] pt-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => onNavigate("judgement")} className="btn border-[rgba(242,236,223,.4)] text-[var(--cream)] hover:bg-[var(--cream)] hover:text-[var(--ink)]">
              从判断读起 <Arrow />
            </button>
            <button type="button" onClick={() => onNavigate("outline")} className="btn border-transparent bg-[var(--cream)] text-[var(--ink)] hover:bg-[var(--copper-light)] hover:text-[var(--ink)]">
              直接看细纲 <Arrow />
            </button>
          </div>
          <div className="flex items-center justify-between gap-5 md:justify-end">
            <p className="folio hidden text-[8px] leading-5 tracking-[0.1em] text-[rgba(242,236,223,.4)] sm:block">
              3 VOLUMES / 1 CASE / NO FINAL FLOOR
            </p>
            <button
              type="button"
              onClick={() => onNavigate("judgement")}
              className="group flex items-center gap-3 text-[rgba(242,236,223,.62)] transition-colors hover:text-[var(--cream)]"
              aria-label="向下滚动到判断"
            >
              <span className="folio text-[8px]">向下</span>
              <span className="relative block h-10 w-px overflow-hidden bg-[rgba(242,236,223,.25)]">
                <span className="absolute inset-x-0 top-0 h-4 animate-[scrollLine_2.6s_ease-in-out_infinite] bg-[var(--copper-light)]" />
              </span>
            </button>
          </div>
        </div>
      </div>

      <style>{`@keyframes scrollLine{0%{transform:translateY(-100%)}45%{transform:translateY(250%)}100%{transform:translateY(250%)}}`}</style>
    </section>
  );
}
