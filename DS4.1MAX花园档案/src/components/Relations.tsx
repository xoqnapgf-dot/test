import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { characters, relationEdges } from "../data/archive";
import { useArchive } from "../lib/archive-context";
import { SectionHead } from "./SectionHead";

const positions: Record<string, { x: number; y: number }> = {
  garden: { x: 500, y: 290 },
  mozhe: { x: 286, y: 172 },
  algorithm: { x: 132, y: 346 },
  fremin: { x: 326, y: 482 },
  feishu: { x: 706, y: 146 },
  liang: { x: 858, y: 326 },
  andreas: { x: 632, y: 504 },
  ozymandias: { x: 902, y: 478 },
};

const labels: Record<string, string> = {
  garden: "THE GARDEN",
  mozhe: "MOZHE",
  algorithm: "ALGORITHM",
  fremin: "FREMIN",
  feishu: "THE NON-TREE",
  liang: "LIANG XUECHAO",
  andreas: "ANDREAS",
  ozymandias: "OZYMANDIAS",
};

export function Relations() {
  const { openDossier } = useArchive();
  const [selected, setSelected] = useState("garden");
  const [hovered, setHovered] = useState<string | null>(null);
  const active = hovered ?? selected;
  const current = characters.find((item) => item.id === selected) ?? characters[0];

  const edges = useMemo(
    () =>
      relationEdges.filter(
        (edge) => edge.from === active || edge.to === active
      ),
    [active]
  );

  const isDim = (id: string) => {
    if (id === active) return false;
    return !edges.some(
      (edge) => (edge.from === id && edge.to === active) || (edge.to === id && edge.from === active)
    );
  };

  const connectedFor = (id: string) =>
    relationEdges.filter((edge) => edge.from === id || edge.to === id);

  const other = (edge: (typeof relationEdges)[number], id: string) =>
    edge.from === id ? edge.to : edge.from;

  return (
    <section className="section relations" id="relations" aria-labelledby="relations-title">
      <div className="shell">
        <div className="section-rule">
          <div className="left">
            <span>04</span>
            <span>关系拓扑 / RELATIONS</span>
          </div>
          <div className="right">
            <span>08 NODES / 11 EDGES</span>
            <span>SELECT A NODE</span>
          </div>
        </div>

        <SectionHead
          index="04"
          kicker="THE SPACE BETWEEN RECORDS"
          title={
            <>
              他们之间，
              <br />
              <em>不只有花园</em>
            </>
          }
          description={
            <>
              这不是力量对比图，而是证据关系图。实线表示原典明确写出的关联，虚线表示档案推演；重合、目击与同名都被分开标注。
              <strong>点选一个节点，阅读它的关系说明。</strong>
            </>
          }
        />

        <div className="relation-chips" role="group" aria-label="快速选择关系节点">
          {characters.map((character) => (
            <button
              key={character.id}
              className={selected === character.id ? "is-active" : ""}
              onClick={() => setSelected(character.id)}
              aria-pressed={selected === character.id}
            >
              <span style={{ background: character.accent }} aria-hidden="true" />
              {character.name}
            </button>
          ))}
        </div>
        <p className="relation-scroll-hint" aria-hidden="true">
          ← 横向拖动可查看完整图谱 →
        </p>

        <div className="relations-layout">
          <div className="relation-map">
            <svg
              className="relation-svg"
              viewBox="0 0 1000 620"
              role="group"
              aria-label="人物与原典关系拓扑图"
            >
              <circle cx="500" cy="290" r="108" className="center-orbit" />
              <circle cx="500" cy="290" r="190" className="center-orbit" opacity="0.5" />
              <circle cx="500" cy="290" r="272" className="center-orbit" opacity="0.25" />
              {relationEdges.map((edge, index) => {
                const from = positions[edge.from];
                const to = positions[edge.to];
                if (!from || !to) return null;
                const midX = (from.x + to.x) / 2 + (index % 3 - 1) * 14;
                const midY = (from.y + to.y) / 2 - (index % 4) * 8;
                const isActive = edge.from === active || edge.to === active;
                return (
                  <path
                    key={`${edge.from}-${edge.to}`}
                    d={`M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`}
                    className={`edge ${edge.strength === "text" ? "is-strong" : ""} ${
                      isActive ? "is-active" : ""
                    } ${active && !isActive ? "is-muted" : ""}`}
                    fill="none"
                  />
                );
              })}
              {characters.map((character) => {
                const position = positions[character.id];
                if (!position) return null;
                const dim = active ? isDim(character.id) : false;
                const center = character.id === "garden";
                return (
                  <g
                    key={character.id}
                    className={`node ${dim ? "is-dim" : ""} ${
                      active === character.id ? "is-active" : ""
                    }`}
                    transform={`translate(${position.x} ${position.y})`}
                    onClick={() => setSelected(character.id)}
                    onMouseEnter={() => setHovered(character.id)}
                    onMouseLeave={() => setHovered(null)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelected(character.id);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${character.name}，点击查看关系`}
                  >
                    <circle className="halo" r={center ? 58 : 34} />
                    <circle className="halo" r={center ? 70 : 43} opacity="0.4" />
                    <circle
                      className="core"
                      r={center ? 9 : 5}
                      style={{ stroke: character.accent }}
                    />
                    <circle r={center ? 3.5 : 2} fill={character.accent} />
                    <text
                      className="name"
                      textAnchor="middle"
                      y={center ? 93 : 56}
                      style={{
                        fontSize: center ? 18 : 14,
                        fill: center ? "#f3eee2" : "#dcd7c8",
                      }}
                    >
                      {character.name}
                    </text>
                    <text
                      className="code"
                      textAnchor="middle"
                      y={center ? 109 : 69}
                      style={{ fill: character.accent }}
                    >
                      {labels[character.id]} / {character.index}
                    </text>
                  </g>
                );
              })}
              <text x="34" y="600" fill="rgba(233,228,214,.25)" style={{ fontFamily: "var(--mono)", fontSize: 7, letterSpacing: 2 }}>
                EVIDENCE GRAPH — FICTIONAL RELATIONS INDEXED FROM SOURCE CITATIONS
              </text>
            </svg>
          </div>

          <aside className="relation-panel" aria-live="polite">
            <div className="relation-panel-kicker">
              <span>SELECTED NODE / 已选节点</span>
              <span>{current.index}</span>
            </div>
            <h3>{current.name}</h3>
            <span className="en">{current.en} / {current.epithet}</span>
            <p className="summary">{current.summary}</p>

            <div className="edge-list">
              {connectedFor(selected).map((edge) => {
                const otherId = other(edge, selected);
                const otherName =
                  characters.find((character) => character.id === otherId)?.name ?? otherId;
                return (
                  <button
                    key={`${edge.from}-${edge.to}-${edge.label}`}
                    className="edge-item"
                    onClick={() => setSelected(otherId)}
                    style={{ background: "none", borderLeft: 0, borderRight: 0, borderTop: 0, textAlign: "left" }}
                  >
                    <i />
                    <span>{otherName}</span>
                    <em>
                      {edge.label}
                      <br />
                      {edge.strength === "text" ? "原文关联" : "档案推演"}
                    </em>
                  </button>
                );
              })}
              {connectedFor(selected).length === 0 && (
                <div className="edge-item">
                  <i />
                  <span>尚无可见连线</span>
                  <em>ISOLATED</em>
                </div>
              )}
            </div>

            <div className="relation-panel-foot">
              <p className="hint">
                连线只记录文本中可指认的关系。为避免把相邻角色误认成同一人，“帝王”“谋臣”等称谓不单独建节点。
              </p>
              <button className="btn btn--outline" onClick={() => openDossier(current.id)}>
                打开人物卷宗
                <ArrowUpRight size={13} strokeWidth={1.4} aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>

        <div className="relation-legend" aria-hidden="true">
          <span><i />原文明确关联</span>
          <span><i className="dashed" />档案推演 / 待考</span>
          <span>节点半径不代表能力</span>
          <span>中心为花园</span>
        </div>
      </div>
    </section>
  );
}
