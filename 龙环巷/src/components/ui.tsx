import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/* ---------------- Section header ---------------- */
export function SectionHeader({
  index,
  eyebrow,
  title,
  desc,
  align = "left",
  dark = false,
}: {
  index: string;
  eyebrow: string;
  title: string;
  desc?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}
    >
      <div className={cn("flex items-center gap-3 font-mono text-[11px] tracking-[0.3em] uppercase", dark ? "text-paper-3/70" : "text-muted", align === "center" && "justify-center")}>
        <span className={cn("inline-block h-px w-8", dark ? "bg-paper-3/40" : "bg-line")} />
        <span className="text-seal">{index}</span>
        <span>{eyebrow}</span>
      </div>
      <h2 className={cn("mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight text-balance md:text-5xl", dark ? "text-paper" : "text-ink")}>{title}</h2>
      {desc && <p className={cn("mt-4 max-w-2xl text-[15px] leading-relaxed", dark ? "text-paper-3/80" : "text-ink-2", align === "center" && "mx-auto")}>{desc}</p>}
    </motion.div>
  );
}

/* ---------------- Segmented control ---------------- */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  id,
  size = "md",
}: {
  options: { value: T; label: ReactNode; icon?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  id: string;
  size?: "sm" | "md";
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-line/80 bg-paper/80 p-1 shadow-sm backdrop-blur">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              "relative flex items-center gap-1.5 rounded-full font-medium transition-colors",
              size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-[13px]",
              active ? "text-paper" : "text-ink-2 hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-full bg-ink shadow"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {o.icon}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Toggle chip ---------------- */
export function ToggleChip({
  on,
  onChange,
  icon,
  children,
  size = "md",
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  icon?: ReactNode;
  children: ReactNode;
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium shadow-sm backdrop-blur transition-all",
        size === "sm" ? "px-3 py-1 text-xs" : "px-3.5 py-1.5 text-[13px]",
        on ? "border-seal/60 bg-seal/10 text-seal" : "border-line/80 bg-paper/80 text-ink-2 hover:border-ink/30 hover:text-ink"
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full transition-colors", on ? "bg-seal" : "bg-line")} />
      {icon}
      {children}
    </button>
  );
}

/* ---------------- Seal (印章) ---------------- */
export function Seal({ text, className, size = 64 }: { text: string; className?: string; size?: number }) {
  return (
    <div
      className={cn("seal flex items-center justify-center select-none", className)}
      style={{ width: size, height: size, fontSize: size * 0.34, lineHeight: 1 }}
    >
      <span className="grid grid-cols-2 gap-x-[0.15em] gap-y-[0.05em] font-bold tracking-tighter">
        {text.split("").map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </span>
    </div>
  );
}

/* ---------------- Stat ---------------- */
export function Stat({ value, unit, label }: { value: ReactNode; unit?: string; label: string }) {
  return (
    <div className="flex flex-col">
      <div className="font-serif text-3xl font-semibold leading-none text-ink md:text-4xl">
        {value}
        {unit && <span className="ml-1 text-base font-normal text-muted">{unit}</span>}
      </div>
      <div className="mt-2 text-xs tracking-wider text-muted">{label}</div>
    </div>
  );
}

/* ---------------- Keycap-ish hint ---------------- */
export function Hint({ children }: { children: ReactNode }) {
  return <span className="rounded border border-line bg-paper px-1.5 py-0.5 font-mono text-[10px] text-muted">{children}</span>;
}
