import { useState } from "react";
import {
  debatedItems,
  glossary,
  profile,
  relatedEntries,
  scaleStats,
  site,
  sources,
  tierRows,
} from "../data/archive";
import { ArrowIcon, Checkmark, ExternalIcon, Ornament, SectionHead } from "./ui";

/* —————————————————————————
   07 · THE SCALE
   ————————————————————————— */

export function ScalingSection() {
  const [activeTier, setActiveTier] = useState("0");

  return (
    <section id="scaling" className="section-shell" data-tint="deep" aria-labelledby="scaling-title">
      <div className="container-editorial">
        <SectionHead
          num="07"
          label="分级"
          en="The Scale"
          stamp="AFB Tiering System · 借用并改写自 VSBW"
          title={
            <span id="scaling-title">
              Tier 0 不是力量的终点，
              <br />
              而是<span className="title-gold">尺度语言的上限</span>
            </span>
          }
          aside={
            <>
              “Tier 0”看着像一个分数，其实是一套社群共同体的描述约定。
              AFB 把它命名为 Meta-Ascendental，并明确写道：单凭“全能”一词永远不足以取得这一级。
            </>
          }
        />

        <div className="grid gap-9 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
              <div>
                <div className="eyebrow mb-1">The Ladder · 十二级</div>
                <h3 className="display display-md">从点到一切可能的世界</h3>
              </div>
              <span className="font-mono text-[0.58rem] tracking-[0.06em] text-faint">CLICK TO READ</span>
            </div>

            <div className="tier-ladder">
              {tierRows.map((tier) => {
                const isActive = tier.key === activeTier;
                return (
                  <div
                    key={tier.key}
                    className={`tier-row ${isActive ? "is-active" : ""}`}
                    data-tier={tier.key}
                    data-reveal
                  >
                    <button
                      type="button"
                      className="tier-head"
                      onClick={() => setActiveTier(isActive ? "" : tier.key)}
                      aria-expanded={isActive}
                      aria-controls={`tier-detail-${tier.key}`}
                    >
                      <span className="tier-label">{tier.label}</span>
                      <span className="tier-name">
                        {tier.name}
                        <span className="tier-en">{tier.en}</span>
                      </span>
                      <span className="tier-line">{tier.line}</span>
                    </button>
                    {isActive ? (
                      <div className="tier-detail" id={`tier-detail-${tier.key}`}>
                        <p>{tier.detail}</p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <p className="mt-4 font-sans text-[0.58rem] leading-6 tracking-[0.03em] text-faint">
              以上中文为本站对 AFB Tiering System 页面的节译与解释。原文明确表示，该体系“大部分内容”借自
              VS Battles Wiki；两站对最高级的具体命名与门槛并不完全相同。
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="panel p-5 sm:p-6" data-reveal data-delay="1">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow">How to read a 0</span>
                <span className="stamp stamp-solid">Meta-Ascendental</span>
              </div>
              <h3 className="mt-3 font-serif text-2xl font-bold leading-9 text-ink-strong">
                它并不等于“战斗里永远不会输”。
              </h3>
              <div className="mt-4 space-y-3">
                {[
                  {
                    k: "它说什么",
                    v: "该层级能影响／创造／摧毁一个包含“一切在阿勒忒斯模态下逻辑可能的世界”的逻辑空间。",
                  },
                  {
                    k: "它要求什么",
                    v: "至少有一个被包含的世界需被证明达到 High 1-A；所谓“可能世界”必须是形式与逻辑系统意义上的，不只是量子多世界。",
                  },
                  {
                    k: "它不说什么",
                    v: "它不自动授予“全能”。AFB 原文写明：仅凭全能、或任何复杂但未达门槛的理由，不能取到 Tier 0。",
                  },
                  {
                    k: "它不是什么",
                    v: "它不是 VS Battles 的 Boundless。把两套体系的术语混用，会得到一份两边都不认的档案。",
                  },
                ].map((row) => (
                  <div key={row.k} className="border-b border-linesoft pb-3 last:border-b-0">
                    <div className="font-sans text-[0.6rem] tracking-[0.1em] text-gold">{row.k}</div>
                    <p className="copy-sm mt-1 !text-[0.78rem]">{row.v}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 border border-linesoft p-5" data-reveal>
              <div className="eyebrow mb-2">Editor's check</div>
              <p className="font-latin text-lg italic leading-7 text-gold">
                “Omnipotence is not evidence.”
              </p>
              <p className="copy-sm mt-2">
                这句不是原作对神的否认，而是一条分级社群的证据规则：一个词不能替代对结构、范围与文本依据的说明。
                本档案采用这条规则，因此把“全知”“全能”等词都当作待解释的陈述，而不是结论。
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="eyebrow mb-3">Attack & Statistics · 能力栏</div>
            <h3 className="display display-md">原条目，逐栏照录</h3>
            <p className="body-copy mt-3">
              这些栏位并不描述同一件事：攻击力与范围是“影响的规模”，速度与举力被写成“不相关”，
              而智力被写成“不适用”。「不适用」不是“未知”的同义词，它意味着问题本身被拒绝。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="tag tag-gold">Tier 0</span>
              <span className="tag">Dimensionality: Inapplicable</span>
              <span className="tag">Alignment: Lawful Neutral</span>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="scale-stats" data-reveal>
              {scaleStats.map(([key, value, zh]) => (
                <div className="scale-stat" key={key}>
                  <span className="k">{key}</span>
                  <span className="v">{value}</span>
                  <span className="en">{zh}</span>
                </div>
              ))}
            </div>
            <p className="copy-sm mt-3">
              注意：「耐力：无限」与「速度：不相关」来自条目原文的翻译，不等于我们的独立设定判断。
              统计栏的「弱点：没有值得注意的」也不是“绝对无敌”：原文写的只是“none notable”。
            </p>
          </div>
        </div>

        <div className="mt-14 border-t border-line pt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow mb-1">Adjacent files · 邻近条目</div>
              <h3 className="display display-md">分级坐标上的其它档案</h3>
            </div>
            <p className="max-w-md font-sans text-[0.58rem] leading-6 tracking-[0.03em] text-faint">
              PDF 末尾的“热门页面”所留下的邻近链接，不是本条目的一部分。列出它们，仅为说明 Tier 0
              是一张跨作品索引网，而不是某部作品内部的官方排位。
            </p>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedEntries.map((item) => (
              <a
                className="related-card"
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noreferrer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="zh">{item.zh}</div>
                    <div className="en">{item.title}</div>
                  </div>
                  <ExternalIcon className="mt-1 h-3 w-3 shrink-0 text-faint" />
                </div>
                <div className="mt-2 font-sans text-[0.56rem] tracking-[0.1em] text-gold">{item.wiki}</div>
                <p className="note">{item.note}</p>
              </a>
            ))}
          </div>
          <p className="mt-4 font-sans text-[0.58rem] leading-6 tracking-[0.03em] text-faint">
            以上外链为引用出处，不是本站内容。离线阅读时，本站不依赖这些页面运行。不同维基的页面可能随时被改写，
            请把链接视为“核对起点”，不是固定锚点。
          </p>
        </div>
      </div>
    </section>
  );
}

/* —————————————————————————
   08 · FACT-CHECK
   ————————————————————————— */

const statusClass: Record<string, string> = {
  已核实: "tag-green",
  社群口径: "tag-gold",
  待解: "tag-red",
  本站观察: "tag-gold",
  原著口径: "tag-green",
  未能验证: "tag-red",
  边界声明: "tag-block",
};

export function ErratumSection() {
  const [copied, setCopied] = useState(false);

  const citation = `《不可名者档案》，“I AM THAT I AM / 本质神性”，不可名者档案（2026）。原始条目：All Fiction Battles Wiki, "I AM THAT I AM"（pageid 14464）；分级依据：AFB Tiering System（Tier 0: Meta-Ascendental）。本页为中文研究性整理，非官方译文。`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="erratum" className="section-shell" aria-labelledby="erratum-title">
      <div className="container-editorial">
        <SectionHead
          num="08"
          label="校勘"
          en="Fact-check"
          stamp="可信度分级 · 公开方法"
          title={
            <span id="erratum-title">
              把可信的留下，
              <br />
              把推测<span className="title-gold">标明</span>
            </span>
          }
          aside={
            <>
              这一节不是“作者的话”，而是档案的验尸报告：哪些事实经过交叉核对，哪些只是社群的解释，
              哪些问题在原文里就没有答案。
            </>
          }
        />

        <div className="method-strip" data-reveal>
          {[
            { n: "01", k: "PDF 抽取", v: "35 页，信息框、引文、3 个能力标签页与页脚" },
            { n: "02", k: "线上校对", v: "Fandom MediaWiki API，pageid 14464；修复断字与广告插入" },
            { n: "03", k: "逐项整理", v: "先天 36 · 法门 91 · 抗性 75 = 202 个可检索项" },
            { n: "04", k: "来源补全", v: "M20、White Wolf Wiki、社群宇宙论与作品页交叉对照" },
          ].map((step) => (
            <div className="method-step" key={step.n}>
              <div className="n">{step.n}</div>
              <div className="k">{step.k}</div>
              <div className="v">{step.v}</div>
            </div>
          ))}
        </div>

        <div className="mt-9 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="debate-grid">
              {debatedItems.map((item, index) => (
                <article className="debate-card" key={item.id} data-reveal>
                  <div className="top">
                    <span className="id">ERR / {String(index + 1).padStart(2, "0")}</span>
                    <span className={`tag ${statusClass[item.status] ?? "tag"}`}>{item.status}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="body">{item.body}</p>
                  <div className="evidence">依据 / {item.evidence}</div>
                </article>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="panel p-5" data-reveal data-delay="1">
              <div className="eyebrow mb-3">What we did not verify</div>
              <ul className="space-y-3">
                {[
                  "没有逐页阅读受版权保护的完整 M20 规则书；第 487–488 页的引文来自多个公开转引的交叉比对。",
                  "没有打开并保留原条目所引用的每一张 Gyazo / Discord / Imgur 截图；这些外链可能已经失效。",
                  "没有官方中文术语表。所有中文能力名均为本档案的说明性译名，不具规则效力。",
                  "没有为每个社群争论提供最终裁决。原文用“可能”“或”保留的地方，我们也保留。",
                ].map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rotate-45 bg-oxblood" aria-hidden="true" />
                    <p className="copy-sm !text-[0.72rem] !leading-6">{line}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel mt-4 p-5" data-reveal>
              <div className="eyebrow mb-3">Citation · 引用</div>
              <p className="copy-sm !text-[0.72rem]">
                如果你要引用本页，请保留“同人整理”的性质说明，并区分原始维基、原著规则书与本站译注。
              </p>
              <button type="button" onClick={copy} className="btn mt-4 w-full !justify-between">
                {copied ? <><Checkmark /> 已复制引用</> : <><span>复制引用格式</span><span className="text-gold">COPY</span></>}
              </button>
            </div>

            <div className="mt-4 border border-linesoft p-5">
              <div className="eyebrow mb-2">One more reminder</div>
              <p className="copy-sm">
                {site.disclaimer}
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-12 border-t border-line pt-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="eyebrow mb-2">Records · 记录</div>
              <h3 className="display display-md">没有胜负，也是一种资料</h3>
            </div>
            <div className="md:col-span-7">
              <div className="record-grid">
                {[
                  ["胜", profile.record.wins],
                  ["负", profile.record.losses],
                  ["平", profile.record.inconclusive],
                ].map(([k, v]) => (
                  <div className="record-cell" key={k}>
                    <div className="n">{v}</div>
                    <div className="k">{k}</div>
                  </div>
                ))}
              </div>
              <p className="copy-sm mt-3">
                {profile.record.note} 空白不一定意味着“从未发生”，更可能意味着“无法用维基的对战语法来记录”。
                在这一点上，档案的沉默比任何补写都诚实。
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* —————————————————————————
   09 · THE SOURCES
   ————————————————————————— */

export function SourcesSection() {
  return (
    <section id="sources" className="section-shell" data-tint="warm" aria-labelledby="sources-title">
      <div className="container-editorial">
        <SectionHead
          num="09"
          label="出处"
          en="The Sources"
          stamp="Open files · 供核对"
          title={
            <span id="sources-title">
              所有引文、译名与图像，
              <br />
              各有<span className="title-gold">来处</span>
            </span>
          }
          aside={
            <>
              这一页把“我知道的”和“我推测的”分开。PDF 是起点，不是终点；
              每一个补全与修正，都尽量指回可被读者复核的地方。
            </>
          }
        />

        <div className="grid items-start gap-9 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <figure className="plate frame-corners lg:sticky lg:top-28" data-reveal>
              <img
                src="images/codex.webp"
                alt="为本站生成的编辑性意象：摊开的金色宇宙抄本"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3]"
              />
              <figcaption className="plate-caption">
                <span>PLATE III · THE CODEX</span>
                <span>本站生成 · 非原作插图</span>
              </figcaption>
              <div className="mt-3 border-t border-linesoft px-1 pb-1 pt-3">
                <p className="font-latin text-base italic leading-6 text-gold">
                  “All errors are ours, all sources are theirs.”
                </p>
                <p className="copy-sm mt-2 !text-[0.7rem]">
                  这份档案对翻译与排版负责，对原始设定不声称拥有版权。
                </p>
              </div>
            </figure>
          </div>

          <div className="lg:col-span-8">
            <div className="source-list">
              {sources.map((source) => (
                <div className="source-row" key={source.n} data-reveal>
                  <div className="source-n">{source.n}</div>
                  <div>
                    <div className="source-title">{source.title}</div>
                    <span className="source-type">{source.type}</span>
                    {source.href ? (
                      <a className="source-link" href={source.href} target="_blank" rel="noreferrer">
                        打开出处 <ExternalIcon className="h-2.5 w-2.5" />
                      </a>
                    ) : null}
                  </div>
                  <div className="source-body">{source.body}</div>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="eyebrow mb-1">Glossary · 术语表</div>
                  <h3 className="display display-md">读它之前，先认识这些词</h3>
                </div>
                <span className="font-sans text-[0.58rem] tracking-[0.1em] text-faint">12 ENTRIES</span>
              </div>
              <dl className="glossary-grid mt-5">
                {glossary.map(([zh, en, body]) => (
                  <div className="glossary-row" key={zh}>
                    <dt>
                      {zh}
                      <span>{en}</span>
                    </dt>
                    <dd>{body}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-10 border-t border-line pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Ornament className="max-w-[11rem]" />
                <a href="#prologue" className="link-arrow">
                  回到卷首 <ArrowIcon className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="mt-7 grid gap-6 sm:grid-cols-[1.2fr_1fr]">
                <div>
                  <div className="eyebrow mb-2">Closing note</div>
                  <p className="font-serif text-lg leading-9 text-ink">
                    你读到这里，已经在用一个名字称呼它了。
                    <br />
                    <span className="text-faint">这不妨碍你继续读下去——只要记得，名字不是它。</span>
                  </p>
                </div>
                <div className="border-l border-gold/30 pl-5">
                  <div className="eyebrow mb-2">License / 授权</div>
                  <p className="license-copy">
                    原始条目内容依 Fandom 社区条款按 CC-BY-SA 引用；图像版权归原作者。本站的编辑文字、译文与设计
                    为同人研究性作品，可注明出处后引用。World of Darkness、Mage: The Ascension
                    及相关名词归 White Wolf / Paradox Interactive 所有。本站与 Fandom、White Wolf、Onyx
                    Path 均无隶属关系。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
