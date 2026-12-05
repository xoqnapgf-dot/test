import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PLACES } from "../data/world";
import { HAND } from "../data/hand";
import { IMG } from "../assets";
import { Develop, Rise, SectionHead, TagChip } from "./ui";

/* 龙环巷放大图:一条首尾几乎相接的弧形窄巷 */
function LaneInset({ focus }: { focus: string }) {
  const ring = "M150 196 L150 178 Q136 174 120 170 A72 72 0 1 1 180 170 Q164 174 150 178";
  const pts = [
    { id: "duanji", x: 150, y: 178, label: "巷口3号 段记", dx: 12, dy: 14, anchor: "start" },
    { id: "grandma", x: 78, y: 112, label: "29号 洪亦贤外婆家", dx: -10, dy: 4, anchor: "end" },
    { id: "h107", x: 150, y: 34, label: "107号", dx: 0, dy: -14, anchor: "middle" },
  ];
  return (
    <svg viewBox="0 0 300 220" className="w-full">
      <defs>
        <pattern id="cobble" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.8" fill="rgba(60,50,30,.25)" />
          <circle cx="6" cy="6" r="0.8" fill="rgba(60,50,30,.2)" />
        </pattern>
      </defs>
      <rect width="300" height="220" fill="url(#cobble)" opacity="0.5" />
      <line x1="0" y1="205" x2="300" y2="205" stroke="#6c6554" strokeWidth="6" opacity="0.45" />
      <text x="292" y="216" textAnchor="end" fontSize="9" fill="#4d4738" letterSpacing="3">临江路</text>
      <motion.path d={ring} fill="none" stroke="#2d2a22" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: "easeInOut" }} key={focus} />
      <motion.path d={ring} fill="none" stroke="#d8cdb0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: "easeInOut" }} key={focus + "i"} />
      <text x="150" y="108" textAnchor="middle" fontSize="11" fill="#6a604a" letterSpacing="4">龙环</text>
      <text x="150" y="124" textAnchor="middle" fontSize="8.5" fill="#8b8168" letterSpacing="2">龙盘城里,睡着了</text>
      {/* 香樟 */}
      <g transform="translate(190 44)">
        <circle r="13" fill="#2f4a36" opacity="0.85" />
        <circle cx="-7" cy="5" r="8" fill="#3b5c42" opacity="0.8" />
        <circle cx="8" cy="6" r="7" fill="#35553d" opacity="0.8" />
      </g>
      {pts.map((p) => {
        const on = focus === p.id || (focus === "longhuan" && p.id === "h107");
        return (
          <g key={p.id}>
            <circle cx={p.x} cy={p.y} r={on ? 8 : 5.5} fill="#b02a21" stroke="#f0e6cf" strokeWidth="2" />
            {on && <circle cx={p.x} cy={p.y} r="8" fill="none" stroke="#b02a21" strokeWidth="1.5" opacity="0.6"><animate attributeName="r" from="8" to="20" dur="1.6s" repeatCount="indefinite" /><animate attributeName="opacity" from="0.6" to="0" dur="1.6s" repeatCount="indefinite" /></circle>}
            <text x={p.x + p.dx} y={p.y + p.dy} textAnchor={p.anchor as "start" | "end" | "middle"} fontSize={p.id === "h107" ? 13 : 10.5} fontWeight={900} fill="#1f1d16" letterSpacing="1">{p.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function World() {
  const [sel, setSel] = useState("longhuan");
  const [hover, setHover] = useState<string | null>(null);
  const cur = PLACES.find((p) => p.id === sel)!;
  const showLane = ["longhuan", "h107", "duanji"].includes(sel);

  return (
    <section id="world" className="relative border-y border-paper/5 bg-gradient-to-b from-night via-[#0c1217] to-night py-24 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead no="02" en="world / places" title="世界" note={HAND.world} />

        <div className="grid gap-10 lg:grid-cols-12">
          <Rise className="lg:col-span-4">
            <h3 className="text-2xl font-black tracking-[0.1em] text-paper">渡州市 <span className="typed text-xs font-normal tracking-[0.3em] text-fog/60">(虚构)</span></h3>
            <p className="mt-4 text-[15px] leading-[2] text-fog/90">
              长江中下游的一座江城。一条江把城市分成<b className="text-paper">江北新区</b>和<b className="text-paper">城南老城区</b>。五月湿热,香樟开花,满城一股微呛的香气——五月不写蝉鸣。
            </p>
            <p className="mt-3 text-[13px] leading-[1.9] text-fog/60">省份刻意不写;车牌、方言、地名,统一以“渡州”和“本省”代之,保留虚构的余量。</p>
            <Develop className="mt-8">
              <div className="polaroid -rotate-2">
                <div className="photo aspect-[4/3]"><img src={IMG.vending} alt="蕴德中学操场东北角" loading="lazy" /></div>
                <div className="hand-cap px-1 pb-3 pt-2 text-center text-[13px] text-[#2a2c27]"><span className="font-black tracking-[0.2em]">蕴德中学 · 操场东北角</span><div className="typed mt-0.5 text-[10px] tracking-[0.18em] text-black/45">两棵老香樟,两台“饮立方”</div></div>
              </div>
            </Develop>
          </Rise>

          <div className="lg:col-span-8">
            <Rise>
              <div className="paper relative overflow-hidden rounded-sm p-2 md:p-3">
                <svg viewBox="0 0 1000 640" className="block w-full" role="img" aria-label="渡州示意图">
                  <defs>
                    <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                      <line x1="0" y1="0" x2="0" y2="9" stroke="rgba(70,55,30,.16)" strokeWidth="1.2" />
                    </pattern>
                    <linearGradient id="water" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#9db4bf" />
                      <stop offset="1" stopColor="#7f9aa8" />
                    </linearGradient>
                  </defs>
                  <rect width="1000" height="640" fill="#e4d9bf" />
                  {/* 老城区 */}
                  <path d="M0 330 C 160 300, 300 340, 470 330 S 800 360, 1000 300 V640 H0Z" fill="url(#hatch)" />
                  {/* 路网 */}
                  <g stroke="rgba(60,48,26,.35)" strokeWidth="1.4" fill="none" strokeDasharray="5 5">
                    <path d="M180 560 C 300 480, 420 470, 640 470 S 800 430, 900 410" />
                    <path d="M300 640 C 320 560, 330 470, 300 380" />
                    <path d="M500 640 C 520 560, 480 470, 470 380" />
                    <path d="M320 120 C 420 150, 600 120, 800 190" />
                    <path d="M420 60 C 430 120, 440 180, 430 250" />
                  </g>
                  {/* 江 */}
                  <path d="M140 -30 C 250 140, 330 255, 470 290 S 800 340, 1030 250" fill="none" stroke="url(#water)" strokeWidth="64" strokeLinecap="round" />
                  <path d="M140 -30 C 250 140, 330 255, 470 290 S 800 340, 1030 250" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeDasharray="2 14" strokeLinecap="round" />
                  <text transform="translate(590 322) rotate(6)" fontSize="15" fill="#5b7480" letterSpacing="14" fontStyle="italic">长 江</text>
                  {/* 区名 */}
                  <text x="560" y="86" textAnchor="middle" fontSize="34" fontWeight="900" fill="rgba(60,48,26,.2)" letterSpacing="22">江北新区</text>
                  <text x="440" y="612" textAnchor="middle" fontSize="34" fontWeight="900" fill="rgba(60,48,26,.2)" letterSpacing="22">城南老城区</text>
                  <text x="30" y="360" fontSize="16" fontWeight="900" fill="rgba(60,48,26,.3)" letterSpacing="8">渡州西郊</text>
                  {/* 标记 */}
                  {PLACES.map((p) => {
                    const on = sel === p.id;
                    const hv = hover === p.id;
                    const left = p.x > 700;
                    return (
                      <g key={p.id} className="cursor-pointer" onClick={() => setSel(p.id)} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)}>
                        {on && (
                          <circle cx={p.x} cy={p.y} r="10" fill="none" stroke="#b02a21" strokeWidth="2">
                            <animate attributeName="r" from="10" to="34" dur="1.8s" repeatCount="indefinite" />
                            <animate attributeName="opacity" from="0.7" to="0" dur="1.8s" repeatCount="indefinite" />
                          </circle>
                        )}
                        <circle cx={p.x} cy={p.y} r={p.big ? 9 : 7} fill={p.tag === "待" ? "#e6a957" : "#b02a21"} stroke="#f4ecd6" strokeWidth="2.5" strokeDasharray={p.tag === "待" ? "3 2" : undefined} style={{ transition: "r .2s" }} transform={`translate(0 0)`} />
                        <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
                        <text x={p.x + (left ? -14 : 14)} y={p.y + 5} textAnchor={left ? "end" : "start"} fontSize={on || hv ? 17 : 15} fontWeight={900} fill={on ? "#8f1f18" : "#2a261c"} stroke="#e4d9bf" strokeWidth="4" paintOrder="stroke" style={{ transition: "font-size .2s" }}>
                          {p.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <div className="typed pointer-events-none absolute bottom-3 right-4 text-[10px] uppercase tracking-[0.3em] text-black/40">not to scale</div>
              </div>
            </Rise>

            <AnimatePresence mode="wait">
              <motion.div key={sel} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} className="paper-dark mt-5 grid gap-5 rounded-sm p-5 md:grid-cols-[1fr_300px] md:p-7">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h4 className="text-2xl font-black tracking-[0.1em] text-paper">{cur.name}</h4>
                    <TagChip tag={cur.tag} />
                    <span className="typed text-[11px] tracking-[0.25em] text-fog/60">{cur.area}</span>
                  </div>
                  <p className="mt-3 text-[15px] leading-[2] text-fog/90">{cur.desc}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {PLACES.map((p) => (
                      <button key={p.id} onClick={() => setSel(p.id)} className={`rounded-full border px-3 py-1 text-[12px] tracking-[0.1em] transition-colors ${sel === p.id ? "border-blood bg-blood/25 text-paper" : "border-paper/15 text-fog/70 hover:border-paper/40 hover:text-paper"}`}>
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
                {showLane && (
                  <div className="paper rounded-sm p-2">
                    <LaneInset focus={sel} />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
