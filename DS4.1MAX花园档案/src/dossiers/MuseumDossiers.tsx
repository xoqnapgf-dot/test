import { useRef, useState } from "react";
import { ArrowUpRight, CircleDot, Diamond } from "lucide-react";
import type { Character } from "../data/archive";

const plates = [
  { id: "plate-1", roman: "I", label: "铭文", en: "INSCRIPTION" },
  { id: "plate-2", roman: "II", label: "宇宙", en: "COSMOS" },
  { id: "plate-3", roman: "III", label: "证据", en: "EVIDENCE" },
];

export function AndreasDossier({ character }: { character: Character }) {
  const rootRef = useRef<HTMLElement>(null);
  const [plate, setPlate] = useState("plate-1");
  const active = plates.find((item) => item.id === plate) ?? plates[0];

  const handlePointer = (event: React.PointerEvent<HTMLElement>) => {
    const target = rootRef.current;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    target.style.setProperty("--spot-x", `${x}%`);
    target.style.setProperty("--spot-y", `${y}%`);
  };

  return (
    <article className="an-root" ref={rootRef} onPointerMove={handlePointer}>
      <div className="an-spotlight" aria-hidden="true" />
      <div className="an-hall-lines" aria-hidden="true" />
      <div className="an-inner">
        <header className="an-head">
          <span>COLLECTION / 私人陈列</span>
          <span>CAT. 005</span>
          <span>ROOM: THE UNMEASURED</span>
        </header>

        <div className="an-hero">
          <div className="an-sigil" aria-hidden="true">
            <svg viewBox="0 0 420 420">
              <g fill="none" stroke="currentColor">
                <circle cx="210" cy="210" r="205" strokeWidth="0.6" opacity="0.4" />
                <circle cx="210" cy="210" r="178" strokeWidth="0.5" strokeDasharray="1 6" opacity="0.6" />
                <circle cx="210" cy="210" r="144" strokeWidth="0.45" opacity="0.3" />
                <circle cx="210" cy="210" r="108" strokeWidth="0.5" strokeDasharray="2 7" opacity="0.5" />
                {Array.from({ length: 12 }).map((_, index) => (
                  <line
                    key={index}
                    x1="210"
                    y1="210"
                    x2={210 + Math.cos((index * Math.PI) / 6) * 178}
                    y2={210 + Math.sin((index * Math.PI) / 6) * 178}
                    strokeWidth="0.4"
                    opacity="0.14"
                  />
                ))}
                <path d="M210 32 L 244 128 L 342 146 L 268 210 L 292 307 L 210 252 L 128 307 L 152 210 L 78 146 L 176 128 Z" strokeWidth="0.6" opacity="0.35" />
              </g>
            </svg>
          </div>

          <div className="an-plate">
            <span className="an-plate-kicker">AN—005 / ACQUISITION</span>
            <h1>安德瑞思</h1>
            <span className="an-en">ANDREAS</span>
            <span className="an-rule" aria-hidden="true">
              <i /><Diamond size={7} strokeWidth={1.2} /><i />
            </span>
            <p className="an-role">{character.epithet}</p>
            <p className="an-museum-label">
              “生命包含着安德瑞思的存在定义。”
              <small>P.15</small>
            </p>
          </div>

          <figure className="an-frame">
            <span className="an-frame-corner tl" aria-hidden="true" />
            <span className="an-frame-corner tr" aria-hidden="true" />
            <span className="an-frame-corner bl" aria-hidden="true" />
            <span className="an-frame-corner br" aria-hidden="true" />
            <img src={character.image} alt="安德瑞思的大理石胸像概念重构：金色裂纹中嵌有微型星系。" />
            <figcaption>
              <span>CONCEPTUAL BUST / 拟像</span>
              <span>MARBLE · GOLD · 4:5</span>
            </figcaption>
          </figure>
        </div>

        <div className="an-tabs" role="tablist" aria-label="安德瑞思展签">
          {plates.map((item) => (
            <button
              key={item.id}
              role="tab"
              aria-selected={plate === item.id}
              className={plate === item.id ? "is-active" : ""}
              onClick={() => setPlate(item.id)}
            >
              <span>{item.roman}</span>
              <strong>{item.label}</strong>
              <em>{item.en}</em>
            </button>
          ))}
        </div>

        <div className="an-content" aria-live="polite">
          {plate === "plate-1" && (
            <div className="an-content-grid">
              <div className="an-text">
                <span className="an-label">PLATE I / INSCRIPTION</span>
                <h2>一个生命，<br />一套公理。</h2>
                <p>{character.summary}</p>
                <p>{character.facts[4]?.value}</p>
              </div>
              <div className="an-registry">
                <span className="an-label">Catalogue data / 馆藏登记</span>
                {character.facts.map((fact) => (
                  <div key={fact.label}>
                    <span>{fact.label}</span>
                    <strong>{fact.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {plate === "plate-2" && (
            <div className="an-cosmos">
              <div className="an-orbit-map" aria-hidden="true">
                <span className="orbit orbit-a" />
                <span className="orbit orbit-b" />
                <span className="orbit orbit-c" />
                <i className="planet" />
                <i className="planet p2" />
                <i className="planet p3" />
                <span className="orbit-label">V</span>
              </div>
              <div className="an-text">
                <span className="an-label">PLATE II / COSMOS</span>
                {character.sections.slice(0, 3).map((section, index) => (
                  <div className="an-section" key={section.title}>
                    <span>0{index + 1}</span>
                    <div>
                      <h2>{section.title}</h2>
                      <p>{section.body}</p>
                      {section.source && <small>{section.source}</small>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {plate === "plate-3" && (
            <div className="an-evidence">
              <span className="an-label">PLATE III / EVIDENCE & RECONSTRUCTION</span>
              {character.quotes.map((quote, index) => (
                <figure key={quote.source}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <blockquote>{quote.text}</blockquote>
                  <figcaption>{quote.source}{quote.note ? ` · ${quote.note}` : ""}</figcaption>
                </figure>
              ))}
              <div className="an-reconstruction">
                <CircleDot size={12} strokeWidth={1.3} aria-hidden="true" />
                <p>{character.reconstruction}</p>
              </div>
            </div>
          )}
        </div>

        <div className="an-quote">
          <span aria-hidden="true">“</span>
          <p>{character.quotes[1].text}</p>
          <cite>《花园神祇》- 第四部分：莫哲 - 6</cite>
        </div>

        <footer className="an-foot">
          <span>
            <ArrowUpRight size={11} strokeWidth={1.3} aria-hidden="true" />
            COLLECTION CONTINUES / {active.roman} OF III
          </span>
          <span>PLEASE DO NOT TOUCH THE CASE</span>
          <span>GD—005 / ON LOAN FROM THE GARDEN</span>
        </footer>
      </div>
    </article>
  );
}
