import { useState } from "react";
import { cast } from "@/data/content";
import { Reveal, SectionHeader, m } from "./ui";
import { cn } from "@/utils/cn";

type Filter = "all" | "human" | "heaven" | "neutral" | "demon";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "全部阵容" },
  { id: "human", label: "人间" },
  { id: "heaven", label: "天界" },
  { id: "neutral", label: "中立者" },
  { id: "demon", label: "堕天" },
];

const campLabel: Record<string, string> = {
  human: "人间 / HUMAN",
  heaven: "天界 / HEAVEN",
  neutral: "中立 / NEUTRAL",
  demon: "堕天 / FALLEN",
};

const campColor: Record<string, string> = {
  human: "#c44b33",
  heaven: "#c7a76e",
  neutral: "#a7b7a4",
  demon: "#767a6d",
};

export function Cast() {
  const [filter, setFilter] = useState<Filter>("all");
  const list = filter === "all" ? cast : cast.filter((c) => c.camp === filter);
  const feeTotal = cast.reduce((sum, c) => sum + c.fee, 0);

  return (
    <section id="cast" className="section section-ink3">
      <div className="shell">
        <Reveal>
          <SectionHeader
            index="07"
            kicker="THE ENSEMBLE / 阵容"
            title={
              <>
                <span className="line">最贵的不是明星。</span>
                <span className="line">是一张脸，<em>两种命运。</em></span>
              </>
            }
            lead={
              <>
                <p>
                  理想选角不是把奖项堆在片头，而是让同一张脸同时成立“少年”“天使”“骗子”与“牺牲者”。
                  我们优先考虑语言真实性、年龄可信度、喜剧节奏与身体能力，其次才是名气。
                </p>
                <p className="mt-3 mono text-[var(--gilt)]">14 PRINCIPALS · 1 DUAL ROLE · GLOBAL ENSEMBLE</p>
              </>
            }
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="grid grid-cols-2 gap-x-5 gap-y-5 border-y border-[var(--line)] py-6 sm:grid-cols-4">
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">14</div>
              <div className="metric-label">主要演员 / PRINCIPAL</div>
            </div>
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">{m(130)}</div>
              <div className="metric-label">演员总预算</div>
            </div>
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">1</div>
              <div className="metric-label">一人分饰双生天使</div>
            </div>
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">4</div>
              <div className="metric-label">语言训练组（川/印/俄/拉丁）</div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <div className="pill-tabs">
              {filters.map((f) => (
                <button key={f.id} type="button" className={cn("pill", filter === f.id && "active")} onClick={() => setFilter(f.id)}>
                  {f.label}
                  <span className="ml-2 opacity-50">{f.id === "all" ? cast.length : cast.filter((c) => c.camp === f.id).length}</span>
                </button>
              ))}
            </div>
            <span className="mono text-[var(--muted)]">IDEAL CAST / NOT ATTACHED</span>
          </div>
        </Reveal>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-live="polite">
          {list.map((c, i) => (
            <Reveal key={c.role} delay={i * 30}>
              <article className="cast-card h-full">
                <div className="flex items-start justify-between">
                  <div className="cast-monogram">{c.actorEn.split(" ").map((x) => x[0]).slice(0, 2).join("")}</div>
                  <span className="tag" style={{ borderColor: `${campColor[c.camp]}66`, color: campColor[c.camp] }}>
                    {campLabel[c.camp]}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="role">{c.role}</h3>
                  <p className="latin text-[13px] italic text-[var(--muted)]">{c.en}</p>
                  <p className="actor">{c.actor} <span className="font-sans text-[10px] font-normal text-[var(--muted)]">/ {c.actorEn}</span></p>
                </div>
                <p className="why">{c.why}</p>
                <div className="mono mt-3 flex items-center justify-between text-[var(--muted)]">
                  <span>{c.eps} EPS</span>
                  <span className="text-[var(--gilt)]">EST. {m(c.fee, 1)}</span>
                </div>
                <div className="mt-2 border-t border-[var(--line-soft)] pt-2 text-[9px] leading-[1.7] text-[var(--muted)]">{c.alt}</div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={60}>
          <div className="mt-8 grid gap-4 border-t border-[var(--line)] pt-6 md:grid-cols-3">
            <div>
              <div className="mono text-[var(--red)]">CASTING RULE 01</div>
              <p className="mt-2 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                所有年轻角色由成年演员出演。吴笛的19岁依靠表演、造型与光线建立，不用数字减龄，也不让真正的未成年人进入高强度片场。
              </p>
            </div>
            <div>
              <div className="mono text-[var(--red)]">CASTING RULE 02</div>
              <p className="mt-2 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                语言真实性优先：四川话、印度英语、俄语、刚果法语/林加拉语与拉丁语均有母语/方言教练；不做“口音喜剧”。
              </p>
            </div>
            <div>
              <div className="mono text-[var(--red)]">CASTING RULE 03</div>
              <p className="mt-2 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                在正式报价前进行双人/三人化学测试；米拉与费列罗必须由同一演员完成“镜像表演”，不做数字双胞胎。
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-col justify-between gap-3 bg-white/[0.015] px-4 py-3 sm:flex-row sm:items-center">
            <p className="text-[10px] leading-[1.8] text-[var(--muted)]">
              所列演员费用合计约 {m(feeTotal, 1)}；演员预算线 {m(130, 0)}，余额用于群演、替身、方言教练与casting成本。全部为企划估算，未接触、未报价、未签约。
            </p>
            <span className="mono shrink-0 text-[var(--gilt)]">ATTACHMENT: 0 / 14</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
