import { hid, sections, sliceFrom, type Block } from "@/data/doc";
import { Reveal, Rich, SectionHead, T } from "@/components/bits";
import { cn } from "@/utils/cn";

const K = 5;
const sec = sections[K];

const H_L1 = "第一层：报复社会，远程入侵（金延煦）";
const H_L2 = "第二层：为陈小满复仇的大人（警方主流）";
const H_L3 = "第三层：齐昭";

function LayerHead({ h, dark = false, truth = false }: { h: string; dark?: boolean; truth?: boolean }) {
  const i = h.indexOf("：");
  const p0 = h.indexOf("（");
  const layer = h.slice(0, i + 1);
  const rest = p0 > 0 ? h.slice(i + 1, p0) : h.slice(i + 1);
  const paren = p0 > 0 ? h.slice(p0) : "";
  return (
    <header className="flex items-start justify-between gap-4">
      <h3 id={hid(K, h)} className="scroll-mt-24 min-w-0 leading-snug">
        <span className={cn("font-hei font-bold text-[12.5px] tracking-[0.3em] block mb-2", truth ? "text-[#e08a7b]" : "text-faint")}>{layer}</span>
        <span className={cn("font-song font-black text-[21px] md:text-[26px]", dark ? "text-[#f1eee5]" : "text-ink")}>{rest}</span>
        {paren && <span className={cn("font-hei font-medium text-[12.5px] md:text-[13.5px] ml-1", dark ? "text-white/55" : "text-faint")}>{paren}</span>}
      </h3>
      <span
        className={cn(
          "shrink-0 mt-0.5 font-hei font-bold text-[11px] tracking-[0.3em] pl-[0.6em] pr-[0.3em] py-[5px] border rounded-[2px]",
          truth ? "text-[#f1eee5] bg-seal border-seal" : "text-faint border-faint/60"
        )}
        aria-hidden
      >
        {truth ? "真答案" : "假答案"}
      </span>
    </header>
  );
}

function Row({ b, dark = false }: { b: Block; dark?: boolean }) {
  const refute = (b.lead ?? "").startsWith("推翻");
  return (
    <li className={cn("flex gap-3", refute && "pt-5 border-t border-dashed", refute && (dark ? "border-white/25" : "border-ink/25"))}>
      <span className={cn("mt-[0.8em] w-[6px] h-[6px] shrink-0 rotate-45", refute ? "bg-seal" : dark ? "bg-glow/60" : "bg-ink/40")} aria-hidden />
      <T
        b={b}
        className={cn(
          "prose-zs font-song text-[15px] md:text-[16px] [&_strong]:text-[0.94em]",
          dark ? "text-white/78 [&_strong]:text-glow" : "text-ink2 [&_strong]:text-ink",
          refute && "[&_strong]:!text-seal"
        )}
      />
    </li>
  );
}

export default function S5Layers() {
  const l1 = sliceFrom(sec.items, H_L1);
  const l2 = sliceFrom(sec.items, H_L2);
  const l3 = sliceFrom(sec.items, H_L3);
  const l3Intro = l3.find((b) => b.t === "p");
  const steps = l3.filter((b) => b.t === "li" && !(b.lead ?? "").startsWith("决定性证据"));
  const decisive = l3.filter((b) => (b.lead ?? "").startsWith("决定性证据"));

  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />

        {/* 三层台阶：一层比一层往里 */}
        <div className="space-y-5 md:space-y-6">
          <Reveal>
            <div className="border border-dashed border-ink/35 px-5 py-7 md:px-9 md:py-9 lg:w-[770px]">
              <LayerHead h={H_L1} />
              <ul className="mt-6 space-y-5">
                {l1.map((b, i) => (
                  <Row key={i} b={b} />
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal>
            <div className="file-card px-5 py-7 md:px-9 md:py-9 md:ml-8 lg:ml-[175px] lg:w-[770px]">
              <LayerHead h={H_L2} />
              <ul className="mt-6 space-y-5">
                {l2.map((b, i) => (
                  <Row key={i} b={b} />
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal>
            <div className="on-dark bg-night text-[#ece8dc] px-5 py-8 md:px-10 md:py-11 md:ml-16 lg:ml-[350px] lg:w-[770px] border-t-[3px] border-seal shadow-[0_24px_48px_-28px_rgba(17,20,26,0.7)]">
              <LayerHead h={H_L3} dark truth />
              {l3Intro && (
                <p className="prose-zs mt-6 font-song text-[15px] md:text-[16px] text-white/65">
                  <Rich text={l3Intro.x ?? ""} link />
                </p>
              )}

              <ol className="mt-6 border-t border-white/15">
                {steps.map((b, i) => {
                  const x = b.x ?? "";
                  const m = x.match(/^([一二三四五六七八九十]+、)/);
                  const prefix = m ? m[1] : "";
                  return (
                    <li key={i} className="flex gap-2 md:gap-3 py-[15px] border-b border-white/10">
                      <span className="font-song font-black text-glow shrink-0 text-[16px] md:text-[17px] w-[2.1em] leading-[1.9]">{prefix}</span>
                      <span className="prose-zs font-song text-[15px] md:text-[16px] text-white/80 min-w-0">{x.slice(prefix.length)}</span>
                    </li>
                  );
                })}
              </ol>

              {decisive.map((b, i) => (
                <div key={i} className="mt-8 border-l-2 border-seal bg-white/[0.055] px-5 py-6 md:px-7">
                  <T b={b} className="prose-zs font-song text-[15.5px] md:text-[16.5px] text-[#f1eee5] [&_strong]:text-[#e89585] [&_strong]:tracking-[0.08em] [&_strong]:text-[0.94em]" />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
