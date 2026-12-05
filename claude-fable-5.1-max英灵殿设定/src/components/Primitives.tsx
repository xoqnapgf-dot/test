import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** 卷头：卷次 + 标题 + 题记 */
export function SectionHeader({
  num,
  title,
  note,
  dark,
}: {
  num: string;
  title: string;
  note?: string;
  dark?: boolean;
}) {
  return (
    <header className="mb-10 md:mb-14">
      <div className="flex items-center gap-4">
        <span
          className={cn(
            "display shrink-0 text-[0.8rem] tracking-[0.45em] px-2 py-0.5 border",
            dark ? "text-[#e4b9a9] border-[#e4b9a9]/50" : "text-zhu border-zhu/60"
          )}
        >
          {num}
        </span>
        <div className={cn("hairline flex-1", dark && "opacity-40")} />
      </div>
      <h2 className="display mt-5 text-[2.4rem] leading-[1.1] md:text-[3rem]">{title}</h2>
      {note && (
        <p className={cn("mt-3 max-w-[40rem] text-[0.98rem] leading-relaxed", dark ? "text-[#bfb6a6]" : "text-ink-3")}>
          {note}
        </p>
      )}
    </header>
  );
}

/** 一个卷 */
export function Section({
  id,
  className,
  children,
  dark,
}: {
  id: string;
  className?: string;
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <section
      id={id}
      data-section={id}
      className={cn("relative scroll-mt-20 px-5 py-16 sm:px-8 md:px-12 md:py-24", dark && "paper-dark", className)}
    >
      {children}
    </section>
  );
}

/** 简：引言 */
export function Slip({
  children,
  className,
  vertical,
  tone = "ink",
}: {
  children: ReactNode;
  className?: string;
  vertical?: boolean;
  tone?: "ink" | "zhu";
}) {
  if (vertical) {
    return (
      <div
        className={cn(
          "slip slip-grain slip-cord vertical display inline-block px-2 py-7 text-[1.05rem] leading-[1.25]",
          tone === "zhu" ? "text-zhu" : "text-ink",
          className
        )}
        aria-label="引言"
      >
        {children}
      </div>
    );
  }
  return (
    <blockquote
      className={cn(
        "slip slip-grain relative my-6 px-5 py-3 display text-[1.08rem] leading-[1.7]",
        tone === "zhu" ? "text-zhu" : "text-ink",
        className
      )}
    >
      <span
        aria-hidden
        className="absolute left-0 top-1/2 h-[3px] w-full -translate-y-1/2 opacity-0"
      />
      <span className="absolute -left-px top-0 h-full w-[3px] bg-[#6d5232]/80" aria-hidden />
      {children}
    </blockquote>
  );
}

/** 词条式的 k/v 行 */
export function KV({
  items,
  className,
  kClass,
}: {
  items: { k: string; v: string }[];
  className?: string;
  kClass?: string;
}) {
  return (
    <dl className={cn("divide-y divide-ink/15 border-y border-ink/25", className)}>
      {items.map((it) => (
        <div key={it.k} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-5">
          <dt className={cn("display text-[1.02rem] tracking-[0.12em] text-ink-2", kClass)}>{it.k}</dt>
          <dd className="m-0 text-[0.98rem] leading-[1.85]">{it.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 小标题 */
export function Sub({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={cn("display mt-14 mb-5 flex items-center gap-3 text-[1.45rem] leading-tight", className)}>
      <span className="inline-block h-[1.1em] w-[3px] bg-zhu" aria-hidden />
      {children}
    </h3>
  );
}

/** 列表记号：刀口 */
export function Notch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" className={cn("inline-block shrink-0", className)} aria-hidden>
      <path d="M2 11 L9 3 L14 3 L7 12 Z" fill="currentColor" />
    </svg>
  );
}
