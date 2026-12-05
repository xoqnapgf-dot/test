import { Ban, BookMarked, Feather } from "lucide-react";
import { CANON_RULES, FORBIDDEN, GLOSSARY } from "../data/ims";
import { Reveal, SectionHead } from "./ui";

export default function Codex() {
  return (
    <section id="codex" className="pt-20 md:pt-28">
      <SectionHead
        index="05"
        code="CANON & GLOSSARY"
        title="创作宪法与术语"
        en="Codex"
        desc="这是一份通用基础设定，不是小说。以下六条宪法与术语表，是任何人在本世界观下扩展项目、事件与故事时的公共接口——遵守它们，你的创作就自动与总账兼容。"
      />

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* 六条宪法 */}
        <div className="lg:col-span-2">
          <Reveal className="flex items-center gap-2.5 mb-5">
            <Feather size={17} className="text-brass" />
            <h3 className="font-display font-bold text-lg">六条宪法</h3>
            <span className="ml-auto font-mono text-[10px] text-faint tracking-[0.2em] hidden sm:inline">BINDING FOR ALL ENTRIES</span>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-4">
            {CANON_RULES.map((r, i) => (
              <Reveal key={r.no} delay={(Math.min(i, 3) + 1) as 1 | 2 | 3 | 4}>
                <div className="group h-full border border-line bg-panel p-5 hover:border-brass/50 hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display font-bold text-2xl text-line2 group-hover:text-brass transition-colors">{r.no}</span>
                    <h4 className="font-display font-bold text-ink">{r.title}</h4>
                  </div>
                  <p className="mt-2.5 text-[13px] leading-6 text-dim">{r.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* 禁则 */}
          <Reveal className="mt-6 border border-alert/35 bg-alert/[0.05]">
            <div className="flex items-center gap-2 px-5 py-3 border-b border-alert/25">
              <Ban size={15} className="text-alert" />
              <span className="font-display font-bold text-sm text-alert tracking-wider">禁则清单 · 出现即退稿</span>
            </div>
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 p-5">
              {FORBIDDEN.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[13px] leading-6 text-dim">
                  <span className="text-alert mt-0.5 shrink-0">✕</span>{f}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* 术语表 */}
        <div>
          <Reveal className="flex items-center gap-2.5 mb-5">
            <BookMarked size={17} className="text-teal" />
            <h3 className="font-display font-bold text-lg">术语表</h3>
          </Reveal>
          <div className="border border-line bg-panel divide-y divide-line/70">
            {GLOSSARY.map((g, i) => (
              <Reveal key={g.term} delay={(Math.min(i, 2) + 1) as 1 | 2 | 3}>
                <div className="p-4 hover:bg-panel2/60 transition-colors group">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-bold text-sm text-ink group-hover:text-brass transition-colors">{g.term}</span>
                    <span className="font-mono text-[10px] text-faint tracking-wider uppercase">{g.en}</span>
                  </div>
                  <p className="mt-1 text-[12px] leading-6 text-dim">{g.def}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}