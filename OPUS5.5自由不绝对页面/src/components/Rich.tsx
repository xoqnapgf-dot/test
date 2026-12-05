import type { ReactNode } from "react";
import { NOTE_INDEX } from "../lib/notes";

export type Mark = { t: string; kind: "em" } | { t: string; kind: "term"; id: string };

type Props = {
  text: string;
  marks?: Mark[];
  onTerm?: (id: string) => void;
};

/**
 * 只在原文上“加标记”，绝不改动任何字符：
 * 按顺序查找每个标记短语的首次出现位置，将其包裹为强调或术语。
 */
export function Rich({ text, marks = [], onTerm }: Props) {
  type Hit = { start: number; end: number; m: Mark };
  const hits: Hit[] = [];
  for (const m of marks) {
    const start = text.indexOf(m.t);
    if (start < 0) {
      if (import.meta.env.DEV) console.warn("[Rich] 未找到短语：", m.t);
      continue;
    }
    const end = start + m.t.length;
    if (hits.some((h) => start < h.end && end > h.start)) continue;
    hits.push({ start, end, m });
  }
  hits.sort((a, b) => a.start - b.start);

  const out: ReactNode[] = [];
  let cur = 0;
  hits.forEach((h, i) => {
    if (h.start > cur) out.push(text.slice(cur, h.start));
    const seg = text.slice(h.start, h.end);
    if (h.m.kind === "em") {
      out.push(
        <strong key={i} className="em">
          {seg}
        </strong>
      );
    } else {
      const id = h.m.id;
      out.push(
        <span
          role="button"
          tabIndex={0}
          key={i}
          className="term"
          onClick={() => onTerm?.(id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onTerm?.(id);
            }
          }}
          aria-label={`${seg}（查看编注）`}
        >
          {seg}
          <sup aria-hidden>{NOTE_INDEX[id]}</sup>
        </span>
      );
    }
    cur = h.end;
  });
  if (cur < text.length) out.push(text.slice(cur));
  return <>{out}</>;
}
