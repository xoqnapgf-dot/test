import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../utils/cn";

export function Reveal({ children, className, delay = 0, as: Tag = "div" }: { children: ReactNode; className?: string; delay?: 0 | 1 | 2 | 3; as?: "div" | "section" | "article" | "li" | "figure" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (el.classList.add("in"), io.disconnect())),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const T = Tag as any;
  return (
    <T ref={ref} className={cn("reveal", className)} data-delay={delay || undefined}>
      {children}
    </T>
  );
}

/** Renders text, turning [数据删除] / ██ sequences into redaction bars. */
export function RedactedText({ text, tip = "数据删除 · 权限不足" }: { text: string; tip?: string }) {
  const parts = text.split(/(\[数据删除\]|█+)/g);
  return (
    <>
      {parts.map((p, i) =>
        p === "[数据删除]" ? (
          <span key={i} className="redact" data-tip={tip} aria-label="数据删除">
            数据删除数据
          </span>
        ) : /^█+$/.test(p) ? (
          <span key={i} className="redact" data-tip={tip} aria-label="数据删除">
            {"██".repeat(Math.max(1, p.length))}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export function SectionHead({ num, title, en, note }: { num: string; title: string; en: string; note?: string }) {
  return (
    <Reveal className="mb-10 md:mb-14">
      <div className="flex items-end gap-5">
        <span className="mono num text-[11px] tracking-[.3em] text-ink-faint">§ {num}</span>
        <span className="eyebrow">{en}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2">
        <h2 className="doc-title text-3xl md:text-[2.6rem] leading-tight">{title}</h2>
        {note && <span className="mono text-[11px] tracking-[.2em] text-ink-dim">{note}</span>}
      </div>
      <div className="rule mt-6" />
    </Reveal>
  );
}

export function Field({ k, v, children }: { k: string; v?: string; children?: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] md:grid-cols-[9rem_1fr] gap-4 py-3 border-b hairline last:border-b-0">
      <dt className="mono text-[11px] tracking-[.2em] text-ink-dim pt-1">{k}</dt>
      <dd className="text-[15px] leading-relaxed">{children ?? (v && <RedactedText text={v} />)}</dd>
    </div>
  );
}

export function Stamp({ children, className, big }: { children: ReactNode; className?: string; big?: boolean }) {
  return <span className={cn("stamp", big && "stamp--big", className)}>{children}</span>;
}

export function Figure({ src, caption, alt, className, aspect = "aspect-[3/2]" }: { src: string; caption: string; alt: string; className?: string; aspect?: string }) {
  return (
    <figure className={cn("folder corner p-2", className)}>
      <div className={cn("relative overflow-hidden bg-black", aspect)}>
        <img src={src} alt={alt} loading="lazy" className="img-archival absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 80px rgba(0,0,0,.6)" }} />
      </div>
      <figcaption className="mono text-[11px] leading-relaxed tracking-wide text-ink-dim px-2 pt-3 pb-1">{caption}</figcaption>
    </figure>
  );
}
