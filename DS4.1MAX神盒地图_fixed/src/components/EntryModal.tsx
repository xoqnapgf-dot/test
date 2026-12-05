import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, X } from "lucide-react";
import { entries, images, type WorldEntry } from "../data/world";
import { Glyph, variantForCategory } from "./Primitives";

export function EntryModal({
  entry,
  onClose,
  onSelect,
}: {
  entry: WorldEntry | null;
  onClose: () => void;
  onSelect: (entry: WorldEntry) => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!entry) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [entry, onClose]);

  if (!entry) return null;

  const related = entry.related
    .map((id) => entries.find((item) => item.id === id))
    .filter((item): item is WorldEntry => Boolean(item));
  const cover = images[entry.cover ?? "void"];
  const index = entries.findIndex((item) => item.id === entry.id);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-modal-title"
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="关闭档案"
          ref={closeRef}
        >
          <X size={16} />
        </button>

        <div className="modal-hero">
          <img src={cover} alt="" loading="lazy" decoding="async" />
          <div className="modal-hero-content">
            <div className="eyebrow">
              {entry.chapter} · {entry.category} · A—{String(entry.order).padStart(2, "0")}
            </div>
            <h2 id="entry-modal-title">{entry.name}</h2>
            <div className="latin">{entry.latin}</div>
          </div>
        </div>

        <div className="modal-body">
          <div className="modal-copy">
            <div className="modal-label">编者按 / EDITORIAL</div>
            <p>{entry.summary}</p>
            {entry.editorial.map((paragraph) => (
              <p key={paragraph.slice(0, 20)}>{paragraph}</p>
            ))}
            <div className="modal-note">
              这段文字是本档案为了导航而写的释义，不是原文。原文使用的术语、层级与强度判断，请以上方「原文摘录」与文末链接为准。
            </div>
            <div className="modal-tags">
              {entry.tags.map((tag) => (
                <span className="detail-tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="modal-side">
            <div className="modal-label">原文摘录 / VERBATIM</div>
            <blockquote className="modal-quote">「{entry.quote}」</blockquote>
            <div className="modal-quote-source">{entry.chapter} · {entry.name}</div>
            <div
              className="mt-5 flex items-center gap-3 border-t border-[rgba(200,190,163,0.12)] pt-4"
              aria-hidden="true"
            >
              <Glyph
                variant={entry.map?.glyph ?? variantForCategory(entry.category)}
                className="h-9 w-9 text-[rgba(200,169,110,0.55)]"
              />
              <span className="font-latin text-[10px] tracking-[0.18em] text-[rgba(200,169,110,0.4)]">
                {String(index + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
              </span>
            </div>
            {related.length > 0 && (
              <div className="modal-related">
                <h4>相邻档案</h4>
                {related.map((item) => (
                  <button key={item.id} type="button" onClick={() => onSelect(item)}>
                    {item.name}
                    <span className="float-right opacity-50">
                      {String(item.order).padStart(2, "0")}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <a
              href="#archive"
              onClick={onClose}
              className="mt-5 inline-flex items-center gap-1.5 border-b border-[rgba(200,169,110,0.22)] pb-0.5 text-[10px] tracking-[0.09em] text-[rgba(200,169,110,0.7)]"
            >
              回到概念档案 <ExternalLink size={11} />
            </a>
          </div>
        </div>

        <div className="modal-footer">
          <span>SOURCE: 《旧神盒世界》 · 原文摘录已逐字核对</span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn !min-h-8 !px-3"
              onClick={() => onSelect(entries[(index - 1 + entries.length) % entries.length])}
              aria-label="上一个档案条目"
            >
              <ArrowLeft size={12} /> 上一条
            </button>
            <button
              type="button"
              className="btn !min-h-8 !px-3"
              onClick={() => onSelect(entries[(index + 1) % entries.length])}
              aria-label="下一个档案条目"
            >
              下一条 <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
