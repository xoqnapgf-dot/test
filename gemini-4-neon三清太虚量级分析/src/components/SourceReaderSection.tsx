import React, { useState } from "react";
import { SOURCE_DOCS, type SourceAnnotation, type SourceRealmDoc } from "../data/sourceTexts";
import { Formula, RichText } from "./MathExpr";

/** 在不改变任何原文字符的前提下，给指定子串包裹可点击高亮按钮 */
function renderAnnotatedText(
  text: string,
  annotationIds: string[] | undefined,
  doc: SourceRealmDoc,
  showNotes: boolean,
  activeId: string | null,
  onSelect: (ann: SourceAnnotation) => void
): React.ReactNode {
  if (!showNotes || !annotationIds || annotationIds.length === 0) {
    return text;
  }

  // 找到所有不重叠的精确匹配区间
  const matches: { start: number; end: number; ann: SourceAnnotation }[] = [];
  for (const id of annotationIds) {
    const ann = doc.annotations[id];
    if (!ann) continue;
    const pos = text.indexOf(ann.target);
    if (pos !== -1) {
      matches.push({ start: pos, end: pos + ann.target.length, ann });
    }
  }
  matches.sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start < cursor) continue;
    if (m.start > cursor) {
      nodes.push(
        <React.Fragment key={`t-${cursor}`}>{text.slice(cursor, m.start)}</React.Fragment>
      );
    }
    const isActive = activeId === m.ann.id;
    nodes.push(
      <button
        key={`a-${m.ann.id}`}
        type="button"
        onClick={() => onSelect(m.ann)}
        className="inline text-left cursor-pointer transition-colors rounded-[1px] px-0.5 -mx-0.5"
        style={{
          backgroundColor: isActive ? doc.color : doc.softBg,
          color: isActive ? "#faf7f0" : "var(--ink)",
          borderBottom: `2px solid ${doc.color}`,
        }}
        title="点击查看数理/典籍朱批"
      >
        {text.slice(m.start, m.end)}
      </button>
    );
    cursor = m.end;
  }
  if (cursor < text.length) {
    nodes.push(<React.Fragment key={`t-end`}>{text.slice(cursor)}</React.Fragment>);
  }
  return nodes;
}

export function SourceReaderSection() {
  const [realmId, setRealmId] = useState<"zizai" | "yuyu" | "qingwei">("zizai");
  const [showNotes, setShowNotes] = useState<boolean>(true);
  const [selectedAnnId, setSelectedAnnId] = useState<string>("z5");

  const doc = SOURCE_DOCS.find((d) => d.id === realmId) ?? SOURCE_DOCS[0];
  const allAnns = Object.values(doc.annotations);
  const activeAnn =
    doc.annotations[selectedAnnId] ?? allAnns[0];

  const handleRealmChange = (id: "zizai" | "yuyu" | "qingwei") => {
    setRealmId(id);
    const nextDoc = SOURCE_DOCS.find((d) => d.id === id) ?? SOURCE_DOCS[0];
    const firstKey = Object.keys(nextDoc.annotations)[0];
    if (firstKey) setSelectedAnnId(firstKey);
  };

  return (
    <section
      id="sec-source"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 bg-[var(--paper)] border-t border-[var(--rule)]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="chapter-rule mb-3">
          <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--qingwei)]">
            卷七 · 原典全文对读批注
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              三清全文逐字存录与朱批
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
              完整保留所给三篇设定原文，一字不改。点击带色底线的关键句，即可在侧栏展开对应的集合论公式与典籍批注。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex border border-[var(--rule-strong)] bg-[var(--paper-soft)]" role="tablist">
              {SOURCE_DOCS.map((d) => {
                const active = d.id === realmId;
                return (
                  <button
                    key={d.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleRealmChange(d.id)}
                    className="px-3.5 py-2 font-ui text-xs font-semibold cursor-pointer transition-colors border-r last:border-r-0 border-[var(--rule-strong)]"
                    style={{
                      backgroundColor: active ? d.color : "transparent",
                      color: active ? "#faf7f0" : "var(--ink-secondary)",
                    }}
                  >
                    {d.title}（{Object.keys(d.annotations).length} 注）
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              aria-pressed={showNotes}
              className={`px-3 py-2 font-ui text-xs border cursor-pointer transition-colors ${
                showNotes
                  ? "bg-[var(--cinnabar-soft)] border-[var(--cinnabar)] text-[var(--cinnabar)] font-semibold"
                  : "bg-[var(--paper-soft)] border-[var(--rule-strong)] text-[var(--ink-secondary)]"
              }`}
            >
              {showNotes ? "隐去朱批（素本）" : "显示朱批底线"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 左：原文存录卷 */}
          <div className="lg:col-span-7 song-frame p-5 sm:p-8" data-source-doc={doc.id}>
            <div
              className="flex items-center justify-between pb-4 mb-5 border-b"
              style={{ borderColor: doc.color }}
            >
              <div>
                <span className="font-ui text-xs font-semibold" style={{ color: doc.color }}>
                  原典逐字存录
                </span>
                <h3 className="text-2xl font-bold mt-0.5">{doc.title}</h3>
              </div>
              <span className="font-ui text-xs text-[var(--ink-muted)]">{doc.deity}</span>
            </div>

            <div className="space-y-3 text-[15px] leading-[1.9] text-[var(--ink)]">
              {doc.paragraphs.map((p, idx) => {
                const content = renderAnnotatedText(
                  p.text,
                  p.annotationIds,
                  doc,
                  showNotes,
                  activeAnn?.id ?? null,
                  (ann) => setSelectedAnnId(ann.id)
                );

                if (p.kind === "h2") {
                  return (
                    <h4
                      key={idx}
                      className="text-lg font-bold pt-4 pb-1 border-b border-[var(--rule)]"
                      style={{ color: doc.color }}
                    >
                      {content}
                    </h4>
                  );
                }
                if (p.kind === "h3") {
                  return (
                    <h5 key={idx} className="text-[15px] font-bold pt-2 text-[var(--ink)]">
                      {content}
                    </h5>
                  );
                }
                if (p.kind === "quote") {
                  return (
                    <blockquote
                      key={idx}
                      className="pl-3.5 py-1.5 border-l-2 bg-[var(--paper)] font-editorial text-[15px]"
                      style={{ borderColor: doc.color }}
                    >
                      {content}
                    </blockquote>
                  );
                }
                if (p.kind === "poem") {
                  return (
                    <p
                      key={idx}
                      className="text-center font-editorial text-base font-bold tracking-[0.14em] py-0.5"
                      style={{ color: doc.color }}
                    >
                      {content}
                    </p>
                  );
                }
                if (p.kind === "meta") {
                  return (
                    <p key={idx} className="font-ui text-xs text-[var(--ink-muted)] break-all">
                      {content}
                    </p>
                  );
                }
                return <p key={idx}>{content}</p>;
              })}
            </div>
          </div>

          {/* 右：粘性朱批栏 */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
            {activeAnn && (
              <div
                className="song-frame p-5"
                style={{ borderColor: doc.color }}
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--rule)]">
                  <span
                    className="font-ui text-xs font-bold px-2 py-0.5 text-[#faf7f0]"
                    style={{ backgroundColor: doc.color }}
                  >
                    <RichText text={activeAnn.tag} />
                  </span>
                  <span className="font-ui text-xs text-[var(--ink-muted)]">
                    当前选中朱批
                  </span>
                </div>

                <blockquote className="mt-3 pl-3 border-l-2 border-[var(--cinnabar)] font-editorial text-sm text-[var(--ink)] leading-relaxed">
                  「{activeAnn.target}」
                </blockquote>

                {activeAnn.math && (
                  <div className="mt-3">
                    <Formula
                      block
                      code={activeAnn.math}
                      className="bg-[var(--paper)] border border-[var(--rule)] text-[var(--ink)] font-semibold"
                    />
                  </div>
                )}

                <p className="mt-3 font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                  <RichText text={activeAnn.comment} />
                </p>
              </div>
            )}

            {/* 本篇全部批注索引 */}
            <div className="bg-[var(--paper-soft)] border border-[var(--rule)] p-4">
              <div className="font-ui text-xs font-semibold text-[var(--ink-muted)] mb-2.5">
                {doc.title} · 全部朱批索引（{allAnns.length} 条）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {allAnns.map((ann) => {
                  const isSel = activeAnn?.id === ann.id;
                  return (
                    <button
                      key={ann.id}
                      type="button"
                      onClick={() => setSelectedAnnId(ann.id)}
                      className="px-2.5 py-1.5 font-ui text-xs border cursor-pointer transition-colors"
                      style={{
                        backgroundColor: isSel ? doc.color : "var(--paper)",
                        color: isSel ? "#faf7f0" : "var(--ink-secondary)",
                        borderColor: isSel ? doc.color : "var(--rule)",
                      }}
                    >
                      <RichText text={ann.tag} />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
