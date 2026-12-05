import { nodeByCode, principles } from "../content/model";

type N = { code: string; kind: "axiom" | "corollary" | "argument"; name: string; x: number; y: number; deps: string[] };

const W = 150, H = 66;
// positions are centers (viewBox 0 0 900 470)
const NODES: N[] = [
  { code: "1.1.1", kind: "axiom", name: "物理实在的优先性", x: 85, y: 95, deps: [] },
  { code: "1.1.2", kind: "axiom", name: "个体是社会现象的终极载体", x: 245, y: 95, deps: [] },
  { code: "1.1.3", kind: "corollary", name: "具体化谬误", x: 165, y: 215, deps: ["1.1.1", "1.1.2"] },
  { code: "1.1.4", kind: "axiom", name: "意识体验的内禀性与封闭性", x: 450, y: 95, deps: [] },
  { code: "1.1.5", kind: "corollary", name: "“集体意识”的逻辑不可能性", x: 370, y: 215, deps: ["1.1.4"] },
  { code: "1.1.6", kind: "argument", name: "驳斥“涌现论”的反驳", x: 540, y: 215, deps: ["1.1.4"] },
  { code: "1.1.7", kind: "axiom", name: "价值与伦理的唯一发源地——感受性", x: 795, y: 95, deps: [] },
  { code: "1.1.8", kind: "corollary", name: "个体是唯一的伦理主体", x: 795, y: 215, deps: ["1.1.4", "1.1.7"] },
  { code: "1.1.9", kind: "argument", name: "自我所有权的逻辑必然性", x: 450, y: 345, deps: ["1.1.1", "1.1.4", "1.1.7"] },
];
const COLS = [
  { x: 165, t: "本体论" },
  { x: 450, t: "现象学" },
  { x: 795, t: "伦理学" },
];

function split(name: string): string[] {
  if (name.length <= 9) return [name];
  const i = Math.ceil(name.length / 2);
  // avoid breaking right before punctuation
  let cut = i;
  if (/[”——）]/.test(name[cut])) cut++;
  return [name.slice(0, cut), name.slice(cut)];
}

function edge(a: N, b: N, key: string) {
  const x1 = a.x, y1 = a.y + H / 2, x2 = b.x, y2 = b.y - H / 2;
  // Route long edges from Row 1 to Row 3 (1.1.9) through clean channels outside Row 2 boxes
  if (b.code === "1.1.9") {
    const busY = 280;
    if (a.code === "1.1.1") {
      // drop along the left outer margin (x = 46), below Row 2, into left side of 1.1.9 top
      const d = `M${x1 - 39},${y1} L${x1 - 39},${busY} L${x2 - 22},${busY} L${x2 - 22},${y2 - 6}`;
      return <path key={key} d={d} fill="none" stroke="rgba(243,238,228,.42)" strokeWidth="1.2" markerEnd="url(#arr)" />;
    }
    if (a.code === "1.1.4") {
      // drop straight down the clear center gap (x = 455) between 1.1.5 (right 445) and 1.1.6 (left 465)
      const d = `M455,${y1} L455,${y2 - 6}`;
      return <path key={key} d={d} fill="none" stroke="rgba(243,238,228,.42)" strokeWidth="1.2" markerEnd="url(#arr)" />;
    }
    if (a.code === "1.1.7") {
      // drop along the right outer margin (x = 885) outside 1.1.8 (right 870) to busY
      const d = `M${x1 + 52},${y1} L${x1 + 52},${y1 + 22} L885,${y1 + 22} L885,${busY} L${x2 + 22},${busY} L${x2 + 22},${y2 - 6}`;
      return <path key={key} d={d} fill="none" stroke="rgba(243,238,228,.42)" strokeWidth="1.2" markerEnd="url(#arr)" />;
    }
  }
  const my = y1 + (y2 - y1) * 0.5;
  const d = `M${x1},${y1} L${x1},${my} L${x2},${my} L${x2},${y2 - 6}`;
  return <path key={key} d={d} fill="none" stroke="rgba(243,238,228,.42)" strokeWidth="1.2" markerEnd="url(#arr)" />;
}

export function AxiomMap() {
  const p12 = principles.find((p) => p.code === "1.2");
  const go = (code: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const n = nodeByCode.get(code);
    if (n) document.getElementById(n.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (n) history.replaceState(null, "", "#" + n.id);
  };
  return (
    <div className="amap">
      <div className="k">1.1 的公理图 · 从三类公理到自我所有权</div>
      <div className="amap-narrow">
        {COLS.map((c, ci) => (
          <div key={c.t} className="grp">
            <div className="gk">{c.t}</div>
            {NODES.filter((n) => Math.abs(n.x - c.x) < 130 && n.code !== "1.1.9").map((n) => (
              <a key={n.code} href={"#p-" + n.code.replace(/\./g, "-")} onClick={go(n.code)} className={"nn " + n.kind}>
                <span className="lab">{n.kind === "axiom" ? "公理" : n.kind === "corollary" ? "推论" : "论证"} {n.code}</span>
                <span className="nm">{n.name}</span>
                {n.deps.length > 0 && <span className="dp">← 基于 {n.deps.join("、")}</span>}
              </a>
            ))}
            {ci === COLS.length - 1 && (
              <>
                <a href="#p-1-1-9" onClick={go("1.1.9")} className="nn final">
                  <span className="lab">论证 1.1.9</span>
                  <span className="nm">自我所有权的逻辑必然性</span>
                  <span className="dp">← 基于 1.1.1、1.1.4、1.1.7</span>
                </a>
                <a href={"#" + (p12?.id ?? "")} className="nn next" onClick={(e) => { e.preventDefault(); if (p12) { document.getElementById(p12.id)?.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", "#" + p12.id); } }}>
                  <span className="lab">1.2</span>
                  <span className="nm">互不侵犯原则 · 主权在社会领域的唯一逻辑表达</span>
                </a>
              </>
            )}
          </div>
        ))}
      </div>
      <svg className="amap-wide" viewBox="0 0 900 470" role="img" aria-label="1.1 个体主权的公理依赖图">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="rgba(243,238,228,.6)" />
          </marker>
          <marker id="arrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#d9553f" />
          </marker>
        </defs>
        {COLS.map((c) => (
          <g key={c.t}>
            <text x={c.x} y={34} textAnchor="middle" fontSize="13" fill="#8a97a3" className="lab" letterSpacing="4">{c.t}</text>
            <line x1={c.x - 60} x2={c.x + 60} y1={46} y2={46} stroke="rgba(243,238,228,.18)" />
          </g>
        ))}
        {NODES.flatMap((n) => n.deps.map((d) => edge(NODES.find((m) => m.code === d)!, n, d + ">" + n.code)))}
        {/* conclusion arrow to 1.2 */}
        <path d="M450,378 L450,414" fill="none" stroke="#d9553f" strokeWidth="1.4" markerEnd="url(#arrR)" />
        <a href={"#" + (p12?.id ?? "")} onClick={(e) => { e.preventDefault(); if (p12) { document.getElementById(p12.id)?.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", "#" + p12.id); } }}>
          <rect x={225} y={420} width={450} height={42} rx="2" fill="rgba(217,85,63,0.08)" stroke="#d9553f" strokeWidth="1.2" className="nd" />
          <text x={450} y={446} textAnchor="middle" fontSize="13.5" fill="#f3eee4" letterSpacing="1.5">
            <tspan className="lab" fill="#d9553f" fontSize="12">1.2 </tspan>互不侵犯原则 · 主权在社会领域的唯一逻辑表达
          </text>
        </a>
        {NODES.map((n) => {
          const lines = split(n.name);
          const isAx = n.kind === "axiom";
          const is9 = n.code === "1.1.9";
          return (
            <a key={n.code} href={"#p-" + n.code.replace(/\./g, "-")} onClick={go(n.code)}>
              <rect
                className="nd"
                x={n.x - W / 2} y={n.y - H / 2} width={W} height={H} rx="2"
                fill={isAx ? "#f3eee4" : is9 ? "#b5372a" : "#17161a"}
                stroke={isAx ? "#f3eee4" : is9 ? "#b5372a" : "rgba(243,238,228,.75)"}
                strokeWidth="1.2"
                strokeDasharray={n.kind === "corollary" ? "4 3" : undefined}
              />
              <text x={n.x - W / 2 + 10} y={n.y - H / 2 + 15} fontSize="10.5" className="lab" fill={isAx ? "#b5372a" : is9 ? "#f3eee4" : "#d9553f"}>
                {n.kind === "axiom" ? "公理" : n.kind === "corollary" ? "推论" : "论证"} {n.code}
              </text>
              {lines.map((l, i) => (
                <text key={i} x={n.x} y={n.y + (lines.length === 1 ? 12 : i === 0 ? 6 : 24)} textAnchor="middle" fontSize={lines.length === 1 ? 14 : 12.5} fill={isAx ? "#17161a" : "#f3eee4"}>
                  {l}
                </text>
              ))}
            </a>
          );
        })}
      </svg>
      <div className="cap">实心块为公理，虚线框为由公理直接导出的推论，细框为论证；箭头表示“基于”。四部分的批判（1.1.10–1.1.14）以上述全部为依据。</div>
    </div>
  );
}
