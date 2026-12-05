import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { Icon } from "./Icon";

export function ImageBanner({
  src,
  alt,
  eyebrow,
  title,
  description,
  children,
  className,
  imageClassName,
  align = "left",
}: {
  src: string;
  alt: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
  imageClassName?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("relative overflow-hidden border border-line bg-ink-900", className)}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn("absolute inset-0 h-full w-full object-cover opacity-85", imageClassName)}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/78 to-ink-950/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
      <div
        className={cn(
          "relative z-10 flex min-h-[220px] flex-col justify-center px-5 py-8 sm:min-h-[260px] sm:px-8 md:px-10",
          align === "center" && "items-center text-center"
        )}
      >
        {eyebrow && (
          <div className={cn("flex items-center gap-2.5", align === "center" && "justify-center")}>
            <span className="h-px w-5 bg-gold/60" />
            <span className="micro-label !text-gold/85">{eyebrow}</span>
          </div>
        )}
        {title && <p className="mt-3 max-w-2xl display-title text-[23px] leading-[1.5] text-parchment sm:text-[28px]">{title}</p>}
        {description && <p className="mt-2.5 max-w-xl text-[11.5px] leading-[1.95] text-parchment-3">{description}</p>}
        {children && <div className={cn("mt-4 flex flex-wrap gap-2", align === "center" && "justify-center")}>{children}</div>}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-3">
        <span className="font-latin text-[8px] tracking-[0.22em] text-parchment/35">TIANXIAN ARCHIVE</span>
        <span className="font-latin text-[8px] tracking-[0.22em] text-gold/50">龍符</span>
      </div>
    </div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [visible, setVisible] = useState(false);
  const [node, setNode] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return (
    <div
      ref={setNode}
      className={cn("transition-[opacity,transform] duration-700 ease-out", visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function VisualFigure({
  src,
  alt,
  caption,
  index,
  className,
  aspect = "aspect-[16/10]",
  children,
}: {
  src: string;
  alt: string;
  caption?: string;
  index?: string;
  className?: string;
  aspect?: string;
  children?: React.ReactNode;
}) {
  return (
    <figure className={cn("group relative overflow-hidden border border-line bg-ink-850", className)}>
      <div className={cn("relative overflow-hidden", aspect)}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover opacity-85 transition duration-[900ms] ease-out group-hover:scale-[1.035] group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/95 via-ink-950/15 to-transparent" />
        {index && (
          <span className="absolute left-3 top-3 border border-gold/25 bg-ink-950/55 px-1.5 py-1 font-latin text-[8px] tracking-[0.18em] text-gold-2 backdrop-blur-sm">
            {index}
          </span>
        )}
        {children}
        {caption && (
          <figcaption className="absolute inset-x-0 bottom-0 p-3.5">
            <p className="text-[11px] leading-[1.7] text-parchment-2">{caption}</p>
          </figcaption>
        )}
      </div>
    </figure>
  );
}

export function MiniStat({
  label,
  value,
  hint,
  tone = "gold",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "gold" | "jade" | "cinnabar" | "slate";
}) {
  const tones = {
    gold: "text-gold-2 border-gold/20",
    jade: "text-jade-2 border-jade/20",
    cinnabar: "text-cinnabar-2 border-cinnabar/25",
    slate: "text-parchment-2 border-ink-500",
  };
  return (
    <div className={cn("border bg-ink-900/45 p-3.5", tones[tone])}>
      <p className="text-[8.5px] tracking-[0.1em] text-faint">{label}</p>
      <p className={cn("numeral mt-1.5 text-[22px] leading-none", tones[tone].split(" ")[0])}>{value}</p>
      {hint && <p className="mt-1.5 text-[9px] leading-[1.6] text-faint">{hint}</p>}
    </div>
  );
}

export function ScopeNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2 border border-line bg-ink-900/35 px-3.5 py-2.5 text-[10px] leading-[1.8] text-faint", className)}>
      <Icon name="filter" size={12} className="mt-0.5 shrink-0 text-gold/55" />
      <span>{children}</span>
    </div>
  );
}


export interface PageTabItem {
  id: string;
  label: string;
  en?: string;
  count?: string;
}

export function PageTabs({
  items,
  active,
  onChange,
  right,
}: {
  items: PageTabItem[];
  active: string;
  onChange: (id: string) => void;
  right?: React.ReactNode;
}) {
  return (
    <div className="page-wrap">
      <div className="flex items-center gap-3 py-1.5">
        <div
          role="tablist"
          aria-label="页面分区"
          className="scroll-x flex min-w-0 flex-1 items-center gap-1"
        >
          {items.map((item) => {
            const selected = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onChange(item.id)}
                className={cn(
                  "group relative flex shrink-0 items-center gap-2 border px-3 py-2 text-[11.5px] transition-all sm:gap-2.5 sm:px-4 sm:py-2.5",
                  selected
                    ? "border-gold/35 bg-gradient-to-b from-gold/[0.1] to-gold/[0.025] text-parchment shadow-[inset_0_1px_0_rgba(228,205,153,0.16)]"
                    : "border-transparent text-faint hover:border-line hover:bg-parchment/[0.025] hover:text-parchment-3"
                )}
              >
                {item.count && (
                  <span
                    className={cn(
                      "numeral flex h-4 min-w-4 items-center justify-center border px-1 text-[8px] leading-none",
                      selected ? "border-gold/40 text-gold-2" : "border-ink-600 text-faint"
                    )}
                  >
                    {item.count}
                  </span>
                )}
                <span className="whitespace-nowrap">{item.label}</span>
                {item.en && (
                  <span className={cn("hidden font-latin text-[7.5px] tracking-[0.14em] xl:inline", selected ? "text-gold/65" : "text-faint/60")}>
                    {item.en}
                  </span>
                )}
                <span
                  className={cn(
                    "absolute -bottom-px left-1/2 h-px -translate-x-1/2 bg-gradient-to-r from-transparent via-cinnabar to-transparent transition-all",
                    selected ? "w-full opacity-100" : "w-0 opacity-0"
                  )}
                />
              </button>
            );
          })}
        </div>
        {right && <div className="hidden shrink-0 items-center gap-2 lg:flex">{right}</div>}
      </div>
    </div>
  );
}
