import type { ReactNode } from "react";
import { cn } from "../utils/cn";

const TONE: Record<string, string> = {
  事实: "bg-fact-soft text-fact",
  已确认: "bg-fact-soft text-fact",
  推演: "bg-infer-soft text-infer",
  有更新: "bg-infer-soft text-infer",
  低置信: "bg-infer-soft text-infer",
  假设: "bg-accent-soft text-accent",
  对不上: "bg-accent-soft text-accent",
  未证实: "bg-accent-soft text-accent",
};

export function Tag({ k }: { k: string }) {
  return (
    <span
      className={cn(
        "mx-0.5 inline-block rounded-sm px-1.5 py-px align-[0.1em] text-[0.72em] leading-snug font-medium tracking-wide whitespace-nowrap",
        TONE[k] ?? "bg-line text-ink",
      )}
    >
      {k}
    </span>
  );
}

export function Cite({ ids }: { ids: string }) {
  const list = ids.split(",").map((s) => s.trim());
  return (
    <span className="num align-[0.22em] text-[0.7em] whitespace-nowrap text-muted">
      [
      {list.map((id, i) => (
        <span key={id}>
          {i > 0 ? "," : null}
          <a href={`#ref-${id}`} className="px-px text-accent underline-offset-2 hover:underline" aria-label={`来源 ${id}`}>
            {id}
          </a>
        </span>
      ))}
      ]
    </span>
  );
}

/** 轻量行内标记：**加粗**、[[1,2]] 引用、{{事实}} 色标 */
export function rich(t: string): ReactNode {
  return t.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\]|\{\{[^}]+\}\})/g).map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("[[")) return <Cite key={i} ids={p.slice(2, -2)} />;
    if (p.startsWith("{{")) return <Tag key={i} k={p.slice(2, -2)} />;
    return p;
  });
}

type Cell = string | ReactNode;
const cell = (c: Cell) => (typeof c === "string" ? rich(c) : c);

export const P = ({ t }: { t: string }) => <p>{rich(t)}</p>;
export const H3 = ({ children }: { children: ReactNode }) => <h3>{children}</h3>;
export const UL = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((x, i) => (
      <li key={i}>{rich(x)}</li>
    ))}
  </ul>
);
export const OL = ({ items }: { items: string[] }) => (
  <ol>
    {items.map((x, i) => (
      <li key={i}>{rich(x)}</li>
    ))}
  </ol>
);

export function Formula({ children }: { children: string }) {
  return (
    <pre className="formula" tabIndex={0}>
      {children}
    </pre>
  );
}

export function Verdict({ t }: { t: string }) {
  return (
    <div className="my-5 max-w-[46rem] border-l-[3px] border-accent bg-surface px-4 py-3.5 sm:px-5">
      <div className="num mb-1 text-[0.68rem] tracking-[0.22em] text-accent">先给答案</div>
      <p className="!my-0 font-serif text-[1.05rem] leading-[1.85] font-semibold">{rich(t)}</p>
    </div>
  );
}

export function Callout({ title = "冲突值", children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="my-5 max-w-[46rem] rounded-md border border-dashed border-infer/60 bg-infer-soft/40 px-4 py-3 text-[0.93rem]">
      <div className="mb-0.5 text-[0.76rem] font-bold tracking-wider text-infer">{title}</div>
      <div className="[&>p]:!my-1.5">{children}</div>
    </aside>
  );
}

export function DataTable({
  head,
  rows,
  minW = 620,
  caption,
  label,
}: {
  head: Cell[];
  rows: Cell[][];
  minW?: number;
  caption?: string;
  label?: string;
}) {
  return (
    <figure className="my-5">
      <div
        className="overflow-x-auto rounded-md border border-line bg-surface"
        tabIndex={0}
        role="region"
        aria-label={label ?? caption ?? "数据表"}
      >
        <table className="w-full border-collapse text-left text-[0.85rem] leading-[1.65]" style={{ minWidth: minW }}>
          <thead>
            <tr>
              {head.map((h, i) => (
                <th key={i} scope="col" className="border-b border-line bg-paper/70 px-3 py-2.5 align-bottom text-[0.78rem] font-medium text-muted">
                  {cell(h)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-line/70 align-top last:border-0">
                {r.map((c, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="px-3 py-2.5 font-medium">
                      {cell(c)}
                    </th>
                  ) : (
                    <td key={j} className="px-3 py-2.5 [font-variant-numeric:tabular-nums]">
                      {cell(c)}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-4 text-[0.78rem] text-muted">
        {caption ? <figcaption className="max-w-[46rem] leading-[1.7]">{rich(caption)}</figcaption> : <span />}
        <span className="sm:hidden" aria-hidden="true">
          左右滑动查看整表
        </span>
      </div>
    </figure>
  );
}

/** 长文字对照：桌面三栏、手机堆叠 */
export function Rows({ labels, items }: { labels: [string, string, string]; items: [string, string, string][] }) {
  return (
    <div className="my-5 overflow-hidden rounded-md border border-line bg-surface text-[0.9rem] leading-[1.8]">
      <div className="hidden border-b border-line bg-paper/70 px-4 py-2 text-[0.78rem] text-muted md:grid md:grid-cols-[11rem_1fr_1fr] md:gap-5">
        {labels.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
      {items.map((it, i) => (
        <div key={i} className="border-b border-line/70 px-4 py-3.5 last:border-0 md:grid md:grid-cols-[11rem_1fr_1fr] md:gap-5">
          <div className="font-serif font-semibold">{rich(it[0])}</div>
          <div className="mt-1.5 md:mt-0">
            <div className="text-[0.72rem] text-muted md:hidden">{labels[1]}</div>
            {rich(it[1])}
          </div>
          <div className="mt-2 md:mt-0">
            <div className="text-[0.72rem] text-muted md:hidden">{labels[2]}</div>
            {rich(it[2])}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Section({ id, no, title, kicker, children }: { id: string; no: string; title: string; kicker?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20 border-t border-line pt-9 pb-7 lg:scroll-mt-6">
      <header className="mb-3">
        <div className="num text-[0.78rem] tracking-[0.16em] text-accent">{no}</div>
        <h2 id={`${id}-h`} className="mt-1 font-serif text-[1.55rem] leading-[1.35] font-black sm:text-[1.9rem]">
          {title}
        </h2>
        {kicker ? <p className="mt-1.5 max-w-[46rem] text-[0.93rem] leading-[1.75] text-muted">{kicker}</p> : null}
      </header>
      <div className="rp">{children}</div>
    </section>
  );
}
