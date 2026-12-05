import type { ReactNode, CSSProperties } from "react";
import { useInView } from "../lib/hooks";
import type { ChapterMeta } from "../lib/chapters";
import { Rich, type Mark } from "./Rich";

export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "figure" | "p" | "blockquote";
  style?: CSSProperties;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const T = Tag as "div";
  return (
    <T ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ ["--d" as string]: `${delay}ms`, ...style }}>
      {children}
    </T>
  );
}

export function ChapterHeader({ meta }: { meta: ChapterMeta }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`relative mx-auto max-w-[1100px] px-5 pb-10 pt-28 sm:px-8 sm:pb-14 sm:pt-40 ${inView ? "in" : ""}`}>
      {/* 巨大的章节数字 */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-12 -translate-x-1/2 select-none font-brush leading-none text-ink opacity-[0.05] transition-all duration-[1600ms] sm:top-16"
        style={{
          fontSize: "clamp(10rem, 34vw, 22rem)",
          transform: inView ? "translateY(0)" : "translateY(40px)",
        }}
      >
        {meta.num}
      </div>
      <div className="relative flex flex-col items-center text-center">
        <div className={`reveal ${inView ? "in" : ""} flex items-center gap-3`}>
          <span className="h-px w-10 bg-accent opacity-70" />
          <span className="font-mono text-[10.5px] uppercase tracking-[0.36em] text-accent">
            {meta.roman === "0" ? "Prologue" : `Chapter ${meta.roman}`} · {meta.kicker}
          </span>
          <span className="h-px w-10 bg-accent opacity-70" />
        </div>
        <h2
          className={`reveal ${inView ? "in" : ""} mt-5 font-serif font-bold tracking-[0.12em] text-ink`}
          style={{ ["--d" as string]: "120ms", fontSize: "clamp(1.9rem, 5.6vw, 3.6rem)", lineHeight: 1.25 }}
        >
          <span className="mr-3 font-brush font-normal text-accent" style={{ textShadow: "var(--glow)" }}>
            {meta.num}
          </span>
          {meta.title}
        </h2>
        <p
          className={`reveal ${inView ? "in" : ""} mt-3 font-latin text-lg italic text-mute sm:text-xl`}
          style={{ ["--d" as string]: "220ms" }}
        >
          {meta.en}
        </p>
        <svg viewBox="0 0 240 16" className="mt-6 h-4 w-48 text-accent" aria-hidden>
          <path
            d="M2 8 C 40 2, 80 14, 120 8 S 200 2, 238 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="draw"
            style={{ ["--len" as string]: 260, ["--d" as string]: "350ms" }}
          />
        </svg>
      </div>
    </div>
  );
}

export function Plate({
  src,
  alt,
  label,
  caption,
  ratio,
  className = "",
  wide = false,
}: {
  src: string;
  alt: string;
  label: string;
  caption: string;
  ratio: string;
  className?: string;
  wide?: boolean;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.12 });
  return (
    <figure
      ref={ref}
      className={`reveal ${inView ? "in" : ""} mx-auto ${wide ? "max-w-[1180px]" : "max-w-[860px]"} px-4 sm:px-8 ${className}`}
    >
      <div className="plate-frame relative overflow-hidden rounded-[4px]" style={{ aspectRatio: ratio }}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="plate-img h-full w-full object-cover transition-transform duration-[2400ms] ease-out"
          style={{ transform: inView ? "scale(1)" : "scale(1.06)" }}
        />
        {/* 边缘融入背景 */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 58%, var(--bg) 100%)",
            opacity: 0.6,
          }}
        />
      </div>
      <figcaption className="mt-4 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">{label}</span>
        <span className="font-serif text-[13px] tracking-wider text-mute">{caption}</span>
      </figcaption>
    </figure>
  );
}

export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`prose-cn mx-auto max-w-[42em] px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Para({
  text,
  marks,
  onTerm,
  drop = false,
  className = "",
}: {
  text: string;
  marks?: Mark[];
  onTerm?: (id: string) => void;
  drop?: boolean;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLParagraphElement>({ threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
  return (
    <p
      ref={ref}
      data-orig
      className={`reveal ${inView ? "in" : ""} ${drop ? "dropcap no-indent" : ""} ${className}`}
      style={{ marginTop: undefined }}
    >
      <Rich text={text} marks={marks} onTerm={onTerm} />
    </p>
  );
}

function splitAfterComma(t: string): string[] {
  const i = t.indexOf("，");
  return i < 0 ? [t] : [t.slice(0, i + 1), t.slice(i + 1)];
}

/** 原文中的格言句，以大字呈现（文字不改） */
export function Maxim({ text, size = "lg" }: { text: string; size?: "lg" | "xl" }) {
  const { ref, inView } = useInView<HTMLParagraphElement>();
  return (
    <blockquote className="mx-auto max-w-[1000px] px-5 py-6 text-center sm:px-8">
      <p
        ref={ref}
        data-orig
        className={`reveal ${inView ? "in" : ""} font-brush leading-[1.25] text-ink`}
        style={{
          fontSize: size === "xl" ? "clamp(2.1rem, 7.6vw, 5.4rem)" : "clamp(1.9rem, 6.4vw, 4.4rem)",
          textShadow: "var(--glow)",
          textWrap: "balance",
        }}
      >
        {splitAfterComma(text).map((part, i) => (
          <span key={i} className="inline-block">
            {part}
          </span>
        ))}
      </p>
    </blockquote>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-accent">{children}</p>;
}

export function Figure({ children, className = "", label, title }: { children: ReactNode; className?: string; label: string; title: string }) {
  return (
    <Reveal className={`mx-auto my-14 max-w-[980px] px-4 sm:my-20 sm:px-8 ${className}`}>
      <div className="panel ruled relative overflow-hidden p-5 sm:p-9">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-4 sm:mb-8">
          <Kicker>{label}</Kicker>
          <h4 className="font-serif text-[calc(1.05rem*var(--read-scale))] font-bold tracking-[0.1em] text-ink sm:text-[calc(1.2rem*var(--read-scale))]">
            {title}
          </h4>
        </div>
        {children}
      </div>
    </Reveal>
  );
}
