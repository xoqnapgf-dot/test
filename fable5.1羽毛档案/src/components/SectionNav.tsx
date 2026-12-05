import { useEffect, useState } from "react";
import { SECTIONS } from "../data/archive";
import { cn } from "../utils/cn";

export default function SectionNav() {
  const [active, setActive] = useState("hero");
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav className="fixed left-5 top-1/2 -translate-y-1/2 z-[52] hidden xl:block" aria-label="章节">
      <ol className="space-y-3">
        {SECTIONS.map((s) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <a href={`#${s.id}`} className="group flex items-center gap-3">
                <span className={cn("block h-px transition-all duration-500", on ? "w-7 bg-white" : "w-3 bg-white/25 group-hover:bg-white/60")} />
                <span className={cn("mono text-[10px] tracking-[.22em] transition-colors", on ? "text-white" : "text-ink-faint group-hover:text-ink-dim")}>
                  {s.num}
                </span>
                <span className={cn("text-[11px] tracking-[.12em] transition-all duration-500", on ? "text-ink opacity-100 translate-x-0" : "opacity-0 -translate-x-1 group-hover:opacity-70 group-hover:translate-x-0")}>
                  {s.label}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
