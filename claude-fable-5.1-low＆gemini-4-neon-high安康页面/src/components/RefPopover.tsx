import { allNodes, strip, type Block, type Node } from "../content/model";

const byId = new Map<string, Node>(allNodes.map((n) => [n.id, n]));

function excerptOf(n: Node): string {
  for (const c of n.children) {
    if (!("id" in c)) {
      const b = c as Block;
      if (b.t === "p") {
        const s = strip(b.html);
        return s.length > 130 ? s.slice(0, 130) + "……" : s;
      }
      if (b.t === "list" && b.items[0]) {
        const s = strip(b.items[0].html);
        return s.length > 130 ? s.slice(0, 130) + "……" : s;
      }
    } else if (c.kind === "preface" || c.kind === "plain") {
      const sub = excerptOf(c);
      if (sub) return sub;
    }
  }
  return "";
}

export interface PreviewState {
  id: string;
  x: number;
  y: number;
}

export function RefPopover({
  preview,
  onJump,
  onClose,
}: {
  preview: PreviewState | null;
  onJump: (id: string) => void;
  onClose: () => void;
}) {
  if (!preview) return null;
  const node = byId.get(preview.id);
  if (!node) return null;

  const snippet = excerptOf(node);
  const w = 336;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" ? window.innerHeight : 900;
  const left = Math.min(Math.max(12, preview.x - w / 2), vw - w - 12);
  const showAbove = preview.y > vh * 0.62;
  const top = showAbove ? Math.max(60, preview.y - 196) : Math.min(vh - 190, preview.y + 18);

  return (
    <div
      className="ref-pop"
      style={{ left, top, width: w }}
      role="tooltip"
      onMouseLeave={onClose}
    >
      <div className="ref-pop-h">
        <span className={"ref-pop-k " + node.kind}>
          {node.code ? `${node.kindLabel ?? (node.level === 2 ? "原则" : "论证")} ${node.code}` : "章节引用"}
        </span>
        <button className="ref-pop-go" onClick={() => { onJump(node.id); onClose(); }}>
          跳转原文 →
        </button>
      </div>
      <div className="ref-pop-t">{node.code ? strip(node.restHtml) : node.text}</div>
      {snippet && <p className="ref-pop-p">{snippet}</p>}
    </div>
  );
}
