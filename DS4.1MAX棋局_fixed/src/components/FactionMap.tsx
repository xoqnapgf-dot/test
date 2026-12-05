import { useState } from "react";
import {
  FACTIONS,
  NODE_POSITIONS,
  PERSONAS,
  type FactionId,
  type Persona,
} from "@/data/content";
import { cn } from "@/utils/cn";
import { ArrowUpRight, Reveal, SectionHead } from "./ui";

const SUB_IDS: Record<FactionId, string[]> = {
  jia: ["jia-2", "jia-3"],
  yi: ["yi-1", "yi-2"],
  bing: ["bing-2", "bing-3"],
  ding: ["ding-1", "ding-2"],
};

const FACTIONS_LIST = Object.keys(FACTIONS) as FactionId[];

function privateNote(persona: Persona) {
  if (persona.kind === "执行者") {
    return "他未必反对你，但他先要保证自己不会成为唯一代价。给他可执行、有限、合法的纠错通道，比要求他忠诚更有效。";
  }
  if (persona.kind === "继任者") {
    return "他的未来与旧秩序并不完全一致。不要要求他背叛阵营；给他新规则里真实的位置，他才可能成为接口。";
  }
  if (persona.kind === "制衡者") {
    return "他要的不是你的胜利，而是一致、可复核的标准。把他当作审查者，而不是自己人。";
  }
  return "公开立场通常不是私下代价。先找那个替他承担执行后果的人，再判断这位主决策者是否真的不可替代。";
}

export function FactionMap() {
  const [split, setSplit] = useState(false);
  const [selectedId, setSelectedId] = useState("bing");
  const selected = PERSONAS.find((persona) => persona.id === selectedId) ?? PERSONAS[0];

  const changeView = (next: boolean) => {
    setSplit(next);
    if (!next && selectedId.includes("-")) {
      setSelectedId(selectedId.split("-")[0]);
    }
  };

  const pick = (id: string) => setSelectedId(id);

  return (
    <section id="factions" className="section faction-section">
      <div className="page-width">
        <Reveal>
          <SectionHead
            index="04"
            eyebrow="阵营不是一个人 / COALITION IS NOT A PERSON"
            title={
              <>
                同一个阵营，
                <br />
                不是<span className="ink-accent">同一双手</span>。
              </>
            }
            lead="你无法击败一个阵营，只能让其中某个人发现：继续执行旧命令，对他个人更不利。所谓“对手不是同一个人”，说的不是阴谋，而是委托、执行、继任与制衡之间天然存在的缝隙。"
          />
        </Reveal>

        <Reveal className="faction-layout" delay={60}>
          <div className="faction-visual">
            <div className="faction-toolbar">
              <div>
                <span className="label">决策拓扑 / DECISION TOPOLOGY</span>
                <p>点击节点，读取其私下代价。</p>
              </div>
              <div className="view-toggle" role="group" aria-label="切换观察尺度">
                <button type="button" className={!split ? "is-active" : ""} onClick={() => changeView(false)} aria-pressed={!split}>
                  阵营
                </button>
                <button type="button" className={split ? "is-active" : ""} onClick={() => changeView(true)} aria-pressed={split}>
                  拆成人
                </button>
              </div>
            </div>

            <div className="faction-canvas">
              <svg viewBox="0 0 760 560" role="img" aria-label="你与四个决策阵营及其内部人物的关系网络">
                <defs>
                  <radialGradient id="youGlow">
                    <stop offset="0%" stopColor="#f06a49" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#f06a49" stopOpacity="0" />
                  </radialGradient>
                  <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <g className="faction-grid-lines" aria-hidden="true">
                  {Array.from({ length: 7 }, (_, i) => (
                    <line key={`a${i}`} x1={90 + i * 95} y1="40" x2={90 + i * 95} y2="520" />
                  ))}
                  {Array.from({ length: 6 }, (_, i) => (
                    <line key={`b${i}`} x1="40" y1={60 + i * 88} x2="720" y2={60 + i * 88} />
                  ))}
                </g>

                {FACTIONS_LIST.map((id) => {
                  const meta = FACTIONS[id];
                  const hub = NODE_POSITIONS[id];
                  return (
                    <g key={id}>
                      <ellipse
                        cx={split ? (id === "jia" ? 610 : id === "yi" ? 606 : id === "bing" ? 130 : 202) : hub.x}
                        cy={split ? (id === "jia" ? 158 : id === "yi" ? 452 : id === "bing" ? 154 : 448) : hub.y}
                        rx={split ? 126 : 82}
                        ry={split ? 112 : 82}
                        fill={meta.wash}
                        className="faction-zone"
                        stroke={meta.color}
                      />
                      {split
                        ? SUB_IDS[id].length > 0 && (
                            <text x={hub.x} y={hub.y - 38} textAnchor="middle" className="faction-zone-label" fill={meta.color}>
                              {meta.char} / {meta.english}
                            </text>
                          )
                        : null}
                    </g>
                  );
                })}

                <circle cx="380" cy="280" r="76" fill="url(#youGlow)" />
                <circle cx="380" cy="280" r="44" className="you-ring" />
                <circle cx="380" cy="280" r="28" className="you-core" />
                <text x="380" y="285" textAnchor="middle" className="you-label">
                  你
                </text>

                {FACTIONS_LIST.map((id) => {
                  const hub = NODE_POSITIONS[id];
                  const meta = FACTIONS[id];
                  return (
                    <line
                      key={`line-${id}`}
                      x1="380"
                      y1="280"
                      x2={hub.x}
                      y2={hub.y}
                      className="formal-line"
                      stroke={meta.color}
                    />
                  );
                })}

                {split &&
                  FACTIONS_LIST.flatMap((id) =>
                    SUB_IDS[id].map((subId) => {
                      const pos = NODE_POSITIONS[subId];
                      const persona = PERSONAS.find((item) => item.id === subId);
                      if (!pos || !persona) return null;
                      const meta = FACTIONS[id];
                      return (
                        <line
                          key={`subline-${subId}`}
                          x1="380"
                          y1="280"
                          x2={pos.x}
                          y2={pos.y}
                          className={cn("interface-line", selectedId === subId && "is-active")}
                          stroke={meta.color}
                        />
                      );
                    })
                  )}

                {split && (
                  <g className="private-links" aria-hidden="true">
                    <path d="M 704 218 C 756 336 744 414 668 490" />
                    <path d="M 76 218 C 20 330 26 418 88 486" />
                    <path d="M 704 98 C 390 24 266 36 76 92" />
                  </g>
                )}

                {FACTIONS_LIST.map((id) => {
                  const hub = NODE_POSITIONS[id];
                  const meta = FACTIONS[id];
                  const persona = PERSONAS.find((item) => item.id === id);
                  const isSelected = selectedId === id;
                  return (
                    <g
                      key={`hub-${id}`}
                      className={cn("map-node map-node--hub", isSelected && "is-selected")}
                      onClick={() => pick(id)}
                      role="button"
                      tabIndex={0}
                      aria-label={`读取 ${persona?.name ?? meta.char} 的信息`}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          pick(id);
                        }
                      }}
                    >
                      <rect x={hub.x - 44} y={hub.y - 36} width="88" height={split ? 84 : 90} className="node-hit-area" />
                      <circle cx={hub.x} cy={hub.y} r={split ? 23 : 29} fill="#10120e" stroke={meta.color} />
                      {isSelected ? (
                        <circle cx={hub.x} cy={hub.y} r={split ? 32 : 38} className="node-hit" stroke={meta.color} />
                      ) : null}
                      <text x={hub.x} y={hub.y + 5} textAnchor="middle" className="map-node-char" fill={meta.color}>
                        {meta.char}
                      </text>
                      <text x={hub.x} y={hub.y + (split ? 43 : 49)} textAnchor="middle" className="map-node-role">
                        {persona?.short === meta.char ? meta.title : `阵营${meta.char}`}
                      </text>
                    </g>
                  );
                })}

                {split &&
                  FACTIONS_LIST.flatMap((id) =>
                    SUB_IDS[id].map((subId) => {
                      const pos = NODE_POSITIONS[subId];
                      const persona = PERSONAS.find((item) => item.id === subId);
                      if (!pos || !persona) return null;
                      const meta = FACTIONS[id];
                      const isSelected = selectedId === subId;
                      return (
                        <g
                          key={`sub-${subId}`}
                          className={cn("map-node map-node--sub", isSelected && "is-selected")}
                          onClick={() => pick(subId)}
                          role="button"
                          tabIndex={0}
                          aria-label={`读取 ${persona.name} 的信息`}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              pick(subId);
                            }
                          }}
                        >
                          <line x1={pos.x} y1={pos.y} x2={NODE_POSITIONS[id].x} y2={NODE_POSITIONS[id].y} className="inner-line" />
                          <rect x={pos.x - 38} y={pos.y - 28} width="76" height="72" className="node-hit-area" />
                          <circle cx={pos.x} cy={pos.y} r="19" fill="#10120e" stroke={meta.color} />
                          {isSelected ? <circle cx={pos.x} cy={pos.y} r="27" className="node-hit" stroke={meta.color} /> : null}
                          <text x={pos.x} y={pos.y + 4} textAnchor="middle" className="map-node-short" fill={meta.color}>
                            {persona.short}
                          </text>
                          <text x={pos.x} y={pos.y + 31} textAnchor="middle" className="map-node-role map-node-role--sub">
                            {persona.kind}
                          </text>
                        </g>
                      );
                    })
                  )}
              </svg>
            </div>

            <div className="faction-legend">
              <span>
                <i className="legend-line legend-line--solid" /> 正式关系
              </span>
              <span>
                <i className="legend-line legend-line--dashed" /> 非正式利益
              </span>
              <span className="faction-legend__hint">
                点击节点 <ArrowUpRight />
              </span>
            </div>

            <div className="faction-score-strip">
              <div>
                <span className="label">可见实体</span>
                <strong>{split ? "12" : "04"}</strong>
                <small>{split ? "决策人 + 接口" : "名义阵营"}</small>
              </div>
              <div>
                <span className="label">可谈判接口</span>
                <strong>{split ? "04" : "01"}</strong>
                <small>{split ? "不必经过全阵营" : "只剩公开代表"}</small>
              </div>
              <div>
                <span className="label">决策同频</span>
                <strong>{split ? "41%" : "84%"}</strong>
                <small>示意读数，不是统计</small>
              </div>
            </div>
          </div>

          <div className="persona-panel" key={selected.id}>
            <div className="persona-panel__top">
              <span className="label">人物档案 / PRIVATE VALUATION</span>
              <span className="persona-panel__badge" style={{ borderColor: FACTIONS[selected.faction].color, color: FACTIONS[selected.faction].color }}>
                {FACTIONS[selected.faction].char} · {FACTIONS[selected.faction].title}
              </span>
            </div>
            <div className="persona-panel__identity">
              <span className="persona-panel__seal" style={{ borderColor: FACTIONS[selected.faction].color, color: FACTIONS[selected.faction].color }}>
                {FACTIONS[selected.faction].char}
              </span>
              <div>
                <h3>{selected.name}</h3>
                <p>{selected.role}</p>
              </div>
            </div>

            <blockquote className="persona-quote">
              <span>“</span>
              {selected.quote}
            </blockquote>

            <dl className="persona-facts">
              <div>
                <dt>他真正要的</dt>
                <dd>{selected.wants}</dd>
              </div>
              <div>
                <dt>他真正怕的</dt>
                <dd>{selected.fears}</dd>
              </div>
              <div>
                <dt>可能交换的价码</dt>
                <dd>{selected.price}</dd>
              </div>
            </dl>

            <div className="persona-panel__read">
              <span className="label">给你的读法 / HOW TO READ THIS</span>
              <p>{privateNote(selected)}</p>
            </div>

            <div className="persona-panel__footer">
              <span className={cn("persona-kind", `persona-kind--${selected.kind}`)}>{selected.kind}</span>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setSplit(true);
                  setSelectedId("bing-3");
                }}
              >
                看一个真正的接口
                <ArrowUpRight />
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal className="faction-note" delay={80}>
          <span className="label">一句结构性判断 / THE SEAM</span>
          <p>
            不要问“他们为什么这样对我”。问：<span className="ink-underline">谁在这个决定里获益，谁承担成本，谁有资格接班。</span>
            真正的对手可能不是那个签字的人，而是那个让签字变得必须的旧规则；真正的盟友，也未必愿意为你支付规则改变的成本。
          </p>
        </Reveal>
      </div>
    </section>
  );
}
