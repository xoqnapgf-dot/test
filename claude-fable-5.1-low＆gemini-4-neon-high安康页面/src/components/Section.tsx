import { memo, type ReactNode } from "react";
import type { Block, Node, ParaBlock } from "../content/model";
import { principleOf, nodeByCode } from "../content/model";
import { Blocks, Html, List, Para } from "./Blocks";
import { Gates } from "../figures/Gates";
import { Threshold } from "../figures/Threshold";
import { AxiomMap } from "../figures/AxiomMap";
import {
  ArtPlate,
  CritiqueAtlas11,
  CritiqueAtlas12,
  EntropyTwin,
  JusticeChain,
  NapSpectrum,
  PropertyMap,
  SpeechBoundary,
} from "../figures/Diagrams";

const isNode = (c: Node | Block): c is Node => "id" in c;

const OPENER_PLATES: Record<string, { src: string; alt: string }> = {
  "1.1": {
    src: "./images/plate-1-1-sovereignty.jpg",
    alt: "个体主权：红色边界环中的独立晶体核心与上方解离为独立石块的虚幻建筑墙体",
  },
  "1.2": {
    src: "./images/plate-1-2-nap.jpg",
    alt: "互不侵犯原则：朱红子午线两侧完整平衡的两个几何多面体与自愿交流弧线",
  },
  "1.3": {
    src: "./images/plate-1-3-mutual-aid.jpg",
    alt: "契约互助：独立个体节点编织的测地穹顶共同抵御上方宇宙熵增风暴",
  },
};

/* ------------------------------------------------------------------ */
/* Principle (H2) opener                                               */
/* ------------------------------------------------------------------ */
export const Principle = memo(function Principle({ node }: { node: Node }) {
  const preface = node.children.find((c): c is Node => isNode(c) && c.kind === "preface");
  const parts = node.children.filter((c): c is Node => isNode(c) && (c.kind === "part" || c.kind === "conclusion"));
  const rest = node.children.filter((c) => c !== preface);
  const plate = node.code ? OPENER_PLATES[node.code] : undefined;

  return (
    <section id={node.id} data-spy data-level="2" className="principle">
      <header className="opener dark">
        <div className="col col-wide">
          <div className="opener-top">
            <div className="opener-copy">
              <div className="no">原则 · {node.code}</div>
              <h2><Html html={node.restHtml} /></h2>
              {preface && (
                <>
                  <div className="pre-h"><Html html={preface.html} /></div>
                  <div className="pre prose">
                    <Blocks blocks={preface.children.filter((c): c is Block => !isNode(c))} />
                  </div>
                </>
              )}
            </div>
            {plate && (
              <div className="opener-art">
                <ArtPlate src={plate.src} alt={plate.alt} tone="dark" />
              </div>
            )}
          </div>
          <nav className="parts" aria-label={node.text + " 的部分"}>
            {parts.map((p) => {
              const m = p.text.match(/^(第[一二三四五六七八九十]+部分|最终结论)[：:]?\s*(.*)$/);
              return (
                <a key={p.id} href={"#" + p.id} onClick={jump(p.id)}>
                  <span className="k">{m ? m[1] : ""}</span>
                  <span className="t">{m ? m[2] : p.text}</span>
                </a>
              );
            })}
          </nav>
          {node.code === "1.1" && <AxiomMap />}
        </div>
      </header>
      <div className="col">
        <Children node={node} items={rest} />
      </div>
    </section>
  );
});

export function navigateToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const fromY = window.scrollY;
  window.dispatchEvent(new CustomEvent("ankang:jump", { detail: { fromY, id } }));
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  history.replaceState(null, "", "#" + id);
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}

export function jump(id: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault();
    navigateToId(id);
  };
}

/* ------------------------------------------------------------------ */
/* Children: sequence of blocks & sub-nodes with figure insertions      */
/* ------------------------------------------------------------------ */
function Children({ node, items }: { node: Node; items?: (Node | Block)[] }) {
  const list = items ?? node.children;
  const out: ReactNode[] = [];
  const pr = principleOf(node)?.code;
  let firstPara = true;
  let firstList = true;

  // Part-level engraving plates placed cleanly right after the Part header
  if (node.kind === "part") {
    if (pr === "1.1" && /第二部分/.test(node.text)) {
      out.push(
        <ArtPlate
          key="art-1-1-phenom"
          src="./images/plate-1-1-phenomenology.jpg"
          alt="意识体验的内禀性与封闭性：两个封闭同心容器之间以离散红点信号交流而不融合"
          tone="paper"
          wide
        />
      );
    }
    if (pr === "1.2" && /第一部分/.test(node.text)) {
      out.push(<NapSpectrum key="nap-spec" />);
    }
    if (pr === "1.2" && /第三部分/.test(node.text)) {
      out.push(
        <ArtPlate
          key="art-1-2-prop"
          src="./images/plate-1-2-property.jpg"
          alt="正当财产权：荒野经劳动转化为规整梯田与朱红客观边界"
          tone="paper"
          wide
        />
      );
      out.push(<PropertyMap key="prop-map" />);
    }
    if (pr === "1.2" && /第四部分/.test(node.text)) {
      out.push(
        <ArtPlate
          key="art-1-2-just"
          src="./images/plate-1-2-justice.jpg"
          alt="侵犯矫正的对等性：朱红支点上精确平衡的法理天平"
          tone="paper"
          wide
        />
      );
      out.push(<JusticeChain key="just-chain" />);
    }
  }

  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (isNode(c)) {
      if (c.kind === "gate") {
        const grp: Node[] = [];
        while (i < list.length && isNode(list[i]) && (list[i] as Node).kind === "gate") { grp.push(list[i] as Node); i++; }
        i--;
        out.push(<Gates key={grp[0].id} gates={grp} pass={node.kind === "example"} />);
        continue;
      }
      out.push(<SectionNode key={c.id} node={c} />);
      continue;
    }
    // content block
    if (c.t === "p") {
      const plain = c.html.replace(/<[^>]+>/g, "");
      if (/^原则的最终定义/.test(plain)) {
        out.push(<Plate key={i} block={c} label="互不侵犯原则 · 最终定义" />);
      } else {
        out.push(<Para key={i} html={c.html} />);
      }
      if (firstPara) {
        firstPara = false;
        if (node.kind === "part" && pr === "1.1" && /第四部分/.test(node.text)) out.push(<CritiqueAtlas11 key="crit-11" />);
        if (node.kind === "part" && pr === "1.2" && /第五部分/.test(node.text)) out.push(<CritiqueAtlas12 key="crit-12" />);
        if (node.kind === "part" && pr === "1.3" && /第一部分/.test(node.text)) out.push(<EntropyTwin key="entropy" />);
        if (node.kind === "part" && pr === "1.3" && /第二部分/.test(node.text)) out.push(<Ladder key="ladder" node={node} />);
        if (node.kind === "part" && pr === "1.3" && /第三部分/.test(node.text)) out.push(<DutyTwin key="duty" />);
        if (node.level === 4 && /间接心理侵犯与言论伤害/.test(node.text)) out.push(<SpeechBoundary key="speech-b" />);
      }
    } else if (c.t === "list") {
      if (firstList && node.kind === "appendix" && /^附论/.test(node.text)) out.push(<Threshold key="thresh" />);
      if (node.text === "核心推导" && node.parent?.code === "1.1.9") {
        out.push(<Derivation key={i} block={c} />);
      } else {
        out.push(<List key={i} block={c} />);
      }
      firstList = false;
      if (node.code === "1.3.4") out.push(<RiskTwin key="risk" />);
    }
  }

  // Climax engraving at the end of 1.3.7 (不可战胜的文明生态)
  if (node.code === "1.3.7") {
    out.push(
      <ArtPlate
        key="art-1-3-eco"
        src="./images/plate-1-3-ecology.jpg"
        alt="不可战胜的文明生态：理性契约石拱地基托举温暖朱红星穹天空"
        tone="paper"
        wide
      />
    );
  }

  return <>{out}</>;
}

/* ------------------------------------------------------------------ */
/* Node renderer                                                        */
/* ------------------------------------------------------------------ */
function SectionNode({ node }: { node: Node }) {
  const { level, kind } = node;
  if (kind === "coda") {
    return <div className="prose coda" id={node.id}><Children node={node} /></div>;
  }
  if (level === 3) {
    if (kind === "conclusion") {
      const m = node.text.match(/^(最终结论)[：:]\s*(.*)$/);
      return (
        <section id={node.id} data-spy data-level="3" className="conclusion">
          <div className="k">{m ? m[1] : "最终结论"}</div>
          <h3>{m ? m[2] : <Html html={node.html} />}</h3>
          <div className="prose"><Children node={node} /></div>
        </section>
      );
    }
    const m = node.text.match(/^(第[一二三四五六七八九十]+部分)[：:]\s*(.*)$/);
    return (
      <section id={node.id} data-spy data-level="3">
        <header className="part">
          <div className="k">{m ? m[1] : node.text}</div>
          {m && <h3><PartTitle text={m[2]} /></h3>}
        </header>
        <div className="prose"><Children node={node} /></div>
      </section>
    );
  }
  if (level === 4) {
    if (kind === "appendix") return <Appendix node={node} />;
    return (
      <section id={node.id} data-spy data-level="4" className={"prop " + kind}>
        <div className="prop-h">
          {node.code && (
            <span className={"tag " + kind}>
              <span>{node.kindLabel ?? "论证"}</span>
              <span className="code">{node.code}</span>
            </span>
          )}
          <h4><Html html={node.restHtml} /></h4>
        </div>
        <div className="body"><div className="prose"><Children node={node} /></div></div>
      </section>
    );
  }
  // level 5 / 6
  if (kind === "appendix") return <Appendix node={node} />;
  if (kind === "target") {
    return (
      <div className="target" id={node.id}>
        <span className="k">{node.text.replace(/[：:]\s*$/, "")}</span>
        <div className="prose"><Children node={node} /></div>
      </div>
    );
  }
  if (kind === "deconstruct") {
    return (
      <div className="decon" id={node.id}>
        <div className="k">{node.text.replace(/[：:]\s*$/, "")}</div>
        <div className="prose"><Children node={node} /></div>
      </div>
    );
  }
  if (kind === "example") {
    return (
      <div className="example" id={node.id}>
        <div className="k"><Html html={node.html} /></div>
        <div className="prose"><Children node={node} /></div>
      </div>
    );
  }
  if (level === 5) {
    return (
      <div id={node.id}>
        <Html as="h5" className="h5" html={node.html} />
        <div className="prose"><Children node={node} /></div>
      </div>
    );
  }
  return (
    <div id={node.id}>
      <Html as="h6" className="h6" html={node.html} />
      <div className="prose"><Children node={node} /></div>
    </div>
  );
}

function PartTitle({ text }: { text: string }) {
  const i = text.indexOf("——");
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="dash">——</span>
      <span className="after">{text.slice(i + 2)}</span>
    </>
  );
}

function Appendix({ node }: { node: Node }) {
  const m = node.text.match(/^(附论|附注)[：:]\s*(.*)$/);
  return (
    <section id={node.id} data-spy data-level="4" className="appendix">
      <div className="k">{m ? m[1] : "附"}</div>
      <h5>{m ? m[2] : node.text}</h5>
      <div className="prose"><Children node={node} /></div>
    </section>
  );
}

function Plate({ block, label }: { block: ParaBlock; label: string }) {
  return (
    <div className="plate">
      <div className="k">{label}</div>
      <Para html={block.html} />
    </div>
  );
}

/* 1.1.9 核心推导 — the four steps as a derivation stack */
function Derivation({ block }: { block: import("../content/model").ListBlock }) {
  return (
    <div className="deriv">
      {block.items.map((it, i) => (
        <div key={i} className={"st" + (i === block.items.length - 1 ? " last" : "")}>
          <Html html={it.html} />
        </div>
      ))}
    </div>
  );
}

/* 1.3 第二部分 — the three levels of mutual aid */
function Ladder({ node }: { node: Node }) {
  const lv = node.children.filter((c): c is Node => isNode(c) && /^第[一二三]层次/.test(c.text));
  const desc: Record<string, string> = {
    第一层次: "两个主权个体之间的互惠契约：用极小的确定成本，对冲后果无限的风险。",
    第二层次: "声誉成为可量化的社会资本；背叛即“社会性死亡”。",
    第三层次: "多方风险池契约 → 专业化 → 保险：风险的数学化消解。",
  };
  return (
    <div className="ladder col-break">
      {lv.map((n) => {
        const m = n.text.match(/^(第[一二三]层次)[：:]\s*(.*)$/);
        return (
          <a key={n.id} href={"#" + n.id} onClick={jump(n.id)}>
            <div className="k">{m?.[1]}</div>
            <div className="t">{m?.[2]}</div>
            <div className="d">{desc[m?.[1] ?? ""]}</div>
          </a>
        );
      })}
    </div>
  );
}

/* 1.3 第三部分 — what may be enforced vs. what may only be praised */
function DutyTwin() {
  return (
    <div className="twin">
      <div>
        <div className="k">法理义务 · 可被防卫性暴力强制执行</div>
        <div className="t">唯一来源：个体同意</div>
        <div className="d">
          一、普适性的消极义务——互不侵犯<br />
          二、特殊性的积极义务——履行自愿签订的契约
        </div>
      </div>
      <div className="soft">
        <div className="k">道德美德 · 应被赞美，绝不可强制</div>
        <div className="t">无强制的自愿行善</div>
        <div className="d">
          增进他人福祉、但不源于契约义务的行为。<br />
          试金石：“见死不救”不是侵犯；强制救援才构成侵犯。
        </div>
      </div>
    </div>
  );
}

/* 1.3.4 — two kinds of risk, two pillars */
function RiskTwin() {
  const a = nodeByCode.get("1.3.5"), b = nodeByCode.get("1.3.6");
  return (
    <div className="twin">
      <div>
        <div className="k">宏观风险 · 可统计、可预测、广域性</div>
        <div className="t">战略支柱：契约互助</div>
        <div className="d">
          制度化的互惠契约与保险，把毁灭性风险转化为可控的运营成本。
          {a && <> → <a href={"#" + a.id} onClick={jump(a.id)}>1.3.5</a></>}
        </div>
      </div>
      <div>
        <div className="k">微观危机 · 不可预测、突发、信息局部</div>
        <div className="t">战术支柱：共情协作</div>
        <div className="d">
          非契约的、自发的共情与协作；在生存无虞的前提下，同样是理性的最优选择。
          {b && <> → <a href={"#" + b.id} onClick={jump(b.id)}>1.3.6</a></>}
        </div>
      </div>
    </div>
  );
}
