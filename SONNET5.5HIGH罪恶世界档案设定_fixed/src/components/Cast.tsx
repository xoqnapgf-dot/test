import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CHARACTERS } from "../data/characters";
import { GROUPS, type Character, type GroupId } from "../data/types";
import { HAND } from "../data/hand";
import { useCtx } from "../ctx";
import { Portrait, Rise, SectionHead, Tape } from "./ui";
import { LifeStamp } from "./Dossier";

const ROT = [-2.4, 1.8, -1.1, 2.3, -1.8, 1.2, -2.1, 1.6];

function Card({ c, i, big }: { c: Character; i: number; big?: boolean }) {
  const { open } = useCtx();
  const rot = ROT[i % ROT.length];
  return (
    <Rise delay={(i % 4) * 0.06} y={30}>
      <motion.div layoutId={`card-${c.id}`} className="relative" style={{ borderRadius: 3 }}>
        <motion.button
          onClick={() => open(c.id, true)}
          className="polaroid group relative block w-full text-left"
          style={{ rotate: rot }}
          whileHover={{ y: -9, rotate: 0, scale: 1.035 }}
          whileTap={{ scale: 0.985 }}
          transition={{ type: "spring", stiffness: 280, damping: 22 }}
          aria-label={`打开 ${c.name} 的档案`}
        >
          <Tape className="-top-3 left-1/2 -translate-x-1/2" rot={rot > 0 ? 3 : -3} />
          <div className="relative">
            <Portrait id={c.id} token={c.token} dead={c.life === "dead"} className={big ? "aspect-[3/4] w-full" : "aspect-[4/5] w-full"} />
            {c.life !== "alive" && (
              <div className="absolute -right-1 top-3 origin-center scale-[0.72] sm:scale-[0.8]"><LifeStamp life={c.life} /></div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="hand block text-[17px] leading-tight text-paper">{c.line ? c.line.replace(/^[(（]|[)）]$/g, "") : c.role}</span>
            </div>
          </div>
          <div className="px-1 pb-3 pt-2.5 text-[#1b1d1a]">
            <div className="flex items-baseline justify-between gap-2">
              <span className={`font-black tracking-[0.08em] ${big ? "text-[22px] md:text-[26px]" : "text-[18px] md:text-[20px]"}`}>{c.name}</span>
              {c.sub && <span className="truncate text-[11px] font-bold tracking-[0.1em] text-blood">{c.sub}</span>}
            </div>
            <div className="typed mt-0.5 truncate text-[10.5px] tracking-[0.1em] text-black/55">{c.role}</div>
          </div>
        </motion.button>
      </motion.div>
    </Rise>
  );
}

export default function Cast() {
  const { open } = useCtx();
  const [f, setF] = useState<GroupId | "all">("all");
  const list = useMemo(() => CHARACTERS.filter((c) => f === "all" || c.group === f), [f]);
  const main = list.filter((c) => c.tier === "main");
  const full = list.filter((c) => c.tier === "full");
  const minor = list.filter((c) => c.tier === "minor");
  const count = (g: GroupId | "all") => CHARACTERS.filter((c) => g === "all" || c.group === g).length;

  return (
    <section id="cast" className="relative mx-auto max-w-[1280px] px-5 py-24 md:px-8 md:py-32">
      <SectionHead no="03" en="dramatis personae" title="人物" note={HAND.cast} />

      <Rise>
        <div className="mb-12 flex flex-wrap gap-2.5" role="tablist">
          {[{ id: "all" as const, name: "全部" }, ...GROUPS].map((g) => (
            <button
              key={g.id}
              role="tab"
              aria-selected={f === g.id}
              onClick={() => setF(g.id)}
              className={`relative rounded-full border px-4 py-2 text-[13px] tracking-[0.14em] transition-colors ${f === g.id ? "border-blood text-paper" : "border-paper/15 text-fog/75 hover:border-paper/40 hover:text-paper"}`}
            >
              {f === g.id && <motion.span layoutId="filterbg" className="absolute inset-0 -z-0 rounded-full bg-blood/30" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="relative">{g.name}</span>
              <span className="typed relative ml-2 text-[11px] text-fog/50">{count(g.id)}</span>
            </button>
          ))}
        </div>
      </Rise>

      <motion.div key={f} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        {main.length > 0 && (
          <div className="mx-auto mb-16 grid max-w-[980px] grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-3">
            {main.map((c, i) => <Card key={c.id} c={c} i={i} big />)}
          </div>
        )}

        {full.length > 0 && (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 md:gap-x-7 lg:grid-cols-4">
            {full.map((c, i) => <Card key={c.id} c={c} i={i + 1} />)}
          </div>
        )}

        {minor.length > 0 && (
          <Rise className="mt-16">
            <div className="paper rounded-sm px-5 py-7 md:px-9">
              <div className="mb-3 flex items-baseline gap-4">
                <h3 className="text-xl font-black tracking-[0.2em] text-[#16181a]">次要人物 · 名册</h3>
                <span className="typed text-[11px] uppercase tracking-[0.3em] text-black/45">roster</span>
              </div>
              <ul className="divide-y divide-dashed divide-black/20">
                {minor.map((c) => (
                  <li key={c.id}>
                    <button onClick={() => open(c.id)} className="group grid w-full grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-3 text-left md:grid-cols-[170px_190px_1fr_130px]">
                      <span className="text-[16px] font-black tracking-[0.1em] text-[#16181a] group-hover:text-blood">{c.name}</span>
                      <span className="typed order-3 col-span-2 text-[12px] tracking-[0.06em] text-black/60 md:order-none md:col-span-1">{c.role}</span>
                      <span className="order-4 col-span-2 text-[13.5px] leading-[1.75] text-[#34372f] md:order-none md:col-span-1">{(() => { const t = c.facts.map((f) => f.v).join(" ").replace(/\[(原|新|待)\]\s*/g, ""); return t.length > 86 ? t.slice(0, 86) + "…" : t; })()}</span>
                      <span className={`justify-self-end text-[12px] font-bold ${c.life === "dead" ? "text-blood" : c.life === "unknown" ? "text-[#1f2a44]" : "text-[#2d6a4d]"}`}>● {c.lifeText}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </Rise>
        )}
      </motion.div>
    </section>
  );
}
