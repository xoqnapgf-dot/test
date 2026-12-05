import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Download,
  Expand,
  FileDown,
  Footprints,
  Layers3,
  Scale,
  ShieldAlert,
  X,
} from "lucide-react";
import { REPORT_FILENAME_STEM, REPORT_MD } from "./reportMarkdown";
import islandStepsRaw from "./assets/island-steps.svg?raw";
import hierarchyLadderRaw from "./assets/hierarchy-ladder.svg?raw";
import lampPowersetRaw from "./assets/lamp-powerset.svg?raw";
import queueOrdinalRaw from "./assets/queue-ordinal.svg?raw";

type Block =
  | { type: "h1" | "h2" | "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "quote"; lines: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "image"; alt: string; src: string };

const SVG_DATA: Record<string, string> = {
  "images/island-steps.svg": islandStepsRaw,
  "images/hierarchy-ladder.svg": hierarchyLadderRaw,
  "images/lamp-powerset.svg": lampPowersetRaw,
  "images/queue-ordinal.svg": queueOrdinalRaw,
};

function parseTableRow(line: string) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function parseMarkdown(md: string): Block[] {
  const lines = md.split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push({ type: "h1", text: line.slice(2).trim() });
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", text: line.slice(4).trim() });
      i++;
      continue;
    }
    if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) {
        quote.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", lines: quote });
      continue;
    }
    if (line.trim().startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = parseTableRow(lines[i]);
        const separator = cells.every((c) => /^:?-{3,}:?$/.test(c));
        if (!separator) rows.push(cells);
        i++;
      }
      blocks.push({ type: "table", rows });
      continue;
    }
    if (/^- /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^- /.test(lines[i])) {
        items.push(lines[i].slice(2));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }
    const image = line.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (image) {
      blocks.push({ type: "image", alt: image[1], src: image[2] });
      i++;
      continue;
    }
    const para: string[] = [line.trim()];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith(">") &&
      !lines[i].trim().startsWith("|") &&
      !/^- /.test(lines[i]) &&
      !/^\d+\.\s/.test(lines[i]) &&
      !/^!\[.*\]\(.*\)$/.test(lines[i])
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }
  return blocks;
}

function renderInline(text: string, keyPrefix: string) {
  const parts: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let n = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      parts.push(
        <strong key={`${keyPrefix}-${n++}`} className="font-semibold text-amber-100">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        parts.push(
          <a
            key={`${keyPrefix}-${n++}`}
            href={link[2]}
            target="_blank"
            rel="noreferrer"
            className="text-teal-300 underline decoration-teal-300/40 underline-offset-4 transition hover:text-teal-100"
          >
            {link[1]}
          </a>,
        );
      }
    }
    last = match.index + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function sectionId(title: string, index: number) {
  return `section-${index}-${title.replace(/[^\p{L}\p{N}]+/gu, "-")}`;
}

export default function App() {
  const blocks = useMemo(() => parseMarkdown(REPORT_MD), []);
  const sections = useMemo(() => {
    const result: { title: string; id: string; blocks: Block[] }[] = [];
    let current: { title: string; id: string; blocks: Block[] } | null = null;
    let sectionIndex = 0;
    for (const block of blocks) {
      if (block.type === "h1") continue;
      if (block.type === "h2") {
        current = { title: block.text, id: sectionId(block.text, sectionIndex++), blocks: [] };
        result.push(current);
      } else if (current) {
        current.blocks.push(block);
      }
    }
    return result;
  }, [blocks]);

  const horizontalId = sections.find((section) => section.title.includes("横向比较"))?.id ?? sections[0]?.id ?? "";
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const [progress, setProgress] = useState(0);
  const [downloaded, setDownloaded] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
      let current = sections[0]?.id ?? "";
      for (const section of sections) {
        const node = document.getElementById(section.id);
        if (node && node.getBoundingClientRect().top <= 150) current = section.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const downloadMarkdown = () => {
    let md = REPORT_MD;
    for (const [path, raw] of Object.entries(SVG_DATA)) {
      const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(raw)}`;
      md = md.split(`](${path})`).join(`](${dataUri})`);
    }
    const now = new Date();
    const filename = `【${now.getMonth() + 1}.${now.getDate()}】${REPORT_FILENAME_STEM}.md`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2800);
  };

  const renderBlock = (block: Block, index: number) => {
    const key = `block-${index}`;
    switch (block.type) {
      case "h3":
        return (
          <h3 key={key} className="mt-9 font-serif text-[1.35rem] font-bold leading-snug text-slate-50 first:mt-0">
            {block.text}
          </h3>
        );
      case "p": {
        const isCaption = /^图\s*\d+：/.test(block.text);
        const isRecord = block.text.startsWith("**记录：") || block.text.startsWith("**综合量级：");
        if (isCaption) {
          return (
            <p key={key} className="mt-3 text-center text-[0.82rem] leading-relaxed text-slate-500">
              {renderInline(block.text, key)}
            </p>
          );
        }
        if (isRecord) {
          return (
            <div key={key} className="my-6 rounded-xl border border-amber-300/25 bg-amber-300/[0.07] px-5 py-4 text-[0.98rem] leading-8 text-amber-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              {renderInline(block.text, key)}
            </div>
          );
        }
        return (
          <p key={key} className="mt-5 text-[1.02rem] leading-[1.95] text-slate-300">
            {renderInline(block.text, key)}
          </p>
        );
      }
      case "quote":
        return (
          <blockquote key={key} className="my-6 space-y-3 border-l-2 border-amber-300/70 bg-white/[0.035] px-5 py-4 text-slate-200">
            {block.lines.map((line, lineIndex) => (
              <p key={`${key}-${lineIndex}`} className="font-serif text-[1.03rem] leading-8">
                {renderInline(line, `${key}-${lineIndex}`)}
              </p>
            ))}
          </blockquote>
        );
      case "table":
        return (
          <div key={key} className="my-6 overflow-x-auto rounded-xl border border-white/10 bg-slate-950/40 shadow-[0_18px_50px_rgba(0,0,0,0.22)]">
            <table className="w-full min-w-[680px] border-collapse text-left text-[0.92rem] leading-7">
              <thead>
                <tr className="bg-white/[0.07] text-slate-100">
                  {block.rows[0]?.map((cell, cellIndex) => (
                    <th key={`${key}-h-${cellIndex}`} className="border-b border-white/10 px-4 py-3 font-semibold">
                      {renderInline(cell, `${key}-h-${cellIndex}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.slice(1).map((row, rowIndex) => (
                  <tr key={`${key}-r-${rowIndex}`} className="align-top odd:bg-white/[0.018] hover:bg-amber-300/[0.045]">
                    {row.map((cell, cellIndex) => (
                      <td
                        key={`${key}-c-${rowIndex}-${cellIndex}`}
                        className={`border-b border-white/[0.07] px-4 py-3 text-slate-300 ${cellIndex === 0 ? "whitespace-nowrap font-semibold text-slate-100" : ""}`}
                      >
                        {renderInline(cell, `${key}-c-${rowIndex}-${cellIndex}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "ul":
        return (
          <ul key={key} className="mt-5 space-y-3 text-[1rem] leading-8 text-slate-300">
            {block.items.map((item, itemIndex) => (
              <li key={`${key}-${itemIndex}`} className="relative pl-6">
                <span className="absolute left-0 top-[0.72rem] h-1.5 w-1.5 rounded-full bg-amber-300" />
                {renderInline(item, `${key}-${itemIndex}`)}
              </li>
            ))}
          </ul>
        );
      case "ol":
        return (
          <ol key={key} className="mt-5 space-y-3 text-[1rem] leading-8 text-slate-300">
            {block.items.map((item, itemIndex) => (
              <li key={`${key}-${itemIndex}`} className="relative pl-8">
                <span className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.07] text-xs font-bold text-amber-200">
                  {itemIndex + 1}
                </span>
                {renderInline(item, `${key}-${itemIndex}`)}
              </li>
            ))}
          </ol>
        );
      case "image":
        return (
          <figure key={key} className="group relative mt-8 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/50 shadow-[0_24px_70px_rgba(0,0,0,0.3)]">
            <img src={block.src} alt={block.alt} className="w-full" loading="lazy" />
            <button
              type="button"
              onClick={() => setLightbox({ src: block.src, alt: block.alt })}
              className="absolute right-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/70 px-3 py-2 text-xs font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100 focus:opacity-100"
              aria-label={`放大查看：${block.alt}`}
            >
              <Expand className="h-3.5 w-3.5" /> 放大
            </button>
          </figure>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#07101f] text-slate-100 antialiased">
      <div className="fixed inset-x-0 top-0 z-50 h-1 bg-white/5">
        <div className="h-full bg-gradient-to-r from-amber-300 via-teal-300 to-amber-300 transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>

      <header className="fixed inset-x-0 top-1 z-40 border-b border-white/[0.07] bg-[#07101f]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/10 font-serif text-xl text-amber-200">⊙</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-wide text-white">衡天⊙定级条目</span>
              <span className="block truncate text-xs text-slate-400">四足踏岛生物 · 《自在天》</span>
            </span>
          </a>
          <div className="flex items-center gap-2">
            <a href={`#${horizontalId}`} className="hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-teal-300/40 hover:text-teal-100 md:inline-flex">
              <Layers3 className="h-4 w-4" /> 全对象结算
            </a>
            <button type="button" onClick={downloadMarkdown} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-300 px-3 py-2.5 text-xs font-bold text-slate-950 shadow-[0_10px_30px_rgba(246,215,137,0.25)] transition hover:bg-amber-200 sm:gap-2 sm:px-5 sm:text-sm">
              {downloaded ? <Check className="h-4 w-4 shrink-0" /> : <Download className="h-4 w-4 shrink-0" />}
              <span className="sm:hidden">{downloaded ? "已生成" : "下载报告"}</span>
              <span className="hidden sm:inline">{downloaded ? "已生成 Markdown" : "下载 Markdown 报告"}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="pt-[68px]">
        <section className="relative isolate overflow-hidden">
          <img src="images/stepping-creature-hero.jpg" alt="四足踏岛生物驮着白发老头踏过浮岛台阶的概念图" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#07101f]/95 via-[#07101f]/68 to-[#07101f]/18" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-64 bg-gradient-to-t from-[#07101f] to-transparent" />
          <div className="mx-auto flex min-h-[720px] max-w-7xl flex-col justify-end px-4 pb-14 pt-36 sm:px-6 lg:px-8">
            <div className="max-w-3xl animate-[fadeUp_0.8s_ease-out]">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/45 px-4 py-2 text-xs tracking-[0.22em] text-amber-100 backdrop-blur">
                <BookOpen className="h-3.5 w-3.5" /> 衡天⊙ · 第五版 · 条目版本 2026-10-25
              </div>
              <p className="mb-3 text-sm font-medium tracking-[0.3em] text-teal-200">最高者专页 · 全文对象均已结算</p>
              <h1 className="font-serif text-5xl font-black leading-[1.08] text-white sm:text-6xl lg:text-7xl">四足踏岛生物</h1>
              <p className="mt-4 font-serif text-2xl text-slate-200">《自在天》</p>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg sm:leading-9">
                它不摧毁岛，也不掌控岛。它只是把下层无论怎样迭代自身都够不到的岛，一级一级踩了上去。
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-amber-300/25 bg-slate-950/60 p-5 backdrop-blur">
                  <div className="flex items-center gap-2 text-xs tracking-[0.2em] text-amber-200"><Scale className="h-4 w-4" /> 综合主档</div>
                  <div className="mt-3 font-serif text-3xl font-black text-white">⊙天·下 <span className="text-lg text-amber-200">论天下〔下〕</span></div>
                  <p className="mt-2 text-sm leading-6 text-slate-400">结构主档，不是能量主档；起点为不可达基数。</p>
                </div>
                <div className="rounded-2xl border border-teal-300/25 bg-slate-950/60 p-5 backdrop-blur">
                  <div className="flex items-center gap-2 text-xs tracking-[0.2em] text-teal-200"><ShieldAlert className="h-4 w-4" /> 保底量级</div>
                  <div className="mt-3 font-serif text-2xl font-black leading-snug text-white">外·二之上数级台阶</div>
                  <p className="mt-2 text-sm leading-6 text-slate-400">撤回不可达类比后，相对位置仍然成立。</p>
                </div>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button type="button" onClick={downloadMarkdown} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-200">
                  <FileDown className="h-4 w-4" /> 下载最终 Markdown
                </button>
                <a href="#section-0-作品信息" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:border-amber-300/50">
                  阅读完整条目 <ArrowDown className="h-4 w-4" />
                </a>
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs leading-5 text-slate-400">
                <Footprints className="h-4 w-4 shrink-0 text-teal-300" /> 页面正文与下载文件由同一份报告文本生成；下载时四张结构图会以内嵌图片写入 Markdown。
              </p>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 py-12 lg:grid-cols-[250px_minmax(0,1fr)] lg:py-16">
            <aside className="hidden lg:block">
              <div className="sticky top-24 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                <p className="px-2 pb-3 text-xs font-semibold tracking-[0.24em] text-slate-400">条目目录</p>
                <nav className="space-y-1">
                  {sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className={`block rounded-lg px-3 py-2 text-sm transition ${active === section.id ? "bg-amber-300/12 font-semibold text-amber-100" : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"}`}
                    >
                      {section.title}
                    </a>
                  ))}
                </nav>
                <div className="mt-5 border-t border-white/[0.08] px-2 pt-4 text-xs leading-6 text-slate-500">
                  证据标签与代字全称均在正文首次出现处展开，可独立阅读，不需要返回体系原文查表。
                </div>
              </div>
            </aside>

            <article className="min-w-0 rounded-[1.6rem] border border-white/[0.08] bg-[#0a1628]/90 px-5 py-8 shadow-[0_30px_100px_rgba(0,0,0,0.35)] sm:px-8 lg:px-12 lg:py-12">
              {sections.map((section, sectionIndex) => (
                <section key={section.id} id={section.id} className="scroll-mt-28 border-b border-white/[0.07] py-10 first:pt-0 last:border-b-0 last:pb-0">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="font-mono text-xs tracking-[0.25em] text-amber-300/80">{String(sectionIndex + 1).padStart(2, "0")}</span>
                    <span className="h-px flex-1 bg-gradient-to-r from-amber-300/35 to-transparent" />
                  </div>
                  <h2 className="font-serif text-[2rem] font-black leading-tight text-white">{section.title}</h2>
                  <div>{section.blocks.map((block, index) => renderBlock(block, index))}</div>
                </section>
              ))}

              <div className="mt-12 rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-300/[0.12] to-teal-300/[0.06] p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-bold text-white">取得可独立保存的条目原文</h2>
                <p className="mt-3 max-w-2xl leading-8 text-slate-300">下载文件为 UTF-8 编码的标准 Markdown，一级标题只有一个，四张结构图在下载时改为内嵌图片，因此离开本页面后仍可直接查看。</p>
                <button type="button" onClick={downloadMarkdown} className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-300 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-200">
                  {downloaded ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                  {downloaded ? "Markdown 已生成" : "下载 Markdown 报告"}
                </button>
              </div>
            </article>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/[0.07] bg-[#050b16]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>衡天⊙定级条目 · 四足踏岛生物（《自在天》） · 2026-10-25</p>
          <a href="#top" className="inline-flex items-center gap-2 text-slate-300 transition hover:text-amber-200"><ArrowUp className="h-4 w-4" /> 返回顶部</a>
        </div>
      </footer>

      {lightbox && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/92 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={lightbox.alt} onClick={() => setLightbox(null)}>
          <button type="button" className="absolute right-4 top-4 rounded-full border border-white/15 bg-white/[0.07] p-3 text-white" onClick={() => setLightbox(null)} aria-label="关闭大图">
            <X className="h-5 w-5" />
          </button>
          <img src={lightbox.src} alt={lightbox.alt} className="max-h-[88vh] max-w-[94vw] rounded-xl border border-white/15 object-contain shadow-2xl" onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
