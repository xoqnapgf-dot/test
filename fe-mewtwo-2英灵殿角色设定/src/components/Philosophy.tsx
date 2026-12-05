import { useState } from "react";
import { principles } from "../data/character";
import { Icon, Ornament } from "./Icon";
import { SectionHeading } from "./SectionHeading";

export function Philosophy() {
  const [open, setOpen] = useState("gift");
  return (
    <section id="philosophy" className="content-section">
      <SectionHeading
        number="02"
        title="命格与哲学"
        english="THE INNER ORDER"
        description="不是拼合的信条，而是一套有张力、也有代价的原创世界观。"
      />
      <div className="philosophy-grid">
        <div className="philosophy-manifesto">
          <span className="eyebrow">THE SOVEREIGN'S CREED</span>
          <div className="quote-mark">“</div>
          <h3>
            我不向天命索取许可。
            <br />
            我向自己索取答案。
          </h3>
          <Ornament />
          <p>
            高贵不是被承认的身份，而是有能力创造自己的尺度，并承担这个尺度带来的全部后果。
          </p>
          <div className="manifesto-sign">
            <span>归墟</span>
            <small>— 以自身为界</small>
          </div>
        </div>
        <div className="principles">
          {principles.map((p) => (
            <article
              className={`principle ${open === p.id ? "expanded" : ""}`}
              key={p.id}
            >
              <button
                onClick={() => setOpen(open === p.id ? "" : p.id)}
                aria-expanded={open === p.id}
              >
                <span className="principle-number">{p.number}</span>
                <div>
                  <small>{p.keyword}</small>
                  <strong>{p.title}</strong>
                </div>
                <Icon name={open === p.id ? "x" : "arrowDown"} size={17} />
              </button>
              {open === p.id && <p>{p.text}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
