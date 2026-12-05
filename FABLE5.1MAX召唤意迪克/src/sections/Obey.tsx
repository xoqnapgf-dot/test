import Section, { Callout, Prose } from "../components/Section";
import { CASTES, INTERACTIONS, LADDER } from "../data/content";

export default function Obey() {
  return (
    <Section
      id="obey"
      n="02"
      kicker="「一定程度上听话」到底是几分"
      title="它顺从「停」，不顺从「做」；它爱你，所以它会替你决定"
      thesis="文本提供了四次可观察的互动样本。样本少，但结构清楚：服从的可靠性随请求类型剧烈变化，而最不可控的一项——它的自主行为——根本不在「听不听话」的坐标系里。"
    >
      {/* interaction table */}
      <div className="hairline overflow-hidden border" data-reveal>
        <div className="mono text-mute hairline hidden grid-cols-[1.2fr_1.2fr_0.6fr_0.9fr] gap-4 border-b px-5 py-3 text-[0.66rem] md:grid">
          <span>安娜说了 / 做了什么</span>
          <span>它的回应</span>
          <span>结果</span>
          <span>请求类型</span>
        </div>
        {INTERACTIONS.map((it, i) => (
          <div
            key={i}
            className="hairline grid gap-2 border-b px-5 py-4 last:border-b-0 md:grid-cols-[1.2fr_1.2fr_0.6fr_0.9fr] md:gap-4 md:py-5"
          >
            <div className="q text-[0.95rem] leading-[1.8]">{it.said}</div>
            <div className="text-bone-2 text-[0.93rem] leading-[1.8]">{it.response}</div>
            <div className="flex items-start gap-2">
              <span
                className={`mt-[7px] inline-block h-[7px] w-[7px] shrink-0 rounded-full ${
                  it.ok === true ? "bg-pupil" : it.ok === false ? "bg-blood-2" : "bg-mute"
                }`}
              />
              <span className="text-bone text-[0.9rem] leading-[1.8]">{it.result}</span>
            </div>
            <div className="mono text-mute text-[0.72rem] leading-[1.8]">{it.type}</div>
          </div>
        ))}
      </div>

      {/* ladder */}
      <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div data-reveal>
          <div className="kicker">服从阶梯 · 从可靠到不可靠</div>
          <h3 className="serif text-bone mt-3 text-[1.5rem] leading-[1.35]">同一句「听话」，五种完全不同的概率</h3>
          <p className="text-bone-2 mt-4 text-[0.98rem] leading-[1.85]">
            右侧百分比是<strong>主观估计</strong>，依据是四次样本加上它的行为模式，不是测量值。它们的用途不是精确，而是排序：你应该把所有请求尽可能压到阶梯顶端的那两格里。
          </p>
          <p className="text-bone-2 mt-4 text-[0.98rem] leading-[1.85]">
            注意阶梯之外还有一项：<em>自发行为</em>。文本里最致命的事（劈山、撕裂数百人、看月亮）全是自发的。没有任何「听话程度」能约束它，只有「别给它机会」能。
          </p>
        </div>
        <ol className="space-y-3">
          {LADDER.map((s, i) => (
            <li key={s.label} className="hairline bg-ink-2/60 border p-4 md:p-5" data-reveal>
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="mono text-mute text-[0.66rem]">0{i + 1}</span>
                  <span className="serif text-bone text-[1.08rem]">{s.label}</span>
                </div>
                <span className={`mono tabular text-[0.8rem] ${s.reliability < 20 ? "text-blood-2" : "text-pupil"}`}>
                  {s.reliability}%
                </span>
              </div>
              <div className="bg-bone/10 mt-3 h-[3px] w-full overflow-hidden">
                <div
                  className={`h-full ${s.reliability < 20 ? "bg-blood-2" : "bg-pupil"}`}
                  style={{ width: `${s.reliability}%` }}
                />
              </div>
              <p className="text-bone-2 mt-3 text-[0.88rem] leading-[1.75]">{s.note}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Bostrom castes */}
      <div className="mt-20">
        <div className="max-w-[780px]" data-reveal>
          <div className="kicker">借一个现成的框架 · Bostrom《超级智能》第 10 章</div>
          <h3 className="serif text-bone mt-3 text-[1.5rem] leading-[1.35]">它是「主权者」，你要把它用成「神谕」</h3>
          <p className="text-bone-2 mt-4 text-[0.98rem] leading-[1.85]">
            Bostrom 把远超人类的智能体按「自主程度」分成四种：只回答的神谕、执行命令的精灵、自主行动的主权者、无目标的工具。
            每一种对应不同的控制难度。这个框架本来是为 AI 写的，但它描述的其实是任何「比你强得多、又多少听你话的东西」。
          </p>
        </div>
        <div className="mt-8 grid gap-3 md:grid-cols-4">
          {CASTES.map((c) => (
            <div
              key={c.key}
              className={`relative border p-5 ${
                c.target
                  ? "border-pupil/70 bg-pupil/[0.06]"
                  : c.here
                    ? "border-blood-2/50 bg-blood/[0.08]"
                    : "hairline bg-ink-2/40"
              }`}
              data-reveal
            >
              <div className="flex items-baseline justify-between">
                <span className="serif text-bone text-[1.2rem]">{c.name}</span>
                <span className="mono text-mute text-[0.66rem]">{c.en}</span>
              </div>
              <p className="text-bone-2 mt-3 text-[0.9rem] leading-[1.75]">{c.desc}</p>
              <p className="text-mute mt-3 text-[0.82rem] leading-[1.7]">{c.control}</p>
              {(c.here || c.target) && (
                <div
                  className={`mono mt-4 inline-block border px-2 py-[2px] text-[0.62rem] ${
                    c.target ? "border-pupil/60 text-pupil" : "border-blood-2/60 text-blood-2"
                  }`}
                >
                  {c.target ? "你要用成这个" : "文本里它是这个"}
                </div>
              )}
            </div>
          ))}
        </div>
        <Prose className="mt-10">
          <p>
            文本里的它首先是<strong>主权者</strong>（自主行动、自有议程、覆盖你的指令），兼有<strong>精灵</strong>的一面（执行「停」和小事）。你改变不了它是什么。你能改变的是<em>你怎么用它</em>：把每一次互动都压缩成神谕模式——<strong>只问，不让它做</strong>。理由有三：
          </p>
          <ul>
            <li>信息的「价值 / 可见度」之比是所有能力里最高的——一句话不会被地震台网记录。</li>
            <li>神谕模式把它的自主行动空间压到最小：它没有「执行」的借口，就少一次「顺手」的机会。</li>
            <li>执行交给人类渠道（医生、律师、公司）——可否认、可控、可逆。</li>
          </ul>
          <p>
            但要记住一条例外：即便只是「问」，它的「看」也有外溢（E08）。所以问题必须限定<strong>看哪里、看多大范围</strong>。这会在第八节展开。
          </p>
        </Prose>
      </div>

      <Callout tone="blood" label="感情不是单调的好事">
        它的服从来自爱（E05）。爱带来三件事：小事上更顺从、大事上更「为你好」地否决（E06）、以及更猛烈的防卫反射（E04）。
        所以「让它更爱我」并不单调地提高收益——它同时提高了它替你做决定的概率，和它为了你杀人的概率。
      </Callout>
    </Section>
  );
}
