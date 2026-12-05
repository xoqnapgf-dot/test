import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Paragraph with the essay's base typography. */
export function P({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("mb-6 text-pretty text-[17px] leading-[2.05] text-ink/85", className)}>{children}</p>
  );
}

/** Larger opening paragraph of a section. */
export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("mb-7 text-pretty text-[19px] leading-[2] text-ink/95", className)}>{children}</p>
  );
}

/** Block pull-quote from the source manuscript. */
export function Quote({ children, source, className }: { children: ReactNode; source?: string; className?: string }) {
  return (
    <figure
      className={cn(
        "reveal my-8 border-l-2 border-blood/80 pl-6 py-1",
        className,
      )}
    >
      <blockquote className="text-pretty text-[20px] leading-[1.9] text-ink">
        <span className="text-blood">「</span>
        {children}
        <span className="text-blood">」</span>
      </blockquote>
      {source && (
        <figcaption className="mt-3 font-mono text-[12px] tracking-wider text-ink-faint">
          —— {source}
        </figcaption>
      )}
    </figure>
  );
}

/** Small annotation chip, e.g. 【我的解读】 */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "mx-1 inline-block translate-y-[-1px] whitespace-nowrap rounded-sm border border-blood/40 bg-blood/10 px-1.5 py-px align-middle font-mono text-[12px] leading-relaxed tracking-wide text-blood",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Section shell: big outlined numeral + kicker + title + hairline. */
export function Section({
  id,
  num,
  kicker,
  title,
  children,
}: {
  id: string;
  num: string;
  kicker: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="relative pb-24 pt-16 md:pt-24">
      <div className="pointer-events-none absolute -top-2 right-0 select-none font-brush text-[7rem] leading-none num-outline md:text-[10rem]" aria-hidden>
        {num}
      </div>
      <header className="reveal relative mb-10 md:mb-14">
        <p className="mb-3 font-mono text-[12px] uppercase tracking-[0.35em] text-blood">{kicker}</p>
        <h2 className="max-w-[16em] text-balance text-[clamp(1.7rem,3.4vw,2.5rem)] font-bold leading-[1.35] text-ink">
          {title}
        </h2>
        <div className="hairline mt-6 h-px w-full border-t" />
      </header>
      {children}
    </section>
  );
}

/** Reveal wrapper: animation class is applied by a global observer in App. */
export function Reveal({
  children,
  className,
  delay,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div className={cn("reveal", className)} style={delay ? { ["--reveal-delay" as string]: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}
