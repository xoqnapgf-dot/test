import { useState } from "react";
import { attackVectors, counterVectors, type Vector, type CounterVector } from "@/data/content";
import { Section, Reveal, ConfidenceBar, SideBadge } from "./ui";
import { cn } from "@/utils/cn";

function VectorCard({ v, index }: { v: Vector; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const blocked = v.confidence >= 0.85;
  return (
    <article className={cn("overflow-hidden rounded-2xl border bg-white/75 transition", open ? "border-ink/20 shadow-[var(--shadow-card)]" : "border-line")}>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-start gap-4 p-5 text-left">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sea-soft text-sm font-bold text-sea">{index + 1}</div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h4 className="text-lg font-bold text-ink">{v.title}</h4>
            <span className="text-xs text-ink-3">{v.subtitle}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={cn("rounded-md px-2 py-0.5 text-xs font-bold", blocked ? "bg-[#e3efe4] text-[#2f6b3a]" : "bg-[#f3ecdc] text-[#7a5b1c]")}>{v.verdict}</span>
            <span className="text-xs text-ink-3">判定把握 <b className="num text-ink-2">{Math.round(v.confidence * 100)}%</b></span>
          </div>
        </div>
        <span className={cn("mt-1 text-ink-3 transition-transform", open && "rotate-180")} aria-hidden>⌄</span>
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <div className="grid gap-4 border-t border-line/70 p-5 lg:grid-cols-3">
            <div className="rounded-xl bg-sea-soft/60 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-widest text-sea">
                <span className="h-1.5 w-1.5 rounded-full bg-sea" /> 弗坦的证据
              </div>
              <ul className="space-y-2 text-[13.5px] leading-6 text-ink-2">
                {v.futanEvidence.map((e, i) => (
                  <li key={i} className="flex gap-2"><span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-sea-2" /><span>{e}</span></li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-paper-2 p-4">
              <div className="mb-2 text-xs font-bold tracking-widest text-ink-2">原文写明的天花板 / 前提</div>
              <p className="text-[13.5px] leading-6 text-ink-2">{v.ceiling}</p>
            </div>
            <div className="rounded-xl bg-bronze-soft/60 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-widest text-bronze">
                <span className="h-1.5 w-1.5 rounded-full bg-bronze" /> 病人这边
              </div>
              <p className="text-[13.5px] leading-6 text-ink-2">{v.counter}</p>
            </div>
            <div className="lg:col-span-3">
              <ConfidenceBar value={v.confidence} label={`「${v.verdict}」的把握`} tone="bingren" />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function CounterCard({ c }: { c: CounterVector }) {
  const tone = c.tone === "good" ? "border-[#e3d2ad] bg-gradient-to-b from-[#f7efdf] to-white/80" : c.tone === "mid" ? "border-[#d6cde6] bg-gradient-to-b from-[#ece8f3] to-white/80" : "border-line bg-white/75";
  const badge = c.tone === "good" ? "bg-[#e3efe4] text-[#2f6b3a]" : c.tone === "mid" ? "bg-[#ece8f3] text-[#5c4a8a]" : "bg-paper-3 text-ink-2";
  return (
    <article className={cn("flex h-full flex-col rounded-2xl border p-5 shadow-[var(--shadow-soft)]", tone)}>
      <h4 className="text-lg font-bold text-ink">{c.title}</h4>
      <p className="mt-2 border-l-2 border-bronze-2 pl-3 text-[13.5px] leading-6 text-ink"><span className="quote-mark">{c.bingren}</span></p>
      <div className="mt-4 space-y-3 text-[13.5px] leading-6 text-ink-2">
        <div>
          <div className="text-[11px] font-bold tracking-widest text-ink-3">能否够到弗坦</div>
          <p className="mt-1">{c.reach}</p>
        </div>
        <div>
          <div className="text-[11px] font-bold tracking-widest text-ink-3">限制</div>
          <p className="mt-1">{c.limit}</p>
        </div>
      </div>
      <div className="mt-auto pt-4">
        <span className={cn("inline-block rounded-md px-2 py-1 text-xs font-bold", badge)}>{c.verdict}</span>
      </div>
    </article>
  );
}

export function Vectors() {
  return (
    <Section
      id="vectors"
      eyebrow="交手推演"
      title="一招一招地过：弗坦的五种手段，病人的四条路"
      tone="paper2"
      intro={
        <>
          衡天 1.6 说得很清楚：需要综合判断胜负时，必须写明「是哪一维决定了结果」。所以这里不比代字，只问两件事——弗坦的每一种手段能不能作用到病人身上？病人的手段能不能作用到弗坦身上？每一条都给出原文、前提和判定。
        </>
      }
    >
      <Reveal className="mb-4 flex flex-wrap items-center gap-3">
        <SideBadge side="futan">弗坦 → 病人</SideBadge>
        <span className="text-sm text-ink-2">它在书里对人、对神、对终极态查尔斯用过的全部手段</span>
      </Reveal>
      <div className="grid gap-3">
        {attackVectors.map((v, i) => (
          <Reveal key={v.id} delay={((i % 3) + 1) as 1 | 2 | 3}>
            <VectorCard v={v} index={i} />
          </Reveal>
        ))}
      </div>

      <Reveal className="my-10 rounded-2xl border border-line bg-white/70 p-5 text-[14px] leading-7 text-ink-2">
        <b className="text-ink">为什么第 3 条最关键：</b>弗坦真正逼近终极态查尔斯的不是吞噬，而是在所有时间线上「落子」——让过去里凭空多出信徒，让每条线的未来「向着坏的方向倾斜」。这一招对查尔斯有效，是因为查尔斯的本体就是一束时间线。而病人连三天帝都「难以将他完整的复活过来」，原因正是他把自己从时间与因果里抹掉了。弗坦面对他，是一个棋手面对一张不存在的棋盘。
      </Reveal>

      <Reveal className="mb-4 flex flex-wrap items-center gap-3">
        <SideBadge side="bingren">病人 → 弗坦</SideBadge>
        <span className="text-sm text-ink-2">他只展示过两件事：成灰，复原。够不够？</span>
      </Reveal>
      <div className="grid gap-4 md:grid-cols-2">
        {counterVectors.map((c, i) => (
          <Reveal key={c.id} delay={((i % 2) + 1) as 1 | 2} className="h-full">
            <CounterCard c={c} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10 rounded-3xl border border-[#e3d2ad] bg-gradient-to-br from-[#f7efdf] via-white to-[#e4eff1] p-6 sm:p-8">
        <div className="text-xs tracking-[0.3em] text-ink-3">推演小结</div>
        <div className="mt-3 grid gap-6 md:grid-cols-2">
          <div>
            <h4 className="text-xl font-bold text-ink">弗坦够不到他</h4>
            <p className="mt-2 text-[14px] leading-7 text-ink-2">五种手段的前提——理智、物质躯体、时间线、灵魂、处在它的宇宙之内——病人一项都不满足，而且这些「不满足」不是推测，是番外旁白〔实〕写明的。弗坦唯一不需要前提的手段是苏醒清空，但它已观测的规模小于病人已经站过的毁灭。</p>
          </div>
          <div>
            <h4 className="text-xl font-bold text-ink">他够得到弗坦，但未必能「杀」</h4>
            <p className="mt-2 text-[14px] leading-7 text-ink-2">病人的一次失态覆盖空间、时间、大道与大道之外，弗坦所处的每一层都在其中；按诡秘地海自己的规则，这足以让弗坦像结局那样永久沉寂。「不灭」能不能挡住一次把法则本身烧成灰的作用，原文没有测过——所以「彻底抹除」留白。</p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
