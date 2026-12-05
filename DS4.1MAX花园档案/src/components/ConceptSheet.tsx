import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Bookmark, BookmarkCheck, ChevronRight, FlaskConical, X } from "lucide-react";
import { concepts, type ConceptRecord } from "../data/archive";
import { useArchive } from "../lib/archive-context";
import { useLockBody } from "../lib/hooks";
import { ConceptGlyph } from "./ConceptGlyph";

const ladderLevels = [
  { formula: "ℵ₀", label: "自然数", body: "第一个无限基数：自然数集、整数集、有理数集都具有相同的基数。" },
  { formula: "ℵ₁", label: "第一个不可数", body: "严格大于 ℵ₀ 的最小基数。连续统假设是否给出实数集的基数，是独立于 ZFC 的问题。" },
  { formula: "P(ℵ₀)", label: "幂集", body: "康托尔定理保证幂集严格更大。原典由此开启“无限次取幂集”的塔。" },
  { formula: "β", label: "套娃的收束", body: "把前面所有无限叠加收束为一个新序数，再对它重复幂塔。原典的虚构升级由此开始。" },
  { formula: "∞", label: "无法抵达", body: "塔没有终点。档案在此停止建模，并把剩余空间留给出处与空白。" },
];

function LadderExplorer() {
  const [level, setLevel] = useState(2);
  const item = ladderLevels[level];

  return (
    <div className="cs-interactive cs-ladder-explorer">
      <div className="cs-int-head">
        <span>INTERACTIVE / 阶梯控制</span>
        <span>LEVEL {String(level + 1).padStart(2, "0")} / 05</span>
      </div>
      <div className="cs-ladder-display" aria-live="polite">
        <span className="cs-formula">{item.formula}</span>
        <div>
          <strong>{item.label}</strong>
          <p>{item.body}</p>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={ladderLevels.length - 1}
        value={level}
        onChange={(event) => setLevel(Number(event.target.value))}
        aria-label="调整无穷阶梯层级"
      />
      <div className="cs-ladder-scale" aria-hidden="true">
        {ladderLevels.map((entry, index) => (
          <span key={entry.formula} className={index === level ? "is-active" : ""}>
            {entry.formula}
          </span>
        ))}
      </div>
    </div>
  );
}

function MirrorExplorer() {
  const [side, setSide] = useState<"v" | "anti">("v");
  return (
    <div className={`cs-interactive cs-mirror-explorer ${side === "anti" ? "is-anti" : ""}`}>
      <div className="cs-int-head">
        <span>INTERACTIVE / 镜像检查</span>
        <button
          className="cs-flip"
          onClick={() => setSide((current) => (current === "v" ? "anti" : "v"))}
        >
          <ArrowLeftRight size={12} strokeWidth={1.4} aria-hidden="true" />
          翻至 {side === "v" ? "anti-V" : "V"}
        </button>
      </div>
      <div className="cs-mirror-stage">
        <div className="cs-mirror-card">
          <span>V</span>
          <small>AXIOMS AS GIVEN</small>
          <em>冯·诺依曼宇宙</em>
        </div>
        <div className="cs-mirror-line" aria-hidden="true">
          <i /><span>∩</span><i />
        </div>
        <div className="cs-mirror-card is-back" aria-hidden={side === "v"}>
          <span>{side === "anti" ? "V" : "?"}</span>
          <small>REVERSED STRUCTURE</small>
          <em>anti-宇宙 / 逆公理</em>
        </div>
      </div>
      <p>
        档案不允许读者把“反数学”误当成现实的 reverse mathematics。此处翻转仅作为原典意象的可视化；
        两个 V 在某个语法视角的重合，是书中的设定事件，不是数学结论。
      </p>
    </div>
  );
}

function ConceptBody({ concept }: { concept: ConceptRecord }) {
  return (
    <>
      {concept.id === "ladder" && <LadderExplorer />}
      {concept.id === "anti-mathematics" && <MirrorExplorer />}

      <div className="cs-sections">
        {concept.sections.map((section, index) => (
          <section key={section.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </div>
          </section>
        ))}
      </div>

      <div className="cs-quotes">
        {concept.quotes.map((quote) => (
          <figure key={quote.source}>
            <blockquote>{quote.text}</blockquote>
            <figcaption>{quote.source}{quote.note ? ` · ${quote.note}` : ""}</figcaption>
          </figure>
        ))}
      </div>

      <div className="cs-reality">
        <span>REALITY CHECK / 档案科校勘</span>
        <p>{concept.realityCheck}</p>
      </div>
    </>
  );
}

export function ConceptSheet({ id }: { id: string }) {
  const { navigate, isBookmarked, toggleBookmark, openConcept, goSection, paletteOpen } = useArchive();
  const concept = concepts.find((item) => item.id === id);
  const closeRef = useRef<HTMLButtonElement>(null);
  useLockBody(true);

  useEffect(() => {
    document.title = concept
      ? `${concept.name} / ${concept.en} · 花园档案`
      : "未找到标本 · 花园档案";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !paletteOpen) navigate("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, paletteOpen]);

  if (!concept) {
    return (
      <div className="sheet-overlay concept-sheet">
        <div className="sheet-scroll">
          <div className="sheet-toolbar">
            <span>SPECIMEN NOT FOUND</span>
            <button className="dz-close" onClick={() => navigate("/")}>
              <span>关闭</span><X size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="sheet-missing">
            <span className="mono">NO SUCH SPECIMEN</span>
            <h1>标本已从陈列中移除</h1>
            <button className="btn btn--gold" onClick={() => navigate("/")}>返回档案</button>
          </div>
        </div>
      </div>
    );
  }

  const sealed = isBookmarked("concept", concept.id);

  return (
    <div
      className={`sheet-overlay concept-sheet cs--${concept.visual}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${concept.name}概念标本`}
      style={
        {
          "--sheet-accent": concept.accent,
          "--sheet-paper": concept.paper,
        } as React.CSSProperties
      }
    >
      <div className="sheet-toolbar">
        <div className="dz-file">
          <span className="dz-file-mark">{concept.index}</span>
          <span>{concept.name} / {concept.en}</span>
          <span className="dz-file-sep" aria-hidden="true" />
          <span className="dz-file-type">概念标本</span>
        </div>
        <div className="dz-toolbar-actions">
          <button
            className={`dz-seal ${sealed ? "is-sealed" : ""}`}
            aria-pressed={sealed}
            onClick={() =>
              toggleBookmark({
                kind: "concept",
                id: concept.id,
                title: concept.name,
                meta: concept.category,
              })
            }
          >
            {sealed ? <BookmarkCheck size={12} strokeWidth={1.4} /> : <Bookmark size={12} strokeWidth={1.4} />}
            <span>{sealed ? "已封存" : "封存"}</span>
          </button>
          <button
            className="dz-close"
            ref={closeRef}
            onClick={() => navigate("/")}
            aria-label="关闭概念标本"
          >
            <span>关闭</span><X size={14} strokeWidth={1.4} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="sheet-scroll">
        <div className="cs-inner">
          <header className="cs-head">
            <span>{concept.index} / CONCEPT SPECIMEN</span>
            <span>{concept.category}</span>
            <span>REALITY CHECK ATTACHED</span>
          </header>

          <div className="cs-hero">
            <div className={`cs-art ${concept.image ? "cs-art--photo" : ""}`}>
              {concept.image && (
                <>
                  <img
                    className="cs-art-photo"
                    src={concept.image}
                    alt={`${concept.name}的概念显影图版`}
                  />
                  <span className="cs-art-photo-shade" aria-hidden="true" />
                </>
              )}
              <ConceptGlyph visual={concept.visual} large />
              <span className="cs-art-corner tl" aria-hidden="true" />
              <span className="cs-art-corner tr" aria-hidden="true" />
              <span className="cs-art-corner bl" aria-hidden="true" />
              <span className="cs-art-corner br" aria-hidden="true" />
              <span className="cs-art-label">
                {concept.imageCaption ?? `${concept.index} / ${concept.en}`}
              </span>
            </div>
            <div className="cs-heading">
              <span className="cs-kicker">{concept.en}</span>
              <h1>{concept.name}</h1>
              <span className="cs-category">{concept.category}</span>
              <p>{concept.summary}</p>
              <span className="cs-level">{concept.level}</span>
            </div>
          </div>

          <div className="cs-layout">
            <aside className="cs-aside">
              <span className="cs-label">SPECIMEN DATA / 标本资料</span>
              <dl>
                {concept.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <button
                className="cs-lab-cta"
                onClick={() => (concept.id === "diagonal" ? goSection("lab") : navigate("/"))}
              >
                <FlaskConical size={12} strokeWidth={1.35} aria-hidden="true" />
                {concept.id === "diagonal" ? "去实验室亲手操作" : "返回概念陈列"}
                <ChevronRight size={12} strokeWidth={1.35} aria-hidden="true" />
              </button>
            </aside>

            <main className="cs-main">
              <ConceptBody concept={concept} />
            </main>
          </div>

          <div className="cs-related">
            <span className="cs-label">RELATED SPECIMENS / 相邻标本</span>
            <div>
              {concept.related.map((relatedId) => {
                const related = concepts.find((item) => item.id === relatedId);
                if (!related) return null;
                return (
                  <button key={related.id} onClick={() => openConcept(related.id)}>
                    <span>{related.index}</span>
                    {related.name}
                    <ChevronRight size={12} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          <footer className="cs-foot">
            <span>{concept.index} / {concept.en}</span>
            <span>FICTIONAL SETTING — NOT A MATHEMATICAL FACT</span>
            <button onClick={() => navigate("/")}>返回档案目录</button>
          </footer>
        </div>
      </div>
    </div>
  );
}
