import type { Chapter, Volume } from "../data/types";

function seedKind(s: string) {
  const k = s.slice(0, 1);
  return { kind: k === "伏" ? "fu" : k === "收" ? "shou" : "zhuan", k, label: s.slice(2) };
}

function Seeds({ seeds }: { seeds?: string[] }) {
  if (!seeds || seeds.length === 0) return null;
  return (
    <ul className="seeds" aria-label="伏笔与回收">
      {seeds.map((s) => {
        const p = seedKind(s);
        return (
          <li key={s} className={`seed seed-${p.kind}`}>
            <b>{p.k}</b>
            {p.label}
          </li>
        );
      })}
    </ul>
  );
}

function Beats({ text, mark }: { text: string; mark?: string }) {
  if (!mark || !text.includes(mark)) return <p className="beats">{text}</p>;
  const [a, b] = text.split(mark);
  return (
    <p className="beats">
      {a}
      <span className="proof-circle" title="校对未改">
        {mark}
      </span>
      {b}
    </p>
  );
}

export function ChapterBlock({ ch, mark, markNote }: { ch: Chapter; mark?: string; markNote?: string }) {
  const num = String(ch.n).padStart(2, "0");
  return (
    <article className="chapter">
      <div className="chapter-main">
        <header className="chapter-head">
          <span className="chapter-num" aria-hidden="true">
            {num}
          </span>
          <h4 className="chapter-title">
            <span className="sr-only">第{ch.n}节 </span>
            {ch.title}
          </h4>
        </header>
        <p className="chapter-theme">
          <span className="theme-k">主旨</span>
          {ch.theme}
        </p>
        <Beats text={ch.beats} mark={mark} />
      </div>
      <aside className="chapter-margin">
        {markNote ? <p className="margin-mark">◯ {markNote}</p> : null}
        <p className="margin-engine">
          <span className="margin-k">设定驱动</span>
          {ch.engine}
        </p>
        <p className="margin-hook">
          <span className="caret" aria-hidden="true">
            ∧
          </span>
          <span className="sr-only">章末钩子：</span>
          {ch.hook}
        </p>
        <Seeds seeds={ch.seeds} />
      </aside>
    </article>
  );
}

export function VolumeSection({ vol }: { vol: Volume }) {
  const portrait = vol.id === "v6";
  return (
    <section id={vol.id} className={`volume volume-${vol.id}`} aria-labelledby={`${vol.id}-t`}>
      <div className={`vol-head${vol.image ? (portrait ? " has-portrait" : " has-wide") : ""}`}>
        <div className="vol-head-text">
          <div className="vol-no">{vol.no}</div>
          <h3 className="vol-title" id={`${vol.id}-t`}>
            {vol.title}
          </h3>
          <p className="vol-theme">{vol.theme}</p>
          <dl className="vol-meta">
            <div>
              <dt>对应原稿</dt>
              <dd>
                <ul className="src-chips">
                  {vol.source.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>本卷之问</dt>
              <dd>{vol.question}</dd>
            </div>
            <div>
              <dt>黎曼位格</dt>
              <dd>{vol.rank}</dd>
            </div>
            <div>
              <dt>对手</dt>
              <dd>{vol.antagonist}</dd>
            </div>
            <div>
              <dt>爽点节点</dt>
              <dd>{vol.highlights.join(" · ")}</dd>
            </div>
            <div>
              <dt>卷末反转</dt>
              <dd className="vol-turn">{vol.turn}</dd>
            </div>
          </dl>
        </div>
        {vol.image ? (
          <figure className="vol-fig">
            <img src={vol.image} alt={vol.imageAlt ?? ""} loading="lazy" decoding="async" />
          </figure>
        ) : null}
      </div>
      <div className="chapters">
        {vol.chapters.map((ch) => (
          <ChapterBlock key={ch.n} ch={ch} />
        ))}
      </div>
    </section>
  );
}

export function CodaSection({ ch }: { ch: Chapter }) {
  return (
    <section id="coda" className="volume coda" aria-labelledby="coda-t">
      <figure className="coda-fig">
        <img src="./images/dawn.jpg" alt="冬日清晨，结霜的窗前，搪瓷茶缸与一支红铅笔被第一缕阳光照亮" loading="lazy" decoding="async" />
      </figure>
      <div className="coda-text">
        <div className="vol-no">尾声</div>
        <h3 className="vol-title coda-title" id="coda-t">
          天亮以后
        </h3>
        <div className="chapters">
          <ChapterBlock ch={ch} mark="一伴" markNote="“伴”应作“半”。校对已发现，未改。" />
        </div>
      </div>
    </section>
  );
}
