import { memo, useMemo } from "react";
import type { Block, ListBlock, ListItem } from "../content/model";
import { linkify } from "../lib/refs";

export const Html = memo(function Html({
  html,
  as: Tag = "span",
  className,
}: {
  html: string;
  as?: "span" | "p" | "div" | "h3" | "h4" | "h5" | "h6";
  className?: string;
}) {
  const inner = useMemo(() => ({ __html: linkify(html) }), [html]);
  const T = Tag as "span";
  return <T className={className} dangerouslySetInnerHTML={inner} />;
});

export const Para = memo(function Para({ html, className }: { html: string; className?: string }) {
  return <Html as="p" html={html} className={className} />;
});

export const List = memo(function List({ block, className }: { block: ListBlock; className?: string }) {
  const Tag = block.fmt;
  return (
    <Tag className={className}>
      {block.items.map((it, i) => (
        <Item key={i} item={it} />
      ))}
    </Tag>
  );
});

const Item = memo(function Item({ item }: { item: ListItem }) {
  return (
    <li>
      <Html html={item.html} />
      {item.children && <List block={item.children} />}
    </li>
  );
});

/** Render a run of content blocks (no headings) */
export const Blocks = memo(function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.t === "p") return <Para key={i} html={b.html} />;
        if (b.t === "list") return <List key={i} block={b} />;
        return null;
      })}
    </>
  );
});
