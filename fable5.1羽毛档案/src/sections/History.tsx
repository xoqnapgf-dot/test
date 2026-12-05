import { Field, Figure, RedactedText, Reveal, SectionHead, Stamp } from "../components/ui";
import { RECORDS } from "../data/archive";

function BlackoutDiagram() {
  return (
    <div className="folder corner p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="eyebrow !text-[10px]">图 INC-91 · 穿透剖面（示意）</span>
        <span className="mono text-[10px] tracking-[.2em] text-seal">T+0 → T+45 s</span>
      </div>
      <svg viewBox="0 0 320 220" className="w-full h-auto" fill="none">
        <defs>
          <clipPath id="bld">
            <rect x="40" y="20" width="240" height="180" />
          </clipPath>
        </defs>
        {/* floors */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x="40" y={20 + i * 45} width="240" height="45" stroke="rgba(255,255,255,.25)" />
            <rect x="40" y={60 + i * 45} width="240" height="5" fill="rgba(255,255,255,.12)" />
            <text x="286" y={48 + i * 45} fontSize="8" fill="rgba(217,214,207,.55)" fontFamily="IBM Plex Mono, monospace">
              {["B1", "B2", "B3", "B4"][i]}
            </text>
          </g>
        ))}
        {/* the white rising through concrete without breaking it */}
        <g clipPath="url(#bld)">
          <rect x="40" y="200" width="240" height="0" fill="#fff" opacity=".95" className="bo-rise" />
        </g>
        {/* feather in B4 */}
        <line x1="160" y1="190" x2="160" y2="166" stroke="#fff" strokeWidth="2" />
        {/* guards on B1..B3 */}
        {[[90, 2], [200, 2], [120, 1], [230, 0]].map(([x, f], i) => (
          <g key={i} stroke="rgba(217,214,207,.7)">
            <circle cx={x} cy={40 + f * 45} r="3" />
            <line x1={x} y1={43 + f * 45} x2={x} y2={56 + f * 45} />
          </g>
        ))}
        <text x="40" y="214" fontSize="8" fill="rgba(217,214,207,.55)" fontFamily="IBM Plex Mono, monospace" letterSpacing="1">
          混凝土楼板 ×3 · 未造成物理破坏 · 光线无视介质
        </text>
      </svg>
      <style>{`
        @keyframes boRise { 0% { y: 200px; height: 0px; opacity:.95 } 12% { y: 200px; height: 0px } 40% { y: 20px; height: 180px; opacity:.95 } 72% { y: 20px; height: 180px; opacity:.95 } 82% { opacity: 0 } 100% { opacity: 0; y:200px; height:0px } }
        .bo-rise { animation: boRise 6s cubic-bezier(.3,.8,.2,1) infinite; }
      `}</style>
    </div>
  );
}

function LeadBoxReadout() {
  return (
    <div className="folder corner p-5 grid grid-cols-3 gap-3">
      <div className="col-span-3 eyebrow !text-[10px] mb-1">铅箱内监测 · 闭合后 0.01 s</div>
      <div>
        <div className="mono text-[9.5px] tracking-[.18em] text-ink-faint">温度 Δ</div>
        <div className="mono num text-[20px] text-white mt-1">+0.00</div>
        <div className="mono text-[9.5px] text-ink-dim">°C</div>
      </div>
      <div>
        <div className="mono text-[9.5px] tracking-[.18em] text-ink-faint">光压</div>
        <div className="mono num text-[20px] text-seal mt-1">▲▲▲▲</div>
        <div className="mono text-[9.5px] text-seal">OVERRANGE</div>
      </div>
      <div>
        <div className="mono text-[9.5px] tracking-[.18em] text-ink-faint">内壁蚀刻</div>
        <div className="mono num text-[20px] text-white mt-1">3–11</div>
        <div className="mono text-[9.5px] text-ink-dim">mm · 放射状</div>
      </div>
    </div>
  );
}

export default function History() {
  return (
    <section id="history" className="relative mx-auto max-w-[1180px] px-6 md:px-14 py-24 md:py-36">
      <SectionHead num="05" title="历史档案与事故记录" en="Records & Incidents" note="1944 — 1991" />

      <ol className="relative">
        <div className="absolute left-[7px] md:left-[86px] top-2 bottom-2 w-px bg-white/12" aria-hidden="true" />
        {RECORDS.map((r, idx) => (
          <li key={r.code} className="relative grid md:grid-cols-[120px_1fr] gap-6 md:gap-10 pb-20 last:pb-0">
            <Reveal className="pl-8 md:pl-0 md:text-right">
              <span className="absolute left-[3px] md:left-[82px] top-[10px] w-[9px] h-[9px] rounded-full bg-void border border-white/70" />
              <div className="doc-title text-3xl md:text-[2.2rem] leading-none text-white">{r.year}</div>
              <div className="mono text-[10px] tracking-[.22em] text-ink-dim mt-2">{r.code}</div>
            </Reveal>

            <Reveal as="article" delay={1} className="folder corner p-6 md:p-10 ml-8 md:ml-0">
              <header className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b hairline">
                <div>
                  <div className="eyebrow">{r.kind}</div>
                  <h3 className="doc-title text-2xl mt-1">{r.title}</h3>
                </div>
                <Stamp className="text-[10px]">{idx === 2 ? "Incident" : idx === 1 ? "Experiment" : "Recovered"}</Stamp>
              </header>

              {r.fields && (
                <dl className="mt-2">
                  {r.fields.map((f) => (
                    <Field key={f.k} k={f.k} v={f.v} />
                  ))}
                </dl>
              )}

              <div className="prose-doc mt-6">
                {r.paras.map((p, i) => (
                  <p key={i}>
                    <RedactedText text={p} />
                  </p>
                ))}
              </div>

              {idx === 1 && <div className="mt-8"><LeadBoxReadout /></div>}
              {idx === 2 && <div className="mt-8"><BlackoutDiagram /></div>}

              {r.quote && (
                <blockquote className="mt-8 border-l-2 border-white/60 pl-5 md:pl-7 py-1">
                  {r.quote.text.map((q, i) => (
                    <p key={i} className="serif text-[1.15rem] md:text-[1.35rem] leading-[1.8] text-white">
                      {q}
                    </p>
                  ))}
                  <footer className="mono text-[10.5px] tracking-[.22em] text-ink-dim mt-4">— {r.quote.by}</footer>
                </blockquote>
              )}

              {r.image && (
                <div className="mt-8">
                  <Figure src={r.image.src} alt={r.title} caption={r.image.caption} />
                </div>
              )}

              {r.note && (
                <aside className="mt-8 border border-amber/40 bg-amber/5 p-5">
                  <div className="flex items-center gap-2 mono text-[10px] tracking-[.22em] text-amber">
                    <span className="led led--warn" style={{ animation: "none" }} />
                    {r.note.title}
                  </div>
                  <p className="mt-3 text-[13px] leading-[1.9] text-ink/85">{r.note.body}</p>
                </aside>
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
