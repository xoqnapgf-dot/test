import Sky from "./Sky";
import { VOLUMES } from "@/sections";

const CHIPS = [
  { id: "overview", label: "壹 · 总体评价" },
  { id: "emperor", label: "叁 · 如何理解帝君" },
  { id: "roster", label: "肆 · 人物原型你怎么看" },
];

export default function Hero() {
  return (
    <header className="relative flex min-h-[94svh] flex-col overflow-hidden">
      {/* grey-day backdrop photo */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url(./images/hero-sky.jpg)" }}
        aria-hidden
      />
      {/* legibility gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-bg/80 via-bg/25 to-bg" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-r from-bg/70 via-transparent to-bg/40" aria-hidden />
      {/* drifting 血灵 motes */}
      <Sky />
      {/* giant watermark glyph */}
      <div
        className="pointer-events-none absolute -left-[5vw] bottom-[-9vw] select-none font-brush text-[38vw] leading-none text-white/[0.045]"
        aria-hidden
      >
        昼
      </div>

      {/* vertical volume epigraphs, right edge */}
      <div className="absolute right-8 top-[18%] z-10 hidden flex-row-reverse gap-5 xl:flex 2xl:right-14" aria-hidden>
        {VOLUMES.map((v, i) => (
          <div
            key={v.v}
            className="v-text text-[13px] leading-loose text-ink-faint"
            style={{ marginTop: `${i * 2.2}rem` }}
          >
            <span className="text-ink-dim">{v.v}</span>
            <span className="my-2 inline-block text-blood">·</span>
            {v.e}
          </div>
        ))}
      </div>

      {/* content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-1 flex-col justify-center px-6 pb-24 pt-32 md:px-10">
        <p className="reveal font-mono text-[12px] tracking-[0.2em] text-ink-dim md:tracking-[0.45em]">
          《无光明昼》· 设定与剧情整理 —— 读者解读
        </p>
        <h1 className="reveal mt-6 font-brush text-[clamp(4.2rem,13vw,9.5rem)] leading-[1.05] text-ink [text-shadow:0_2px_40px_rgba(0,0,0,0.55)]" style={{ "--reveal-delay": "80ms" } as React.CSSProperties}>
          无光明昼
        </h1>
        <p className="reveal mt-7 max-w-[34em] text-[17px] leading-[2] text-ink-dim md:text-[18px]" style={{ "--reveal-delay": "160ms" } as React.CSSProperties}>
          一个「无仙无神无轮回」的世界，一群被「鬼」字号封住的圣佛仙帝，
          和一个敢于战天的人。你问：如何评价、如何理解帝君、人物原型你怎么看——分三节回答。
        </p>
        <div className="reveal mt-9 flex flex-wrap gap-3" style={{ "--reveal-delay": "240ms" } as React.CSSProperties}>
          {CHIPS.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(c.id)?.scrollIntoView({ behavior: "smooth" });
              }}
              className="rounded-sm border border-line bg-bg/50 px-4 py-2 font-brush text-[17px] text-ink-dim backdrop-blur-sm transition-colors duration-300 hover:border-blood/70 hover:text-blood"
            >
              {c.label}
            </a>
          ))}
        </div>
        <p className="reveal mt-10 max-w-[40em] text-[13px] leading-relaxed text-ink-faint" style={{ "--reveal-delay": "320ms" } as React.CSSProperties}>
          说明：文中带 <span className="text-blood">「」</span> 的引文全部出自你提供的原稿；其余为我的分析推演，解读处标
          <span className="mx-1 whitespace-nowrap rounded-sm border border-blood/40 bg-blood/10 px-1 font-mono text-[12px] text-blood">我的解读</span>
          。不确定的会标「存疑」。
        </p>
      </div>

      {/* scroll hint */}
      <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-center" aria-hidden>
        <p className="font-mono text-[12px] tracking-[0.4em] text-ink-faint">向下读</p>
        <span className="mx-auto mt-2 block h-10 w-px overflow-hidden bg-line">
          <span className="scroll-dot block h-4 w-px bg-blood" />
        </span>
      </div>

      <style>{`
        @keyframes scrollDot {
          0% { transform: translateY(-16px); }
          100% { transform: translateY(44px); }
        }
        .scroll-dot { animation: scrollDot 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .scroll-dot { animation: none; transform: translateY(12px); }
        }
      `}</style>
    </header>
  );
}
