import { BookOpen, Landmark, Scale, ScrollText } from "lucide-react";
import { AUTHORITY, HISTORY, IMAGES, META, PRINCIPLES, SECRECY } from "../data/ims";
import { Reveal, SectionHead, Redacted, Chip } from "./ui";

export default function Charter() {
  return (
    <section id="charter" className="pt-20 md:pt-28">
      <SectionHead
        index="01"
        code="CHARTER & HISTORY"
        title="章程与沿革"
        en="Doctrine"
        desc="学会为什么存在、以什么身份存在、以及它一路走来的关键节点。所有后续设定都不得与本节的五条宗旨冲突。"
      />

      {/* 五条宗旨 */}
      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
          <Reveal className="lg:sticky lg:top-24">
            <div className="relative border border-line overflow-hidden group">
              <img
                src={IMAGES.archive}
                alt="档案部早期卷宗"
                loading="lazy"
                className="w-full aspect-[4/3] object-cover opacity-60 saturate-[0.6] group-hover:opacity-80 group-hover:scale-[1.03] transition-all duration-700"
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/30 to-transparent" />
              <div className="absolute bottom-0 p-4">
                <Chip tone="brass">DAD · 档案图</Chip>
                <p className="mt-2 font-display font-semibold text-ink">通信会时期的书信卷宗</p>
                <p className="font-mono text-[10px] text-dim mt-1 tracking-wider">伦敦 · 1893–1947 · 已数字化</p>
              </div>
            </div>
            <div className="mt-5 border border-line bg-panel p-5">
              <div className="flex items-center gap-2 text-brass font-display font-bold">
                <ScrollText size={16} /> 学会五条宗旨
              </div>
              <p className="mt-2 text-xs leading-6 text-dim">
                1947 年章程第一条，历经七次修订而未曾改动一字。它们同时也是本世界观的创作边界。
              </p>
              <p className="mt-3 font-mono text-[10px] text-faint tracking-wider">
                创始缔约国（12）：英国、法国、瑞士、<Redacted>瑞典、埃及、加拿大、美国</Redacted>……
                <Redacted>完整名单见密约附件 A</Redacted>
              </p>
            </div>
          </Reveal>
        </div>
        <div className="lg:col-span-3 space-y-3">
          {PRINCIPLES.map((p, i) => (
            <Reveal key={p.no} delay={(Math.min(i, 3) + 1) as 1 | 2 | 3 | 4}>
              <div className="group flex gap-5 border border-line bg-panel p-5 hover:border-brass/50 hover:bg-panel2 transition-colors">
                <span className="font-display text-3xl md:text-4xl font-bold text-line2 group-hover:text-brass transition-colors leading-none select-none">
                  {p.no}
                </span>
                <div>
                  <h3 className="font-display font-bold text-lg text-ink">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-7 text-dim">{p.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* 双层身份 + 权力议定书 */}
      <div className="mt-14 grid lg:grid-cols-2 gap-8">
        <Reveal>
          <div className="flex items-center gap-2.5 mb-4">
            <BookOpen size={18} className="text-teal" />
            <h3 className="font-display font-bold text-xl">公开层与内层</h3>
            <span className="font-mono text-[10px] text-faint tracking-[0.2em] ml-auto">DUAL STRUCTURE</span>
          </div>
          <div className="border border-line bg-panel divide-y divide-line">
            <div className="p-5 bg-panel2/60">
              <div className="font-mono text-[10px] tracking-[0.25em] text-teal mb-1.5">对外身份</div>
              <p className="font-display font-semibold text-ink">{META.publicShell}</p>
              <p className="font-mono text-[10px] text-faint mt-1 tracking-wider">{META.publicShellEn} · 出版{META.journal}</p>
            </div>
            {SECRECY.map((s) => (
              <div key={s.title} className="p-5 hover:bg-panel2/50 transition-colors">
                <p className="font-display font-semibold text-sm text-brass">{s.title}</p>
                <p className="mt-1.5 text-sm leading-7 text-dim">{s.text}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={1}>
          <div className="flex items-center gap-2.5 mb-4">
            <Scale size={18} className="text-brass" />
            <h3 className="font-display font-bold text-xl">{AUTHORITY.name}</h3>
            <span className="font-mono text-[10px] text-faint tracking-[0.2em] ml-auto">{AUTHORITY.year}</span>
          </div>
          <div className="border border-brass/30 bg-panel">
            <p className="p-5 text-sm leading-7 text-dim border-b border-line">{AUTHORITY.intro}</p>
            <div className="divide-y divide-line">
              {AUTHORITY.clauses.map((c) => (
                <div key={c.no} className="flex gap-4 p-4 hover:bg-panel2/60 transition-colors">
                  <span className="font-mono text-[11px] text-brass shrink-0 w-14 pt-0.5">{c.no}</span>
                  <div>
                    <span className="font-display font-semibold text-sm text-ink">{c.name}</span>
                    <p className="text-[13px] leading-6 text-dim mt-0.5">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-5 border-t border-line">
              <div className="font-mono text-[10px] tracking-[0.25em] text-faint mb-3">经费构成 / FUNDING</div>
              <div className="flex h-3 w-full overflow-hidden border border-line">
                <div className="bg-brass/80" style={{ width: "55%" }} />
                <div className="bg-teal/70" style={{ width: "25%" }} />
                <div className="bg-sky/70" style={{ width: "20%" }} />
              </div>
              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1">
                {AUTHORITY.funding.map((f, i) => (
                  <span key={f.label} className="flex items-center gap-1.5 text-[11px] text-dim">
                    <span className={`w-2 h-2 ${["bg-brass/80", "bg-teal/70", "bg-sky/70"][i]}`} />
                    {f.label} {f.pct}%
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* 沿革时间轴 */}
      <div className="mt-16">
        <Reveal className="flex items-center gap-2.5 mb-8">
          <Landmark size={18} className="text-brass" />
          <h3 className="font-display font-bold text-xl">沿革 · 1893 → 今</h3>
          <span className="font-mono text-[10px] text-faint tracking-[0.2em] ml-auto">TIMELINE</span>
        </Reveal>
        <div className="relative pl-6 md:pl-8">
          <div className="absolute left-[7px] md:left-[11px] top-1 bottom-1 w-px timeline-line" />
          <div className="space-y-6">
            {HISTORY.map((h, i) => (
              <Reveal key={h.year + h.title} delay={(i % 2 === 0 ? 1 : 2) as 1 | 2} as="div">
                <div className="relative group">
                  <span className="absolute -left-6 md:-left-8 top-1.5 w-[15px] h-[15px] md:w-[23px] md:h-[23px] border border-brass/60 bg-abyss flex items-center justify-center">
                    <span className="w-1.5 h-1.5 bg-brass group-hover:scale-150 transition-transform" />
                  </span>
                  <div className="flex flex-col md:flex-row md:items-baseline gap-1 md:gap-5 border border-transparent group-hover:border-line group-hover:bg-panel px-3 py-2 -mx-3 transition-colors">
                    <span className="font-display font-bold text-xl md:text-2xl text-brass w-20 shrink-0">{h.year}</span>
                    <div>
                      <span className="font-display font-semibold text-ink">{h.title}</span>
                      <p className="text-sm leading-7 text-dim mt-1 max-w-3xl">{h.text}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}