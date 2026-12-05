import { useState } from "react";
import { boxes, translations } from "../data";
import { NoTopBox, SectionHead } from "./ui";
import { cn } from "../utils/cn";

export function Engine() {
  const [open, setOpen] = useState("01");

  return (
    <section id="engine" className="dark relative overflow-hidden py-20 md:py-28" aria-labelledby="engine-title">
      <div className="pointer-events-none absolute inset-0 opacity-[0.13]" aria-hidden="true">
        <div className="absolute -right-20 top-20 h-[38rem] w-[38rem] border border-[rgba(242,236,223,.5)]" />
        <div className="absolute -right-4 top-36 h-[30rem] w-[30rem] border border-[rgba(242,236,223,.5)]" />
        <div className="absolute right-14 top-52 h-[22rem] w-[22rem] border border-dashed border-[rgba(242,236,223,.7)]" />
        <div className="absolute right-32 top-68 h-[14rem] w-[14rem] border border-[rgba(242,236,223,.5)]" />
      </div>

      <div className="shell relative">
        <SectionHead
          dark
          index="02"
          kicker="引擎 / ENGINE"
          title={<span id="engine-title">九层盒子，<br className="hidden md:block" />没有顶层。</span>}
          lede={
            <p>
              原典说世界由盒子套盒子构成。小说不写宇宙，只写一只具体的盒子：八瓶水。它外面套着课桌、学校、家庭、工地、慈善、媒体、法律与记忆。每一层都保护一些人，也把另一些人推出去付账。
            </p>
          }
          aside={
            <div className="text-[12px] leading-[1.9] text-[rgba(242,236,223,.52)]">
              <p>点击任意一层，查看：</p>
              <p>谁在这层里得益，谁在这层里付账，以及他们为什么能说服自己。</p>
            </div>
          }
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <NoTopBox className="h-28 w-28 text-[rgba(242,236,223,.7)] md:h-36 md:w-36" />
              <p className="quote mt-8 max-w-[13ch] text-[var(--cream)]">
                盒子可以没有顶。
                <br />
                人不能。
              </p>
              <p className="mt-5 max-w-[34ch] text-[12px] leading-[1.95] text-[rgba(242,236,223,.5)]">
                这是全系列唯一一句可以出现在封面上的“主题句”。正文里，任何角色都不许把它说出来。
              </p>
              <div className="mt-7 flex items-center gap-3 border-t border-[rgba(242,236,223,.18)] pt-3">
                <span className="h-1.5 w-1.5 bg-[var(--copper-light)]" />
                <span className="folio text-[8px] text-[rgba(242,236,223,.42)]">九层不是九个境界，是互为因果的债务链</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-[rgba(242,236,223,.24)]">
              {boxes.map((b) => {
                const isOpen = open === b.no;
                return (
                  <div key={b.no} className="border-b border-[rgba(242,236,223,.16)]">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? "" : b.no)}
                      aria-expanded={isOpen}
                      className="group grid w-full grid-cols-[2rem_1fr_auto] items-center gap-3 py-4 text-left md:grid-cols-[2.5rem_1fr_5rem_auto] md:gap-5 md:py-5"
                    >
                      <span className={cn("folio text-[9px]", isOpen ? "text-[var(--copper-light)]" : "text-[rgba(242,236,223,.38)]")}>{b.no}</span>
                      <span className="serif text-[16px] leading-snug text-[var(--cream)] md:text-lg">{b.name}</span>
                      <span className="hidden text-[10px] tracking-[0.12em] text-[rgba(242,236,223,.4)] md:block">{b.layer}</span>
                      <span className={cn("relative h-3 w-3 shrink-0 transition-transform", isOpen && "rotate-45")} aria-hidden="true">
                        <span className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-[rgba(242,236,223,.55)]" />
                        <span className="absolute left-0 top-1/2 h-px w-3 -translate-y-1/2 bg-[rgba(242,236,223,.55)]" />
                      </span>
                    </button>
                    {isOpen ? (
                      <div className="chapter-enter grid gap-4 pb-5 pl-11 pr-2 md:grid-cols-3 md:gap-6 md:pb-6 md:pl-[4.5rem]">
                        <div>
                          <div className="small-caps mb-1 text-[var(--copper-light)]">谁在这里</div>
                          <p className="text-[12px] leading-[1.85] text-[rgba(242,236,223,.7)]">{b.who}</p>
                        </div>
                        <div>
                          <div className="small-caps mb-1 text-[var(--copper-light)]">谁付账</div>
                          <p className="text-[12px] leading-[1.85] text-[rgba(242,236,223,.7)]">{b.pays}</p>
                        </div>
                        <div>
                          <div className="small-caps mb-1 text-[var(--copper-light)]">体面的理由</div>
                          <p className="text-[12px] leading-[1.85] text-[rgba(242,236,223,.7)]">{b.motive}</p>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-[rgba(242,236,223,.24)] pt-10 md:mt-20">
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-3">
              <div className="folio mb-3 text-[var(--copper-light)]">转译表 / TRANSLATION</div>
              <p className="text-[12px] leading-[1.9] text-[rgba(242,236,223,.5)]">
                原典里的形而上概念，必须变成人物能做、能撒谎、能付钱的动作。否则删掉。
              </p>
            </div>
            <div className="md:col-span-9">
              <div className="border-t border-[rgba(242,236,223,.2)]">
                {translations.map((t, i) => (
                  <div key={t.setting} className="grid gap-3 border-b border-[rgba(242,236,223,.13)] py-5 md:grid-cols-12 md:gap-5">
                    <div className="md:col-span-3">
                      <span className="folio mr-2 text-[8px] text-[var(--copper-light)]">{String(i + 1).padStart(2, "0")}</span>
                      <span className="serif text-[14px] text-[var(--cream)]">{t.setting}</span>
                    </div>
                    <div className="md:col-span-3">
                      <div className="small-caps mb-1 text-[rgba(242,236,223,.36)]">机制</div>
                      <p className="text-[12px] leading-[1.85] text-[rgba(242,236,223,.75)]">{t.mechanism}</p>
                    </div>
                    <div className="md:col-span-4">
                      <div className="small-caps mb-1 text-[rgba(242,236,223,.36)]">具体场景</div>
                      <p className="text-[12px] leading-[1.85] text-[rgba(242,236,223,.75)]">{t.scene}</p>
                    </div>
                    <div className="md:col-span-2">
                      <div className="small-caps mb-1 text-[rgba(242,236,223,.36)]">风险</div>
                      <p className="text-[11px] leading-[1.8] text-[rgba(242,236,223,.46)]">{t.risk}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
