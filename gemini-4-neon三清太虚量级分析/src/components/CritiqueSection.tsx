import { useState } from "react";
import { CRITIQUE_ITEMS } from "../data/cosmologyData";
import { RichText } from "./MathExpr";

const FILTERS = ["全部", "数理简化", "隐含前提", "反直觉陷阱", "典籍版本"] as const;

export function CritiqueSection() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("全部");

  const visible =
    filter === "全部"
      ? CRITIQUE_ITEMS
      : CRITIQUE_ITEMS.filter((item) => item.severity === filter);

  const badgeColor = (sev: string) => {
    switch (sev) {
      case "数理简化":
        return "bg-[#f7e8e6] text-[#9e2d22] border-[#d59e97]";
      case "隐含前提":
        return "bg-[#e6eff2] text-[#27586c] border-[#9cb9c5]";
      case "反直觉陷阱":
        return "bg-[#f6efe0] text-[#7f5714] border-[#d3bd8c]";
      default:
        return "bg-[#e4f0ed] text-[#1b6052] border-[#8eb7ad]";
    }
  };

  return (
    <section
      id="sec-critique"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 bg-[var(--paper)]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="chapter-rule mb-3">
          <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--cinnabar)]">
            卷四 · 朱批勘误与挑刺
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              吹完之后，挑六根硬核的刺
            </h2>
            <p className="mt-2.5 text-[15px] sm:text-base text-[var(--ink-secondary)] leading-relaxed">
              正因为这套设定水准极高，才值得拿数理逻辑教材和《正统道藏》逐字去核。以下六条区分「文学可读性简化」「隐含数学前提」「非全序反直觉陷阱」与「典籍版本异同」。
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 font-ui text-xs border cursor-pointer transition-colors ${
                  filter === f
                    ? "bg-[var(--cinnabar)] text-[#faf7f0] border-[var(--cinnabar)] font-semibold"
                    : "bg-[var(--paper-soft)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:border-[var(--cinnabar)]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visible.map((item) => (
            <article
              key={item.id}
              className="song-frame p-5 sm:p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-editorial font-bold text-sm text-[var(--cinnabar)] border border-[var(--cinnabar)] px-1.5 py-0.5 leading-none">
                      勘 {item.num}
                    </span>
                    <span
                      className={`font-ui text-xs px-2 py-0.5 border font-semibold ${badgeColor(
                        item.severity
                      )}`}
                    >
                      {item.severity}
                    </span>
                  </div>
                  <span className="font-ui text-xs text-[var(--ink-muted)]">
                    所属：{item.realm}
                  </span>
                </div>

                <h3 className="text-lg font-bold leading-snug">
                  <RichText text={item.title} />
                </h3>

                <blockquote className="mt-3 pl-3 border-l-2 border-[var(--cinnabar-border)] font-editorial text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                  {item.quote}
                </blockquote>

                <p className="mt-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  <RichText text={item.analysis} />
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--rule)] bg-[var(--paper)] -mx-2 px-3 py-2.5 font-ui text-xs text-[var(--ink)] leading-relaxed">
                <strong className="text-[var(--cinnabar)]">朱批定案：</strong>
                <RichText text={item.verdict} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
