import { Fragment, type CSSProperties, type ReactNode } from "react";
import { splitHighlights, type ChapterMeta } from "../lib/essay";

export function Para({ text, lede }: { text: string; lede?: boolean }) {
  return (
    <p className={"para rv" + (lede ? " lede" : "")}>
      {splitHighlights(text).map((p, i) =>
        typeof p === "string" ? (
          <Fragment key={i}>{p}</Fragment>
        ) : (
          <mark key={i} className="hl">
            {p.hl}
          </mark>
        )
      )}
    </p>
  );
}

/** 大号金句：把“绝对”染成朱砂/炭火色，文字本身不变 */
export function PullQuote({ text }: { text: string }) {
  const parts = text.split("绝对");
  return (
    <blockquote className="pullquote rv" style={{ margin: "1rem 0 3rem" }}>
      {parts.map((s, i) => (
        <Fragment key={i}>
          {s}
          {i < parts.length - 1 && <span className="pq-em">绝对</span>}
        </Fragment>
      ))}
    </blockquote>
  );
}

interface ProseProps {
  paras: string[];
  /** 在第 i 段之后插入的节点 */
  inserts?: Record<number, ReactNode>;
  quoteFirst?: boolean;
  ledeIndex?: number;
}

export function Prose({ paras, inserts = {}, quoteFirst, ledeIndex }: ProseProps) {
  return (
    <>
      {paras.map((t, i) => (
        <Fragment key={i}>
          {quoteFirst && i === 0 ? <PullQuote text={t} /> : <Para text={t} lede={ledeIndex === i} />}
          {inserts[i]}
        </Fragment>
      ))}
    </>
  );
}

export function ChapterHead({ meta }: { meta: ChapterMeta }) {
  return (
    <header className="ch-head">
      <span className="ch-no" aria-hidden="true">
        {meta.no}
      </span>
      <p className="ch-eyebrow rv">{meta.no === "序" ? "序 章" : `第 ${meta.no} 章`}</p>
      <h2 className="ch-title rv">{meta.name}</h2>
      <p className="ch-sub rv">{meta.sub}</p>
    </header>
  );
}

export function Chapter({
  meta,
  c,
  broken,
  children,
}: {
  meta: ChapterMeta;
  c: string;
  broken?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={meta.id}
      data-sec={meta.id}
      data-c={c}
      data-broken={broken}
      className="relative z-10 px-[var(--gut)] pb-20 md:px-8"
    >
      <div className="mx-auto w-full max-w-[40rem]">
        <ChapterHead meta={meta} />
        {children}
      </div>
    </section>
  );
}

export function Plate({
  src,
  alt,
  no,
  caption,
  gx = "78%",
  gy = "28%",
}: {
  src: string;
  alt: string;
  no: string;
  caption: string;
  gx?: string;
  gy?: string;
}) {
  return (
    <figure className="plate rv" style={{ "--gx": gx, "--gy": gy } as CSSProperties}>
      <div className="plate-frame">
        <img src={`images/${src}`} alt={alt} width={1568} height={784} loading="lazy" decoding="async" />
      </div>
      <figcaption className="plate-cap">
        <b>图 {no}</b>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}
