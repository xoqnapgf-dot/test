import Section, { Callout, Prose } from "../components/Section";
import { EVIDENCE } from "../data/content";

const TAG_STYLE: Record<string, string> = {
  力量: "text-pupil border-pupil/40",
  服从: "text-bone-2 border-bone/30",
  风险: "text-blood-2 border-blood-2/40",
  可用: "text-[#9fbc9a] border-[#9fbc9a]/40",
};

export default function Define() {
  return (
    <Section
      id="define"
      n="01"
      kicker="先把「那种存在」定义清楚"
      title="不是查尔斯，是这一类东西：从文本里抽出可泛化的特征"
      thesis="你说的是「这种存在」，不是具体角色。所以第一步不是想象，而是抽取：把截图里它做过的每一件事变成一条可验证的特征，再把特征合成一份「物种档案」。后面所有推演都建立在这份档案上，而不是建立在查尔斯对安娜的感情上。"
    >
      <Prose>
        <p>
          下面 12 条证据全部来自原文，逐字引用。每条后面是两件事：它说明了<strong>什么特征</strong>，以及这个特征对一个想召唤它的人<strong>意味着什么</strong>。
        </p>
      </Prose>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {EVIDENCE.map((e) => (
          <article
            key={e.id}
            className="hairline bg-ink-2/50 hover:bg-ink-3/60 group relative flex flex-col border p-5 transition-colors md:p-6"
            data-reveal
          >
            <div className="flex items-center justify-between">
              <span className="mono text-mute text-[0.68rem]">{e.id}</span>
              <span className={`mono border px-2 py-[2px] text-[0.62rem] ${TAG_STYLE[e.tag]}`}>{e.tag}</span>
            </div>
            <blockquote className="q border-blood/70 mt-4 border-l-2 pl-4 text-[0.98rem] leading-[1.85]">
              {e.quote}
            </blockquote>
            <h3 className="serif text-bone mt-5 text-[1.12rem] font-medium">{e.trait}</h3>
            <p className="text-bone-2 mt-2 text-[0.93rem] leading-[1.8]">{e.implication}</p>
          </article>
        ))}
      </div>

      {/* profile sheet */}
      <div className="hairline bg-ink-2 mt-14 border md:mt-20" data-reveal>
        <div className="hairline flex items-center justify-between border-b px-5 py-4 md:px-8">
          <div className="kicker">物种档案 · 合成自 E01–E12</div>
          <div className="mono text-mute text-[0.66rem]">CLASS: TRANSIENT SOVEREIGN</div>
        </div>
        <dl className="grid gap-x-10 gap-y-6 px-5 py-6 md:grid-cols-2 md:px-8 md:py-8">
          {[
            ["类别", "临时显形的超越者。借现场生命显形，数分钟到数十分钟后随媒介耗尽而消散。"],
            ["力量上限", "地质级（劈山）、群体级（瞬杀数百人）、时间级（回溯三分钟）、认知级（瞬间理解地球全部知识）。"],
            ["力量下限", "精细的小尺度操作：铺路、托举、移物。这一端是最有用也最安全的。"],
            ["服从来源", "情感依附，不是契约。顺从「停」胜过顺从「做」；大事上会用自己的判断覆盖你。"],
            ["主要风险", "被动光环、防卫反射、注意力外溢、家长式否决、临时性。五个里有四个与你的指令无关。"],
            ["可利用面", "信息（预知 + 全知）、撤销（回溯）、精细小事。注意：信息也有代价——它要「看」。"],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[5.5em_1fr] gap-4">
              <dt className="mono text-pupil pt-[3px] text-[0.7rem]">{k}</dt>
              <dd className="text-bone-2 text-[0.95rem] leading-[1.8]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Callout label="一个容易被忽略的事实">
        五个主要风险里，有四个（光环、反射、注意力外溢、临时性）<strong>与它听不听你的话完全无关</strong>。即便它百分之百服从，这四样照样发生。「一定程度上听话」只改善第五项（否决），而那恰恰是最不致命的一项。
      </Callout>
    </Section>
  );
}
