import type { ReactNode } from "react";

export interface TimelineItem {
  date: string;
  title: string;
  body: ReactNode;
  tone?: "accent" | "danger" | "plain";
}

export default function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="my-7 list-none space-y-0 p-0">
      {items.map((it, i) => {
        const dot =
          it.tone === "danger"
            ? "bg-[var(--danger)]"
            : it.tone === "accent"
              ? "bg-[var(--accent)]"
              : "bg-[var(--border2)]";
        return (
          <li key={i} data-anim className="relative flex gap-5 pb-8 transition-colors last:pb-0">
            {/* 竖线 */}
            {i < items.length - 1 && (
              <span className="absolute left-[5px] top-4 h-full w-px bg-[var(--border)]" />
            )}
            <span className={`relative mt-[7px] h-[11px] w-[11px] shrink-0 rounded-full ${dot}`} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="mono text-[11px] tracking-[0.15em] text-[var(--accent)]">
                  {it.date}
                </span>
                <span className="text-[14px] font-semibold text-[var(--text)]">
                  {it.title}
                </span>
              </div>
              <div className="mt-1.5 text-[13px] leading-[1.95] text-[var(--muted)]">
                {it.body}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
