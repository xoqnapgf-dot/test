import type { MappingRow, ReadingMode } from "../data/cosmologyData";
import { Formula, RichText } from "./MathExpr";

export function RealmMappingList({
  rows,
  accent,
  softBg,
  borderColor,
  mode,
}: {
  rows: MappingRow[];
  accent: string;
  softBg: string;
  borderColor: string;
  mode: ReadingMode;
}) {
  return (
    <div className="divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--paper-soft)]">
      {rows.map((r, idx) => (
        <div
          key={idx}
          className="p-4 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-4 items-start hover:bg-[var(--paper)]/65 transition-colors"
        >
          <div className="md:col-span-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-editorial font-bold text-[15px] text-[var(--ink)]">
                {r.term}
              </span>
            </div>
            <span
              className="inline-block mt-1 font-ui text-xs px-1.5 py-0.5 border"
              style={{
                backgroundColor: softBg,
                borderColor,
                color: accent,
              }}
            >
              {r.certainty}
            </span>
          </div>

          <div className="md:col-span-4 space-y-1">
            <p className="font-editorial text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              {r.quote}
            </p>
            {mode !== "plain" && (
              <div
                className="font-math text-xs sm:text-[13px] font-semibold pt-0.5 break-words"
                style={{ color: accent }}
              >
                <Formula code={r.math} />
              </div>
            )}
          </div>

          <div className="md:col-span-5 font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
            <RichText text={r.note} />
          </div>
        </div>
      ))}
    </div>
  );
}
