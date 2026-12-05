import { useMemo, useState } from "react";
import { evaluate, OPTIONS, type Arena, type BingrenState, type Criterion, type FutanState, type ScenarioInput, type Tone } from "@/lib/scenario";
import { Section, Reveal, ConfidenceBar } from "./ui";
import { cn } from "@/utils/cn";

const TONE_STYLE: Record<Tone, { box: string; label: string; badge: string }> = {
  bingren: { box: "border-[#e3d2ad] bg-gradient-to-b from-[#f7efdf] to-white", label: "text-bronze", badge: "bg-bronze text-white" },
  futan: { box: "border-[#bfd6db] bg-gradient-to-b from-[#e4eff1] to-white", label: "text-sea", badge: "bg-sea text-white" },
  draw: { box: "border-line bg-gradient-to-b from-paper-2 to-white", label: "text-ink-2", badge: "bg-ink-2 text-white" },
  undetermined: { box: "border-[#d6cde6] bg-gradient-to-b from-[#ece8f3] to-white", label: "text-lilac", badge: "bg-lilac text-white" },
};

function OptionGroup<T extends string>({ title, side, value, onChange, options }: { title: string; side?: "bingren" | "futan"; value: T; onChange: (v: T) => void; options: readonly { v: T; label: string; hint: string }[] }) {
  const accent = side === "bingren" ? "border-bronze bg-bronze-soft text-bronze" : side === "futan" ? "border-sea bg-sea-soft text-sea" : "border-ink/60 bg-paper-3 text-ink";
  return (
    <fieldset className="rounded-2xl border border-line bg-white/70 p-4">
      <legend className="px-1 text-xs font-bold tracking-[0.25em] text-ink-3">{title}</legend>
      <div className="mt-1 grid gap-2">
        {options.map((o) => {
          const active = o.v === value;
          return (
            <label key={o.v} className={cn("flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition", active ? accent : "border-line bg-white hover:border-ink/30")}>
              <input type="radio" name={title} className="sr-only" checked={active} onChange={() => onChange(o.v)} />
              <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border", active ? "border-current bg-current" : "border-ink-3")} />
              <span className="min-w-0">
                <span className={cn("block text-sm font-bold", active ? "" : "text-ink")}>{o.label}</span>
                <span className="block text-xs leading-5 text-ink-3">{o.hint}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const PRESETS: { label: string; input: ScenarioInput }[] = [
  { label: "原作状态对碰", input: { futan: "asleep", bingren: "triggered", criterion: "suppress", arena: "neutral" } },
  { label: "两个人都不动", input: { futan: "asleep", bingren: "passive", criterion: "suppress", arena: "neutral" } },
  { label: "弗坦醒了", input: { futan: "awake_floor", bingren: "passive", criterion: "suppress", arena: "neutral" } },
  { label: "在弗坦的主场", input: { futan: "awake_floor", bingren: "triggered", criterion: "suppress", arena: "dihai" } },
  { label: "要求杀死弗坦", input: { futan: "asleep", bingren: "triggered", criterion: "erase", arena: "neutral" } },
  { label: "衡天严格裁判", input: { futan: "asleep", bingren: "triggered", criterion: "strict", arena: "neutral" } },
];

export function ScenarioLab() {
  const [input, setInput] = useState<ScenarioInput>(PRESETS[0].input);
  const result = useMemo(() => evaluate(input), [input]);
  const ts = TONE_STYLE[result.tone];
  const set = <K extends keyof ScenarioInput>(k: K) => (v: ScenarioInput[K]) => setInput((s) => ({ ...s, [k]: v }));

  return (
    <Section
      id="lab"
      eyebrow="情景实验室"
      title="「是什么情况会是」：自己切换条件看结论怎么变"
      intro={
        <>
          四个开关：弗坦的状态、病人的状态、胜负标准、规则场。每一种组合的判定与理由都来自前面两节的证据，没有新的假设。置信度是文本证据强弱的主观估计，不是统计量。
        </>
      }
    >
      <Reveal className="mb-5 flex flex-wrap gap-2">
        {PRESETS.map((p) => {
          const active = JSON.stringify(p.input) === JSON.stringify(input);
          return (
            <button key={p.label} onClick={() => setInput(p.input)} className={cn("rounded-full border px-3.5 py-1.5 text-sm transition", active ? "border-ink bg-ink text-paper" : "border-line bg-white/70 text-ink-2 hover:border-ink/40 hover:text-ink")}>
              {p.label}
            </button>
          );
        })}
      </Reveal>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <Reveal className="grid gap-4 sm:grid-cols-2">
          <OptionGroup<FutanState> title="弗坦" side="futan" value={input.futan} onChange={set("futan")} options={OPTIONS.futan} />
          <OptionGroup<BingrenState> title="铜棺之主" side="bingren" value={input.bingren} onChange={set("bingren")} options={OPTIONS.bingren} />
          <OptionGroup<Criterion> title="胜负标准" value={input.criterion} onChange={set("criterion")} options={OPTIONS.criterion} />
          <OptionGroup<Arena> title="规则场" value={input.arena} onChange={set("arena")} options={OPTIONS.arena} />
        </Reveal>

        <Reveal delay={1}>
          <div key={JSON.stringify(input)} className={cn("reveal is-visible flex h-full flex-col rounded-3xl border p-6 shadow-[var(--shadow-card)] sm:p-7", ts.box)}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={cn("rounded-full px-3 py-1 text-xs font-bold tracking-widest", ts.badge)}>
                {result.tone === "bingren" ? "病人" : result.tone === "futan" ? "弗坦" : result.tone === "draw" ? "平局" : "不可判定"}
              </span>
              <span className="text-xs text-ink-3">{labelOf(input)}</span>
            </div>
            <h3 className={cn("mt-3 text-3xl font-bold leading-tight", ts.label)}>{result.verdict}</h3>
            <p className="mt-3 text-[15px] leading-7 text-ink">{result.headline}</p>

            <div className="mt-5">
              {result.confidence !== null ? (
                <ConfidenceBar value={result.confidence} label={result.confidenceLabel} tone={result.tone === "bingren" ? "bingren" : result.tone === "futan" ? "futan" : "neutral"} />
              ) : (
                <div className="flex items-center justify-between text-xs text-ink-3">
                  <span>置信度</span>
                  <span>不适用</span>
                </div>
              )}
            </div>

            <ol className="mt-5 space-y-2.5">
              {result.reasons.map((r, i) => (
                <li key={i} className="flex gap-3 text-[13.5px] leading-6 text-ink-2">
                  <span className="num mt-0.5 shrink-0 text-xs font-bold text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
            {result.footnote && <p className="mt-5 border-t border-line/70 pt-3 text-xs leading-6 text-ink-3">{result.footnote}</p>}
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white/70">
        <table className="tbl w-full min-w-[720px] text-left text-[13.5px]">
          <thead className="bg-paper-2 text-xs tracking-widest text-ink-3">
            <tr>
              <th className="px-4 py-3 font-bold">情景</th>
              <th className="px-4 py-3 font-bold">结果</th>
              <th className="px-4 py-3 font-bold">把握</th>
              <th className="px-4 py-3 font-bold">决定结果的那一维</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70 text-ink-2">
            {PRESETS.map((p) => {
              const r = evaluate(p.input);
              return (
                <tr key={p.label} className="hover:bg-paper-2/60">
                  <td className="px-4 py-3 font-bold text-ink">{p.label}</td>
                  <td className={cn("px-4 py-3 font-bold", TONE_STYLE[r.tone].label)}>{r.verdict}</td>
                  <td className="num px-4 py-3">{r.confidence === null ? "—" : `${Math.round(r.confidence * 100)}%`}</td>
                  <td className="px-4 py-3">{deciding(p.input)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Reveal>
    </Section>
  );
}

function labelOf(i: ScenarioInput) {
  const f = OPTIONS.futan.find((o) => o.v === i.futan)?.label;
  const b = OPTIONS.bingren.find((o) => o.v === i.bingren)?.label;
  const c = OPTIONS.criterion.find((o) => o.v === i.criterion)?.label;
  const a = OPTIONS.arena.find((o) => o.v === i.arena)?.label;
  return `${f} · ${b} · ${c} · ${a}`;
}

function deciding(i: ScenarioInput) {
  if (i.criterion === "strict") return "证据链完整度（1.7.3），不是强弱";
  if (i.futan === "awake_hidden") return "无（〔隐〕不可评估）";
  if (i.bingren === "passive" && i.futan === "asleep") return "无（无人出手）";
  if (i.criterion === "erase") return "性：弗坦的不灭 vs 病人未展示抹除他人";
  if (i.arena === "dihai") return "控：法则同化的规模（宇◆ vs 星○）";
  return "域的着力点（弗坦无）＋ 破与控（病人高一档以上）";
}
