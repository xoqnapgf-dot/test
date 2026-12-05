import { useId, type KeyboardEvent } from "react";
import type { DaoStage, RelationNode, ScaleStep, WorldLevel } from "../data/content";
import { cn } from "../utils/cn";

const palette = {
  gold: { line: "#c9a96a", bright: "#eedcb3", deep: "#6f5832", soft: "rgba(201,169,106,0.16)" },
  jade: { line: "#82a58e", bright: "#c4ddcb", deep: "#3f5a4a", soft: "rgba(130,165,142,0.16)" },
  cinnabar: { line: "#c65641", bright: "#eaa38f", deep: "#6b2c1f", soft: "rgba(198,86,65,0.16)" },
  slate: { line: "#8d99a8", bright: "#ccd5df", deep: "#46505b", soft: "rgba(141,153,168,0.16)" },
} as const;

type Tone = keyof typeof palette;

export type EmblemVariant = "dragon" | "edict" | "gate" | "tree" | "endless" | "throne" | "generic";

/**
 * Procedural relic art. Everything is SVG so the archive stays self-contained
 * and crisp at any size. This is atmosphere, not a factual depiction.
 */
export function ArtifactEmblem({
  glyph,
  variant = "generic",
  tone = "gold",
  className,
  watermark = false,
}: {
  glyph: string;
  variant?: EmblemVariant;
  tone?: Tone;
  className?: string;
  watermark?: boolean;
}) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  const c = palette[tone];
  const grad = `em-grad-${uid}`;
  const glow = `em-glow-${uid}`;

  const ticks = Array.from({ length: 48 }, (_, i) => i);
  const orbit = Array.from({ length: 5 }, (_, i) => i);

  return (
    <svg viewBox="0 0 200 200" className={cn("h-full w-full", watermark && "opacity-[0.16]", className)} aria-hidden="true">
      <defs>
        <radialGradient id={grad} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor={c.bright} stopOpacity="0.22" />
          <stop offset="55%" stopColor={c.line} stopOpacity="0.07" />
          <stop offset="100%" stopColor={c.deep} stopOpacity="0" />
        </radialGradient>
        <filter id={glow} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="1" y="1" width="198" height="198" fill={`url(#${grad})`} />
      <rect x="7" y="7" width="186" height="186" fill="none" stroke={c.line} strokeOpacity="0.32" />
      <rect x="12" y="12" width="176" height="176" fill="none" stroke={c.line} strokeOpacity="0.12" />
      <path d="M7 32V7h25M168 7h25v25M7 168v25h25M168 193h25v-25" fill="none" stroke={c.line} strokeOpacity="0.65" strokeWidth="1.2" />

      {ticks.map((t) => {
        const a = (t / ticks.length) * Math.PI * 2;
        const r1 = 94;
        const r2 = t % 4 === 0 ? 88 : 91;
        return (
          <line
            key={t}
            x1={100 + Math.cos(a) * r1}
            y1={100 + Math.sin(a) * r1}
            x2={100 + Math.cos(a) * r2}
            y2={100 + Math.sin(a) * r2}
            stroke={c.line}
            strokeOpacity={t % 4 === 0 ? 0.38 : 0.16}
            strokeWidth="0.7"
          />
        );
      })}

      {variant === "dragon" && (
        <g fill="none" stroke={c.line} strokeLinecap="round">
          <path d="M46 118c-6-20 4-44 24-48 18-4 26 10 20 22-6 13-26 10-24-4 2-16 26-22 42-12 14 9 16 27 6 38-9 11-25 12-33 3" strokeOpacity="0.6" strokeWidth="2.2" />
          <path d="M46 118c14 14 40 18 60 6 14-9 22-24 18-38" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 5" />
          <path d="M70 92l-8-8M124 96l9-9M86 120l-4 10M118 128l6 10" strokeOpacity="0.55" strokeWidth="1.4" />
          <circle cx="64" cy="84" r="2.2" fill={c.bright} fillOpacity="0.9" stroke="none" />
          <circle cx="133" cy="87" r="2.2" fill={c.bright} fillOpacity="0.9" stroke="none" />
        </g>
      )}

      {variant === "edict" && (
        <g fill="none" stroke={c.line}>
          <path d="M78 36h44v128l-22-12-22 12V36Z" strokeOpacity="0.65" strokeWidth="1.4" />
          <path d="M86 50h28M86 60h28M86 70h20M86 96h28M86 106h28M86 116h16" strokeOpacity="0.28" />
          <path d="M100 36v-10M92 42l8-8 8 8" strokeOpacity="0.5" />
          <path d="M60 170h80M66 176h68" strokeOpacity="0.3" strokeDasharray="2 4" />
          <path d="M60 44l8 6-8 6M140 44l-8 6 8 6" strokeOpacity="0.45" />
        </g>
      )}

      {variant === "gate" && (
        <g fill="none" stroke={c.line}>
          <path d="M64 150V90a36 36 0 0 1 72 0v60" strokeOpacity="0.62" strokeWidth="2" />
          <path d="M73 150V92a27 27 0 0 1 54 0v58" strokeOpacity="0.24" />
          <path d="M56 150h88M62 158h76" strokeOpacity="0.35" />
          <path d="M100 62v88M84 78c8 10 24 10 32 0" strokeOpacity="0.22" />
          {orbit.map((i) => {
            const a = (i / orbit.length) * Math.PI * 2 - Math.PI / 2;
            return (
              <circle
                key={i}
                cx={100 + Math.cos(a) * 62}
                cy={104 + Math.sin(a) * 44}
                r={i === 0 ? 4.4 : 3}
                strokeOpacity="0.5"
                fill={c.line}
                fillOpacity={i === 0 ? 0.3 : 0.12}
              />
            );
          })}
        </g>
      )}

      {variant === "tree" && (
        <g fill="none" stroke={c.line} strokeLinecap="round">
          <path d="M100 166V92M100 120l-22-18M100 106l24-20M100 132l26-14M100 144l-20-12" strokeOpacity="0.55" strokeWidth="1.6" />
          <path d="M78 102c-10-8-8-24 4-28M124 86c12-6 16-22 4-30M126 118c12 2 18-8 14-18M80 132c-12 4-20-4-18-14" strokeOpacity="0.3" strokeWidth="1" />
          {[[78,102,5],[124,86,6],[126,118,4],[80,132,4],[100,92,5.5],[96,150,3]].map(([x,y,r],i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} strokeOpacity="0.55" fill={c.line} fillOpacity="0.1" />
              <circle cx={x} cy={y} r={r * 0.35} stroke="none" fill={c.bright} fillOpacity="0.6" />
            </g>
          ))}
          <path d="M78 166h44" strokeOpacity="0.3" strokeDasharray="2 4" />
        </g>
      )}

      {variant === "endless" && (
        <g fill="none" stroke={c.line}>
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i / 36) * Math.PI * 2 - Math.PI / 2;
            const r1 = 62;
            const r2 = i % 6 === 0 ? 74 : 69;
            return <line key={i} x1={100 + Math.cos(a) * r1} y1={100 + Math.sin(a) * r1} x2={100 + Math.cos(a) * r2} y2={100 + Math.sin(a) * r2} strokeOpacity={i % 6 === 0 ? 0.55 : 0.22} strokeWidth={i % 6 === 0 ? 1.2 : 0.7} />;
          })}
          <circle cx="100" cy="100" r="58" strokeOpacity="0.25" />
          <circle cx="100" cy="100" r="52" strokeOpacity="0.12" strokeDasharray="2 5" />
          <path d="M100 42v16M100 142v16M42 100h16M142 100h16" strokeOpacity="0.4" />
        </g>
      )}

      {variant === "throne" && (
        <g fill="none" stroke={c.line}>
          <path d="M72 148V84h20v-16h16v16h20v64" strokeOpacity="0.6" strokeWidth="1.5" />
          <path d="M64 148h72M80 148v-44M120 148v-44M92 104h16" strokeOpacity="0.3" />
          <path d="M100 52l8 10-8 10-8-10 8-10Z" strokeOpacity="0.45" />
        </g>
      )}

      {(variant === "generic" || variant === "dragon") && (
        <circle cx="100" cy="100" r="46" fill="none" stroke={c.line} strokeOpacity="0.2" />
      )}

      <circle cx="100" cy="100" r="38" fill="#080b09" fillOpacity={watermark ? 0.3 : 0.62} stroke={c.line} strokeOpacity="0.35" />
      <text
        x="100"
        y="116"
        textAnchor="middle"
        fill={c.bright}
        fontSize="42"
        fontFamily="'Ma Shan Zheng', 'Noto Serif SC', serif"
        filter={`url(#${glow})`}
      >
        {glyph}
      </text>
      <rect x="152" y="152" width="9" height="9" transform="rotate(45 156.5 156.5)" fill={c.line} fillOpacity="0.75" />
    </svg>
  );
}

export function CosmologyDiagram({
  levels,
  selected,
  onSelect,
  className,
}: {
  levels: WorldLevel[];
  selected: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  const activeIndex = Math.max(0, levels.findIndex((l) => l.id === selected));
  const radii = [42, 58, 74, 92, 114, 136, 158];
  const active = levels[activeIndex];
  const gradId = `cosmo-${uid}`;

  return (
    <div className={cn("relative w-full", className)}>
      <svg viewBox="0 0 360 360" className="h-auto w-full" role="img" aria-label={`世界结构示意，当前查看${active.name}`}>
        <defs>
          <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c9a96a" stopOpacity="0.16" />
            <stop offset="60%" stopColor="#82a58e" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#080b09" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="180" r="172" fill={`url(#${gradId})`} />
        <circle cx="180" cy="180" r="172" fill="none" stroke="#c9a96a" strokeOpacity="0.12" />
        {radii.map((r, i) => {
          const level = levels[i];
          const isActive = i === activeIndex;
          const broken = Boolean(level.isBreak);
          return (
            <g key={level.id} onClick={() => onSelect(level.id)} className="cursor-pointer" role="button" tabIndex={0}
              onKeyDown={(e: KeyboardEvent<SVGGElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(level.id); } }}
              aria-label={`查看${level.name}`}>
              <circle cx="180" cy="180" r={r} fill="none" stroke="transparent" strokeWidth="16" />
              <circle
                cx="180"
                cy="180"
                r={r}
                fill={isActive ? "rgba(201,169,106,0.07)" : "transparent"}
                stroke={broken ? "#c65641" : isActive ? "#eedcb3" : "#c9a96a"}
                strokeOpacity={isActive ? 0.9 : broken ? 0.6 : 0.3 - i * 0.015}
                strokeWidth={isActive ? 1.6 : broken ? 1.1 : 0.8}
                strokeDasharray={broken ? "3 4" : level.isTop ? "10 4" : undefined}
              />
              {isActive && <circle cx="180" cy={180 - r} r="3.2" fill="#eedcb3" />}
              <text
                x={180 + Math.cos(-Math.PI / 4) * r}
                y={180 + Math.sin(-Math.PI / 4) * r}
                textAnchor="middle"
                fontSize="8"
                fill={broken ? "#e08a76" : isActive ? "#f2e5c9" : "#a9b0a6"}
                letterSpacing="0.6"
                style={{ pointerEvents: "none" }}
              >
                {level.name.replace(" · ", "·")}
              </text>
            </g>
          );
        })}
        <line x1="180" y1="8" x2="180" y2="20" stroke="#c9a96a" strokeOpacity="0.5" />
        <line x1="180" y1="340" x2="180" y2="352" stroke="#c9a96a" strokeOpacity="0.5" />
        <line x1="8" y1="180" x2="20" y2="180" stroke="#c9a96a" strokeOpacity="0.5" />
        <line x1="340" y1="180" x2="352" y2="180" stroke="#c9a96a" strokeOpacity="0.5" />
        <g style={{ pointerEvents: "none" }}>
          <circle cx="180" cy="180" r="27" fill="#0a0e0b" stroke="#c9a96a" strokeOpacity="0.55" />
          <text x="180" y="176" textAnchor="middle" fontSize="8" fill="#e4cd99" opacity="0.65" letterSpacing="1.2">
            {String(activeIndex + 1).padStart(2, "0")}
          </text>
          <text x="180" y="192" textAnchor="middle" fontSize="10.5" fill="#eee6d5" fontFamily="'Noto Serif SC', serif">
            {active.name.length > 5 ? active.name.slice(0, 5) : active.name}
          </text>
        </g>
        <path d="M180 22v10M180 328v10M22 180h10M328 180h10" stroke="#c9a96a" strokeOpacity="0.3" />
      </svg>
    </div>
  );
}

export function PowerScale({
  steps,
  activeId,
  onSelect,
  className,
}: {
  steps: ScaleStep[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <div className="scroll-x pb-2">
        <div className="relative flex min-w-[860px] items-end gap-1 px-1 pt-7">
          <div className="absolute left-2 right-2 top-[34px] h-px bg-gradient-to-r from-jade/50 via-gold/55 to-cinnabar/60" />
          {steps.map((step, i) => {
            const active = step.id === activeId;
            const c = palette[step.tone];
            const height = 14 + Math.round((i / (steps.length - 1)) * 52);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelect(step.id)}
                aria-pressed={active}
                className="group relative flex min-w-0 flex-1 flex-col items-center px-0.5 focus-visible:outline-none"
                style={{ paddingBottom: 2 }}
              >
                <span className="mb-1 h-[38px] text-center text-[8.5px] leading-[1.35] tracking-[0.02em] text-faint transition-colors group-hover:text-parchment-2" style={{ color: active ? "#eee6d5" : undefined }}>
                  {step.short}
                </span>
                <span
                  className="relative z-10 flex w-full items-end justify-center"
                  style={{ height }}
                >
                  <span
                    className="w-full border-x border-t transition-all"
                    style={{
                      height: active ? height : height - 8,
                      borderColor: active ? c.line : "rgba(201,169,106,0.16)",
                      background: active
                        ? `linear-gradient(180deg, ${c.soft}, transparent)`
                        : "linear-gradient(180deg, rgba(201,169,106,0.05), transparent)",
                    }}
                  />
                </span>
                <span className="absolute bottom-0 h-[7px] w-[7px] translate-y-1/2 rotate-45 border transition-colors" style={{ borderColor: c.line, background: active ? c.line : "#0a0e0b" }} />
              </button>
            );
          })}
        </div>
        <div className="-mt-[7px] flex min-w-[860px] items-start gap-1 px-1">
          {steps.map((step) => (
            <span key={step.id} className="min-w-0 flex-1 truncate px-0.5 text-center text-[8px] tracking-[0.02em] text-gold/55">
              {step.marker}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-2 text-[8.5px] leading-[1.7] text-faint">
        非等比示意：阶梯只表达“质变节点”的顺序，不把任何两段之间的高度当作战力倍率。点击查看说明。
      </p>
    </div>
  );
}

export function RelationConstellation({
  nodes,
  edges,
  activeId,
  onSelect,
  onOpen,
}: {
  nodes: RelationNode[];
  edges: { from: string; to: string; label: string; kind: string }[];
  activeId: string;
  onSelect: (id: string) => void;
  onOpen: (node: RelationNode) => void;
}) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  const W = 800;
  const H = 560;
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const colors: Record<string, string> = { ally: "#82a58e", blood: "#c9a96a", rival: "#c65641", relic: "#9aa7b5" };
  const active = byId[activeId] ?? nodes[0];

  return (
    <div className="relative">
      <p className="mb-1 text-right text-[8.5px] text-faint sm:hidden">左右滑动查看完整星图</p>
      <div className="scroll-x">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[620px]" role="img" aria-label="人物与法宝关系星图">
        <defs>
          <radialGradient id={`relbg-${uid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#c9a96a" stopOpacity="0.1" />
            <stop offset="70%" stopColor="#82a58e" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#080b09" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#relbg-${uid})`} />
        {[90, 150, 210, 270].map((r) => (
          <circle key={r} cx={W / 2} cy={H / 2} r={r} fill="none" stroke="#c9a96a" strokeOpacity="0.07" strokeDasharray="2 8" />
        ))}
        {[0, 45, 90, 135].map((deg) => {
          const a = (deg * Math.PI) / 180;
          return <line key={deg} x1={W / 2 - Math.cos(a) * 300} y1={H / 2 - Math.sin(a) * 240} x2={W / 2 + Math.cos(a) * 300} y2={H / 2 + Math.sin(a) * 240} stroke="#c9a96a" strokeOpacity="0.045" />;
        })}

        {edges.map((edge, i) => {
          const a = byId[edge.from];
          const b = byId[edge.to];
          if (!a || !b) return null;
          const x1 = (a.x / 100) * W;
          const y1 = (a.y / 100) * H;
          const x2 = (b.x / 100) * W;
          const y2 = (b.y / 100) * H;
          const mx = (x1 + x2) / 2 + (y1 - y2) * 0.07;
          const my = (y1 + y2) / 2 + (x2 - x1) * 0.07;
          const isActive = a.id === activeId || b.id === activeId;
          return (
            <g key={`${edge.from}-${edge.to}-${i}`}>
              <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={colors[edge.kind] ?? "#c9a96a"} strokeOpacity={isActive ? 0.65 : 0.22} strokeWidth={isActive ? 1.5 : 0.9} strokeDasharray={edge.kind === "relic" ? "3 4" : undefined} />
              <text x={(x1 + x2) / 2 + (my - (y1 + y2) / 2) * 0.35} y={(y1 + y2) / 2 + (mx - (x1 + x2) / 2) * 0.35} textAnchor="middle" fontSize="10" fill={colors[edge.kind] ?? "#c9a96a"} opacity={isActive ? 0.9 : 0.42} letterSpacing="0.5">
                {edge.label}
              </text>
            </g>
          );
        })}

        {nodes.map((node) => {
          const x = (node.x / 100) * W;
          const y = (node.y / 100) * H;
          const isActive = node.id === activeId;
          const isCenter = node.kind === "center";
          const r = isCenter ? 36 : 22;
          const tone = node.kind === "artifact" ? "#8d99a8" : node.kind === "order" ? "#82a58e" : node.id === "guchensha" ? "#e4cd99" : "#c9a96a";
          return (
            <g key={node.id} transform={`translate(${x} ${y})`} className="cursor-pointer" role="button" tabIndex={0}
              onMouseEnter={() => onSelect(node.id)}
              onClick={() => onOpen(node)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(node); } }}
              aria-label={`${node.label}，${node.sub}`}>
              {isActive && <circle r={r + 10} fill="none" stroke={tone} strokeOpacity="0.32" strokeDasharray="2 4" />}
              <circle r={r} fill="#0b100d" stroke={tone} strokeOpacity={isActive ? 0.95 : 0.5} strokeWidth={isActive ? 1.8 : 1} />
              <circle r={r - 5} fill="none" stroke={tone} strokeOpacity="0.18" />
              <text textAnchor="middle" y="5" fontSize={isCenter ? 22 : 15} fill={tone} fontFamily="'Ma Shan Zheng', 'Noto Serif SC', serif">
                {node.label.slice(0, 1)}
              </text>
              <text textAnchor="middle" y={r + 17} fontSize="12" fill={isActive ? "#f2e5c9" : "#c6bdab"} letterSpacing="0.3">
                {node.label}
              </text>
              <text textAnchor="middle" y={r + 31} fontSize="9" fill="#758076">
                {node.sub}
              </text>
            </g>
          );
        })}
      </svg>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-2 text-[9px] text-faint">
        <span className="flex items-center gap-1.5"><span className="h-px w-4 bg-jade/60" />同盟 / 共修</span>
        <span className="flex items-center gap-1.5"><span className="h-px w-4 bg-gold/60" />血脉 / 本源</span>
        <span className="flex items-center gap-1.5"><span className="h-px w-4 bg-cinnabar/60" />对立 / 规则之争</span>
        <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-dashed border-[#9aa7b5]/70" />法宝关联</span>
        <span className="ml-auto hidden sm:inline">悬停高亮 · 点击打开档案</span>
      </div>
      <div className="mt-2 border border-line bg-ink-900/45 px-3.5 py-2.5">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-[11.5px] text-parchment">{active.label}</span>
          <span className="text-[9px] text-gold/70">{active.sub}</span>
        </div>
        <p className="mt-1 text-[9.5px] leading-[1.75] text-faint">关系只表达叙事关联，不是战力排序；父子、同源、盟友都不自动等于同境界。</p>
      </div>
    </div>
  );
}

export function VariationWheel({
  stages,
  active,
  onSelect,
}: {
  stages: DaoStage[];
  active: number;
  onSelect: (num: number) => void;
}) {
  const parts = [
    { from: 0, to: 8, label: "形骸", color: "#82a58e" },
    { from: 9, to: 17, label: "神魂", color: "#c9a96a" },
    { from: 18, to: 26, label: "仙人", color: "#a9b4c2" },
    { from: 27, to: 35, label: "造化", color: "#c65641" },
  ];
  const activeStage = stages.find((s) => s.num === active) ?? stages[0];
  return (
    <div className="relative">
      <svg viewBox="0 0 360 360" className="mx-auto h-auto w-full max-w-[340px]" role="group" aria-label="道境三十六变选择轮">
        <circle cx="180" cy="180" r="150" fill="none" stroke="#c9a96a" strokeOpacity="0.16" />
        <circle cx="180" cy="180" r="112" fill="none" stroke="#c9a96a" strokeOpacity="0.09" strokeDasharray="2 6" />
        {parts.map((part) => {
          const start = (part.from / 36) * Math.PI * 2 - Math.PI / 2 + 0.035;
          const end = (part.to / 36) * Math.PI * 2 - Math.PI / 2 - 0.035;
          const mid = (start + end) / 2;
          const r = 138;
          const x1 = 180 + Math.cos(start) * r;
          const y1 = 180 + Math.sin(start) * r;
          const x2 = 180 + Math.cos(end) * r;
          const y2 = 180 + Math.sin(end) * r;
          return (
            <g key={part.label}>
              <path d={`M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`} fill="none" stroke={part.color} strokeOpacity="0.42" strokeWidth="2" />
              <text x={180 + Math.cos(mid) * 162} y={180 + Math.sin(mid) * 162 + 3} textAnchor="middle" fontSize="10" fill={part.color} opacity="0.9" letterSpacing="1">
                {part.label}
              </text>
            </g>
          );
        })}
        {stages.map((stage, i) => {
          const a = (i / 36) * Math.PI * 2 - Math.PI / 2;
          const r = 128;
          const isActive = stage.num === active;
          const isMilestone = stage.milestone;
          return (
            <g key={stage.num} onClick={() => onSelect(stage.num)} className="cursor-pointer" role="button" tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(stage.num); } }}
              aria-label={`${stage.num}变 ${stage.name}`}>
              <circle cx={180 + Math.cos(a) * r} cy={180 + Math.sin(a) * r} r="10" fill="transparent" />
              {isActive && <circle cx={180 + Math.cos(a) * r} cy={180 + Math.sin(a) * r} r="9" fill="none" stroke="#eedcb3" strokeOpacity="0.5" />}
              <circle
                cx={180 + Math.cos(a) * r}
                cy={180 + Math.sin(a) * r}
                r={isActive ? 4.6 : isMilestone ? 3.2 : 2.2}
                fill={isActive ? "#eedcb3" : isMilestone ? "#c9a96a" : "#5c665d"}
                stroke={isMilestone ? "#c9a96a" : "transparent"}
                strokeOpacity="0.4"
              />
            </g>
          );
        })}
        <circle cx="180" cy="180" r="86" fill="#0a0e0b" stroke="#c9a96a" strokeOpacity="0.28" />
        <circle cx="180" cy="180" r="78" fill="none" stroke="#c9a96a" strokeOpacity="0.1" strokeDasharray="1 5" />
        <text x="180" y="156" textAnchor="middle" fontSize="11" fill="#c9a96a" opacity="0.75" letterSpacing="2">第 {activeStage.num} 变</text>
        <text x="180" y="186" textAnchor="middle" fontSize="23" fill="#eee6d5" fontFamily="'Noto Serif SC', serif">{activeStage.name}</text>
        <text x="180" y="210" textAnchor="middle" fontSize="9" fill="#758076" letterSpacing="1.2">{stageSetName(activeStage.set)}</text>
      </svg>
    </div>
  );
}

function stageSetName(set: DaoStage["set"]) {
  return set === "shape" ? "形骸筑基" : set === "soul" ? "神魂炼度" : set === "immortal" ? "仙人法域" : "造化神坛";
}

export function OrnamentRule({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/25" />
      <span className="h-1.5 w-1.5 rotate-45 border border-gold/45" />
      {label && <span className="micro-label !text-[9px] text-gold/60">{label}</span>}
      <span className="h-1.5 w-1.5 rotate-45 border border-gold/45" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/25" />
    </div>
  );
}
