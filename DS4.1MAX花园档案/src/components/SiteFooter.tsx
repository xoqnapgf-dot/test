import { ArrowUp, ShieldCheck } from "lucide-react";
import { characters, storySources } from "../data/archive";
import { useArchive } from "../lib/archive-context";
import { AudioToggle, navItems } from "./Chrome";

export function SiteFooter() {
  const { goSection, openPalette, bookmarks } = useArchive();
  const sealed = bookmarks.length;

  return (
    <footer className="site-footer" aria-labelledby="colophon-title">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="mark">
              <i>G</i>
              <div>
                <b id="colophon-title">花园档案</b>
                <span>THE GARDEN DOSSIER / 设定档案</span>
              </div>
            </div>
            <p>
              一份关于『花园』的二手档案。原文取自用户提供的 46 页 PDF《“花园”系列》；
              人物肖像与场景图均为本档案制作的概念重构，不是原典插图，也不代表原作者的视觉设定。
            </p>
            <p style={{ marginTop: 11 }}>
              本档案为虚构作品研究 / 展示用途。原文著作权归原作者所有；请以原档为准核对一切语义与出处。
            </p>
            <div className="footer-hint">
              <kbd>⌘ K</kbd> 检索全档案
              <span style={{ opacity: 0.4 }}>/</span>
              ESC 关闭卷宗
            </div>
            <button
              className="btn btn--quiet"
              style={{ marginTop: 18 }}
              onClick={openPalette}
            >
              打开档案检索
            </button>
          </div>

          <div className="footer-col">
            <h4>INDEX / 章节</h4>
            <div className="footer-nav">
              {navItems.map((item) => (
                <button key={item.id} onClick={() => goSection(item.id)}>
                  {item.num} — {item.label}
                </button>
              ))}
            </div>
            <div className="footer-seal">
              <i>✦</i>
              已封存 {String(sealed).padStart(2, "0")} 项
            </div>
          </div>

          <div className="footer-col">
            <h4>SOURCE / 资料说明</h4>
            <p className="small">
              <strong>原档：</strong>《“花园”系列》，46 页，用户提供 PDF。
              <br />
              <strong>处理：</strong>文本提取、二次整理、引文核对、概念校勘、视觉再创作。
            </p>
            <p className="small">
              <strong>涉及卷宗：</strong>
              {storySources.join(" / ")}
            </p>
            <h4 style={{ marginTop: 22 }}>COLOPHON / 制作</h4>
            <p className="small">
              字体：Cormorant Garamond、Manrope、IBM Plex Mono、Cinzel、Bebas Neue、Courier Prime，
              中文使用系统宋体 / 黑体字体栈。
              图像：生成模型制作的概念图；坐标场景、纹样、拓扑与动画：CSS / SVG 绘制，全部本地化，无外链。
            </p>
            <div className="footer-seal">
              <ShieldCheck size={12} strokeWidth={1.3} aria-hidden="true" />
              本页不构成数学或哲学事实声明
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 THE GARDEN DOSSIER / A FICTIONAL ARCHIVE</span>
          <span>
            {characters.length} FIGURES · 05 COORDINATES · 06 CONCEPTS · FIRST EDITION
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <AudioToggle />
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="回到档案封面"
            >
              回到封面 <ArrowUp size={10} strokeWidth={1.5} aria-hidden="true" style={{ display: "inline" }} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
