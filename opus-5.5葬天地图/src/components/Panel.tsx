import { useMemo, useState } from "react";
import { PLACES, PLACE_LIST, TIERS, LAWS, FOES, CHRON, childrenOf, pathTo, depthOf, DEPTH_NAMES, type Place } from "../data/world";
import { PLATES } from "../plates";

export type TabKey = "geo" | "tree" | "rank" | "law" | "chr";
export const TABS: { k: TabKey; t: string }[] = [
  { k: "geo", t: "地志" },
  { k: "tree", t: "界谱" },
  { k: "rank", t: "境界" },
  { k: "law", t: "法度" },
  { k: "chr", t: "沿革" },
];

interface Props {
  place: string;
  tab: TabKey;
  setTab: (t: TabKey) => void;
  go: (id: string) => void;
  talisman: boolean;
}

function Html({ html, className }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Geo({ p, go, talisman }: { p: Place; go: (id: string) => void; talisman: boolean }) {
  const kids = childrenOf(p.id).filter((k) => k.id !== "fudi" || talisman);
  const steps = TIERS.flatMap((t) => t.steps).filter((s) => s.place === p.id);
  const chron = CHRON.filter((c) => c.place === p.id);
  const d = depthOf(p.id);
  const parent = p.parent ? PLACES[p.parent] : null;
  return (
    <div className="geo">
      <header className="geo-head">
        <div className="geo-seal" aria-hidden>
          <span>{p.id === "fudi" ? "符" : DEPTH_NAMES[d]}</span>
          <small>{p.id === "fudi" ? "浮游" : d === 0 ? "总象" : "重"}</small>
        </div>
        <div className="geo-title">
          <h2 className="f-brush">{p.name}</h2>
          <p>{p.alias}</p>
        </div>
      </header>
      <dl className="facts">
        <div><dt>规模</dt><dd>{p.scale}</dd></div>
        <div><dt>法则</dt><dd>{p.law}</dd></div>
        <div><dt>通行</dt><dd>{p.gate}</dd></div>
      </dl>
      <Html html={p.desc} className="prose" />
      {p.lmk.length > 0 && (
        <section>
          <h3 className="sec">地标</h3>
          <ul className="lmk">
            {p.lmk.map((l) => (
              <li key={l.n}><b>{l.n}</b><span>{l.d}</span></li>
            ))}
          </ul>
        </section>
      )}
      {kids.length > 0 && (
        <section>
          <h3 className="sec">下辖</h3>
          <div className="kids">
            {kids.map((k) => (
              <button key={k.id} className="kid" onClick={() => go(k.id)}>
                <span className="kid-n">{k.name}</span>
                <span className="kid-a">{k.alias}</span>
                <span className="kid-go">{PLATES[k.id] ? "深入" : "查看"}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {steps.length > 0 && (
        <section>
          <h3 className="sec">与境界</h3>
          <ul className="rel">
            {steps.map((s) => (
              <li key={s.n}><b>{s.name}{s.sub ? ` · ${s.sub}` : ""}</b><span>{s.gate}</span></li>
            ))}
          </ul>
        </section>
      )}
      {chron.length > 0 && (
        <section>
          <h3 className="sec">于此之事</h3>
          <ul className="rel">
            {chron.map((c) => (
              <li key={c.t} className={c.mark ? `mk-${c.mark}` : ""}><b>{c.t}</b><span>{c.d}</span></li>
            ))}
          </ul>
        </section>
      )}
      {parent && (
        <button className="upline" onClick={() => go(parent.id)}>↑ 上溯至「{parent.name}」</button>
      )}
    </div>
  );
}

function Tree({ place, go, talisman }: { place: string; go: (id: string) => void; talisman: boolean }) {
  const onPath = new Set(pathTo(place));
  const render = (id: string, depth: number): React.ReactNode => {
    const p = PLACES[id];
    if (id === "fudi" && !talisman) return null;
    const kids = childrenOf(id);
    return (
      <li key={id} className={`tn ${id === place ? "cur" : ""} ${onPath.has(id) ? "onp" : ""}`}>
        <button onClick={() => go(id)} style={{ paddingLeft: 10 + depth * 14 }}>
          <i className="tn-d">{id === "fudi" ? "符" : DEPTH_NAMES[depth]}</i>
          <span className="tn-n">{p.name}</span>
          {!PLATES[id] && <em>注</em>}
        </button>
        {kids.length > 0 && <ul>{kids.map((k) => render(k.id, depth + 1))}</ul>}
      </li>
    );
  };
  return (
    <div className="tree">
      <p className="hint">十重相嵌：自诸天至远安村，愈往里愈是此界深处。点选即可直达。</p>
      <ul>{render("zhutian", 0)}</ul>
      {!talisman && <p className="hint dim">（尚有一处浮游之地，持通行符方显）</p>}
    </div>
  );
}

function Rank({ go }: { go: (id: string) => void }) {
  const [open, setOpen] = useState<number | null>(8);
  return (
    <div className="rank">
      {TIERS.map((t) => (
        <section key={t.key} className={`tier tier-${t.key}`}>
          <h3 className="tier-h"><span className="f-brush">{t.title}</span><i>{t.steps[0].n}–{t.steps[t.steps.length - 1].n}</i></h3>
          {t.note && <p className="tier-note">{t.note}</p>}
          <ol>
            {t.steps.map((s) => (
              <li key={s.n} className={open === s.n ? "open" : ""}>
                <button className="step" onClick={() => setOpen(open === s.n ? null : s.n)}>
                  <i className="step-n">{s.n}</i>
                  <span className="step-name">{s.name}</span>
                  {s.sub && <span className="step-sub">{s.sub}</span>}
                  {s.gate && <span className="step-gate">{s.gate}</span>}
                </button>
                {open === s.n && (
                  <div className="step-body">
                    <Html html={s.d} className="prose sm" />
                    {s.place && <button className="chip" onClick={() => go(s.place!)}>往「{PLACES[s.place].name}」→</button>}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Law({ go }: { go: (id: string) => void }) {
  return (
    <div className="law">
      <h3 className="sec">法度</h3>
      <ul className="cards">
        {LAWS.map((l) => (
          <li key={l.t}><b>{l.t}</b><p>{l.d}</p></li>
        ))}
      </ul>
      <h3 className="sec cin">劲敌</h3>
      <ul className="cards foes">
        {FOES.map((l) => (
          <li key={l.t}>
            <b>{l.t}</b><p>{l.d}</p>
            {l.place && <button className="chip" onClick={() => go(l.place!)}>往「{PLACES[l.place].name}」→</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chron({ go, place }: { go: (id: string) => void; place: string }) {
  return (
    <div className="chr">
      <p className="hint">十二事，自遗塔堕入末法，至时空断裂。点选一事，即往其地。</p>
      <ol className="tl">
        {CHRON.map((c, i) => (
          <li key={c.t} className={`${c.mark ? `mk-${c.mark}` : ""} ${c.place === place ? "here" : ""}`}>
            <button onClick={() => go(c.place)}>
              <span className="tl-i">{String(i + 1).padStart(2, "0")}</span>
              <span className="tl-t">{c.t}</span>
              <span className="tl-w">{c.w}</span>
            </button>
            <p>{c.d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Panel({ place, tab, setTab, go, talisman }: Props) {
  const p = PLACES[place];
  const body = useMemo(() => {
    switch (tab) {
      case "geo": return <Geo p={p} go={go} talisman={talisman} />;
      case "tree": return <Tree place={place} go={go} talisman={talisman} />;
      case "rank": return <Rank go={go} />;
      case "law": return <Law go={go} />;
      case "chr": return <Chron go={go} place={place} />;
    }
  }, [tab, p, go, place, talisman]);
  return (
    <>
      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.k} role="tab" aria-selected={tab === t.k} className={tab === t.k ? "on" : ""} onClick={() => setTab(t.k)}>{t.t}</button>
        ))}
      </nav>
      <div className="panel-body" key={tab + (tab === "geo" ? place : "")}>{body}</div>
    </>
  );
}

export const ALL_PLACES = PLACE_LIST;
