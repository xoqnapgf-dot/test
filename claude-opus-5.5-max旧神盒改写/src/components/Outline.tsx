import { useEffect, useMemo, useState } from "react";
import { allChapters, volumes, type ChapterWithVolume } from "../data";
import { Arrow, Diamond, SectionHead } from "./ui";
import { cn } from "../utils/cn";

type Props = {
  volumeId: string;
  onVolumeChange: (id: string) => void;
};

function matchChapter(c: ChapterWithVolume, q: string) {
  if (!q) return true;
  const blob = [c.num, c.title, c.theme, c.synopsis, c.time, c.pov, c.clues ?? "", c.turn ?? "", c.hook, ...c.beats].join(" ").toLowerCase();
  return blob.includes(q.toLowerCase());
}

export function Outline({ volumeId, onVolumeChange }: Props) {
  const [query, setQuery] = useState("");
  const [keyOnly, setKeyOnly] = useState(false);
  const [masked, setMasked] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["v1-01"]));

  const current = volumes.find((v) => v.id === volumeId) ?? volumes[0];
  const q = query.trim();
  const searchMode = q.length > 0;

  const visibleByVolume = useMemo(
    () =>
      volumes
        .map((v) => ({
          volume: v,
          chapters: v.chapters.filter((c) => {
            const withVol = { ...c, volumeId: v.id, volumeOrder: v.order, volumeTitle: v.title, accent: v.accent };
            return matchChapter(withVol, q) && (!keyOnly || c.key);
          }),
        }))
        .filter((group) => group.chapters.length > 0),
    [q, keyOnly, searchMode, current.id],
  );

  const shown = searchMode ? visibleByVolume : visibleByVolume.filter((g) => g.volume.id === current.id);
  const shownCount = shown.reduce((n, g) => n + g.chapters.length, 0);
  const allShownIds = shown.flatMap((g) => g.chapters.map((c) => c.id));

  useEffect(() => {
    const v = volumes.find((x) => x.id === volumeId);
    if (!v) return;
    setExpanded((prev) => {
      if (v.chapters.some((c) => prev.has(c.id))) return prev;
      const next = new Set(prev);
      next.add(v.chapters[0].id);
      return next;
    });
  }, [volumeId]);

  useEffect(() => {
    const expand = () => {
      setMasked(false);
      setExpanded(new Set(allChapters.map((c) => c.id)));
    };
    window.addEventListener("expand-all", expand);
    return () => window.removeEventListener("expand-all", expand);
  }, []);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpanded(new Set(allShownIds));
  };

  const collapseAll = () => setExpanded(new Set());

  const openVolume = (id: string) => {
    onVolumeChange(id);
    setQuery("");
  };

  const index = volumes.findIndex((v) => v.id === current.id);
  const nextVolume = volumes[index + 1];

  return (
    <section id="outline" className="border-y border-[var(--line)] bg-[var(--paper-2)] py-20 md:py-28" aria-labelledby="outline-title">
      <div className="shell">
        <SectionHead
          index="05"
          kicker="细纲 / CHAPTER LEDGER"
          title={<span id="outline-title">一章一个<br className="hidden md:block" />不可逆的选择。</span>}
          lede={
            <p>
              这一节是整份档案的主体。每章都按“先行事件 → 错误答案 → 真实代价 → 章末选择”组织。卷一的章目沿用现有定稿，逐章重写内容；卷二、卷三为新写。
            </p>
          }
          aside={
            <div className="flex items-start gap-3 border-t border-[var(--line-strong)] pt-3">
              <Diamond className="mt-1.5 h-1.5 w-1.5 shrink-0 text-[var(--vermilion)]" />
              <p className="text-[11.5px] leading-[1.9] text-[var(--muted)]">点击任意章展开。可以使用遮罩，先看结构不看谜底；检索会同时搜索三卷。</p>
            </div>
          }
        />

        <div className="mt-12 md:sticky md:top-14 md:z-30 md:-mx-4 md:border-y md:border-[var(--line)] md:bg-[rgba(233,227,214,.94)] md:px-4 md:py-3 md:backdrop-blur-md">
          <div className="grid gap-2 md:grid-cols-3" role="group" aria-label="选择卷">
            {volumes.map((v) => {
              const active = v.id === current.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => openVolume(v.id)}
                  aria-pressed={active}
                  className={cn(
                    "group flex items-center justify-between gap-3 border px-3 py-2.5 text-left transition-colors md:px-4",
                    active ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--cream)]" : "border-[var(--line)] bg-[rgba(255,252,244,.32)] hover:border-[var(--line-strong)] hover:bg-[rgba(255,252,244,.72)]",
                  )}
                >
                  <span className="min-w-0">
                    <span className={cn("folio block text-[8px]", active ? "text-[var(--copper-light)]" : "text-[var(--copper)]")}>{v.order} / {v.years}</span>
                    <span className="mt-0.5 block truncate serif text-[14px] font-bold md:text-[15px]">{v.title}</span>
                  </span>
                  <span className={cn("shrink-0 font-mono text-[10px]", active ? "text-[rgba(242,236,223,.6)]" : "text-[var(--muted)]")}>{String(v.chapters.length).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label className="relative min-w-0 flex-1 basis-[220px]">
              <span className="sr-only">检索细纲</span>
              <svg viewBox="0 0 20 20" fill="none" className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" />
                <path d="M13 13l4 4" stroke="currentColor" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="检索三卷：人名、物证、场景、章名……"
                className="w-full border border-[var(--line)] bg-[rgba(255,252,244,.55)] py-2 pl-8 pr-8 text-[12px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--copper)] focus:bg-[rgba(255,252,244,.9)] focus:outline-none"
              />
              {query ? (
                <button type="button" onClick={() => setQuery("")} aria-label="清除检索" className="absolute right-2 top-1/2 -translate-y-1/2 px-1 text-[13px] text-[var(--muted)] hover:text-[var(--ink)]">
                  ×
                </button>
              ) : null}
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => setKeyOnly((v) => !v)} aria-pressed={keyOnly} className={cn("btn px-2.5 py-1.5 text-[8px]", keyOnly && "border-[var(--vermilion)] bg-[rgba(158,69,49,.08)] text-[var(--vermilion)]")}>
                只看关键章
              </button>
              <button type="button" onClick={expandAll} className="btn px-2.5 py-1.5 text-[8px]">全部展开</button>
              <button type="button" onClick={collapseAll} className="btn px-2.5 py-1.5 text-[8px]">收起</button>
              <button type="button" onClick={() => setMasked((v) => !v)} aria-pressed={masked} className={cn("btn px-2.5 py-1.5 text-[8px]", masked && "border-[var(--copper)] text-[var(--copper)]")}>
                {masked ? "关闭遮罩" : "谜底遮罩"}
              </button>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-4 md:mt-2.5">
            <p className="folio text-[8px] text-[var(--muted)]">
              {searchMode ? `跨卷检索 / ${shownCount} 个结果` : `${current.order} / ${current.chapters.length} 个叙事单元`}
              {keyOnly ? " · 仅关键章" : ""}
            </p>
            <button type="button" onClick={() => window.dispatchEvent(new Event("expand-all"))} className="folio text-[8px] text-[var(--copper)] underline decoration-[var(--line-strong)] underline-offset-4 hover:text-[var(--vermilion)]">
              打印全部细纲
            </button>
          </div>
        </div>

        {!searchMode ? (
          <div className="mt-8 border border-[var(--line)] bg-[rgba(255,252,244,.34)] p-5 md:p-7">
            <div className="grid gap-5 md:grid-cols-12">
              <div className="md:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="folio text-[var(--copper)]">{current.order} / {current.years}</span>
                  <span className="h-px w-5 bg-[var(--line-strong)]" />
                  <span className="text-[11px] text-[var(--muted)]">{current.place}</span>
                </div>
                <h3 className="serif mt-2 text-[28px] font-bold leading-tight tracking-tight md:text-[34px]">{current.title}</h3>
                <p className="mt-1.5 text-[13px] text-[var(--muted)]">{current.subtitle}</p>
                <p className="serif mt-4 max-w-[46ch] border-l-2 pl-3 text-[15px] leading-[1.8]" style={{ borderColor: current.accent }}>{current.tagline}</p>
              </div>
              <div className="md:col-span-5">
                <dl className="text-[11.5px] leading-[1.85]">
                  <div className="grid grid-cols-[3.5rem_1fr] gap-2 border-t border-[var(--line)] py-2.5"><dt className="text-[var(--muted)]">主题</dt><dd>{current.theme}</dd></div>
                  <div className="grid grid-cols-[3.5rem_1fr] gap-2 border-t border-[var(--line)] py-2.5"><dt className="text-[var(--muted)]">问题</dt><dd>{current.question}</dd></div>
                  <div className="grid grid-cols-[3.5rem_1fr] gap-2 border-t border-[var(--line)] py-2.5"><dt className="text-[var(--muted)]">回答</dt><dd>{current.answer}</dd></div>
                  <div className="grid grid-cols-[3.5rem_1fr] gap-2 border-t border-[var(--line)] py-2.5"><dt className="text-[var(--muted)]">规划</dt><dd>{current.length}</dd></div>
                </dl>
              </div>
            </div>
            <div className="mt-5 border-t border-[var(--line)] pt-4">
              <div className="small-caps mb-1.5 text-[var(--copper)]">这次改了什么</div>
              <p className="text-[12px] leading-[1.95] text-[var(--muted)]">{current.changeNote}</p>
            </div>
          </div>
        ) : null}

        {shownCount === 0 ? (
          <div className="mt-8 border-y border-[var(--line)] py-16 text-center">
            <p className="serif text-lg">没有找到“{q}”。</p>
            <p className="mt-2 text-[12px] text-[var(--muted)]">试试“橡皮”“八瓶水”“直播”“档案室”，或者清除检索。</p>
            <button type="button" onClick={() => { setQuery(""); setKeyOnly(false); }} className="btn mt-5">清除条件</button>
          </div>
        ) : (
          <div className="mt-8">
            {shown.map((group) => {
              let currentAct = "";
              return (
                <div key={group.volume.id} className="mb-10">
                  {searchMode ? (
                    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line-strong)] pb-2">
                      <div className="flex items-baseline gap-3">
                        <span className="folio text-[var(--copper)]">{group.volume.order}</span>
                        <h3 className="serif text-lg font-bold">{group.volume.title}</h3>
                      </div>
                      <span className="text-[10px] text-[var(--muted)]">{group.chapters.length} 个结果</span>
                    </div>
                  ) : null}
                  <div>
                    {group.chapters.map((c) => {
                      const showAct = c.act !== currentAct;
                      currentAct = c.act ?? "";
                      const isOpen = expanded.has(c.id);
                      return (
                        <div key={c.id}>
                          {showAct && c.act ? (
                            <div className="mt-7 flex items-center gap-3 border-b border-[var(--line)] pb-2 first:mt-0">
                              <span className="h-1.5 w-1.5 bg-[var(--copper)]" />
                              <span className="folio text-[8px] text-[var(--copper)]">{c.act}</span>
                              <span className="h-px flex-1 bg-[var(--line)]" />
                            </div>
                          ) : null}
                          <article id={c.id} className={cn("chapter-ledger scroll-mt-24 transition-colors", isOpen ? "bg-[rgba(255,252,244,.48)]" : "hover:bg-[rgba(255,252,244,.26)]")}>
                            <button
                              type="button"
                              onClick={() => toggle(c.id)}
                              aria-expanded={isOpen}
                              aria-controls={`${c.id}-body`}
                              className="grid w-full grid-cols-[2.4rem_1fr_1.5rem] items-start gap-3 py-4 text-left md:grid-cols-[3.2rem_1fr_8.5rem_1.5rem] md:items-center md:gap-4 md:py-5"
                            >
                              <span className="folio pt-1 text-[9px] text-[var(--copper)] md:pt-0">{c.num}</span>
                              <span className="min-w-0">
                                <span className="flex flex-wrap items-center gap-2">
                                  <span className="serif text-[17px] font-bold leading-snug md:text-[19px]">{c.title}</span>
                                  {c.key ? <span className="tag border-[rgba(158,69,49,.4)] text-[8px] text-[var(--vermilion)]">关键</span> : null}
                                </span>
                                <span className="mt-1 block text-[11.5px] leading-[1.8] text-[var(--muted)] md:text-[12px]">{c.theme}</span>
                              </span>
                              <span className="hidden text-right text-[10px] leading-[1.7] text-[var(--muted)] md:block">{c.time}</span>
                              <span className={cn("relative mt-1.5 h-3 w-3 justify-self-end transition-transform md:mt-0", isOpen && "rotate-45")} aria-hidden="true">
                                <span className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-[var(--line-strong)]" />
                                <span className="absolute left-0 top-1/2 h-px w-3 -translate-y-1/2 bg-[var(--line-strong)]" />
                              </span>
                            </button>

                            {isOpen ? (
                              <div id={`${c.id}-body`} className="chapter-enter pb-7 pl-[3.9rem] pr-1 md:pb-9 md:pl-[4.7rem] md:pr-5">
                                {masked ? (
                                  <div className="border border-[var(--line)] bg-[rgba(17,23,19,.04)] p-5">
                                    <div className="folio mb-2 text-[var(--vermilion)]">含关键情节与谜底</div>
                                    <p className="text-[12px] leading-[1.9] text-[var(--muted)]">遮罩已开启。要读这一章的具体梗概、事件、伏笔与钩子，请先关闭遮罩。</p>
                                    <button type="button" onClick={() => setMasked(false)} className="btn mt-4">关闭全站遮罩并阅读</button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="grid gap-6 md:grid-cols-12">
                                      <div className="md:col-span-8">
                                        <div className="small-caps mb-2 text-[var(--copper)]">本章梗概</div>
                                        <p className="serif max-w-[64ch] text-[15px] leading-[1.95] text-[var(--ink)] md:text-[15.5px]">{c.synopsis}</p>
                                      </div>
                                      <div className="md:col-span-4">
                                        <dl className="space-y-3 border-t border-[var(--line)] pt-3 md:border-t-0 md:pt-0">
                                          <div>
                                            <dt className="small-caps mb-0.5 text-[var(--muted)]">视角</dt>
                                            <dd className="text-[11.5px] leading-[1.8]">{c.pov}</dd>
                                          </div>
                                          <div className="border-t border-[var(--line)] pt-2.5">
                                            <dt className="small-caps mb-0.5 text-[var(--muted)]">时间</dt>
                                            <dd className="text-[11.5px] leading-[1.8]">{c.time}</dd>
                                          </div>
                                          {c.clues ? (
                                            <div className="border-t border-[var(--line)] pt-2.5">
                                              <dt className="small-caps mb-0.5 text-[var(--muted)]">埋下 / 回收</dt>
                                              <dd className="text-[11.5px] leading-[1.8]">{c.clues}</dd>
                                            </div>
                                          ) : null}
                                        </dl>
                                      </div>
                                    </div>

                                    <div className="mt-6">
                                      <div className="small-caps mb-3 text-[var(--copper)]">情节节点</div>
                                      <ol className="max-w-[78ch] space-y-0 border-t border-[var(--line)]">
                                        {c.beats.map((b, i) => (
                                          <li key={b} className="grid grid-cols-[1.8rem_1fr] gap-2 border-b border-[var(--line)] py-2.5">
                                            <span className="folio pt-1 text-[8px] text-[var(--copper)]">{String(i + 1).padStart(2, "0")}</span>
                                            <span className="text-[12.5px] leading-[1.9] md:text-[13px]">{b}</span>
                                          </li>
                                        ))}
                                      </ol>
                                    </div>

                                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                                      {c.turn ? (
                                        <div className="border-l-2 border-[var(--copper)] bg-[rgba(131,86,47,.055)] px-4 py-3">
                                          <div className="small-caps mb-1.5 text-[var(--copper)]">不可逆转折</div>
                                          <p className="text-[12px] leading-[1.9]">{c.turn}</p>
                                        </div>
                                      ) : null}
                                      <div className={cn("bg-[var(--ink)] px-4 py-3 text-[var(--cream)]", !c.turn && "md:col-span-2")}>
                                        <div className="small-caps mb-1.5 text-[var(--copper-light)]">章末钩子 / {c.num}</div>
                                        <p className="text-[12px] leading-[1.9] text-[rgba(242,236,223,.86)]">{c.hook}</p>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            ) : null}
                          </article>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!searchMode && nextVolume ? (
          <div className="mt-4 flex flex-col gap-4 border-t border-[var(--line-strong)] pt-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="folio text-[8px] text-[var(--copper)]">下一卷</div>
              <p className="serif mt-1 text-lg font-bold">{nextVolume.order}《{nextVolume.title}》</p>
              <p className="mt-0.5 text-[11.5px] text-[var(--muted)]">{nextVolume.question}</p>
            </div>
            <button type="button" onClick={() => openVolume(nextVolume.id)} className="btn self-start">
              继续读下一卷 <Arrow />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function outlineStats() {
  return { chapters: allChapters.length };
}
