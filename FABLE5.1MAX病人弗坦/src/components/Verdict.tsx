import { Section, Reveal, Tag, SideBadge } from "./ui";

export function Verdict() {
  return (
    <Section
      id="verdict"
      eyebrow="结论先行"
      title="三句话：谁更强、谁会赢、什么情况下会怎样"
      intro={
        <>
          两份衡天条目给出的只是量级代字。下面的结论来自把两边的原文重新读一遍：弗坦每一种手段在它自己的书里都写明了前提，而病人恰好被旁白写在这些前提之外。
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <Reveal delay={1} className="h-full">
          <article className="flex h-full flex-col rounded-2xl border border-[#e3d2ad] bg-gradient-to-b from-[#f7efdf] to-white/70 p-6 shadow-[var(--shadow-soft)]">
            <div className="text-xs tracking-[0.3em] text-ink-3">① 谁更强</div>
            <h3 className="mt-2 text-2xl font-bold text-ink">三世铜棺之主，差距明显</h3>
            <div className="mt-4 space-y-3 text-[14.5px] leading-7 text-ink-2">
              <p>
                综合量级 <b className="text-bronze">宇◆〔实〕</b> 对 <b className="text-sea">宇△〔下〕</b>：高出一个大档，而且是「已确认」对「只能确认下限」。
              </p>
              <p>
                破坏与整体掌控两个主维度都是病人占优；掌控维相差约 53 个数量级（复原亿万宇宙连同大道 vs 同化一条时间线）。
              </p>
              <p>
                弗坦占优的只有「域」（精神污染、因果落子）和「位格」（跨位面唯一）——按衡天 1.7.2，位格高不推出破坏或掌控高。
              </p>
            </div>
            <div className="mt-auto pt-5">
              <SideBadge side="bingren">更强</SideBadge>
            </div>
          </article>
        </Reveal>

        <Reveal delay={2} className="h-full">
          <article className="flex h-full flex-col rounded-2xl border border-line bg-white/80 p-6 shadow-[var(--shadow-card)] ring-1 ring-seal/10">
            <div className="text-xs tracking-[0.3em] text-ink-3">② 跨作品交手</div>
            <h3 className="mt-2 text-2xl font-bold text-ink">只要真的打起来，病人赢</h3>
            <div className="mt-4 space-y-3 text-[14.5px] leading-7 text-ink-2">
              <p>
                弗坦的五种手段——呓语、同化、因果落子、生死法则、苏醒清空——各有原文写明的前提：理智、物质躯体、时间线、灵魂、处于其宇宙之内。
              </p>
              <p>
                病人：「物质的，精神的，命运的，道，混沌等，都对他失去意义」「道中不显，时光中无形」。五个前提一个都不满足。
              </p>
              <p>
                反过来，病人一次「气质骤变」覆盖的是空间、时间、大道乃至「大道之外」——弗坦所处的每一个层次都在清单上。
              </p>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
              <SideBadge side="bingren">胜</SideBadge>
              <span className="text-xs text-ink-3">把握约 80–90%（视情景）</span>
            </div>
          </article>
        </Reveal>

        <Reveal delay={3} className="h-full">
          <article className="flex h-full flex-col rounded-2xl border border-[#bfd6db] bg-gradient-to-b from-[#e4eff1] to-white/70 p-6 shadow-[var(--shadow-soft)]">
            <div className="text-xs tracking-[0.3em] text-ink-3">③ 什么情况会怎样</div>
            <h3 className="mt-2 text-2xl font-bold text-ink">赢法像原作：让它沉寂，而非消失</h3>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-7 text-ink-2">
              <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3" /><span><b>双方都不动</b>：没有战斗。弗坦从不主动，病人厌世不理。</span></li>
              <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-bronze" /><span><b>弗坦沉睡、病人被触发</b>：一刹那压熄，弗坦所在的时空与法则成灰。</span></li>
              <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-bronze" /><span><b>弗坦苏醒（已观测下限）</b>：病人站过更大的毁灭，「唯有他永存世间」，仍赢。</span></li>
              <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lilac" /><span><b>标准是「彻底抹除」</b>：不可判定——「弗坦是永远不灭的」<Tag t="实" className="ml-1" /> 对上「病人从未展示抹除他人」。</span></li>
              <li className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3" /><span><b>严格按衡天 1.7.3 字面</b>：形式上「不可判定」，但两边缺的环不对称。</span></li>
            </ul>
            <div className="mt-auto pt-5">
              <a href="#lab" className="inline-flex items-center gap-1.5 text-sm font-bold text-sea hover:underline">去情景实验室自己切换 →</a>
            </div>
          </article>
        </Reveal>
      </div>

      <Reveal className="mt-8 rounded-2xl border border-dashed border-line bg-paper-2/70 p-5 text-[14px] leading-7 text-ink-2">
        <b className="text-ink">一句话版本：</b>弗坦是一座谁靠近谁被吞的山，但它所有的吞法都要求对方「在时间里、在物质里、在生死里」；铜棺之主早就把自己从这三样里祭掉了，而他随手一次失态就能把那座山连同山下的时空与法则一起烧成灰。他能把山烧没，但原文没说他能把「山的概念」也烧没——所以赢法大概率和查尔斯一样：让弗坦永远沉寂。
      </Reveal>
    </Section>
  );
}
