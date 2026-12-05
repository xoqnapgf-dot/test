import { formTransitions } from "@/content/forms";
import { damageModel, ledgerLoop, ledgerRules, resources } from "@/content/skills";
import { KV, Notch, Section, SectionHeader, Slip, Sub } from "./Primitives";
import { cn } from "@/utils/cn";

function PainGauge() {
  return (
    <div>
      <div className="relative h-5 border border-ink/50 bg-paper">
        <div className="absolute inset-y-0 left-0 bg-ink/15" style={{ width: "70%" }} />
        <div className="absolute inset-y-0 bg-ink/35" style={{ left: "70%", width: "30%" }} />
        <span className="absolute inset-y-0 w-px bg-zhu" style={{ left: "70%" }} aria-hidden />
      </div>
      <div className="relative mt-1 h-10 text-[0.8rem] tracking-[0.1em] text-ink-2">
        <span className="absolute left-0">0 白身</span>
        <span className="absolute -translate-x-1/2 text-zhu" style={{ left: "70%" }}>
          70 狂身可开
        </span>
        <span className="absolute right-0 text-right">100 入石</span>
      </div>
    </div>
  );
}

function Fingers() {
  return (
    <div className="flex items-end gap-1.5" aria-label="十次为王的额度：已用三，余七">
      {Array.from({ length: 10 }).map((_, i) => {
        const used = i < 3;
        return (
          <span
            key={i}
            className={cn("block w-4 border border-ink/50", used ? "bg-[#7a7f80]" : "bg-paper")}
            style={{ height: 18 + (i % 5 === 2 ? 10 : i % 5 === 1 || i % 5 === 3 ? 6 : 0) }}
            aria-hidden
          />
        );
      })}
      <span className="ml-3 text-[0.82rem] text-ink-2">已用三（小指、无名指、中指） · 余七 · 到心口为止</span>
    </div>
  );
}

export function Jizhi() {
  return (
    <Section id="jizhi">
      <SectionHeader num="卷八" title="机制" note="他没有法力。他有一条命、一身痛、一背账、一首诗，和一只手。" />

      <Sub className="mt-0">五项</Sub>
      <ol className="m-0 list-none divide-y divide-ink/15 border-y border-ink/25 p-0">
        {resources.map((r) => (
          <li key={r.k} className="grid grid-cols-1 gap-3 py-5 md:grid-cols-[5rem_1fr] md:gap-8">
            <div className="display text-[2.2rem] leading-none">{r.k}</div>
            <div>
              <p className="m-0 text-[0.98rem] leading-[1.85]">{r.v}</p>
              {r.kind === "pain" && (
                <div className="mt-4 max-w-[36rem]">
                  <PainGauge />
                </div>
              )}
              {r.kind === "fingers" && (
                <div className="mt-4">
                  <Fingers />
                </div>
              )}
              {r.kind === "weight" && (
                <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-[0.85rem] text-ink-2">
                  <span>两百斤 → 移速 −10% · 石身抗性 +10%</span>
                  <span>四百斤 → 移速 −20% · 石身抗性 +20%</span>
                </div>
              )}
              {r.kind === "meter" && (
                <div className="mt-3 flex flex-wrap gap-2 text-[0.82rem]">
                  {["合律", "拗", "救", "失律", "成篇"].map((t) => (
                    <span key={t} className={cn("border px-2 py-0.5 tracking-[0.15em]", t === "失律" || t === "成篇" ? "border-zhu text-zhu" : "border-ink/40 text-ink-2")}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <Sub>什么伤得了他</Sub>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="border border-ink/30 p-5">
          <div className="display mb-3 text-[1.1rem] tracking-[0.3em]">有效 · 身</div>
          <ul className="m-0 list-none space-y-1.5 p-0">
            {damageModel.onHim.yes.map((x) => (
              <li key={x} className="flex gap-2">
                <Notch className="mt-[0.55em] text-ink" />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-ink/30 p-5">
          <div className="display mb-3 text-[1.1rem] tracking-[0.3em] text-ink-3">无效 · 名</div>
          <ul className="m-0 list-none space-y-1.5 p-0 text-ink-3">
            {damageModel.onHim.no.map((x) => (
              <li key={x} className="flex gap-2">
                <span className="mt-[0.9em] h-px w-3.5 shrink-0 bg-ink/40" aria-hidden />
                <span className="line-through decoration-ink/40">{x}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <KV items={damageModel.byHim} className="mt-6" />

      <Sub>账</Sub>
      <ol className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-6 md:gap-2">
        {ledgerLoop.map((st, i) => (
          <li key={st.k} className="relative flex items-start gap-3 md:block">
            <div className="slip slip-grain flex-1 px-3 py-3 md:min-h-[9rem]">
              <div className="display text-[1.6rem] leading-none">{st.k}</div>
              <div className="mt-2 text-[0.85rem] leading-relaxed text-ink-2">{st.v}</div>
            </div>
            {i < ledgerLoop.length - 1 && (
              <svg viewBox="0 0 24 24" width="18" height="18" className="mt-3 shrink-0 text-zhu md:absolute md:-right-[13px] md:top-1/2 md:mt-0 md:-translate-y-1/2 md:rotate-0 rotate-90" aria-hidden>
                <path d="M3 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[0.9rem] text-ink-3">白简若没人要，回到束里，等下一笔。束从来没有空过。</p>
      <KV items={ledgerRules} className="mt-6" />

      <Sub>形态之间</Sub>
      <div className="border-y border-ink/25">
        <div className="hidden grid-cols-[1fr_1fr_1.4fr_1.6fr] gap-4 border-b border-ink/25 py-2 text-[0.8rem] tracking-[0.3em] text-ink-3 md:grid">
          <span>自</span>
          <span>入</span>
          <span>何时</span>
          <span>怎么出来</span>
        </div>
        <ul className="m-0 list-none divide-y divide-ink/15 p-0">
          {formTransitions.map((t) => (
            <li key={t.from + t.to} className="grid grid-cols-1 gap-1 py-3 md:grid-cols-[1fr_1fr_1.4fr_1.6fr] md:gap-4">
              <div className="text-ink-2">
                <span className="mr-2 text-[0.78rem] tracking-[0.2em] text-ink-3 md:hidden">自</span>
                {t.from}
              </div>
              <div className="display text-[1.15rem]">
                <span className="mr-2 font-serif text-[0.78rem] tracking-[0.2em] text-ink-3 md:hidden">入</span>
                {t.to}
              </div>
              <div className="text-[0.95rem]">
                <span className="mr-2 text-[0.78rem] tracking-[0.2em] text-ink-3 md:hidden">何时</span>
                {t.when}
              </div>
              <div className="text-[0.95rem] text-ink-2">
                <span className="mr-2 text-[0.78rem] tracking-[0.2em] text-ink-3 md:hidden">出</span>
                {t.back}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="paper-dark mt-12 -mx-5 px-5 py-10 sm:-mx-8 sm:px-8 md:-mx-12 md:px-12">
        <div className="display text-[0.8rem] tracking-[0.4em] text-[#bfb6a6]">最后一道题</div>
        <p className="mt-3 max-w-[40rem] text-[1.05rem] leading-[1.95] text-[#e4dccb]">
          寸身时，一切名系的力穿过他，像穿过空气。要结束他，必须有一个人，不借任何名，自己迈步、自己出手。那个人迈步时，他会说一句话——只有一句，每次都不一样。如果那个人停下，他就活下去。
        </p>
        <p className="mt-3 text-[0.92rem] text-[#bfb6a6]">在一场对局里，这意味着：敌方的军阵必须有一个单位脱离号令、以自身意志走完最后十步。名能做到的一切，此刻都没有用。</p>
      </div>

      <Slip className="max-w-[26rem]">别谢我。谢是绳子。</Slip>
    </Section>
  );
}
