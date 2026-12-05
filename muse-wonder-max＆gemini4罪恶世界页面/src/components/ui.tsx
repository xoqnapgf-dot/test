import type { ReactNode } from "react";

/* ---------- section/card container (kept always visible to avoid blank frames on jump) ---------- */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string; delay?: number }) {
  return <div className={className}>{children}</div>;
}

/* ---------- the duck-with-straw-hat mark (drawn, no text) ---------- */
export function DuckMark({ className = "h-10 w-10", missing = false }: { className?: string; missing?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* straw hat */}
      <path d="M14 22c6-7 14-10 22-8 6 1.4 10 5 12 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10 25h44" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M22 16c4 1.6 9 1.8 13 .6M24 20c3.4 1.2 7.4 1.3 10.6.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
      {/* duck head + body */}
      <path d="M24 26c-1 6 1 10 5 13-5 1-9 4-11 9-1 3 1 6 5 6h24c4 0 6-3 5-6-1-4-5-6-9-7 3-2 5-5 5-9 0-2-.6-4-1.6-5.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48 32l7 2.4-6.6 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="40" cy="31" r="1.7" fill="currentColor" />
      <path d="M30 51h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      {missing && <path d="M8 8l9 9H8z" fill="var(--color-seal)" opacity="0.9" />}
    </svg>
  );
}

/* missing-corner triangle motif */
export function Notch({ className = "h-2.5 w-2.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 10" className={className} aria-hidden="true">
      <path d="M0 0h10L0 10z" fill="currentColor" />
    </svg>
  );
}

export function BottleGlyph({ className = "h-8 w-4", tone = "var(--color-water)" }: { className?: string; tone?: string }) {
  return (
    <svg viewBox="0 0 16 40" fill="none" className={className} aria-hidden="true">
      <path d="M6 2h4M7 2v5c0 1-.8 1.8-1.6 2.6C4 11.1 3.4 12.6 3.4 15v20a3 3 0 0 0 3 3h3.2a3 3 0 0 0 3-3V15c0-2.4-.6-3.9-2-5.4C9.8 8.8 9 8 9 7V2" stroke={tone} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M3.4 22h9.2" stroke={tone} strokeWidth="1.2" opacity="0.55" />
      <path d="M5.5 10.5c2.8 1.4 6.2 1.4 9 0" stroke={tone} strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

/* ---------- section shell ---------- */
export function SectionShell({
  id, numeral, title, lead, dark = false, children,
}: {
  id: string; numeral: string; title: string; lead?: ReactNode; dark?: boolean; children: ReactNode;
}) {
  return (
    <section id={id} className={dark ? "dark-scope grain-dark bg-night text-[#e9edf5]" : ""}>
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <Reveal>
          <header className="relative pt-16 sm:pt-24">
            <div className="flex items-start gap-4 sm:gap-6">
              <div className="min-w-0 pt-1 sm:pt-2">
                <h2 className="font-serifcn text-[27px] leading-snug font-bold tracking-wide sm:text-[38px]">
                  <span className={`relative mr-1 inline-block ${dark ? "text-glasses" : "text-camphor"}`}>
                    {numeral}
                    <span className="absolute -top-1 -left-2 text-seal"><Notch className="h-3 w-3" /></span>
                  </span>
                  、{title}
                </h2>
                {lead ? (
                  <div className={`mt-3 max-w-[46em] text-[14px] leading-relaxed sm:text-[14.5px] ${dark ? "text-white/60" : "text-ink2"}`}>{lead}</div>
                ) : null}
              </div>
            </div>
            <div className={`mt-7 flex items-center gap-3 ${dark ? "text-white/25" : "text-line"}`}>
              <span className={`h-px flex-1 ${dark ? "bg-white/15" : "bg-line"}`} />
              <Notch className={`h-2.5 w-2.5 rotate-180 ${dark ? "text-seal" : "text-seal/70"}`} />
              <span className={`h-px w-10 ${dark ? "bg-white/15" : "bg-line"}`} />
            </div>
          </header>
        </Reveal>
        <div className="pb-16 sm:pb-24">{children}</div>
      </div>
    </section>
  );
}

export function SubHead({ children, id, dark = false }: { children: ReactNode; id?: string; dark?: boolean }) {
  return (
    <h3 id={id} className={`font-serifcn mt-12 mb-5 flex scroll-mt-28 items-baseline gap-3 text-[20px] font-bold tracking-wide first:mt-0 sm:text-[23px] ${dark ? "text-white" : "text-ink"}`}>
      <span className={`inline-block h-[9px] w-[9px] shrink-0 translate-y-[-1px] rotate-45 ${dark ? "bg-glasses" : "bg-camphor"}`} aria-hidden="true" />
      <span>{children}</span>
    </h3>
  );
}

export function PersonHead({ children, tag }: { children: ReactNode; tag?: string }) {
  return (
    <h4 className="font-serifcn flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[19px] font-bold tracking-wide text-ink sm:text-[21px]">
      <span>{children}</span>
      {tag ? <span className="font-sanscn rounded-full border border-seal/40 bg-sealpale/60 px-2 py-0.5 text-[11px] font-semibold tracking-[0.14em] text-seal">（{tag}）</span> : null}
    </h4>
  );
}

/* bullet list in dossier style: em-dash tick + hanging indent */
export function Bullets({ items, dark = false, className = "" }: { items: ReactNode[]; dark?: boolean; className?: string }) {
  return (
    <ul className={`space-y-3.5 ${className}`}>
      {items.map((it, i) => (
        <li key={i} className="dossier-text relative pl-6">
          <span className={`absolute top-[0.72em] left-0 h-[6px] w-[6px] rotate-45 ${dark ? "bg-glasses/80" : "bg-straw"}`} aria-hidden="true" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

/* strong lead-in helper — mirrors the original's bold run */
export function B({ children }: { children: ReactNode }) {
  return <strong className="strong-lead">{children}</strong>;
}
export function BD({ children }: { children: ReactNode }) {
  return <strong className="font-bold text-white">{children}</strong>;
}

export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`prose-body ${className}`}>{children}</p>;
}

/* index chip linking to a chapter anchor */
export function ChapterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a
      href={to}
      className="font-sanscn inline-flex items-center gap-1 rounded-full border border-camphor/30 bg-mist/50 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-camphor transition hover:border-camphor hover:bg-camphor hover:text-white"
    >
      {children}
      <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true"><path d="M2 10L10 2M4.5 2H10v5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
    </a>
  );
}
