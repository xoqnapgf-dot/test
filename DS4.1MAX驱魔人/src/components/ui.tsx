import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/cn";

export function usd(n: number, digits = 0): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })}`;
}

export function m(n: number, digits = 0): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })}M`;
}

export function b(n: number): string {
  const digits = n >= 1000 ? 3 : 2;
  return `$${(n / 1000).toFixed(digits)}B`;
}

export function pct(n: number, digits = 1): string {
  return `${n.toFixed(digits)}%`;
}

export function SectionHeader({
  index,
  kicker,
  title,
  lead,
}: {
  index: string;
  kicker: string;
  title: ReactNode;
  lead: ReactNode;
}) {
  return (
    <div className="section-head">
      <div>
        <div className="section-kicker">
          <span>{index}</span>
          {kicker}
        </div>
        <h2 className="section-title">{title}</h2>
      </div>
      <div className="section-lead">{lead}</div>
    </div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          el.classList.add("in");
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -6% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal=""
      className={className}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}

export function ArrowLink({
  children,
  href,
  onClick,
  className,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
}) {
  const content = (
    <>
      <span>{children}</span>
      <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden />
    </>
  );
  if (href) {
    return (
      <a
        href={href}
        className={cn(
          "inline-flex items-center gap-1.5 border-b border-[var(--line)] pb-1 text-[11px] text-[var(--bone-dim)] transition-colors hover:border-[var(--gilt)] hover:text-[var(--gilt)]",
          className
        )}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 border-b border-[var(--line)] pb-1 text-[11px] text-[var(--bone-dim)] transition-colors hover:border-[var(--gilt)] hover:text-[var(--gilt)]",
        className
      )}
    >
      {content}
    </button>
  );
}

export function MiniStat({
  value,
  label,
  note,
  className,
}: {
  value: ReactNode;
  label: string;
  note?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      {note ? <p className="metric-note">{note}</p> : null}
    </div>
  );
}

export function Notice({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "red" | "green" }) {
  const color =
    tone === "red"
      ? "border-l-[var(--red)]"
      : tone === "green"
        ? "border-l-[var(--celadon)]"
        : "border-l-[var(--gilt)]";
  return (
    <div className={cn("border-l bg-white/[0.018] px-4 py-3 text-[11px] leading-[1.9] text-[var(--bone-dim)]", color)}>
      {children}
    </div>
  );
}
