import { useEffect, useRef, type ReactNode, type CSSProperties } from "react";
import type { Verdict } from "../data/content";

export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article" | "figure";
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("is-in");
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const style: CSSProperties = { transitionDelay: `${delay}ms` };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp = Tag as any;
  return (
    <Comp ref={ref} className={`reveal ${className}`} style={style}>
      {children}
    </Comp>
  );
}

export function Section({
  id,
  num,
  kicker,
  title,
  jp,
  intro,
  children,
  className = "",
}: {
  id: string;
  num: string;
  kicker: string;
  title: string;
  jp?: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative mx-auto w-full max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 md:py-28 ${className}`}>
      <Reveal className="mb-10 md:mb-14">
        <div className="flex items-start gap-5 md:gap-8">
          <div className="hidden shrink-0 md:block">
            <span className="vertical text-sm tracking-[0.5em] text-gold/70">{kicker}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-baseline gap-3 text-xs tracking-[0.35em] text-gold/80 md:hidden">
              <span>{num}</span>
              <span>{kicker}</span>
            </div>
            <div className="flex items-baseline gap-4">
              <span className="hidden font-light text-5xl leading-none text-gold/40 md:block md:text-6xl">{num}</span>
              <h2 className="text-3xl font-semibold leading-tight tracking-wide text-sand sm:text-4xl md:text-5xl">
                {title}
              </h2>
            </div>
            {jp && <p className="prose-jp mt-3 text-sm tracking-[0.25em] text-fog">{jp}</p>}
            {intro && <div className="mt-6 max-w-3xl text-base leading-8 text-ash/90 md:text-[17px]">{intro}</div>}
          </div>
        </div>
        <div className="hairline mt-10" />
      </Reveal>
      {children}
    </section>
  );
}

export function VerdictBadge({ v }: { v: Verdict }) {
  const map: Record<Verdict, { t: string; c: string }> = {
    verified: { t: "已核实", c: "text-verdigris border-verdigris/40 bg-verdigris/10" },
    caution: { t: "有保留", c: "text-gold border-gold/40 bg-gold/10" },
    mine: { t: "推算/创作", c: "text-rose border-rose/40 bg-rose/10" },
  };
  const m = map[v];
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2 py-[2px] text-[11px] tracking-wider ${m.c}`}>
      {m.t}
    </span>
  );
}

export function Quote({ text, note, lang = "ja" }: { text: string; note?: string; lang?: string }) {
  return (
    <blockquote className="relative my-6 border-l border-gold/50 pl-5">
      <p lang={lang} className="prose-jp text-[15px] leading-8 text-sand/95 md:text-base">
        {text}
      </p>
      {note && <footer className="mt-2 text-sm leading-7 text-fog">{note}</footer>}
    </blockquote>
  );
}

export function Pill({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "rose" | "fog" | "verd" }) {
  const c = {
    gold: "border-gold/40 text-gold bg-gold/10",
    rose: "border-rose/40 text-rose bg-rose/10",
    fog: "border-fog/40 text-ash bg-white/5",
    verd: "border-verdigris/40 text-verdigris bg-verdigris/10",
  }[tone];
  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs tracking-widest ${c}`}>{children}</span>;
}
