import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article" | "li";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={cn("reveal", shown && "is-visible", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M4 12 12 4M5.2 4H12v6.8" strokeLinecap="square" />
    </svg>
  );
}

export function ArrowDown({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M8 2v11M3.6 8.8 8 13.2l4.4-4.4" strokeLinecap="square" />
    </svg>
  );
}

export function SectionHead({
  index,
  eyebrow,
  title,
  lead,
  className,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("section-head", className)}>
      <div className="section-head__rail">
        <span className="section-index">{index}</span>
        <span className="label">{eyebrow}</span>
      </div>
      <div className="section-head__body">
        <h2 className="section-title">{title}</h2>
        {lead ? <p className="section-lead">{lead}</p> : null}
      </div>
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
  href,
  variant = "outline",
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "solid" | "outline" | "ghost";
  className?: string;
}) {
  const classes = cn("action-button", `action-button--${variant}`, className);
  if (href) {
    return (
      <a href={href} className={classes}>
        <span>{children}</span>
        <ArrowUpRight className="action-button__icon" />
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes}>
      <span>{children}</span>
      <ArrowUpRight className="action-button__icon" />
    </button>
  );
}

export function DotMeter({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="dot-meter" aria-label={`${value} / ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <i key={i} className={i < value ? "is-on" : ""} />
      ))}
    </span>
  );
}

export function VerdictTag({ children, tone = "red" }: { children: ReactNode; tone?: "red" | "quiet" }) {
  return <span className={cn("verdict-tag", `verdict-tag--${tone}`)}>{children}</span>;
}
