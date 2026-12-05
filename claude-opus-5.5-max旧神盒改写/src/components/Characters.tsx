import { useMemo, useRef, useState } from "react";
import { characters, relations } from "../data";
import { RelationsLedger } from "./Editorial";
import { Field, SectionHead, Seal } from "./ui";
import { cn } from "../utils/cn";

const sides = ["全部", "当事人", "侦办", "大人", "旧案", "旁观者"];

function sealTone(side: string): "copper" | "moss" | "vermilion" | "cream" {
  if (side === "侦办") return "moss";
  if (side === "大人") return "vermilion";
  if (side === "旁观者") return "copper";
  return "copper";
}

export function Characters() {
  const [side, setSide] = useState("全部");
  const [id, setId] = useState("hong");
  const detailRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => characters.filter((c) => side === "全部" || c.side === side), [side]);
  const selected = characters.find((c) => c.id === id) ?? filtered[0] ?? characters[0];

  const pick = (next: string) => {
    setId(next);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
  };

  return (
    <section id="characters" className="border-t border-[var(--line)] py-20 md:py-28" aria-labelledby="characters-title">
      <div className="shell">
        <SectionHead
          index="06"
          kicker="人物 / DRAMATIS PERSONAE"
          title={<span id="characters-title">没有阵营，<br className="hidden md:block" />只有债务。</span>}
          lede={
            <p>
              每个人都要有一件想保住的东西、一件不敢承认的事，以及一次做出与读者期待相反的选择。下面写的不是“人设标签”，而是他们在故事里会被逼着支付的东西。
            </p>
          }
          aside={
            <div className="border-t border-[var(--line-strong)] pt-3">
              <p className="folio text-[8px] text-[var(--copper)]">使用说明</p>
              <p className="mt-2 text-[11.5px] leading-[1.9] text-[var(--muted)]">选择左侧人物，右侧显示档案。下方自动列出其债务关系。可替换为任意一卷的选角表。</p>
            </div>
          }
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="flex flex-wrap gap-1.5 border-b border-[var(--line)] pb-3">
              {sides.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSide(s);
                    const next = characters.find((c) => s === "全部" || c.side === s);
                    if (next) setId(next.id);
                  }}
                  aria-pressed={side === s}
                  className={cn(
                    "border px-2 py-1 text-[10px] leading-none transition-colors",
                    side === s ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--cream)]" : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {filtered.map((c) => {
                const active = c.id === selected.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => pick(c.id)}
                    aria-pressed={active}
                    className={cn(
                      "group flex min-w-0 items-center gap-2.5 border px-2 py-2 text-left transition-colors lg:border-0 lg:border-b lg:border-[var(--line)] lg:px-0 lg:py-2.5",
                      active ? "border-[var(--line-strong)] bg-[rgba(17,23,19,.055)] lg:bg-transparent" : "border-transparent hover:bg-[rgba(17,23,19,.03)]",
                    )}
                  >
                    <Seal char={c.name.slice(0, 1)} tone={active ? sealTone(c.side) : "cream"} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-1.5">
                        <span className={cn("serif truncate text-[14px] font-bold", active ? "text-[var(--ink)]" : "text-[var(--ink)]/80")}>{c.name}</span>
                        <span className="hidden shrink-0 text-[9px] text-[var(--copper)] lg:inline">{c.side}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] leading-4 text-[var(--muted)]">{c.role}</span>
                    </span>
                    <span className={cn("hidden h-1 w-1 shrink-0 rounded-full lg:block", active ? "bg-[var(--vermilion)]" : "bg-transparent")} />
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-[10px] leading-[1.8] text-[var(--muted)]">共 {filtered.length} 人。名字按叙事权重排列，不按正邪。</p>
          </div>

          <div ref={detailRef} className="scroll-mt-20 lg:col-span-8">
            <div className="border border-[var(--line-strong)] bg-[rgba(255,252,244,.4)]">
              <div className="relative border-b border-[var(--line)] p-5 md:p-7">
                <div className="absolute right-4 top-4 hidden text-[9px] text-[var(--muted)] md:block">
                  <span className="folio">档案 / {selected.side}</span>
                </div>
                <div className="flex items-start gap-4 md:gap-6">
                  <Seal char={selected.name.slice(0, 1)} tone={sealTone(selected.side)} size="lg" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="serif text-[30px] font-bold leading-none tracking-tight md:text-[38px]">{selected.name}</h3>
                      {selected.alias ? <span className="text-[11px] text-[var(--copper)]">{selected.alias}</span> : null}
                    </div>
                    <p className="mt-2 text-[12px] leading-[1.8] text-[var(--muted)]">{selected.age}</p>
                    <p className="mt-1 text-[12.5px] leading-[1.8]">{selected.role}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="tag">{selected.side}</span>
                      <span className="tag">首次 / {selected.first}</span>
                    </div>
                  </div>
                </div>
                <blockquote className="mt-6 border-l-2 border-[var(--vermilion)] pl-4">
                  <p className="serif max-w-[34ch] text-[clamp(1.15rem,2vw,1.45rem)] leading-[1.7] text-[var(--ink)]">“{selected.line}”</p>
                </blockquote>
              </div>

              <div className="grid gap-5 p-5 md:grid-cols-2 md:gap-x-8 md:p-7">
                <Field label="想要什么">{selected.desire}</Field>
                <Field label="最怕什么">{selected.fear}</Field>
                <Field label="内在矛盾">{selected.contradiction}</Field>
                <Field label="弧光">{selected.arc}</Field>
                <Field label="说话方式">{selected.voice}</Field>
                <Field label="随身物 / 象征">{selected.object}</Field>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-12">
              <div className="md:col-span-4">
                <div className="small-caps mb-2 text-[var(--copper)]">关系不是三角恋</div>
                <p className="text-[11.5px] leading-[1.9] text-[var(--muted)]">是互相欠着什么：一条命、一个工作、一句没有说出口的证词。下面只显示与当前人物有关的债务。</p>
              </div>
              <div className="md:col-span-8">
                <RelationsLedger name={selected.name} />
                {relations.filter((r) => r.a === selected.name || r.b === selected.name).length === 0 ? (
                  <p className="mt-4 text-[12px] text-[var(--muted)]">这个人物的关系还没有被写进债务表——这通常意味着他在故事里还没有真正伤到谁。</p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
