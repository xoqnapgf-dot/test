import { Reveal, SectionHead } from "../components/ui";
import { PROTOCOLS } from "../data/archive";
import { formatLux, useLux } from "../store/lux";

function IconLamp({ lit }: { lit: number }) {
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none" stroke="currentColor" strokeWidth="1.2">
      <circle cx="32" cy="32" r="9" fill={`rgba(255,255,255,${0.15 + lit * 0.85})`} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const r1 = 15, r2 = 15 + 6 + lit * 7;
        return <line key={i} x1={32 + Math.cos(a) * r1} y1={32 + Math.sin(a) * r1} x2={32 + Math.cos(a) * r2} y2={32 + Math.sin(a) * r2} opacity={0.25 + lit * 0.75} />;
      })}
    </svg>
  );
}
function IconGoggles() {
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M6 30 Q10 22 20 22 H44 Q54 22 58 30" />
      <rect x="10" y="26" width="19" height="14" rx="4" />
      <rect x="35" y="26" width="19" height="14" rx="4" />
      <path d="M29 33 H35" />
      <path d="M14 30 L25 36 M18 29 L27 34" opacity=".5" />
      <path d="M39 30 L50 36 M43 29 L52 34" opacity=".5" />
      <path d="M10 33 Q4 34 4 40 M54 33 Q60 34 60 40" opacity=".6" />
    </svg>
  );
}
function IconDark() {
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M12 44 L12 24 L32 14 L52 24 L52 44 L32 54 Z" />
      <path d="M12 24 L32 34 L52 24 M32 34 V54" />
      <path d="M32 24 V40" stroke="#fff" strokeWidth="2" opacity=".9" />
      <circle cx="32" cy="32" r="26" stroke="#d41e36" strokeWidth="1.6" />
      <line x1="13" y1="13" x2="51" y2="51" stroke="#d41e36" strokeWidth="1.6" />
    </svg>
  );
}

export default function Protocols() {
  const s = useLux();
  const icons = [<IconLamp key="a" lit={s.lit} />, <IconGoggles key="b" />, <IconDark key="c" />];
  const pct = Math.max(0, Math.min(100, (Math.log10(Math.max(1, s.lux)) / Math.log10(80000)) * 100));
  return (
    <section id="protocols" className="relative mx-auto max-w-[1180px] px-6 md:px-14 py-24 md:py-36">
      <SectionHead num="02" title="特殊保存协议" en="Special Containment Protocol" note="依据 19██ 年修订《非放射性高危物品管理条例》" />

      <Reveal className="mb-10 serif text-[16px] md:text-[18px] leading-[1.9] max-w-3xl">
        本项目必须保存于<span className="text-white">“反向暗室”</span>环境中——常规暗室隔绝光线以保护样本；本单元则以不间断的强光隔绝黑暗，以保护其他所有人。
      </Reveal>

      <div className="grid md:grid-cols-3 gap-5">
        {PROTOCOLS.map((p, i) => (
          <Reveal key={p.id} delay={(i as 0 | 1 | 2)} className="folder corner p-6 md:p-7 flex flex-col min-h-[340px]">
            <div className="flex items-start justify-between">
              <div className="text-white">{icons[i]}</div>
              <span className="mono text-[11px] tracking-[.25em] text-ink-faint">{p.id}</span>
            </div>
            <div className="mt-6">
              <div className="eyebrow !text-[10px]">{p.en}</div>
              <h3 className="doc-title text-[1.55rem] mt-1">{p.title}</h3>
            </div>
            <p className="mt-4 text-[14px] leading-[1.9] text-ink/90 flex-1">{p.body}</p>
            <div className="mt-6 pt-4 border-t hairline flex items-center justify-between">
              <span className="eyebrow !text-[9.5px]">关键参数</span>
              <span className={`mono num text-[13px] ${i === 2 ? "text-seal" : "text-white"}`}>{p.key}</span>
            </div>
          </Reveal>
        ))}
      </div>

      {/* live compliance strip */}
      <Reveal delay={1} className="mt-6 folder p-5 md:p-6 grid md:grid-cols-[1fr_auto] gap-6 items-center">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="eyebrow !text-[10px]">单元照度 · 实时</span>
            <span className="mono num text-[12px]" style={{ color: s.warn > 0 ? "var(--color-amber)" : "#fff" }}>
              {formatLux(s.lux)} lx
            </span>
          </div>
          <div className="relative h-[6px] bg-white/8">
            <div className="absolute inset-y-0 left-0 bg-white transition-[width] duration-150" style={{ width: `${pct}%` }} />
            <div className="absolute top-[-4px] bottom-[-4px] w-px bg-seal" style={{ left: `${(1 / Math.log10(80000)) * 100}%` }} />
            <div className="absolute top-[-4px] bottom-[-4px] w-px bg-white/60" style={{ left: "100%" }} />
          </div>
          <div className="flex justify-between mt-2 mono text-[9.5px] tracking-[.18em] text-ink-faint">
            <span>0</span>
            <span className="text-seal">10 lx 激活阈值</span>
            <span>80,000 lx 协议下限</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <div className="eyebrow !text-[9.5px]">备用电源</div>
            <div className="flex gap-2 mt-2">
              {["A", "B", "C"].map((l, i) => (
                <span key={l} className="flex items-center gap-1.5 mono text-[10px]">
                  <span className={`led ${s.phase === "active" ? "led--bad" : s.phase === "restoring" && i > 0 ? "led--warn" : "led--ok"}`} />
                  {l}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="eyebrow !text-[9.5px]">协议合规</div>
            <div className={`mono text-[12px] tracking-[.2em] mt-2 ${s.lit >= 0.999 ? "text-green-400" : "text-seal"}`}>{s.lit >= 0.999 ? "COMPLIANT" : "VIOLATION"}</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
