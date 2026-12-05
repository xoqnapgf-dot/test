import { memo } from "react";
import { cn } from "../utils/cn";
import { partLabel, props, sections, unitAnchor, type Part, type Sec, type Unit } from "../lib/data";
import { Blocks, rich } from "./Blocks";
import { Glyph, Picto } from "./bits";

/* 互助的三个层次：标题旁各配一幅小图 */
const PICTO: Record<number, string> = { 906: "lv1", 922: "lv2", 932: "lv3" };

function PropHead({ u }: { u: Unit }) {
  const p = props[u.no ?? ""];
  const meta = p && (p.cites.length > 0 || p.by.length > 0);
  return (
    <header className="prop-head">
      {meta && (
        <aside className="prop-meta" aria-label="引用关系">
          {p.cites.length > 0 && (
            <div>
              <span className="pm-k">依据</span>
              {p.cites.map((c) => (
                <a key={c} className="ref chip" href={"#p-" + c} data-to={"p-" + c}>
                  {c}
                </a>
              ))}
            </div>
          )}
          {p.by.length > 0 && (
            <div>
              <span className="pm-k">后文引用于</span>
              {p.by.map((c) => (
                <a key={c} className="ref chip" href={"#p-" + c} data-to={"p-" + c}>
                  {c}
                </a>
              ))}
            </div>
          )}
        </aside>
      )}
      <h4>
        <span className="prop-tag">
          <Glyph k={u.pk ?? ""} />
          {u.label && <span className="lab">{u.label}</span>}
          <span className="no">{u.no}</span>
          <span className="sep">{u.label ? "：" : " "}</span>
        </span>
        <span className="h-head">{rich(u.head ?? "")}</span>
        {u.tail && <span className="h-tail">{rich(u.tail)}</span>}
      </h4>
    </header>
  );
}

function UnitView({ u }: { u: Unit }) {
  if (u.kind === "prop")
    return (
      <article className={cn("unit prop", u.pk)} id={unitAnchor(u)} data-spy="unit">
        <PropHead u={u} />
        <Blocks blocks={u.blocks} />
      </article>
    );
  if (u.kind === "head")
    return (
      <article className="unit head" id={unitAnchor(u)} data-spy="unit">
        <h4 className="sub-h">
          {PICTO[u.i] && <Picto name={PICTO[u.i]} />}
          <span>{rich(u.head ?? "")}</span>
        </h4>
        <Blocks blocks={u.blocks} />
      </article>
    );
  return (
    <div className="unit loose">
      <Blocks blocks={u.blocks} />
    </div>
  );
}

function PartView({ p }: { p: Part }) {
  return (
    <section className={cn("part", p.dark && "dark")} id={p.id} data-spy="part">
      <div className="part-inner">
        {p.full && (
          <header className="part-head">
            {p.pre && <span className="part-pre">{p.pre}</span>}
            <h3>
              <span className="part-main">{rich(p.main)}</span>
              {p.post && <span className="part-post">{rich(p.post)}</span>}
            </h3>
          </header>
        )}
        {p.units.map((u) => (
          <UnitView key={u.id} u={u} />
        ))}
      </div>
    </section>
  );
}

const range = (p: Part) => {
  const nos = p.units.filter((u) => u.no).map((u) => u.no as string);
  if (!nos.length) return "";
  return nos.length === 1 ? nos[0] : nos[0] + "–" + nos[nos.length - 1].split(".")[2];
};

function SectionView({ s }: { s: Sec }) {
  return (
    <section className="sec" id={s.id} data-spy="sec">
      <header className="sec-head wide">
        <div className="sec-ht">
          <span className="sec-no">{s.no}</span>
          <h2 className="sec-title">{s.title}</h2>
        </div>
        <nav className="sec-parts" aria-label={s.no + " 各部分"}>
          {s.parts
            .filter((p) => p.full)
            .map((p) => (
              <a key={p.id} className={cn(p.dark && "dark")} href={"#" + p.id} data-to={p.id}>
                <span>{partLabel(p)}</span>
                <b>{p.pre ? p.main : ""}</b>
                <i>{range(p)}</i>
              </a>
            ))}
        </nav>
      </header>
      {s.parts.map((p) => (
        <PartView key={p.id} p={p} />
      ))}
    </section>
  );
}

export const Content = memo(function Content() {
  return (
    <>
      {sections.map((s) => (
        <SectionView key={s.id} s={s} />
      ))}
    </>
  );
});
