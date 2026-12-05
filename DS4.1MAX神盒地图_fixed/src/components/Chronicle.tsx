import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { images, stageLengths, stageLengthTotal, stages, type WorldEntry } from "../data/world";
import { Reveal, SectionHeading } from "./Primitives";

export function Chronicle({ onOpenEntry }: { onOpenEntry: (entry: WorldEntry) => void }) {
  const [openIds, setOpenIds] = useState<string[]>(["s01"]);
  const [active, setActive] = useState("s01");
  const rowRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (records) => {
        const visible = records
          .filter((record) => record.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const id = (visible.target as HTMLElement).dataset.stageId;
          if (id) setActive(id);
        }
      },
      { rootMargin: "-22% 0px -50% 0px", threshold: [0.05, 0.2, 0.5] },
    );
    Object.values(rowRefs.current).forEach((node) => {
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  const toggle = (id: string) => {
    setOpenIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  };

  const jumpTo = (id: string) => {
    setOpenIds((current) => (current.includes(id) ? current : [...current, id]));
    window.setTimeout(() => {
      rowRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const allOpen = openIds.length === stages.length;
  const toggleAll = () => {
    setOpenIds(allOpen ? ["s01"] : stages.map((stage) => stage.id));
  };

  return (
    <section className="section chronicle" id="chronicle" aria-labelledby="chronicle-title">
      <div className="container-editorial">
        <div className="chronicle-layout">
          <aside className="chronicle-aside">
            <Reveal>
              <div className="eyebrow" style={{ marginBottom: 18 }}>
                CHRONICLE · 原文脉络
              </div>
              <h2 className="display-title" id="chronicle-title">
                十二阶段，
                <br />
                <span className="gold-text">十二次换尺</span>
              </h2>
              <p className="chronicle-note">
                从基本粒子到无限结合点。这里的顺序严格跟随原文的「第一阶段」到「第十二阶段」，
                每一层都在废除上一层用来衡量自己的尺子。标题下方的细线是该阶段在原文中的篇幅。
              </p>
            </Reveal>
            <Reveal delay={100}>
              <div className="chronicle-meter" role="list" aria-label="阶段快速跳转">
                {stages.map((stage) => (
                  <div
                    key={stage.id}
                    className={`meter-row ${active === stage.id ? "active" : ""}`}
                    role="listitem"
                  >
                    <span className="tick" aria-hidden="true" />
                    <button type="button" onClick={() => jumpTo(stage.id)}>
                      {stage.name.split(" · ").pop()}
                      <i className="meter-len" aria-hidden="true">
                        <b style={{ width: `${(stageLengths[stage.id] / 3305) * 100}%` }} />
                      </i>
                    </button>
                    <span className="ord">{String(stage.order).padStart(2, "0")}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-ghost mt-5 !min-h-8 !px-0"
                onClick={toggleAll}
                aria-label={allOpen ? "全部收起" : "全部展开"}
              >
                {allOpen ? <Minus size={13} /> : <Plus size={13} />}
                {allOpen ? "收起全部释义" : "展开全部释义"}
              </button>
            </Reveal>
          </aside>

          <Reveal className="min-w-0">
            <SectionHeading
              eyebrow="TWELVE STAGES · 十二道门"
              title={<span className="text-[clamp(22px,2.7vw,34px)]">卷一 · 原文与释义</span>}
              intro={
                <p>
                  点击任意阶段，展开逐字摘录与编者按。每一行左侧的数字，是原文的叙述序号，不是力量值。摘要与释义由本档案编写；引文保留原文的用词与省略号。
                </p>
              }
            />
            <div className="stage-stack">
              {stages.map((stage) => {
                const open = openIds.includes(stage.id);
                return (
                  <article
                    key={stage.id}
                    ref={(node) => {
                      rowRefs.current[stage.id] = node;
                    }}
                    data-stage-id={stage.id}
                    className={`stage-row ${open ? "open" : ""}`}
                    id={`stage-${stage.id}`}
                  >
                    <button
                      type="button"
                      className="stage-row-trigger"
                      aria-expanded={open}
                      aria-controls={`stage-body-${stage.id}`}
                      onClick={() => toggle(stage.id)}
                    >
                      <span className="stage-num">{String(stage.order).padStart(2, "0")}</span>
                      <span className="stage-thumb" aria-hidden="true">
                        <img src={images[stage.cover ?? "void"]} alt="" loading="lazy" decoding="async" />
                      </span>
                      <span>
                        <span className="stage-title">{stage.name.split(" · ").pop()}</span>
                        <span className="stage-en">{stage.latin}</span>
                        <span className="stage-brief">{stage.summary}</span>
                      </span>
                      <span className="stage-caret" aria-hidden="true">
                        <Plus size={14} strokeWidth={1.3} />
                      </span>
                    </button>
                    <div className="stage-expand" id={`stage-body-${stage.id}`}>
                      <div className="stage-expand-inner">
                        <div className="stage-expand-body">
                          <div className="stage-editorial">
                            <div className="quote-label">
                              <span className="inline-block h-px w-4 bg-[rgba(200,169,110,0.5)]" />
                              编者按 / EDITOR&apos;S NOTE
                            </div>
                            {stage.editorial.map((paragraph) => (
                              <p key={paragraph.slice(0, 18)}>{paragraph}</p>
                            ))}
                            <div className="stage-tags flex flex-wrap gap-1.5">
                              {stage.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="border border-[rgba(208,191,157,0.13)] px-2 py-1 text-[9px] tracking-[0.06em] text-[rgba(181,198,187,0.6)]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <button
                              type="button"
                              className="btn btn-ghost mt-3 !min-h-8 !px-0"
                              onClick={() => onOpenEntry(stage)}
                            >
                              打开完整档案
                              <Plus size={12} />
                            </button>
                          </div>
                          <div className="quote-card">
                            <div className="quote-label">
                              <span className="inline-block h-px w-4 bg-[rgba(200,169,110,0.5)]" />
                              原文摘录 / VERBATIM
                            </div>
                            <p>「{stage.quote}」</p>
                            <p className="quote-src">
                              {stage.chapter} · {stage.name}
                            </p>
                            <div className="stage-length">
                              <span>原文篇幅</span>
                              <i aria-hidden="true">
                                <b style={{ width: `${(stageLengths[stage.id] / 3305) * 100}%` }} />
                              </i>
                              <span>
                                {stageLengths[stage.id].toLocaleString("en-US")} 字符 ·{" "}
                                {Math.round((stageLengths[stage.id] / stageLengthTotal) * 100)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-8 flex items-center justify-between gap-5 border-t border-[rgba(208,191,157,0.12)] pt-5">
              <p className="m-0 text-[10px] leading-[1.9] text-[rgba(146,168,156,0.5)]">
                十二阶段之上，原文仍继续：第十三阶段、第十四阶段……以及另一种等级划分方式。
              </p>
              <button type="button" className="btn !min-h-9 shrink-0 !px-4" onClick={() => jumpTo("s12")}>
                到第十二阶段
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
