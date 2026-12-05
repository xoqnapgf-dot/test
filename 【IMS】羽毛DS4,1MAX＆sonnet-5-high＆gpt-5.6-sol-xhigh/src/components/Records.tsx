import { useMemo, useState } from "react";
import { Icon } from "./Icons";
import { Reveal, SectionHead } from "./Primitives";
import { documents, incidents, meta, timeline, type DossierDoc } from "@/data/dossier";
import { cn } from "@/utils/cn";

const filterOptions = ["全部", "1940s", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"];

export function Records({ onOpenDoc }: { onOpenDoc: (doc: DossierDoc) => void }) {
  const [filter, setFilter] = useState("全部");
  const [openIncidents, setOpenIncidents] = useState<Record<string, boolean>>({
    "INC-1962-08": true,
  });

  const timelineEvents = useMemo(() => {
    if (filter === "全部") return timeline;
    const decade = Number(filter.replace("s", ""));
    return timeline.filter((t) => Math.floor(Number(t.year) / 10) * 10 === decade);
  }, [filter]);

  const toggleIncident = (id: string) =>
    setOpenIncidents((prev) => ({ ...prev, [id]: !prev[id] }));

  const anyOpen = Object.values(openIncidents).some(Boolean);

  return (
    <section className="section content" id="records" aria-labelledby="records-title">
      <SectionHead
        num="05"
        eyebrow="RECORDS / ATTACHMENTS"
        title={
          <span id="records-title">
            文件留下痕迹，<br />
            痕迹不总指向真相。
          </span>
        }
        sub={`17 个年代条目、9 起事故、全卷 ${meta.attachments} 份附件中已数字化 ${documents.length} 份。你可以筛选时间线、展开每一份事故记录，或直接调阅原始文件的阅读副本。`}
        aside={`${documents.length}/${meta.attachments}`}
        asideLabel="READABLE / TOTAL"
      />

      <Reveal className="timeline-panel">
        <div className="timeline-head">
          <div>
            <span className="mono">05.T / CHRONOLOGY</span>
            <h3>八十二年，仍然只有一根羽毛</h3>
          </div>
          <div className="timeline-count mono">
            {timelineEvents.length} / {timeline.length} 条
          </div>
        </div>
        <div className="timeline-filters" role="group" aria-label="按年代筛选时间线">
          {filterOptions.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              className={cn("timeline-filter", filter === f && "is-active")}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        {timelineEvents.length === 0 ? (
          <div className="timeline-empty">
            <span className="mono">NO RECORD</span>
            <p>这个年代没有任何条目。不是缺页，而是没有事情发生。</p>
            <button type="button" className="btn ghost small" onClick={() => setFilter("全部")}>
              查看全部
            </button>
          </div>
        ) : (
          <ol className="timeline">
            {timelineEvents.map((e) => (
              <li key={`${e.year}-${e.date}-${e.title}`} className={cn("timeline-item", e.tone === "alert" && "is-alert", e.tone === "key" && "is-key")}>
                <div className="tl-year">
                  <b>{e.year}</b>
                  <span className="mono">{e.date}</span>
                </div>
                <div className="tl-line" aria-hidden="true">
                  <i />
                </div>
                <div className="tl-body">
                  <div className="tl-title">
                    <h4>{e.title}</h4>
                    <span className="tag">{e.cat}</span>
                  </div>
                  <p>{e.text}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Reveal>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">05.I / INCIDENTS</span>
        <h3>事故记录</h3>
        <span className="minihead-line" />
        <button
          className="minihead-action mono"
          type="button"
          onClick={() => setOpenIncidents(anyOpen ? {} : Object.fromEntries(incidents.map((i) => [i.id, true])))}
        >
          {anyOpen ? "全部收起" : "全部展开"}
        </button>
      </div>

      <div className="incident-list">
        {incidents.map((inc, index) => {
          const open = Boolean(openIncidents[inc.id]);
          return (
            <Reveal key={inc.id} delay={index < 4 ? index * 40 : 0} className={cn("incident", open && "is-open")}>
              <button
                type="button"
                className="incident-summary"
                aria-expanded={open}
                aria-controls={`inc-${inc.id}`}
                onClick={() => toggleIncident(inc.id)}
              >
                <div className="incident-date">
                  <span className="mono">{inc.date}</span>
                  <b>{inc.grade}</b>
                </div>
                <div className="incident-title">
                  <span className="mono">{inc.en}</span>
                  <h4>{inc.title}</h4>
                  <p>{inc.summary}</p>
                </div>
                <div className="incident-outcome">
                  <span className="mono">结果</span>
                  <b>{inc.outcome}</b>
                </div>
                <span className="incident-toggle" aria-hidden="true">
                  <Icon name="plus" size={14} />
                </span>
              </button>
              <div className="incident-detail" id={`inc-${inc.id}`} hidden={!open}>
                <div className="incident-stats">
                  <div>
                    <span className="mono">暗场持续</span>
                    <b>{inc.dark}</b>
                  </div>
                  <div>
                    <span className="mono">影响半径</span>
                    <b>{inc.radius}</b>
                  </div>
                  <div>
                    <span className="mono">等级</span>
                    <b>{inc.grade}</b>
                  </div>
                  <div>
                    <span className="mono">档案状态</span>
                    <b>{inc.status}</b>
                  </div>
                </div>
                <div className="incident-body">
                  {inc.detail.map((p, i) => (
                    <p key={i}>
                      <span className="mono">§{String(i + 1).padStart(2, "0")}</span>
                      {p}
                    </p>
                  ))}
                </div>
                <div className="incident-foot mono">
                  <span>{inc.id}</span>
                  <span>原始记录见对应附件</span>
                  <span>受限文件 · 禁止转引</span>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">05.D / DOCUMENTS</span>
        <h3>附件调阅</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>
          {documents.length} / {meta.attachments} READABLE COPIES
        </span>
      </div>

      <div className="docs-grid">
        {documents.map((doc, i) => (
          <Reveal key={doc.id} delay={i < 4 ? i * 45 : 0} className={cn("doc-card", i === 0 && "is-feature")}>
            <button type="button" className="doc-btn" onClick={() => onOpenDoc(doc)} aria-label={`调阅 ${doc.title}`}>
              <div className="doc-top">
                <span className="mono">{doc.no}</span>
                <span className="tag">{doc.kind}</span>
              </div>
              <div className="doc-date mono">{doc.date}</div>
              <h4>{doc.title}</h4>
              <div className="doc-en mono">{doc.en}</div>
              <p className="doc-summary">{doc.summary}</p>
              <div className="doc-meta">
                <span className="mono">{doc.pages}</span>
                <span className="mono">{doc.classification}</span>
                <span className="mono">{doc.redactions ? `${doc.redactions} 处脱敏` : "无脱敏"}</span>
              </div>
              <div className="doc-redactions" aria-hidden="true">
                {Array.from({ length: Math.min(5, doc.redactions + 1) }).map((_, r) => (
                  <i key={r} style={{ width: `${30 + ((r * 23) % 48)}%` }} />
                ))}
              </div>
              <div className="doc-open">
                阅读副本 <Icon name="right" size={13} />
              </div>
              <span className="corner tl" />
              <span className="corner br" />
            </button>
          </Reveal>
        ))}
      </div>

      <Reveal className="records-note">
        <div className="records-note-mark mono">!</div>
        <div>
          <h4>关于阅读副本</h4>
          <p>
            所有正文均为本作品的虚构文本。阅读副本保留了原件的标题层级、分类与脱敏标记，但删除了可能识别真实人员的信息。
            “脱敏”条目前的数字仅表示本副本中的遮盖处数，不代表原件长度。其余 {meta.attachments - documents.length} 份附件因密级或破损，本副本未予收录。
          </p>
        </div>
        <div className="records-note-stat">
          <span className="mono">原件页数</span>
          <b>{meta.pages}</b>
          <span className="mono">全卷附件</span>
          <b>{meta.attachments}</b>
          <span className="mono">已数字化</span>
          <b>{documents.length}</b>
        </div>
      </Reveal>
    </section>
  );
}
