import { useEffect, useMemo, useRef, useState } from "react";
import { PageFootNav, PageMasthead } from "../components/Chrome";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Book,
  Check,
  ChevronDown,
  Copy,
  Download,
  Info,
  Minus,
  Plus,
  Search,
  Sliders,
} from "../components/Icons";
import {
  archiveGroups,
  archiveSections,
  getArchiveSection,
  searchArchive,
  sourceStats,
  sourceText,
  typesetParagraphs,
  type ArchiveGroup,
  type ArchiveSection,
} from "../data/archive";

const fontSizes = [0.92, 1.04, 1.18, 1.32];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlighted({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegExp(trimmed)})`, "gi"));
  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === trimmed.toLowerCase() ? <mark key={index}>{part}</mark> : <span key={index}>{part}</span>
      )}
    </>
  );
}

function Snippet({ text, query }: { text: string; query: string }) {
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) return <>{text}</>;
  const start = Math.max(0, index - 45);
  const end = Math.min(text.length, index + query.length + 90);
  return (
    <>
      {start > 0 && "…"}
      {text.slice(start, index)}
      <mark className="bg-[rgba(187,169,138,0.24)] text-[var(--paper)]">{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length, end)}
      {end < text.length && "…"}
    </>
  );
}

export function ArchivePage({
  initialSectionId,
  initialQuery,
  onClearInitialQuery,
}: {
  initialSectionId?: string;
  initialQuery?: string;
  onClearInitialQuery?: () => void;
}) {
  const validInitial = initialSectionId && getArchiveSection(initialSectionId) ? initialSectionId : "preface";
  const [sectionId, setSectionId] = useState(validInitial);
  const [showCover, setShowCover] = useState(!initialSectionId);
  const [query, setQuery] = useState(initialQuery ?? "");
  const [searchOpen, setSearchOpen] = useState(Boolean(initialQuery));
  const [fontStep, setFontStep] = useState(1);
  const [leading, setLeading] = useState<"compact" | "loose">("loose");
  const [copied, setCopied] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const section = getArchiveSection(sectionId) ?? archiveSections[0];
  const paragraphs = useMemo(() => typesetParagraphs(section.text), [section.text]);
  const matches = useMemo(() => (query.trim() ? searchArchive(query, 30) : []), [query]);
  const index = archiveSections.findIndex((item) => item.id === section.id);
  const previous = archiveSections[index - 1];
  const next = archiveSections[index + 1];
  const groupSections = (group: ArchiveGroup) => archiveSections.filter((item) => item.group === group);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      setSearchOpen(true);
      onClearInitialQuery?.();
    }
    // intentionally run once for the incoming query
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToSection = (target: ArchiveSection | string, keepQuery = true) => {
    const found = typeof target === "string" ? getArchiveSection(target) : target;
    if (!found) return;
    setShowCover(false);
    setSectionId(found.id);
    if (!keepQuery) {
      setQuery("");
      setSearchOpen(false);
    }
    window.history.replaceState(null, "", `#/archive/${found.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(section.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const area = document.createElement("textarea");
      area.value = section.text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const downloadText = () => {
    const blob = new Blob([sourceText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "旧神盒世界.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-enter">
      {showCover ? (
        <PageMasthead
          kicker="THE SOURCE ARCHIVE / 原典库"
          index={`${sourceStats.sections} SECTIONS · ${sourceStats.rawChars.toLocaleString("zh-CN")} CHARACTERS`}
          title={
            <>
              把原文，
              <br />
              完整地放在这里。
            </>
          }
          description={
            <>
              卷首、十二阶段、全能法则、问号，以及第二部分的终卷都已收录在本站文件中。左侧按章节进入，
              阅读器支持字号、行距、局部复制与原文件下载。文本仅按章节切分、为长句排布换行，不用改写替代原文。
            </>
          }
          meta={
            <button
              type="button"
              onClick={downloadText}
              className="group flex w-full items-center justify-between gap-8 border border-[var(--line-strong)] px-5 py-4 text-left transition-colors hover:border-[var(--jade)] lg:min-w-[280px]"
            >
              <span>
                <span className="block text-[0.56rem] tracking-[0.16em] text-[var(--muted-2)]">DOWNLOAD / 本地文件</span>
                <span className="font-serif-cn mt-1.5 block text-[0.88rem] text-[var(--paper)]">旧神盒世界.txt</span>
              </span>
              <Download size={18} className="text-[var(--muted-2)] transition-colors group-hover:text-[var(--paper)]" />
            </button>
          }
        />
      ) : (
        <header className="border-b border-[var(--line)] pt-[88px] sm:pt-[104px]">
          <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 lg:px-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[0.58rem] tracking-[0.09em] text-[var(--muted-2)]">
                  <button type="button" onClick={() => setShowCover(true)} className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--paper)]">
                    <Book size={11} />
                    原典库
                  </button>
                  <span>/</span>
                  <span>{section.group}</span>
                  <span>/</span>
                  <span className="text-[var(--muted)]">第 {String(index + 1).padStart(2, "0")} 章</span>
                </div>
                <h1 className="font-serif-cn mt-2 text-[clamp(1.3rem,2.4vw,1.8rem)] text-[var(--paper)]">旧神盒世界 · 原典阅读</h1>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={downloadText} className="flex h-9 items-center gap-2 border border-[var(--line)] px-3 text-[0.65rem] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--paper)]">
                  <Download size={13} />
                  下载全文
                </button>
                <span className="hidden text-[0.58rem] tracking-[0.08em] text-[var(--muted-2)] sm:block">
                  {sourceStats.sections} 章 · {sourceStats.chars.toLocaleString("zh-CN")} 字
                </span>
              </div>
            </div>
          </div>
        </header>
      )}

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid border-b border-[var(--line)] lg:grid-cols-[255px_minmax(0,1fr)_240px]">
          <aside className="hidden border-r border-[var(--line)] py-7 pr-5 lg:block">
            <div className="sticky top-24">
              <div className="flex items-center justify-between">
                <p className="eyebrow">CONTENTS</p>
                <span className="text-[0.58rem] text-[var(--muted-2)]">{archiveSections.length}</span>
              </div>
              <div className="relative mt-4">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-2)]" />
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSearchOpen(event.target.value.length > 0);
                  }}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 150)}
                  placeholder="检索原文"
                  className="input h-9 min-h-0 py-2 pl-8 pr-7 text-[0.7rem]"
                  aria-label="检索原文"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSearchOpen(false);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-2)] hover:text-[var(--paper)]"
                    aria-label="清除检索"
                  >
                    <Plus size={11} className="rotate-45" />
                  </button>
                )}
              </div>

              {query.trim() && searchFocused && (
                <div className="absolute inset-x-0 top-[5.9rem] z-20 max-h-[260px] overflow-y-auto border border-[var(--line-strong)] bg-[#0d110e] shadow-[0_20px_60px_rgba(0,0,0,0.6)] scrollbar-thin">
                  {matches.length > 0 ? (
                    matches.slice(0, 10).map((match) => (
                      <button
                        key={match.section.id}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => goToSection(match.section)}
                        className="block w-full border-b border-[var(--line)] px-3 py-3 text-left last:border-b-0 hover:bg-white/[0.035]"
                      >
                        <span className="block font-serif-cn text-[0.72rem] text-[var(--paper)]">{match.section.title}</span>
                        <span className="mt-1 block truncate text-[0.6rem] text-[var(--muted-2)]">
                          {match.count} 处 · {match.section.group}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-4 text-[0.65rem] text-[var(--muted)]">未找到匹配章节</p>
                  )}
                </div>
              )}

              <nav aria-label="原典章节目录" className="mt-6 max-h-[calc(100vh-17rem)] overflow-y-auto pr-1 scrollbar-thin">
                {archiveGroups.map((group) => (
                  <div key={group.id} className="mb-6">
                    <div className="flex items-center justify-between py-1">
                      <p className="text-[0.55rem] tracking-[0.13em] text-[var(--muted-2)]">{group.label}</p>
                      <span className="text-[0.52rem] text-[var(--muted-2)]">{group.count}</span>
                    </div>
                    <div className="mt-2 space-y-px">
                      {groupSections(group.id).map((item) => {
                        const active = item.id === sectionId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => goToSection(item)}
                            className={`flex w-full items-baseline gap-2 border-l py-1.5 pl-2.5 pr-1 text-left transition-colors ${
                              active
                                ? "border-[var(--jade)] bg-white/[0.035] text-[var(--paper)]"
                                : "border-transparent text-[var(--muted)] hover:text-[var(--paper)]"
                            }`}
                          >
                            <span className={`w-4 shrink-0 text-[0.52rem] ${active ? "text-[var(--jade)]" : "text-[var(--muted-2)]"}`}>
                              {item.label}
                            </span>
                            <span className="font-serif-cn truncate text-[0.7rem] leading-relaxed">{item.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>
            </div>
          </aside>

          <main ref={contentRef} className="min-w-0 py-8 lg:px-10 lg:py-10 xl:px-14">
            <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-6">
              <div className="flex flex-wrap items-center gap-2 text-[0.6rem] text-[var(--muted-2)]">
                <button type="button" className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--paper)]" onClick={() => goToSection("preface", false)}>
                  <Book size={12} />
                  原典库
                </button>
                <span>/</span>
                <span>{section.group}</span>
                <span>/</span>
                <span className="text-[var(--muted)]">{section.title}</span>
              </div>

              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="text-[0.55rem] tracking-[0.16em] text-[var(--jade)]">
                    {section.en} · {String(index + 1).padStart(2, "0")} / {archiveSections.length}
                  </span>
                  <h1 className="font-serif-cn mt-2.5 text-[clamp(1.9rem,4.2vw,3rem)] leading-[1.3] tracking-[0.01em] text-[var(--paper)]">
                    {section.title}
                  </h1>
                  <p className="mt-2 text-[0.68rem] text-[var(--muted-2)]">
                    {section.chars.toLocaleString("zh-CN")} 字符 · 阅读排为 {paragraphs.length} 段 · 原文未改写
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <div className="flex items-center border border-[var(--line)]">
                    <button
                      type="button"
                      onClick={() => setFontStep((value) => Math.max(0, value - 1))}
                      disabled={fontStep === 0}
                      className="flex h-8 w-8 items-center justify-center text-[var(--muted)] hover:text-[var(--paper)] disabled:opacity-30"
                      aria-label="减小正文字号"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="px-1 text-[0.55rem] tabular-nums text-[var(--muted-2)]">A{fontStep + 1}</span>
                    <button
                      type="button"
                      onClick={() => setFontStep((value) => Math.min(fontSizes.length - 1, value + 1))}
                      disabled={fontStep === fontSizes.length - 1}
                      className="flex h-8 w-8 items-center justify-center text-[var(--muted)] hover:text-[var(--paper)] disabled:opacity-30"
                      aria-label="增大正文字号"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLeading((value) => (value === "loose" ? "compact" : "loose"))}
                    className="flex h-8 w-8 items-center justify-center border border-[var(--line)] text-[var(--muted)] hover:text-[var(--paper)]"
                    aria-label="切换行距"
                    title={leading === "loose" ? "当前宽松行距" : "当前紧凑行距"}
                  >
                    <Sliders size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={copyText}
                    className="flex h-8 items-center gap-1.5 border border-[var(--line)] px-2.5 text-[0.6rem] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--paper)]"
                  >
                    {copied ? <Check size={12} className="text-[var(--jade)]" /> : <Copy size={12} />}
                    {copied ? "已复制" : "复制本章"}
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:hidden">
              <label className="mt-5 block">
                <span className="sr-only">选择章节</span>
                <div className="relative">
                  <select
                    value={sectionId}
                    onChange={(event) => goToSection(event.target.value)}
                    className="input appearance-none pr-9 text-[0.78rem]"
                  >
                    {archiveGroups.map((group) => (
                      <optgroup key={group.id} label={group.label}>
                        {groupSections(group.id).map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label} · {item.title}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-2)]" />
                </div>
              </label>
              <div className="relative mt-2">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-2)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="检索原文"
                  className="input pl-9"
                  aria-label="检索原文"
                />
              </div>
            </div>

            {query.trim() && searchOpen && (
              <div className="mt-5 border border-[var(--line)] bg-[rgba(255,255,255,0.018)]">
                <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
                  <span className="text-[0.62rem] text-[var(--muted)]">
                    「{query}」在 {matches.length} 个章节中匹配 · 共 {matches.reduce((sum, result) => sum + result.count, 0)} 处
                  </span>
                  <button type="button" onClick={() => setSearchOpen(false)} className="text-[0.6rem] text-[var(--muted-2)] hover:text-[var(--paper)]">
                    收起
                  </button>
                </div>
                {matches.length > 0 ? (
                  <div className="max-h-[310px] overflow-y-auto scrollbar-thin">
                    {matches.map((match) => (
                      <button
                        key={match.section.id}
                        type="button"
                        onClick={() => goToSection(match.section)}
                        className="block w-full border-b border-[var(--line)] px-4 py-3 text-left last:border-b-0 hover:bg-white/[0.025]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-serif-cn text-[0.78rem] text-[var(--paper)]">{match.section.title}</span>
                          <span className="shrink-0 text-[0.55rem] text-[var(--muted-2)]">{match.count} 处</span>
                        </div>
                        <p className="mt-1.5 font-serif-cn text-[0.73rem] leading-[1.8] text-[var(--muted)]">
                          <Snippet text={match.snippet} query={query} />
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="px-4 py-5 text-[0.7rem] text-[var(--muted)]">没有找到这个词语。可以尝试更短的检索词。</p>
                )}
              </div>
            )}

            <article className="mt-8">
              <div
                className="archive-text prose-archive"
                style={{
                  fontSize: `${fontSizes[fontStep]}rem`,
                  lineHeight: leading === "loose" ? 2.16 : 1.82,
                }}
              >
                {paragraphs.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>
                    <Highlighted text={paragraph} query={query} />
                  </p>
                ))}
              </div>
            </article>

            <div className="mt-10 flex flex-col gap-4 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-[0.62rem] leading-[1.8] text-[var(--muted-2)]">
                <Info size={13} className="mt-0.5 shrink-0" />
                本页文字取自原文件《旧神盒世界.txt》；段落只为可读性而按标点排布。
              </p>
              <div className="flex items-center gap-3">
                <button type="button" onClick={copyText} className="inline-flex items-center gap-1.5 text-[0.64rem] text-[var(--muted)] hover:text-[var(--paper)]">
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? "已复制" : "复制原文"}
                </button>
                <button type="button" onClick={downloadText} className="inline-flex items-center gap-1.5 text-[0.64rem] text-[var(--muted)] hover:text-[var(--paper)]">
                  <Download size={12} />
                  下载全文
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-[var(--line)] pt-6 sm:flex-row sm:justify-between">
              {previous ? (
                <button type="button" onClick={() => goToSection(previous)} className="group flex items-start gap-3 text-left">
                  <ArrowLeft size={14} className="mt-1 shrink-0 text-[var(--muted-2)] transition-transform group-hover:-translate-x-1" />
                  <span>
                    <span className="block text-[0.52rem] tracking-[0.14em] text-[var(--muted-2)]">PREVIOUS CHAPTER</span>
                    <span className="font-serif-cn mt-1 block text-[0.83rem] text-[var(--muted)] transition-colors group-hover:text-[var(--paper)]">
                      {previous.title}
                    </span>
                  </span>
                </button>
              ) : (
                <span />
              )}
              {next ? (
                <button type="button" onClick={() => goToSection(next)} className="group flex items-start gap-3 text-left sm:text-right">
                  <span className="sm:ml-auto">
                    <span className="block text-[0.52rem] tracking-[0.14em] text-[var(--muted-2)]">NEXT CHAPTER</span>
                    <span className="font-serif-cn mt-1 block text-[0.83rem] text-[var(--muted)] transition-colors group-hover:text-[var(--paper)]">
                      {next.title}
                    </span>
                  </span>
                  <ArrowRight size={14} className="mt-1 shrink-0 text-[var(--muted-2)] transition-transform group-hover:translate-x-1" />
                </button>
              ) : (
                <button type="button" onClick={() => goToSection("preface")} className="group flex items-start gap-3 text-left sm:text-right">
                  <span className="sm:ml-auto">
                    <span className="block text-[0.52rem] tracking-[0.14em] text-[var(--muted-2)]">END OF ARCHIVE</span>
                    <span className="font-serif-cn mt-1 block text-[0.83rem] text-[var(--muted)] transition-colors group-hover:text-[var(--paper)]">
                      返回卷首
                    </span>
                  </span>
                  <RotateIcon />
                </button>
              )}
            </div>
          </main>

          <aside className="hidden border-l border-[var(--line)] py-7 pl-6 lg:block">
            <div className="sticky top-24">
              <p className="eyebrow">READING TOOL</p>
              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex justify-between text-[0.58rem] text-[var(--muted-2)]">
                    <span>当前章节</span>
                    <span className="tabular-nums">{index + 1}/{archiveSections.length}</span>
                  </div>
                  <div className="mt-2 h-px w-full bg-[var(--line)]">
                    <div className="h-px bg-[var(--jade)]" style={{ width: `${((index + 1) / archiveSections.length) * 100}%` }} />
                  </div>
                </div>
                <div>
                  <p className="text-[0.55rem] tracking-[0.12em] text-[var(--muted-2)]">ARCHIVE SCOPE</p>
                  <p className="font-serif-cn mt-2 text-[0.74rem] leading-[1.9] text-[var(--muted)]">
                    卷首 · 十二阶段
                    <br />
                    阶段之外 · 终卷
                  </p>
                </div>
                <div className="border-t border-[var(--line)] pt-4">
                  <p className="text-[0.55rem] tracking-[0.12em] text-[var(--muted-2)]">TEXT INTEGRITY</p>
                  <dl className="mt-3 space-y-2.5 text-[0.63rem]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--muted-2)]">收录章节</dt>
                      <dd className="text-[var(--muted)]">{sourceStats.sections}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--muted-2)]">字符（去空白）</dt>
                      <dd className="text-[var(--muted)]">{sourceStats.chars.toLocaleString("zh-CN")}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--muted-2)]">处理</dt>
                      <dd className="text-right text-[var(--muted)]">切分 / 分段</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--muted-2)]">改写</dt>
                      <dd className="text-[var(--jade)]">无</dd>
                    </div>
                  </dl>
                </div>
                <a href="#/notes" className="flex items-center justify-between border border-[var(--line)] px-3 py-3 text-[0.67rem] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--paper)]">
                  原典与编注说明
                  <ArrowUpRight size={12} />
                </a>
                <p className="text-[0.6rem] leading-[1.9] text-[var(--muted-2)]">
                  若你在原文中找到疑似录入重复或断裂，可对照页脚的原始 GitHub 链接。本站不擅自修补原文。
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="mt-0">
        <PageFootNav
          previous={{ label: "概念谱系", href: "#/atlas", meta: "THE CONCEPT ATLAS" }}
          next={{ label: "阅读说明", href: "#/notes", meta: "EDITORIAL NOTES" }}
        />
      </div>
    </div>
  );
}

function RotateIcon() {
  return (
    <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)]">
      <span className="h-1 w-1 rounded-full bg-[var(--jade)]" />
    </span>
  );
}
