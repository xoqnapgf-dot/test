import { useEffect, useState } from "react";
import Infog, { CheckIcon, CrossIcon } from "./Infog";

type Ev = "fall" | "heart" | "dope";
const EVENTS: { id: Ev; label: string; pos: number; quote: string; at: string }[] = [
  { id: "fall", label: "意外摔跤", pos: 0.4, at: "奔跑途中", quote: "在奔跑的过程中，他可能因为意外摔跤" },
  { id: "heart", label: "突发心脏病", pos: 0.66, at: "奔跑途中", quote: "或者突发心脏病而未能完成目标" },
  { id: "dope", label: "被查出使用了兴奋剂", pos: 1, at: "跑完之后", quote: "又或者他在跑完之后，因为被查出使用了兴奋剂等客观原因，导致最终的结局与他最初的目的产生了巨大的偏差" },
];

export default function RunTrack() {
  const [ev, setEv] = useState<Ev | null>(null);
  const [done, setDone] = useState(false);
  const cur = EVENTS.find((e) => e.id === ev) ?? null;
  const pos = cur ? cur.pos : 0;

  useEffect(() => {
    setDone(false);
    if (!ev) return;
    const t = window.setTimeout(() => setDone(true), 1500);
    return () => window.clearTimeout(t);
  }, [ev]);

  return (
    <Infog
      tag="壹"
      title="一千米：起跑那一刻"
      lead="选一种“意外”，让他再跑一次。看看结局，能否回头否定起跑时的自由。"
      src="这些后续的“结果”与“意外”，完全无法用来否定他在起跑时所拥有的、主观目的与客观现实相统一的绝对自由。"
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="选择意外">
        {EVENTS.map((e) => (
          <button key={e.id} type="button" className="chip" aria-pressed={ev === e.id} onClick={() => setEv(ev === e.id ? null : e.id)}>
            {e.label}
          </button>
        ))}
      </div>

      {/* 跑道 */}
      <div className="relative mt-9 px-[14px] pb-14 pt-9">
        <div className="relative h-[8px] rounded-full bg-rule">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-accent"
            style={{ width: `${pos * 100}%`, transition: "width 1.4s cubic-bezier(.5,0,.2,1)" }}
          />
          {[0.25, 0.5, 0.75].map((m) => (
            <i key={m} className="absolute top-1/2 h-[14px] w-px -translate-y-1/2 bg-faint opacity-50" style={{ left: `${m * 100}%` }} />
          ))}
        </div>
        {/* 跑者 */}
        <div
          className="absolute top-[34px] h-[24px] w-[24px] -translate-x-1/2"
          style={{ left: `calc(14px + (100% - 28px) * ${pos})`, transition: "left 1.4s cubic-bezier(.5,0,.2,1)" }}
        >
          <span className="absolute inset-0 rounded-full bg-ink" />
          <span className="absolute inset-[7px] rounded-full bg-paper" />
          {!ev && <span className="absolute inset-0 rounded-full border-2 border-accent" style={{ animation: "pulse-ring 1.6s ease-out infinite" }} />}
        </div>
        {/* 事件标记 */}
        {cur && done && (
          <div
            className="absolute top-[3px] -translate-x-1/2 text-accent"
            style={{ left: `calc(14px + (100% - 28px) * ${cur.pos})`, animation: "fade-up .5s ease both" }}
          >
            <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-accent bg-card">
              <CrossIcon size={14} />
            </span>
          </div>
        )}
        {/* 起终点 */}
        <div className="absolute bottom-3 left-0 text-[0.8rem] font-semibold tracking-[0.2em]">起跑</div>
        <div className="absolute bottom-3 right-0 text-[0.8rem] font-semibold tracking-[0.2em] text-muted">终点</div>
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[0.72rem] tracking-[0.2em] text-faint">{cur ? cur.at : "一千米"}</div>
      </div>

      {/* 判词 */}
      <div className="grid items-stretch gap-3 md:grid-cols-2">
        <div className="relative border border-accent bg-[var(--accent-soft)] p-4">
          <p className="m-0 flex items-center gap-2 text-[0.76rem] font-semibold tracking-[0.2em] text-accent">
            <CheckIcon size={16} /> 起跑时 · 始终成立
          </p>
          <p className="mt-2 text-[0.98rem] leading-relaxed">想要去跑，也有相应的体力：主观目的与客观现实相统一。</p>
        </div>
        <div className={"relative border p-4 transition-opacity duration-500 " + (cur && done ? "border-rule opacity-100" : "border-dashed border-rule opacity-45")} aria-live="polite">
          <p className="m-0 text-[0.76rem] font-semibold tracking-[0.2em] text-muted">后续 · 结果与意外</p>
          <p className="mt-2 text-[0.98rem] leading-relaxed">
            {cur && done ? `“${cur.quote}”` : "尚未发生。选一种意外，再跑一次。"}
          </p>
          {cur && done && <p className="mt-2 text-[0.82rem] text-muted">→ 属于物理与生理后果，并未剥夺起跑时的自由。</p>}
        </div>
      </div>
    </Infog>
  );
}
