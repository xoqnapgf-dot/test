import type { ReactNode } from "react";
import { StarMark } from "./Icons";

export function SectionIntro({
  index,
  eyebrow,
  title,
  description,
  action,
  className = "",
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,26rem)] lg:items-end ${className}`}>
      <div>
        <div className="flex items-center gap-4">
          <span className="font-serif-cn text-[0.66rem] tracking-[0.18em] text-[var(--muted-2)]">{index}</span>
          <span className="h-px w-8 bg-[var(--line-strong)]" />
          <span className="eyebrow">{eyebrow}</span>
        </div>
        <h2 className="display mt-5 text-[clamp(2rem,4.2vw,3.55rem)] text-[var(--paper)]">{title}</h2>
      </div>
      <div className="lg:pb-2">
        {description && <div className="text-[0.83rem] leading-[1.95] text-[var(--muted)]">{description}</div>}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

export function NestedSeal({ className = "", label = "无限嵌套示意图" }: { className?: string; label?: string }) {
  return (
    <div className={`relative aspect-square w-full ${className}`} role="img" aria-label={label}>
      <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <radialGradient id="seal-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a7bcac" stopOpacity="0.2" />
            <stop offset="60%" stopColor="#a7bcac" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#a7bcac" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="seal-line" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c2d4c5" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#bba98a" stopOpacity="0.22" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="194" fill="url(#seal-glow)" />
        <g className="spin-slower" opacity="0.7">
          <circle cx="200" cy="200" r="185" stroke="#e9e6db" strokeOpacity="0.17" strokeDasharray="1 8" />
          <circle cx="200" cy="200" r="156" stroke="#e9e6db" strokeOpacity="0.12" />
          {Array.from({ length: 24 }).map((_, index) => {
            const angle = (index / 24) * Math.PI * 2;
            const x1 = 200 + Math.cos(angle) * 160;
            const y1 = 200 + Math.sin(angle) * 160;
            const x2 = 200 + Math.cos(angle) * (index % 4 === 0 ? 178 : 168);
            const y2 = 200 + Math.sin(angle) * (index % 4 === 0 ? 178 : 168);
            return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e9e6db" strokeOpacity="0.22" />;
          })}
        </g>
        <g className="spin-slow" opacity="0.75">
          <rect x="84" y="84" width="232" height="232" stroke="#a7bcac" strokeOpacity="0.28" />
          <rect x="84" y="84" width="232" height="232" stroke="#a7bcac" strokeOpacity="0.12" transform="rotate(45 200 200)" />
          <circle cx="200" cy="84" r="2.5" fill="#c2d4c5" />
          <circle cx="316" cy="200" r="2.5" fill="#bba98a" />
        </g>
        <rect x="132" y="132" width="136" height="136" stroke="url(#seal-line)" />
        <rect x="150" y="150" width="100" height="100" stroke="#e9e6db" strokeOpacity="0.2" strokeDasharray="2 5" />
        <g className="breathe">
          <rect x="173" y="173" width="54" height="54" stroke="#c2d4c5" strokeOpacity="0.75" />
          <circle cx="200" cy="200" r="18" stroke="#c2d4c5" strokeOpacity="0.4" />
          <circle cx="200" cy="200" r="2.5" fill="#e9e6db" />
        </g>
        <line x1="200" y1="4" x2="200" y2="34" stroke="#e9e6db" strokeOpacity="0.25" />
        <line x1="200" y1="366" x2="200" y2="396" stroke="#e9e6db" strokeOpacity="0.25" />
        <line x1="4" y1="200" x2="34" y2="200" stroke="#e9e6db" strokeOpacity="0.25" />
        <line x1="366" y1="200" x2="396" y2="200" stroke="#e9e6db" strokeOpacity="0.25" />
        <text x="200" y="64" textAnchor="middle" fill="#9b9d92" fontSize="7" letterSpacing="3">
          THE FIRST BOX / 0
        </text>
        <text x="200" y="347" textAnchor="middle" fill="#9b9d92" fontSize="7" letterSpacing="3">
          NO EXTERIOR / ∞
        </text>
      </svg>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="font-serif-cn mt-24 text-[0.62rem] tracking-[0.28em] text-[var(--muted-2)]">盒 中 有 盒</span>
      </div>
    </div>
  );
}

export function Seal({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "h-9 w-9 text-[0.9rem]",
    md: "h-12 w-12 text-[1.18rem]",
    lg: "h-16 w-16 text-[1.55rem]",
  } as const;
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center border border-[var(--line-strong)] ${sizes[size]}`}
      aria-hidden
    >
      <span className="font-serif-cn leading-none text-[var(--jade-bright)]">盒</span>
      <span className="absolute -right-px -top-px h-1.5 w-1.5 border-r border-t border-[var(--brass)]" />
    </span>
  );
}

export function Marginalia({ children, label }: { children: ReactNode; label: string }) {
  return (
    <aside className="hidden xl:block">
      <div className="sticky top-28 border-l border-[var(--line)] pl-5">
        <p className="text-[0.55rem] leading-none tracking-[0.23em] text-[var(--muted-2)]">{label}</p>
        <div className="mt-4 max-w-[13rem] text-[0.7rem] leading-[1.9] text-[var(--muted)]">{children}</div>
      </div>
    </aside>
  );
}

export function DataStat({ value, label, unit }: { value: string; label: string; unit?: string }) {
  return (
    <div>
      <div className="font-serif-cn flex items-baseline gap-1.5 text-[1.55rem] leading-none text-[var(--paper)]">
        {value}
        {unit && <span className="text-[0.65rem] tracking-[0.08em] text-[var(--muted)]">{unit}</span>}
      </div>
      <p className="mt-2 text-[0.62rem] leading-[1.5] tracking-[0.06em] text-[var(--muted-2)]">{label}</p>
    </div>
  );
}

export function OrnamentRule({ symbol = "✦" }: { symbol?: string }) {
  return (
    <div className="flex items-center gap-4" aria-hidden>
      <span className="h-px flex-1 bg-[var(--line)]" />
      <span className="text-[0.7rem] text-[var(--muted-2)]">{symbol}</span>
      <span className="h-px flex-1 bg-[var(--line)]" />
    </div>
  );
}

export function QuoteBlock({
  quote,
  source,
  size = "lg",
}: {
  quote: string;
  source: string;
  size?: "md" | "lg";
}) {
  return (
    <figure className="relative border-l border-[var(--jade)]/50 pl-5 sm:pl-8">
      <StarMark size={15} className="absolute -left-[7.5px] top-0 bg-[var(--ink)] text-[var(--jade)]" />
      <blockquote
        className={`font-serif-cn tracking-[0.02em] text-[var(--paper)] ${
          size === "lg" ? "text-[clamp(1.25rem,2.4vw,1.9rem)] leading-[1.75]" : "text-[1.03rem] leading-[1.9]"
        }`}
      >
        「{quote}」
      </blockquote>
      <figcaption className="mt-4 text-[0.63rem] tracking-[0.08em] text-[var(--muted-2)]">—— {source}</figcaption>
    </figure>
  );
}
