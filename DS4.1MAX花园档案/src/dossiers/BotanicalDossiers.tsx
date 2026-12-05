import { useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronDown, Flower2, Quote } from "lucide-react";
import type { Character } from "../data/archive";
import { useArchive } from "../lib/archive-context";

function RelatedLinks({ character }: { character: Character }) {
  const { openDossier } = useArchive();
  return (
    <div className="dz-relations">
      <span className="dz-relations-label">关联节点 / RELATED</span>
      <div className="dz-relations-list">
        {character.relationships.map((relation) => (
          <button
            key={`${relation.to}-${relation.label}`}
            className="dz-relation-chip"
            onClick={() => openDossier(relation.to)}
          >
            <span>{relation.to}</span>
            <em>{relation.label}</em>
            <ArrowUpRight size={10} strokeWidth={1.4} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function MozheDossier({ character }: { character: Character }) {
  return (
    <article className="mz-root">
      <div className="mz-pattern" aria-hidden="true">
        <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice">
          <g fill="none" stroke="currentColor" strokeWidth="0.7">
            <path d="M-20 820 C 120 620, 60 460, 220 300 S 430 120, 460 -30" />
            <path d="M-40 880 C 140 650, 100 520, 280 350 S 500 160, 530 -40" />
            <path d="M700 900 C 620 740, 720 580, 640 430 S 710 230, 680 60" />
            <path d="M780 920 C 700 750, 790 600, 720 450 S 810 260, 790 80" />
            {Array.from({ length: 11 }).map((_, index) => (
              <ellipse
                key={index}
                cx={215 + index * 2}
                cy={300 + index * 5}
                rx={42 + index * 1.5}
                ry={11 + index * 0.6}
                transform={`rotate(${-31 + index * 4.2} ${215 + index * 2} ${300 + index * 5})`}
                opacity="0.4"
              />
            ))}
            <circle cx="418" cy="170" r="125" strokeDasharray="1 7" />
            <circle cx="418" cy="170" r="92" strokeDasharray="2 6" opacity="0.5" />
            <circle cx="418" cy="170" r="188" opacity="0.25" />
          </g>
        </svg>
      </div>

      <div className="mz-inner">
        <header className="mz-header">
          <span>HERBARIUM / FOLDER 000</span>
          <span>COLLECTED AT THE GARDEN · NOT BEFORE ∞</span>
          <span>PAGE 01 / 01</span>
        </header>

        <div className="mz-hero">
          <figure className="mz-figure">
            <div className="mz-figure-inner">
              <img src={character.image} alt={`${character.name}的概念复原肖像：深绿套装、白山茶与温室阴影。`} />
              <span className="mz-figure-mark">GD—000</span>
              <span className="mz-figure-tape" aria-hidden="true" />
            </div>
            <figcaption>
              <span>FIG. 01 / 概念复原像</span>
              <span>NOT AN ORIGINAL ILLUSTRATION</span>
            </figcaption>
          </figure>

          <div className="mz-main">
            <div className="mz-kicker">
              <span>THE GARDENER</span>
              <i aria-hidden="true" />
              <span>ACCESS ∞</span>
            </div>
            <h1 className="mz-name">
              莫哲
              <em>MOZHE</em>
            </h1>
            <p className="mz-epithet">{character.epithet}</p>
            <p className="mz-role">{character.role}</p>

            <blockquote className="mz-quote">
              <Quote size={17} strokeWidth={1.1} aria-hidden="true" />
              <p>
                我是园丁，
                <br />
                也是花园。
              </p>
              <cite>《银之网》8</cite>
            </blockquote>

            <p className="mz-summary">{character.summary}</p>
            <div className="mz-tags">
              {character.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="mz-notes">
          <div className="mz-note">
            <span className="mz-label">档案定位 / CLASSIFICATION</span>
            <p>
              在文本中，莫哲不是花园的访客，而是花园的自我称谓。档案将他列为“不可归档”的人物与实体：
              他可以被描述，却不能被安放在描述之外。
            </p>
          </div>
          <div className="mz-note">
            <span className="mz-label">图像说明 / IMAGE POLICY</span>
            <p>{character.reconstruction}</p>
          </div>
        </div>

        <div className="mz-data">
          <div className="mz-data-title">
            <span>01</span>
            <h2>登记项</h2>
            <small>REGISTRY ENTRIES</small>
          </div>
          <dl className="mz-facts">
            {character.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mz-sections">
          {character.sections.map((section, index) => (
            <details className="mz-section" key={section.title} open={index === 0}>
              <summary>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <b>{section.title}</b>
                <em>{section.source}</em>
                <ChevronDown size={14} strokeWidth={1.3} aria-hidden="true" />
              </summary>
              <p>{section.body}</p>
            </details>
          ))}
        </div>

        <div className="mz-evidence">
          <div className="mz-data-title">
            <span>02</span>
            <h2>原文证言</h2>
            <small>TEXTUAL EVIDENCE</small>
          </div>
          <div className="mz-evidence-list">
            {character.quotes.map((quote, index) => (
              <figure key={quote.source}>
                <span className="mz-evidence-index">EX—{String(index + 1).padStart(2, "0")}</span>
                <blockquote>{quote.text}</blockquote>
                <figcaption>
                  {quote.source}
                  {quote.note && <em>{quote.note}</em>}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <RelatedLinks character={character} />

        <div className="mz-sealed-mark" aria-hidden="true">
          <Flower2 size={24} strokeWidth={0.8} />
          <span>THE GARDEN KEEPS ITS OWN</span>
        </div>
      </div>
    </article>
  );
}

const petals = [
  { x: 12, y: 17, s: 14, d: 0 },
  { x: 83, y: 24, s: 10, d: 1.4 },
  { x: 21, y: 62, s: 8, d: 2.1 },
  { x: 76, y: 70, s: 16, d: 0.8 },
  { x: 46, y: 9, s: 7, d: 3 },
  { x: 58, y: 79, s: 11, d: 2.4 },
  { x: 92, y: 48, s: 6, d: 1.9 },
  { x: 7, y: 42, s: 8, d: 3.4 },
];

export function GardenDossier({ character }: { character: Character }) {
  const [bloom, setBloom] = useState(false);
  const { openDossier } = useArchive();

  return (
    <article className={`gd-root ${bloom ? "is-bloomed" : ""}`}>
      <div className="gd-backdrop" aria-hidden="true">
        <img src={character.image} alt="" />
      </div>
      <div className="gd-grain" aria-hidden="true" />
      <div className="gd-petals" aria-hidden="true">
        {petals.map((petal, index) => (
          <i
            key={index}
            style={
              {
                left: `${petal.x}%`,
                top: `${petal.y}%`,
                width: petal.s,
                height: petal.s * 1.4,
                animationDelay: `${petal.d}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="gd-inner">
        <header className="gd-head">
          <span>FINAL FERTILITY / TERMINAL FILE</span>
          <span>NO OUTER BOUNDARY FOUND</span>
        </header>

        <div className="gd-hero">
          <span className="gd-access">ACCESS 0 / UNFILED</span>
          <div className="gd-orbit" aria-hidden="true">
            <span className="ring r1" />
            <span className="ring r2" />
            <span className="ring r3" />
            <span className="orbit-dot" />
            <span className="orbit-dot d2" />
          </div>
          <p className="gd-vertical" aria-hidden="true">不 是 某 一 个 地 方</p>
          <h1>
            花园
            <em>THE GARDEN</em>
          </h1>
          <p className="gd-epithet">{character.epithet} / {character.role}</p>
          <blockquote className="gd-quote">
            “花园不是某一个地方，而是所有地方。”
            <cite>《杀死全人类》3</cite>
          </blockquote>
          <button
            className="gd-bloom"
            onClick={() => setBloom((current) => !current)}
            aria-pressed={bloom}
          >
            <Flower2 size={14} strokeWidth={1.1} aria-hidden="true" />
            {bloom ? "收起花园" : "让花园绽放"}
          </button>
        </div>

        <div className="gd-facts">
          {character.facts.slice(0, 4).map((fact) => (
            <div key={fact.label}>
              <span>{fact.label}</span>
              <strong>{fact.value}</strong>
            </div>
          ))}
        </div>

        <div className="gd-content">
          {character.sections.map((section, index) => (
            <section className="gd-section" key={section.title}>
              <span className="gd-section-index">{String(index + 1).padStart(2, "0")}</span>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
              {section.source && <small>{section.source}</small>}
            </section>
          ))}
        </div>

        <div className="gd-evidence">
          {character.quotes.map((quote) => (
            <figure key={quote.source}>
              <blockquote>{quote.text}</blockquote>
              <figcaption>{quote.source}{quote.note ? ` · ${quote.note}` : ""}</figcaption>
            </figure>
          ))}
        </div>

        <div className="gd-bottom">
          <div>
            <span className="gd-access">IMAGE NOTE</span>
            <p>{character.reconstruction}</p>
          </div>
          <div className="gd-links">
            {character.relationships.slice(0, 4).map((relation) => (
              <button key={relation.to} onClick={() => openDossier(relation.to)}>
                {relation.to}
                <ArrowUpRight size={11} strokeWidth={1.3} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
