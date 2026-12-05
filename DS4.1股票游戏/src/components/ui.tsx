import React, { useEffect, useId, useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, Minus, X } from "lucide-react";
import { cn } from "../utils/cn";
import { fmt } from "../lib/market";

export function SectionHead({
  kicker,
  title,
  sub,
  action,
  className,
}: {
  kicker?: string;
  title: string;
  sub?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <div>
        <div className="flex items-center gap-2">
          {kicker ? <span className="text-[10px] tracking-[0.22em] uppercase text-muted font-medium">{kicker}</span> : null}
          <span className="h-px w-6 bg-line" />
        </div>
        <h2 className="mt-1.5 font-cn-serif text-[19px] leading-tight text-ink tracking-tight">{title}</h2>
        {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
      </div>
      {action ? <div className="flex-none">{action}</div> : null}
    </div>
  );
}

export function Change({
  value,
  pct,
  showIcon = true,
  className,
  digits = 2,
}: {
  value?: number;
  pct: number;
  showIcon?: boolean;
  className?: string;
  digits?: number;
}) {
  const pos = pct > 0.0001;
  const neg = pct < -0.0001;
  const Icon = pos ? ArrowUpRight : neg ? ArrowDownRight : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium num",
        pos ? "text-up" : neg ? "text-down" : "text-flat",
        className
      )}
    >
      {showIcon ? <Icon size={14} strokeWidth={2.2} /> : null}
      {value !== undefined ? (
        <span>
          {pos ? "+" : neg ? "−" : ""}
          {fmt(Math.abs(value), digits)}
        </span>
      ) : null}
      <span className="text-[0.92em] opacity-90">{pos ? "+" : neg ? "−" : ""}{fmt(Math.abs(pct), 2)}%</span>
    </span>
  );
}

export function Sparkline({
  data,
  width = 120,
  height = 34,
  positive,
  strokeWidth = 1.5,
  fill = true,
  className,
}: {
  data: number[];
  width?: number;
  height?: number;
  positive?: boolean;
  strokeWidth?: number;
  fill?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const clean = data.filter((n) => Number.isFinite(n));
  if (clean.length < 2) return <div style={{ width, height }} className={className} />;
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const span = max - min || 1;
  const pad = 2.5;
  const points = clean.map((v, i) => {
    const x = pad + (i / (clean.length - 1)) * (width - pad * 2);
    const y = pad + (1 - (v - min) / span) * (height - pad * 2);
    return [x, y];
  });
  const path = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const area = `${path} L${points[points.length - 1][0].toFixed(2)},${height} L${points[0][0].toFixed(2)},${height} Z`;
  const up = positive ?? clean[clean.length - 1] >= clean[0];
  const color = up ? "#b44632" : "#2b6b50";
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <defs>
        <linearGradient id={`sg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill ? <path d={area} fill={`url(#sg-${id})`} /> : null}
      <path d={path} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StockSeal({
  name,
  sector,
  size = 38,
}: {
  name: string;
  sector?: string;
  size?: number;
}) {
  const palette: Record<string, { bg: string; fg: string; border: string }> = {
    消费: { bg: "#efe3cf", fg: "#7c5a29", border: "#e3d2b2" },
    科技: { bg: "#dfe7e6", fg: "#265a53", border: "#c9d8d5" },
    新能源: { bg: "#e5e8d5", fg: "#57632c", border: "#d4dac0" },
    医药: { bg: "#e8e2e6", fg: "#6c4860", border: "#d9ced6" },
    金融: { bg: "#e4e6df", fg: "#3c5140", border: "#d2d7cc" },
    制造: { bg: "#e5e3de", fg: "#57514a", border: "#d6d1c7" },
    传媒: { bg: "#ece0d7", fg: "#7c4c33", border: "#dfccbd" },
  };
  const tone = palette[sector ?? ""] ?? { bg: "#eae4d6", fg: "#4b4a3d", border: "#ddd4c0" };
  return (
    <span
      className="inline-flex items-center justify-center rounded-[10px] font-cn-serif select-none flex-none"
      style={{
        width: size,
        height: size,
        background: tone.bg,
        color: tone.fg,
        border: `1px solid ${tone.border}`,
        fontSize: size * 0.44,
        lineHeight: 1,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.5)",
      }}
      aria-hidden
    >
      {name.slice(0, 1)}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  children,
  title,
  subtitle,
  width = "max-w-lg",
  footer,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  width?: string;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-6 modal-backdrop animate-fade" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0" onClick={onClose} />
      <div
        className={cn(
          "relative w-full bg-card border border-line shadow-2xl animate-scale-in rounded-t-2xl sm:rounded-2xl max-h-[92dvh] overflow-y-auto",
          width
        )}
      >
        {title ? (
          <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-line-soft">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9.5px] tracking-[0.2em] text-muted uppercase">Cangwu Terminal</span>
              </div>
              <h3 className="mt-1 font-cn-serif text-lg text-ink">{title}</h3>
              {subtitle ? <p className="text-[11.5px] text-muted mt-0.5">{subtitle}</p> : null}
            </div>
            <button
              onClick={onClose}
              className="btn btn-ghost btn-icon flex-none -mt-1"
              aria-label="关闭"
            >
              <X size={17} />
            </button>
          </div>
        ) : null}
        <div className="px-5 sm:px-6 py-5">{children}</div>
        {footer ? <div className="px-5 sm:px-6 py-4 border-t border-line-soft bg-paper/40">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex items-center gap-0.5 rounded-[9px] border border-line bg-paper/60 p-0.5", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[7px] px-2.5 py-1 text-[11.5px] transition-colors whitespace-nowrap",
            value === o.value ? "bg-card-solid text-ink shadow-sm border border-line-soft" : "text-muted hover:text-ink"
          )}
          aria-pressed={value === o.value}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ProgressRing({
  value,
  size = 104,
  stroke = 7,
  color = "#2f6e57",
  track = "#e6dece",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="ring-progress">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * c} ${c}`}
          style={{ transition: "stroke-dasharray .6s cubic-bezier(.2,.8,.25,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      {icon ? <div className="mb-3 text-muted/70">{icon}</div> : null}
      <div className="font-cn-serif text-[15px] text-ink-2">{title}</div>
      {body ? <p className="text-[11.5px] text-muted mt-1 max-w-[260px] leading-relaxed">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Metric({
  label,
  value,
  hint,
  accent,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  accent?: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="text-[10.5px] text-muted tracking-wide flex items-center gap-1.5">{label}</div>
      <div className={cn("mt-1 display-num text-[20px] leading-none", accent ?? "text-ink")}>{value}</div>
      {hint ? <div className="mt-1.5 text-[10.5px] text-muted">{hint}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} />;
}

export function RiskDots({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center gap-[3px]" aria-label={`风险等级 ${level}/4`}>
      {[1, 2, 3, 4].map((n) => (
        <span
          key={n}
          className={cn("h-[5px] w-[5px] rounded-full", n <= level ? "bg-gold" : "bg-line")}
        />
      ))}
    </span>
  );
}

export function useNow(interval = 1000) {
  const [, setTick] = React.useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((n) => n + 1), interval);
    return () => window.clearInterval(t);
  }, [interval]);
}

export function useHoverIndex() {
  const [index, setIndex] = React.useState<number | null>(null);
  return useMemo(() => ({ index, setIndex }), [index]);
}
