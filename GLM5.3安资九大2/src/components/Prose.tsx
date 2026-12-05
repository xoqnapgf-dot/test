import type { ReactNode } from 'react';

export type Block = { kind: 'p'; text: string } | { kind: 'q'; text: string };

export function parseBlocks(raw: string): Block[] {
  return raw
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      if (b.startsWith('>')) {
        return { kind: 'q', text: b.replace(/^>\s?/gm, '').trim() };
      }
      return { kind: 'p', text: b.replace(/\s*\n\s*/g, '') };
    });
}

/** 把拉丁文片段（已用 *斜体* 标记）渲染为 span */
export function renderInline(text: string): ReactNode {
  const parts = text.split(/(\*[^*]+\*)/g);
  if (parts.length === 1) return text;
  return parts.map((p, i) =>
    p.startsWith('*') && p.endsWith('*') ? (
      <span key={i} className="lat">{p.slice(1, -1)}</span>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}
