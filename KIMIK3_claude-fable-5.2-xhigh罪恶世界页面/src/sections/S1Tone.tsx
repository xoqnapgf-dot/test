import { sections } from "@/data/doc";
import { Reveal, Rich, SectionHead } from "@/components/bits";
import { cn } from "@/utils/cn";

const sec = sections[1];

/** 第一主题：「这一步，就是一个生日」 */
function AgeLine() {
  return (
    <div className="mt-7 select-none max-w-[560px]" aria-hidden>
      <div className="flex items-center gap-3">
        <span className="font-hei text-[11.5px] tracking-[0.18em] text-ink2 whitespace-nowrap">不满十四周岁</span>
        <span className="flex-1 h-px bg-ink/30" />
        <span className="relative w-[2px] h-9 bg-seal">
          <span className="absolute left-1/2 -translate-x-1/2 -bottom-6 font-hei text-[10.5px] tracking-[0.2em] text-seal whitespace-nowrap">
            一个生日
          </span>
        </span>
        <span className="flex-1 h-px bg-seal/70" />
        <span className="font-hei text-[11.5px] tracking-[0.18em] text-seal whitespace-nowrap">已满十四周岁</span>
      </div>
      <div className="h-7" />
    </div>
  );
}

/** 第二主题：两个十三岁的孩子，从同一个起点，走向了两个方向 */
function Fork() {
  return (
    <div className="mt-7 flex items-center gap-3 select-none" aria-hidden>
      <span className="font-hei text-[11.5px] tracking-[0.18em] text-ink2 whitespace-nowrap">同一个起点</span>
      <svg viewBox="0 0 120 52" className="w-[84px] md:w-[130px] h-auto shrink-0" fill="none">
        <circle cx="5" cy="26" r="4" fill="#23262b" />
        <path d="M9 26 C 52 26, 60 7, 118 7" stroke="#b03a2c" strokeWidth="1.5" />
        <path d="M9 26 C 52 26, 60 45, 118 45" stroke="#2a4494" strokeWidth="1.5" />
      </svg>
      <span className="flex flex-col gap-[15px] md:gap-[26px] font-hei text-[11.5px] tracking-[0.18em] whitespace-nowrap">
        <span className="text-seal">我来当法官</span>
        <span className="text-pen">我只负责看见</span>
      </span>
    </div>
  );
}

export default function S1Tone() {
  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />
        <div>
          {sec.items.map((b, i) => {
            const x = b.x ?? "";
            // 版式上的切分：标签取到第一个「：」为止（含冒号），文字本身不动
            const lead = b.lead || (x.includes("：") ? x.slice(0, x.indexOf("：") + 1) : "");
            const rest = x.slice(lead.length);
            const theme1 = lead.startsWith("第一主题");
            const theme2 = lead.startsWith("第二主题");
            const theme = theme1 || theme2;
            return (
              <Reveal key={i}>
                <div
                  className={cn(
                    "grid md:grid-cols-[250px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] gap-x-10 gap-y-2 py-7 md:py-9 border-b border-line",
                    theme1 && "md:pt-12"
                  )}
                >
                  <h3 className={cn("font-song font-black leading-snug", theme ? "text-[21px] md:text-[26px] text-seal" : "text-[19px] md:text-[22px] text-ink")}>
                    {lead}
                  </h3>
                  <div className="min-w-0 max-w-[700px]">
                    <p className={cn("prose-zs font-song", theme ? "text-[16px] md:text-[17.5px] text-ink" : "text-[15.5px] md:text-[16.5px] text-ink2")}>
                      <Rich text={rest} />
                    </p>
                    {theme1 && <AgeLine />}
                    {theme2 && <Fork />}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
