import type { ReactNode } from "react";

/** 把行内标记（[[note:…]]、[[r:n]]）渲染成节点。 */
export function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\[\[note:[^\]]*\]\]|\[\[r:\d+\]\])/g);
  return parts.map((p, i) => {
    if (p.startsWith("[[note:")) {
      return (
        <span className="note" key={`${keyPrefix}-${i}`}>
          <span className="note-mark">注</span>
          {p.slice(7, -2)}
        </span>
      );
    }
    if (p.startsWith("[[r:")) {
      const n = p.slice(4, -2);
      return (
        <sup className="ref" key={`${keyPrefix}-${i}`}>
          <a href={`#src-${n}`} title={`来源 ${n}`}>{n}</a>
        </sup>
      );
    }
    return p;
  });
}
