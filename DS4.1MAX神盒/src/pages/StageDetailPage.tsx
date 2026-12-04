import { useEffect, useMemo, useState } from "react";
import heroImage from "../assets/hero-box.jpg";
import atlasImage from "../assets/atlas.jpg";
import strataImage from "../assets/strata.jpg";
import descentImage from "../assets/descent.jpg";
import { PageFootNav } from "../components/Chrome";
import { ArrowLeft, ArrowUpRight, Book, Layers, StarMark } from "../components/Icons";
import { QuoteBlock } from "../components/Ornaments";
import {
  countOccurrences,
  getArchiveSection,
  sourceStats,
  typesetParagraphs,
} from "../data/archive";
import { getGroup, getStage, stageSynopses, stages } from "../data/stages";
import { terms } from "../data/glossary";

const groupImage = {
  cosmos: heroImage,
  number: atlasImage,
  strata: strataImage,
  formless: descentImage,
} as const;

const sections = [
  { id: "summary", label: "摘要" },
  { id: "translation", label: "英文摘要" },
  { id: "source", label: "本阶段原文" },
  { id: "editorial", label: "编注" },
  { id: "concepts", label: "相关概念" },
];

export function StageDetailPage({ stageId }: { stageId: number }) {
  const stage = getStage(stageId);
  const group = getGroup(stage.group);
  const archive = getArchiveSection(`stage-${stage.id}`);
  const [showEnglish, setShowEnglish] = useState(false);
  const [activeSection, setActiveSection] = useState("summary");
  const index = stages.findIndex((item) => item.id === stage.id);
  const previous = index > 0 ? stages[index - 1] : null;
  const next = index < stages.length - 1 ? stages[index + 1] : null;
  const paragraphCount = useMemo(
    () => (archive ? typesetParagraphs(archive.text).length : 0),
    [archive]
  );
  const relatedTerms = terms.filter((term) => term.sourceId === `stage-${stage.id}`);
  const keywordLedger = stage.keywords.map((keyword) => ({
    keyword,
    total: countOccurrences(keyword),
  }));

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [stage.id]);

  return (
    <div className="page-enter">
      <section className="relative overflow-hidden border-b border-[var(--line)] pt-28 sm:pt-32">
        <div className="absolute inset-0">
          <img src={groupImage[stage.group]} alt="" aria-hidden className="h-full w-full object-cover object-center opacity-25" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#080b09_0%,rgba(8,11,9,0.92)_52%,rgba(8,11,9,0.7)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#080b09] to-transparent" />
        </div>
        <div className="relative mx-auto max-w-[1440px] px-5 pb-12 sm:px-8 sm:pb-16 lg:px-12">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.63rem] text-[var(--muted-2)]">
            <a href="#/stages" className="inline-flex items-center gap-2 transition-colors hover:text-[var(--paper)]">
              <ArrowLeft size={12} />
              十二阶段
            </a>
            <span className="h-3 w-px bg-[var(--line)]" />
            <span style={{ color: group.color }}>{group.label}</span>
            <span className="h-3 w-px bg-[var(--line)]" />
            <span>阶段 {stage.index} / 12</span>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="eyebrow">{stage.scale}</p>
              <h1 className="display mt-4 text-[clamp(3rem,7vw,6.5rem)] text-[var(--paper)]">
                <span className="mr-4 align-top text-[0.3em] tracking-normal text-[var(--muted-2)]">{stage.index}</span>
                {stage.title}
              </h1>
              <p className="mt-4 text-[0.62rem] tracking-[0.24em] text-[var(--muted)]">{stage.en}</p>
            </div>
            <div className="flex flex-wrap gap-2 lg:justify-end">
              {stage.keywords.map((keyword) => (
                <span key={keyword} className="border border-[var(--line)] bg-[rgba(8,11,9,0.4)] px-2.5 py-1.5 text-[0.63rem] text-[var(--muted)] backdrop-blur-sm">
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">
            {[
              ["所属卷", group.label],
              ["原文章节", `${archive?.chars ?? 0} 字符`],
              ["原文段落", `${paragraphCount} 段（阅读排布）`],
              ["相关概念", `${relatedTerms.length} 条`],
            ].map(([label, value]) => (
              <div key={label} className="bg-[rgba(8,11,9,0.7)] px-4 py-3.5 backdrop-blur-sm">
                <p className="text-[0.56rem] tracking-[0.08em] text-[var(--muted-2)]">{label}</p>
                <p className="font-serif-cn mt-1.5 text-[0.8rem] text-[var(--paper)]">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_220px] lg:gap-16 lg:px-12">
        <main className="min-w-0">
          <section id="summary" className="scroll-mt-28">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="eyebrow">OVERVIEW / 摘要</span>
              <div className="flex items-center gap-1 border border-[var(--line)] p-0.5">
                <button
                  type="button"
                  onClick={() => setShowEnglish(false)}
                  className={`px-3 py-1.5 text-[0.63rem] transition-colors ${!showEnglish ? "bg-[var(--paper)] text-[#102015]" : "text-[var(--muted)] hover:text-[var(--paper)]"}`}
                  aria-pressed={!showEnglish}
                >
                  中文
                </button>
                <button
                  type="button"
                  onClick={() => setShowEnglish(true)}
                  className={`px-3 py-1.5 text-[0.63rem] transition-colors ${showEnglish ? "bg-[var(--paper)] text-[#102015]" : "text-[var(--muted)] hover:text-[var(--paper)]"}`}
                  aria-pressed={showEnglish}
                >
                  EN
                </button>
              </div>
            </div>
            <div className="mt-4 border-t border-[var(--line)] pt-7">
              <p
                lang={showEnglish ? "en" : "zh-CN"}
                className={
                  showEnglish
                    ? "max-w-[46em] font-serif-cn text-[1.08rem] leading-[1.95] text-[#d6d3c7]"
                    : "font-serif-cn text-[clamp(1.16rem,2vw,1.48rem)] leading-[1.9] tracking-[0.015em] text-[#d6d3c7]"
                }
              >
                {showEnglish ? stageSynopses[stage.id] : stage.summary}
              </p>
              {showEnglish && (
                <p className="mt-5 max-w-[48em] border-l border-[var(--line-strong)] pl-4 text-[0.65rem] leading-[1.85] text-[var(--muted-2)]">
                  Editorial translation for this edition. It is a reading aid, not an authorised English version.
                  英文摘要是本站编辑译文，不是原文的授权版本；自造术语的译法会随语境调整。
                </p>
              )}
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
                {keywordLedger.map((item) => (
                  <span key={item.keyword} className="text-[0.64rem] text-[var(--muted-2)]">
                    “{item.keyword}” 全文出现 {item.total} 次
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section id="translation" className="mt-12 scroll-mt-28 border-t border-[var(--line)] pt-9">
            <QuoteBlock quote={stage.quote} source={`原典 · 第${["一","二","三","四","五","六","七","八","九","十","十一","十二"][stage.id - 1]}阶段`} />
            <div className="mt-7 flex items-start gap-3">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--jade)]" />
              <p className="text-[0.74rem] leading-[1.9] text-[var(--muted)]">{stage.note}</p>
            </div>
          </section>

          <section id="source" className="mt-14 scroll-mt-28 border-t border-[var(--line)] pt-9">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">FROM THE SOURCE / 本阶段原文</span>
                <h2 className="font-serif-cn mt-3 text-[1.6rem] text-[var(--paper)]">
                  未经删改的原文
                </h2>
              </div>
              <a href={`#/archive/stage-${stage.id}`} className="link-underline inline-flex items-center gap-2 text-[0.7rem] text-[var(--muted)] hover:text-[var(--paper)]">
                在原典库中打开
                <ArrowUpRight size={13} />
              </a>
            </div>
            <p className="mt-4 max-w-[44em] text-[0.72rem] leading-[1.9] text-[var(--muted-2)]">
              以下为原文的本阶段部分。为了阅读，长句按标点排成段落；原文用字、标点与省略号保持不变。
            </p>
            <div className="mt-7 border border-[var(--line)] bg-[rgba(255,255,255,0.015)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-5 py-3">
                <span className="text-[0.57rem] tracking-[0.14em] text-[var(--muted-2)]">
                  SOURCE TEXT / {archive?.chars ?? 0} CHARACTERS
                </span>
                <span className="inline-flex items-center gap-1.5 text-[0.56rem] text-[var(--jade)]">
                  <StarMark size={11} />
                  {stage.title}
                </span>
              </div>
              <div className="prose-archive px-5 py-7 sm:px-7 sm:py-8">
                {archive ? (
                  typesetParagraphs(archive.text).map((paragraph, paragraphIndex) => (
                    <p key={paragraphIndex}>{paragraph}</p>
                  ))
                ) : (
                  <p>未找到该阶段原文。</p>
                )}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.63rem] text-[var(--muted-2)]">
                文本来源于原文件，本地收录；本页不引用在线镜像。
              </p>
              <a href="#/archive" className="inline-flex items-center gap-2 text-[0.66rem] text-[var(--muted)] hover:text-[var(--paper)]">
                <Book size={12} />
                全文阅读
              </a>
            </div>
          </section>

          <section id="editorial" className="mt-14 scroll-mt-28 border-t border-[var(--line)] pt-9">
            <div className="grid gap-6 border border-[var(--line)] bg-[#0a0e0b] p-6 sm:grid-cols-[auto_1fr] sm:p-8">
              <span className="flex h-10 w-10 items-center justify-center border border-[var(--line)] text-[var(--jade)]">
                <Layers size={16} />
              </span>
              <div>
                <p className="eyebrow">EDITORIAL NOTE / 编者按</p>
                <h2 className="font-serif-cn mt-3 text-[1.25rem] text-[var(--paper)]">这一阶段在做什么？</h2>
                <p className="mt-3 text-[0.78rem] leading-[1.95] text-[var(--muted)]">
                  原文以“阶段”为名，并不等于它在给出严格时间线或等级表。{stage.note}
                  若要判断这一阶段的地位，需要与后文比对：原文经常在较高阶段里，把前一阶段的所有成果重新降格为可被容纳的局部。
                </p>
                <a href="#/notes" className="mt-4 inline-flex items-center gap-2 text-[0.68rem] text-[var(--paper)]">
                  阅读本档案的阐释原则
                  <ArrowUpRight size={12} />
                </a>
              </div>
            </div>
          </section>

          <section id="concepts" className="mt-14 scroll-mt-28 border-t border-[var(--line)] pt-9">
            <span className="eyebrow">RELATED CONCEPTS / 相关概念</span>
            {relatedTerms.length > 0 ? (
              <div className="mt-5 grid gap-px bg-[var(--line)] sm:grid-cols-2">
                {relatedTerms.map((term) => (
                  <a key={term.id} href={`#/atlas/${term.id}`} className="group bg-[#090d0a] p-5 transition-colors hover:bg-[#0d120e]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[0.53rem] tracking-[0.16em] text-[var(--muted-2)]">{term.en}</p>
                        <h3 className="font-serif-cn mt-1.5 text-[1.05rem] text-[var(--paper)]">{term.name}</h3>
                      </div>
                      <ArrowUpRight size={13} className="text-[var(--muted-2)] transition-colors group-hover:text-[var(--paper)]" />
                    </div>
                    <p className="mt-2 text-[0.7rem] leading-[1.85] text-[var(--muted)]">{term.short}</p>
                  </a>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-[0.78rem] leading-[1.9] text-[var(--muted)]">
                本档案尚未为这一阶段单独建立概念条目。可前往
                <a href="#/atlas" className="mx-1 text-[var(--paper)] underline underline-offset-4">概念谱系</a>
                浏览全部术语。
              </p>
            )}
          </section>
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <p className="eyebrow">ON THIS PAGE</p>
            <nav className="mt-5 border-l border-[var(--line)]" aria-label="本页目录">
              {sections.map((section) => {
                const active = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => {
                      document.getElementById(section.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`block w-full border-l py-2.5 pl-4 pr-2 text-left text-[0.7rem] transition-all ${
                      active
                        ? "-ml-px border-[var(--jade)] text-[var(--paper)]"
                        : "border-transparent text-[var(--muted-2)] hover:text-[var(--muted)]"
                    }`}
                  >
                    {section.label}
                  </button>
                );
              })}
            </nav>
            <div className="mt-8 border-t border-[var(--line)] pt-5">
              <p className="text-[0.55rem] tracking-[0.16em] text-[var(--muted-2)]">STAGE POSITION</p>
              <div className="mt-4 flex flex-wrap gap-1">
                {stages.map((item) => (
                  <a
                    key={item.id}
                    href={`#/stages/${item.id}`}
                    aria-label={`阶段 ${item.id}：${item.title}`}
                    className={`flex h-6 w-6 items-center justify-center text-[0.55rem] transition-colors ${
                      item.id === stage.id
                        ? "bg-[var(--jade)] text-[#0b120d]"
                        : "border border-[var(--line)] text-[var(--muted-2)] hover:border-[var(--line-strong)] hover:text-[var(--paper)]"
                    }`}
                  >
                    {item.index}
                  </a>
                ))}
              </div>
              <p className="mt-5 text-[0.64rem] leading-[1.8] text-[var(--muted-2)]">
                原典共 {sourceStats.chars.toLocaleString("zh-CN")} 个非空白字符；本阶段已完整收录。
              </p>
            </div>
          </div>
        </aside>
      </div>

      <PageFootNav
        previous={
          previous
            ? { label: previous.title, href: `#/stages/${previous.id}`, meta: `阶段 ${previous.index} · ${previous.en}` }
            : { label: "返回阶段总览", href: "#/stages", meta: "TWELVE STAGES" }
        }
        next={
          next
            ? { label: next.title, href: `#/stages/${next.id}`, meta: `阶段 ${next.index} · ${next.en}` }
            : { label: "阶段之外 · 原典库", href: "#/archive", meta: "BEYOND THE TWELVE" }
        }
      />
    </div>
  );
}
