import { useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { BOARD_EDGES, BOARD_NODES } from "../data/world";
import { byId } from "../data/characters";
import { HAND } from "../data/hand";
import { useCtx } from "../ctx";
import { Portrait, Rise, SectionHead } from "./ui";

const CORE = new Set(["fu", "hong", "liu"]);
const wOf = (id: string) => (CORE.has(id) ? 104 : 88);
const hOf = (id: string) => wOf(id) * 1.16 + 30;
const pin = (id: string) => {
  const n = BOARD_NODES.find((x) => x.id === id)!;
  return { x: n.x, y: n.y - hOf(id) / 2 + 9 };
};

/** 线上标签的位置:沿二次贝塞尔曲线,靠近“不是当前选中”的那一端 */
function lp(e: { a: string; b: string; pa: { x: number; y: number }; pb: { x: number; y: number }; cx: number; cy: number }, active: string | null) {
  const t = e.b === active ? 0.4 : 0.6;
  const u = 1 - t;
  return { x: u * u * e.pa.x + 2 * u * t * e.cx + t * t * e.pb.x, y: u * u * e.pa.y + 2 * u * t * e.cy + t * t * e.pb.y };
}

export default function Board() {
  const { open } = useCtx();
  const [sel, setSel] = useState<string>("fu");
  const [hov, setHov] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const active = hov ?? sel;

  const edges = useMemo(
    () =>
      BOARD_EDGES.map((e) => {
        const a = pin(e.a);
        const b = pin(e.b);
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const sag = 14 + dist * 0.07;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 + sag;
        const d = `M${a.x} ${a.y} Q${mx} ${my + sag} ${b.x} ${b.y}`;
        return { ...e, d, pa: a, pb: b, cx: mx, cy: my + sag };
      }),
    [],
  );

  const rels = BOARD_EDGES.filter((e) => e.a === sel || e.b === sel);
  const c = byId(sel);

  return (
    <section id="board" className="relative border-y border-paper/5 bg-[#0b1014] py-24 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead no="04" en="the evidence board" title="关系" note={HAND.board} />

        <Rise>
          <div className="mb-3 flex items-center justify-between text-[12px] tracking-[0.2em] text-fog/60 md:hidden">
            <span className="hand text-lg text-amber/90">{HAND.drag}</span>
            <span>←  →</span>
          </div>
          <div className="rounded-md p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,.95)] md:p-3.5" style={{ background: "linear-gradient(145deg,#5a402a,#2e1f14 55%,#4a3422)" }}>
            <div className="slim relative overflow-x-auto rounded-[3px]" style={{ background: "#0f1614" }}>
              <div
                ref={ref}
                className="relative min-w-[760px] md:min-w-[880px]"
                style={{
                  aspectRatio: "1000 / 640",
                  containerType: "inline-size",
                  backgroundImage:
                    "radial-gradient(70% 60% at 50% 45%, rgba(110,140,120,.22), transparent 70%), radial-gradient(120% 100% at 50% 50%, transparent 50%, rgba(0,0,0,.6))",
                }}
              >
                <div className="pointer-events-none absolute inset-0 opacity-[.1] mix-blend-overlay" style={{ backgroundImage: "var(--noise-light)" }} />
                <svg viewBox="0 0 1000 640" className="absolute inset-0 h-full w-full" fill="none">
                  {edges.map((e, i) => {
                    const on = e.a === active || e.b === active;
                    const dim = active && !on;
                    return (
                      <motion.path
                        key={e.a + e.b}
                        d={e.d}
                        className={e.kind === "red" ? "string-red" : "string-thread"}
                        strokeWidth={e.kind === "red" ? 2.4 : 1.6}
                        strokeDasharray={e.kind === "dash" ? "7 6" : undefined}
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={inView ? { pathLength: 1, opacity: dim ? 0.1 : on ? 1 : 0.78 } : {}}
                        transition={{ pathLength: { duration: 1.3, delay: 0.25 + i * 0.07, ease: "easeInOut" }, opacity: { duration: 0.3 } }}
                      />
                    );
                  })}
                </svg>

                {/* 红线上的标签:只在被选中的人的线上显示 */}
                {edges.map((e) => {
                  const on = e.a === active || e.b === active;
                  return (
                    <motion.div
                      key={"l" + e.a + e.b}
                      className="typed pointer-events-none absolute z-[4] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[2px] bg-[#efe6cf] px-2 py-[3px] font-bold text-[#2a241a] shadow-[0_3px_8px_rgba(0,0,0,.6)]"
                      style={{ left: `${lp(e, active).x / 10}%`, top: `${lp(e, active).y / 6.4}%`, fontSize: "1.25cqw", fontFamily: "var(--font-serif)", rotate: (e.cx % 7) - 3 }}
                      initial={false}
                      animate={{ opacity: on && active ? 1 : 0, scale: on && active ? 1 : 0.8 }}
                      transition={{ duration: 0.25 }}
                    >
                      {e.label}
                    </motion.div>
                  );
                })}

                {BOARD_NODES.map((n, i) => {
                  const ch = byId(n.id);
                  const w = wOf(n.id);
                  const connected = BOARD_EDGES.some((e) => (e.a === n.id && e.b === active) || (e.b === n.id && e.a === active));
                  const dim = active && n.id !== active && !connected;
                  const isSel = n.id === sel;
                  return (
                    <motion.button
                      key={n.id}
                      className="absolute z-[5] block text-left"
                      style={{ left: `${n.x / 10}%`, top: `${n.y / 6.4}%`, width: `${w / 10}%`, x: "-50%", y: "-50%", rotate: n.rot }}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={inView ? { opacity: dim ? 0.35 : 1, scale: isSel ? 1.08 : 1 } : {}}
                      transition={{ delay: 0.1 + i * 0.05, duration: 0.5 }}
                      whileHover={{ scale: 1.1, rotate: 0, zIndex: 20 }}
                      onMouseEnter={() => setHov(n.id)}
                      onMouseLeave={() => setHov(null)}
                      onClick={() => setSel(n.id)}
                      aria-label={ch.name}
                    >
                      <span className="block bg-[#efe9db] shadow-[0_8px_18px_rgba(0,0,0,.65)]" style={{ padding: "6% 6% 0", outline: isSel ? "2px solid #e6a957" : "none", outlineOffset: 2 }}>
                        <Portrait id={ch.id} token={ch.token} dead={ch.life === "dead"} className="aspect-[4/5] w-full" />
                        <span className="block text-center font-black text-[#1b1d1a]" style={{ fontSize: "1.5cqw", lineHeight: "2.4", letterSpacing: "0.06em" }}>
                          {ch.name}
                        </span>
                      </span>
                      <span className="absolute left-1/2 top-[-2%] z-10 h-[13px] w-[13px] -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(circle at 35% 30%, #ff9a8c, #b02a21 55%, #5c0f0a)", boxShadow: "0 3px 5px rgba(0,0,0,.7)" }} />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </Rise>

        <div className="mt-8 grid gap-6 md:grid-cols-[320px_1fr]">
          <Rise>
            <div className="paper-dark flex items-center gap-4 rounded-sm p-5">
              <Portrait id={c.id} token={c.token} className="h-24 w-[76px] shrink-0" />
              <div>
                <div className="text-2xl font-black tracking-[0.1em] text-paper">{c.name}</div>
                <div className="typed mt-0.5 text-[11px] tracking-[0.15em] text-fog/70">{c.role}</div>
                <button onClick={() => open(c.id)} className="mt-3 rounded-sm border border-amber/60 px-3.5 py-1.5 text-[12px] font-bold tracking-[0.2em] text-amber transition-colors hover:bg-amber hover:text-night">
                  翻开档案 →
                </button>
              </div>
            </div>
            <div className="hand mt-4 rotate-1 pl-1 text-[22px] text-amber/85">{HAND.boardHint}</div>
          </Rise>
          <motion.ul key={sel} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid content-start gap-3 sm:grid-cols-2">
            {rels.map((e) => {
              const other = byId(e.a === sel ? e.b : e.a);
              return (
                <li key={e.a + e.b}>
                  <button onClick={() => setSel(other.id)} className="group flex w-full items-center gap-3 rounded-sm border border-paper/10 bg-white/[0.03] p-3 text-left transition-colors hover:border-amber/50 hover:bg-white/[0.06]">
                    <span className={`h-9 w-[3px] shrink-0 rounded ${e.kind === "red" ? "bg-blood" : e.kind === "dash" ? "bg-amber/70" : "bg-paper/50"}`} />
                    <span>
                      <span className="block text-[15px] font-black tracking-[0.1em] text-paper group-hover:text-amber">{other.name}</span>
                      <span className="block text-[13px] text-fog/80">{e.label}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
