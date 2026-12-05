import { lines, relations, weaknesses } from "@/content/character";
import { Notch, Section, SectionHeader, Slip } from "./Primitives";
import { PoemHorizontal } from "./Poem";

export function Pozhan() {
  return (
    <Section id="pozhan">
      <SectionHeader num="卷九" title="破绽" note="八处。他都知道。有一处他不打算修。" />
      <ol className="m-0 grid list-none grid-cols-1 gap-x-12 gap-y-6 p-0 md:grid-cols-2">
        {weaknesses.map((w, i) => (
          <li key={w.k} className="grid grid-cols-[2rem_1fr] gap-3 border-t border-ink/25 pt-4">
            <span className="display text-[1.4rem] leading-none text-zhu">{["一", "二", "三", "四", "五", "六", "七", "八"][i]}</span>
            <div>
              <div className="display text-[1.3rem] leading-snug">{w.k}</div>
              <p className="m-0 mt-1.5 text-[0.97rem] leading-[1.85] text-ink-2">{w.v}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Guanxi() {
  return (
    <Section id="guanxi">
      <SectionHeader num="卷十" title="关系" note="他不主任何人，所以这里没有「部下」。有一个姐姐，一个家，一群随时可以走的人，和几个名。" />
      <ul className="m-0 list-none divide-y divide-ink/15 border-y border-ink/25 p-0">
        {relations.map((r) => (
          <li key={r.k} className="grid grid-cols-1 gap-2 py-5 md:grid-cols-[11rem_1fr] md:gap-8">
            <div className="display text-[1.3rem] leading-snug">{r.k}</div>
            <p className="m-0 text-[0.98rem] leading-[1.9]">{r.v}</p>
          </li>
        ))}
      </ul>
      <Slip className="max-w-[28rem]">你起的名字我留着。别的都削了。</Slip>
    </Section>
  );
}

export function Yan() {
  return (
    <Section id="yan">
      <SectionHeader num="卷十一" title="言" note="他说话不多。说了的，大多像削过的简：短，平，没有多余的字。" />
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
        {lines.map((l) => (
          <li key={l} className="slip slip-grain display px-4 py-2 text-[1.08rem] leading-[1.6]">
            <Notch className="mr-2 -translate-y-px text-zhu/80" />
            {l}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function PermanentSlip({ title, body, blank }: { title: string; body: string; blank?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="slip slip-grain slip-cord vertical display flex min-h-[15rem] w-[3rem] items-center justify-center px-2 py-8 text-[1.1rem] leading-[1.3]" aria-label={blank ? "空白的简" : title}>
        {blank ? <span className="opacity-0">虚无之简</span> : <span>{title}</span>}
      </div>
      <div className="max-w-[12rem] text-center">
        <div className="display text-[1.05rem]">{blank ? "虚无之简" : title}</div>
        <p className="m-0 mt-1 text-[0.85rem] leading-relaxed text-ink-2">{body}</p>
      </div>
    </div>
  );
}

export function Juanwei() {
  return (
    <Section id="juanwei" className="pb-28">
      <SectionHeader num="卷尾" title="未竟之简" note="三片永远削不白的简。他每天背着。" />
      <div className="grid grid-cols-3 gap-4 sm:gap-8 md:max-w-[44rem]">
        <PermanentSlip title="天灾之简" body="债主已死，无人可赦。他不恨天，他只是不原谅。" />
        <PermanentSlip title="复辟之简" body="削一次长一次。同一个名，换一批颈子。已削白九次。" />
        <PermanentSlip title="虚无之简" body="一个字也没有。整束里最重的一片。" blank />
      </div>

      <div className="mt-16 max-w-[40rem]">
        <div className="display text-[0.8rem] tracking-[0.4em] text-ink-3">今</div>
        <p className="mt-3 text-[1.1rem] leading-[1.95]">
          三十四岁。背上一千二百余片简，地上一百一十三口井，左手两根活指，一首八句的诗。没有籍。
        </p>
        <p className="text-[1.1rem] leading-[1.95]">他还在走。方向是上坡；没有坡，就走向最远的那一个点。</p>
      </div>

      <div className="mt-16 border-t border-ink/30 pt-10">
        <div className="display mb-5 text-[0.8rem] tracking-[0.4em] text-ink-3">自度 · 五言八句</div>
        <PoemHorizontal />
        <p className="mt-5 max-w-[40rem] text-[0.9rem] leading-relaxed text-ink-3">
          第八句出律，不救。他说一首诗里总要留一道刀口，不然人会忘了它是削出来的。
        </p>
      </div>

      <div className="mt-20 flex items-center gap-4">
        <span className="h-px flex-1 bg-ink/30" aria-hidden />
        <span className="display text-[0.85rem] tracking-[0.5em] text-ink-3">白身录 · 终</span>
        <span className="h-px flex-1 bg-ink/30" aria-hidden />
      </div>
    </Section>
  );
}
