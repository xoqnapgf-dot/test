import { sections } from "@/data/doc";
import { CircleCross, Reveal, Rich, SectionHead } from "@/components/bits";
import { cn } from "@/utils/cn";

const sec = sections[8];

export default function S8Hooks() {
  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />
        <ul className="border-t border-line">
          {sec.items.map((b, i) => {
            const x = b.x ?? "";
            const c = x.indexOf("：");
            // 版式上的切分：有「名目：」的，把名目放在左栏；原文没有加粗小标题的条目整行通排，不留空栏
            const lead = b.lead || (c > 0 && c <= 12 ? x.slice(0, c + 1) : "");
            const rest = x.slice(lead.length);
            const mark = x.includes("圆圈里一个十字");
            return (
              <Reveal key={i}>
                <li
                  className={cn(
                    "grid gap-x-4 lg:gap-x-6 gap-y-1.5 py-6 md:py-7 border-b border-line items-baseline",
                    lead
                      ? "md:grid-cols-[34px_250px_minmax(0,1fr)] lg:grid-cols-[34px_286px_minmax(0,1fr)]"
                      : "md:grid-cols-[34px_minmax(0,1fr)]"
                  )}
                >
                  <span className="font-mono2 text-[12px] md:text-[11.5px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                  {lead && (
                    <h3 className="font-song font-black text-[18px] md:text-[20px] text-ink leading-snug flex items-center gap-3">
                      {lead}
                      {mark && <CircleCross size={22} className="text-seal shrink-0" />}
                    </h3>
                  )}
                  <p
                    className={cn(
                      "prose-zs font-song",
                      lead ? "text-[15.5px] md:text-[16.5px] text-ink2 max-w-[660px]" : "text-[15.5px] md:text-[16.5px] text-ink2 max-w-[820px]"
                    )}
                  >
                    <Rich text={rest} />
                  </p>
                </li>
              </Reveal>
            );
          })}
        </ul>

        {/* 这一卷最后一行：贺子航死在自己车旁，一瓶没开封的澄源，地上一轮粉笔画的圆圈里一个十字 */}
        <Reveal className="mt-12 md:mt-16">
          <figure className="relative bg-night text-[#ece8dc] on-dark overflow-hidden">
            <img src="./images/parking-hook.jpg" alt="" className="w-full h-[240px] sm:h-[340px] md:h-[400px] object-cover opacity-90" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-night via-night/55 to-night/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-transparent to-night/25" />
            <figcaption className="absolute inset-0 flex flex-col justify-end md:justify-center px-5 md:px-12 pb-6 md:pb-0">
              <div className="max-w-[560px]">
                <p className="flex items-center gap-2.5 font-hei font-bold text-[11.5px] tracking-[0.35em] text-glow">
                  <CircleCross size={18} className="text-glow" />
                  第二卷的核心符号
                </p>
                <p className="mt-3 font-song font-semibold text-[16px] md:text-[21px] leading-[1.9] text-[#f1eee5]">
                  “吉苑路十七号地下停车场，贺子航死在自己车旁……地上一轮粉笔画的圆圈里一个十字。”
                </p>
                <p className="mt-3 font-hei text-[11.5px] tracking-[0.18em] text-white/50">旧稿第四卷的标记 · 第一卷尾声只留下一瓶没开封的澄源</p>
              </div>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
