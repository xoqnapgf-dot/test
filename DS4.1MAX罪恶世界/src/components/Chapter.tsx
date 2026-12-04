import { useMemo } from "react";
import { chapters, type Chapter as ChapterType } from "@/data/cases";
import { chapterMeta, parts, evidence } from "@/data/dossier";
import { useDossier } from "@/lib/store";
import { Icon } from "./Icon";

const isPartStart = (id: string) => ["ch-01", "ch-05", "ch-10", "ch-15"].includes(id);

const chineseLabel: Record<number, string> = {
  1: "第一章",
  2: "第二章",
  3: "第三章",
  4: "第四章",
  5: "第五章",
  6: "第六章",
  7: "第七章",
  8: "第八章",
  9: "第九章",
  10: "第十章",
  11: "第十一章",
  12: "第十二章",
  13: "第十三章",
  14: "第十四章",
  15: "第十五章",
  16: "第十六章",
  17: "第十七章",
};

export function Chapter({ chapter }: { chapter: ChapterType }) {
  const {
    settings,
    target,
    bookmarks,
    notes,
    toggleBookmark,
    openLightbox,
    setPanel,
    notify,
  } = useDossier();
  const meta = chapterMeta[chapter.id];
  const headings = useMemo(() => {
    if (chapter.kind === "interlude") {
      return {
        overline: "INTERLUDE",
        label: "幕间",
        title: chapter.short,
      };
    }
    return {
      overline:
        chapter.kind === "prologue"
          ? "PROLOGUE"
          : chapter.kind === "epilogue"
            ? "EPILOGUE"
            : `CHAPTER ${String(chapter.num).padStart(2, "0")}`,
      label:
        chapter.kind === "prologue"
          ? "序章"
          : chapter.kind === "epilogue"
            ? "尾声"
            : chineseLabel[chapter.num ?? 0],
      title: chapter.short,
    };
  }, [chapter]);

  const part = chapter.part > 0 ? parts[chapter.part - 1] : null;
  const notesWithIndex = useMemo(
    () =>
      (meta?.notes ?? []).map((note) => {
        const index = chapter.paragraphs.findIndex((p) => p.includes(note.match));
        return { ...note, index };
      }),
    [chapter, meta],
  );

  const notesHere = notes.filter((n) => n.chapterId === chapter.id);
  const bookmarked = bookmarks.some((b) => b.chapterId === chapter.id);
  const plateEvidence = meta?.image ? evidence.find((e) => e.image === meta.image) : undefined;
  const index = chapters.findIndex((c) => c.id === chapter.id);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify("原文已复制");
    } catch {
      notify("当前环境不允许写入剪贴板");
    }
  };

  return (
    <article
      className={`chapter-sheet ${chapter.kind === "interlude" ? "interlude-sheet" : ""}`}
      aria-labelledby={`chapter-${chapter.id}`}
    >
      <div className="sheet-bound-edge" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="sheet-clip" aria-hidden="true">
        <i />
      </div>
      <div className="sheet-header">
        <span>渡州 · 青少年案件卷宗</span>
        <span className="sheet-header-center">ORIGINAL MANUSCRIPT</span>
        <span>档号 DZ—016—008</span>
      </div>

      {part && isPartStart(chapter.id) && (
        <header className="part-opener">
          <div className="part-opener-top">
            <span>{part.kicker}</span>
            <em>{part.latin}</em>
            <b>0{part.number}</b>
          </div>
          <h2>{part.title}</h2>
          <div className="part-opener-bottom">
            <p>{part.note}</p>
            <span>{part.subtitle}</span>
          </div>
        </header>
      )}

      {meta?.image && (
        <figure className="chapter-plate">
          <div className="chapter-plate-image">
            <img src={`./images/${meta.image}.jpg`} alt={meta.imageAlt ?? ""} />
            <span className="plate-scrim" />
            <span className="plate-code">{headings.overline}</span>
            <button
              type="button"
              className="plate-open"
              onClick={() => {
                if (plateEvidence) openLightbox(plateEvidence);
                else setPanel("dossier");
              }}
              aria-label="在卷宗中查看这张图像"
            >
              <Icon name="expand" size={15} />
              <span>查看卷证</span>
            </button>
          </div>
          <figcaption>
            <span>{meta.imageCaption}</span>
            <em>{String(index + 1).padStart(2, "0")} / {chapters.length}</em>
          </figcaption>
        </figure>
      )}

      <header className="chapter-heading" id={`chapter-${chapter.id}`}>
        <div className="chapter-index-row">
          <span className="chapter-overline">{headings.overline}</span>
          <span className="chapter-hairline" />
          <span className="chapter-file">卷内第 {String(index + 1).padStart(2, "0")} 篇</span>
        </div>
        <div className="chapter-title-row">
          <span className="chapter-vertical" aria-hidden="true">
            {headings.label}
          </span>
          <h1>{headings.title}</h1>
        </div>
        <div className="chapter-meta">
          <span>
            <Icon name="clock" size={13} />
            {meta.date}
          </span>
          <span>
            <Icon name="pin" size={13} />
            {meta.place}
          </span>
          <span>
            <Icon name="type" size={13} />
            {chapter.chars.toLocaleString("en-US")} 字
          </span>
        </div>
        <blockquote className="chapter-epigraph">
          <Icon name="quote" size={16} />
          <p>{meta.epigraph}</p>
        </blockquote>
      </header>

      <div className="chapter-body" data-chapter-body>
        {chapter.paragraphs.map((paragraph, pIndex) => {
          const marginal = notesWithIndex.filter((n) => n.index === pIndex);
          const saved = notesHere.filter((n) => n.index === pIndex);
          const isTarget = target?.chapterId === chapter.id && target.index === pIndex;
          const isLead = pIndex === 0;
          const isDialogue = paragraph.startsWith("“") && paragraph.indexOf("”") > 0;
          return (
            <div className="paragraph-unit" key={pIndex}>
              <p
                className={[
                  "book-para",
                  isLead ? "is-lead" : "",
                  isDialogue ? "is-dialogue" : "",
                  isTarget ? "is-target" : "",
                ].join(" ")}
                data-p={pIndex}
                id={`p-${chapter.id}-${pIndex}`}
              >
                {paragraph}
                {isTarget && (
                  <button
                    type="button"
                    className="copy-inline"
                    onClick={() => void copy(paragraph)}
                    aria-label="复制这一段"
                  >
                    <Icon name="copy" size={12} />
                  </button>
                )}
              </p>
              {settings.annotations &&
                marginal.map((note) => (
                  <aside className="margin-note" key={`${note.mark}-${pIndex}`}>
                    <span className="note-thread" aria-hidden="true" />
                    <div className="note-paper">
                      <span className="note-hand">{note.mark}</span>
                      <p>{note.note}</p>
                      <em>页边批注 · 编者</em>
                    </div>
                  </aside>
                ))}
              {saved.map((note) => (
                <aside className="margin-note reader-note" key={note.id}>
                  <span className="note-thread" aria-hidden="true" />
                  <div className="note-paper">
                    <span className="note-hand">我的批注</span>
                    <p>{note.body}</p>
                    <em>
                      {new Date(note.createdAt).toLocaleDateString("zh-CN")} · 私人批注
                    </em>
                  </div>
                </aside>
              ))}
            </div>
          );
        })}
      </div>

      <footer className="chapter-end">
        <div className="end-rule">
          <span />
          <i>本章终</i>
          <span />
        </div>
        <div className="chapter-end-meta">
          <button
            className={`end-bookmark${bookmarked ? " is-on" : ""}`}
            onClick={() => {
              const idx = Math.max(0, chapter.paragraphs.length - 1);
              toggleBookmark({ chapterId: chapter.id, index: idx, quote: chapter.paragraphs[idx] });
            }}
          >
            <Icon name={bookmarked ? "bookmarkFill" : "bookmark"} size={14} />
            {bookmarked ? "本章已夹书签" : "夹一枚书签"}
          </button>
          <span>
            {(chapter.chars / 400).toFixed(0)} 分钟 · 阅读至此
          </span>
          <button className="end-note" onClick={() => setPanel("notes")}>
            <Icon name="note" size={14} />
            {notesHere.length ? `${notesHere.length} 条批注` : "写下批注"}
          </button>
        </div>
        <div className="chapter-stamp" aria-hidden="true">
          <span>阅</span>
          <em>{chapter.id.toUpperCase()}</em>
        </div>
      </footer>
    </article>
  );
}
