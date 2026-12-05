import { hid, sections, sliceFrom } from "@/data/doc";
import { Reveal, Rich, SectionHead, T } from "@/components/bits";

const K = 0;
const sec = sections[K];

export default function S0Prologue() {
  const intro = sec.items[0];
  const kept = sliceFrom(sec.items, "保留的");
  const changed = sliceFrom(sec.items, "改掉的，以及为什么");
  const gist = sliceFrom(sec.items, "一句话概括第一卷")[0];

  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />

        {/* 旧稿里最好的东西 */}
        <Reveal>
          <p className="prose-zs font-song text-[17.5px] md:text-[20px] text-ink max-w-[820px] first-letter:font-black first-letter:text-[3.05em] first-letter:float-left first-letter:leading-[1.02] first-letter:mr-3 first-letter:mt-[0.1em] first-letter:text-seal">
            {intro.x}
          </p>
        </Reveal>

        {/* 蓝笔：留下的；红笔：改掉的 */}
        <div className="mt-14 md:mt-20 grid lg:grid-cols-2 gap-6 lg:gap-9 items-start">
          <Reveal className="file-card border-t-2 border-t-pen">
            <h3 id={hid(K, "保留的")} className="scroll-mt-24 px-6 md:px-8 pt-6 pb-5 border-b border-line font-song font-black text-[20px] md:text-[22px] text-pen">
              保留的
            </h3>
            <ul className="px-6 md:px-8 py-6 space-y-[18px]">
              {kept.map((b, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-[0.78em] w-[6px] h-[6px] shrink-0 bg-pen rotate-45" aria-hidden />
                  <T b={b} className="prose-zs font-song text-[15px] md:text-[15.5px] text-ink2 [&_strong]:text-pen [&_strong]:text-[0.94em]" />
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="file-card border-t-2 border-t-seal" delay={120}>
            <h3
              id={hid(K, "改掉的，以及为什么")}
              className="scroll-mt-24 px-6 md:px-8 pt-6 pb-5 border-b border-line font-song font-black text-[20px] md:text-[22px] text-seal"
            >
              改掉的，以及为什么
            </h3>
            <ul className="px-6 md:px-8 py-6 space-y-[18px]">
              {changed.map((b, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-[0.78em] w-[6px] h-[6px] shrink-0 bg-seal rotate-45" aria-hidden />
                  <T b={b} className="prose-zs font-song text-[15px] md:text-[15.5px] text-ink2 [&_strong]:text-seal [&_strong]:text-[0.94em]" />
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* 一句话概括第一卷 */}
        <Reveal className="mt-14 md:mt-20">
          <div className="relative bg-ink text-[#f1eee5] px-6 py-10 md:px-16 md:py-16 overflow-hidden">
            <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-seal" aria-hidden />
            <h3 id={hid(K, "一句话概括第一卷")} className="scroll-mt-24 font-hei font-bold text-[12px] md:text-[13px] tracking-[0.4em] text-glow mb-5 md:mb-7">
              一句话概括第一卷
            </h3>
            <p className="prose-zs font-song font-semibold text-[19px] md:text-[27px] leading-[1.9] md:leading-[1.85] max-w-[900px]">
              <Rich text={gist.x ?? ""} />
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
