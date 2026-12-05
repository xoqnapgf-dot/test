import type { ReactNode } from "react";
import { confidenceMeta, type Confidence } from "../data/content";
import { cn } from "../utils/cn";
import { Icon } from "./Icon";

export function Seal({
  char = "龍",
  size = "md",
  className,
  tone = "gold",
}: {
  char?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  tone?: "gold" | "cinnabar" | "jade";
}) {
  const sizes = {
    xs: "h-7 w-7 text-[13px]",
    sm: "h-9 w-9 text-[16px]",
    md: "h-12 w-12 text-[22px]",
    lg: "h-16 w-16 text-[30px]",
  };
  const tones = {
    gold: "border-gold/60 text-gold-2",
    cinnabar: "border-cinnabar/65 text-cinnabar-2",
    jade: "border-jade/60 text-jade-2",
  };
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center border font-display leading-none",
        sizes[size],
        tones[tone],
        className
      )}
      aria-hidden="true"
    >
      <span className="absolute inset-[3px] border border-current opacity-25" />
      {char}
    </span>
  );
}

export function ConfidenceBadge({
  value,
  compact = false,
  className,
}: {
  value: Confidence;
  compact?: boolean;
  className?: string;
}) {
  const meta = confidenceMeta[value];
  return (
    <span
      title={meta.description}
      className={cn(
        "inline-flex items-center gap-1.5 border px-1.5 py-0.5 text-[10.5px] leading-4 tracking-[0.06em] whitespace-nowrap",
        meta.className,
        className
      )}
    >
      <span
        className={cn(
          "h-[5px] w-[5px] shrink-0",
          meta.dot,
          value === "confirmed" && "rounded-full",
          value === "inferred" && "rotate-45",
          value === "disputed" && "rotate-45 rounded-[1px]",
          value === "supplement" && "rounded-[1px] opacity-80"
        )}
      />
      {compact ? meta.short : meta.label}
    </span>
  );
}

export function Eyebrow({
  children,
  className,
  noRule = false,
}: {
  children: ReactNode;
  className?: string;
  noRule?: boolean;
}) {
  return (
    <span className={cn("eyebrow", noRule && "no-rule", className)}>
      {children}
    </span>
  );
}

export function SectionHeading({
  index,
  en,
  title,
  description,
  action,
  className,
  id,
}: {
  index?: string;
  en?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div id={id} className={cn("mb-7 scroll-mt-28 md:mb-9", className)}>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2.5 flex items-center gap-3">
            {index && <span className="border border-gold/20 bg-gold/[0.045] px-1.5 py-0.5 font-latin text-[10px] tracking-[0.14em] text-gold/85">{index}</span>}
            {index && <span className="h-px w-6 bg-gradient-to-r from-gold/50 to-transparent" />}
            {en && <span className="micro-label">{en}</span>}
          </div>
          <h2 className="display-title relative pl-4 text-[24px] leading-[1.35] text-parchment md:text-[30px]">
            <span className="absolute bottom-1 left-0 top-1 w-[2px] bg-gradient-to-b from-cinnabar/85 via-gold/55 to-transparent" />
            {title}
          </h2>
        </div>
        {action && <div className="shrink-0 pb-1">{action}</div>}
      </div>
      {description && <p className="max-w-3xl text-[13px] leading-[2] text-parchment-3 md:text-[13.5px]">{description}</p>}
    </div>
  );
}

export function PageHeader({
  index,
  en,
  title,
  description,
  aside,
  meta,
  art,
  seal,
}: {
  index: string;
  en: string;
  title: string;
  description: string;
  aside?: ReactNode;
  meta?: ReactNode;
  art?: string;
  seal?: string;
}) {
  return (
    <header className="page-header-art relative border-b border-line pb-8 pt-8 md:pb-10 md:pt-10">
      {art && (
        <img
          src={art}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[46%] object-cover opacity-[0.14] [mask-image:linear-gradient(90deg,transparent,black_55%)] md:block"
        />
      )}
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] bg-gradient-to-l from-ink-950/20 to-ink-950/80 md:block" />
      <div className="pointer-events-none absolute -top-6 right-0 select-none font-display text-[110px] leading-none text-gold/[0.045] md:text-[170px]">
        {seal ?? title.slice(0, 1)}
      </div>
      <div className="pointer-events-none absolute bottom-4 left-0 hidden h-px w-16 bg-gradient-to-r from-gold/60 to-transparent sm:block" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <div className="mb-4 flex items-center gap-3">
            <span className="numeral text-[11px] tracking-[0.2em] text-gold/80">{index}</span>
            <span className="h-px w-6 bg-gold/40" />
            <span className="micro-label !text-gold/80">{en}</span>
          </div>
          <h1 className="display-title text-[30px] leading-[1.2] text-parchment md:text-[42px]">{title}</h1>
          <p className="mt-4 max-w-2xl text-[13.5px] leading-[2] text-parchment-3 md:text-[14.5px]">{description}</p>
          {meta && <div className="mt-5 flex flex-wrap items-center gap-2.5">{meta}</div>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </header>
  );
}

export function Divider({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/25 to-gold/30" />
      {label && <span className="micro-label text-gold/65">{label}</span>}
      <span className="diamond" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/25 to-gold/30" />
    </div>
  );
}

export function InfoNote({
  value = "disputed",
  title,
  children,
  className,
}: {
  value?: Confidence;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const isWarn = value === "disputed";
  return (
    <div
      className={cn(
        "relative border-l px-4 py-3.5",
        isWarn ? "border-cinnabar/70 bg-cinnabar/[0.055]" : "border-gold/55 bg-gold/[0.04]",
        className
      )}
    >
      <div className="mb-1.5 flex items-center gap-2">
        <Icon name={isWarn ? "alert" : "spark"} size={13} className={isWarn ? "text-cinnabar-2" : "text-gold"} />
        <span className={cn("text-[11px] tracking-[0.12em]", isWarn ? "text-cinnabar-2" : "text-gold")}>
          {title ?? (isWarn ? "考据警告" : "阅读提示")}
        </span>
      </div>
      <div className="text-[12.5px] leading-[1.85] text-parchment-3">{children}</div>
    </div>
  );
}

export function Tag({
  children,
  tone = "line",
  className,
}: {
  children: ReactNode;
  tone?: "line" | "gold" | "jade" | "cinnabar" | "slate";
  className?: string;
}) {
  const tones = {
    line: "border-line text-parchment-3",
    gold: "border-gold/30 bg-gold/[0.06] text-gold-2",
    jade: "border-jade/30 bg-jade/[0.06] text-jade-2",
    cinnabar: "border-cinnabar/30 bg-cinnabar/[0.06] text-cinnabar-2",
    slate: "border-ink-500 text-muted",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 border px-2 py-1 text-[10.5px] leading-4 tracking-[0.03em]", tones[tone], className)}>
      {children}
    </span>
  );
}

export function JumpTag({
  href,
  children,
  tone = "gold",
}: {
  href: string;
  children: ReactNode;
  tone?: "line" | "gold" | "jade" | "cinnabar" | "slate";
}) {
  const tones = {
    line: "border-line text-parchment-3 hover:border-gold/45 hover:text-parchment",
    gold: "border-gold/30 bg-gold/[0.06] text-gold-2 hover:border-gold/60 hover:bg-gold/[0.12]",
    jade: "border-jade/30 bg-jade/[0.06] text-jade-2 hover:border-jade/55 hover:bg-jade/[0.12]",
    cinnabar: "border-cinnabar/30 bg-cinnabar/[0.06] text-cinnabar-2 hover:border-cinnabar/55 hover:bg-cinnabar/[0.12]",
    slate: "border-ink-500 text-muted hover:border-gold/40 hover:text-parchment-2",
  };
  return (
    <a
      href={href}
      className={cn(
        "group/jump inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10.5px] leading-4 tracking-[0.03em] transition-all",
        tones[tone]
      )}
    >
      {children}
      <Icon name="arrow-up-right" size={10} className="opacity-45 transition-all group-hover/jump:-translate-y-px group-hover/jump:translate-x-px group-hover/jump:opacity-90" />
    </a>
  );
}

export function ScrollAreaTabs({
  items,
  active,
  onChange,
  className,
}: {
  items: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("scroll-x -mx-1 flex gap-1 px-1 pb-1", className)}>
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "chip shrink-0 border-transparent !bg-transparent px-3",
            active === item.id && "border-gold/55 !bg-gold/10 text-parchment"
          )}
          data-active={active === item.id}
        >
          {item.label}
          {item.count !== undefined && <span className="numeral ml-1 text-[10px] text-gold/70">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-[11.5px] tracking-[0.08em] text-gold-2 transition-colors hover:text-gold-2",
        className
      )}
    >
      {children}
      <Icon name="arrow-right" size={13} className="transition-transform group-hover:translate-x-1" />
    </a>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center gap-3 border border-dashed border-line px-6 py-10 text-center">
      <Icon name="compass" size={22} className="text-gold/50" />
      <p className="text-[12.5px] leading-7 text-muted">{children}</p>
    </div>
  );
}
