import React, { useMemo, useState } from "react";
import { FileText, Search, Download, Filter, Code2, Eye } from "lucide-react";
import rawWorkNotes from "../../work_notes.md?raw";

interface ParsedSection {
  id: string;
  heading: string;
  lines: string[];
  hasRevision: boolean;
}

export const WorkNotesExplorer: React.FC = () => {
  const [query, setQuery] = useState<string>("");
  const [onlyRevisions, setOnlyRevisions] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"structured" | "raw">("structured");

  const sections = useMemo<ParsedSection[]>(() => {
    const rawLines = rawWorkNotes.split(/\r?\n/);
    const result: ParsedSection[] = [];
    let current: ParsedSection = {
      id: "sec-0",
      heading: "文档扉页与说明",
      lines: [],
      hasRevision: false
    };

    rawLines.forEach((line, idx) => {
      if (/^##\s+|^###\s+/.test(line)) {
        if (current.lines.length > 0) {
          result.push(current);
        }
        current = {
          id: `sec-${idx}`,
          heading: line.replace(/^#{2,3}\s+/, "").trim(),
          lines: [],
          hasRevision: false
        };
      } else {
        if (line.includes("【后续修正记录")) {
          current.hasRevision = true;
        }
        current.lines.push(line);
      }
    });
    if (current.lines.length > 0) {
      result.push(current);
    }
    return result;
  }, []);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sections.filter((sec) => {
      if (onlyRevisions && !sec.hasRevision) return false;
      if (!q) return true;
      if (sec.heading.toLowerCase().includes(q)) return true;
      return sec.lines.some((l) => l.toLowerCase().includes(q));
    });
  }, [sections, query, onlyRevisions]);

  const handleDownload = () => {
    const blob = new Blob([rawWorkNotes], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "诡秘地海_弗坦量级评定工作笔记_work_notes.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderFormattedLine = (line: string, index: number) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed === "---") return null;

    if (trimmed.includes("【后续修正记录")) {
      return (
        <div
          key={index}
          className="my-2.5 rounded-xl border border-amber-500/40 bg-amber-950/25 px-4 py-3 text-xs md:text-sm text-amber-100 leading-relaxed"
        >
          {trimmed.replace(/^[-*>\s]+/, "")}
        </div>
      );
    }

    if (/^\d+\.\s+\*\*/.test(trimmed)) {
      return (
        <h5
          key={index}
          className="mt-5 mb-2 text-sm md:text-base font-bold text-[#2dd4bf] border-l-2 border-[#2dd4bf] pl-3"
        >
          {trimmed.replace(/\*\*/g, "")}
        </h5>
      );
    }

    if (trimmed.startsWith(">")) {
      return (
        <blockquote
          key={index}
          className="my-2 border-l-2 border-[#d4a853] bg-[#070b12] px-3.5 py-2 text-xs md:text-sm text-[#f3d285] rounded-r-lg"
        >
          {trimmed.replace(/^>\s*/, "").replace(/\*\*/g, "")}
        </blockquote>
      );
    }

    if (trimmed.startsWith("|")) {
      return (
        <div
          key={index}
          className="font-mono-num text-xs text-slate-300 bg-[#070b12] px-3 py-1.5 border-b border-slate-800/80 overflow-x-auto"
        >
          {trimmed}
        </div>
      );
    }

    return (
      <p key={index} className="text-xs md:text-sm text-slate-300 leading-relaxed my-1.5 pl-1">
        {trimmed.replace(/^[-*]\s+/, "• ").replace(/\*\*(.*?)\*\*/g, "$1")}
      </p>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-[#0b121e] p-5 md:p-7">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#2dd4bf] mb-1">
            <FileText className="w-3.5 h-3.5" />
            Primary Working Dossier · 全书顺序通读工作笔记原件（work_notes.md）
          </div>
          <h3 className="text-xl md:text-2xl font-serif-sc font-bold text-slate-100">
            完整工作笔记查阅、回溯修正检索与原件下载
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            直接同步项目根目录 <code className="text-[#d4a853]">./work_notes.md</code> 全文（共 {rawWorkNotes.split(/\r?\n/).length} 行，覆盖第 1～10 批共 37 组核心原文条目与全部回溯修改记录）
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === "structured" ? "raw" : "structured")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-[#070b12] hover:bg-slate-800 text-xs font-medium text-slate-200 cursor-pointer transition-colors"
          >
            {viewMode === "structured" ? (
              <>
                <Code2 className="w-3.5 h-3.5 text-[#2dd4bf]" />
                切换 Markdown 源码视图
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#2dd4bf]" />
                切换结构化卡片视图
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#d4a853] hover:bg-[#e0b868] text-slate-950 text-xs font-bold cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            导出 work_notes.md
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 my-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入章号或关键词检索（如：第二百一十八章、神血、蚊帐、002、拉普拉斯、证伪）..."
            className="w-full rounded-xl bg-[#070b12] border border-slate-700/80 pl-10 pr-4 py-2.5 text-xs md:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#2dd4bf]"
          />
        </div>

        <button
          type="button"
          onClick={() => setOnlyRevisions(!onlyRevisions)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all shrink-0 ${
            onlyRevisions
              ? "bg-amber-500/20 border-amber-400/50 text-amber-200"
              : "bg-[#070b12] border-slate-700/80 text-slate-300 hover:border-slate-600"
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          仅看含【后续修正记录】章节
        </button>
      </div>

      {viewMode === "raw" ? (
        <pre className="rounded-xl bg-[#06090f] border border-slate-800 p-4 text-xs text-slate-300 font-mono-num overflow-x-auto max-h-[680px] overflow-y-auto whitespace-pre-wrap leading-relaxed">
          {rawWorkNotes}
        </pre>
      ) : (
        <div className="space-y-4 max-h-[720px] overflow-y-auto pr-1">
          {filteredSections.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-400">
              未匹配到符合筛选条件的笔记段落，请尝试清空关键词或关闭过滤开关。
            </div>
          ) : (
            filteredSections.map((sec) => (
              <div
                key={sec.id}
                className="rounded-xl border border-slate-800/90 bg-[#080d17] p-4 md:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-slate-800/80">
                  <h4 className="text-base md:text-lg font-serif-sc font-bold text-[#f3d285]">
                    {sec.heading}
                  </h4>
                  {sec.hasRevision && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/35">
                      含跨批次推翻/补充修正记录
                    </span>
                  )}
                </div>
                <div>
                  {sec.lines.map((line, idx) => renderFormattedLine(line, idx))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
