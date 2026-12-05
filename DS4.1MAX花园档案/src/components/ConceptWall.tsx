import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { concepts } from "../data/archive";
import { useArchive } from "../lib/archive-context";
import { ConceptGlyph } from "./ConceptGlyph";
import { SectionHead } from "./SectionHead";

export function ConceptWall() {
  const { openConcept } = useArchive();
  const railRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const move = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const first = rail.querySelector<HTMLElement>(".concept-card");
    const gap = 20;
    const amount = (first?.offsetWidth ?? 320) + gap;
    rail.scrollBy({ left: amount * direction, behavior: "smooth" });
    setIndex((current) =>
      Math.max(0, Math.min(concepts.length - 1, current + direction))
    );
  };

  return (
    <section className="section concepts" id="concepts" aria-labelledby="concepts-title">
      <div className="shell">
        <div className="section-rule">
          <div className="left">
            <span>03</span>
            <span>概念陈列 / CONCEPTS</span>
          </div>
          <div className="right">
            <span>06 SPECIMENS</span>
            <span>REAL MATH / FICTIONAL USE</span>
          </div>
        </div>

        <SectionHead
          index="03"
          kicker="A CABINET OF AXIOMS"
          title={
            <>
              每一层，都以为
              <br />
              <em>自己是最高的</em>
            </>
          }
          description={
            <>
              六件概念标本，从可数无限到白色立方。每件都贴着两张标签：<strong>原典怎样使用它</strong>，以及
              <strong>现实数学是否如此</strong>。横向拖动，或使用下方箭头。
            </>
          }
          actions={
            <div className="rail-controls">
              <button className="rail-btn" onClick={() => move(-1)} aria-label="向左查看概念">
                <ArrowLeft size={13} strokeWidth={1.4} />
              </button>
              <button className="rail-btn" onClick={() => move(1)} aria-label="向右查看概念">
                <ArrowRight size={13} strokeWidth={1.4} />
              </button>
              <span className="rail-progress">
                <b>{String(index + 1).padStart(2, "0")}</b> / 06
              </span>
            </div>
          }
        />

        <div className="concept-rail-wrap">
          <div
            className="concept-rail"
            ref={railRef}
            onScroll={(event) => {
              const target = event.currentTarget;
              const first = target.querySelector<HTMLElement>(".concept-card");
              const amount = (first?.offsetWidth ?? 320) + 20;
              setIndex(Math.min(concepts.length - 1, Math.round(target.scrollLeft / amount)));
            }}
          >
            {concepts.map((concept) => (
              <button
                key={concept.id}
                className="concept-card"
                style={{ "--accent": concept.accent } as React.CSSProperties}
                onClick={() => openConcept(concept.id)}
                aria-label={`打开概念标本：${concept.name}`}
              >
                <span className="concept-art">
                  {concept.image && (
                    <img
                      className="concept-art-bg"
                      src={concept.image}
                      alt=""
                     
                      decoding="async"
                    />
                  )}
                  <ConceptGlyph visual={concept.visual} />
                </span>
                <span className="concept-card-top">
                  <span className="idx">{concept.index}</span>
                  <span>{concept.category}</span>
                </span>
                <h3>{concept.name}</h3>
                <span className="en">{concept.en}</span>
                <p>{concept.summary}</p>
                <span className="concept-card-foot">
                  <span className="formula">{concept.level}</span>
                  <span className="arrow" aria-hidden="true">
                    <ArrowUpRight size={12} strokeWidth={1.4} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <p
          style={{
            margin: "19px 0 0",
            fontFamily: "var(--mono)",
            fontSize: 7.5,
            letterSpacing: ".08em",
            color: "var(--ink-muted)",
            textTransform: "uppercase",
            display: "flex",
            alignItems: "center",
            gap: 9,
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--gold)" }} />
          Dossier policy: 不把设定当定理，也不因它是虚构就放弃校勘。
        </p>
      </div>
    </section>
  );
}
