import { world } from "@/content/character";
import { KV, Section, SectionHeader, Slip, Sub } from "./Primitives";
import { cn } from "@/utils/cn";

function Figure({ cord, thin, self, label, note }: { cord: boolean; thin?: boolean; self?: boolean; label: string; note: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative flex h-[72px] w-full items-start justify-center">
        {self && (
          <div className="absolute left-1/2 top-0 h-[10px] w-[22px] -translate-x-1/2 border border-gold bg-gold/20" aria-hidden title="一栏一人" />
        )}
        {cord ? (
          <span
            aria-hidden
            className={cn("absolute left-1/2 top-0 w-px -translate-x-1/2 bg-gold", thin ? "opacity-60" : "")}
            style={{ height: "72px", top: self ? 10 : 0, width: thin ? 1 : 2 }}
          />
        ) : null}
      </div>
      <svg viewBox="0 0 60 60" width="64" height="64" aria-hidden className="-mt-[14px]">
        <circle cx="30" cy="16" r="11" fill="none" stroke="#1b1b1d" strokeWidth="1.6" />
        <path d="M6 60 Q8 40 30 36 Q52 40 54 60" fill="none" stroke="#1b1b1d" strokeWidth="1.6" />
        {cord ? <circle cx="30" cy="5" r="2.6" fill="#b3372a" /> : <path d="M26 2 L34 8 M34 2 L26 8" stroke="#1b1b1d" strokeWidth="1.4" />}
      </svg>
      <div className="display mt-1 text-[0.95rem] leading-tight">{label}</div>
      <div className="mt-1 text-[0.78rem] leading-snug text-ink-3">{note}</div>
    </div>
  );
}

function HollowName() {
  return (
    <div className="relative mx-auto w-full max-w-[260px]">
      <svg viewBox="0 0 200 300" className="h-auto w-full" role="img" aria-label="名：一个由千万条索编成的空心人形，里面什么也没有">
        <defs>
          <pattern id="cordlines" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="none" />
            <line x1="3" y1="0" x2="3" y2="6" stroke="#b8975a" strokeWidth="1" />
          </pattern>
          <mask id="hollow">
            <rect width="200" height="300" fill="white" />
            <ellipse cx="100" cy="170" rx="38" ry="92" fill="black" />
            <circle cx="100" cy="52" r="18" fill="black" />
          </mask>
        </defs>
        {/* 自天而下的索 */}
        {Array.from({ length: 17 }).map((_, i) => (
          <line key={i} x1={16 + i * 10.5} y1="0" x2={16 + i * 10.5} y2="14" stroke="#b8975a" strokeWidth="1" opacity="0.7" />
        ))}
        <g mask="url(#hollow)">
          <circle cx="100" cy="52" r="34" fill="url(#cordlines)" />
          <path d="M28 300 Q22 150 100 92 Q178 150 172 300 Z" fill="url(#cordlines)" />
        </g>
        <circle cx="100" cy="52" r="34" fill="none" stroke="#1b1b1d" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M28 300 Q22 150 100 92 Q178 150 172 300" fill="none" stroke="#1b1b1d" strokeWidth="1.2" strokeDasharray="3 3" />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="display bg-paper/85 px-2 py-1 text-[1rem] tracking-[0.2em]">里面没有人</span>
      </div>
    </div>
  );
}

export function Jitian() {
  return (
    <Section id="jitian">
      <SectionHeader num="卷二" title="籍天" note={world.lead} />

      <div className="prose-ky measure">
        {world.paras.map((p) => (
          <p key={p.slice(0, 12)}>{p}</p>
        ))}
      </div>

      {/* 图：索与名 */}
      <figure className="my-12 border border-ink/30 bg-paper-2/40 p-4 sm:p-6">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-10">
          <div>
            <div
              className="relative flex h-14 items-center border border-gold/60 px-3"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, transparent 0, transparent 5px, rgba(184,151,90,0.55) 5px, rgba(184,151,90,0.55) 6px)",
              }}
            >
              <span className="display bg-paper px-2 text-[0.95rem] tracking-[0.3em]">籍天</span>
              <span className="ml-auto bg-paper/90 px-2 text-[0.78rem] tracking-[0.15em] text-ink-3">所有活人的籍都写在上面</span>
            </div>
            <div className="grid grid-cols-5 gap-1 sm:gap-3">
              <Figure cord label="兵" note="大桓 · 索粗" />
              <Figure cord label="神官" note="上昭" />
              <Figure cord label="族人" note="阚 · 两名" />
              <Figure cord={false} label="他" note="白身 · 无索" />
              <Figure cord thin self label="自名者" note="一栏一人" />
            </div>
            <p className="mt-4 text-[0.9rem] leading-relaxed text-ink-2">
              索自天书垂下，落在颈后半寸（<span className="text-zhu">·</span>）。名借索传令、借索取力。无籍者没有索，名就没有可以落的地方。自名者有索，但那一栏只有他一个人，谁也借不到谁。
            </p>
          </div>
          <div className="flex flex-col items-center">
            <HollowName />
            <p className="mt-3 text-center text-[0.9rem] leading-relaxed text-ink-2">
              名 ＝ 索 × 千万 ＋ 神经 × 〇
              <br />
              <span className="text-ink-3">它会动，会要人跪，会要人死。它不会疼。</span>
            </p>
          </div>
        </div>
      </figure>

      <Sub>他量出来的三条</Sub>
      <ol className="m-0 list-none space-y-5 p-0">
        {world.findings.map((f, i) => (
          <li key={f.k} className="grid grid-cols-[2.2rem_1fr] gap-3">
            <span className="display text-[1.6rem] leading-none text-zhu">{["一", "二", "三"][i]}</span>
            <div>
              <div className="display text-[1.25rem] leading-snug">{f.k}</div>
              <div className="mt-1 text-ink-2">{f.v}</div>
            </div>
          </li>
        ))}
      </ol>
      <p className="measure mt-6 text-[0.95rem] text-ink-3">{world.findingsNote}</p>

      <Sub>词条</Sub>
      <KV items={world.glossary} />

      <Slip className="max-w-[26rem]">里面没有人。</Slip>
    </Section>
  );
}
