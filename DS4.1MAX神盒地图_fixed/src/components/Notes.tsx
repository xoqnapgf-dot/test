import { ArrowUp, Check, ExternalLink, Minus } from "lucide-react";
import { entries, source, stages } from "../data/world";
import { Brand, Reveal, SealMark } from "./Primitives";
import { sectionLinks } from "./Nav";

const methodRows = [
  {
    n: "01",
    title: "文本来源",
    body: "本档案依据用户提供的《旧神盒世界》文本编排。原文已下载到本地并完整通读；原始文件共 166,150 字节、55,933 字符、61 行（含标点与换行）。所有引文均来自该文件，未使用外部二手概述代替原文。",
  },
  {
    n: "02",
    title: "引文核对",
    body: "37 条档案摘录及过场、序章引文全部经脚本逐段回查原文，省略号分隔的每一段都必须能在原文中找到。带「原文摘录 / VERBATIM」标记的内容为逐字引用；「编者按 / EDITORIAL」的释义为本档案撰写。",
  },
  {
    n: "03",
    title: "视觉编排",
    body: "层图的五个台座、节点位置与颜色是本档案的编辑设计。十二阶段的顺序遵循原文；上层节点只选取部分代表，未穷举。台座高度、节点大小与亮度都不表示任何可计算的强弱。",
  },
  {
    n: "04",
    title: "未声称的事项",
    body: "本档案没有对原文的虚构层级做数学证明，没有给出任何力量数值，也没有声称某一位存在是「最终最强」。原文自身反复取消「顶点」与「终极」的绝对性，任何排名式结论都会与文本相冲突。",
  },
  {
    n: "05",
    title: "技术说明",
    body: "项目为 React + Vite 构建；字体经子集化后随包提供，十幅插图为本项目生成的概念图版并打包在站点内；词频与篇幅数据由脚本对原文文件直接统计。交互地图使用实时投影计算、支持拖动/缩放/键盘操作；动效遵循 prefers-reduced-motion。",
  },
];

const checks = [
  "39 条引文已逐段回查原文（37 条档案 + 过场与序章）",
  "地图节点与台座分组有文字说明",
  "移动端节点提供选择器替代悬停",
  "弹层支持 Escape 关闭与键盘焦点",
  "减少动态偏好会关闭自动巡游",
  "字体与插图不依赖外部图床",
];

export function Notes({ onNavigate }: { onNavigate: (id: string) => void }) {
  return (
    <>
      <section className="section notes" id="notes" aria-labelledby="notes-title">
        <div className="container-editorial">
          <Reveal>
            <div className="notes-layout">
              <div>
                <div className="eyebrow" style={{ marginBottom: 18 }}>
                  NOTES · 编者说明
                </div>
                <h2 className="display-title" id="notes-title">
                  把话说清楚，
                  <br />
                  <span className="gold-text">再谈无尽。</span>
                  <small>SOURCES, LIMITS, AND WHAT WAS CHECKED</small>
                </h2>
                <div className="notes-copy mt-7">
                  <p>
                    这是一份 <strong>视觉解读</strong>，不是原文的重制版，也不是官方设定集。原作的层级、术语与叙述都属于原作者；
                    本档案只做三件事：把关键概念编成可检索的目录，把逐字摘录与编者解释分开，把文本里的「无止境」转译成可以实际操作的界面。
                  </p>
                  <p>
                    你可以把这里当成参观一座不可能建成的博物馆：地图是展陈方式，不是原文的插图；注释是导览，不是判决。
                    若有任何一处与原文不一致，以原文为准。
                  </p>
                </div>
                <div className="source-card">
                  <h4>PRIMARY SOURCE</h4>
                  <p>
                    《旧神盒世界》· 用户提供的 GitHub 文本
                    <br />
                    {source.charCount.toLocaleString("en-US")} 字符 · {source.lineCount} 行 · 作者信息未在文件内明确署名
                  </p>
                  <a href={source.url} target="_blank" rel="noreferrer noopener">
                    打开原文文件 <ExternalLink size={11} />
                  </a>
                </div>
                <div className="mt-7 grid grid-cols-2 gap-px border border-[rgba(208,191,157,0.12)] bg-[rgba(208,191,157,0.1)] sm:grid-cols-3">
                  {[
                    [`${String(stages.length).padStart(2, "0")}`, "原文阶段"],
                    ["03", "支柱要素"],
                    [`${String(entries.length).padStart(2, "0")}`, "档案条目"],
                    ["24", "词频统计项"],
                    ["10", "本地图版"],
                    ["∞", "拒绝终点"],
                  ].map(([value, label]) => (
                    <div key={label} className="bg-[#050d0a] px-4 py-5">
                      <div className="font-latin text-[24px] leading-none text-[rgba(200,169,110,0.82)]">
                        {value}
                      </div>
                      <div className="mt-2 text-[9px] tracking-[0.12em] text-[rgba(150,173,161,0.55)]">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="notes-list">
                  {methodRows.map((row) => (
                    <div className="notes-row" key={row.n}>
                      <span className="n">{row.n}</span>
                      <div>
                        <h4>{row.title}</h4>
                        <p>{row.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-7 border border-[rgba(134,194,179,0.16)] bg-[rgba(134,194,179,0.035)] p-5">
                  <div className="mb-4 flex items-center gap-2 text-[9px] tracking-[0.16em] text-[rgba(134,194,179,0.7)]">
                    <Check size={12} /> 已完成的自查
                  </div>
                  <ul className="m-0 grid list-none gap-2.5 p-0">
                    {checks.map((check) => (
                      <li
                        key={check}
                        className="flex items-start gap-2.5 text-[10.5px] leading-[1.8] text-[rgba(171,193,181,0.72)]"
                      >
                        <Check size={11} className="mt-[3px] shrink-0 text-[rgba(134,194,179,0.7)]" />
                        {check}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-4 flex items-start gap-2.5 border border-[rgba(200,169,110,0.14)] p-4">
                  <Minus size={12} className="mt-[3px] shrink-0 text-[rgba(200,169,110,0.6)]" />
                  <p className="m-0 text-[10px] leading-[1.9] text-[rgba(166,182,172,0.58)]">
                    图片为生成式概念图版，不是原文插图，也不声称再现原文的真实面貌。它们只承担展示与导航的功能。
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="footer">
        <span className="footer-infinity" aria-hidden="true">
          ∞
        </span>
        <div className="container-wide">
          <div className="footer-main">
            <div className="footer-brand">
              <Brand onClick={() => onNavigate("top")} />
              <p className="footer-note">
                神盒世界 · 无尽回廊。一个关于没有顶点的世界、描述本身的限度，以及为什么仍要继续阅读的视觉档案。
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="seal-inline" aria-hidden="true">
                  <SealMark className="h-7 w-7 text-[rgba(200,169,110,0.6)]" />
                </span>
                <span className="text-[9px] uppercase leading-[1.6] tracking-[0.16em] text-[rgba(152,174,162,0.45)]">
                  Archive of the endless
                  <br />
                  First edition · 2026
                </span>
              </div>
            </div>
            <div className="footer-col">
              <h5>Navigate</h5>
              {sectionLinks.map((link) => (
                <button key={link.id} type="button" onClick={() => onNavigate(link.id)}>
                  {link.label}
                </button>
              ))}
              <button type="button" onClick={() => onNavigate("lexicon")}>
                原文词频
              </button>
              <button type="button" onClick={() => onNavigate("notes")}>
                编者说明
              </button>
            </div>
            <div className="footer-col">
              <h5>Elsewhere</h5>
              <a href={source.url} target="_blank" rel="noreferrer noopener">
                原文文件 <ExternalLink size={10} style={{ display: "inline", marginLeft: 4 }} />
              </a>
              <button type="button" onClick={() => onNavigate("top")}>
                回到页首 <ArrowUp size={10} style={{ display: "inline", marginLeft: 4 }} />
              </button>
              <p className="mt-4 text-[9px] leading-[1.9] text-[rgba(138,161,149,0.4)]">
                原文版权归原作者。本页为独立视觉解读。
                <br />
                字体：Noto Serif SC / Noto Sans SC / Cormorant Garamond，均已本地子集化。
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 THE BOX OF GODS · VISUAL READING ROOM. NO FINAL FLOOR.</p>
            <p>所有图片：本站生成并打包 · 10 幅概念图版</p>
          </div>
        </div>
      </footer>
    </>
  );
}
