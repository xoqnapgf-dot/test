import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { TIMELINE, type TimeItem } from "../data/world";
import { HAND } from "../data/hand";
import { Rise, SectionHead, TagChip } from "./ui";

type Kind = TimeItem["kind"];
const KINDS: Record<Kind, { label: string; color: string }> = {
  case: { label: "案件", color: "#d6443a" },
  law: { label: "法律", color: "#9cc4e8" },
  life: { label: "生平", color: "#d8d1c2" },
  new: { label: "新增", color: "#e6a957" },
};
const MAJOR = new Set(["2016.05.13", "2026.06.01"]);

export default function Timeline() {
  const [k, setK] = useState<"all" | Kind>("all");
  const sc = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, l: 0 });
  const items = TIMELINE.filter((t) => k === "all" || t.kind === k);

  const by = (dir: number) => sc.current?.scrollBy({ left: dir * Math.min(900, window.innerWidth * 0.8), behavior: "smooth" });

  return (
    <section id="timeline" className="relative overflow-hidden border-y border-paper/5 bg-[#0b0f13] py-24 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead no="07" en="timeline · 1991 — 2026" title="时间线" note={HAND.timeline} />

        <Rise>
          <div className="mb-8 flex flex-wrap items-center gap-2.5">
            {([["all", "全部"], ...Object.entries(KINDS).map(([id, v]) => [id, v.label])] as [string, string][]).map(([id, label]) => (
              <button key={id} onClick={() => setK(id as "all" | Kind)} className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-[13px] tracking-[0.14em] transition-colors ${k === id ? "border-paper/70 bg-white/10 text-paper" : "border-paper/15 text-fog/70 hover:border-paper/40"}`}>
                {id !== "all" && <span className="h-2 w-2 rounded-full" style={{ background: KINDS[id as Kind].color }} />}
                {label}
              </button>
            ))}
            <div className="ml-auto flex items-center gap-2">
              <span className="hand mr-2 hidden text-[20px] text-amber/80 sm:inline">{HAND.drag}</span>
              <button onClick={() => by(-1)} className="grid h-9 w-9 place-items-center rounded-full border border-paper/20 text-paper transition-colors hover:border-amber hover:text-amber" aria-label="向左">←</button>
              <button onClick={() => by(1)} className="grid h-9 w-9 place-items-center rounded-full border border-paper/20 text-paper transition-colors hover:border-amber hover:text-amber" aria-label="向右">→</button>
            </div>
          </div>
        </Rise>
      </div>

      <div
        ref={sc}
        className="slim cursor-grab select-none overflow-x-auto pb-8 active:cursor-grabbing"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { down: true, x: e.clientX, l: sc.current!.scrollLeft };
        }}
        onPointerMove={(e) => {
          if (!drag.current.down) return;
          sc.current!.scrollLeft = drag.current.l - (e.clientX - drag.current.x);
        }}
        onPointerUp={() => (drag.current.down = false)}
        onPointerLeave={() => (drag.current.down = false)}
      >
        <motion.div key={k} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="relative flex w-max gap-5 px-5 pt-3 md:px-[max(2rem,calc((100vw-1280px)/2+2rem))]">
          <div className="absolute left-0 right-0 top-[19px] h-px bg-gradient-to-r from-transparent via-paper/25 to-transparent" />
          {items.map((t) => {
            const col = KINDS[t.kind].color;
            const major = MAJOR.has(t.when);
            return (
              <div key={t.when + t.text} className="relative w-[252px] shrink-0 pt-9 md:w-[286px]">
                <span className="absolute left-0 top-[8px] grid h-[24px] w-[24px] place-items-center rounded-full bg-[#0b0f13]" style={{ boxShadow: major ? `0 0 0 4px ${col}33, 0 0 24px ${col}` : undefined }}>
                  <span className="h-[12px] w-[12px] rounded-full border-2" style={{ borderColor: col, background: major ? col : "transparent" }} />
                </span>
                <div className={`rounded-sm border p-5 ${major ? "border-blood/60 bg-[#1a0f0e]" : "border-paper/10 bg-white/[0.035]"}`} style={{ borderTop: `3px solid ${col}` }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="typed text-[19px] font-bold tracking-[0.06em]" style={{ color: col }}>{t.when}</span>
                    <TagChip tag={t.tag} />
                  </div>
                  <p className="mt-2.5 text-[14px] leading-[1.95] text-fog/90">{t.text}</p>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
