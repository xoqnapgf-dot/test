import Section, { Big, Callout, Prose } from "../components/Section";
import { CHANNELS, TIMELINE } from "../data/content";

export default function World() {
  return (
    <Section
      id="world"
      n="03"
      kicker="现实世界会怎样回应"
      title="没有破碎之神，但有地震台网、卫星、运营商和国家机器"
      thesis="小说里那一幕发生在地表的山里：几百名军人被当场劈成两半，神通过手机镜头看到了一切。把场景换到真实世界，差别只有一个——看到一切的不是神，而是一整套你无法关掉的探测系统，以及一个会据此做出理性决策的国家。"
    >
      {/* satellite banner */}
      <figure className="hairline relative overflow-hidden border" data-reveal>
        <img
          src="./images/satellite-split.jpg"
          alt="示意：卫星俯视视角下被一道笔直切口劈开的山脉，旁边是一片深色湖泊"
          className="h-[260px] w-full object-cover md:h-[420px]"
          loading="lazy"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(10,9,8,0.1) 0%, rgba(10,9,8,0.05) 50%, rgba(10,9,8,0.9) 100%)" }}
        />
        {/* reticle */}
        <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
          <div className="border-pupil/60 absolute top-[22%] left-[44%] h-[56%] w-[12%] border">
            <span className="bg-pupil absolute -top-px -left-px h-3 w-3 border-t border-l border-current bg-transparent" />
            <span className="bg-pupil absolute -top-px -right-px h-3 w-3 border-t border-r border-current bg-transparent" />
            <span className="absolute -bottom-px -left-px h-3 w-3 border-b border-l border-current bg-transparent" />
            <span className="absolute -right-px -bottom-px h-3 w-3 border-r border-b border-current bg-transparent" />
          </div>
          <div className="mono text-pupil absolute top-[16%] left-[44%] text-[0.62rem]">CHANGE DETECTED · Δ terrain</div>
        </div>
        <figcaption className="absolute right-0 bottom-0 left-0 flex flex-wrap items-end justify-between gap-3 px-5 py-4 md:px-6">
          <span className="text-bone-2 text-[0.85rem] leading-[1.7]">
            示意图（AI 生成）。现实中约 3 米分辨率的商业卫星每天都在拍这类画面；这种地貌变化属于「不用找就会被看见」的级别。
          </span>
          <span className="mono text-mute text-[0.62rem]">PLANETSCOPE-CLASS · DAILY · ~3 m</span>
        </figcaption>
      </figure>

      {/* channels */}
      <div className="mt-14">
        <div className="kicker" data-reveal>
          五条探测渠道 · 其中四条已核实
        </div>
        <div className="mt-6 space-y-3">
          {CHANNELS.map((c, i) => (
            <div key={c.title} className="hairline bg-ink-2/50 grid gap-4 border p-5 md:grid-cols-[2.2em_1fr_1fr] md:p-6" data-reveal>
              <div className="mono text-mute text-[0.68rem]">0{i + 1}</div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="serif text-bone text-[1.12rem]">{c.title}</h3>
                  <span
                    className={`mono border px-2 py-[1px] text-[0.6rem] ${
                      c.verified ? "border-pupil/50 text-pupil" : "border-mute/50 text-mute"
                    }`}
                  >
                    {c.verified ? "事实 · 已核实" : "推演 · 基于文本"}
                  </span>
                </div>
                <p className="text-bone-2 mt-3 text-[0.92rem] leading-[1.8]">{c.fact}</p>
              </div>
              <div className="border-pupil/40 border-l pl-4 md:pl-5">
                <div className="kicker mb-2 text-[0.62rem]">对你意味着</div>
                <p className="text-bone text-[0.92rem] leading-[1.8]">{c.meaning}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* timeline */}
      <div className="mt-20 grid gap-10 lg:grid-cols-[0.9fr_1.3fr] lg:gap-16">
        <div data-reveal>
          <div className="kicker">一次「高调」召唤之后 · 响应时间线</div>
          <h3 className="serif text-bone mt-3 text-[1.5rem] leading-[1.35]">从目击到被识别，通常不超过四周</h3>
          <p className="text-bone-2 mt-4 text-[0.98rem] leading-[1.85]">
            下面的时间是<strong>估计</strong>，依据是前述探测能力与各国处理重大突发事件的常规节奏；不同国家的国家能力差异会让它更快或更慢，但不会改变顺序，也不会改变结局的三选一。
          </p>
          <p className="text-bone-2 mt-4 text-[0.98rem] leading-[1.85]">
            「谈判」这一项对个人几乎不成立：国家可以用威慑，个人不能——威慑需要公开，公开就等于把自己变成目标；而你最强的时刻（它在场）只有几分钟。
          </p>
        </div>
        <ol className="relative border-l border-dashed border-[rgba(233,227,215,0.18)] pl-6 md:pl-8">
          {TIMELINE.map((t, i) => (
            <li key={t.t} className="relative pb-8 last:pb-0" data-reveal>
              <span
                className={`absolute top-[6px] -left-[31px] block h-[9px] w-[9px] rounded-full md:-left-[39px] ${
                  i === TIMELINE.length - 1 ? "bg-blood-2" : "bg-pupil"
                }`}
              />
              <div className="mono text-pupil text-[0.7rem]">{t.t}</div>
              <h4 className="serif text-bone mt-1 text-[1.12rem]">{t.title}</h4>
              <p className="text-bone-2 mt-2 text-[0.92rem] leading-[1.8]">{t.desc}</p>
            </li>
          ))}
        </ol>
      </div>

      <Big>它是临时的，你是永久的。所有建立在「它会保护我」之上的计划，都在它离场的那一秒失效。</Big>

      <Prose>
        <p>
          这个不对称决定了一切。国家不需要在它在场时赢——国家只需要等。等它走了，你就是一个普通人，带着一个所有人都想要的能力。
          在小说自己的「基金会」逻辑里，这有一个现成的名字：你不是神选者，你是一个<strong>需要收容的对象</strong>——要么是无法可靠收容的那一类，要么是被拿来对付别的异常的那一类。两类里都没有「自由」。
        </p>
      </Prose>

      <Callout label="如果把场景放在人口密集区">
        文本里光环的作用范围至少覆盖整个溶洞（数十米），上限未知。城市里一次召唤的直接后果不是「被探测」，而是周边人群的急性恐慌、踩踏、心脏事件与交通事故——这些伤亡<strong>发生在它做任何事之前</strong>，而且全部归于你。
      </Callout>
    </Section>
  );
}
