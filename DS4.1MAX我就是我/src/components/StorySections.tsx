import { useState } from "react";
import { ArrowIcon, ChevronIcon, Ornament, SectionHead } from "./ui";
import {
  creationStages,
  editorialLine,
  nameEntries,
  profile,
  quotes,
  site,
} from "../data/archive";
import type { NameEntry } from "../data/archive";

/* —————————————————————————
   01 · THE DOSSIER
   ————————————————————————— */

export function DossierSection() {
  return (
    <section id="dossier" className="section-shell" aria-labelledby="dossier-title">
      <div className="container-editorial">
        <SectionHead
          num="01"
          label="条目"
          en="The Dossier"
          stamp="Good Article · 原站评级"
          title={
            <span id="dossier-title">
              关于一个
              <span className="title-gold">拒绝被定义</span>
              的存在的档案
            </span>
          }
          aside={
            <>
              我们从原始条目的信息框开始：名、起源、阵营，以及一组刻意写成“不适用”的栏位。
              这些空白并非资料阙失，而是档案对不可度量者的处理方式。
            </>
          }
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3" data-reveal>
              <span className="stamp">AFB / 14464</span>
              <span className="eyebrow-plain">World of Darkness</span>
              <span className="diamond" aria-hidden="true" />
              <span className="eyebrow-plain">Mage: The Ascension</span>
            </div>

            <h3 className="display display-md mt-6" data-reveal data-delay="1">
              不可定义的<em className="not-italic text-gold">本质</em>，
              <br className="hidden sm:block" />
              渗入万有。
            </h3>

            <p className="body-copy drop-cap mt-6" data-reveal data-delay="1">
              {profile.background}
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2" data-reveal>
              <div className="panel p-4">
                <div className="eyebrow mb-2">身份 / Identity</div>
                <p className="copy-sm">
                  它不是“神中的最强者”，而是使“神”这个称谓得以成立、又永远超出该称谓的那一层。
                </p>
              </div>
              <div className="panel p-4">
                <div className="eyebrow mb-2">读法 / How to read</div>
                <p className="copy-sm">
                  一切对它的陈述都只能是比喻。包括本页。包括“不可名”这三个字本身。
                </p>
              </div>
            </div>

            <div className="mt-9 space-y-4" data-reveal>
              {quotes.map((quote, index) => (
                <blockquote className="quote-card" key={quote.id}>
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <span className="eyebrow">
                      QUOTE 0{index + 1} · {quote.tag}
                    </span>
                    <span className="tag">{quote.source}</span>
                  </div>
                  <p className="quote-en">{quote.en}</p>
                  <p className="quote-zh">{quote.zh}</p>
                  <div className="quote-source">
                    <span>— {quote.sourceZh}</span>
                    <span className="text-faint">译 / 本站</span>
                  </div>
                </blockquote>
              ))}
            </div>

            <div className="mt-8" data-reveal>
              <div className="ornament mb-4" aria-hidden="true">
                <span className="diamond" />
              </div>
              <div className="grid gap-4 border-l border-gold/40 pl-5 sm:grid-cols-[1fr_auto]">
                <div>
                  <div className="eyebrow mb-1.5">原始英文 / Background</div>
                  <p className="font-latin text-[0.95rem] leading-7 text-muted italic">{profile.backgroundEn}</p>
                </div>
                <a href="#erratum" className="link-arrow self-end whitespace-nowrap">
                  校读说明 <ArrowIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5" aria-label="档案摘要与信息框">
            <div className="frame-corners panel" data-reveal data-delay="1">
              <figure className="dossier-cover">
                <img
                  src="images/source-jehovah.webp"
                  alt="金色光门：AFB 条目所使用的主图"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="cover-title">
                  <div className="en">I AM THAT I AM</div>
                  <div className="zh">无法命名的核心 · 档案主图</div>
                </figcaption>
              </figure>

              <div className="p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="eyebrow">The Essential Divinity</span>
                  <span className="tag tag-gold">Active</span>
                </div>
                <h3 className="font-serif text-2xl font-bold tracking-wide text-ink-strong">本质神性</h3>
                <p className="latin-label mt-0.5 text-base text-gold">The Essential Divinity</p>

                <dl className="data-list mt-5">
                  {profile.infobox.map(([key, value]) => (
                    <div className="data-row" key={key}>
                      <dt>{key}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-linesoft pt-4">
                  <span className="stamp stamp-solid">Tier 0</span>
                  <span className="tag">Meta-Ascendent</span>
                  <span className="tag tag-gold">Good Article</span>
                </div>

                <p className="mt-4 font-sans text-[0.58rem] leading-5 tracking-[0.03em] text-faint">
                  图像：Jehovah.jpg / All Fiction Battles Wiki（Fandom）。本站仅作资料展示与版式处理。
                </p>
              </div>
            </div>

            <div className="mt-5 border border-line p-5" data-reveal data-delay="2">
              <div className="flex items-center justify-between">
                <span className="eyebrow">Notable Matches</span>
                <span className="font-mono text-[0.58rem] text-faint">EMPTY BY RECORD</span>
              </div>
              <div className="record-grid mt-4">
                {[
                  ["胜", profile.record.wins],
                  ["负", profile.record.losses],
                  ["平", profile.record.inconclusive],
                ].map(([label, value]) => (
                  <div className="record-cell" key={label}>
                    <div className="n">{value}</div>
                    <div className="k">{label}</div>
                  </div>
                ))}
              </div>
              <p className="copy-sm mt-3">{profile.record.note}</p>
            </div>

            <div className="mt-5 rounded-none border border-linesoft p-5" data-reveal data-delay="3">
              <div className="eyebrow mb-2">归档说明 / Scope</div>
              <p className="copy-sm">
                这一页所写的不是某个“角色简介”，而是一套形而上学的顶。
                因此，连“它存在”这句话也需要被放进引号里读。
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="tag">名称：无</span>
                <span className="tag">性别：不适用</span>
                <span className="tag">年龄：不适用</span>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-12 border-t border-linesoft pt-5" data-reveal>
          <p className="font-sans text-[0.6rem] leading-6 tracking-[0.06em] text-faint">
            {site.disclaimer}
          </p>
        </div>
      </div>
    </section>
  );
}

/* —————————————————————————
   02 · THE UNNAMEABLE
   ————————————————————————— */

function NamingDesk() {
  const [value, setValue] = useState("");
  const trimmed = value.trim().slice(0, 24);

  return (
    <div className="naming-desk" data-reveal data-delay="1">
      <div className="flex items-center justify-between gap-4">
        <span className="eyebrow">命名实验 / Naming desk</span>
        <span className="tag tag-gold">思想实验</span>
      </div>
      <p className="mt-3 font-serif text-lg font-bold leading-8 text-ink">
        试着为它写下一个名字。
        <br />
        <span className="text-faint">然后看着它变成别的东西。</span>
      </p>

      <label className="naming-form" htmlFor="naming-input">
        <span className="sr-only">输入一个名字</span>
        <input
          id="naming-input"
          value={value}
          onChange={(event) => setValue(event.target.value.slice(0, 24))}
          placeholder="例如：耶和华、盖亚、太一……"
          autoComplete="off"
          spellCheck={false}
          maxLength={24}
        />
        <span className="shrink-0 font-mono text-[0.55rem] text-faint">{value.length}/24</span>
      </label>

      <div className="naming-result" aria-live="polite">
        {trimmed ? (
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="stamp stamp-solid">Godhead · 神格已生成</span>
              <span className="font-mono text-[0.56rem] tracking-wider text-faint">STATUS: NAMED</span>
            </div>
            <div className="naming-verdict">
              <span className="name">“{trimmed}”</span>
              <span className="stamp">≠ Essential Divinity</span>
            </div>
            <p className="copy-sm mt-3 max-w-lg">
              你写下的这个名字，没有成为它；它成为了一个有限的、可以被讲述的面向。
              这不代表命名失败——这代表一切名字都只能以这种方式成功。
            </p>
            <button type="button" onClick={() => setValue("")} className="link-arrow mt-4">
              撤回这个名字
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="diamond-fill" aria-hidden="true" />
              <span className="eyebrow-plain">Awaiting a name</span>
            </div>
            <p className="copy-sm max-w-md">
              在名字被写下之前，词与它之间还没有裂缝。
              <br />
              输入任意一个名字，观察“本质”如何被命名降格为“神格”。
            </p>
          </div>
        )}
      </div>

      <div className="mt-2 border-t border-linesoft pt-3">
        <p className="font-sans text-[0.56rem] leading-5 tracking-[0.03em] text-faint">
          本实验只在虚构设定的框架内演示“命名生成神格”的机制，不对任何现实名称、宗教或信仰作判断。
        </p>
      </div>
    </div>
  );
}

export function NamesSection() {
  const [openName, setOpenName] = useState<string | null>(null);

  return (
    <section id="names" className="section-shell" data-tint="warm" aria-labelledby="names-title">
      <div className="container-editorial">
        <SectionHead
          num="02"
          label="名讳"
          en="The Unnameable"
          stamp="名称：无 · Nicknames: 7"
          title={
            <span id="names-title">
              命名，是在无限上
              <span className="title-gold">划下一道有限的边</span>
            </span>
          }
          aside={
            <>
              条目有七个别名，却没有一个真正的“名字”。我们把这些称法拆成四类：本源、名号、面向与机制，
              并保留那些连原文也不敢下定论的争议。
            </>
          }
        />

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <NamingDesk />
          </div>

          <div className="lg:col-span-7">
            <div className="border-l border-gold/30 pl-5 sm:pl-7" data-reveal>
              <div className="eyebrow mb-3">Editorial position</div>
              <p className="font-serif text-[clamp(1.5rem,2.7vw,2.35rem)] font-bold leading-[1.65] text-ink-strong">
                {editorialLine}
              </p>
              <p className="body-copy mt-4">
                这不是塔纳赫或任何经典中的句子，而是本档案对 M20
                <span className="text-gold">「本质神性／神格」</span>
                机制的一次编者式提纯：一旦一个至高的、不可定义的东西获得了名字，名字所指的就已经是某个更小的存在。
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2" data-reveal data-delay="1">
              <div className="border border-line p-4">
                <div className="eyebrow mb-2">One / 本源</div>
                <p className="copy-sm">
                  不能被称为“某一位”的那一层。它的“名字”总是否定式的：无名、不可名、无。
                </p>
              </div>
              <div className="border border-linesoft p-4">
                <div className="eyebrow mb-2">Many / 诸名</div>
                <p className="copy-sm">
                  大灵、绝对、太一、万有、神——都是同一种乡愁：让无限有一个可以呼唤的方向。
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3 border border-line bg-gold/5 p-4" data-reveal data-delay="2">
              <span className="mt-1 shrink-0 font-mono text-[0.6rem] text-gold">NOTE</span>
              <p className="copy-sm !text-[0.78rem]">
                “耶和华”是本条目的“面向”，而“神”被列入别名。原文在这两个层级间有所滑动。
                我们保留这种滑动，并在“校勘”中把它标记为待解，而不是替原文下结论。
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow mb-1">The Names · 名讳档案</div>
              <h3 className="display display-md">
                一个本体，<span className="text-gold">十二种称呼</span>
              </h3>
            </div>
            <p className="font-sans text-[0.6rem] tracking-[0.1em] text-faint">
              SELECT A NAME · 点击展开注解
            </p>
          </div>

          <div className="name-grid">
            {nameEntries.map((entry: NameEntry, index) => (
              <div
                key={entry.id}
                className={`name-card ${openName === entry.id ? "is-open" : ""}`}
                data-reveal
                data-delay={String((index % 3) + 1)}
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <div>
                    <div className="en">{entry.en}</div>
                    <div className="zh">{entry.zh}</div>
                  </div>
                  <button
                    type="button"
                    className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center border border-linesoft text-gold transition-colors hover:border-gold"
                    onClick={() => setOpenName(openName === entry.id ? null : entry.id)}
                    aria-expanded={openName === entry.id}
                    aria-controls={`name-panel-${entry.id}`}
                    aria-label={`展开或收起「${entry.zh}」的注解`}
                  >
                    <ChevronIcon
                      className={`h-3.5 w-3.5 transition-transform ${openName === entry.id ? "rotate-180" : ""}`}
                    />
                  </button>
                </div>
                <p className="teaser">{entry.teaser}</p>
                <div className="meta">
                  <span className={`tag ${entry.type === "争议" ? "tag-red" : entry.type === "本源" ? "tag-gold" : ""}`}>
                    {entry.type}
                  </span>
                  <span className="tag">{entry.cert}</span>
                </div>
                {openName === entry.id ? (
                  <div className="name-expanded" id={`name-panel-${entry.id}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-latin text-lg italic text-gold">{entry.en}</span>
                      <span className="font-mono text-[0.55rem] tracking-widest text-faint">
                        {entry.cert} · REF. {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p>{entry.body}</p>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* —————————————————————————
   03 · THE WORD
   ————————————————————————— */

export function CreationSection() {
  const firstQuote = quotes[0];

  return (
    <section id="creation" className="section-shell !px-0" aria-labelledby="creation-title">
      <div className="container-editorial">
        <SectionHead
          num="03"
          label="创世"
          en="The Word"
          stamp="Order of Hermes · 传统内部叙述"
          title={
            <span id="creation-title">
              从无声的虚空，
              <br />
              到<span className="title-gold">填满一切的道</span>
            </span>
          }
          aside={
            <>
              这不是一份可复述的“创世日志”。它是一段在传统内部被相信、在条目中被引用的神话：
              声音从虚空响起，万有因此有了形状，而形状之外仍然是它。
            </>
          }
        />
      </div>

      <figure className="creation-band" data-reveal>
        <img src="images/creation.webp" alt="为本站生成的编辑性意象：黑暗中的光之裂口与金色纹理" loading="lazy" decoding="async" />
        <div className="creation-band-inner">
          <div className="container-editorial">
            <div className="eyebrow mb-3">ORDER OF HERMES · THE FIRST WORD</div>
            <div className="creation-word">
              In the beginning, <em>the Word.</em>
            </div>
            <p className="creation-verse mt-5">{firstQuote.zh.split("\n")[0]}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3 font-sans text-[0.58rem] tracking-[0.1em] text-[#d9c9a8]">
              <span className="stamp !border-[#b79b6b]/50 !text-[#e2c68d]">AFB · Background</span>
              <span className="opacity-60">意象图 / 本站生成，非原作插画</span>
            </div>
          </div>
        </div>
      </figure>

      <div className="container-editorial pt-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28" data-reveal>
              <div className="eyebrow mb-3">Before the name</div>
              <h3 className="display display-md">
                在“我是”说出口之前，
                <br />
                只有<span className="text-gold">无</span>。
              </h3>
              <p className="body-copy mt-5">
                条目的创世叙述保留了一种少见的克制：它没有把虚空写成邪恶的深渊，也没有把创世写成一场战争。
                万有不是从敌人手中夺来的，而是从沉默中被说出的。
              </p>
              <div className="mt-6 space-y-4 border-l border-gold/40 pl-5">
                <div>
                  <div className="eyebrow mb-1">Original</div>
                  <p className="font-latin text-base italic leading-7 text-gold">{firstQuote.source}</p>
                </div>
                <div>
                  <div className="eyebrow mb-1">Compilation</div>
                  <p className="copy-sm">
                    “努斯”“言”“万有”的层次综合自 AFB 条目、M20 的赫尔墨斯背景及社群整理；不同传统对这三者的排序并不一致。
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="stage-list">
              {creationStages.map((stage) => (
                <article className="stage-item" key={stage.num} data-reveal>
                  <div className="stage-num" aria-hidden="true">
                    {stage.num}
                  </div>
                  <div>
                    <div className="stage-title">
                      <span className="zh">{stage.title}</span>
                      <span className="en">{stage.en}</span>
                      <span className="ml-auto font-sans text-[0.56rem] tracking-[0.12em] text-faint">
                        {stage.kicker}
                      </span>
                    </div>
                    <p className="stage-body">{stage.body}</p>
                    <div className="stage-note">
                      <strong>注脚 · </strong>
                      {stage.note}
                      <span className="mt-1 block font-sans text-[0.56rem] tracking-[0.1em] opacity-70">
                        {stage.source}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5" data-reveal>
              <Ornament className="max-w-[12rem]" />
              <a href="#powers" className="link-arrow">
                从创世转向权能 <ArrowIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
