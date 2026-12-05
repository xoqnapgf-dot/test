import { Fragment, useState, type ReactNode } from "react";
import { ANNOTATIONS, type Annotation, type SectionMeta } from "../content/meta";
import { useElementProgress, useInView } from "../hooks";

/** 将原文段落按注释词切分；正文字符不增不减 */
function segment(text: string, notes: (Annotation & { n: number })[]) {
  const hits = notes
    .map((a) => ({ a, i: text.indexOf(a.key) }))
    .filter((h) => h.i >= 0)
    .sort((x, y) => x.i - y.i);
  const out: { t: string; a?: Annotation & { n: number } }[] = [];
  let pos = 0;
  for (const h of hits) {
    if (h.i < pos) continue;
    if (h.i > pos) out.push({ t: text.slice(pos, h.i) });
    out.push({ t: h.a.key, a: h.a });
    pos = h.i + h.a.key.length;
  }
  if (pos < text.length) out.push({ t: text.slice(pos) });
  return out;
}

const NUMBERED = ANNOTATIONS.map((a, i) => ({ ...a, n: i + 1 }));

export function Paragraph({ text, section, para, globalNo }: { text: string; section: number; para: number; globalNo: number }) {
  const notes = NUMBERED.filter((a) => a.section === section && a.para === para);
  const [open, setOpen] = useState<number | null>(null);
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
  const segs = segment(text, notes);
  return (
    <div ref={ref} className={`prow para ${inView ? "is-in" : ""}`} data-pno={globalNo}>
      <span className="pnum prow-l" aria-hidden="true">
        {globalNo}
      </span>
      <p className="prow-c" data-src-para={`${section}-${para}`}>
        {segs.map((s, i) =>
          s.a ? (
            <span
              key={i}
              className="anno"
              data-n={s.a.n}
              role="button"
              tabIndex={0}
              aria-expanded={open === s.a.n}
              aria-label={`${s.t}（注 ${s.a.n}）`}
              onClick={() => setOpen((o) => (o === s.a!.n ? null : s.a!.n))}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpen((o) => (o === s.a!.n ? null : s.a!.n));
                }
              }}
            >
              {s.t}
            </span>
          ) : (
            <Fragment key={i}>{s.t}</Fragment>
          )
        )}
      </p>
      {notes.length > 0 && (
        <aside className="prow-r notes" aria-label="编者注">
          {notes.map((a) => (
            <div key={a.n} className={`note ${open === a.n ? "is-open" : ""}`} data-n={a.n}>
              <div className="note-inner">
                <div className="note-card">
                <div className="note-head">
                  <span className="note-n">{a.n}</span>
                  <b>{a.title}</b>
                  <button type="button" className="note-x" onClick={() => setOpen(null)} aria-label="收起注释">
                    ×
                  </button>
                </div>
                <p>{a.body}</p>
                </div>
              </div>
            </div>
          ))}
        </aside>
      )}
    </div>
  );
}

/** 原文中独立成段的命题句：以展示字号呈现，字句不变 */
export function DisplayLine({ text, section, para }: { text: string; section: number; para: number }) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.3 });
  const chars = text.split("");
  const free = new Set<number>();
  for (let k = text.indexOf("自由"); k >= 0; k = text.indexOf("自由", k + 2)) {
    free.add(k);
    free.add(k + 1);
  }
  return (
    <div ref={ref} className={`display-line ${inView ? "is-in" : ""}`}>
      <span className="display-rule" aria-hidden="true" />
      <p data-src-para={`${section}-${para}`} className="display-text">
        {chars.map((c, i) => (
          <Fragment key={i}>
            <span className={free.has(i) ? "is-free" : undefined} style={{ transitionDelay: `${i * 45}ms` }}>
              {c}
            </span>
            {c === "，" && <br />}
          </Fragment>
        ))}
      </p>
      <span className="display-rule" aria-hidden="true" />
    </div>
  );
}

export function SectionOpener({ meta, index, paraCount }: { meta: SectionMeta; index: number; paraCount: number }) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.25 });
  return (
    <div ref={ref} className={`opener ${inView ? "is-in" : ""}`}>
      <div className="opener-num" aria-hidden="true">
        {meta.num}
      </div>
      <div className="opener-body">
        <p className="kicker opener-kicker">
          <span>{meta.roman}</span>
          <i />
          <span>{meta.latin}</span>
        </p>
        <h2 className="opener-title">
          <span className="sr-only">第{meta.num}节 </span>
          {meta.label}
        </h2>
        <p className="opener-epi">
          <span className="q">{meta.epigraph}</span>
        </p>
        <p className="label-sm opener-meta">
          第 {index + 1} 节 · {paraCount} 段
        </p>
      </div>
    </div>
  );
}

export function Plate({ src, caption, alt }: { src: string; caption: string; alt: string }) {
  const [ref, p] = useElementProgress<HTMLElement>("through");
  const [vref, inView] = useInView<HTMLDivElement>({ threshold: 0.1 });
  return (
    <figure ref={ref} className="plate">
      <div ref={vref} className={`plate-frame ${inView ? "is-in" : ""}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{ transform: `translate3d(0, ${(p - 0.5) * -9}%, 0) scale(1.14)` }}
        />
        <span className="plate-sheen" aria-hidden="true" />
      </div>
      <figcaption className="plate-cap">
        <span>{caption}</span>
        <span className="plate-note">AI 生成插图 · 意象示意</span>
      </figcaption>
    </figure>
  );
}

export function PullQuote({ children }: { children: ReactNode }) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.4 });
  return (
    <div ref={ref} className={`pullq ${inView ? "is-in" : ""}`} aria-hidden="true">
      <span className="pullq-mark">“</span>
      <p className="pull">{children}</p>
      <span className="pullq-src">摘自本节原文</span>
    </div>
  );
}
