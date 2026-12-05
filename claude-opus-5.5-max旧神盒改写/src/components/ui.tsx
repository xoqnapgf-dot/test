import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 12" fill="none" className={cn("h-2.5 w-5", className)} aria-hidden="true">
      <path d="M0 6h22M17 1l5 5-5 5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function Diamond({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 10" className={cn("h-2 w-2", className)} aria-hidden="true">
      <path d="M5 0L10 5 5 10 0 5Z" fill="currentColor" />
    </svg>
  );
}

export function NoTopBox({ className = "", stroke = "currentColor" }: { className?: string; stroke?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M9 24v31h46V24" stroke={stroke} strokeWidth="1.2" />
      <path d="M9 24l8-12h30l8 12" stroke={stroke} strokeWidth="1.2" />
      <path d="M9 24h46" stroke={stroke} strokeWidth="1.2" />
      <path d="M17 12l7 12M47 12l-7 12" stroke={stroke} strokeWidth="0.8" opacity="0.6" />
      <path d="M13 6h38" stroke={stroke} strokeWidth="0.8" strokeDasharray="3 5" className="no-top-line" />
      <path d="M27 39h10" stroke={stroke} strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
}

export function SectionHead({
  index,
  kicker,
  title,
  lede,
  aside,
  dark = false,
  className = "",
}: {
  index: string;
  kicker: string;
  title: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-7 md:grid-cols-12 md:gap-8", className)}>
      <div className="md:col-span-3 lg:col-span-2">
        <div className={cn("folio flex items-center gap-3", dark ? "text-[var(--copper-light)]" : "text-[var(--copper)]")}>
          <span>{index}</span>
          <span className={cn("h-px w-7", dark ? "bg-[rgba(242,236,223,.3)]" : "bg-[var(--line-strong)]")} />
          <span className={cn("tracking-[0.14em]", dark ? "text-[var(--muted-dark)]" : "text-[var(--muted)]")}>{kicker}</span>
        </div>
      </div>
      <div className="md:col-span-9 lg:col-span-7">
        <h2 className="section-title max-w-[18ch]">{title}</h2>
        {lede ? <div className="lede mt-5 max-w-[64ch]">{lede}</div> : null}
      </div>
      {aside ? <div className="md:col-span-9 md:col-start-4 lg:col-span-3 lg:col-start-10 lg:pt-2">{aside}</div> : null}
    </div>
  );
}

export function Seal({ char, tone = "copper", size = "md" }: { char: string; tone?: "copper" | "moss" | "vermilion" | "cream"; size?: "sm" | "md" | "lg" }) {
  const tones = {
    copper: "border-[var(--copper)] text-[var(--copper)] bg-[rgba(131,86,47,.06)]",
    moss: "border-[var(--moss)] text-[var(--moss)] bg-[rgba(77,97,80,.07)]",
    vermilion: "border-[var(--vermilion)] text-[var(--vermilion)] bg-[rgba(158,69,49,.06)]",
    cream: "border-[rgba(242,236,223,.5)] text-[var(--cream)] bg-[rgba(242,236,223,.05)]",
  };
  const sizes = { sm: "h-9 w-9 text-lg", md: "h-14 w-14 text-2xl", lg: "h-24 w-24 text-4xl md:h-28 md:w-28 md:text-5xl" };
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center border font-bold leading-none",
        tones[tone],
        sizes[size],
      )}
      aria-hidden="true"
    >
      {char}
    </span>
  );
}

export function Field({ label, children, dark = false }: { label: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className={cn("border-t pt-3", dark ? "border-[rgba(242,236,223,.16)]" : "border-[var(--line)]")}>
      <div className={cn("small-caps mb-1.5", dark ? "text-[var(--copper-light)]" : "text-[var(--copper)]")}>{label}</div>
      <div className={cn("text-[0.9rem] leading-[1.9]", dark ? "text-[rgba(242,236,223,.82)]" : "text-[var(--ink)]")}>{children}</div>
    </div>
  );
}
