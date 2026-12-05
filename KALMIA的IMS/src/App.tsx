import { useEffect, useMemo, useState } from "react";
import { ArrowUp, Eye, HardDriveDownload, Loader2, CheckCircle2 } from "lucide-react";
import Cover from "./components/Cover";
import Charter from "./components/Charter";
import Grading from "./components/Grading";
import Structure from "./components/Structure";
import Ledger from "./components/Ledger";
import Codex from "./components/Codex";
import ExportPanel from "./components/ExportPanel";
import Emblem from "./components/Emblem";
import { ClearanceContext } from "./components/ui";
import { exportSingleFile } from "./utils/exportHtml";
import { META } from "./data/ims";

const NAV = [
  { id: "cover", no: "00", label: "监测总览" },
  { id: "charter", no: "01", label: "章程沿革" },
  { id: "grading", no: "02", label: "分级体系" },
  { id: "structure", no: "03", label: "组织架构" },
  { id: "ledger", no: "04", label: "案例索引" },
  { id: "codex", no: "05", label: "创作宪法" },
  { id: "export", no: "06", label: "档案导出" },
];

function useScrollSpy() {
  const [active, setActive] = useState("cover");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}

export default function App() {
  const [level, setLevel] = useState<2 | 4>(4);
  const [quickExport, setQuickExport] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const active = useScrollSpy();
  const ctx = useMemo(() => ({ level, setLevel }), [level]);

  const doQuickExport = async () => {
    if (quickExport === "busy") return;
    setQuickExport("busy");
    try {
      await exportSingleFile();
      setQuickExport("ok");
    } catch {
      setQuickExport("err");
      // 失败时引导到导出面板查看原因
      document.getElementById("export")?.scrollIntoView({ behavior: "smooth" });
    }
    setTimeout(() => setQuickExport("idle"), 2600);
  };

  return (
    <ClearanceContext.Provider value={ctx}>
      <div className="relative min-h-screen">
        {/* 环境层 */}
        <div className="fixed inset-0 bg-grid pointer-events-none" aria-hidden />
        <div className="fixed inset-0 bg-noise pointer-events-none" aria-hidden />
        <div className="fixed inset-0 bg-vignette pointer-events-none" aria-hidden />
        <div className="fixed inset-x-0 top-0 h-40 scanline pointer-events-none" aria-hidden />
        <div
          className="fixed inset-x-0 top-0 h-64 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(217,164,65,0.06), transparent 70%)" }}
          aria-hidden
        />

        {/* 页首 */}
        <header className="sticky top-0 z-50 border-b border-line bg-abyss/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="flex items-center gap-3 h-14">
              <a href="#cover" className="flex items-center gap-2.5 shrink-0 group">
                <span className="text-brass group-hover:rotate-45 transition-transform duration-500">
                  <Emblem size={30} />
                </span>
                <span className="font-display font-bold tracking-[0.3em] text-ink">IMS</span>
                <span className="hidden xl:inline font-mono text-[9px] text-faint tracking-[0.2em] border-l border-line pl-3">
                  {META.docCode} · {META.revision}
                </span>
              </a>

              <nav className="hidden lg:flex items-center gap-0.5 ml-4" aria-label="章节导航">
                {NAV.map((n) => (
                  <a
                    key={n.id}
                    href={`#${n.id}`}
                    className={`px-2.5 py-1.5 text-xs font-medium tracking-wider transition-colors border-b-2 ${
                      active === n.id
                        ? "text-brass border-brass"
                        : "text-dim border-transparent hover:text-ink"
                    }`}
                  >
                    <span className="font-mono text-[9px] mr-1 opacity-60">{n.no}</span>
                    {n.label}
                  </a>
                ))}
              </nav>

              <div className="ml-auto flex items-center gap-2.5">
                {/* 权限视角切换 */}
                <div
                  className="flex items-center border border-line2 font-mono text-[10px]"
                  role="group"
                  aria-label="浏览权限视角"
                  title="切换浏览视角，体验档案涂黑"
                >
                  <span className="hidden sm:flex items-center gap-1 px-2 text-faint">
                    <Eye size={11} /> 视角
                  </span>
                  {([2, 4] as const).map((l) => (
                    <button
                      key={l}
                      onClick={() => setLevel(l)}
                      className={`px-2.5 py-1.5 transition-colors ${
                        level === l ? "bg-teal/15 text-teal font-semibold" : "text-faint hover:text-ink"
                      }`}
                      aria-pressed={level === l}
                    >
                      L{l}
                    </button>
                  ))}
                </div>
                {/* 快速导出 */}
                <button
                  onClick={doQuickExport}
                  className="panel-cut inline-flex items-center gap-1.5 bg-brass text-abyss font-display font-bold text-xs px-3.5 py-2 hover:bg-paper transition-colors"
                  title="一键导出单文件 HTML 到下载文件夹"
                >
                  {quickExport === "busy" ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : quickExport === "ok" ? (
                    <CheckCircle2 size={13} />
                  ) : (
                    <HardDriveDownload size={13} />
                  )}
                  <span className="hidden sm:inline">
                    {quickExport === "ok" ? "已导出" : quickExport === "busy" ? "封装中" : "一键导出"}
                  </span>
                </button>
              </div>
            </div>

            {/* 移动端导航 */}
            <nav className="lg:hidden flex gap-1 overflow-x-auto pb-2 -mx-1 px-1" aria-label="章节导航（移动端）">
              {NAV.map((n) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  className={`shrink-0 px-2.5 py-1 text-[11px] tracking-wider border transition-colors ${
                    active === n.id
                      ? "text-brass border-brass/50 bg-brass/10"
                      : "text-dim border-line hover:text-ink"
                  }`}
                >
                  {n.no} {n.label}
                </a>
              ))}
            </nav>
          </div>
        </header>

        {/* 正文 */}
        <main className="relative max-w-7xl mx-auto px-4 md:px-8 pb-24">
          <Cover />
          <Charter />
          <Grading />
          <Structure />
          <Ledger />
          <Codex />
          <ExportPanel />
        </main>

        {/* 页脚 */}
        <footer className="relative border-t border-line bg-deep/80">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex items-center gap-4">
                <span className="text-brass/80"><Emblem size={52} /></span>
                <div>
                  <div className="font-display font-bold text-ink tracking-wider">
                    {META.abbr} · {META.nameZh}
                  </div>
                  <div className="font-mono text-[10px] text-faint tracking-[0.18em] mt-1">
                    {META.mottoLatin}
                  </div>
                </div>
              </div>
              <div className="md:ml-auto md:text-right">
                <p className="font-mono text-[10px] leading-5 text-faint tracking-wider">
                  {META.docCode} · {META.revision} · 通用基础设定文档
                  <br />
                  虚构世界观，与任何现实组织无关 · 实景配图来自 Pexels 图库（外链）
                  <br />
                  真实历史条目之日期与数据经多来源交叉核对
                </p>
              </div>
              <a
                href="#cover"
                className="self-start md:self-auto inline-flex items-center gap-1.5 border border-line2 px-3 py-2 font-mono text-[11px] text-dim hover:text-brass hover:border-brass transition-colors"
              >
                <ArrowUp size={13} /> 返回台首
              </a>
            </div>
            <div className="mt-8 flex items-center gap-4">
              <div className="barcode h-6 w-40 text-line2" aria-hidden />
              <span className="font-mono text-[9px] text-faint tracking-[0.3em]">
                IMS-BASE-000 · 7.2 · THE LEDGER KEEPS EVERYTHING
              </span>
            </div>
          </div>
        </footer>
      </div>
    </ClearanceContext.Provider>
  );
}