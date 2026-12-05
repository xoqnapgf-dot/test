import { useCallback, useRef } from "react";
import MothCanvas from "./MothCanvas";

export default function Hero() {
  const wrap = useRef<HTMLDivElement>(null);
  const onCoherence = useCallback((c: number) => {
    wrap.current?.style.setProperty("--coh", c.toFixed(3));
  }, []);

  return (
    <header ref={wrap} className="relative isolate min-h-[100svh] overflow-hidden" style={{ ["--coh" as string]: 0 }}>
      {/* backdrop image */}
      <img
        src="./images/tree-moon.jpg"
        alt=""
        aria-hidden="true"
        className="hero-img absolute inset-0 h-full w-full object-cover object-[62%_40%] md:object-[70%_45%]"
        style={{
          filter: "grayscale(var(--coh)) brightness(0.72) contrast(1.05)",
          opacity: 0.62,
          transition: "filter 600ms linear",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(10,9,8,0.96) 0%, rgba(10,9,8,0.82) 32%, rgba(10,9,8,0.35) 62%, rgba(10,9,8,0.15) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,9,8,0.35) 0%, rgba(10,9,8,0) 30%, rgba(10,9,8,0.1) 60%, rgba(10,9,8,1) 100%)",
        }}
      />
      <MothCanvas onCoherence={onCoherence} />

      {/* content */}
      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1120px] flex-col px-5 pt-8 pb-10 md:px-10 md:pt-10">
        <div className="flex items-center justify-between">
          <div className="kicker flex items-center gap-3">
            <span className="bg-pupil pulse-dot inline-block h-[6px] w-[6px] rounded-full" />
            <span>备忘录 · 思想实验</span>
          </div>
          <div className="mono text-mute hidden text-[0.68rem] sm:block">基于《诡秘地海》第 973 章前后文本</div>
        </div>

        <div className="mt-auto max-w-[760px] pt-24 md:pt-32">
          <h1 className="serif text-bone text-[3.1rem] leading-[1.05] font-medium tracking-[0.02em] md:text-[5.6rem]">
            召唤者
            <br />
            备忘录
          </h1>
          <p className="text-bone-2 mt-7 max-w-[640px] text-[1.05rem] leading-[1.9] md:text-[1.2rem]">
            如果「那种存在」可以被你在现实世界<em className="text-pupil-2 not-italic">主动召唤</em>，并且它
            <em className="text-pupil-2 not-italic">一定程度上</em>听你的话——会发生什么？怎样才算利益最大化？
          </p>
        </div>

        {/* TL;DR */}
        <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-[1fr_auto] md:items-end">
          <div className="border-pupil/60 bg-ink/55 max-w-[760px] border-l-2 py-4 pr-5 pl-5 backdrop-blur-sm md:pl-6">
            <div className="kicker mb-3">一句话结论</div>
            <ol className="text-bone space-y-2 text-[0.98rem] leading-[1.8] md:text-[1.05rem]">
              <li className="flex gap-3">
                <span className="mono text-pupil shrink-0 pt-[3px] text-[0.72rem]">01</span>
                <span>把它当<strong>神谕</strong>，别当武器——只问，不让它做。</span>
              </li>
              <li className="flex gap-3">
                <span className="mono text-pupil shrink-0 pt-[3px] text-[0.72rem]">02</span>
                <span>它是临时访客，<strong>你是永久目标</strong>——保密不是选项，是全部。</span>
              </li>
              <li className="flex gap-3">
                <span className="mono text-pupil shrink-0 pt-[3px] text-[0.72rem]">03</span>
                <span>每次召唤都是一次掷骰子——<strong>少掷、批量问、提前写好收手条件</strong>。</span>
              </li>
            </ol>
          </div>
          <div className="mono text-mute flex flex-wrap gap-x-5 gap-y-1 text-[0.68rem] md:flex-col md:items-end md:text-right">
            <span>12 条文本证据</span>
            <span>7 组核实来源</span>
            <span>5 种策略对比</span>
            <span>1 份可执行协议</span>
          </div>
        </div>

        <div className="mt-10 flex items-center gap-3 md:mt-12">
          <span className="relative block h-7 w-px overflow-hidden">
            <span className="scroll-cue bg-pupil absolute top-0 left-0 block h-3 w-px" />
          </span>
          <span className="mono text-mute text-[0.66rem]">向下阅读 · 约 25 分钟</span>
        </div>
      </div>
    </header>
  );
}
