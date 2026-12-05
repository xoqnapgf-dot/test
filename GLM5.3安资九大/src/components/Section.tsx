import { Fragment, type ReactNode, type Ref } from "react";
import type { Block } from "../lib/parse";
import type { SectionDef } from "../data/sections";
import { renderInline } from "./Inline";
import { Plate } from "./Figures";

interface Props {
  def: SectionDef;
  blocks: Block[];
  renderFig: (id: string) => ReactNode;
  sectionRef: (el: HTMLElement | null) => void;
}

export function Section({ def, blocks, renderFig, sectionRef }: Props) {
  const stampText = def.id === "intro" ? "开卷" : def.id === "coda" ? "第十节" : `第${def.num}条`;
  const kicker =
    def.id === "intro" ? (
      <>
        <span className="mono">00 / 09</span> · 案卷正文
      </>
    ) : def.id === "coda" ? (
      <>
        <span className="mono">10</span> · 合起来看
      </>
    ) : (
      <>
        <span className="mono">{def.code} / 09</span> · 罪名
      </>
    );
  const image = def.image;
  let vignettePlaced = false;

  return (
    <section id={`s-${def.id}`} className="section" data-section={def.id} ref={sectionRef as Ref<HTMLElement>}>
      <div className="prose-wrap">
        <header className="charge">
          <div className="charge-row">
            <span className="stamp">{stampText}</span>
            <span className="charge-kicker">{kicker}</span>
          </div>
          <h2 className={def.charge.length > 5 ? "small" : ""}>{def.charge}</h2>
          {def.neighbor ? (
            <p className="charge-alt">
              <span className="mono">换一个人做</span>
              {def.neighbor}
              {def.tail}。
            </p>
          ) : null}
        </header>
        {image && image.slot === "header" ? <Plate image={image} variant="vignette" /> : null}
        <div className="prose">
          {blocks.map((b, i) => {
            const k = `${def.id}-${i}`;
            if (b.type === "h1" || b.type === "h2") return null;
            let node: ReactNode;
            if (b.type === "p") node = <p>{renderInline(b.text, k)}</p>;
            else if (b.type === "quote")
              node = (
                <blockquote>
                  {b.text.split("\n").map((t, j) => (
                    <p key={j}>{renderInline(t, `${k}-${j}`)}</p>
                  ))}
                </blockquote>
              );
            else node = <div>{renderFig(b.id)}</div>;
            if (image && image.slot === "after-first" && b.type === "p" && !vignettePlaced) {
              vignettePlaced = true;
              return (
                <Fragment key={k}>
                  {node}
                  <Plate image={image} variant="vignette" />
                </Fragment>
              );
            }
            return <Fragment key={k}>{node}</Fragment>;
          })}
        </div>
      </div>
    </section>
  );
}
