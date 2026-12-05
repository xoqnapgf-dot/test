import { Figure, Reveal, SectionHead, Stamp } from "../components/ui";
import { APPENDIX } from "../data/archive";

function BrainSchematic() {
  return (
    <svg viewBox="0 0 260 200" className="w-full h-auto" fill="none" stroke="currentColor">
      <path
        d="M40 110 C 30 70, 70 30, 120 32 C 160 20, 215 40, 222 85 C 236 110, 220 150, 185 152 C 170 170, 130 172, 110 158 C 85 165, 60 150, 55 130 C 42 128, 38 120, 40 110 Z"
        strokeWidth="1.1"
        opacity=".8"
      />
      <path d="M120 34 C 118 70, 125 100, 112 158" strokeWidth=".7" opacity=".4" />
      <path d="M60 128 C 90 118, 110 126, 130 112 C 150 100, 175 110, 200 96" strokeWidth=".7" opacity=".4" />
      <path d="M150 150 C 160 168, 185 172, 200 160 C 212 150, 208 136, 195 134" strokeWidth=".9" opacity=".6" />
      {/* parietal — hyperactive */}
      <g>
        <circle cx="168" cy="58" r="22" fill="rgba(240,162,43,.10)" stroke="rgba(240,162,43,.7)" strokeWidth=".8" className="pl-pulse" />
        <circle cx="168" cy="58" r="10" fill="rgba(240,162,43,.35)" stroke="none" />
        <line x1="190" y1="50" x2="236" y2="34" stroke="rgba(240,162,43,.7)" strokeWidth=".6" />
        <text x="238" y="32" fontSize="7.5" fill="#f0a22b" stroke="none" fontFamily="IBM Plex Mono, monospace" textAnchor="end" letterSpacing="1">
          顶叶 · 异常活跃
        </text>
      </g>
      {/* amygdala — atrophied */}
      <g>
        <circle cx="120" cy="118" r="7" fill="rgba(212,30,54,.25)" stroke="rgba(212,30,54,.8)" strokeWidth=".8" className="am-shrink" />
        <circle cx="120" cy="118" r="12" stroke="rgba(212,30,54,.35)" strokeWidth=".6" strokeDasharray="2 3" />
        <line x1="112" y1="124" x2="60" y2="178" stroke="rgba(212,30,54,.7)" strokeWidth=".6" />
        <text x="40" y="188" fontSize="7.5" fill="#d41e36" stroke="none" fontFamily="IBM Plex Mono, monospace" letterSpacing="1">
          杏仁核 · 不可逆萎缩
        </text>
      </g>
      <style>{`
        @keyframes plPulse { 0%,100% { r: 22px; opacity: .9 } 50% { r: 27px; opacity: .5 } }
        .pl-pulse { animation: plPulse 2.6s ease-in-out infinite; }
        @keyframes amShrink { 0% { r: 9px } 100% { r: 4.5px } }
        .am-shrink { animation: amShrink 4s cubic-bezier(.6,0,.4,1) infinite alternate; }
      `}</style>
    </svg>
  );
}

export default function Appendix() {
  return (
    <section id="appendix" className="relative mx-auto max-w-[1180px] px-6 md:px-14 py-24 md:py-36">
      <SectionHead num="06" title="附录：医学与心理学部备忘录" en="Appendix · Medical & Psychological Memorandum" note={APPENDIX.year} />

      <Reveal className="folder corner p-6 md:p-12">
        <div className="grid sm:grid-cols-[1fr_auto] gap-6 pb-6 border-b hairline">
          <dl className="grid grid-cols-[5rem_1fr] gap-y-2 gap-x-4 text-[14px]">
            <dt className="mono text-[10.5px] tracking-[.2em] text-ink-dim pt-[3px]">发件人</dt>
            <dd className="text-white">{APPENDIX.from}</dd>
            <dt className="mono text-[10.5px] tracking-[.2em] text-ink-dim pt-[3px]">收件人</dt>
            <dd>{APPENDIX.to}</dd>
            <dt className="mono text-[10.5px] tracking-[.2em] text-ink-dim pt-[3px]">主题</dt>
            <dd>关于 USA-DOD-X-7419 长期接触者的神经影像学发现，及对取样方案的建议</dd>
            <dt className="mono text-[10.5px] tracking-[.2em] text-ink-dim pt-[3px]">日期</dt>
            <dd className="num">{APPENDIX.year}</dd>
          </dl>
          <Stamp className="self-start rotate-[4deg]">Eyes Only</Stamp>
        </div>

        <div className="grid lg:grid-cols-[1fr_300px] gap-10 lg:gap-14 mt-8">
          <div className="prose-doc">
            <p>{APPENDIX.p1}</p>
            <p>{APPENDIX.p2}</p>
            <p>{APPENDIX.p3}</p>
          </div>
          <div className="text-ink/80">
            <div className="eyebrow mb-3">图 MP-01 · 受累脑区示意</div>
            <BrainSchematic />
            <div className="mt-6 border hairline divide-y divide-white/10">
              {APPENDIX.findings.map((f) => (
                <div key={f.region} className="flex items-center justify-between px-3 py-2.5">
                  <div>
                    <div className="text-[13px] text-white">{f.region}</div>
                    <div className="mono text-[9.5px] tracking-[.15em] text-ink-faint">{f.en}</div>
                  </div>
                  <div className={`mono text-[11px] tracking-[.15em] ${f.dir === "down" ? "text-seal" : f.dir === "up" ? "text-amber" : "text-ink-dim"}`}>
                    {f.dir === "down" ? "▼ " : f.dir === "up" ? "▲ " : "— "}
                    {f.change}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 grid md:grid-cols-[1fr_1fr] gap-6 items-start">
          <Figure src="images/fmri.jpg" alt="长期接触者 fMRI 切片" aspect="aspect-[3/2]" caption="图 MP-02 · 6 名长期接触者的轴位 fMRI 叠加。暖色为相对基线显著增强的血氧信号。对照组无任何对应激活。" />
          <div className="border border-seal/50 p-6 relative">
            <span className="absolute -top-3 left-5 bg-void px-2 mono text-[10px] tracking-[.3em] text-seal">建议</span>
            <p className="text-[14.5px] leading-[1.9]">
              <span className="text-white">停止一切切片取样与 DNA 测序尝试。</span>任何高能束流在样本表面产生的微小阴影都会被视为“燃料”。上一次，被气化的是显微镜镜头；下一次未必是镜头。
            </p>
            <div className="rule my-5" />
            <p className="text-[13px] leading-[1.8] text-ink-dim">
              备注：受试者描述的“被审视的恐惧”与杏仁核萎缩在时间上同步出现——恐惧中枢在退化，恐惧本身却在增强。我们尚无法解释这一点。
            </p>
            <div className="mt-5 flex items-center justify-between">
              <span className="mono text-[10px] tracking-[.2em] text-ink-faint">签署</span>
              <span className="serif italic text-[15px] text-white/80">A. Vance, M.D., Ph.D.</span>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
