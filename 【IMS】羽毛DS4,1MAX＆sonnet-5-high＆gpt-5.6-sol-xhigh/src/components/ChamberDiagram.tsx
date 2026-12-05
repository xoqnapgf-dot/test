import { useState } from "react";
import { chamberNodes } from "@/data/dossier";
import { Icon } from "./Icons";
import { cn } from "@/utils/cn";

const positions: Record<string, { x: number; y: number }> = {
  arrays: { x: 492, y: 92 },
  vitrine: { x: 492, y: 272 },
  sensors: { x: 322, y: 198 },
  power: { x: 762, y: 182 },
  lock: { x: 212, y: 307 },
  window: { x: 692, y: 340 },
  drain: { x: 356, y: 374 },
};

export function ChamberDiagram() {
  const [selected, setSelected] = useState("vitrine");
  const current = chamberNodes.find((n) => n.id === selected) ?? chamberNodes[0];

  return (
    <div className="chamber">
      <div className="chamber-figure">
        <div className="chamber-figure-head">
          <div>
            <span className="mono">DRAWING SL-9 / SHEET 04</span>
            <b>收容单元纵剖面</b>
          </div>
          <div className="chamber-figure-meta">
            <span>SECTION A–A</span>
            <span>SCALE 1:120</span>
            <span>REV. 14</span>
          </div>
        </div>

        <div className="chamber-svgwrap">
          <svg
            viewBox="0 0 900 460"
            role="img"
            aria-labelledby="chamber-svg-title chamber-svg-desc"
            className="chamber-svg"
          >
            <title id="chamber-svg-title">第 9 地下实验区收容单元纵剖面</title>
            <desc id="chamber-svg-desc">
              一个地下收容室的工程剖面：顶部为无影照明阵列，中央为开放式展台，左侧是气动光锁与入口，右侧是配电间与观测廊。图中的编号可以选中，查看每个系统说明。
            </desc>
            <defs>
              <pattern id="earthHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="7" stroke="#b9b19f" strokeWidth="0.6" opacity="0.6" />
              </pattern>
              <pattern id="concHatch" width="14" height="14" patternUnits="userSpaceOnUse">
                <path d="M0 14 14 0M-3 3 3 -3M11 17 17 11" stroke="#b9b19f" strokeWidth="0.45" opacity="0.5" />
              </pattern>
              <linearGradient id="lampGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c9a85f" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#c9a85f" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* drawing bounds */}
            <rect x="32" y="34" width="836" height="396" fill="#f7f4ea" stroke="#d6d0c1" strokeWidth="1" />
            <path d="M32 34h836M32 382h836" stroke="#b9b19f" strokeWidth="0.7" strokeDasharray="2 4" />

            {/* surface + strata */}
            <path d="M32 56h836" stroke="#191913" strokeWidth="1.1" />
            <rect x="32" y="56" width="836" height="28" fill="url(#earthHatch)" opacity="0.38" />
            <text x="44" y="49" className="svg-micro">± 0.00 · 地表 / GROUND LEVEL</text>
            <text x="744" y="49" className="svg-micro">NELLIS · SUBLEVEL 9</text>
            <path d="M850 56v328" stroke="#b9b19f" strokeWidth="0.7" strokeDasharray="2 3" />
            <text x="856" y="214" transform="rotate(90 856 214)" className="svg-micro" textAnchor="middle">
              − 61 m / WELDED TUFF
            </text>

            {/* outer structure */}
            <rect x="74" y="112" width="750" height="250" fill="none" stroke="#191913" strokeWidth="1.4" />
            <rect x="74" y="112" width="750" height="250" fill="url(#concHatch)" opacity="0.2" />
            <text x="86" y="128" className="svg-micro">REINFORCED CONCRETE · 1.8 m</text>

            {/* service corridor */}
            <rect x="96" y="292" width="212" height="70" fill="#f3f0e7" stroke="#191913" strokeWidth="1" />
            <text x="100" y="286" className="svg-micro">OUTER CORRIDOR · 8,400 lx</text>
            {[154, 212, 270].map((x) => (
              <path key={x} d={`M${x} 292v70`} stroke="#b9b19f" strokeWidth="0.7" strokeDasharray="2 3" />
            ))}
            <path d="M136 292v70M236 292v70" stroke="#191913" strokeWidth="2" />
            <path d="M136 292q34 35 0 70" fill="none" stroke="#b9b19f" strokeWidth="0.7" />
            <text x="142" y="337" className="svg-micro">光锁 01</text>
            <text x="242" y="337" className="svg-micro">光锁 02</text>
            <path d="M96 326h212" stroke="#b9b19f" strokeWidth="0.5" strokeDasharray="1 5" />
            <text x="104" y="322" className="svg-micro">24,000 lx</text>
            <path d="M74 362v38M308 362v38" stroke="#b9b19f" strokeWidth="0.5" />

            {/* chamber */}
            <rect x="310" y="128" width="356" height="230" fill="#fbfaf5" stroke="#191913" strokeWidth="1.2" />
            <path
              d="M334 128h308l20 20v190l-20 20H334l-20-20V148Z"
              fill="none"
              stroke="#191913"
              strokeWidth="0.9"
            />
            <text x="438" y="122" className="svg-micro">收容核心 / CONTAINMENT CORE</text>
            <text x="452" y="351" className="svg-micro">NO SHADOW ZONE</text>

            {/* ceiling arrays */}
            <rect x="326" y="138" width="324" height="5" fill="#191913" opacity="0.8" />
            {[352, 412, 472, 532, 592].map((x) => (
              <g key={x}>
                <rect x={x} y="143" width="40" height="7" fill="#fbfaf5" stroke="#191913" strokeWidth="0.8" />
                <path d={`M${x + 4} 150  ${x - 14} 238  ${x + 58} 238  ${x + 36} 150Z`} fill="url(#lampGlow)" />
                <path d={`M${x + 8} 155v62M${x + 20} 155v74M${x + 32} 155v62`} stroke="#b9b19f" strokeWidth="0.45" strokeDasharray="2 4" opacity="0.8" />
              </g>
            ))}
            <rect x="326" y="190" width="5" height="116" fill="#191913" opacity="0.7" />
            <rect x="645" y="190" width="5" height="116" fill="#191913" opacity="0.7" />
            <text x="332" y="164" className="svg-micro">32 × LED · 5600 K</text>

            {/* shadow traps */}
            <path d="M314 336h18v-18M662 336h-18v-18M314 166h12M662 166h-12" stroke="#b53f25" strokeWidth="1.2" />

            {/* plinth + feather */}
            <rect x="458" y="286" width="76" height="8" fill="#f3f0e7" stroke="#191913" strokeWidth="1" />
            <rect x="474" y="294" width="44" height="26" fill="#eeeade" stroke="#191913" strokeWidth="0.9" />
            <path d="M466 320h60" stroke="#191913" strokeWidth="1.2" />
            <path d="M470 266h8M470 266l2 30h4l2-30Z" fill="#fff" stroke="#6d6a5d" strokeWidth="0.7" />
            <path d="M474 266c18-10 39-11 54-4-13 12-34 17-54 10Z" fill="#fbfaf5" stroke="#6d6a5d" strokeWidth="0.8" />
            <path d="M477 269l44-4M480 272l42-5M483 275l38-4M486 278l33-4M489 281l27-3" stroke="#b9b19f" strokeWidth="0.45" />
            <path d="M447 264h26M447 264v8" stroke="#b9b19f" strokeWidth="0.6" />
            <text x="440" y="260" className="svg-micro">SPECIMEN</text>
            <path d="M520 255 546 246" stroke="#b9b19f" strokeWidth="0.5" />
            <text x="549" y="245" className="svg-micro">44.7 cm</text>

            {/* power room */}
            <rect x="714" y="132" width="98" height="142" fill="#f3f0e7" stroke="#191913" strokeWidth="1" />
            <text x="718" y="145" className="svg-micro">POWER</text>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={728 + i * 25} y="172" width="17" height="58" fill="#fbfaf5" stroke="#191913" strokeWidth="0.8" />
                <rect x={731 + i * 25} y="211" width="11" height="15" fill="#191913" opacity="0.8" />
                <text x={736 + i * 25} y="245" className="svg-micro" textAnchor="middle">
                  {["A", "B", "C"][i]}
                </text>
              </g>
            ))}
            <path d="M740 160h48" stroke="#191913" strokeWidth="0.7" />
            <text x="716" y="290" className="svg-micro">ATS &lt; 18 ms</text>

            {/* observation gallery */}
            <rect x="700" y="300" width="112" height="86" fill="#f3f0e7" stroke="#191913" strokeWidth="1" />
            <path d="M700 300v86" stroke="#191913" strokeWidth="2" />
            <path d="M704 316h38v20h-38zM704 344h38v20h-38z" fill="none" stroke="#b9b19f" strokeWidth="0.8" />
            <text x="708" y="384" className="svg-micro">OBSERVATION</text>
            <text x="708" y="294" className="svg-micro">观测廊 3 人</text>

            {/* dimensions */}
            <path d="M310 392v14M666 392v14M310 399h356" stroke="#b9b19f" strokeWidth="0.7" />
            <text x="470" y="412" className="svg-micro" textAnchor="middle">
              9.6 m（净）
            </text>
            <path d="M310 118h-8M310 348h-8M302 118v230" stroke="#b9b19f" strokeWidth="0.6" />
            <text x="290" y="238" transform="rotate(-90 290 238)" className="svg-micro" textAnchor="middle">
              6.2 m
            </text>

            {/* node markers */}
            {chamberNodes.map((node) => {
              const pos = positions[node.id];
              const isSel = selected === node.id;
              return (
                <g
                  key={node.id}
                  className={cn("ch-node", isSel && "is-selected")}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.no} ${node.label}：${node.summary}`}
                  aria-pressed={isSel}
                  onClick={() => setSelected(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(node.id);
                    }
                  }}
                  transform={`translate(${pos.x} ${pos.y})`}
                >
                  <circle r="13" className="ch-node-hit" />
                  <circle r="9.5" className="ch-node-ring" />
                  <text textAnchor="middle" y="3" className="ch-node-text">
                    {node.no}
                  </text>
                  <circle r="17" className="ch-node-sel" />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="chamber-legend" role="group" aria-label="选择图中编号查看系统说明">
          {chamberNodes.map((n) => (
            <button
              key={n.id}
              type="button"
              className={cn("ch-leg", selected === n.id && "is-active")}
              onClick={() => setSelected(n.id)}
              aria-pressed={selected === n.id}
            >
              <span>{n.no}</span>
              {n.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chamber-detail" aria-live="polite">
        <div className="chamber-detail-top">
          <span className="mono">NODE {current.no} / 07</span>
          <Icon name="target" size={15} />
        </div>
        <h3>{current.label}</h3>
        <div className="chamber-detail-en">{current.en}</div>
        <p>{current.detail}</p>
        <div className="chamber-specs">
          {current.spec.map((s) => (
            <div key={s} className="chamber-spec">
              <span aria-hidden="true">+</span>
              {s}
            </div>
          ))}
        </div>
        <div className="chamber-detail-foot mono">
          依据附件 15 / 附件 19 / SL-9 工程图集
        </div>
      </div>
    </div>
  );
}
