import type { ReactNode } from "react";

export function Figure({
  no,
  title,
  en,
  note,
  children,
}: {
  no: string;
  title: string;
  en: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <figure className="fig">
      <figcaption className="mb-6 text-center">
        <div className="sans text-[12px] tracking-[0.26em] text-[var(--vermillion)]">
          {no} · {title}
        </div>
        <div className="latin mt-1 text-[14px] italic text-[var(--ink-faint)]">{en}</div>
      </figcaption>
      {children}
      {note && (
        <div className="sans mt-5 text-center text-[12px] leading-6 tracking-[0.04em] text-[var(--ink-faint)]">
          {note}
        </div>
      )}
    </figure>
  );
}
