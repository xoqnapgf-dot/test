import { useState } from "react";
import { dimensions, type DimRow } from "@/data/content";
import { Section, Reveal, Tag, SideBadge, SIDE } from "./ui";
import { cn } from "@/utils/cn";

/* ---------- 对数能量标尺 ---------- */
const E0 = 30;
const E1 = 96;
const W = 1000;
const PAD = 24;
const x = (exp: number) => PAD + ((exp - E0) / (E1 - E0)) * (W - PAD * 2);

const BANDS = [
  { from: 30, to: 32.35, label: "…", fill: "#f3efe6" },
  { from: 32.35, to: 77.9, label: "行星 → 恒星 → 星系 → 宇宙结构", fill: "#f7f3ea" },
  { from: 77.9, to: 85.9, label: "宇△ 强宇宙", fill: "#e9f1f3" },
  { from: 85.9, to: 93.9, label: "宇◆ 极宇宙", fill: "#f5ecdc" },
  { from: 93.9, to: 96, label: "宇☆", fill: "#efe9f3" },
];
const TICKS = [
  { e: 32.35, top: "星○", bottom: "2.24×10³² J" },
  { e: 77.9, top: "宇○", bottom: "8.0×10⁷⁷ J" },
  { e: 85.9, top: "宇◆ 下沿", bottom: "8.0×10⁸⁵ J" },
  { e: 93.9, top: "宇☆ 下沿", bottom: "8.0×10⁹³ J" },
];

function EnergyScale() {
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} 250`} className="min-w-[680px] w-full" role="img" aria-label="对数能量标尺：弗坦与铜棺之主的已确认位置">
        <defs>
          <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#2d6b7a" strokeWidth="2" opacity="0.35" />
          </pattern>
          <linearGradient id="fadeR" x1="0" x2="1">
            <stop offset="0" stopColor="#a5722b" stopOpacity="0.95" />
            <stop offset="1" stopColor="#a5722b" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* 色带 */}
        {BANDS.map((b) => (
          <g key={b.label + b.from}>
            <rect x={x(b.from)} y={96} width={x(b.to) - x(b.from)} height={56} fill={b.fill} />
            <text x={(x(b.from) + x(b.to)) / 2} y={128} textAnchor="middle" fontSize="12" fill="#8a847a">
              {b.label}
            </text>
          </g>
        ))}
        {/* 轴线 */}
        <line x1={PAD} y1={152} x2={W - PAD} y2={152} stroke="#b9ae98" strokeWidth="1.2" />
        {TICKS.map((t) => (
          <g key={t.e}>
            <line x1={x(t.e)} y1={96} x2={x(t.e)} y2={160} stroke="#8a847a" strokeWidth="1" strokeDasharray="3 3" />
            <text x={x(t.e)} y={178} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#2b2a28">
              {t.top}
            </text>
            <text x={x(t.e)} y={196} textAnchor="middle" fontSize="11" fill="#55514b" fontFamily="var(--font-mono)">
              {t.bottom}
            </text>
          </g>
        ))}
        <text x={W - PAD} y={216} textAnchor="end" fontSize="11" fill="#8a847a">
          横轴：log₁₀ 焦耳（对数刻度，每格相差 10 倍）
        </text>

        {/* 弗坦：保底 星○ */}
        <g>
          <circle cx={x(32.35)} cy={72} r={7} fill="#2d6b7a" />
          <circle cx={x(32.35)} cy={72} r={11} fill="none" stroke="#2d6b7a" strokeOpacity="0.35" />
          <text x={x(32.35) + 14} y={62} fontSize="12.5" fontWeight="700" fill="#2d6b7a">
            弗坦 保底 ⊙星○（掌控式）〔实〕
          </text>
          <text x={x(32.35) + 14} y={79} fontSize="11" fill="#55514b">
            同化一条时间线，展示到星球层（第1117–1118章）
          </text>
        </g>

        {/* 弗坦：主档 宇△ 元·多 */}
        <g>
          <rect x={x(78.2)} y={62} width={x(85.9) - x(78.2)} height={20} rx={4} fill="url(#hatch)" stroke="#2d6b7a" strokeWidth="1.2" />
          <rect x={x(78.2)} y={62} width={6} height={20} rx={2} fill="#2d6b7a" />
          <text x={x(78.2) + (x(85.9) - x(78.2)) / 2} y={52} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#2d6b7a">
            弗坦 主档 ⊙宇△（元·多）〔下〕
          </text>
          <text x={x(78.2) + (x(85.9) - x(78.2)) / 2} y={36} textAnchor="middle" fontSize="11" fill="#55514b">
            ≥2 个位面确认；总数未定，未越过 10⁸
          </text>
        </g>

        {/* 病人：主档 宇◆ */}
        <g>
          <rect x={x(85.9)} y={62} width={x(89.9) - x(85.9)} height={20} rx={4} fill="url(#fadeR)" />
          <rect x={x(85.9)} y={62} width={6} height={20} rx={2} fill="#a5722b" />
          <path d={`M ${x(89.9) + 2} 64 l 10 8 l -10 8`} fill="none" stroke="#a5722b" strokeWidth="1.5" strokeDasharray="2 2" />
          <text x={x(85.9)} y={28} fontSize="12.5" fontWeight="700" fill="#a5722b">
            铜棺之主 主档 ⊙宇◆〔实〕
          </text>
          <text x={x(85.9)} y={44} fontSize="11" fill="#55514b">
            「亿万」取 10⁸～10¹²；完整形态〔隐〕→
          </text>
        </g>

        {/* 两者间距注记 */}
        <g>
          <line x1={x(32.35)} y1={236} x2={x(85.9)} y2={236} stroke="#8a847a" strokeWidth="1" />
          <line x1={x(32.35)} y1={231} x2={x(32.35)} y2={241} stroke="#8a847a" strokeWidth="1" />
          <line x1={x(85.9)} y1={231} x2={x(85.9)} y2={241} stroke="#8a847a" strokeWidth="1" />
          <text x={(x(32.35) + x(85.9)) / 2} y={232} textAnchor="middle" fontSize="11" fill="#8a847a">
            掌控维：星○ → 宇◆ ≈ 10⁵³ 倍
          </text>
        </g>
      </svg>
    </div>
  );
}

/* ---------- 维度表 ---------- */
function EdgeMark({ edge }: { edge: DimRow["edge"] }) {
  if (edge === "bingren") return <SideBadge side="bingren">病人占优</SideBadge>;
  if (edge === "futan") return <SideBadge side="futan">弗坦占优</SideBadge>;
  if (edge === "split") return <span className="inline-flex rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-bold text-ink-2">各有所长</span>;
  return <span className="inline-flex rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-bold text-ink-3">无法比较</span>;
}

function DimCard({ row }: { row: DimRow }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("rounded-2xl border bg-white/70 transition", open ? "border-ink/20 shadow-[var(--shadow-soft)]" : "border-line")}>
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-start gap-4 p-4 text-left sm:items-center sm:p-5" aria-expanded={open}>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-paper-3 text-lg font-bold text-ink">{row.key}</div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h4 className="font-bold text-ink">{row.name}</h4>
            <EdgeMark edge={row.edge} />
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div className="flex flex-wrap items-center gap-1.5 text-sm">
              <span className={cn("h-1.5 w-1.5 rounded-full", SIDE.bingren.dot)} />
              <span className="font-bold text-bronze">{row.bingren.grade}</span>
              <Tag t={row.bingren.tag} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-sm">
              <span className={cn("h-1.5 w-1.5 rounded-full", SIDE.futan.dot)} />
              <span className="font-bold text-sea">{row.futan.grade}</span>
              <Tag t={row.futan.tag} />
            </div>
          </div>
        </div>
        <span className={cn("mt-1 shrink-0 text-ink-3 transition-transform", open && "rotate-180")} aria-hidden>
          ⌄
        </span>
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <div className="grid gap-4 border-t border-line/70 px-4 py-4 sm:grid-cols-2 sm:px-5">
            <div className="rounded-xl bg-bronze-soft/60 p-3.5 text-[13.5px] leading-6 text-ink-2">
              <div className="mb-1 text-xs font-bold tracking-widest text-bronze">铜棺之主</div>
              {row.bingren.detail}
            </div>
            <div className="rounded-xl bg-sea-soft/60 p-3.5 text-[13.5px] leading-6 text-ink-2">
              <div className="mb-1 text-xs font-bold tracking-widest text-sea">弗坦</div>
              {row.futan.detail}
            </div>
            <p className="sm:col-span-2 text-[13.5px] leading-6 text-ink">
              <span className="mr-1 rounded bg-paper-3 px-1.5 py-0.5 text-[11px] font-bold text-ink-2">判读</span>
              {row.note}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Dimensions() {
  return (
    <Section
      id="dimensions"
      eyebrow="衡天七维 + 位格"
      title="逐维对照：病人赢在主维度，弗坦赢在它用不上的地方"
      intro={
        <>
          衡天的综合量级只由「破」「控」合成，其余维度分别记录、不互相兑换。先看能量尺上的位置，再点开每一维看证据。
        </>
      }
    >
      <Reveal className="rounded-3xl border border-line bg-white/70 p-4 shadow-[var(--shadow-soft)] sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-ink">已确认位置 · 对数能量标尺</h3>
          <div className="flex flex-wrap gap-3 text-xs text-ink-2">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-bronze" />铜棺之主</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sea" />弗坦</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-4 rounded-sm border border-sea bg-[repeating-linear-gradient(45deg,transparent_0_3px,rgba(45,107,122,.35)_3px_5px)]" />数目未定</span>
          </div>
        </div>
        <EnergyScale />
        <p className="mt-2 text-xs leading-6 text-ink-3">
          注：弗坦主档的右端「未越过 10⁸」不是测得的上限，而是「没有证据越过」；它的左端是确认的（至少两个位面）。病人的「亿万」若读成万亿仍在宇◆内；要出宇◆需原文写到 10¹⁶ 个以上。
        </p>
      </Reveal>

      <div className="mt-8 grid gap-3">
        {dimensions.map((row, i) => (
          <Reveal key={row.key} delay={((i % 3) + 1) as 1 | 2 | 3}>
            <DimCard row={row} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#e3d2ad] bg-bronze-soft/50 p-5">
          <div className="text-xs tracking-[0.3em] text-bronze">病人占优</div>
          <div className="mt-1 text-2xl font-bold text-ink">破 · 控 · 速</div>
          <p className="mt-2 text-[13.5px] leading-6 text-ink-2">决定综合量级的两维全部占优，而且证据等级更硬。</p>
        </div>
        <div className="rounded-2xl border border-[#bfd6db] bg-sea-soft/50 p-5">
          <div className="text-xs tracking-[0.3em] text-sea">弗坦占优</div>
          <div className="mt-1 text-2xl font-bold text-ink">域 · 位格</div>
          <p className="mt-2 text-[13.5px] leading-6 text-ink-2">影响类能力与存在规模。问题是这两样能否「够到」病人——下一节逐条检验。</p>
        </div>
        <div className="rounded-2xl border border-line bg-white/70 p-5">
          <div className="text-xs tracking-[0.3em] text-ink-3">无法比较</div>
          <div className="mt-1 text-2xl font-bold text-ink">御 · 算 · 性</div>
          <p className="mt-2 text-[13.5px] leading-6 text-ink-2">都没有可定级的承伤记录；都是「不经计算而知」；特性不折算。</p>
        </div>
      </Reveal>
    </Section>
  );
}
