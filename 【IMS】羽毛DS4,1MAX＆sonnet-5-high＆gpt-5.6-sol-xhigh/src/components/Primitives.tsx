import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { Icon } from "./Icons";

/** Adds a gentle in-view reveal to any block. No dependency, fails open. */
export function Reveal({
  children,
  delay = 0,
  as: As = "div",
  className,
}: {
  children: ReactNode;
  delay?: number;
  as?: "div" | "section" | "article" | "li" | "figure" | "header";
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add("in");
            io.unobserve(el);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    // @ts-expect-error polymorphic element ref
    <As ref={ref} className={cn("reveal", className)} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </As>
  );
}

export function SectionHead({
  num,
  eyebrow,
  title,
  sub,
  aside,
  asideLabel,
}: {
  num: string;
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  aside?: ReactNode;
  asideLabel?: string;
}) {
  return (
    <header className="section-head">
      <div className="section-no" aria-hidden="true">
        {num}
        <span>SEC.</span>
      </div>
      <div className="section-titlewrap">
        <div className="section-eyebrow">{eyebrow}</div>
        <h2 className="section-title">{title}</h2>
        {sub ? <p className="section-sub">{sub}</p> : null}
      </div>
      {aside ? (
        <div className="section-aside">
          {asideLabel ? <div>{asideLabel}</div> : null}
          <b>{aside}</b>
        </div>
      ) : null}
    </header>
  );
}

export function Corners() {
  return (
    <>
      <span className="corner tl" />
      <span className="corner tr" />
      <span className="corner bl" />
      <span className="corner br" />
    </>
  );
}

export function Stamp({
  children,
  small,
  className,
  rotate,
}: {
  children: ReactNode;
  small?: ReactNode;
  className?: string;
  rotate?: number;
}) {
  return (
    <span className={cn("stamp", className)} style={rotate !== undefined ? { transform: `rotate(${rotate}deg)` } : undefined}>
      {children}
      {small ? <small>{small}</small> : null}
    </span>
  );
}

export function Barcode({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={className}>
      <div className="barcode" aria-hidden="true" />
      {label ? (
        <div className="mono" style={{ fontSize: 6, letterSpacing: ".12em", color: "var(--subtle)", marginTop: 3 }}>
          {label}
        </div>
      ) : null}
    </div>
  );
}

export function Redacted({ w = 46, label = "已脱敏" }: { w?: number; label?: string }) {
  return (
    <span className="redacted" style={{ width: `${w}px` }} role="img" aria-label={label}>
      {label}
    </span>
  );
}

export function Figure({
  src,
  alt,
  plate,
  title,
  meta,
  caption,
  aspect = "4 / 3",
  fit = "cover",
  className,
  children,
}: {
  src: string;
  alt: string;
  plate: string;
  title: string;
  meta?: string;
  caption: ReactNode;
  aspect?: string;
  fit?: "cover" | "contain";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <figure className={cn("image-plate", className)}>
      <Corners />
      <div className="plate-topline mono">
        <span>{plate}</span>
        <span>{meta ?? title}</span>
      </div>
      <div className="plate-inner" style={{ aspectRatio: aspect }}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{ objectFit: fit }}
        />
        <span className="plate-label">{title}</span>
        {children}
      </div>
      <figcaption className="caption">
        <b>{plate}</b>
        <span className="c-line" />
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}

export function KeyValueRows({
  rows,
  compact,
}: {
  rows: { k: string; v: ReactNode; n?: string }[];
  compact?: boolean;
}) {
  return (
    <dl className={cn("kv", compact && "compact")}>
      {rows.map((row) => (
        <div key={row.k} className="kv-row">
          <dt>{row.k}</dt>
          <dd>
            {row.v}
            {row.n ? <small>{row.n}</small> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Tag({
  children,
  tone,
  className,
}: {
  children: ReactNode;
  tone?: "signal" | "dark" | "green";
  className?: string;
}) {
  return <span className={cn("tag", tone, className)}>{children}</span>;
}

export function Dot({ tone = "ok" }: { tone?: "ok" | "warn" | "bad" }) {
  return <span className={cn("status-dot", tone !== "ok" && tone)} aria-hidden="true" />;
}

export function Meter({ value, max = 100, tone }: { value: number; max?: number; tone?: "ink" | "signal" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <span className="meter" aria-hidden="true">
      <i style={{ width: `${pct}%`, background: tone === "signal" ? "var(--signal)" : undefined }} />
    </span>
  );
}

export function Note({
  label = "边注",
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <div className="note">
      <div className="note-label">{label}</div>
      <div>{children}</div>
    </div>
  );
}

export function Spoiler({
  label,
  count = 1,
}: {
  label: string;
  count?: number;
}) {
  return (
    <span className="mono" style={{ fontSize: 8, letterSpacing: ".05em", color: "var(--subtle)" }}>
      {label} · <Redacted w={count * 24} />
    </span>
  );
}

export function ArrowLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {children}
      <Icon name="right" size={12} />
    </span>
  );
}
