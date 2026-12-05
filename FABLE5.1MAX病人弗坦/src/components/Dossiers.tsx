import { useState } from "react";
import { dossiers, type Dossier } from "@/data/content";
import { Section, Reveal, Tag, Quote, SIDE } from "./ui";
import { cn } from "@/utils/cn";

function DossierCard({ d }: { d: Dossier }) {
  const s = SIDE[d.id];
  const [tab, setTab] = useState<"feats" | "traits">("feats");
  const img = d.id === "bingren" ? "./images/tongguan.jpg" : "./images/futan.jpg";
  return (
    <article className={cn("flex h-full flex-col overflow-hidden rounded-3xl border bg-gradient-to-b shadow-[var(--shadow-card)]", s.border, s.grad)}>
      <div className="relative h-52 overflow-hidden sm:h-60">
        <img src={img} alt="" className={cn("h-full w-full object-cover", d.id === "futan" ? "object-[50%_30%]" : "object-[40%_40%]")} loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/20 to-transparent" />
        <div className="absolute bottom-4 left-5 right-5">
          <div className={cn("text-xs font-bold tracking-[0.3em]", s.text)}>{d.work}</div>
          <h3 className="mt-1 text-3xl font-bold text-ink">{d.name}</h3>
          <p className="mt-1 text-xs text-ink-2">{d.alias}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* 量级 */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/80 bg-white/70 p-3.5">
            <div className="text-[11px] tracking-[0.25em] text-ink-3">综合量级</div>
            <div className={cn("mt-1 text-xl font-bold", s.text)}>{d.grade.label}</div>
            <p className="mt-1.5 text-[12.5px] leading-6 text-ink-2">{d.grade.expanded}</p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/70 p-3.5">
            <div className="text-[11px] tracking-[0.25em] text-ink-3">位格</div>
            <div className="mt-1 text-xl font-bold text-ink">{d.rank.label}</div>
            <p className="mt-1.5 text-[12.5px] leading-6 text-ink-2">{d.rank.expanded}</p>
          </div>
        </div>

        {/* 基本信息 */}
        <dl className="mt-4 divide-y divide-line/70 rounded-xl border border-line/70 bg-white/50 text-[13px]">
          {d.meta.map((m) => (
            <div key={m.k} className="grid grid-cols-[5.5em_1fr] gap-3 px-3.5 py-2.5">
              <dt className="text-ink-3">{m.k}</dt>
              <dd className="leading-6 text-ink-2">{m.v}</dd>
            </div>
          ))}
        </dl>

        {/* 切换 */}
        <div className="mt-5 flex gap-1 rounded-full bg-white/60 p-1 text-sm">
          {(["feats", "traits"] as const).map((k) => (
            <button key={k} onClick={() => setTab(k)} className={cn("flex-1 rounded-full py-1.5 font-bold transition", tab === k ? cn("bg-white shadow-sm", s.text) : "text-ink-3 hover:text-ink")}>
              {k === "feats" ? "关键表现" : "关键特性"}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-5">
          {tab === "feats"
            ? d.feats.map((f) => (
                <div key={f.title}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-bold", s.bg, s.text)}>{f.dim}</span>
                    <h4 className="font-bold text-ink">{f.title}</h4>
                    <Tag t={f.tag} />
                  </div>
                  <div className="mt-2">
                    <Quote q={f.quote} side={d.id} compact />
                  </div>
                  <p className="mt-2 text-[13px] leading-6 text-ink-2">{f.note}</p>
                </div>
              ))
            : d.traits.map((t) => (
                <div key={t.label}>
                  <h4 className="font-bold text-ink">{t.label}</h4>
                  <div className="mt-2">
                    <Quote q={t.quote} side={d.id} compact />
                  </div>
                </div>
              ))}
        </div>
      </div>
    </article>
  );
}

export function Dossiers() {
  return (
    <Section
      id="dossier"
      eyebrow="两份档案"
      title="先把两个人放在同一张桌上"
      tone="paper2"
      intro={
        <>
          左边是一个只在番外登场、自己把自己从世间抹掉的「病人」；右边是一座从未醒来、靠呼吸就能让七千万人发疯的黑色山峰。所有引文都标明出处，带绿色标记的是本次分析逐字核对过原文的。
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {dossiers.map((d, i) => (
          <Reveal key={d.id} delay={(i + 1) as 1 | 2} className="h-full">
            <DossierCard d={d} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
