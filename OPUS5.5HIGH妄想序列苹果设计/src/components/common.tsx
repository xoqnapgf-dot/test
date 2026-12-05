import { useEffect, useRef, type ReactNode } from "react";

export function useReveal<T extends HTMLElement>(threshold = 0.18) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = el.classList.contains("reveal") ? [el] : Array.from(el.querySelectorAll<HTMLElement>(".reveal"));
    const io = new IntersectionObserver(
      (ents) => {
        ents.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

export function SectionHead({ index, en, title, sub, align = "left" }: { index: string; en: string; title: ReactNode; sub?: ReactNode; align?: "left" | "center" }) {
  return (
    <header className={`reveal mb-10 md:mb-14 ${align === "center" ? "text-center mx-auto" : ""} max-w-3xl`}>
      <div className={`flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
        <span className="t-mono text-[11px] text-[var(--ink-3)]">{index}</span>
        <span className="h-px w-8 bg-[var(--line)]" />
        <span className="t-kicker">{en}</span>
      </div>
      <h2 className="t-serif mt-4 text-[40px] leading-[1.08] md:text-[64px] font-semibold tracking-tight [text-wrap:balance]">{title}</h2>
      {sub && <p className="mt-5 text-[15px] md:text-[17px] leading-relaxed text-[var(--ink-2)]">{sub}</p>}
    </header>
  );
}

export function Tag({ kind }: { kind: "real" | "fiction" | "mixed" }) {
  const map = {
    real: { t: "真实数学", c: "bg-emerald-300/15 text-emerald-200 ring-emerald-200/25" },
    fiction: { t: "原作设定", c: "bg-fuchsia-300/15 text-fuchsia-200 ring-fuchsia-200/25" },
    mixed: { t: "概念借用", c: "bg-amber-300/15 text-amber-100 ring-amber-200/25" },
  }[kind];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] ring-1 ${map.c}`}>{map.t}</span>;
}

export const cnum = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
