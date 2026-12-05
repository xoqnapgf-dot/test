import { sixNots, timeline } from "@/content/character";
import { Section, SectionHeader, Slip } from "./Primitives";
import { cn } from "@/utils/cn";

export function Mailuo() {
  return (
    <Section id="mailuo">
      <SectionHeader num="卷三" title="脉络" note="从承祧到予。中间是十五年的蛰，和一夜。" />
      <ol className="relative m-0 list-none p-0">
        <span aria-hidden className="absolute left-[4.6rem] top-0 hidden h-full w-px bg-ink/25 md:block" />
        {timeline.map((t) => (
          <li
            key={t.title + t.age}
            className={cn(
              "relative grid grid-cols-1 gap-2 py-6 md:grid-cols-[4.6rem_1fr] md:gap-8",
              t.dark && "paper-dark my-4 -mx-5 px-5 py-8 sm:-mx-8 sm:px-8 md:-mx-12 md:px-12"
            )}
          >
            <div className={cn("display text-[1.05rem] leading-tight tracking-[0.1em]", t.dark ? "text-[#e4b9a9]" : "text-ink-3")}>
              {t.age}
              <span className="block text-[0.78rem] tracking-[0.3em] opacity-70">岁</span>
            </div>
            <div className={cn("relative", !t.dark && "md:pl-8")}>
              {!t.dark && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute -left-[3px] top-[0.6em] hidden h-[7px] w-[7px] rounded-full md:block",
                    t.mark ? "bg-zhu" : "bg-ink/50"
                  )}
                />
              )}
              <h3 className={cn("display m-0 text-[1.7rem] leading-none", t.dark && "text-[#f0e9d8]")}>{t.title}</h3>
              <p className={cn("mt-3 max-w-[42rem] text-[1rem] leading-[1.95]", t.dark && "text-[#d8d0bf]")}>{t.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Slip className="max-w-[28rem]">等不是忍，是磨刀。</Slip>
    </Section>
  );
}

export function Liubu() {
  return (
    <Section id="liubu">
      <SectionHeader num="卷四" title="六不" note="他身上的六条物理事实。不是信条——信条可以改，这些改不了。" />
      <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2 xl:grid-cols-3">
        {sixNots.map((n) => (
          <li key={n.char} className="slip slip-grain flex flex-col p-5">
            <div className="display text-[2.6rem] leading-none tracking-[0.1em]">{n.char}</div>
            <p className="mt-4 flex-1 text-[0.97rem] leading-[1.9]">{n.fact}</p>
            <div className="mt-4 border-t border-ink/25 pt-3 text-[0.88rem] leading-relaxed text-ink-2">
              <span className="mr-2 text-zhu">规则</span>
              {n.rule}
            </div>
          </li>
        ))}
      </ul>
      <Slip className="max-w-[30rem]">跪是颈子的事。我的颈子断过一次。</Slip>
    </Section>
  );
}
