import type { ReactNode } from "react";
import {
  characters,
  coverage,
  epigraph,
  forces,
  kept,
  logline,
  loglineTail,
  mapping,
  opening,
  principles,
  rankLine,
  references,
  rules,
  stats,
  threads,
} from "../data/meta";

export function SecHead({ n, title, children }: { n: string; title: string; children?: ReactNode }) {
  return (
    <header className="sec-head">
      <div className="sec-n">{n}</div>
      <h2 className="sec-title">{title}</h2>
      {children ? <div className="sec-lede">{children}</div> : null}
    </header>
  );
}

export function Hero() {
  return (
    <header className="hero" id="top">
      <img
        className="hero-img"
        src="./images/hero.jpg"
        alt="黎明前的雪原，风机静止，雪悬在半空，一行脚印离开地面走向天空"
        fetchPriority="high"
      />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-inner">
        <p className="hero-kicker">国内自创世界观 · 重述版</p>
        <h1 className="hero-title">妄想序列</h1>
        <p className="hero-sub">大纲 · 细纲 · 人物 · 规则 · 伏笔</p>
        <p className="hero-line">许一失踪的第三天，他的小说更新了。</p>
        <ul className="hero-stats">
          {stats.map((s) => (
            <li key={s.k}>
              <b>{s.v}</b>
              <span>{s.k}</span>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

function Triangle() {
  return (
    <figure className="tri" aria-label="三人结构：作者、角色、读者">
      <div className="tri-stage">
        <svg className="tri-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="50" y1="14" x2="14" y2="84" />
          <line x1="50" y1="14" x2="86" y2="84" />
          <line x1="14" y1="84" x2="86" y2="84" className="tri-base" />
        </svg>
        <div className="tri-node tri-top">
          <b>洛晨曦</b>
          <span>角色 · 被写出来的神</span>
        </div>
        <div className="tri-node tri-left">
          <b>许一</b>
          <span>作者 · “1”</span>
        </div>
        <div className="tri-node tri-right">
          <b>黎曼</b>
          <span>读者与记录者 · “0”</span>
        </div>
        <span className="tri-edge tri-e1">九岁时写下他</span>
        <span className="tri-edge tri-e2">把书写给她看</span>
        <span className="tri-edge tri-e3">她改过他的一个字</span>
      </div>
      <figcaption>原稿「绝对叙事层」：每一个叙事单元，同时是创作者、被创造物和观看者。新版把这句话落在三个人身上。</figcaption>
    </figure>
  );
}

export function Core() {
  return (
    <section id="core" className="block">
      <SecHead n="壹" title="故事核" />
      <p className="logline">{logline}</p>
      <p className="logline-tail">{loglineTail}</p>
      <figure className="epigraph">
        <blockquote>{epigraph.text}</blockquote>
        <figcaption>—— {epigraph.from}</figcaption>
      </figure>
      <Triangle />
      <aside className="howto">
        <p>
          这是一份写给作者的工作文档。正文是剧情；右侧<span className="hand">页边</span>是批注：
          <span className="hand">“设定驱动”</span>标明这一节由原稿哪条设定推动、怎样推动；
          <span className="caret-inline">∧</span>是节末钩子；<span className="seed seed-fu inline-seed"><b>伏</b>线索</span>
          <span className="seed seed-zhuan inline-seed"><b>转</b>推进</span>
          <span className="seed seed-shou inline-seed"><b>收</b>回收</span>标记伏笔的位置。
        </p>
      </aside>
    </section>
  );
}

export function Adapt() {
  return (
    <section id="adapt" className="block">
      <SecHead n="贰" title="怎么改的">
        原稿的问题不在设定不够大，而在没有人需要这些设定。新版不重造世界观，只做一件事：让每一条设定都有人撞上去。
      </SecHead>
      <ol className="principles">
        {principles.map((p, i) => (
          <li key={p.t}>
            <span className="pr-n">{i + 1}</span>
            <div>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className="sub-title">原稿 → 新卷</h3>
      <p className="sub-lede">次序不动，一段原稿对应一卷。左边是原稿章节，右边是它在新版里变成了什么。</p>
      <ol className="mapping">
        {mapping.map((m) => (
          <li key={m.vol}>
            <ul className="map-src">
              {m.src.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <span className="map-arrow" aria-hidden="true">
              →
            </span>
            <div className="map-dst">
              <b>{m.vol}</b>
              <p>{m.change}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="two-col">
        <div>
          <h3 className="sub-title">保留了什么</h3>
          <ul className="kept">
            {kept.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="sub-title">借了谁的方法</h3>
          <ul className="refs">
            {references.map((r) => (
              <li key={r.w}>
                <b>{r.w}</b>
                <span className="ref-m">{r.m}</span>
                <span className="ref-u">→ {r.u}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function RankCurve() {
  const max = 8;
  const n = rankLine.length;
  const pts = rankLine.map((p, i) => {
    const x = ((i + 0.5) / n) * 100;
    const y = 100 - (p.y / max) * 86 - 6;
    return { x, y };
  });
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
  return (
    <section id="curve" className="block">
      <SecHead n="叁" title="位格曲线">
        黎曼沿洛晨曦专用体系一路升格，在终卷登上第一存在，又在一个错字之后回到短命种。这条曲线就是古德斯坦序列的形状：膨胀到不可想象，然后必然归零。
      </SecHead>
      <figure className="curve" aria-label="黎曼各卷的位格">
        <div className="curve-plot">
          <svg className="curve-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 2, 4, 6, 8].map((g) => (
              <line key={g} x1="0" x2="100" y1={100 - (g / max) * 86 - 6} y2={100 - (g / max) * 86 - 6} className="curve-grid" />
            ))}
            <path d={path} className="curve-path" />
          </svg>
          {rankLine.map((p, i) => (
            <div
              key={p.v}
              className={`curve-pt${i === n - 1 ? " is-dawn" : ""}${p.y === max ? " is-peak" : ""}${p.y === 0 ? " is-low" : ""}`}
              style={{ left: `${pts[i].x}%`, top: `${pts[i].y}%` }}
            >
              <span className="curve-dot" />
              <span className="curve-rank">{p.r}</span>
            </div>
          ))}
        </div>
        <ol className="curve-axis">
          {rankLine.map((p) => (
            <li key={p.v}>{p.v}</li>
          ))}
        </ol>
        <figcaption>超凡者在第一卷中段达成，未单列；第五卷因焚毁记录一度骤降，节末恢复并升至伟大存在。</figcaption>
      </figure>
    </section>
  );
}

export function People() {
  return (
    <section id="people" className="block">
      <SecHead n="肆" title="人物">
        每个人都有一个“想要”和一个“需要”，两者互相拉扯；每个人的弧线都不同：改错与留错、计数与停数、偷与还、控制与放手、位格与价值、否认与哀悼。
      </SecHead>
      <div className="cards">
        {characters.map((c) => (
          <article key={c.name} className="card">
            <header>
              <h3>{c.name}</h3>
              <span className="card-role">{c.role}</span>
            </header>
            <p className="card-tag">{c.tag}</p>
            <dl>
              <div>
                <dt>想要</dt>
                <dd>{c.want}</dd>
              </div>
              <div>
                <dt>需要</dt>
                <dd>{c.need}</dd>
              </div>
              <div>
                <dt>伤口</dt>
                <dd>{c.wound}</dd>
              </div>
              <div>
                <dt>矛盾</dt>
                <dd>{c.contradiction}</dd>
              </div>
              <div>
                <dt>弧线</dt>
                <dd>{c.arc}</dd>
              </div>
            </dl>
            <p className="card-line">“{c.line.replace(/^“|”$/g, "")}”</p>
          </article>
        ))}
      </div>
      <h3 className="sub-title">其他力量</h3>
      <ul className="forces">
        {forces.map((f) => (
          <li key={f.n}>
            <b>{f.n}</b>
            <span>{f.d}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Rules() {
  return (
    <section id="rules" className="block">
      <SecHead n="伍" title="规则，以及它逼出来的剧情">
        这些规则在正文里从不被解释，只被撞上。左边是规则本身，右边是它在故事里造成的事。
      </SecHead>
      <ol className="rules">
        {rules.map((r, i) => (
          <li key={r.name}>
            <div className="rule-l">
              <span className="rule-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{r.name}</h3>
              <p>{r.text}</p>
            </div>
            <p className="rule-r">{r.drives}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Opening() {
  return (
    <section id="opening" className="block">
      <SecHead n="陆" title="开头怎样抓人">
        不讲设定，不给金手指，先给一件读者没法不往下看的事。
      </SecHead>
      <ul className="open-notes">
        {opening.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <article className="manuscript" aria-label={opening.title}>
        <div className="ms-head">{opening.title}</div>
        {opening.paragraphs.map((p, i) => {
          if (p.includes("我我")) {
            const [a, b] = p.split("我我");
            return (
              <p key={i}>
                {a}
                <span className="proof-circle">我我</span>
                {b}
                <span className="ms-note">唯一的错字</span>
              </p>
            );
          }
          return <p key={i}>{p}</p>;
        })}
      </article>
    </section>
  );
}

const volLabels = ["序", "一", "二", "三", "四", "五", "六", "七", "尾"];
const volCounts = [8, 14, 14, 12, 14, 12, 14, 12, 1];

export function Threads() {
  const pos = (v: number, c: number) => ((v + (c - 0.5) / volCounts[v]) / volLabels.length) * 100;
  return (
    <section id="threads" className="block">
      <SecHead n="捌" title="伏笔账本">
        每一根线从哪里埋下、在哪里转折、在哪里收回。横轴是全书九段（序卷到尾声），点的位置对应具体章节。
      </SecHead>
      <div className="th-axis" aria-hidden="true">
        <span className="th-name-spacer" />
        <ol>
          {volLabels.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ol>
      </div>
      <ol className="threads">
        {threads.map((t) => {
          const xs = t.points.map((p) => pos(p.v, p.c));
          const first = Math.min(...xs);
          const last = Math.max(...xs);
          return (
            <li key={t.name} className="thread">
              <h3 className="th-name">{t.name}</h3>
              <div className="th-track" aria-hidden="true">
                {volLabels.map((l, i) => (
                  <span key={l} className="th-seg" style={{ left: `${(i / volLabels.length) * 100}%`, width: `${100 / volLabels.length}%` }} />
                ))}
                <span className="th-line" style={{ left: `${first}%`, width: `${last - first}%` }} />
                {t.points.map((p, i) => (
                  <span key={i} className={`th-pt th-${p.kind === "伏" ? "fu" : p.kind === "收" ? "shou" : "zhuan"}`} style={{ left: `${xs[i]}%` }} />
                ))}
              </div>
              <ul className="th-list">
                {t.points.map((p, i) => (
                  <li key={i}>
                    <b className={`th-k th-k-${p.kind === "伏" ? "fu" : p.kind === "收" ? "shou" : "zhuan"}`}>{p.kind}</b>
                    <span className="th-where">
                      {volLabels[p.v]}
                      {p.v === 8 ? "" : `·${p.c}`}
                    </span>
                    {p.label}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function Coverage() {
  return (
    <section id="coverage" className="block">
      <SecHead n="玖" title="原设定都去了哪里">
        按原稿的章节排列。每一项设定后面，是它在新版里第一次推动剧情的位置。
      </SecHead>
      <div className="coverage">
        {coverage.map((g) => (
          <section key={g.source} className="cov-group">
            <h3>{g.source}</h3>
            <ul>
              {g.items.map((it) => (
                <li key={it.from}>
                  <span className="cov-from">{it.from}</span>
                  <span className="cov-to">{it.to}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

export function Colophon() {
  return (
    <footer className="colophon">
      <p>
        依据：《国内自创世界观〈妄想序列〉》全文（约二十万字，含《妄想序列》总纲、《万物序列·数学阶层》与《万物序列》旧版 0–3.1 各节）。新版只重组剧情，不新增宇宙层级。
      </p>
      <p>正文用思源宋体，页边批注用霞鹜文楷——印刷体与校对员的手写体，对应正文与页边。</p>
      <p className="colophon-end">——全文完——</p>
    </footer>
  );
}
