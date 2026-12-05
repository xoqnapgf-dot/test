import {
  Fragment,
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronRight,
  Download,
  Expand,
  List,
  Menu,
  Minus,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";
import Dust from "./components/Dust";
import Dialog from "./components/Dialog";
import NestedBoxes from "./components/NestedBoxes";
import Ascent from "./components/Ascent";
import { embeddedFontCss, illustration } from "./assets";
import {
  atlasGroups,
  chapterGroups,
  chapters,
  epigraph,
  noticeText,
  originalText,
} from "./content";

type Preferences = {
  theme: "dark" | "light";
  fontSize: number;
  serif: boolean;
  motion: boolean;
};
type SavedPlace = { chapterId: string; blockId: string; excerpt: string };
type Modal = "search" | "settings" | "notice" | "menu" | "contents" | null;

function readLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Private and file contexts may disable persistent storage. */
  }
}

function loadPreferences(): Preferences {
  const value = readLocal<Partial<Preferences>>("divinity-preferences-v1", {});
  return {
    theme: value.theme === "light" ? "light" : "dark",
    fontSize:
      typeof value.fontSize === "number" && Number.isFinite(value.fontSize)
        ? Math.max(16, Math.min(28, value.fontSize))
        : 18,
    serif: typeof value.serif === "boolean" ? value.serif : true,
    motion: typeof value.motion === "boolean" ? value.motion : true,
  };
}

function isPlace(value: unknown): value is SavedPlace {
  if (!value || typeof value !== "object") return false;
  const place = value as SavedPlace;
  return (
    typeof place.excerpt === "string" &&
    chapters.some(
      (chapter) =>
        chapter.id === place.chapterId &&
        chapter.blocks.some((block) => block.id === place.blockId),
    )
  );
}

function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className={`brand ${small ? "brand-small" : ""}`}>
      <svg
        className="brand-symbol"
        viewBox="0 0 44 48"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 2 41 13v22L22 46 3 35V13Z M3 13 22 24 41 13 M22 24v22 M12 18v12l10 6 10-6V18 M12 30l10-6 10 6 M22 2v12l-10 6 M22 14l10 6"
          stroke="currentColor"
          strokeWidth="1.1"
        />
      </svg>
      <span className="brand-type">
        <span>神盒世界</span>
        <span>DIVINITY BOX</span>
      </span>
    </span>
  );
}

function Diamond({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="10"
      height="10"
      viewBox="0 0 10 10"
      aria-hidden="true"
    >
      <path d="M5 0 10 5 5 10 0 5Z" fill="currentColor" />
    </svg>
  );
}

const Highlight = memo(function Highlight({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  if (!query) return <>{text}</>;
  const normalized = text.toLocaleLowerCase();
  const needle = query.toLocaleLowerCase();
  const parts = [];
  let cursor = 0;
  let found = normalized.indexOf(needle);
  while (found !== -1) {
    parts.push(
      <Fragment key={`${cursor}-text`}>{text.slice(cursor, found)}</Fragment>,
    );
    parts.push(
      <mark key={`${found}-mark`}>
        {text.slice(found, found + query.length)}
      </mark>,
    );
    cursor = found + query.length;
    found = normalized.indexOf(needle, cursor);
  }
  parts.push(<Fragment key={`${cursor}-tail`}>{text.slice(cursor)}</Fragment>);
  return <>{parts}</>;
});

const illustratedChapters = new Set([
  "stage-01",
  "stage-02",
  "stage-03",
  "stage-07",
  "stage-09",
  "stage-10",
  "stage-11",
  "abyss",
  "eternal",
]);

const Manuscript = memo(function Manuscript({ query }: { query: string }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const targets = root.current?.querySelectorAll(".reveal, .chapter-heading");
    if (!targets?.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("seen");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  return (
    <article className="manuscript" aria-label="旧神盒世界完整原文" ref={root}>
      {chapters.map((chapter, index) => (
        <section
          className="manuscript-chapter"
          id={chapter.id}
          key={chapter.id}
          aria-labelledby={`${chapter.id}-heading`}
          data-chapter={chapter.id}
        >
          <header className="chapter-heading">
            <span className="chapter-ordinal">
              {index === 0 ? "00" : String(index).padStart(2, "0")}
            </span>
            <div>
              <span className="micro-label">{chapter.label}</span>
              <h3 id={`${chapter.id}-heading`}>{chapter.title}</h3>
            </div>
            <Diamond className="chapter-diamond" />
          </header>
          {illustratedChapters.has(chapter.id) && (
            <figure className="chapter-art reveal">
              <span className="corner c1" />
              <span className="corner c2" />
              <span className="corner c3" />
              <span className="corner c4" />
              <span className="veil" />
              <img
                src={illustration(chapter.image)}
                alt={`${chapter.title}的概念视觉演绎`}
                loading="lazy"
                width="1200"
                height="450"
              />
              <figcaption>
                VISUAL INTERPRETATION <span>概念视觉演绎，非原文插图</span>
              </figcaption>
            </figure>
          )}
          <div
            className="source-text"
            data-source-start={chapter.start}
            data-source-end={chapter.end}
          >
            {chapter.blocks.map((block) => (
              <p
                className={`source-paragraph ${block.text.trim() ? "" : "source-empty"}`}
                id={block.id}
                key={block.id}
              >
                <Highlight text={block.text} query={query} />
              </p>
            ))}
          </div>
          <div className="chapter-end" aria-hidden="true">
            <span />
            <Diamond />
            <span />
          </div>
        </section>
      ))}
    </article>
  );
});

function Atlas({
  onRead,
  animated,
}: {
  onRead: (id: string) => void;
  animated: boolean;
}) {
  const [group, setGroup] = useState(0);
  const [selectedId, setSelectedId] = useState("stage-01");
  const selected = chapters.find((chapter) => chapter.id === selectedId)!;
  const selectedIndex = atlasGroups[group].ids.indexOf(selectedId);
  const excerpt =
    selected.text
      .replace(/^第[一二三四五六七八九十]+阶段：/u, "")
      .split("。")[0] + "。";
  return (
    <section
      className="atlas section-shell"
      id="atlas"
      aria-labelledby="atlas-title"
    >
      <div className="section-topline">
        <span className="micro-label">
          <span className="gold-dot" /> THE INFINITE ATLAS
        </span>
        <span className="section-index">01 / 无尽图谱</span>
      </div>
      <div className="section-title-row">
        <div>
          <h2 id="atlas-title">向着无尽，展开世界。</h2>
          <p>从最初的十二阶段，走向层级之外。每一次抵达，都是新的开始。</p>
        </div>
        <span className="atlas-decoration" aria-hidden="true">
          ∞
        </span>
      </div>
      <div className="atlas-tabs" role="tablist" aria-label="世界层级分组">
        {atlasGroups.map((item, index) => (
          <button
            key={item.name}
            role="tab"
            id={`atlas-tab-${index}`}
            aria-selected={index === group}
            aria-controls="atlas-panel"
            tabIndex={index === group ? 0 : -1}
            className={index === group ? "selected" : ""}
            onClick={() => {
              setGroup(index);
              setSelectedId(item.ids[0]);
            }}
            onKeyDown={(event) => {
              if (
                !["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)
              )
                return;
              event.preventDefault();
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? 3
                    : (group + (event.key === "ArrowRight" ? 1 : 3)) % 4;
              setGroup(next);
              setSelectedId(atlasGroups[next].ids[0]);
              document.getElementById(`atlas-tab-${next}`)?.focus();
            }}
          >
            <span>{item.range}</span>
            {item.name}
          </button>
        ))}
      </div>
      <div
        className="atlas-layout"
        id="atlas-panel"
        role="tabpanel"
        aria-labelledby={`atlas-tab-${group}`}
      >
        <div className="atlas-visual">
          <div className="atlas-image-wrap">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={selected.image}
                src={illustration(selected.image)}
                alt={`${selected.title}的概念场景`}
                width="850"
                height="640"
                initial={
                  animated
                    ? { clipPath: "inset(0 100% 0 0)", scale: 1.035 }
                    : false
                }
                animate={{ clipPath: "inset(0 0% 0 0)", scale: 1 }}
                exit={animated ? { clipPath: "inset(0 0 0 100%)" } : undefined}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              />
            </AnimatePresence>
          </div>
          <div className="atlas-visual-caption">
            <span>
              <Diamond /> {selected.label}
            </span>
            <span>CONCEPT ART / 概念视觉</span>
          </div>
        </div>
        <div className="atlas-index">
          <div className="atlas-index-heading">
            <span className="micro-label">探索这一重世界</span>
            <span>{String(group + 1).padStart(2, "0")} / 04</span>
          </div>
          <div className="atlas-levels" aria-label="选择层级预览">
            {atlasGroups[group].ids.map((id, index) => {
              const chapter = chapters.find((item) => item.id === id)!;
              return (
                <button
                  key={id}
                  className={`atlas-level ${selectedId === id ? "active" : ""}`}
                  aria-pressed={selectedId === id}
                  onClick={() => setSelectedId(id)}
                >
                  <span className="level-number">
                    {group === 3
                      ? ["∞", "I", "II", "III"][index]
                      : String(group * 4 + index + 1).padStart(2, "0")}
                  </span>
                  <span className="level-name">
                    <span>{chapter.title}</span>
                    <span>{chapter.label}</span>
                  </span>
                  <ArrowUpRight size={19} />
                </button>
              );
            })}
          </div>
          <div className="atlas-excerpt" aria-live="polite">
            <p>
              {excerpt.length > 108 ? excerpt.slice(0, 108) + "…" : excerpt}
            </p>
            <button className="text-link" onClick={() => onRead(selectedId)}>
              进入这一层世界 <ArrowRight size={16} />
            </button>
          </div>
          <div className="atlas-bottom">
            <span>此图谱为阅读导览，不代表原文的完整层级。</span>
            <span>
              {String(selectedIndex + 1).padStart(2, "0")}
              <span className="muted"> / 04</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences);
  const [canPersist] = useState(() => {
    try {
      localStorage.setItem("divinity-storage-check", "1");
      localStorage.removeItem("divinity-storage-check");
      return true;
    } catch {
      return false;
    }
  });
  const systemReducedMotion = useReducedMotion();
  const animated = preferences.motion && !systemReducedMotion;
  const [modal, setModal] = useState<Modal>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim());
  const [highlightQuery, setHighlightQuery] = useState("");
  const [activeChapterId, setActiveChapterId] = useState("preface");
  const [activeNav, setActiveNav] = useState("home");
  const [progress, setProgress] = useState(0);
  const [isReading, setIsReading] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [contentsTab, setContentsTab] = useState<"chapters" | "bookmarks">(
    "chapters",
  );
  const [bookmarks, setBookmarks] = useState<SavedPlace[]>(() => {
    const stored = readLocal<unknown>("divinity-bookmarks-v1", []);
    return Array.isArray(stored) ? stored.filter(isPlace) : [];
  });
  const [resumePlace] = useState<SavedPlace | null>(() => {
    const stored = readLocal<unknown>("divinity-last-read-v1", null);
    return isPlace(stored) ? stored : null;
  });
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeChapter =
    chapters.find((chapter) => chapter.id === activeChapterId) ?? chapters[0];
  const focusAnchor = useRef("preface");

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    document.documentElement.dataset.motion = animated ? "on" : "off";
    document.documentElement.style.setProperty(
      "--reading-size",
      `${preferences.fontSize}px`,
    );
    document.documentElement.style.setProperty(
      "--reading-font",
      preferences.serif
        ? "'Archive Serif', 'Songti SC', serif"
        : "'Archive Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif",
    );
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        preferences.theme === "dark" ? "#100e14" : "#f5f0e6",
      );
    writeLocal("divinity-preferences-v1", preferences);
  }, [preferences, animated]);

  useEffect(() => {
    const style = document.createElement("style");
    style.dataset.archiveFonts = "true";
    style.textContent = embeddedFontCss;
    document.head.append(style);
    return () => style.remove();
  }, []);
  useEffect(() => {
    writeLocal("divinity-bookmarks-v1", bookmarks);
  }, [bookmarks]);
  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const scrollToId = useCallback(
    (id: string, smooth = true) => {
      setModal(null);
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({
          behavior: smooth && animated ? "smooth" : "instant",
          block: "start",
        });
      });
    },
    [animated],
  );
  const goRead = useCallback(
    (id = "preface") => {
      scrollToId(id);
      if (chapters.some((chapter) => chapter.id === id)) setActiveChapterId(id);
    },
    [scrollToId],
  );
  const currentPlace = useCallback((): SavedPlace => {
    const readingLine = innerWidth < 800 ? 163 : 180;
    const paragraph = Array.from(
      document.querySelectorAll<HTMLParagraphElement>(".source-paragraph"),
    ).find(
      (element) =>
        element.getBoundingClientRect().bottom > readingLine &&
        element.textContent?.trim(),
    );
    const chapter =
      chapters.find((item) =>
        item.blocks.some((block) => block.id === paragraph?.id),
      ) ?? activeChapter;
    const block =
      chapter.blocks.find((item) => item.id === paragraph?.id) ??
      chapter.blocks[0];
    return {
      chapterId: chapter.id,
      blockId: block.id,
      excerpt: block.text.trim().slice(0, 42),
    };
  }, [activeChapter]);

  useEffect(() => {
    let scheduled = false;
    let saveTimer: ReturnType<typeof setTimeout> | null = null;
    let frame = 0;
    const update = () => {
      scheduled = false;
      const reader = document.getElementById("reader");
      const atlas = document.getElementById("atlas");
      if (!reader) return;
      const reading = reader.getBoundingClientRect().top < 220;
      setIsReading(reading);
      setActiveNav(
        reading
          ? "reader"
          : atlas && atlas.getBoundingClientRect().top < 260
            ? "atlas"
            : scrollY > 600
              ? "prologue"
              : "home",
      );
      if (reading) {
        const end =
          document.getElementById("manuscript-end")!.getBoundingClientRect()
            .top + scrollY;
        const start =
          document.getElementById("preface")!.getBoundingClientRect().top +
          scrollY;
        const readingTop = innerWidth < 800 ? 154 : 170;
        const readingWindow = Math.max(1, innerHeight - readingTop);
        setProgress(
          Math.max(
            0,
            Math.min(
              100,
              ((scrollY + readingTop - start) /
                Math.max(1, end - start - readingWindow)) *
                100,
            ),
          ),
        );
        let current = chapters[0].id;
        for (const chapter of chapters) {
          if (
            (document.getElementById(chapter.id)?.getBoundingClientRect().top ??
              Infinity) <= 230
          )
            current = chapter.id;
          else break;
        }
        setActiveChapterId(current);
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          const paragraph = Array.from(
            document.querySelectorAll<HTMLParagraphElement>(
              ".source-paragraph",
            ),
          ).find(
            (element) =>
              element.getBoundingClientRect().bottom > 180 &&
              element.textContent?.trim(),
          );
          if (!paragraph) return;
          const chapter = chapters.find((item) =>
            item.blocks.some((block) => block.id === paragraph.id),
          );
          if (chapter)
            writeLocal("divinity-last-read-v1", {
              chapterId: chapter.id,
              blockId: paragraph.id,
              excerpt: paragraph.textContent!.trim().slice(0, 42),
            });
        }, 450);
      }
    };
    const onScroll = () => {
      if (!scheduled) {
        scheduled = true;
        frame = requestAnimationFrame(update);
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    update();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      if (saveTimer) clearTimeout(saveTimer);
    };
  }, [focusMode, preferences.fontSize, preferences.serif]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setModal("search");
      }
    };
    addEventListener("keydown", shortcut);
    return () => removeEventListener("keydown", shortcut);
  }, []);
  useLayoutEffect(() => {
    if (focusAnchor.current !== "preface" || focusMode)
      document
        .getElementById(focusAnchor.current)
        ?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [focusMode]);

  const toggleFocus = () => {
    focusAnchor.current = isReading ? currentPlace().blockId : "preface";
    setFocusMode((value) => !value);
    setModal(null);
  };
  const changeFont = (value: number) =>
    setPreferences((current) => ({
      ...current,
      fontSize: Math.max(16, Math.min(28, value)),
    }));
  const toggleTheme = () =>
    setPreferences((current) => ({
      ...current,
      theme: current.theme === "dark" ? "light" : "dark",
    }));
  const toggleBookmark = () => {
    if (!isReading) {
      notify("进入原文后，即可保存当前阅读位置");
      return;
    }
    const place = currentPlace();
    const existing = bookmarks.some((item) => item.blockId === place.blockId);
    setBookmarks((current) =>
      existing
        ? current.filter((item) => item.blockId !== place.blockId)
        : [...current, place],
    );
    notify(existing ? "已移除此处书签" : "已将这一刻，留在书签里");
  };
  const exportSource = () => {
    const url = URL.createObjectURL(
      new Blob([originalText], { type: "text/plain;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "旧神盒世界-完整原文.txt";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("完整原文已准备下载");
  };

  const searchResults = useMemo(() => {
    if (!deferredQuery) return [];
    const needle = deferredQuery.toLocaleLowerCase();
    return chapters.flatMap((chapter) =>
      chapter.blocks.flatMap((block) => {
        const index = block.text.toLocaleLowerCase().indexOf(needle);
        if (index < 0) return [];
        const from = Math.max(0, index - 28);
        const to = Math.min(block.text.length, index + needle.length + 65);
        return [
          {
            chapter,
            block,
            snippet: `${from > 0 ? "…" : ""}${block.text.slice(from, to)}${to < block.text.length ? "…" : ""}`,
          },
        ];
      }),
    );
  }, [deferredQuery]);

  const renderContents = (mobile = false) => (
    <div className={`contents-panel ${mobile ? "contents-mobile" : ""}`}>
      <div className="contents-tabs">
        <button
          className={contentsTab === "chapters" ? "active" : ""}
          aria-label="查看章节目录"
          onClick={() => setContentsTab("chapters")}
        >
          <List size={15} /> 目录 <span>CONTENTS</span>
        </button>
        <button
          className={contentsTab === "bookmarks" ? "active" : ""}
          onClick={() => setContentsTab("bookmarks")}
          aria-label={`查看书签，共${bookmarks.length}个`}
        >
          <Bookmark size={14} />
          <span className="bookmark-count">{bookmarks.length}</span>
        </button>
      </div>
      <div className="contents-scroll">
        {contentsTab === "chapters" ? (
          chapterGroups.map((group, index) => (
            <div className="contents-group" key={group.label}>
              <h4>
                <span>{String(index).padStart(2, "0")}</span>
                {group.label}
              </h4>
              {chapters
                .filter((chapter) => chapter.group === index)
                .map((chapter) => (
                  <button
                    key={chapter.id}
                    className={`chapter-link ${activeChapterId === chapter.id ? "active" : ""}`}
                    aria-current={
                      activeChapterId === chapter.id ? "location" : undefined
                    }
                    onClick={() => goRead(chapter.id)}
                  >
                    <span>{chapter.title}</span>
                    <ChevronRight size={12} />
                  </button>
                ))}
            </div>
          ))
        ) : (
          <div className="saved-list">
            {bookmarks.length ? (
              bookmarks.map((place) => (
                <div className="saved-place" key={place.blockId}>
                  <button onClick={() => goRead(place.blockId)}>
                    <span>
                      {
                        chapters.find(
                          (chapter) => chapter.id === place.chapterId,
                        )?.title
                      }
                    </span>
                    <small>{place.excerpt}…</small>
                  </button>
                  <button
                    className="icon-button remove-bookmark"
                    aria-label={`删除${place.excerpt}的书签`}
                    onClick={() =>
                      setBookmarks((current) =>
                        current.filter(
                          (item) => item.blockId !== place.blockId,
                        ),
                      )
                    }
                  >
                    <X size={14} />
                  </button>
                </div>
              ))
            ) : (
              <div className="empty-bookmarks">
                <Bookmark size={26} strokeWidth={1} />
                <p>为走过的世界，留下坐标。</p>
                <span>
                  阅读时点击书签图标，
                  <br />
                  即可保存当前段落。
                </span>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="contents-foot">
        <span>你的旅程</span>
        <span>{Math.floor(progress)}%</span>
        <div>
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion={animated ? "never" : "always"}>
      <div className={`archive-app ${focusMode ? "focus-mode" : ""}`}>
        <a className="skip-link" href="#reader">
          跳转到完整原文
        </a>
        <header
          className={`site-header ${isReading || activeNav !== "home" ? "header-scrolled" : ""}`}
        >
          <div className="header-inner">
            <a
              href="#home"
              className="brand-link"
              aria-label="神盒世界，返回首页"
              onClick={(event) => {
                event.preventDefault();
                if (focusMode) setFocusMode(false);
                requestAnimationFrame(() => scrollToId("home"));
              }}
            >
              <Logo />
            </a>
            <nav className="main-nav" aria-label="主导航">
              <button
                className={
                  activeNav === "home" || activeNav === "prologue"
                    ? "active"
                    : ""
                }
                onClick={() => {
                  if (focusMode) setFocusMode(false);
                  requestAnimationFrame(() => scrollToId("prologue"));
                }}
              >
                世界序言
              </button>
              <button
                className={activeNav === "atlas" ? "active" : ""}
                onClick={() => {
                  if (focusMode) setFocusMode(false);
                  requestAnimationFrame(() => scrollToId("atlas"));
                }}
              >
                无尽图谱
              </button>
              <button
                className={activeNav === "reader" ? "active" : ""}
                onClick={() => scrollToId("reader")}
              >
                原文典藏
              </button>
            </nav>
            <div className="header-tools">
              <button
                className="icon-button header-search"
                aria-label="搜索全文"
                title="搜索全文 (Ctrl+K)"
                onClick={() => setModal("search")}
              >
                <Search size={18} strokeWidth={1.5} />
              </button>
              <button
                className="icon-button type-button"
                aria-label="阅读设置与字号"
                title="阅读设置"
                onClick={() => setModal("settings")}
              >
                Aa
              </button>
              <button
                className="icon-button theme-button"
                aria-label={
                  preferences.theme === "dark"
                    ? "切换至亮色主题"
                    : "切换至暗色主题"
                }
                title={
                  preferences.theme === "dark"
                    ? "切换至亮色主题"
                    : "切换至暗色主题"
                }
                onClick={toggleTheme}
              >
                {preferences.theme === "dark" ? (
                  <Sun size={18} strokeWidth={1.4} />
                ) : (
                  <Moon size={18} strokeWidth={1.4} />
                )}
              </button>
              <span className="header-tool-divider" />
              <button
                className="header-read"
                onClick={() =>
                  focusMode
                    ? toggleFocus()
                    : goRead(resumePlace?.blockId ?? "preface")
                }
              >
                {focusMode ? "退出专注" : "进入阅读"}
                <ArrowUpRight size={15} />
              </button>
              <button
                className="icon-button mobile-menu"
                aria-label="打开导航菜单"
                onClick={() => setModal("menu")}
              >
                <Menu size={21} />
              </button>
            </div>
          </div>
        </header>

        <main>
          <section
            className="hero"
            id="home"
            aria-labelledby="hero-title"
            onPointerMove={(event) => {
              if (!animated || event.pointerType !== "mouse") return;
              const rect = event.currentTarget.getBoundingClientRect();
              event.currentTarget.style.setProperty(
                "--px",
                String((event.clientX - rect.left) / rect.width - 0.5),
              );
              event.currentTarget.style.setProperty(
                "--py",
                String((event.clientY - rect.top) / rect.height - 0.5),
              );
            }}
            onPointerLeave={(event) => {
              event.currentTarget.style.setProperty("--px", "0");
              event.currentTarget.style.setProperty("--py", "0");
            }}
          >
            <div className="hero-image-plane" aria-hidden="true">
              <img
                className="hero-image hero-image-dark"
                src={illustration("threshold-night")}
                alt=""
                width="1568"
                height="784"
                fetchPriority="high"
              />
              <img
                className="hero-image hero-image-light"
                src={illustration("threshold-day")}
                alt=""
                width="1568"
                height="882"
              />
            </div>
            <div className="hero-shade" />
            <Dust enabled={animated} light={preferences.theme === "light"} />
            <div className="hero-inner section-shell">
              <motion.div
                className="hero-copy"
                initial={animated ? "hidden" : false}
                animate="visible"
                variants={{
                  hidden: {},
                  visible: {
                    transition: { staggerChildren: 0.12, delayChildren: 0.08 },
                  },
                }}
              >
                <motion.div
                  className="hero-eyebrow"
                  variants={{
                    hidden: { clipPath: "inset(0 100% 0 0)" },
                    visible: {
                      clipPath: "inset(0 0% 0 0)",
                      transition: { duration: 1.1 },
                    },
                  }}
                >
                  <span /> THE WORLD OF DIVINITY BOX
                </motion.div>
                <motion.div
                  className="hero-title-wrap"
                  variants={{
                    hidden: { clipPath: "inset(0 0 100% 0)", y: 25 },
                    visible: {
                      clipPath: "inset(0 0 0% 0)",
                      y: 0,
                      transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
                    },
                  }}
                >
                  <h1 id="hero-title">
                    旧神盒世界<span className="title-period">。</span>
                  </h1>
                </motion.div>
                <motion.p
                  className="hero-description"
                  variants={{
                    hidden: { clipPath: "inset(0 100% 0 0)" },
                    visible: {
                      clipPath: "inset(0 0% 0 0)",
                      transition: { duration: 1 },
                    },
                  }}
                >
                  如果这个世界存在唯一的主题，
                  <br />
                  那就必然是<span>永无止境</span>。
                </motion.p>
                <motion.div
                  className="hero-actions"
                  variants={{
                    hidden: { clipPath: "inset(0 100% 0 0)" },
                    visible: {
                      clipPath: "inset(0 0% 0 0)",
                      transition: { duration: 0.8 },
                    },
                  }}
                >
                  <button
                    className="primary-button"
                    onClick={() => goRead(resumePlace?.blockId ?? "preface")}
                  >
                    <BookOpen size={16} strokeWidth={1.6} />
                    {resumePlace ? "继续上次旅程" : "开启无尽之旅"}
                    <ArrowRight size={17} />
                  </button>
                  <button
                    className="hero-secondary"
                    onClick={() => scrollToId("atlas")}
                  >
                    探索世界层级
                    <ArrowUpRight size={16} />
                  </button>
                </motion.div>
              </motion.div>
            </div>
            <div className="hero-bottom section-shell">
              <span className="hero-bottom-note">
                一切「终点」，都必将被旅行者抛在脑后。
              </span>
              <button
                className="scroll-cue"
                onClick={() => scrollToId("prologue")}
              >
                <span>SCROLL TO EXPLORE</span>
                <ArrowDown size={16} />
              </button>
            </div>
            <div className="hero-bottom-line" aria-hidden="true">
              <Diamond />
            </div>
          </section>

          <section
            className="prologue section-shell"
            id="prologue"
            aria-labelledby="prologue-title"
          >
            <div className="prologue-heading">
              <span className="micro-label">
                <span className="gold-dot" /> BEFORE THE JOURNEY
              </span>
              <h2 id="prologue-title">
                没有终点的世界，
                <br />
                一场永恒的旅程。
              </h2>
              <span className="prologue-signature">
                引路人 <span>/</span> 致全体读者
              </span>
            </div>
            <div className="prologue-body">
              <div className="prologue-visual" aria-hidden="true">
                <NestedBoxes
                  animated={!!animated}
                  light={preferences.theme === "light"}
                />
                <span className="prologue-visual-caption">
                  每一个盒子之外，都还有另一个盒子
                </span>
              </div>
              <p>{epigraph.slice(epigraph.indexOf("你若"))}</p>
              <button className="text-link" onClick={() => setModal("notice")}>
                启程之前，请读须知 <ArrowUpRight size={15} />
              </button>
            </div>
          </section>

          <Atlas onRead={goRead} animated={!!animated} />

          <Ascent onRead={goRead} animated={!!animated} />

          <section
            className="reader"
            id="reader"
            aria-labelledby="reader-title"
          >
            <div className="reader-intro section-shell">
              <div>
                <span className="micro-label">
                  <span className="gold-dot" /> THE COMPLETE MANUSCRIPT
                </span>
                <h2 id="reader-title">
                  原文典藏<span>文字之中，自有无尽。</span>
                </h2>
                <p>不删减，不改写。沿原文的顺序，走进这场无尽的旅程。</p>
              </div>
              <button className="export-button" onClick={exportSource}>
                <Download size={17} strokeWidth={1.4} />
                <span>
                  保存完整原文<span>PLAIN TEXT / UTF-8</span>
                </span>
                <ArrowUpRight size={15} />
              </button>
            </div>
            {resumePlace && (
              <div className="resume-line section-shell">
                <BookOpen size={15} />
                <span>
                  你曾抵达：
                  {
                    chapters.find(
                      (chapter) => chapter.id === resumePlace.chapterId,
                    )?.title
                  }
                </span>
                <button
                  className="text-link"
                  onClick={() => goRead(resumePlace.blockId)}
                >
                  接续旅程 <ArrowRight size={14} />
                </button>
              </div>
            )}
            <div className="reading-toolbar">
              <div className="reading-toolbar-inner section-shell">
                <button
                  className="mobile-contents-button"
                  aria-label="打开阅读目录"
                  onClick={() => {
                    setContentsTab("chapters");
                    setModal("contents");
                  }}
                >
                  <List size={18} />
                  <span>目录</span>
                </button>
                <div className="reading-location">
                  <Diamond />
                  <span className="muted">正在阅读</span>
                  <span>{activeChapter.title}</span>
                </div>
                <div className="reader-tools">
                  <div className="inline-size-controls">
                    <button
                      className="icon-button"
                      aria-label="缩小正文字号"
                      onClick={() => changeFont(preferences.fontSize - 2)}
                      disabled={preferences.fontSize <= 16}
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      className="size-current"
                      aria-label={`当前字号${preferences.fontSize}，打开阅读设置`}
                      onClick={() => setModal("settings")}
                    >
                      A<span>{preferences.fontSize}</span>
                    </button>
                    <button
                      className="icon-button"
                      aria-label="放大正文字号"
                      onClick={() => changeFont(preferences.fontSize + 2)}
                      disabled={preferences.fontSize >= 28}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className="tool-divider" />
                  <button
                    className={`icon-button bookmark-button ${bookmarks.some((item) => item.chapterId === activeChapterId) ? "has-bookmark" : ""}`}
                    aria-label="保存或移除当前段落书签"
                    title="保存当前段落"
                    onClick={toggleBookmark}
                  >
                    <Bookmark size={17} strokeWidth={1.5} />
                  </button>
                  <button
                    className={`icon-button ${focusMode ? "tool-active" : ""}`}
                    aria-label={focusMode ? "退出专注阅读" : "开启专注阅读"}
                    title={focusMode ? "退出专注阅读" : "专注阅读"}
                    onClick={toggleFocus}
                  >
                    {focusMode ? (
                      <Expand size={17} />
                    ) : (
                      <BookOpen size={17} strokeWidth={1.4} />
                    )}
                  </button>
                  <button
                    className="icon-button toolbar-search"
                    aria-label="在原文中搜索"
                    onClick={() => setModal("search")}
                  >
                    <Search size={17} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <div
                className="toolbar-progress"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
            <div className="reading-layout section-shell">
              <aside className="reading-aside" aria-label="原文目录与书签">
                {renderContents()}
              </aside>
              <div className="reading-main">
                <div className="manuscript-meta">
                  <span>
                    <span className="gold-dot" />
                    原文完整收录
                  </span>
                  <span>
                    {originalText.length.toLocaleString("en-US")} 字符{" "}
                    <span className="meta-divider">/</span> {chapters.length}{" "}
                    个阅读锚点
                  </span>
                </div>
                {highlightQuery && (
                  <div className="highlight-status">
                    <span>文中高亮：{highlightQuery}</span>
                    <button onClick={() => setHighlightQuery("")}>
                      清除高亮 <X size={13} />
                    </button>
                  </div>
                )}
                <div className="editorial-note">
                  <span>阅读说明</span>
                  <p>
                    章节标题、目录与配图为阅读导览。下方正文保留原文全部字符、标点及编号；文中的数学、哲学等概念属于作者的虚构设定。
                  </p>
                </div>
                <Manuscript query={highlightQuery} />
                <div id="manuscript-end" className="manuscript-finish">
                  <Check size={18} />
                  <span>你已读至这份文稿的末尾，但旅程没有终点。</span>
                  <button onClick={exportSource}>
                    保存原文 <Download size={15} />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="ending" aria-labelledby="ending-title">
            <img
              src={illustration("eternity")}
              alt="无尽云海中的下一扇门"
              loading="lazy"
              width="1568"
              height="1045"
            />
            <div className="ending-shade" />
            <div className="ending-copy">
              <span className="micro-label">EVERY END IS A BEGINNING</span>
              <h2 id="ending-title">下一个起点，仍在远方。</h2>
              <p>
                这宏大的世界是永远都探索不完的，
                <br />
                但是你可以选择在任何一个“方向”上继续你的旅程。
              </p>
              <button className="text-link" onClick={() => scrollToId("home")}>
                回到最初的起点 <ArrowUpRight size={16} />
              </button>
            </div>
          </section>
        </main>

        <footer className="site-footer section-shell">
          <div className="footer-top">
            <a
              href="#home"
              aria-label="返回起点"
              onClick={(event) => {
                event.preventDefault();
                scrollToId("home");
              }}
            >
              <Logo small />
            </a>
            <span>THE WORLD OF DIVINITY BOX</span>
            <button onClick={() => setModal("notice")}>
              阅读须知 <ArrowUpRight size={13} />
            </button>
          </div>
          <div className="footer-bottom">
            <p>原文完整保留 · 仅作虚构世界观阅读与视觉呈现</p>
            <p>配图为依据文本创作的概念视觉，非官方设定。</p>
            <button onClick={exportSource}>
              下载原始文稿 <Download size={12} />
            </button>
          </div>
        </footer>
        {isReading && (
          <button
            className="back-to-top"
            aria-label="返回页面顶部"
            title="回到起点"
            onClick={() => {
              if (focusMode) setFocusMode(false);
              requestAnimationFrame(() => scrollToId("home"));
            }}
          >
            <ArrowUp size={17} />
            <span>{Math.floor(progress)}%</span>
          </button>
        )}
        <AnimatePresence>
          {toast && (
            <motion.div
              className="toast"
              role="status"
              key={toast}
              initial={{ y: 35, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 15, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Check size={15} />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>

        {modal === "search" && (
          <Dialog
            title="在无尽中，寻找。"
            onClose={() => setModal(null)}
            className="search-dialog"
          >
            <form
              className="search-form"
              onSubmit={(event) => event.preventDefault()}
            >
              <Search size={21} strokeWidth={1.4} />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索世界、概念、原文中的任何字句…"
                aria-label="搜索原文关键词"
              />
              <kbd>ESC</kbd>
            </form>
            <div className="search-meta">
              {deferredQuery
                ? `找到 ${searchResults.length} 个匹配段落${searchResults.length > 80 ? "，显示前 80 个" : ""}`
                : "全文本地检索，无需联网。"}
              <span>55,933 字符</span>
            </div>
            <div className="search-results">
              {!deferredQuery ? (
                <div className="search-empty">
                  <svg viewBox="0 0 90 90" aria-hidden="true">
                    <path
                      d="M45 9 77 27v36L45 81 13 63V27Z M13 27 45 45 77 27 M45 45v36 M27 35v21l18 11 18-11V35"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.8"
                    />
                  </svg>
                  <p>每一个字，都是通往世界的入口。</p>
                  <div>
                    试试：
                    {["无限盒子", "永恒之核", "轮回性"].map((word) => (
                      <button key={word} onClick={() => setQuery(word)}>
                        {word}
                        <ArrowUpRight size={11} />
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchResults.length ? (
                searchResults.slice(0, 80).map((result) => (
                  <button
                    className="search-result"
                    key={result.block.id}
                    onClick={() => {
                      setHighlightQuery(deferredQuery);
                      goRead(result.block.id);
                    }}
                  >
                    <span>
                      <span>{result.chapter.label}</span>
                      {result.chapter.title}
                      <ArrowUpRight size={15} />
                    </span>
                    <p>
                      <Highlight text={result.snippet} query={deferredQuery} />
                    </p>
                  </button>
                ))
              ) : (
                <div className="no-results">
                  <Search size={30} strokeWidth={1} />
                  <p>暂未找到“{deferredQuery}”</p>
                  <span>换一个关键词，再向未知探索。</span>
                </div>
              )}
            </div>
          </Dialog>
        )}

        {modal === "settings" && (
          <Dialog
            title="让阅读，回到你的节奏。"
            onClose={() => setModal(null)}
            className="settings-dialog"
          >
            <div className="setting-row">
              <label htmlFor="font-size-range">
                正文字号 <span>TEXT SIZE</span>
              </label>
              <div className="setting-size">
                <button
                  className="icon-button"
                  aria-label="减小字号"
                  disabled={preferences.fontSize <= 16}
                  onClick={() => changeFont(preferences.fontSize - 2)}
                >
                  <Minus size={17} />
                </button>
                <output htmlFor="font-size-range">
                  {preferences.fontSize}
                  <small>px</small>
                </output>
                <button
                  className="icon-button"
                  aria-label="增大字号"
                  disabled={preferences.fontSize >= 28}
                  onClick={() => changeFont(preferences.fontSize + 2)}
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>
            <input
              id="font-size-range"
              className="font-range"
              type="range"
              min="16"
              max="28"
              step="2"
              value={preferences.fontSize}
              onChange={(event) => changeFont(Number(event.target.value))}
            />
            <div
              className="font-preview"
              style={{
                fontSize: preferences.fontSize,
                fontFamily: preferences.serif ? "var(--serif)" : "var(--sans)",
              }}
            >
              如果这个世界存在唯一的主题，
              <br />
              那就必然是永无止境。
            </div>
            <div className="setting-row">
              <span className="setting-label">
                文字风格 <span>TYPEFACE</span>
              </span>
              <div
                className="segmented-control"
                role="group"
                aria-label="正文文字风格"
              >
                <button
                  className={preferences.serif ? "selected" : ""}
                  aria-pressed={preferences.serif}
                  onClick={() =>
                    setPreferences((value) => ({ ...value, serif: true }))
                  }
                >
                  书卷宋体
                </button>
                <button
                  className={!preferences.serif ? "selected" : ""}
                  aria-pressed={!preferences.serif}
                  onClick={() =>
                    setPreferences((value) => ({ ...value, serif: false }))
                  }
                >
                  清晰黑体
                </button>
              </div>
            </div>
            <div className="theme-setting">
              <span className="setting-label">
                阅读主题 <span>APPEARANCE</span>
              </span>
              <div className="theme-options">
                {(["dark", "light"] as const).map((theme) => (
                  <button
                    className={`theme-option ${preferences.theme === theme ? "selected" : ""}`}
                    key={theme}
                    aria-pressed={preferences.theme === theme}
                    onClick={() =>
                      setPreferences((current) => ({ ...current, theme }))
                    }
                  >
                    <img
                      src={illustration(
                        theme === "dark" ? "threshold-night" : "threshold-day",
                      )}
                      alt=""
                    />
                    <span>
                      {theme === "dark" ? (
                        <Moon size={14} />
                      ) : (
                        <Sun size={14} />
                      )}
                      <span>
                        {theme === "dark"
                          ? "深空 · 黑金星海"
                          : "曙光 · 象牙古铜"}
                      </span>
                      {preferences.theme === theme && <Check size={14} />}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="setting-row motion-setting">
              <span className="setting-label">
                环境动态
                <span>
                  {systemReducedMotion
                    ? "已遵循系统的减少动态设置"
                    : "轻盈星尘与场景过渡"}
                </span>
              </span>
              <button
                className={`switch ${preferences.motion ? "on" : ""}`}
                role="switch"
                aria-label="开启或关闭环境动态"
                aria-checked={preferences.motion}
                onClick={() =>
                  setPreferences((current) => ({
                    ...current,
                    motion: !current.motion,
                  }))
                }
              >
                <span />
              </button>
            </div>
            <p className="settings-foot">
              {canPersist
                ? "主题、字号与书签仅保存在你的设备上。"
                : "浏览器未开放本地存储，设置与书签仅在本次阅读有效。"}
            </p>
          </Dialog>
        )}

        {modal === "notice" && (
          <Dialog
            title="启程之前"
            onClose={() => setModal(null)}
            className="notice-dialog"
          >
            <p className="notice-intro">
              以下为文稿中的原始阅读须知，保留原有编号与措辞。
            </p>
            <div className="notice-source">{noticeText}</div>
            <button
              className="primary-button notice-start"
              onClick={() => goRead("preface")}
            >
              已了解，开启旅程 <ArrowRight size={16} />
            </button>
          </Dialog>
        )}
        {modal === "contents" && (
          <Dialog
            title="你的世界坐标"
            onClose={() => setModal(null)}
            className="contents-dialog"
          >
            {renderContents(true)}
          </Dialog>
        )}
        {modal === "menu" && (
          <Dialog
            title="选择一个方向"
            onClose={() => setModal(null)}
            className="menu-dialog"
          >
            <nav className="mobile-navigation" aria-label="移动端主导航">
              {[
                ["prologue", "世界序言", "PROLOGUE"],
                ["atlas", "无尽图谱", "THE INFINITE ATLAS"],
                ["reader", "原文典藏", "THE MANUSCRIPT"],
              ].map(([id, title, english], index) => (
                <button
                  key={id}
                  onClick={() => {
                    if (focusMode) setFocusMode(false);
                    requestAnimationFrame(() => scrollToId(id));
                  }}
                >
                  <span>0{index + 1}</span>
                  <span>
                    {title}
                    <small>{english}</small>
                  </span>
                  <ArrowUpRight size={20} />
                </button>
              ))}
            </nav>
            <div className="mobile-menu-bottom">
              <button
                className="text-link"
                onClick={() => setModal("settings")}
              >
                阅读设置 <span className="type-button">Aa</span>
              </button>
              <button className="text-link" onClick={() => setModal("search")}>
                全文搜索 <Search size={16} />
              </button>
            </div>
            <p className="menu-quote">没有终点，只有新的起点。</p>
          </Dialog>
        )}
      </div>
    </MotionConfig>
  );
}
