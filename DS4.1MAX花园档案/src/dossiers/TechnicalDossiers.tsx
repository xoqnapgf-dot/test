import { useState } from "react";
import {
  ArrowRight,
  Braces,
  ChevronRight,
  Command,
  CornerDownLeft,
  Cpu,
  Network,
  RotateCcw,
  ShieldCheck,
  Square,
} from "lucide-react";
import type { Character } from "../data/archive";

/* --------------------------------------------------------------------------
   ALGORITHM — terminal dossier
   -------------------------------------------------------------------------- */

const commands: Record<string, string[]> = {
  help: [
    "AVAILABLE DIRECTIVES:",
    "  HELP      THIS LIST",
    "  WHOAMI    IDENTITY QUERY",
    "  AXIOMS    CONSTRUCTION PRINCIPLES",
    "  ORIGIN    SOURCE RECORD",
    "  ASCEND    NEXT CONSTRUCTION STEP",
    "  CLEAR     CLEAR THIS TERMINAL",
  ],
  whoami: [
    "ENTITY........ ALGORITHM / 算法",
    "CLASS......... GUIDE / 非人形演算体（推定）",
    "ORIGIN........ NOT RECORDED IN SOURCE",
    "FUNCTION...... REWRITE THE QUESTION AS AXIOMS",
    "OBSERVABILITY. LOW — NO STABLE APPEARANCE",
  ],
  axioms: [
    "AX-01  DO NOT APPROACH FROM BELOW.",
    "AX-02  INFINITY CANNOT BE REACHED BY ARRIVAL.",
    "AX-03  CONSTRUCT AN EXISTENCE AXIOM.",
    "AX-04  BYPASS THE INACCESSIBLE; DO NOT CLIMB IT.",
    "AX-05  WHAT IS ABOVE IS ALSO A CONSTRUCTION.",
  ],
  origin: [
    "SOURCE RECORD: 'ALGORITHM SAID…'",
    "NO BODY. NO AUTHOR. NO FIRST APPEARANCE.",
    "THE ARCHIVE DECLINES TO INVENT AN ORIGIN.",
    "STATUS: OPEN QUESTION.",
  ],
  ascend: [
    "> CREATE EXISTENCE AXIOM",
    "> CROSS THE INACCESSIBLE CARDINAL",
    "> CROSS THE STRONGLY UNFOLDABLE CARDINAL",
    "> MEASURABLE CARDINAL / STRONG CARDINAL / SUPERSTRONG CARDINAL…",
    "> TOWER LEVEL 01 COMPLETE. ℵ₁ ACQUIRED.",
  ],
};

type Line = { id: number; text: string; kind: "system" | "input" | "reply" };

function AlgorithmTerminal() {
  const [lines, setLines] = useState<Line[]>([
    { id: 0, text: "ARCHIVE-CONSOLE v∞.46 — connected to file GD-001", kind: "system" },
    { id: 1, text: "Type HELP for available directives. The subject is listening.", kind: "system" },
  ]);
  const [value, setValue] = useState("");
  const [counter, setCounter] = useState(2);

  const execute = (raw: string) => {
    const command = raw.trim().toLowerCase();
    if (!command) return;
    if (command === "clear") {
      setLines([]);
      setValue("");
      return;
    }
    const response = commands[command] ?? [
      `UNRECOGNIZED DIRECTIVE: '${raw.trim()}'`,
      "THE ALGORITHM DOES NOT GUESS. TRY HELP.",
    ];
    setLines((current) => [
      ...current.slice(-14),
      { id: counter, text: `you@archive:~$ ${raw.trim()}`, kind: "input" },
      ...response.map((text, index) => ({
        id: counter + index + 1,
        text,
        kind: "reply" as const,
      })),
    ]);
    setCounter((current) => current + response.length + 1);
    setValue("");
  };

  return (
    <div className="al-terminal">
      <div className="al-terminal-bar">
        <span className="al-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>algorithm://garden/axiom-constructor</span>
        <span className="al-status"><i aria-hidden="true" /> LIVE</span>
      </div>
      <div className="al-terminal-body" aria-live="polite">
        {lines.map((line) => (
          <p key={line.id} className={`al-line is-${line.kind}`}>
            {line.text}
          </p>
        ))}
      </div>
      <form
        className="al-terminal-input"
        onSubmit={(event) => {
          event.preventDefault();
          execute(value);
        }}
      >
        <span aria-hidden="true">you@archive:~$</span>
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="向算法终端输入指令"
          spellCheck={false}
          autoComplete="off"
          placeholder="help"
        />
        <button type="submit" aria-label="执行指令">
          <CornerDownLeft size={12} strokeWidth={1.4} aria-hidden="true" />
        </button>
      </form>
      <div className="al-quick" aria-label="快捷指令">
        {["help", "whoami", "axioms", "ascend"].map((command) => (
          <button key={command} onClick={() => execute(command)}>
            /{command}
          </button>
        ))}
      </div>
    </div>
  );
}

function RecursiveGlyph() {
  return (
    <svg viewBox="0 0 300 300" className="al-recursive" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, index) => {
        const size = 286 - index * 22;
        const offset = (300 - size) / 2 + index * 1.2;
        return (
          <rect
            key={index}
            x={offset}
            y={offset - index * 1.7}
            width={size}
            height={size}
            fill="none"
            stroke="rgba(143,232,200,.18)"
            strokeWidth="0.6"
            transform={`rotate(${index * 1.3} 150 150)`}
            strokeDasharray={index % 3 === 0 ? "1 4" : undefined}
          />
        );
      })}
      <circle cx="150" cy="150" r="63" fill="none" stroke="rgba(143,232,200,.45)" strokeWidth="0.7" strokeDasharray="2 5" />
      <circle cx="150" cy="150" r="3" fill="#8fe8c8" />
      <text x="150" y="115" textAnchor="middle" fill="rgba(143,232,200,.6)" style={{ fontFamily: "var(--mono)", fontSize: 7, letterSpacing: 1.6 }}>
        AXIOM / ASCEND
      </text>
      <text x="150" y="192" textAnchor="middle" fill="rgba(143,232,200,.3)" style={{ fontFamily: "var(--mono)", fontSize: 6, letterSpacing: 1.2 }}>
        ℵ₀ → ℵ₁ → ?
      </text>
    </svg>
  );
}

export function AlgorithmDossier({ character }: { character: Character }) {
  return (
    <article className="al-root">
      <div className="al-scan" aria-hidden="true" />
      <div className="al-inner">
        <header className="al-head">
          <span className="al-brand"><Braces size={15} strokeWidth={1.2} /> ALGORITHM // ENTITY LOG</span>
          <span>NODE 001 — CONNECTION STABLE</span>
          <span>ENCRYPTION: ∅</span>
        </header>

        <div className="al-grid">
          <div className="al-left">
            <div className="al-kicker">
              <span>01 / SUBJECT</span>
              <span>NOT HUMAN / NOT MACHINE / NOT ABSENT</span>
            </div>
            <h1 className="al-title">
              <span>算法</span>
              <em>ALGORITHM</em>
            </h1>
            <p className="al-epithet">{character.epithet}</p>
            <p className="al-role">{character.role}</p>

            <blockquote className="al-quote">
              <span aria-hidden="true">&gt;</span>
              {character.quotes[0].text}
              <cite>{character.quotes[0].source}</cite>
            </blockquote>

            <div className="al-facts">
              {character.facts.map((fact) => (
                <div key={fact.label}>
                  <span>{fact.label}</span>
                  <strong>{fact.value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="al-right">
            <div className="al-viewport">
              <img src={character.image} alt="算法的概念重构像：由白色丝线与几何结构组成的非人形光影。" />
              <div className="al-viewport-ui" aria-hidden="true">
                <span>VISUAL RECONSTRUCTION</span>
                <span>CONFIDENCE / LOW</span>
                <i className="al-reticle" />
                <i className="al-crosshair x" />
                <i className="al-crosshair y" />
              </div>
              <div className="al-scanlines" aria-hidden="true" />
            </div>
            <div className="al-glyph-panel">
              <RecursiveGlyph />
              <div className="al-telemetry">
                <div><span>recursion_depth</span><strong>ω + 1</strong></div>
                <div><span>body_detected</span><strong>FALSE</strong></div>
                <div><span>axioms_created</span><strong>∞</strong></div>
              </div>
            </div>
          </div>
        </div>

        <div className="al-command-grid">
          <AlgorithmTerminal />
          <div className="al-deposition">
            <span className="al-sec-label">INTERCEPTED DIALOGUE / 对话残片</span>
            <div className="al-dialogue">
              <p><b>莫哲：</b>“我无法自下而上。”</p>
              <p><b>算法：</b>“无限的性质就是永远也无法抵达。所以我们在做的是构建数学公理。绕过这个不可达的性质进行证明。”</p>
              <p><b>算法：</b>“创造一个存在公理。向上。”</p>
            </div>
            <div className="al-note">
              <ShieldCheck size={13} strokeWidth={1.3} aria-hidden="true" />
              <p>{character.reconstruction}</p>
            </div>
          </div>
        </div>

        <div className="al-logs">
          {character.sections.map((section, index) => (
            <div className="al-log" key={section.title}>
              <span className="al-log-index">LOG_{String(index + 1).padStart(2, "0")}</span>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
              {section.source && <small>{section.source}</small>}
            </div>
          ))}
        </div>

        <div className="al-quotes">
          {character.quotes.slice(1).map((quote) => (
            <blockquote key={quote.source}>
              <span aria-hidden="true">“</span>
              <p>{quote.text}</p>
              <cite>{quote.source}{quote.note ? ` · ${quote.note}` : ""}</cite>
            </blockquote>
          ))}
        </div>

        <footer className="al-footer">
          <span>ENTITY HAS NOT REQUESTED A PORTRAIT.</span>
          <span>FILE REMAINS OPEN / GD—001</span>
          <span>ASCEND ↑</span>
        </footer>
      </div>
    </article>
  );
}

/* --------------------------------------------------------------------------
   FREMIN — observation dossier
   -------------------------------------------------------------------------- */

const topologyLayers = [
  {
    level: "L0",
    name: "万有公理宇宙",
    en: "OMNI-AXIOM UNIVERSE",
    detail:
      "可构造任何公理，包含 V、Ultimate-L 以及其它不可理解的集合论宇宙集群；也把矛盾与悖论作为自身的一部分。",
    position: "局部 / 被包含",
    source: "《银之网》7",
  },
  {
    level: "L1",
    name: "超视界拓扑网络",
    en: "TRANSFINITE TOPOLOGY NET",
    detail:
      "万有公理宇宙只是它的一个有限局部。微末分流上亦可存在无数不同的数学体系，无数嵌套的多宇宙构成节点。",
    position: "元结构 / 关系",
    source: "《杀死全人类》4",
  },
  {
    level: "L2",
    name: "over- 超视界拓扑网",
    en: "OVER TOPOLOGY NET",
    detail:
      "当超视界拓扑网也显得不够大时，anti-、over- 版本出现。曾经的大海变成封闭的池塘；更大的超巨结构网络随之诞生。",
    position: "扩展 / 套嵌",
    source: "《杀死全人类》4",
  },
  {
    level: "L3",
    name: "超巨结构网络",
    en: "MEGASTRUCTURE NET",
    detail:
      "连描述嵌套阶层的集合论系统也被作为单位，形成新的集合论体系。递归次数本身成为集合量，等级不再有线性上界。",
    position: "套娃 / 不可测绘",
    source: "P.22—23",
  },
];

function TopologyExplorer() {
  const [active, setActive] = useState(1);
  const layer = topologyLayers[active];

  return (
    <div className="fr-explorer">
      <div className="fr-explorer-head">
        <span>DIAGRAM 02 / 层级剖面</span>
        <span>SELECT A LAYER TO INSPECT</span>
      </div>
      <div className="fr-tabs" role="tablist" aria-label="拓扑层级">
        {topologyLayers.map((item, index) => (
          <button
            key={item.name}
            role="tab"
            aria-selected={active === index}
            className={active === index ? "is-active" : ""}
            onClick={() => setActive(index)}
          >
            <span>{item.level}</span>
            {item.name}
          </button>
        ))}
      </div>
      <div className="fr-diagram">
        <svg viewBox="0 0 760 320" aria-hidden="true">
          <g fill="none" stroke="rgba(32,67,87,.2)" strokeWidth="0.7">
            <circle cx="380" cy="160" r="145" />
            <circle cx="380" cy="160" r="118" />
            <circle cx="380" cy="160" r="90" />
            <circle cx="380" cy="160" r="61" strokeDasharray="2 6" />
          </g>
          {[
            [380, 42], [205, 98], [142, 200], [225, 278], [380, 300],
            [535, 278], [618, 200], [555, 98], [285, 155], [468, 176],
          ].map(([x, y], index) => (
            <g key={index}>
              <line x1="380" y1="160" x2={x} y2={y} stroke={`rgba(27,80,106,${0.13 + (index % 4) * 0.04})`} strokeWidth="0.65" strokeDasharray={index % 3 === 0 ? "2 5" : undefined} />
              <circle cx={x} cy={y} r={index === active ? 6 : 3} fill={index === active ? "#1c6285" : "#f4fafb"} stroke="#3b809c" strokeWidth="0.8" />
              {index === active && <circle cx={x} cy={y} r="13" fill="none" stroke="#1c6285" strokeWidth="0.7" strokeDasharray="1 3" />}
            </g>
          ))}
          <g transform="translate(380 160)" textAnchor="middle">
            <circle r="26" fill="#edf7f8" stroke="#1c6285" strokeWidth="0.8" />
            <text y="3" fill="#1c6285" style={{ fontFamily: "var(--mono)", fontSize: 9, letterSpacing: 1 }}>
              {layer.level}
            </text>
          </g>
          <text x="18" y="300" fill="rgba(32,67,87,.5)" style={{ fontFamily: "var(--mono)", fontSize: 6, letterSpacing: 1.5 }}>
            DIAGRAM NOT TO SCALE / NO COMPLETE SURVEY EXISTS
          </text>
        </svg>
        <div className="fr-diagram-tag">
          <span>ACTIVE NODE</span>
          <strong>{layer.level} / {layer.en}</strong>
          <em>{layer.position}</em>
        </div>
      </div>
      <div className="fr-layer-detail" aria-live="polite">
        <div className="fr-layer-num">{layer.level}</div>
        <div>
          <h3>{layer.name}</h3>
          <p>{layer.detail}</p>
          <span>{layer.source}</span>
        </div>
      </div>
    </div>
  );
}

export function FreminDossier({ character }: { character: Character }) {
  return (
    <article className="fr-root">
      <div className="fr-grid-bg" aria-hidden="true" />
      <div className="fr-inner">
        <header className="fr-head">
          <span>FIELD NOTES / OBSERVATION ARCHIVE</span>
          <span>F—002</span>
          <span>STATUS: PEER REVIEW PENDING</span>
        </header>

        <div className="fr-layout">
          <aside className="fr-sidebar">
            <div className="fr-portrait">
              <img src={character.image} alt="弗雷敏的概念复原肖像：冰蓝观测室中的研究者。" />
              <span className="fr-portrait-tag">RE—CONSTRUCTED PORTRAIT</span>
            </div>
            <div className="fr-index">
              <span className="fr-label">ARCHIVE INDEX</span>
              <a href="#fr-identity">01 / 身份</a>
              <a href="#fr-theory">02 / 学说</a>
              <a href="#fr-facts">03 / 登记项</a>
              <a href="#fr-evidence">04 / 证言</a>
              <a href="#fr-unseen">05 / 未观测</a>
            </div>
            <div className="fr-confidence">
              <span className="fr-label">CONFIDENCE LOG</span>
              <div><span>文本身份</span><strong>UNMARKED</strong></div>
              <div><span>性别</span><strong>UNSTATED</strong></div>
              <div><span>学说归属</span><strong>HIGH</strong></div>
            </div>
          </aside>

          <main className="fr-main">
            <div className="fr-title-block">
              <div className="fr-kicker">
                <span>OBSERVATION FILE</span>
                <i />
                <span>002 / 08</span>
              </div>
              <h1>弗雷敏</h1>
              <span className="fr-en">FREMIN / THE TOPOLOGIST</span>
              <p className="fr-role">{character.epithet} · {character.role}</p>
            </div>

            <blockquote className="fr-quote">
              <span className="fr-label">RECORDED STATEMENT / 01</span>
              <p>{character.quotes[0].text}</p>
              <cite>{character.quotes[0].source}</cite>
            </blockquote>

            <p className="fr-summary">{character.summary}</p>

            <div className="fr-note" id="fr-unseen">
              <span className="fr-note-mark">!</span>
              <div>
                <strong>未观测 / UNOBSERVED</strong>
                <p>{character.reconstruction}</p>
              </div>
            </div>

            <section id="fr-theory">
              <div className="fr-sec-head">
                <span>SECTION 02</span>
                <h2>为不可测绘之物命名</h2>
                <small>THE THEORY / 超视界公理学拓扑</small>
              </div>
              <TopologyExplorer />
            </section>

            <div className="fr-analysis" id="fr-identity">
              {character.sections.map((section, index) => (
                <article key={section.title}>
                  <span className="fr-article-index">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{section.title}</h3>
                    <p>{section.body}</p>
                    {section.source && <small>{section.source}</small>}
                  </div>
                </article>
              ))}
            </div>

            <section className="fr-registry" id="fr-facts">
              <div className="fr-sec-head">
                <span>SECTION 03</span>
                <h2>登记项</h2>
                <small>REGISTRY / 只在原文中出现过的信息</small>
              </div>
              <div className="fr-table">
                {character.facts.map((fact) => (
                  <div key={fact.label}>
                    <span>{fact.label}</span>
                    <strong>{fact.value}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="fr-evidence" id="fr-evidence">
              <div className="fr-sec-head">
                <span>SECTION 04</span>
                <h2>原文证言</h2>
                <small>DIRECT EVIDENCE / 保留引号</small>
              </div>
              {character.quotes.map((quote, index) => (
                <figure key={quote.source}>
                  <span>{String(index + 1).padStart(2, "0")} /</span>
                  <blockquote>{quote.text}</blockquote>
                  <figcaption>{quote.source}{quote.note ? ` · ${quote.note}` : ""}</figcaption>
                </figure>
              ))}
            </section>

            <footer className="fr-footer">
              <span>OBSERVATION CLOSED / F—002</span>
              <span>THE MAP DOES NOT CONTAIN THE TERRITORY</span>
            </footer>
          </main>
        </div>
      </div>
    </article>
  );
}

/* --------------------------------------------------------------------------
   OZYMANDIAS — operations dossier
   -------------------------------------------------------------------------- */

const factions = [
  {
    name: "叙事者",
    en: "NARRATOR",
    color: "#1f4bcc",
    detail: "设定一切。胜利条件是把所有东西都融入自己的叙事，包括对手的能力与失败。",
    counter: "写下“对手无法免疫我的叙事”。",
  },
  {
    name: "复制者",
    en: "COPIER",
    color: "#d86b2f",
    detail: "复制一切。任何被描述出来的能力，都会在下一瞬间被复制并据为己有。",
    counter: "复制对手的叙事功能，反写对手。",
  },
  {
    name: "进化者",
    en: "EVOLVER",
    color: "#2c7a5a",
    detail: "无限成长。劣势几回合之后，就会适应并免疫所有可能存在的攻击形式。",
    counter: "定向进化出免疫“剥夺能力叙事”的能力。",
  },
];

const simulationLines = [
  "叙事层抬升：写入「不可复制」命题。",
  "复制层回应：复制叙事者的叙事功能。",
  "进化层适应：生成叙事攻击免疫。",
  "改写皮亚诺公理中的「后继」定义。",
  "对手也改写你的改写；操作次数被重新计数。",
  "记录溢出：没有可收敛的胜负条件。",
  "推演继续。唯一稳定的是对下一次操作的争夺。",
];

function SuccessorSimulator() {
  const [rounds, setRounds] = useState(0);
  const [log, setLog] = useState<string[]>(["WAITING FOR FIRST OPERATION."]);

  const advance = () => {
    const next = rounds + 1;
    setRounds(next);
    setLog((current) => [
      `OP-${String(next).padStart(3, "0")} / ${simulationLines[(next - 1) % simulationLines.length]}`,
      ...current,
    ].slice(0, 4));
  };

  const reset = () => {
    setRounds(0);
    setLog(["WAITING FOR FIRST OPERATION."]);
  };

  return (
    <div className="oz-sim">
      <div className="oz-sim-head">
        <div>
          <span className="oz-label">OPERATION SUCCESSOR / 操作后继</span>
          <h3>比对手多一次，是否足够？</h3>
        </div>
        <div className="oz-op">
          <span>OPS</span>
          <strong>{String(rounds).padStart(3, "0")}</strong>
        </div>
      </div>
      <div className="oz-sim-body">
        <div className="oz-log" aria-live="polite">
          {log.map((line, index) => (
            <p key={`${line}-${index}`} className={index === 0 ? "is-latest" : ""}>
              <span aria-hidden="true">›</span> {line}
            </p>
          ))}
        </div>
        <div className="oz-meter" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, index) => (
            <i key={index} className={index < Math.min(rounds, 8) ? "is-on" : ""} />
          ))}
        </div>
        <div className="oz-sim-actions">
          <button className="oz-btn oz-btn--primary" onClick={advance}>
            执行一次操作后继
            <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button className="oz-btn" onClick={reset} aria-label="重置后继推演">
            <RotateCcw size={12} strokeWidth={1.5} aria-hidden="true" />
            重置
          </button>
        </div>
        <p className="oz-disclaimer">
          <Square size={8} strokeWidth={1.8} aria-hidden="true" />
          简化概念演示，不是战斗结果。原典的结论是：任何一方都能追加操作，因而胜负取决于操作后继的数量，而非单次破坏的大小。
        </p>
      </div>
    </div>
  );
}

export function OzymandiasDossier({ character }: { character: Character }) {
  const [activeFaction, setActiveFaction] = useState(0);
  const faction = factions[activeFaction];

  return (
    <article className="oz-root">
      <div className="oz-inner">
        <header className="oz-head">
          <div className="oz-brand">
            <span className="oz-mark">OZ</span>
            <div>
              <strong>NARRATIVE DIVISION</strong>
              <span>THE GARDEN / OPERATIONS ARCHIVE</span>
            </div>
          </div>
          <div className="oz-head-meta">
            <span>FILE O—006</span>
            <span>CLASSIFIED / INTERNAL</span>
          </div>
        </header>

        <div className="oz-hero">
          <div className="oz-hero-copy">
            <span className="oz-label">OPERATIONS / EVIDENCE EXHIBIT</span>
            <h1>
              奥兹玛迪亚斯
              <span>OZYMANDIAS</span>
            </h1>
            <p className="oz-epithet">{character.epithet} / {character.role}</p>
            <p className="oz-intro">{character.summary}</p>
            <div className="oz-tags">
              {character.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
          <figure className="oz-figure">
            <div className="oz-figure-img">
              <img src={character.image} alt="奥兹玛迪亚斯的白色实验室概念肖像。" />
            </div>
            <span className="oz-figure-index">006</span>
            <figcaption>
              <span>RECONSTRUCTION / 非原文插图</span>
              <span>WHITE CUBE / 2026</span>
            </figcaption>
          </figure>
        </div>

        <div className="oz-divider">
          <span>01 / DOCTRINE</span>
          <span>THE THREE FACTIONS</span>
          <span>DATA EXTRACT</span>
        </div>

        <div className="oz-factions">
          <div className="oz-faction-tabs" role="tablist" aria-label="叙事沙盘三方">
            {factions.map((item, index) => (
              <button
                key={item.en}
                role="tab"
                aria-selected={activeFaction === index}
                className={activeFaction === index ? "is-active" : ""}
                onClick={() => setActiveFaction(index)}
                style={{ "--faction": item.color } as React.CSSProperties}
              >
                <span>{item.en}</span>
                <strong>{item.name}</strong>
                <em>0{index + 1}</em>
              </button>
            ))}
          </div>
          <div
            className="oz-faction-detail"
            style={{ "--faction": faction.color } as React.CSSProperties}
          >
            <span>{faction.en} / DOCTRINE</span>
            <h3>{faction.name}</h3>
            <p>{faction.detail}</p>
            <div>
              <span>COUNTERMEASURE</span>
              <strong>{faction.counter}</strong>
            </div>
          </div>
        </div>

        <div className="oz-mid-grid">
          <SuccessorSimulator />
          <div className="oz-quote-panel">
            <Command size={22} strokeWidth={1.1} aria-hidden="true" />
            <blockquote>
              <p>{character.quotes[0].text}</p>
              <cite>{character.quotes[0].source}</cite>
            </blockquote>
            <div className="oz-white-cube" aria-hidden="true">
              <span />
              <em>WHITE CUBE</em>
            </div>
          </div>
        </div>

        <div className="oz-sections">
          {character.sections.map((section, index) => (
            <section key={section.title}>
              <span className="oz-section-index">0{index + 1}</span>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </div>

        <div className="oz-registry">
          <div className="oz-registry-head">
            <span>REGISTRY / 登记项</span>
            <Cpu size={14} strokeWidth={1.2} aria-hidden="true" />
          </div>
          <div className="oz-registry-grid">
            {character.facts.map((fact) => (
              <div key={fact.label}>
                <span>{fact.label}</span>
                <strong>{fact.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="oz-evidence">
          <div className="oz-divider" style={{ marginTop: 0 }}>
            <span>02 / TEXTUAL EVIDENCE</span>
            <span>原文摘录</span>
            <span>DO NOT PARAPHRASE</span>
          </div>
          <div className="oz-evidence-grid">
            {character.quotes.slice(1).map((quote, index) => (
              <figure key={quote.source}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <blockquote>{quote.text}</blockquote>
                <figcaption>{quote.source}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <footer className="oz-footer">
          <span><ArrowRight size={12} strokeWidth={1.4} aria-hidden="true" /> NARRATIVE DIVISION / FILE CLOSED FOR NOW</span>
          <span>
            <Network size={12} strokeWidth={1.3} aria-hidden="true" /> {character.reconstruction}
          </span>
        </footer>
      </div>
    </article>
  );
}
