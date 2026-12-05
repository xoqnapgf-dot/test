import { ArrowDown, ArrowUpRight, Clapperboard, Printer } from "lucide-react";
import { headline } from "@/data/budget";

export function Hero({ onSummary }: { onSummary: () => void }) {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="top" className="hero">
      <div className="hero-bg" style={{ backgroundImage: "url('images/hero-church.jpg')" }} aria-hidden />
      <div className="hero-shade" aria-hidden />
      <div className="hero-vignette" aria-hidden />

      <div className="shell hero-inner">
        <div className="hero-topline">
          <span className="hero-tag">
            <Clapperboard size={10} /> LIMITED SERIES / 双季
          </span>
          <span className="mono">改编自宸彬《留美怪谈之驱魔人手记Ⅰ》</span>
          <span className="dot" aria-hidden />
          <span className="mono">全本 13 章 · 152,653 字</span>
          <span className="dot hidden sm:block" aria-hidden />
          <span className="mono hidden sm:block">影视化企划 / 2026</span>
        </div>

        <div className="relative">
          <h1 className="hero-title" aria-label="留美怪谈">
            <span>留美</span>
            <span className="accent">怪谈</span>
            <span className="ml-2 align-top font-sans text-[0.12em] font-normal tracking-[0.2em] text-[var(--gilt)]">I</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-7 gap-y-2">
            <p className="latin text-[clamp(1.2rem,2.6vw,2rem)] italic text-[var(--gilt)]">
              The Exorcist&apos;s Notebook
            </p>
            <p className="mono text-[var(--bone-dim)]">第一季 &amp; 第二季 · 完整改编 / 制作 / 成本白皮书</p>
          </div>
        </div>

        <div className="hero-sub">
          <div>
            <p className="hero-subtitle">
              <span className="latin">A supernatural coming-of-age epic.</span>
              在佛罗里达的墓园旁，两个留学生因为一句吹牛，成了不情愿的驱魔人。
              而他们身边，就有一个天使。
            </p>
            <p className="hero-premise">
              本企划以“人类现行工业体系的上限”为前提：不删大情节，不用 AI 生成成片镜头，演员、实景、实体特效与顶级视效全部拉满。
              最后得到的不是一份愿望清单，而是一份逐项可核对的预算与工期。
            </p>
            <div className="hero-cta-row">
              <button type="button" className="btn btn-primary" onClick={() => go("decision")}>
                读取 3 分钟决策摘要 <ArrowUpRight size={13} />
              </button>
              <a href="#budget" className="btn btn-ghost" onClick={(e) => { e.preventDefault(); go("budget"); }}>
                查看完整成本模型 <ArrowUpRight size={13} />
              </a>
              <button type="button" className="btn btn-ghost !px-3" onClick={onSummary} aria-label="打印预算摘要">
                <Printer size={13} />
              </button>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="border border-white/15 bg-black/25 p-4 backdrop-blur-md">
              <div className="mono flex items-center justify-between text-[var(--bone-dim)]">
                <span>THE HUMAN CEILING</span>
                <span className="text-[var(--red)]">RECOMMENDED</span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-4">
                <div>
                  <div className="metric-value text-[var(--bone)]">$1.395B</div>
                  <div className="metric-label">全口径预算 / ALL-IN</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-[1.8rem] leading-none text-[var(--gilt)]">17<span className="text-[0.5em]">h</span>00<span className="text-[0.5em]">m</span></div>
                  <div className="mono mt-1 text-[var(--muted)]">16 EP / 2 SEASONS</div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-0 border-t border-white/10 pt-3">
                <div>
                  <div className="mono text-[8px] text-[var(--muted)]">PRODUCTION</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--bone)]">$1.210B</div>
                </div>
                <div className="border-l border-white/10 pl-3">
                  <div className="mono text-[8px] text-[var(--muted)]">VFX SHOTS</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--bone)]">9,240</div>
                </div>
                <div className="border-l border-white/10 pl-3">
                  <div className="mono text-[8px] text-[var(--muted)]">SCHEDULE</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--bone)]">38 MO</div>
                </div>
              </div>
              <div className="mono mt-3 border-t border-white/10 pt-2.5 text-[7px] leading-[1.8] text-[var(--muted)]">
                制作现金流含10%应急金 / 不含返税 / 未含中国大陆合规补拍
              </div>
            </div>
          </div>
        </div>

        <div className="hero-stats">
          <div className="hero-stat">
            <div className="label">格式</div>
            <div className="value">16<small>集 / 2季</small></div>
          </div>
          <div className="hero-stat">
            <div className="label">成片总时长</div>
            <div className="value">17<small>小时00分</small></div>
          </div>
          <div className="hero-stat">
            <div className="label">直接制作</div>
            <div className="value">${(headline.direct / 1000).toFixed(2)}<small>B</small></div>
          </div>
          <div className="hero-stat">
            <div className="label">视效镜头</div>
            <div className="value">9,240</div>
          </div>
          <div className="hero-stat">
            <div className="label">从绿灯到终季</div>
            <div className="value">38<small>个月</small></div>
          </div>
        </div>
      </div>

      <span className="hero-caption">CONCEPT ART / NOT A FINAL FRAME · NO AI VIDEO IN PRODUCTION</span>
      <span className="scroll-cue" aria-hidden />
      <button
        type="button"
        aria-label="向下滚动"
        onClick={() => go("decision")}
        className="absolute right-6 top-24 hidden h-8 w-8 place-items-center border border-white/20 text-[var(--bone-dim)] transition-colors hover:border-[var(--gilt)] hover:text-[var(--gilt)] md:grid"
      >
        <ArrowDown size={14} />
      </button>
    </section>
  );
}
