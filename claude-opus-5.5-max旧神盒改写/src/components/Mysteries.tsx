import { useState } from "react";
import { bottles, clueMatrix } from "../data";
import { SectionHead } from "./ui";
import { cn } from "../utils/cn";

function CircleCross({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="47" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="60" cy="60" r="41" stroke="currentColor" strokeWidth="0.4" strokeDasharray="2 5" />
      <path d="M60 13v94M13 60h94" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="60" cy="60" r="3.5" fill="currentColor" />
    </svg>
  );
}

export function Mysteries() {
  const [masked, setMasked] = useState(false);

  return (
    <section id="mysteries" className="border-y border-[var(--line)] bg-[var(--paper)] py-20 md:py-28" aria-labelledby="mysteries-title">
      <div className="shell">
        <SectionHead
          index="07"
          kicker="谜面 / FAIR PLAY"
          title={<span id="mysteries-title">线索先给读者，<br className="hidden md:block" />谜底后给人物。</span>}
          lede={
            <p>
              两卷的凶手都不靠超自然。所有“预知”都必须能被纸张、印章、打印记录和访问权限解释。下面两张表是写作时的对账表：一条线索如果没有在正文里露过面，就不许在揭晓时使用。
            </p>
          }
          aside={
            <div className="flex items-start gap-4">
              <CircleCross className="h-16 w-16 shrink-0 text-[var(--copper)] opacity-70" />
              <div>
                <p className="folio text-[8px] text-[var(--copper)]">标记 / MARK</p>
                <p className="mt-1.5 text-[11.5px] leading-[1.9] text-[var(--muted)]">圆圈里一个十字。它第一次出现在吉苑路的地上，最后一次出现在一本手稿的封底。</p>
                <button
                  type="button"
                  onClick={() => setMasked((v) => !v)}
                  className={cn("btn mt-3 px-2.5 py-1.5 text-[8px]", masked && "border-[var(--vermilion)] text-[var(--vermilion)]")}
                  aria-pressed={masked}
                >
                  {masked ? "关闭谜底遮罩" : "遮住谜底"}
                </button>
              </div>
            </div>
          }
        />

        <div className="mt-12">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="serif text-xl font-bold">八瓶水的去向</h3>
            <p className="text-[10px] text-[var(--muted)]">来源：卷一第一章；每一瓶都至少改变了一个人的十年。</p>
          </div>
          <div className="border-t border-[var(--line-strong)]">
            <div className="hidden grid-cols-[2.5rem_1.15fr_1.1fr_1.45fr] gap-4 border-b border-[var(--line)] py-2 text-[10px] tracking-[0.08em] text-[var(--muted)] md:grid">
              <span>瓶</span><span>拿到的人</span><span>结果</span><span>被忽略的细节</span>
            </div>
            {bottles.map((b) => (
              <div key={b.no} className="grid gap-1 border-b border-[var(--line)] py-3 md:grid-cols-[2.5rem_1.15fr_1.1fr_1.45fr] md:items-baseline md:gap-4 md:py-3.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-[var(--copper)]">{b.no}</span>
                  <span className={cn("h-1.5 w-1.5 rounded-full", b.fate.includes("死亡") ? "bg-[var(--vermilion)]" : b.fate.includes("脱险") ? "bg-[var(--copper)]" : "bg-[var(--moss)]")} />
                </div>
                <div className="serif text-[13.5px] font-bold">{b.holder}</div>
                <div className="text-[12px] leading-[1.8]">{b.fate}</div>
                <div className="text-[11.5px] leading-[1.8] text-[var(--muted)]">{b.note}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-5 text-[10px] text-[var(--muted)]">
            <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-[var(--vermilion)]" />死亡</span>
            <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-[var(--copper)]" />重症脱险</span>
            <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-[var(--moss)]" />未开封</span>
          </div>
        </div>

        <div className="mt-14">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="serif text-xl font-bold">伏笔与回收</h3>
            <p className="text-[10px] text-[var(--muted)]">每一条在揭晓前至少出现过两次；每次出现都改变含义。</p>
          </div>
          <div className="border-t border-[var(--line-strong)]">
            <div className="hidden grid-cols-[1.35fr_.55fr_1fr_1.45fr_.55fr] gap-4 border-b border-[var(--line)] py-2 text-[10px] tracking-[0.08em] text-[var(--muted)] md:grid">
              <span>伏笔</span><span>首次</span><span>表面含义</span><span>真实含义</span><span>回收</span>
            </div>
            {clueMatrix.map((c, i) => (
              <div key={`${c.clue}-${i}`} className="grid gap-1 border-b border-[var(--line)] py-3 md:grid-cols-[1.35fr_.55fr_1fr_1.45fr_.55fr] md:items-baseline md:gap-4 md:py-3.5">
                <div className="serif text-[12.5px] leading-[1.8]">
                  <span className="mr-2 font-mono text-[9px] text-[var(--copper)] md:hidden">{String(i + 1).padStart(2, "0")}</span>
                  {c.clue}
                </div>
                <div className="text-[10px] text-[var(--muted)] md:text-[11px]">{c.plant}</div>
                <div className="text-[11.5px] leading-[1.8] text-[var(--muted)]">{c.surface}</div>
                <div className={cn("text-[11.5px] leading-[1.8] transition-all", masked ? "spoiler" : "")}>{c.truth}</div>
                <div className="font-mono text-[10px] text-[var(--copper)]">{c.payoff}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 max-w-[70ch] border-l border-[var(--line-strong)] pl-3 text-[11px] leading-[1.9] text-[var(--muted)]">
            注：第二卷中“手稿预言”的所有线索，必须在卷二前五章出现；第三卷的账本密码，必须在卷一陈小满的课桌、卷二王秀兰的速写本中各出现一次。否则不许使用。
          </p>
        </div>
      </div>
    </section>
  );
}
