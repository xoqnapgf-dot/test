import { useEffect, useState } from "react";
import { allNodes, principleOf, type Kind, type Node } from "../content/model";
import { jump } from "./Section";

const numbered = allNodes.filter((n) => n.level === 4 && !!n.code);

const FILTERS: { key: "all" | "axiom" | "corollary" | "argument"; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "axiom", label: "公理" },
  { key: "corollary", label: "推论" },
  { key: "argument", label: "论证与批判" },
];

export function IndexModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [filter, setFilter] = useState<"all" | "axiom" | "corollary" | "argument">("all");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;

  const list = numbered.filter((n) => filter === "all" || n.kind === filter);
  const grouped = new Map<string, { title: string; items: Node[] }>();
  for (const n of list) {
    const p = principleOf(n);
    const key = p?.code ?? "1";
    if (!grouped.has(key)) {
      grouped.set(key, { title: p ? `${p.code} ${p.restHtml.replace(/<[^>]+>/g, "")}` : "第一章", items: [] });
    }
    grouped.get(key)!.items.push(n);
  }

  const countOf = (k: Kind | "all") => k === "all" ? numbered.length : numbered.filter((n) => n.kind === k).length;

  return (
    <>
      <div className="drawer-bg" onClick={onClose} />
      <div className="idx-modal" role="dialog" aria-label="公理与论证索引">
        <div className="idx-head">
          <div>
            <div className="idx-k">第一章 · 命题总览</div>
            <div className="idx-t">公理、推论与论证索引</div>
          </div>
          <button className="ibtn" onClick={onClose}>关闭</button>
        </div>
        <div className="idx-tabs">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={"idx-tab" + (filter === f.key ? " on" : "")}
              onClick={() => setFilter(f.key)}
            >
              <span>{f.label}</span>
              <span className="code">{countOf(f.key)}</span>
            </button>
          ))}
        </div>
        <div className="idx-body">
          {Array.from(grouped.entries()).map(([k, grp]) => (
            <div key={k} className="idx-grp">
              <div className="idx-gk">{grp.title}</div>
              {grp.items.map((n) => (
                <a
                  key={n.id}
                  href={"#" + n.id}
                  className={"idx-row " + n.kind}
                  onClick={(e) => {
                    jump(n.id)(e);
                    onClose();
                  }}
                >
                  <span className={"idx-badge " + n.kind}>
                    {n.kindLabel ?? "论证"} <span className="code">{n.code}</span>
                  </span>
                  <span className="idx-name">{n.restHtml.replace(/<[^>]+>/g, "")}</span>
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
