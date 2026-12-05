import { useState } from "react";
import { CheckCircle2, Download, FileArchive, FileCode2, HardDriveDownload, Info, Loader2, WifiOff } from "lucide-react";
import { exportSingleFile, formatBytes } from "../utils/exportHtml";
import { Chip, Reveal, SectionHead } from "./ui";

type State =
  | { s: "idle" }
  | { s: "working" }
  | { s: "done"; method: string; size: string; filename: string }
  | { s: "error"; msg: string };

export default function ExportPanel() {
  const [state, setState] = useState<State>({ s: "idle" });

  const run = async () => {
    setState({ s: "working" });
    try {
      // 让状态动画有一帧可见
      await new Promise((r) => setTimeout(r, 350));
      const r = await exportSingleFile();
      setState({
        s: "done",
        method: r.method === "source" ? "构建源码直取" : "DOM 快照序列化",
        size: formatBytes(r.bytes),
        filename: r.filename,
      });
    } catch (e) {
      setState({ s: "error", msg: e instanceof Error ? e.message : String(e) });
    }
  };

  return (
    <section id="export" className="pt-20 md:pt-28">
      <SectionHead
        index="06"
        code="ARCHIVE EXPORT"
        title="档案导出"
        en="One-File"
        desc="把整座学会装进一个文件。点击导出，浏览器会将本站完整打包为一个单文件 HTML 存入你的下载文件夹——双击即可离线打开，也可直接部署到任何静态托管。"
      />

      <div className="grid lg:grid-cols-5 gap-8 items-start">
        <Reveal className="lg:col-span-3">
          <div className="panel-cut border border-brass/40 bg-panel p-6 md:p-8 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 text-line/60 pointer-events-none">
              <FileArchive size={160} strokeWidth={0.6} />
            </div>
            <div className="relative">
              <Chip tone="brass">SELF-CONTAINED · 单文件</Chip>
              <h3 className="mt-3 font-display font-bold text-2xl text-ink">一键构建 · 单文件档案</h3>
              <p className="mt-2 text-sm leading-7 text-dim max-w-xl">
                全部脚本、样式与字体以内联形式封装进同一个 HTML；不依赖 node_modules、不依赖构建环境、不发起任何代码级网络请求。
              </p>

              <button
                onClick={run}
                disabled={state.s === "working"}
                className="mt-6 panel-cut inline-flex items-center gap-2.5 bg-brass text-abyss font-display font-bold px-7 py-3.5 text-base hover:bg-paper active:translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-wait"
              >
                {state.s === "working" ? (
                  <><Loader2 size={19} className="animate-spin" /> 正在封装档案…</>
                ) : (
                  <><HardDriveDownload size={19} /> 生成并下载单文件 HTML</>
                )}
              </button>

              <div className="mt-5 min-h-[52px]">
                {state.s === "idle" && (
                  <p className="flex items-start gap-2 font-mono text-[11px] leading-5 text-faint">
                    <Info size={13} className="mt-0.5 shrink-0" />
                    文件将保存至浏览器默认下载文件夹，文件名：IMS-基础设定档案-单文件版.html
                  </p>
                )}
                {state.s === "working" && (
                  <p className="font-mono text-[11px] leading-5 text-brass">校验内联完整性 → 序列化 → 写出…</p>
                )}
                {state.s === "done" && (
                  <div className="row-in flex items-start gap-2 border border-teal/40 bg-teal/[0.07] px-4 py-3">
                    <CheckCircle2 size={16} className="text-teal mt-0.5 shrink-0" />
                    <div className="font-mono text-[11px] leading-5 text-dim">
                      <span className="text-teal font-semibold">导出成功</span> · {state.size} · 方式：{state.method}
                      <br />已保存：{state.filename} —— 双击即可离线浏览全部设定。
                    </div>
                  </div>
                )}
                {state.s === "error" && (
                  <div className="row-in flex items-start gap-2 border border-alert/40 bg-alert/[0.07] px-4 py-3">
                    <WifiOff size={16} className="text-alert mt-0.5 shrink-0" />
                    <p className="font-mono text-[11px] leading-5 text-dim">{state.msg}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-2 space-y-4">
          <Reveal delay={1}>
            <div className="border border-line bg-panel p-5">
              <div className="flex items-center gap-2 font-display font-bold text-sm text-ink">
                <FileCode2 size={15} className="text-teal" /> 文件里有什么
              </div>
              <ul className="mt-3 space-y-2 text-[13px] leading-6 text-dim">
                <li className="flex gap-2"><span className="text-teal">✓</span>全部六个章节的设定文档与交互（分级试算、索引检索、权限演示）</li>
                <li className="flex gap-2"><span className="text-teal">✓</span>内联 JS / CSS / 显示字体（data URI），零代码外链</li>
                <li className="flex gap-2"><span className="text-teal">✓</span>会徽与监测示意图为内置矢量，永不丢失</li>
                <li className="flex gap-2"><span className="text-brass">◐</span>实景配图为外链图库：联网时显示，离线时自动隐藏，不影响任何功能</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={2}>
            <div className="border border-line bg-panel p-5">
              <div className="flex items-center gap-2 font-display font-bold text-sm text-ink">
                <Download size={15} className="text-brass" /> 三种使用方式
              </div>
              <ol className="mt-3 space-y-2 text-[13px] leading-6 text-dim list-none">
                <li><span className="font-mono text-brass mr-2">01</span>本地：双击 HTML，任何现代浏览器直接打开</li>
                <li><span className="font-mono text-brass mr-2">02</span>托管：上传到 GitHub Pages / Netlify / 任意静态空间</li>
                <li><span className="font-mono text-brass mr-2">03</span>分发：作为设定集附件发送，接收方无需安装任何东西</li>
              </ol>
              <p className="mt-3 pt-3 border-t border-line font-mono text-[10px] leading-5 text-faint tracking-wider">
                在已导出的单文件里再次点击导出，同样有效（DOM 快照路径）。
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}