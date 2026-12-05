import type { ReactNode } from "react";
import { Reveal } from "../lib/hooks";

export function Sheet({
  id,
  no,
  kicker,
  title,
  lede,
  children,
  tone = "paper",
}: {
  id: string;
  no: string;
  kicker: string;
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
  tone?: "paper" | "dark";
}) {
  return (
    <section id={id} className={`sheet ${tone === "dark" ? "bg-lacquer text-paper" : ""}`} style={tone === "dark" ? { backgroundImage: "none" } : undefined}>
      <div className="sheet-in">
        <Reveal>
          <div className="flex items-start gap-4 sm:gap-5">
            <span className="chap-no mt-1.5 shrink-0">{no}</span>
            <div className="min-w-0">
              <div className={`label ${tone === "dark" ? "!text-paper/60" : ""}`}>{kicker}</div>
              <h2 className="h2 mt-1">{title}</h2>
            </div>
          </div>
          {lede && <p className={`lede mt-6 ${tone === "dark" ? "!text-paper/75" : ""}`}>{lede}</p>}
        </Reveal>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

export function Note({ children, tone = "ink" }: { children: ReactNode; tone?: "ink" | "cinnabar" | "jade" }) {
  const c = tone === "cinnabar" ? "border-cinnabar" : tone === "jade" ? "border-jade" : "border-ink";
  return <div className={`border-l-[3px] ${c} pl-4 py-1 text-[14px] leading-[1.85] text-ink-2 max-w-[78ch]`}>{children}</div>;
}
