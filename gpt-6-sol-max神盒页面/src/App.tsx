import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import originalText from "../source-original.txt?raw";

type Theme = "night" | "day";
type Panel = "contents" | "search" | null;

type Stage = {
  number: number;
  start: number;
  end: number;
  name: string;
};

type SearchEntry = {
  id: string;
  line: number;
  section: string;
  text: string;
};

type SearchHit = SearchEntry & { excerpt: string };

const lines = originalText.split("\n");
const originalCharacterCount = originalText.length;
const sourceParagraphCount = lines.filter((line) => line.trim().length > 0).length;

const stages: Stage[] = [
  { number: 1, start: 9, end: 9, name: "宇宙与多元宇宙" },
  { number: 2, start: 10, end: 10, name: "维度" },
  { number: 3, start: 11, end: 11, name: "无限盒子" },
  { number: 4, start: 12, end: 15, name: "无限阶盒子" },
  { number: 5, start: 16, end: 16, name: "连环宇宙" },
  { number: 6, start: 17, end: 17, name: "无限折叠现实" },
  { number: 7, start: 18, end: 18, name: "超位面空间" },
  { number: 8, start: 19, end: 19, name: "无限高平面" },
  { number: 9, start: 20, end: 20, name: "无量梦境" },
  { number: 10, start: 21, end: 21, name: "万象神域" },
  { number: 11, start: 22, end: 22, name: "无限叙事层" },
  { number: 12, start: 23, end: 23, name: "无限结合点" },
];

const hanNumbers = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
const stageTitle = (number: number) => `第${hanNumbers[number - 1]}阶段`;
const formatNumber = (value: number) => value.toLocaleString("zh-CN");

// The original final line is over 24,000 characters long. These cuts fall on
// existing sentence boundaries; slicing changes neither the words nor order.
const finalMarkers = [
  { id: "eternal-core", title: "永恒之核", marker: "永恒之核坐落", index: "01" },
  { id: "core-universe", title: "终极核心宇宙", marker: "在一个永恒运作的“机器”", index: "02" },
  { id: "final-magnitude", title: "最终量级", marker: "在前文中都是通过", index: "03" },
  { id: "eternal-brain", title: "永恒智脑", marker: "“无限基元体”并非", index: "04" },
  { id: "origin-heavens", title: "起源诸天", marker: "“扩张”与“延伸”", index: "05" },
  { id: "transcendence", title: "太上超然界", marker: "我们之前所做的一切都是在把", index: "06" },
  { id: "dislocation", title: "错位性", marker: "如果想要继续对后面的世界", index: "07" },
  { id: "containment", title: "容纳性", marker: "从“错位性”的领域", index: "08" },
  { id: "recurrence", title: "轮回性", marker: "见识到了“错位性”与“容纳性”", index: "09" },
  { id: "farewell", title: "引路人的告别", marker: "我是个失败的“引路人”", index: "10" },
] as const;

const finalLine = lines[59] ?? "";
const markerPositions = finalMarkers.map(({ marker }) => finalLine.indexOf(marker));
const hasAllMarkers = markerPositions.every((position, index) =>
  position >= 0 && (index === 0 || position > markerPositions[index - 1]),
);

const finalIntro = hasAllMarkers ? finalLine.slice(0, markerPositions[0]) : finalLine;
const finalSections = hasAllMarkers
  ? finalMarkers.map((item, index) => ({
      ...item,
      text: finalLine.slice(markerPositions[index], markerPositions[index + 1] ?? finalLine.length),
    }))
  : [];

const laterLinks = [
  { id: "beyond", label: "阶段之外" },
  { id: "abyss", label: "深渊与顶点" },
  { id: "laws", label: "全能法则" },
  { id: "question", label: "？与标签" },
  ...finalSections.map(({ id, title }) => ({ id, label: title })),
];

const readingSectionIds = new Set([
  "prologue",
  ...stages.map(({ number }) => `stage-${number}`),
  ...laterLinks.map(({ id }) => id),
]);

function safeRead(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Reading preferences remain usable even when file:// storage is blocked.
  }
}

function splitForReading(text: string) {
  if (!text) return [];

  const result: string[] = [];
  let start = 0;

  for (let i = 0; i < text.length; i += 1) {
    const length = i + 1 - start;
    const sentenceEnd = "。！？".includes(text[i]);
    const longClause = length > 610 && "；，".includes(text[i]);

    if ((sentenceEnd && length >= 285) || longClause) {
      let end = i + 1;
      while (end < text.length && "”’\"）】』".includes(text[end])) end += 1;
      result.push(text.slice(start, end));
      start = end;
      i = end - 1;
    }
  }

  if (start < text.length) result.push(text.slice(start));
  return result;
}

function Passage({ text, line, prefix }: { text: string; line: number; prefix: string }) {
  return (
    <>
      {splitForReading(text).map((part, index) => (
        <p
          className="source-fragment prose-paragraph"
          data-source-line={line}
          id={`${prefix}-${index}`}
          key={`${prefix}-${index}`}
        >
          {part}
        </p>
      ))}
    </>
  );
}

function SourceLine({ number }: { number: number }) {
  const text = lines[number - 1] ?? "";
  if (!text) return <div className="line-breath" aria-hidden="true" />;
  return <Passage text={text} line={number} prefix={`source-${number}`} />;
}

function SourceRange({ from, to }: { from: number; to: number }) {
  return (
    <>
      {Array.from({ length: to - from + 1 }, (_, index) => (
        <SourceLine number={from + index} key={from + index} />
      ))}
    </>
  );
}

function ArchiveMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M7 7h34v34H7z" stroke="currentColor" strokeWidth="1.25" />
      <path d="M13 13h22v22H13zM19 19h10v10H19z" stroke="currentColor" strokeWidth="1.25" />
      <path d="M24 2v7M24 39v7M2 24h7M39 24h7" stroke="currentColor" strokeWidth="1" />
      <circle cx="24" cy="24" r="1.5" fill="currentColor" />
    </svg>
  );
}

function StageSigil({ number }: { number: number }) {
  return (
    <svg className="stage-sigil" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth=".7" strokeDasharray="1 5" />
      <circle cx="50" cy="50" r="29" stroke="currentColor" strokeWidth=".9" />
      <rect x="34" y="34" width="32" height="32" stroke="currentColor" strokeWidth="1" transform={`rotate(${number * 13} 50 50)`} />
      <path d="M50 4v13M50 83v13M4 50h13M83 50h13" stroke="currentColor" strokeWidth=".8" />
      <circle cx="50" cy="50" r="3" fill="currentColor" />
    </svg>
  );
}

function ArrowIcon({ direction = "right" }: { direction?: "right" | "up" }) {
  return direction === "up" ? (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20V4m0 0-6 6m6-6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12h16m0 0-6-6m6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.7" cy="10.7" r="6.7" stroke="currentColor" strokeWidth="1.5" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ThemeIcon({ theme }: { theme: Theme }) {
  return theme === "night" ? (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20.1 15.9A8.6 8.6 0 0 1 8.1 3.9 8.6 8.6 0 1 0 20.1 15.9Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M17.5 3v3M16 4.5h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function ImagePair({ name, eager = false }: { name: string; eager?: boolean }) {
  return (
    <div className="theme-images" aria-hidden="true">
      <img className="theme-image theme-image-night" src={`./images/${name}-night.jpg`} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
      <img className="theme-image theme-image-day" src={`./images/${name}-day.jpg`} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
    </div>
  );
}

function Interlude({ name, number, title, description }: { name: string; number: string; title: string; description: string }) {
  const ghost = number.match(/\d+/)?.[0] ?? "∞";

  return (
    <section className={`interlude interlude-${name}`} aria-label={description}>
      <ImagePair name={name} />
      <div className="interlude-shade" />
      <span className="interlude-ghost" aria-hidden="true">{ghost}</span>
      <div className="interlude-content reveal-on-scroll">
        <span className="interlude-overline">{number}</span>
        <h2>{title}</h2>
        <span className="interlude-rule" aria-hidden="true" />
        <p className="interlude-description">{description}</p>
      </div>
      <div className="interlude-signature" aria-hidden="true">
        <span>图景</span>
        <span className="interlude-signature-line" />
        <span>双主题 · 本地收录</span>
      </div>
    </section>
  );
}

function AtlasDiagram({
  active,
  onActive,
}: {
  active: number | null;
  onActive: (stage: number | null) => void;
}) {
  const selected = stages.find((stage) => stage.number === active) ?? null;
  const points = stages.map((stage, index) => {
    const angle = -Math.PI / 2 + index * (Math.PI * 2 / stages.length);
    const radius = index % 3 === 1 ? 118 : index % 3 === 2 ? 145 : 132;
    return { ...stage, x: 200 + Math.cos(angle) * radius, y: 200 + Math.sin(angle) * radius };
  });

  return (
    <div className="atlas-map">
      <svg viewBox="0 0 400 400" role="group" aria-label="十二阶段星盘索引">
        <circle cx="200" cy="200" r="173" className="map-orbit map-orbit-outer" />
        <circle cx="200" cy="200" r="155" className="map-orbit" strokeDasharray="1 8" />
        <circle cx="200" cy="200" r="94" className="map-orbit map-orbit-inner" strokeDasharray="2 7" />
        <path d="M200 18v364M18 200h364" className="map-axis" />
        <path d="M200 67 333 200 200 333 67 200Z" className="map-box map-box-outer" />
        <path d="M200 96 304 200 200 304 96 200Z" className="map-box" />
        <circle cx="200" cy="200" r="3" className="map-core" />
        {points.map((point, index) => (
          <a
            href={`#stage-${point.number}`}
            className={`atlas-node${active === point.number ? " is-active" : ""}`}
            key={point.number}
            aria-label={`${stageTitle(point.number)}：${point.name}`}
            onMouseEnter={() => onActive(point.number)}
            onMouseLeave={() => onActive(null)}
            onFocus={() => onActive(point.number)}
            onBlur={() => onActive(null)}
          >
            <title>{`${stageTitle(point.number)}：${point.name}`}</title>
            <path d={`M200 200 L${point.x} ${point.y}`} className="map-ray" />
            <circle cx={point.x} cy={point.y} r={active === point.number ? 17 : 13} className="map-node-disc" />
            <text x={point.x} y={point.y + 3.5} textAnchor="middle" className="map-node-label">
              {String(index + 1).padStart(2, "0")}
            </text>
          </a>
        ))}
      </svg>
      <div className="atlas-map-center" aria-live="polite">
        <span>{selected ? stageTitle(selected.number) : "十二阶段"}</span>
        <strong>{selected ? selected.name : "∞"}</strong>
        <small>{selected ? "点击进入原文" : "触及，仍非终点"}</small>
      </div>
    </div>
  );
}

function StageChapter({ stage }: { stage: Stage }) {
  const source = lines[stage.start - 1] ?? "";
  const colon = source.indexOf("：");
  const heading = colon >= 0 ? source.slice(0, colon + 1) : "";
  const opening = colon >= 0 ? source.slice(colon + 1) : source;
  const number = String(stage.number).padStart(2, "0");
  const folio = stage.end > stage.start ? `${stage.start}–${stage.end}` : `${stage.start}`;

  return (
    <section className={`stage-section${stage.number % 2 === 0 ? " stage-section-alt" : ""}`} id={`stage-${stage.number}`} data-reader-section data-label={heading.replace("：", "")}>
      <div className="reading-grid">
        <div className="stage-aside" aria-hidden="true">
          <span className="stage-serial">{number}</span>
          <StageSigil number={stage.number} />
          <span className="stage-aside-name">{stage.name}</span>
        </div>
        <div className="stage-main">
          <div className="section-kicker reveal-on-scroll"><span>阶段 {number} / 12</span><span className="kicker-line" /><span>{stage.name}</span></div>
          <h2 className="stage-heading source-fragment reveal-on-scroll" id={`source-${stage.start}-heading`} data-source-line={stage.start}>{heading}</h2>
          <div className="chapter-folio reveal-on-scroll" aria-label={`原文第 ${folio} 行，共 ${source.length} 字符`}>
            <span>原稿 · 第 {folio} 行</span>
            <span className="folio-line" aria-hidden="true" />
            <span>{formatNumber(source.length)} 字符</span>
          </div>
          <div className="prose stage-prose">
            <Passage text={opening} line={stage.start} prefix={`source-${stage.start}-opening`} />
            {stage.end > stage.start && <SourceRange from={stage.start + 1} to={stage.end} />}
          </div>
        </div>
      </div>
    </section>
  );
}

function EssaySection({ id, title, number, children, compact = false }: { id: string; title: string; number: string; children: ReactNode; compact?: boolean }) {
  return (
    <section className={`essay-section${compact ? " essay-section-compact" : ""}`} id={id} data-reader-section data-label={title}>
      <div className="reading-grid">
        <div className="essay-aside" aria-hidden="true"><span className="essay-number">{number}</span><span className="essay-aside-line" /><span className="essay-aside-symbol">◇</span></div>
        <div className="essay-main">
          <div className="section-kicker reveal-on-scroll"><span>无尽之后</span><span className="kicker-line" /><span>{number}</span></div>
          <h2 className="essay-heading reveal-on-scroll">{title}</h2>
          <div className="prose">{children}</div>
        </div>
      </div>
    </section>
  );
}

function HighlightedExcerpt({ text, needle }: { text: string; needle: string }) {
  const at = text.toLocaleLowerCase().indexOf(needle.toLocaleLowerCase());
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<mark>{text.slice(at, at + needle.length)}</mark>{text.slice(at + needle.length)}</>;
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => safeRead("divinity-theme") === "day" ? "day" : "night");
  const [fontSize, setFontSize] = useState(() => {
    const saved = Number(safeRead("divinity-font-size"));
    return Number.isFinite(saved) && saved >= 16 && saved <= 24 ? saved : 18;
  });
  const [panel, setPanel] = useState<Panel>(null);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const [lastSection, setLastSection] = useState(() => safeRead("divinity-last-section") ?? "");
  const [atlasFocus, setAtlasFocus] = useState<number | null>(null);

  const progressRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const panelCloseRef = useRef<HTMLButtonElement>(null);
  const searchEntriesRef = useRef<SearchEntry[]>([]);
  const activeRef = useRef("top");
  const highlightedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    safeWrite("divinity-theme", theme);
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme === "night" ? "dark" : "light";
  }, [theme]);

  useEffect(() => { safeWrite("divinity-font-size", String(fontSize)); }, [fontSize]);

  useEffect(() => {
    searchEntriesRef.current = Array.from(document.querySelectorAll<HTMLElement>(".source-fragment"))
      .map((element) => ({
        id: element.id,
        line: Number(element.dataset.sourceLine),
        section: element.closest<HTMLElement>("[data-reader-section]")?.dataset.label ?? "卷首",
        text: element.textContent ?? "",
      }))
      .filter((item) => item.text.length > 0);

    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash) return;

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      requestAnimationFrame(() => {
        const target = document.getElementById(hash);
        if (!target) return;
        const previous = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = "auto";
        target.scrollIntoView({ behavior: "auto", block: "start" });
        document.documentElement.style.scrollBehavior = previous;
      });
    });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let frame = 0;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-reader-section]"));
    const update = () => {
      frame = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${Math.min(1, scrollTop / scrollable)})`;
      setScrolled(scrollTop > 28);

      let current = "top";
      const readingLine = window.innerHeight * 0.28;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= readingLine) current = section.id;
        else break;
      }

      if (current !== activeRef.current) {
        activeRef.current = current;
        setActiveSection(current);
        if (current !== "top" && current !== "atlas") {
          setLastSection(current);
          safeWrite("divinity-last-section", current);
        }
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal-on-scroll").forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    document.querySelectorAll(".reveal-on-scroll").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!panel) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
      if (event.key !== "Tab") return;

      const focusable = Array.from(document.querySelectorAll<HTMLElement>(
        ".reader-panel button:not(:disabled), .reader-panel a[href], .reader-panel input:not(:disabled)",
      )).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    requestAnimationFrame(() => (panel === "search" ? searchInputRef.current : panelCloseRef.current)?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [panel]);

  const search = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle || panel !== "search") return { total: 0, items: [] as SearchHit[] };
    const matches: SearchHit[] = [];
    for (const entry of searchEntriesRef.current) {
      const position = entry.text.toLocaleLowerCase().indexOf(needle);
      if (position < 0) continue;
      const from = Math.max(0, position - 24);
      const to = Math.min(entry.text.length, position + needle.length + 70);
      matches.push({ ...entry, excerpt: `${from > 0 ? "…" : ""}${entry.text.slice(from, to)}${to < entry.text.length ? "…" : ""}` });
    }
    return { total: matches.length, items: matches.slice(0, 36) };
  }, [query, panel]);

  const currentLabel = useMemo(() => {
    if (activeSection === "top") return "卷首";
    if (activeSection === "prologue") return "看前须知";
    if (activeSection === "atlas") return "十二阶段";
    const stage = stages.find((item) => `stage-${item.number}` === activeSection);
    return stage ? stageTitle(stage.number) : laterLinks.find((item) => item.id === activeSection)?.label ?? "神盒世界";
  }, [activeSection]);

  const changeFont = (amount: number) => setFontSize((value) => Math.min(24, Math.max(16, value + amount)));
  const toggleTheme = () => setTheme((value) => value === "night" ? "day" : "night");
  const jumpToHit = (id: string) => {
    setPanel(null);
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      if (highlightedRef.current) highlightedRef.current.classList.remove("searched-fragment");
      highlightedRef.current = target;
      target.classList.add("searched-fragment");
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      window.setTimeout(() => target.classList.remove("searched-fragment"), 3000);
    });
  };

  const onInternalLinkClick = (event: MouseEvent<HTMLDivElement>) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const id = link?.getAttribute("href")?.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;

    const farAway = Math.abs(target.getBoundingClientRect().top) > window.innerHeight * 2.5;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!farAway && !reducedMotion) return;

    event.preventDefault();
    if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
    const previous = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    target.scrollIntoView({ behavior: "auto", block: "start" });
    document.documentElement.style.scrollBehavior = previous;
  };

  const downloadOriginal = (event: MouseEvent<HTMLAnchorElement>) => {
    if (typeof URL.createObjectURL !== "function") return;
    event.preventDefault();
    const url = URL.createObjectURL(new Blob([originalText], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "original-text.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const rememberedSection = readingSectionIds.has(lastSection) ? lastSection : "";

  return (
    <div className={`site${scrolled ? " site-scrolled" : ""}`} data-theme={theme} style={{ "--reader-size": `${fontSize}px` } as CSSProperties} onClick={onInternalLinkClick}>
      <div className="reading-progress" ref={progressRef} aria-hidden="true" />

      <header className="site-header" inert={panel !== null}>
        <a className="brand-lockup" href="#top" aria-label="神盒世界，返回卷首"><ArchiveMark className="brand-mark" /><span className="brand-name">神盒世界</span></a>
        <div className="header-location" aria-live="polite"><span className="header-location-dot" /><span>{scrolled ? currentLabel : "旧稿 · 原文典藏"}</span></div>
        <div className="header-actions">
          <button className="icon-button font-action" type="button" onClick={() => changeFont(-1)} disabled={fontSize <= 16} aria-label="缩小正文字体" title="缩小正文字体"><span className="font-icon font-icon-small">A−</span></button>
          <button className="icon-button font-action" type="button" onClick={() => changeFont(1)} disabled={fontSize >= 24} aria-label="放大正文字体" title="放大正文字体"><span className="font-icon">A＋</span></button>
          <span className="header-divider" aria-hidden="true" />
          <button className="icon-button" type="button" onClick={toggleTheme} aria-label={theme === "night" ? "切换日光阅读" : "切换夜幕阅读"} title={theme === "night" ? "切换日光阅读" : "切换夜幕阅读"}><ThemeIcon theme={theme} /></button>
          <button className="icon-button" type="button" onClick={() => setPanel("search")} aria-label="搜索原文" title="搜索原文"><SearchIcon /></button>
          <button className="menu-button" type="button" onClick={() => setPanel("contents")} aria-label="打开目录" aria-expanded={panel === "contents"}><span>目录</span><span className="menu-lines" aria-hidden="true"><i /><i /></span></button>
        </div>
      </header>

      <main inert={panel !== null}>
        <section className="hero" id="top" data-reader-section data-label="卷首">
          <ImagePair name="hero" eager />
          <div className="hero-shade" />
          <div className="hero-rail" aria-hidden="true">
            <span className="hero-rail-mark">◇</span>
            <span className="hero-rail-line" />
            <span>旧稿 / 原文全录</span>
          </div>
          <div className="hero-meta" aria-hidden="true">
            <span className="hero-meta-figure">{formatNumber(originalCharacterCount)}</span>
            <span>字符 · 十二阶段</span>
            <span className="hero-meta-rule" />
            <span>双主题典藏</span>
          </div>
          <div className="hero-content">
            <span className="hero-kicker">旧稿 / 原文典藏</span>
            <h1>神盒世界</h1>
            <p>如果这个世界存在唯一的主题，那就必然是永无止境。</p>
            <div className="hero-actions">
              <a className="primary-link" href={rememberedSection ? `#${rememberedSection}` : "#prologue"}><span>{rememberedSection ? "继续阅读" : "开始阅读"}</span><ArrowIcon /></a>
              <button className="secondary-link" type="button" onClick={() => setPanel("contents")}>浏览目录 <span aria-hidden="true">↗</span></button>
            </div>
          </div>
          <div className="hero-edge" aria-hidden="true" />
        </section>

        <section className="prologue" id="prologue" data-reader-section data-label="看前须知">
          <div className="prologue-inner">
            <div className="prologue-label reveal-on-scroll"><ArchiveMark /><span>卷首 · 引路人的话</span></div>
            <blockquote className="opening-quote">
              <p className="source-fragment" id="source-1-quote" data-source-line="1">{lines[0]}</p>
              <cite className="source-fragment" id="source-2-attribution" data-source-line="2">{lines[1]}</cite>
            </blockquote>
            <div className="notice-layout">
              <div className="notice-side" aria-hidden="true"><span>阅读之前</span><span className="notice-side-line" /></div>
              <div className="notice-main">
                <h2 className="notice-heading source-fragment reveal-on-scroll" id="source-4-heading" data-source-line="4">{lines[3]}</h2>
                <div className="prose"><SourceRange from={5} to={8} /></div>
              </div>
            </div>
            <aside className="archive-ledger reveal-on-scroll" aria-label="原文档案">
              <div className="ledger-heading">
                <span className="ledger-kicker">原文档案 / ARCHIVE</span>
                <span className="ledger-rule" aria-hidden="true" />
                <span>未删改</span>
              </div>
              <div className="ledger-stats">
                <div><strong>{formatNumber(originalCharacterCount)}</strong><span>原始字符</span></div>
                <div><strong>{sourceParagraphCount}</strong><span>原文段落</span></div>
                <div><strong>12</strong><span>世界阶段</span></div>
              </div>
              <p>原文的字序、字形与标点完整保留；页面只增加阅读层级与章节定位，不替作者改动任何一句。</p>
            </aside>
          </div>
        </section>

        <section className="atlas" id="atlas" data-reader-section data-label="十二阶段">
          <div className="atlas-inner">
            <div className="atlas-top">
              <div className="atlas-heading-wrap reveal-on-scroll">
                <span className="atlas-overline">阅读索引 / 第一至第十二阶段</span>
                <h2>十二阶段<span className="atlas-period">。</span></h2>
                <p>从可观测宇宙出发，沿着盒子、梦境、叙事与神域向上。索引只负责带路，原文才负责抵达。</p>
                <a className="atlas-enter" href="#stage-1">自第一阶段入场 <ArrowIcon /></a>
              </div>
              <AtlasDiagram active={atlasFocus} onActive={setAtlasFocus} />
            </div>
            <nav className="stage-index" aria-label="十二阶段阅读索引">
              {stages.map((stage) => (
                <a
                  href={`#stage-${stage.number}`}
                  className={`stage-index-link${atlasFocus === stage.number ? " is-active" : ""}`}
                  key={stage.number}
                  onMouseEnter={() => setAtlasFocus(stage.number)}
                  onMouseLeave={() => setAtlasFocus(null)}
                  onFocus={() => setAtlasFocus(stage.number)}
                  onBlur={() => setAtlasFocus(null)}
                >
                  <span className="stage-index-number">{String(stage.number).padStart(2, "0")}</span>
                  <span className="stage-index-title">{stageTitle(stage.number)}</span>
                  <span className="stage-index-name">{stage.name}</span>
                  <span className="stage-index-arrow" aria-hidden="true">↗</span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        <Interlude name="origin" number="01 / 12" title="宇宙与多元宇宙" description="星系嵌套在古老天文圆环之中的世界图景" />
        {stages.slice(0, 8).map((stage) => <StageChapter stage={stage} key={stage.number} />)}
        <Interlude name="dream" number="09 / 12" title="无量梦境" description="多层梦境世界悬浮于云海之上的世界图景" />
        {stages.slice(8).map((stage) => <StageChapter stage={stage} key={stage.number} />)}

        <div className="passage-divider" aria-hidden="true"><span>∞</span></div>

        <EssaySection id="beyond" title="阶段之外" number="I"><SourceRange from={24} to={33} /></EssaySection>
        <EssaySection id="abyss" title="深渊与顶点" number="II"><SourceRange from={34} to={37} /></EssaySection>
        <EssaySection id="laws" title="全能法则" number="III"><SourceRange from={38} to={49} /></EssaySection>
        <EssaySection id="question" title="？与标签" number="IV"><SourceRange from={50} to={59} /><Passage text={finalIntro} line={60} prefix="source-60-intro" /></EssaySection>

        {finalSections.length > 0 && <Interlude name="core" number="更远处 / 01" title="永恒之核" description="无尽石门深处悬浮着永恒之核的世界图景" />}
        {finalSections.slice(0, -1).map((section, index) => (
          <EssaySection id={section.id} title={section.title} number={section.index} compact={index === 1 || index === 2 || index === 5} key={section.id}>
            <Passage text={section.text} line={60} prefix={`source-60-${section.id}`} />
          </EssaySection>
        ))}
        {finalSections.length > 0 && <Interlude name="journey" number="没有终点" title="永无止境" description="引路人走向没有终点的石门长路" />}
        {finalSections.length > 0 && <EssaySection id="farewell" title="引路人的告别" number="10"><Passage text={finalSections[finalSections.length - 1].text} line={60} prefix="source-60-farewell" /></EssaySection>}
      </main>

      <footer className="site-footer" inert={panel !== null}>
        <div className="footer-inner">
          <ArchiveMark className="footer-mark" />
          <p className="footer-line">这宏大的世界是永远都探索不完的，但是你可以选择在任何一个“方向”上继续你的旅程。</p>
          <div className="footer-ledger" aria-label="资源与版本说明">
            <span>旧稿 · 原文典藏</span>
            <span>十幅双主题本地图景</span>
            <span>中文字体随包收录</span>
            <a href="./fonts/OFL-NotoSerifSC.txt" target="_blank" rel="noreferrer">字体许可 OFL ↗</a>
          </div>
          <div className="footer-bottom">
            <span>神盒世界 · 未有终点</span>
            <a href="./original-text.txt" download="original-text.txt" onClick={downloadOriginal}>下载完整原文 <span aria-hidden="true">↗</span></a>
            <a href="#top">返回卷首 <ArrowIcon direction="up" /></a>
          </div>
        </div>
      </footer>

      {scrolled && <a className="back-to-top" href="#top" aria-label="返回卷首" title="返回卷首"><ArrowIcon direction="up" /></a>}

      {panel && (
        <div className="panel-layer">
          <button className="panel-backdrop" aria-label="关闭面板" type="button" onClick={() => setPanel(null)} />
          <aside className="reader-panel" role="dialog" aria-modal="true" aria-label={panel === "contents" ? "阅读目录" : "搜索原文"}>
            <div className="panel-header"><div className="panel-heading"><ArchiveMark /><span>{panel === "contents" ? "阅读目录" : "原文检索"}</span></div><button className="panel-close" ref={panelCloseRef} type="button" onClick={() => setPanel(null)} aria-label="关闭面板">×</button></div>
            {panel === "contents" ? (
              <>
                <div className="panel-scroll">
                  <div className="panel-group">
                    <h3>卷首</h3>
                    <a className={activeSection === "prologue" ? "is-current" : ""} href="#prologue" onClick={() => setPanel(null)}>看前须知 <span>↗</span></a>
                    <a className={activeSection === "atlas" ? "is-current" : ""} href="#atlas" onClick={() => setPanel(null)}>十二阶段索引 <span>↗</span></a>
                  </div>
                  <div className="panel-group">
                    <h3>十二阶段</h3>
                    {stages.map((stage) => (
                      <a className={activeSection === `stage-${stage.number}` ? "is-current" : ""} href={`#stage-${stage.number}`} onClick={() => setPanel(null)} key={stage.number}>
                        <span className="panel-stage-number">{String(stage.number).padStart(2, "0")}</span><span>{stageTitle(stage.number)} <small>{stage.name}</small></span><span>↗</span>
                      </a>
                    ))}
                  </div>
                  <div className="panel-group">
                    <h3>阶段之外</h3>
                    {laterLinks.map((link) => <a className={activeSection === link.id ? "is-current" : ""} href={`#${link.id}`} onClick={() => setPanel(null)} key={link.id}>{link.label}<span>↗</span></a>)}
                  </div>
                </div>
                <div className="panel-footer"><span>正文字号</span><div className="panel-type-controls"><button type="button" onClick={() => changeFont(-1)} disabled={fontSize <= 16} aria-label="缩小正文字体">A−</button><span>{fontSize}px</span><button type="button" onClick={() => changeFont(1)} disabled={fontSize >= 24} aria-label="放大正文字体">A＋</button></div></div>
              </>
            ) : (
              <div className="panel-search">
                <label className="search-label" htmlFor="source-search">在完整原文中搜索</label>
                <div className="search-field"><SearchIcon /><input id="source-search" ref={searchInputRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && search.items[0]) jumpToHit(search.items[0].id); }} placeholder="输入概念、阶段或句子" autoComplete="off" />{query && <button type="button" onClick={() => setQuery("")} aria-label="清空搜索">×</button>}</div>
                <div className="search-status" aria-live="polite">{query.trim() ? `找到 ${search.total} 个相关段落${search.total > search.items.length ? `，显示前 ${search.items.length} 个` : ""}` : "搜索覆盖全部原文，包括最后的长篇章节。"}</div>
                <div className="search-results">
                  {search.items.map((hit) => <button className="search-result" type="button" onClick={() => jumpToHit(hit.id)} key={hit.id}><span className="result-location">{hit.section} / 原文第 {hit.line} 行</span><span className="result-excerpt"><HighlightedExcerpt text={hit.excerpt} needle={query.trim()} /></span><ArrowIcon /></button>)}
                  {query.trim() && search.total === 0 && <p className="search-empty">没有找到对应内容，试试更短的关键词。</p>}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}