import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { clueHeader, clueRows, sections } from "@/data/doc";
import { Linkified, Reveal, Rich, SectionHead } from "@/components/bits";
import { cn } from "@/utils/cn";

const sec = sections[6];
const intro = sec.items.find((b) => b.t === "p");

const COLS = "md:grid-cols-[34px_minmax(0,1.4fr)_142px_minmax(0,1fr)_minmax(0,1.2fr)]";
const pad = (n: number) => String(n).padStart(2, "0");

export default function S6Clues() {
  const [q, setQ] = useState("");
  const qRef = useRef(q);
  qRef.current = q;

  const rows = useMemo(() => {
    const query = q.trim();
    const all = clueRows.map((r, i) => ({ r, n: i + 1 }));
    return query ? all.filter(({ r }) => r.join("\n").includes(query)) : all;
  }, [q]);

  // a jump to #clue-N must always land, even if the row is currently filtered out
  useEffect(() => {
    const onHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id.startsWith("clue-") || !qRef.current) return;
      setQ("");
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 60);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />

        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          {intro && (
            <Reveal>
              <p className="font-hei text-[13.5px] md:text-[14.5px] leading-[1.9] text-ink2 border-l-2 border-seal pl-4 max-w-[640px]">
                <Rich text={intro.x ?? ""} />
              </p>
            </Reveal>
          )}

          <div className="flex items-center gap-3.5 w-full sm:w-auto">
            <label className="flex items-center gap-2.5 border border-ink/30 bg-card px-3.5 h-[42px] w-full sm:w-[280px] focus-within:border-ink transition-colors">
              <Search size={15} strokeWidth={1.8} className="text-faint shrink-0" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="在总表里检索"
                aria-label="在线索总表里检索"
                className="bg-transparent outline-none w-full min-w-0 font-hei text-[13.5px] text-ink placeholder:text-faint"
              />
              {q && (
                <button onClick={() => setQ("")} aria-label="清除检索" className="text-faint hover:text-seal shrink-0">
                  <X size={15} strokeWidth={1.8} />
                </button>
              )}
            </label>
            <span className="font-mono2 text-[12px] text-faint whitespace-nowrap">
              {pad(rows.length)}/{clueRows.length}
            </span>
          </div>
        </div>

        <Reveal className="mt-7">
          <div role="table" className="border-t-2 border-ink">
            {/* header: desktop columns */}
            <div role="row" className={cn("hidden md:grid gap-x-5 px-4 py-3 border-b border-ink/40 font-hei font-bold text-[12px] tracking-[0.22em] text-ink2", COLS)}>
              <span aria-hidden />
              <span role="columnheader">{clueHeader[0]}</span>
              <span role="columnheader">{clueHeader[1]}</span>
              <span role="columnheader">{clueHeader[2]}</span>
              <span role="columnheader" className="text-seal">
                {clueHeader[3]}
              </span>
            </div>
            {/* header: phone legend */}
            <div className="md:hidden flex flex-wrap items-center gap-x-2.5 gap-y-1 py-3 border-b border-ink/40 font-hei font-bold text-[11.5px] tracking-[0.14em] text-ink2">
              {clueHeader.map((h, i) => (
                <span key={i} className={cn("flex items-center gap-2.5", i === 3 && "text-seal")}>
                  {i > 0 && <i className="w-2.5 h-px bg-ink/30 inline-block" />}
                  {h}
                </span>
              ))}
            </div>

            {rows.map(({ r, n }) => (
              <div
                key={n}
                id={`clue-${n}`}
                role="row"
                className={cn(
                  "jump scroll-mt-20 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2.5 md:px-4 py-5 md:py-[15px] border-b border-line md:items-baseline hover:bg-ink/[0.03] transition-colors",
                  COLS
                )}
              >
                <span className="order-1 font-mono2 text-[12px] text-seal md:text-faint">{pad(n)}</span>
                <span role="cell" className="order-2 md:order-3 justify-self-end md:justify-self-start font-hei text-[12.5px] md:text-[13px] text-ink2 leading-[1.7]">
                  <Linkified text={r[1]} />
                </span>
                <p role="cell" className="order-3 md:order-2 col-span-2 md:col-span-1 font-song font-semibold md:font-normal text-[16px] md:text-[15px] text-ink leading-[1.8]">
                  {r[0]}
                </p>
                <p role="cell" className="order-4 col-span-2 md:col-span-1 flex gap-3 font-song text-[14.5px] md:text-[14.5px] text-faint leading-[1.8]">
                  <span className="md:hidden shrink-0 w-[4.4em] font-hei text-[11.5px] leading-[2.25] text-faint">{clueHeader[2]}</span>
                  <span className="min-w-0">{r[2]}</span>
                </p>
                <p role="cell" className="order-5 col-span-2 md:col-span-1 flex gap-3 md:gap-2 font-song text-[15px] text-ink leading-[1.8]">
                  <span className="md:hidden shrink-0 w-[4.4em] font-hei font-bold text-[11.5px] leading-[2.3] text-seal">{clueHeader[3]}</span>
                  <span className="hidden md:inline text-seal shrink-0" aria-hidden>
                    →
                  </span>
                  <span className="min-w-0">
                    <Linkified text={r[3]} />
                  </span>
                </p>
              </div>
            ))}

            {rows.length === 0 && <p className="py-12 text-center font-hei text-[13.5px] text-faint border-b border-line">总表里没有相符的线索</p>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
