import { items, type Item } from "@/content/items";
import { KV, Section, SectionHeader, Slip, Sub } from "./Primitives";
import { cn } from "@/utils/cn";

const INK = "#1b1b1d";
const ZHU = "#b3372a";
const BROWN = "#6d5232";

/** 随身佩挂图：白身常态下每样东西在哪 */
const carryLegend = [
  { n: 1, k: "颈后纵痕", v: "断籍处。自发际至第二节脊骨，像书脊。" },
  { n: 2, k: "左鬓白发", v: "白夜那晚白的，已扩到半头。" },
  { n: 3, k: "内领一线黑", v: "深衣唯一的饰，像纸下压着一道墨。" },
  { n: 4, k: "负简", v: "一千二百余片，高出头一尺，宽带斜勒胸前。" },
  { n: 5, k: "半白简", v: "贴身，在怀里。从不让人看。" },
  { n: 6, k: "井绳", v: "三丈褐麻绳缠作腰带，一拉即散的活结。" },
  { n: 7, k: "寸铁", v: "右腰，无漆木鞘。" },
  { n: 8, k: "笔筒 · 不代笔", v: "左腰，竹制。" },
  { n: 9, k: "左手三石指", v: "小指、无名指、中指。三次为王。" },
];

function Marker({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="11" fill="#e8e0cd" stroke={ZHU} strokeWidth="1.3" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fill={ZHU} fontFamily="KY Display, KY Serif, serif">
        {n}
      </text>
    </g>
  );
}

function CarrySchematic() {
  return (
    <svg viewBox="0 0 320 560" className="h-auto w-full max-w-[340px]" role="img" aria-label="随身佩挂图：标出颈后纵痕、白发、内领、负简、半白简、井绳、寸铁、笔筒与左手石指的位置">
      {/* 负简（背后） */}
      <g>
        <rect x="176" y="22" width="56" height="318" rx="8" fill="#d8caa9" stroke={INK} strokeWidth="1.5" />
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={i} x1={184 + i * 7} y1="30" x2={184 + i * 7} y2="332" stroke={BROWN} strokeWidth="0.8" opacity="0.7" />
        ))}
        {[70, 180, 290].map((y) => (
          <rect key={y} x="172" y={y} width="64" height="7" fill={BROWN} opacity="0.85" />
        ))}
        <path d="M176 22 Q204 6 232 22" fill="none" stroke={INK} strokeWidth="1.5" />
      </g>

      {/* 身体 */}
      <path d="M96 150 L224 150 L240 520 L80 520 Z" fill="#e6dcc6" stroke={INK} strokeWidth="1.6" />
      {/* 袖（窄） */}
      <path d="M96 150 L70 330 L98 334 L118 160" fill="#e6dcc6" stroke={INK} strokeWidth="1.6" />
      <path d="M224 150 L250 330 L222 334 L202 160" fill="#e6dcc6" stroke={INK} strokeWidth="1.6" />
      {/* 领：交领，内领一线黑 */}
      <path d="M160 128 L124 210 M160 128 L196 210" stroke={INK} strokeWidth="1.6" fill="none" />
      <path d="M160 136 L130 206" stroke={INK} strokeWidth="4" fill="none" />
      {/* 背带 */}
      <path d="M212 150 L112 300" stroke={BROWN} strokeWidth="6" opacity="0.8" />
      {/* 腰：井绳 */}
      <g>
        <rect x="88" y="302" width="146" height="14" fill="#8a6a3f" />
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={i} x1={90 + i * 8} y1="302" x2={96 + i * 8} y2="316" stroke="#5a4225" strokeWidth="1" />
        ))}
        <circle cx="128" cy="309" r="7" fill="#8a6a3f" stroke="#5a4225" strokeWidth="1" />
        <path d="M128 316 q-6 18 2 30" stroke="#8a6a3f" strokeWidth="3" fill="none" />
      </g>
      {/* 寸铁（观者左侧 = 他的右腰） */}
      <g transform="rotate(8 104 330)">
        <rect x="99" y="318" width="10" height="62" fill="#7a5a3a" stroke={INK} strokeWidth="1.2" />
        <circle cx="104" cy="312" r="6" fill="none" stroke={INK} strokeWidth="1.5" />
      </g>
      {/* 笔筒（他的左腰） */}
      <rect x="212" y="318" width="8" height="46" fill="#c9b98f" stroke={INK} strokeWidth="1.2" />
      {/* 半白简（怀里，虚线） */}
      <rect x="146" y="214" width="8" height="54" fill="none" stroke={ZHU} strokeWidth="1.2" strokeDasharray="3 3" />
      {/* 头 */}
      <circle cx="160" cy="84" r="32" fill="#e6dcc6" stroke={INK} strokeWidth="1.6" />
      <path d="M128 78 Q132 44 160 44 Q188 44 192 78" fill={INK} />
      <path d="M160 44 q-4 -12 8 -14 q4 10 -4 14" fill={INK} />
      {/* 白发一绺（他的左鬓 = 观者右侧） */}
      <path d="M186 60 q6 10 4 22" stroke="#f4efe2" strokeWidth="3" fill="none" />
      {/* 颈 */}
      <rect x="148" y="112" width="24" height="22" fill="#e6dcc6" stroke={INK} strokeWidth="1.4" />
      {/* 颈后纵痕 */}
      <line x1="170" y1="114" x2="170" y2="134" stroke={ZHU} strokeWidth="2" />
      {/* 左手（观者右侧），三指成石 */}
      <g>
        <path d="M232 334 q10 6 12 22" stroke={INK} strokeWidth="1.5" fill="none" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={i}
            x1={226 + i * 5}
            y1="352"
            x2={228 + i * 5}
            y2={374 - Math.abs(i - 2) * 3}
            stroke={i >= 2 ? "#7a7f80" : INK}
            strokeWidth={i >= 2 ? 3 : 1.6}
            strokeLinecap="round"
          />
        ))}
      </g>
      {/* 右手 */}
      <path d="M84 334 q-8 10 -6 26" stroke={INK} strokeWidth="1.5" fill="none" />

      {/* 标号 */}
      <Marker x={196} y={122} n={1} />
      <Marker x={212} y={56} n={2} />
      <Marker x={118} y={176} n={3} />
      <Marker x={262} y={40} n={4} />
      <Marker x={170} y={246} n={5} />
      <Marker x={60} y={310} n={6} />
      <Marker x={70} y={380} n={7} />
      <Marker x={262} y={380} n={8} />
      <Marker x={276} y={430} n={9} />
      {/* 引线 */}
      <g stroke={ZHU} strokeWidth="1" opacity="0.8">
        <line x1="185" y1="122" x2="172" y2="122" />
        <line x1="201" y1="58" x2="190" y2="66" />
        <line x1="129" y1="176" x2="142" y2="176" />
        <line x1="251" y1="44" x2="232" y2="60" />
        <line x1="159" y1="246" x2="154" y2="246" />
        <line x1="71" y1="310" x2="88" y2="310" />
        <line x1="81" y1="378" x2="96" y2="368" />
        <line x1="251" y1="376" x2="222" y2="350" />
        <line x1="265" y1="428" x2="244" y2="376" />
      </g>
    </svg>
  );
}

function ItemFigure({ kind, className }: { kind: Item["figure"]; className?: string }) {
  const common = { fill: "none", stroke: INK, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 160 120" className={cn("h-auto w-full", className)} aria-hidden>
      {kind === "knife" && (
        <g {...common}>
          <circle cx="24" cy="60" r="10" />
          <path d="M34 54 L74 54 L74 66 L34 66 Z" />
          <path d="M74 52 L146 56 Q150 60 146 64 L74 68 Z" fill="#e6dcc6" />
          <path d="M74 60 L144 60" strokeWidth="0.8" opacity="0.5" />
          <text x="80" y="90" fontSize="11" fill="#6b665e" fontFamily="KY Serif, serif" stroke="none">
            七寸
          </text>
          <path d="M74 80 L146 80" strokeWidth="0.8" />
          <path d="M74 76 L74 84 M146 76 L146 84" strokeWidth="0.8" />
        </g>
      )}
      {kind === "bundle" && (
        <g {...common}>
          <rect x="30" y="14" width="100" height="92" rx="6" fill="#dccfae" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={38 + i * 7.6} y1="20" x2={38 + i * 7.6} y2="100" strokeWidth="0.8" opacity="0.55" />
          ))}
          {[28, 60, 92].map((y) => (
            <rect key={y} x="26" y={y} width="108" height="5" fill={BROWN} stroke="none" />
          ))}
          <rect x="112" y="20" width="7" height="80" fill="#f4efe2" stroke={ZHU} strokeWidth="1" />
        </g>
      )}
      {kind === "brush" && (
        <g {...common}>
          <path d="M20 100 L110 24" strokeWidth="6" stroke="#7a5a3a" />
          <path d="M110 24 L134 10 L128 30 Z" fill="#f4efe2" />
          <path d="M20 100 L110 24" strokeWidth="1" />
          <path d="M40 108 q30 -4 60 -12" strokeWidth="1" opacity="0.5" strokeDasharray="2 3" />
        </g>
      )}
      {kind === "rope" && (
        <g {...common} stroke="#7a5a3a">
          <ellipse cx="80" cy="60" rx="46" ry="26" />
          <ellipse cx="80" cy="60" rx="34" ry="17" />
          <ellipse cx="80" cy="60" rx="22" ry="9" />
          <path d="M120 70 q20 10 10 36" />
          <path d="M126 78 l12 -4" />
        </g>
      )}
      {kind === "palm" && (
        <g {...common}>
          <path d="M50 110 L50 60 q0 -10 10 -10 L60 30 q0 -8 8 -8 q8 0 8 8 L76 46 L76 24 q0 -8 8 -8 q8 0 8 8 L92 46 L92 30 q0 -8 8 -8 q8 0 8 8 L108 60 L112 44 q2 -8 10 -6 q6 2 4 10 L116 90 q-4 20 -30 22 Z" fill="#e6dcc6" />
          <g stroke={ZHU} strokeWidth="1.3">
            <path d="M66 70 L100 70" />
            <path d="M66 80 L104 80" />
            <path d="M66 90 L96 90" />
          </g>
        </g>
      )}
      {kind === "well" && (
        <g {...common}>
          <ellipse cx="80" cy="86" rx="46" ry="14" fill="#dccfae" />
          <path d="M34 86 L34 70 M126 86 L126 70" />
          <ellipse cx="80" cy="70" rx="46" ry="14" />
          <path d="M48 70 L48 20 M112 70 L112 20" />
          <rect x="60" y="28" width="40" height="10" rx="5" fill="#dccfae" />
          <path d="M100 33 l14 0 l0 10" />
          <path d="M80 38 L80 62" strokeWidth="1" />
          <rect x="52" y="14" width="5" height="24" fill="#f4efe2" stroke={ZHU} strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}

export function Qiwu() {
  return (
    <Section id="qiwu">
      <SectionHeader num="卷六" title="器物" note="他身上的东西不多：一把刀，一束简，一支笔，一条绳，一道写在掌心的约。还有不在他身上的一百一十三口井。" />

      <Sub className="mt-0">随身佩挂</Sub>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,340px)_1fr] md:gap-12">
        <div className="mx-auto w-full max-w-[340px] md:mx-0">
          <CarrySchematic />
        </div>
        <ol className="m-0 list-none divide-y divide-ink/15 border-y border-ink/25 p-0 self-start">
          {carryLegend.map((l) => (
            <li key={l.n} className="grid grid-cols-[2rem_8.5rem_1fr] items-baseline gap-2 py-2.5 sm:gap-3">
              <span className="display grid h-6 w-6 place-items-center rounded-full border border-zhu text-[0.85rem] text-zhu">{l.n}</span>
              <span className="display text-[1rem] leading-snug">{l.k}</span>
              <span className="text-[0.92rem] leading-relaxed text-ink-2">{l.v}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-16 space-y-16">
        {items.map((it) => (
          <article key={it.id} className="grid grid-cols-1 gap-6 md:grid-cols-[11rem_1fr] md:gap-10">
            <div>
              <div className="border border-ink/30 bg-paper-2/50 p-3">
                <ItemFigure kind={it.figure} />
              </div>
              <div className="mt-3 text-[0.78rem] tracking-[0.3em] text-ink-3">{it.kind}</div>
              <h3 className="display m-0 mt-1 text-[2.1rem] leading-none">{it.name}</h3>
            </div>
            <div className="min-w-0">
              <p className="mt-0 text-[1.02rem] text-ink-2 md:mt-2">{it.sub}</p>
              <KV items={it.specs} className="mt-4" />
              {it.rules && (
                <ul className="m-0 mt-4 list-none space-y-1 p-0">
                  {it.rules.map((r) => (
                    <li key={r} className="flex gap-3 text-[0.95rem]">
                      <span className="shrink-0 text-zhu">规矩</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              )}
              {it.note && <p className="mt-4 text-[0.95rem] text-ink-3">{it.note}</p>}
            </div>
          </article>
        ))}
      </div>

      <Slip className="max-w-[26rem]">水不问姓。</Slip>
    </Section>
  );
}
