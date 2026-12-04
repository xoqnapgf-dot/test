import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { chapters, bookMeta } from "@/data/cases";
import {
  chapterMeta,
  parts,
  evidence,
  people,
  timeline,
  isUnlocked,
  legalNote,
  readerNotes,
} from "@/data/dossier";
import { useDossier } from "@/lib/store";
import { Icon } from "./Icon";

type Side = "left" | "right" | "search";

function PanelShell({
  side,
  title,
  kicker,
  onClose,
  children,
  className = "",
}: {
  side: Side;
  title: string;
  kicker: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={`panel-layer panel-layer-${side}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.aside
        className={`panel panel-${side} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={
          side === "search"
            ? { opacity: 0, y: -24, scale: 0.985 }
            : { x: side === "left" ? "-100%" : "100%" }
        }
        animate={side === "search" ? { opacity: 1, y: 0, scale: 1 } : { x: 0 }}
        exit={
          side === "search"
            ? { opacity: 0, y: -16, scale: 0.99 }
            : { x: side === "left" ? "-100%" : "100%" }
        }
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="panel-header">
          <div>
            <span className="panel-kicker">{kicker}</span>
            <h2>{title}</h2>
          </div>
          <button className="panel-close" onClick={onClose} aria-label="关闭面板">
            <Icon name="close" size={18} />
          </button>
        </header>
        {children}
      </motion.aside>
    </motion.div>
  );
}

function ContentsPanel() {
  const { setPanel, openChapter, progress, currentId, bookmarks, notes, overallProgress } = useDossier();
  const [partFilter, setPartFilter] = useState<number | null>(null);
  const visibleParts = partFilter ? parts.filter((p) => p.number === partFilter) : parts;
  return (
    <PanelShell side="left" title="卷宗目录" kicker="CONTENTS / 全本索引" onClose={() => setPanel(null)}>
      <div className="contents-summary">
        <div className="contents-cover-mini">
          <img src="./images/cover.jpg" alt="" />
          <span>卷 I</span>
        </div>
        <div>
          <span className="tiny-type">长篇悬疑推理 · 高松灯</span>
          <h3>罪恶世界 <em>/ 第八瓶水</em></h3>
          <p>全本 {bookMeta.totalChars.toLocaleString("en-US")} 字 · {chapters.length} 节 · 原文无删节</p>
          <div className="summary-progress">
            <span><i style={{ width: `${overallProgress}%` }} /></span>
            <b>{overallProgress}%</b>
          </div>
        </div>
      </div>
      <button className="contents-search" onClick={() => setPanel("search")}>
        <Icon name="search" size={16} />
        <span>在 86,280 字里找一句话</span>
        <kbd>/</kbd>
      </button>
      <div className="part-filter" role="group" aria-label="按部筛选">
        <button className={partFilter === null ? "is-active" : ""} onClick={() => setPartFilter(null)}>
          全部
        </button>
        {parts.map((p) => (
          <button
            key={p.number}
            className={partFilter === p.number ? "is-active" : ""}
            onClick={() => setPartFilter(p.number)}
          >
            0{p.number} · {p.title}
          </button>
        ))}
      </div>
      <div className="contents-list">
        <div className="contents-volume-line">
          <span>卷前</span>
          <button
            className={`contents-row ${currentId === "prologue" ? "is-current" : ""}`}
            onClick={() => openChapter("prologue")}
          >
            <span className="contents-row-index">序</span>
            <span className="contents-row-text">
              <b>橡皮</b>
              <em>二〇二六 · 雨夜 / 十年后的快递</em>
            </span>
            {(progress.prologue ?? 0) >= 92 && <Icon name="check" size={13} />}
          </button>
        </div>
        {visibleParts.map((p) => (
          <section className="contents-part" key={p.number}>
            <header>
              <span className="part-number">0{p.number}</span>
              <div>
                <span>{p.kicker}</span>
                <h4>{p.title}</h4>
              </div>
              <em>{p.latin}</em>
            </header>
            <p className="contents-part-note">{p.note}</p>
            {chapters
              .filter((c) => c.part === p.number && c.kind !== "epilogue")
              .map((c) => {
                const read = (progress[c.id] ?? 0) >= 92;
                return (
                  <button
                    key={c.id}
                    className={`contents-row ${c.id === currentId ? "is-current" : ""}`}
                    onClick={() => openChapter(c.id)}
                  >
                    <span className="contents-row-index">
                      {c.kind === "interlude" ? "间" : String(c.num).padStart(2, "0")}
                    </span>
                    <span className="contents-row-text">
                      <b>
                        {c.kind === "interlude" ? c.short : c.short}
                      </b>
                      <em>{chapterMeta[c.id].teaser}</em>
                    </span>
                    <span className="contents-row-right">
                      {c.id === currentId ? <i className="reading-pip" /> : read ? <Icon name="check" size={13} /> : null}
                      <span className="row-percent">{progress[c.id] ?? 0}%</span>
                    </span>
                  </button>
                );
              })}
          </section>
        ))}
        <section className="contents-part contents-final">
          <header>
            <span className="part-number">终</span>
            <div>
              <span>尾声</span>
              <h4>吉苑路十七号</h4>
            </div>
            <em>EPILOGUE</em>
          </header>
          <button
            className={`contents-row ${currentId === "epilogue" ? "is-current" : ""}`}
            onClick={() => openChapter("epilogue")}
          >
            <span className="contents-row-index">尾</span>
            <span className="contents-row-text">
              <b>十年后的儿童节</b>
              <em>{chapterMeta.epilogue.teaser}</em>
            </span>
            {(progress.epilogue ?? 0) >= 92 && <Icon name="check" size={13} />}
          </button>
        </section>
      </div>
      <footer className="panel-footer">
        <button onClick={() => setPanel("notes")}>
          <Icon name="note" size={15} />
          {bookmarks.length + notes.length > 0
            ? `${bookmarks.length} 枚书签 · ${notes.length} 条批注`
            : "尚无书签与批注"}
        </button>
        <button onClick={() => setPanel("about")}>关于本卷 <Icon name="arrowUpRight" size={13} /></button>
      </footer>
    </PanelShell>
  );
}

interface SearchHit {
  chapterId: string;
  chapterTitle: string;
  index: number;
  text: string;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const at = text.toLowerCase().indexOf(q.toLowerCase());
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

function snippet(text: string, query: string) {
  const at = text.toLowerCase().indexOf(query.toLowerCase());
  if (at < 0) return text.slice(0, 100);
  const start = Math.max(0, at - 34);
  const end = Math.min(text.length, at + query.length + 66);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

const SEARCH_SUGGESTIONS = ["橡皮", "草帽", "八瓶水", "六月二日", "鸭子", "十三岁", "五点五十八分"];

function SearchPanel() {
  const { setPanel, openChapter, currentId } = useDossier();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"all" | "current">("all");
  const deferred = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const index = useMemo<SearchHit[]>(() => {
    const list: SearchHit[] = [];
    chapters.forEach((c) => {
      c.paragraphs.forEach((p, i) => {
        list.push({ chapterId: c.id, chapterTitle: c.title, index: i, text: p });
      });
    });
    return list;
  }, []);

  const results = useMemo(() => {
    const q = deferred.trim();
    if (q.length < 1) return [];
    return index
      .filter((item) => scope === "all" || item.chapterId === currentId)
      .filter((item) => item.text.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 45);
  }, [deferred, index, scope, currentId]);

  const total = useMemo(() => {
    const q = deferred.trim();
    if (!q) return 0;
    return index.filter((item) => item.text.toLowerCase().includes(q.toLowerCase())).length;
  }, [deferred, index]);

  const currentChapter = chapters.find((c) => c.id === currentId);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    const first = results[0];
    if (first) openChapter(first.chapterId, first.index);
  };

  return (
    <PanelShell side="search" title="全文检索" kicker="SEARCH / 原文字句" onClose={() => setPanel(null)} className="search-panel">
      <form className="search-form" onSubmit={submit} role="search">
        <Icon name="search" size={21} />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="输入一个人名、物证或你记得的半句话…"
          aria-label="检索全文"
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} aria-label="清空搜索">
            <Icon name="close" size={15} />
          </button>
        )}
        <kbd>ENTER</kbd>
      </form>
      <div className="search-scope-row">
        <div className="search-scope" role="group" aria-label="检索范围">
          <button className={scope === "all" ? "is-active" : ""} onClick={() => setScope("all")}>
            全卷
          </button>
          <button className={scope === "current" ? "is-active" : ""} onClick={() => setScope("current")}>
            当前篇
          </button>
        </div>
        <span>
          {query ? `${total} 处命中 · 显示前 45 条` : "原文完整索引 · 不区分大小写"}
        </span>
      </div>
      <div className="search-body">
        {!query.trim() && (
          <div className="search-idle">
            <span className="search-idle-mark">
              <Icon name="search" size={27} />
            </span>
            <b>从八瓶水开始查找</b>
            <p>检索覆盖全本正文。返回结果时，会直接落在对应的段落上。</p>
            <div className="suggestion-chips">
              {SEARCH_SUGGESTIONS.map((term) => (
                <button key={term} onClick={() => setQuery(term)}>
                  {term}
                </button>
              ))}
            </div>
            {currentChapter && (
              <p className="search-current">
                当前篇 · {currentChapter.title}（{currentChapter.paragraphs.length} 段）
              </p>
            )}
          </div>
        )}
        {query.trim() && results.length === 0 && (
          <div className="search-empty">
            <span>无</span>
            <b>卷内没有找到“{query.trim()}”</b>
            <p>试试更短的关键词，或换一个称呼。</p>
          </div>
        )}
        {results.length > 0 && (
          <ol className="search-results">
            {results.map((hit) => {
              const chapter = chapters.find((c) => c.id === hit.chapterId);
              return (
                <li key={`${hit.chapterId}-${hit.index}`}>
                  <button
                    onClick={() => {
                      openChapter(hit.chapterId, hit.index);
                    }}
                  >
                    <span className="result-loc">
                      <em>{String((chapter?.num ?? "") || "·").padStart(2, "0")}</em>
                      <span>{hit.chapterTitle}</span>
                      <i>第 {hit.index + 1} 段</i>
                    </span>
                    <p>
                      <Highlight text={snippet(hit.text, deferred.trim())} query={deferred.trim()} />
                    </p>
                    <Icon name="arrowUpRight" size={14} />
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <footer className="search-footer">
        <span><kbd>ESC</kbd> 关闭检索</span>
        <span>结果按原书顺序排列</span>
        <span>原文不改写、不替换</span>
      </footer>
    </PanelShell>
  );
}

function NotesPanel() {
  const { setPanel, bookmarks, notes, removeBookmark, removeNote, openChapter, notify } = useDossier();
  const [tab, setTab] = useState<"notes" | "bookmarks">("notes");
  const date = (stamp: number) =>
    new Date(stamp).toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" });
  const titleFor = (id: string) => chapters.find((c) => c.id === id)?.title ?? "卷前";

  return (
    <PanelShell side="right" title="书签与批注" kicker="MARGINALIA / 私人卷宗" onClose={() => setPanel(null)}>
      <div className="notes-summary">
        <div>
          <span>私人批注</span>
          <b>{notes.length.toString().padStart(2, "0")}</b>
        </div>
        <div>
          <span>夹入书签</span>
          <b>{bookmarks.length.toString().padStart(2, "0")}</b>
        </div>
        <p>这些内容只保存在你的浏览器里，不会随书上传。</p>
      </div>
      <div className="segmented wide">
        <button className={tab === "notes" ? "is-active" : ""} onClick={() => setTab("notes")}>
          <Icon name="note" size={14} /> 批注 {notes.length > 0 && <i>{notes.length}</i>}
        </button>
        <button className={tab === "bookmarks" ? "is-active" : ""} onClick={() => setTab("bookmarks")}>
          <Icon name="bookmark" size={14} /> 书签 {bookmarks.length > 0 && <i>{bookmarks.length}</i>}
        </button>
      </div>
      <div className="notes-scroll">
        {tab === "notes" && (
          <>
            {notes.length === 0 ? (
              <div className="empty-slip">
                <span className="empty-stamp">笺</span>
                <b>还没有写下一条批注</b>
                <p>回到正文，选中一句话，点击浮出的“批注”，就可以把想法留在页边。</p>
                <button
                  onClick={() => {
                    setPanel(null);
                    notify("在正文中选中一句话即可批注");
                  }}
                >
                  回到正文选句
                </button>
              </div>
            ) : (
              notes.map((note) => (
                <article className="saved-note" key={note.id}>
                  <header>
                    <button onClick={() => openChapter(note.chapterId, note.index)}>
                      {titleFor(note.chapterId)} · 第 {note.index + 1} 段
                    </button>
                    <span>{date(note.createdAt)}</span>
                  </header>
                  <blockquote>“{note.quote}”</blockquote>
                  <p>{note.body}</p>
                  <footer>
                    <span>私人批注</span>
                    <button
                      onClick={() => removeNote(note.id)}
                      aria-label="删除这条批注"
                      title="删除批注"
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </footer>
                </article>
              ))
            )}
          </>
        )}
        {tab === "bookmarks" && (
          <>
            {bookmarks.length === 0 ? (
              <div className="empty-slip">
                <span className="empty-stamp">签</span>
                <b>这一卷还没有书签</b>
                <p>在任意段落按下顶栏的书签图标，或直接使用快捷键 B，就会记住你停下的位置。</p>
                <button onClick={() => setPanel(null)}>继续阅读</button>
              </div>
            ) : (
              bookmarks.map((mark) => (
                <article className="saved-bookmark" key={mark.id}>
                  <span className="bookmark-ribbon" aria-hidden="true" />
                  <button
                    className="bookmark-main"
                    onClick={() => openChapter(mark.chapterId, mark.index)}
                  >
                    <span>{titleFor(mark.chapterId)}</span>
                    <b>第 {mark.index + 1} 段</b>
                    <q>{mark.quote || "当前位置"}</q>
                  </button>
                  <button
                    className="saved-delete"
                    onClick={() => removeBookmark(mark.id)}
                    aria-label="移除书签"
                  >
                    <Icon name="close" size={13} />
                  </button>
                </article>
              ))
            )}
          </>
        )}
      </div>
      <footer className="panel-footer">
        <span className="footer-note">关闭面板 · 继续原处阅读</span>
        <button onClick={() => setPanel(null)}>返回正文 <Icon name="right" size={13} /></button>
      </footer>
    </PanelShell>
  );
}

function ThemePreview({ theme }: { theme: "archive" | "night" | "evidence" }) {
  const labels = {
    archive: { name: "原卷", sub: "暖纸 / 深桌", tone: "#e9dec7", ink: "#3c3329" },
    night: { name: "夜读", sub: "墨纸 / 琥珀", tone: "#211c17", ink: "#cfb887" },
    evidence: { name: "证物室", sub: "冷灰 / 白灯", tone: "#e6e8e4", ink: "#343d3b" },
  } as const;
  const data = labels[theme];
  return (
    <span className="theme-preview" data-preview={theme}>
      <span className="preview-paper" style={{ background: data.tone, color: data.ink }}>
        <i />
        <i />
        <i />
        <b />
      </span>
      <span>
        <b>{data.name}</b>
        <em>{data.sub}</em>
      </span>
    </span>
  );
}

function SettingsPanel() {
  const {
    setPanel,
    settings,
    updateSettings,
    setFocus,
    ambient,
    toggleAmbient,
    progress,
    resetReading,
    overallProgress,
  } = useDossier();
  const [confirmReset, setConfirmReset] = useState(false);
  const readChapters = chapters.filter((c) => (progress[c.id] ?? 0) >= 92).length;
  const wordsRead = Math.round(
    chapters.reduce((sum, c) => sum + c.chars * Math.min(1, (progress[c.id] ?? 0) / 100), 0),
  );
  return (
    <PanelShell side="right" title="阅读设置" kicker="READING ROOM / 阅读环境" onClose={() => setPanel(null)}>
      <div className="settings-scroll">
        <section className="settings-block">
          <div className="settings-label">
            <span>纸张与灯光</span>
            <em>THEME</em>
          </div>
          <div className="theme-grid">
            {(["archive", "night", "evidence"] as const).map((theme) => (
              <button
                key={theme}
                className={settings.theme === theme ? "is-active" : ""}
                onClick={() => updateSettings({ theme })}
              >
                <ThemePreview theme={theme} />
                {settings.theme === theme && <Icon name="check" size={13} />}
              </button>
            ))}
          </div>
        </section>

        <section className="settings-block">
          <div className="settings-label">
            <span>字体</span>
            <em>TYPEFACE</em>
          </div>
          <div className="segmented wide">
            <button
              className={settings.font === "serif" ? "is-active" : ""}
              onClick={() => updateSettings({ font: "serif" })}
            >
              <span className="font-serif-sample">宋</span> 思源宋体
            </button>
            <button
              className={settings.font === "sans" ? "is-active" : ""}
              onClick={() => updateSettings({ font: "sans" })}
            >
              <span className="font-sans-sample">黑</span> 思源黑体
            </button>
          </div>
        </section>

        <section className="settings-block">
          <div className="settings-label">
            <span>字号</span>
            <em>{settings.fontSize} PX</em>
          </div>
          <div className="stepper">
            <button onClick={() => updateSettings({ fontSize: Math.max(16, settings.fontSize - 1) })} aria-label="减小字号">A−</button>
            <input
              type="range"
              min={16}
              max={25}
              step={1}
              value={settings.fontSize}
              onChange={(event) => updateSettings({ fontSize: Number(event.target.value) })}
              style={{ ["--fill" as string]: `${((settings.fontSize - 16) / 9) * 100}%` }}
              aria-label="正文字号"
            />
            <button onClick={() => updateSettings({ fontSize: Math.min(25, settings.fontSize + 1) })} aria-label="增大字号">A+</button>
          </div>
          <div className="font-demo" style={{ fontSize: `${Math.min(22, settings.fontSize)}px` }}>
            八瓶水在出货口里堆着，最上面一瓶卡在挡板上。
          </div>
        </section>

        <section className="settings-block">
          <div className="settings-label">
            <span>行距与版心</span>
            <em>MEASURE</em>
          </div>
          <div className="segmented">
            {[1.85, 2, 2.2].map((value) => (
              <button
                key={value}
                className={settings.leading === value ? "is-active" : ""}
                onClick={() => updateSettings({ leading: value })}
              >
                {value === 1.85 ? "收紧" : value === 2 ? "标准" : "舒展"}
              </button>
            ))}
          </div>
          <div className="segmented" style={{ marginTop: 8 }}>
            {[33, 37, 41].map((value) => (
              <button
                key={value}
                className={settings.measure === value ? "is-active" : ""}
                onClick={() => updateSettings({ measure: value })}
              >
                {value === 33 ? "窄版" : value === 37 ? "标准" : "宽版"}
              </button>
            ))}
          </div>
        </section>

        <section className="settings-block compact">
          <div className="settings-label">
            <span>阅读环境</span>
            <em>ATMOSPHERE</em>
          </div>
          <button
            className={`setting-toggle ${ambient ? "is-on" : ""}`}
            onClick={() => toggleAmbient()}
          >
            <span className="setting-icon"><Icon name={ambient ? "volume" : "volumeOff"} size={16} /></span>
            <span>
              <b>雨声环境音</b>
              <em>浏览器实时生成 · 不加载外部音频</em>
            </span>
            <i className="toggle-switch" />
          </button>
          <button
            className={`setting-toggle ${settings.motion ? "is-on" : ""}`}
            onClick={() => updateSettings({ motion: !settings.motion })}
          >
            <span className="setting-icon"><Icon name="contrast" size={16} /></span>
            <span>
              <b>界面动效</b>
              <em>启封、翻篇与浮层过渡</em>
            </span>
            <i className="toggle-switch" />
          </button>
          <button
            className={`setting-toggle ${settings.annotations ? "is-on" : ""}`}
            onClick={() => updateSettings({ annotations: !settings.annotations })}
          >
            <span className="setting-icon"><Icon name="note" size={16} /></span>
            <span>
              <b>页边批注</b>
              <em>显示编者标注的线索与校准</em>
            </span>
            <i className="toggle-switch" />
          </button>
          <button
            className="setting-toggle"
            onClick={() => {
              setFocus(true);
              setPanel(null);
            }}
          >
            <span className="setting-icon"><Icon name="focus" size={16} /></span>
            <span>
              <b>专注阅读</b>
              <em>隐藏索引与边栏，只留下纸页</em>
            </span>
            <i className="toggle-action">进入</i>
          </button>
        </section>

        <section className="settings-block">
          <div className="settings-label">
            <span>本机阅读记录</span>
            <em>LOCAL STATS</em>
          </div>
          <div className="stats-grid">
            <div><b>{overallProgress}%</b><span>全卷进度</span></div>
            <div><b>{readChapters}</b><span>已读完章节</span></div>
            <div><b>{wordsRead.toLocaleString("en-US")}</b><span>已阅字数</span></div>
          </div>
          <button
            className={`reset-button${confirmReset ? " is-confirm" : ""}`}
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                window.setTimeout(() => setConfirmReset(false), 5000);
                return;
              }
              resetReading();
              setConfirmReset(false);
            }}
          >
            <Icon name="trash" size={13} />
            {confirmReset ? "再次点击，确认清除全部进度与批注" : "恢复初始状态"}
          </button>
        </section>

        <section className="settings-block links">
          <button onClick={() => setPanel("about")}>
            <Icon name="book" size={15} />
            关于本卷与阅读说明
            <Icon name="arrowUpRight" size={13} />
          </button>
          <button onClick={() => setPanel("dossier")}>
            <Icon name="folder" size={15} />
            打开证物与人物卷宗
            <Icon name="arrowUpRight" size={13} />
          </button>
        </section>
        <p className="settings-fineprint">
          版面参数仅保存在本机。正文来自作者提供的原稿，阅读器不采集任何数据。
        </p>
      </div>
    </PanelShell>
  );
}

function DossierPanel() {
  const { setPanel, openLightbox, currentId } = useDossier();
  const [tab, setTab] = useState<"evidence" | "people" | "timeline">("evidence");
  const unlockedEvidence = evidence.filter((e) => isUnlocked(e.unlockAt, currentId ?? "prologue"));
  const lockedEvidence = evidence.length - unlockedEvidence.length;
  const unlockedPeople = people.filter((p) => isUnlocked(p.unlockAt, currentId ?? "prologue"));
  const lockedPeople = people.length - unlockedPeople.length;
  const unlockedTimeline = timeline.filter((event) => isUnlocked(event.unlockAt, currentId ?? "prologue"));
  const current = chapters.find((c) => c.id === currentId);
  return (
    <PanelShell side="right" title="卷宗档案" kicker="CASE FILE / 辅助阅读" onClose={() => setPanel(null)} className="dossier-panel">
      <div className="dossier-head">
        <div>
          <span>截止阅读位置</span>
          <b>{current?.title ?? "卷前"}</b>
        </div>
        <p>随卷解锁 · 不剧透后续</p>
      </div>
      <div className="dossier-tabs">
        <button className={tab === "evidence" ? "is-active" : ""} onClick={() => setTab("evidence")}>
          卷证 <i>{unlockedEvidence.length}</i>
        </button>
        <button className={tab === "people" ? "is-active" : ""} onClick={() => setTab("people")}>
          人物 <i>{unlockedPeople.length}</i>
        </button>
        <button className={tab === "timeline" ? "is-active" : ""} onClick={() => setTab("timeline")}>
          时间线 <i>{unlockedTimeline.length}</i>
        </button>
      </div>
      <div className="dossier-scroll">
        {tab === "evidence" && (
          <>
            <div className="dossier-intro">
              <span className="dossier-seal">证</span>
              <p>
                所有影像均为依据小说文字制作的文学概念图，不是真实案件照片。点开可查看完整记录。
              </p>
            </div>
            <div className="evidence-list">
              {unlockedEvidence.map((item) => (
                <button className="evidence-card" key={item.id} onClick={() => openLightbox(item)}>
                  {item.image ? (
                    <span className="evidence-thumb">
                      <img src={`./images/${item.image}.jpg`} alt={item.imageAlt ?? ""} loading="lazy" />
                      <em>{item.code}</em>
                    </span>
                  ) : (
                    <span className="evidence-thumb evidence-doc">
                      <Icon name="note" size={24} />
                      <em>{item.code}</em>
                    </span>
                  )}
                  <span className="evidence-card-copy">
                    <span className="evidence-kind">{item.kind} / {item.latin}</span>
                    <b>{item.title}</b>
                    <em>{item.note}</em>
                    <span className="evidence-open">查看卷证 <Icon name="arrowUpRight" size={12} /></span>
                  </span>
                </button>
              ))}
            </div>
            {lockedEvidence > 0 && (
              <div className="locked-file">
                <Icon name="lock" size={15} />
                <div>
                  <b>另有 {lockedEvidence} 件材料密封</b>
                  <p>继续阅读，相关章节抵达后自动启封。</p>
                </div>
              </div>
            )}
          </>
        )}
        {tab === "people" && (
          <>
            <div className="dossier-intro">
              <span className="dossier-seal">人</span>
              <p>人物档案按原文信息整理。被遮挡的条目会在你读到相应章节后启封。</p>
            </div>
            <div className="people-grid">
              {unlockedPeople.map((person) => (
                <details className="person-card" key={person.id}>
                  <summary>
                    <span className="person-monogram" style={{ color: person.ink, borderColor: `${person.ink}55` }}>
                      {person.initials}
                    </span>
                    <span>
                      <b>{person.name}</b>
                      <em>{person.role}</em>
                    </span>
                    <Icon name="down" size={14} />
                  </summary>
                  <p className="person-summary">{person.summary}</p>
                  <p className="person-detail">{person.detail}</p>
                  <dl>
                    {person.file.map(([key, value]) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ))}
              {lockedPeople > 0 && (
                <div className="locked-file">
                  <Icon name="lock" size={15} />
                  <div>
                    <b>{lockedPeople} 份人物档案处于密封状态</b>
                    <p>随阅读进度解锁。</p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
        {tab === "timeline" && (
          <>
            <div className="dossier-intro">
              <span className="dossier-seal">时</span>
              <p>以原文明确写出的日期与时刻为准。十年间与十年后的记录分别标出。</p>
            </div>
            <ol className="timeline">
              {unlockedTimeline.map((event, i) => (
                <li key={`${event.stamp}-${event.title}`} className={event.tone === "red" ? "is-red" : ""}>
                  <span className="timeline-dot" />
                  <div className="timeline-head">
                    <b>{event.stamp}</b>
                    <em>{event.time}</em>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h4>{event.title}</h4>
                  <p>{event.detail}</p>
                </li>
              ))}
            </ol>
            {unlockedTimeline.length < timeline.length && (
              <div className="locked-file">
                <Icon name="lock" size={15} />
                <div>
                  <b>{timeline.length - unlockedTimeline.length} 条后续记录尚未启封</b>
                  <p>读到相应段落，时间线会自动补全。</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <footer className="panel-footer">
        <span className="footer-note">文学卷宗 · 非真实案件</span>
        <button onClick={() => setPanel(null)}>返回正文 <Icon name="right" size={13} /></button>
      </footer>
    </PanelShell>
  );
}

export function AboutPanel() {
  const { panel, setPanel, openChapter, currentId } = useDossier();
  useEffect(() => {
    if (panel !== "about") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setPanel(null);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onEsc);
    };
  }, [panel, setPanel]);
  return (
    <AnimatePresence>
      {panel === "about" && (
        <motion.div
          className="about-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPanel(null);
          }}
        >
          <motion.div
            className="about-card"
            role="dialog"
            aria-modal="true"
            aria-label="关于本卷"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="about-close" onClick={() => setPanel(null)} aria-label="关闭说明">
              <Icon name="close" size={18} />
            </button>
            <header className="about-header">
              <span className="about-kicker">ABOUT THIS DOSSIER</span>
              <h2>一份电子卷宗，<br />一本没有删节的小说。</h2>
              <p>罪恶世界 · 第一卷《第八瓶水》</p>
            </header>
            <div className="about-grid">
              <section>
                <h3>关于正文</h3>
                <p>{readerNotes.preface}</p>
                <p>{readerNotes.fiction}</p>
                <div className="about-ledger">
                  <span>作者 <b>{bookMeta.author}</b></span>
                  <span>正文 <b>{bookMeta.totalChars.toLocaleString("en-US")} 字</b></span>
                  <span>结构 <b>{chapters.length} 节</b></span>
                  <span>初版 <b>卷宗阅读版</b></span>
                </div>
              </section>
              <section>
                <h3>如何阅读</h3>
                <ul className="about-list">
                  <li><b>选中正文任意一句</b><span>可以写私人批注，或复制原文摘录。</span></li>
                  <li><b>顶栏书签 / B 键</b><span>记住视线停在的段落，随时回到这里。</span></li>
                  <li><b>卷证夹</b><span>物证、人物与时间线会随阅读进度解锁。</span></li>
                  <li><b>专注模式 / F 键</b><span>收起索引与边栏，回到只有纸页的状态。</span></li>
                  <li><b>主题按键 T</b><span>原卷、夜读、证物室三种纸面。</span></li>
                </ul>
              </section>
              <section>
                <h3>页边批注</h3>
                <p>
                  正文中的朱红色小字为编者页边批注，用来提醒时间、物件与原文中的细节；
                  它们不是小说原文，也不会改变情节。你写下的批注为另一颜色，只保存在本机。
                </p>
                <div className="about-note-demo">
                  <span className="note-hand">校准</span>
                  <p>要紧的不是鸭子，是那顶一笔也没有少的草帽。</p>
                  <em>页边批注 · 编者</em>
                </div>
              </section>
              <section>
                <h3>卷末说明</h3>
                <p>{legalNote.body}</p>
                <h4 className="about-subtitle">制作</h4>
                <p>
                  阅读器、版面与卷宗信息均由本项目制作。影像为本地生成的文学概念图，
                  不引用外部图库；字体（思源宋体、思源黑体、马善政毛笔体、Special Elite、Cormorant Garamond）
                  均以本地文件随包提供。没有网络连接时，仍可完整阅读。
                </p>
              </section>
            </div>
            <footer className="about-footer">
              <span className="about-seal" aria-hidden="true">档</span>
              <div>
                <b>DZ—016—008 · 全本阅读版</b>
                <span>本地阅读 · 不上传 · 不追踪</span>
              </div>
              <div className="about-actions">
                {currentId && (
                  <button onClick={() => setPanel(null)}>
                    继续阅读 <Icon name="right" size={14} />
                  </button>
                )}
                <button
                  onClick={() => {
                    openChapter("prologue");
                  }}
                >
                  从头启封
                </button>
              </div>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function EvidenceLightbox() {
  const { lightbox, openLightbox } = useDossier();
  useEffect(() => {
    if (!lightbox) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopImmediatePropagation();
      event.preventDefault();
      openLightbox(null);
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [lightbox, openLightbox]);
  return (
    <AnimatePresence>
      {lightbox && (
        <motion.div
          className="lightbox-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) openLightbox(null);
          }}
        >
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`卷证：${lightbox.title}`}
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="lightbox-close" onClick={() => openLightbox(null)} aria-label="关闭卷证">
              <Icon name="close" size={18} />
            </button>
            <div className="lightbox-visual">
              {lightbox.image ? (
                <img src={`./images/${lightbox.image}.jpg`} alt={lightbox.imageAlt ?? ""} />
              ) : (
                <div className="lightbox-document">
                  <span>{lightbox.code}</span>
                  <h3>{lightbox.title}</h3>
                  <p>{lightbox.note}</p>
                  <div className="document-cross" aria-hidden="true">
                    <i />
                    <b />
                  </div>
                </div>
              )}
              <div className="lightbox-stamp">{lightbox.kind}</div>
              <span className="lightbox-code">{lightbox.code} / CASE FILE 008</span>
            </div>
            <div className="lightbox-info">
              <span className="lightbox-kicker">{lightbox.latin} · 卷证记录</span>
              <h2>{lightbox.title}</h2>
              {lightbox.quote && <blockquote>“{lightbox.quote}”</blockquote>}
              <p className="lightbox-note">{lightbox.note}</p>
              <dl>
                {lightbox.meta.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="lightbox-caption">{lightbox.caption}</p>
              <p className="lightbox-disclaimer">
                本影像为小说文本的文学概念复原，并非真实案件照片，也不指向任何现实人物。
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Panels() {
  const { panel } = useDossier();
  return (
    <>
      <AnimatePresence>
        {panel === "contents" && <ContentsPanel key="contents" />}
        {panel === "search" && <SearchPanel key="search" />}
        {panel === "notes" && <NotesPanel key="notes" />}
        {panel === "settings" && <SettingsPanel key="settings" />}
        {panel === "dossier" && <DossierPanel key="dossier" />}
      </AnimatePresence>
      <EvidenceLightbox />
    </>
  );
}
