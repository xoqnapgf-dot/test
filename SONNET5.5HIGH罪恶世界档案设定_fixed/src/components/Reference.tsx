import { AGES, CALLS, CHECKS, ERRATA, LAW, MOTIFS, SOURCES } from "../data/world";
import { HAND } from "../data/hand";
import { Rise, SectionHead, TagChip } from "./ui";

const num = (s: string) => (/^\d+$/.test(s) ? parseInt(s, 10) : null);

function AgeBar({ a, b }: { a: string; b: string }) {
  const x = num(a);
  const y = num(b);
  if (x === null || y === null) return <span className="text-black/30">—</span>;
  const pos = (v: number) => `${(v / 65) * 100}%`;
  return (
    <div className="relative h-4 w-full min-w-[120px]">
      <div className="absolute left-0 right-0 top-1/2 h-px bg-black/20" />
      <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded bg-gradient-to-r from-[#7a8794] to-blood" style={{ left: pos(x), width: `calc(${pos(y)} - ${pos(x)})` }} />
      <span className="absolute top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#5c6772] bg-[#e8dfc9]" style={{ left: pos(x) }} />
      <span className="absolute top-1/2 h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blood" style={{ left: pos(y) }} />
    </div>
  );
}

export default function Reference() {
  return (
    <section id="ref" className="relative border-t border-paper/5 bg-gradient-to-b from-night via-[#0c1116] to-night py-24 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead no="09" en="quick reference" title="速查" note={HAND.ref} />

        {/* 年龄 */}
        <Rise>
          <h3 className="mb-5 text-[24px] font-black tracking-[0.1em] text-paper md:text-[30px]">年龄速查 <span className="typed text-xs font-normal tracking-[0.3em] text-fog/55">2016.05 → 2026.06</span></h3>
          <div className="paper slim overflow-x-auto rounded-sm">
            <table className="w-full min-w-[720px] border-collapse text-left text-[14px] text-[#262a25]">
              <thead>
                <tr className="border-b-2 border-[#20231f]/70 text-[12px] tracking-[0.2em] text-black/60">
                  <th className="px-5 py-3 font-black">人物</th>
                  <th className="px-3 py-3 font-black">生日</th>
                  <th className="px-3 py-3 text-center font-black">2016</th>
                  <th className="px-3 py-3 text-center font-black">2026</th>
                  <th className="w-[200px] px-3 py-3 font-black">年龄线 (0—65岁)</th>
                  <th className="px-5 py-3 font-black">备注</th>
                </tr>
              </thead>
              <tbody>
                {AGES.map((a) => (
                  <tr key={a.name} className="border-b border-dashed border-black/15 transition-colors hover:bg-white/35">
                    <td className="px-5 py-2.5 font-black tracking-[0.06em]">{a.name}</td>
                    <td className="typed px-3 py-2.5 text-[13px]">{a.born}</td>
                    <td className="typed px-3 py-2.5 text-center text-[16px] font-bold">{a.a16}</td>
                    <td className="typed px-3 py-2.5 text-center text-[16px] font-bold text-blood">{a.a26}</td>
                    <td className="px-3 py-2.5"><AgeBar a={a.a16} b={a.a26} /></td>
                    <td className="px-5 py-2.5 text-[13px] text-[#4a4c44]">{a.note ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Rise>

        {/* 母题 */}
        <div className="mt-24">
          <Rise><h3 className="mb-6 text-[24px] font-black tracking-[0.1em] text-paper md:text-[30px]">母题与数字</h3></Rise>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {MOTIFS.map((m, i) => (
              <Rise key={m.sym} delay={(i % 5) * 0.05}>
                <div className="group h-full rounded-sm border border-paper/10 bg-white/[0.03] p-4 transition-all hover:-translate-y-1 hover:border-amber/50">
                  <div className="typed text-[26px] font-bold leading-none text-amber transition-transform group-hover:scale-110" style={{ fontFamily: "var(--font-serif)" }}>{m.sym}</div>
                  <p className="mt-3 text-[13px] leading-[1.85] text-fog/85">{m.text}</p>
                </div>
              </Rise>
            ))}
          </div>
        </div>

        {/* 法律 */}
        <div className="mt-24">
          <Rise><h3 className="mb-6 text-[24px] font-black tracking-[0.1em] text-paper md:text-[30px]">法律与医学背景</h3></Rise>
          <div className="divide-y divide-paper/10 border-y border-paper/10">
            {LAW.map((l, i) => (
              <details key={l.title} className="group" open={i === 1}>
                <summary className="flex cursor-pointer list-none items-center gap-4 py-4 text-left [&::-webkit-details-marker]:hidden">
                  <span className="typed w-8 text-[12px] text-blood" style={{ filter: "brightness(1.5)" }}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-[17px] font-black tracking-[0.08em] text-paper group-hover:text-amber">{l.title}</span>
                  <span className="typed hidden text-[11px] tracking-[0.1em] text-fog/55 md:block">{l.src}</span>
                  <span className="text-xl text-amber transition-transform group-open:rotate-45">+</span>
                </summary>
                <div className="pb-6 pl-12 pr-6">
                  <p className="max-w-[52em] text-[14.5px] leading-[2.05] text-fog/90">{l.text}</p>
                  <div className="typed mt-2 text-[11px] tracking-[0.1em] text-fog/50 md:hidden">{l.src}</div>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* 称呼表 */}
        <div className="mt-24">
          <Rise><h3 className="mb-6 text-[24px] font-black tracking-[0.1em] text-paper md:text-[30px]">称呼表 <span className="typed text-xs font-normal tracking-[0.3em] text-fog/55">谁怎么叫谁</span></h3></Rise>
          <Rise>
            <div className="grid gap-x-8 md:grid-cols-2">
              {CALLS.map((c) => (
                <div key={c.from + c.to} className="grid grid-cols-[auto_1fr_auto] items-baseline gap-3 border-b border-paper/10 py-3 text-[14px]">
                  <span className="font-black tracking-[0.06em] text-paper">{c.from} <span className="text-blood">→</span> {c.to}</span>
                  <span className="text-fog/85">{c.call}</span>
                  <TagChip tag={c.tag} />
                </div>
              ))}
            </div>
          </Rise>
        </div>

        {/* 核对记录 */}
        <div className="mt-24 grid gap-10 lg:grid-cols-2">
          <div>
            <Rise><h3 className="mb-6 text-[24px] font-black tracking-[0.1em] text-paper md:text-[30px]">核对记录</h3></Rise>
            <ul className="space-y-3">
              {CHECKS.map((c) => (
                <Rise key={c.item} y={10}>
                  <li className="rounded-sm border border-paper/10 bg-white/[0.03] p-4">
                    <div className="flex items-start gap-3">
                      <span className={`mt-0.5 shrink-0 rounded-[3px] px-1.5 text-[11px] font-black leading-[18px] tracking-wider ${c.result === "通过" ? "bg-[#1c3a2b] text-[#92d8b2]" : "bg-[#4b3413] text-[#f3c67d]"}`}>{c.result === "通过" ? "✓ 通过" : "＋ 新增"}</span>
                      <span className="text-[14.5px] font-bold leading-[1.7] text-paper">{c.item}</span>
                    </div>
                    <p className="mt-1.5 pl-[68px] text-[13px] leading-[1.85] text-fog/75">{c.note}</p>
                  </li>
                </Rise>
              ))}
            </ul>
          </div>
          <div>
            <Rise><h3 className="mb-6 text-[24px] font-black tracking-[0.1em] text-paper md:text-[30px]">发现的问题与补丁</h3></Rise>
            <ul className="space-y-3">
              {ERRATA.map((e) => (
                <Rise key={e.n} y={10}>
                  <li className="paper rounded-[3px] p-4">
                    <div className="flex items-baseline gap-3">
                      <span className="typed text-[22px] font-bold text-blood">{String(e.n).padStart(2, "0")}</span>
                      <h4 className="text-[16px] font-black tracking-[0.04em] text-[#16181a]">{e.title}</h4>
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-[1.85] text-[#3a3d36]">{e.detail}</p>
                    <p className="mt-1.5 border-t border-dashed border-black/25 pt-1.5 text-[13.5px] font-bold leading-[1.85] text-[#2d6a4d]">→ {e.fix}</p>
                  </li>
                </Rise>
              ))}
            </ul>
          </div>
        </div>

        {/* 来源 */}
        <Rise className="mt-20">
          <h3 className="mb-4 text-[16px] font-black tracking-[0.3em] text-paper">资料来源</h3>
          <ul className="grid gap-x-10 gap-y-1.5 md:grid-cols-2">
            {SOURCES.map((s) => <li key={s} className="text-[12.5px] leading-[1.8] text-fog/60">· {s}</li>)}
          </ul>
        </Rise>
      </div>
    </section>
  );
}
