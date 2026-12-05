import { useState } from "react";
import { MOVES } from "@/data/content";
import { cn } from "@/utils/cn";
import { ArrowUpRight, DotMeter, Reveal, SectionHead } from "./ui";

function MoveDiagram({ variant }: { variant: string }) {
  return (
    <div className="move-diagram" key={variant}>
      <div className="move-diagram__tag">
        <span className="label">结构示意 / SCHEMATIC</span>
        <span>{variant === "disclose" ? "同时暴露" : variant === "threat" ? "引入共同损失" : variant === "shift" ? "迁移价值轴" : "创造价格信号"}</span>
      </div>
      <svg viewBox="0 0 420 270" role="img" aria-label="四种棋法的关系结构示意图">
        <defs>
          <marker id={`arrow-${variant}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
          </marker>
        </defs>

        <g className="diagram-grid">
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`v${i}`} x1={30 + i * 45} y1="30" x2={30 + i * 45} y2="240" />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <line key={`h${i}`} x1="30" y1={30 + i * 52.5} x2="390" y2={30 + i * 52.5} />
          ))}
        </g>

        {variant === "disclose" && (
          <g className="diagram-scene">
            <circle cx="210" cy="137" r="68" className="diagram-ring" />
            <circle cx="210" cy="137" r="43" className="diagram-ring diagram-ring--faint" />
            {[
              [95, 75],
              [327, 78],
              [88, 201],
              [331, 196],
              [210, 44],
              [210, 230],
              [48, 138],
              [372, 138],
            ].map(([x, y], index) => (
              <g key={`${x}-${y}`}>
                <line x1="210" y1="137" x2={x} y2={y} className="diagram-fuse" style={{ animationDelay: `${index * 80}ms` }} />
                <circle cx={x} cy={y} r="12" className="diagram-outer" />
                <circle cx={x} cy={y} r="3" className="diagram-outer-mark" />
              </g>
            ))}
            <rect x="191" y="118" width="38" height="38" className="diagram-center" />
            <text x="210" y="142" textAnchor="middle" className="diagram-label diagram-label--center">
              你
            </text>
            <text x="210" y="266" textAnchor="middle" className="diagram-caption">
              一次公开 → 所有节点同时被唤醒
            </text>
          </g>
        )}

        {variant === "threat" && (
          <g className="diagram-scene">
            <polygon points="338,48 388,108 327,137 288,82" className="diagram-threat" />
            <text x="338" y="92" textAnchor="middle" className="diagram-label diagram-label--red">
              共同损失
            </text>
            {[
              [96, 88, "甲"],
              [94, 196, "丙"],
              [238, 210, "丁"],
              [237, 72, "乙"],
            ].map(([x, y, name], index) => (
              <g key={name}>
                <line x1={Number(x)} y1={Number(y)} x2="338" y2="96" className="diagram-link diagram-link--red" style={{ animationDelay: `${index * 90}ms` }} />
                <circle cx={Number(x)} cy={Number(y)} r="20" className="diagram-outer" />
                <text x={Number(x)} y={Number(y) + 4} textAnchor="middle" className="diagram-label">
                  {name}
                </text>
              </g>
            ))}
            <line x1="164" y1="127" x2="278" y2="229" className="diagram-link diagram-link--faint" />
            <rect x="135" y="112" width="58" height="32" className="diagram-center diagram-center--small" />
            <text x="164" y="133" textAnchor="middle" className="diagram-label diagram-label--center">
              你
            </text>
            <text x="210" y="262" textAnchor="middle" className="diagram-caption">
              共同风险先于共同理解发生
            </text>
          </g>
        )}

        {variant === "shift" && (
          <g className="diagram-scene">
            <g className="diagram-old-board">
              {Array.from({ length: 5 }, (_, i) => (
                <g key={i}>
                  <line x1={52 + i * 22} y1="65" x2={52 + i * 22} y2="193" />
                  <line x1="52" y1={65 + i * 32} x2="140" y2={65 + i * 32} />
                </g>
              ))}
              <circle cx="96" cy="129" r="8" className="diagram-outer" />
              <circle cx="52" cy="65" r="5" className="diagram-old-mark" />
              <circle cx="140" cy="193" r="5" className="diagram-old-mark" />
              <text x="96" y="224" textAnchor="middle" className="diagram-caption">
                旧局 / 旧定价
              </text>
            </g>
            <path d="M167 129 C190 129 190 129 214 129" className="diagram-arrow" markerEnd={`url(#arrow-${variant})`} />
            <g className="diagram-new-board">
              {Array.from({ length: 5 }, (_, i) => (
                <g key={i}>
                  <line x1={248 + i * 22} y1="58" x2={248 + i * 22} y2="186" />
                  <line x1="248" y1={58 + i * 32} x2="336" y2={58 + i * 32} />
                </g>
              ))}
              <rect x="294" y="88" width="22" height="22" className="diagram-center" />
              <circle cx="270" cy="122" r="5" className="diagram-new-mark" />
              <circle cx="314" cy="90" r="5" className="diagram-new-mark" />
              <circle cx="292" cy="154" r="5" className="diagram-new-mark" />
              <text x="292" y="224" textAnchor="middle" className="diagram-caption diagram-caption--red">
                新局 / 新价值轴
              </text>
            </g>
            <text x="210" y="36" textAnchor="middle" className="diagram-caption">
              避免在旧战场请求胜利
            </text>
          </g>
        )}

        {variant === "controlled" && (
          <g className="diagram-scene">
            <rect x="152" y="96" width="54" height="54" className="diagram-center" />
            <text x="179" y="128" textAnchor="middle" className="diagram-label diagram-label--center">
              你
            </text>
            {[
              [67, 60, "01"],
              [338, 66, "02"],
              [65, 202, "03"],
              [335, 200, "04"],
              [86, 128, "05"],
              [330, 135, "06"],
            ].map(([x, y, label], index) => (
              <g key={label}>
                <line x1="179" y1="124" x2={Number(x)} y2={Number(y)} className="diagram-link--dashed" />
                <circle cx={Number(x)} cy={Number(y)} r="15" className="diagram-mine" style={{ animationDelay: `${index * 40}ms` }} />
                <text x={Number(x)} y={Number(y) + 3} textAnchor="middle" className="diagram-mine-label">
                  {String(label).replace("0", "")}
                </text>
              </g>
            ))}
            <line x1="206" y1="123" x2="276" y2="88" className="diagram-chosen-line" />
            <circle cx="291" cy="82" r="20" className="diagram-chosen-ring" />
            <circle cx="291" cy="82" r="12" className="diagram-chosen-core" />
            <text x="291" y="86" textAnchor="middle" className="diagram-label diagram-label--center">
              07
            </text>
            <text x="291" y="117" textAnchor="middle" className="diagram-caption diagram-caption--red">
              一颗雷，一个价
            </text>
            <text x="210" y="250" textAnchor="middle" className="diagram-caption">
              保留其余旧账作为偿付顺序，而非同步引爆
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function Moves() {
  const [active, setActive] = useState(MOVES[0].id);
  const move = MOVES.find((item) => item.id === active) ?? MOVES[0];

  return (
    <section id="moves" className="section moves-section">
      <div className="page-width">
        <Reveal>
          <SectionHead
            index="02"
            eyebrow="不是银弹 / FOUR TRADES"
            title={
              <>
                真正改变终局的，
                <br />
                不是“公开全部”，而是<span className="ink-accent">改变交换条件</span>。
              </>
            }
            lead="把“引爆”当成一种定价事件，而不是情绪的高潮。你能选择的不是要不要爆炸，而是让谁、在什么时间、以什么价格重新计算你。"
          />
        </Reveal>

        <Reveal className="moves-layout" delay={80}>
          <div className="moves-tabs" role="tablist" aria-label="四种棋法">
            {MOVES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cn("move-tab", active === item.id && "is-active")}
                role="tab"
                aria-selected={active === item.id}
                aria-controls={`move-panel-${item.id}`}
                id={`move-tab-${item.id}`}
                onClick={() => setActive(item.id)}
              >
                <span className="move-tab__letter">{item.index}</span>
                <span className="move-tab__body">
                  <b>{item.name}</b>
                  <em>{item.english}</em>
                </span>
                <ArrowUpRight className="move-tab__arrow" />
              </button>
            ))}
            <div className="moves-tabs__note">
              <span className="label">组合建议</span>
              <p>新局置换为里，局部引爆为表，共同威胁为时，并表重组为出口。</p>
            </div>
          </div>

          <div
            id={`move-panel-${move.id}`}
            className="move-panel"
            role="tabpanel"
            aria-labelledby={`move-tab-${move.id}`}
          >
            <div className="move-panel__heading">
              <div className="move-panel__number">{move.index}</div>
              <div>
                <span className="label">{move.english}</span>
                <h3>{move.name}</h3>
              </div>
              <span className="move-panel__status">不是一种棋法，是一种交换</span>
            </div>

            <p className="move-panel__thesis">{move.thesis}</p>

            <div className="move-panel__grid">
              <MoveDiagram variant={move.id} />
              <div className="move-panel__details">
                <div>
                  <span className="label">操作逻辑 / HOW IT WORKS</span>
                  <p>{move.operation}</p>
                </div>
                <div className="move-conditions">
                  <div>
                    <span className="label label--good">成立条件</span>
                    <ul>
                      {move.works.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="label label--bad">必输前提</span>
                    <ul>
                      {move.breaks.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="move-panel__bottom">
              <div className="move-meters">
                {move.meters.map((meter) => (
                  <div key={meter.label}>
                    <span>{meter.label}</span>
                    <DotMeter value={meter.value} />
                  </div>
                ))}
              </div>
              <p className="move-verdict">
                <span className="label">判读</span>
                {move.verdict}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
