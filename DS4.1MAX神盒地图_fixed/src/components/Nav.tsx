import { useEffect, useState } from "react";
import { ExternalLink, Menu, Search, X } from "lucide-react";
import { Brand } from "./Primitives";
import { source } from "../data/world";

export const sectionLinks = [
  { id: "atlas", label: "层级地图", en: "ATLAS", num: "Ⅰ" },
  { id: "chronicle", label: "原文脉络", en: "CHRONICLE", num: "Ⅱ" },
  { id: "elements", label: "三重要素", en: "ELEMENTS", num: "Ⅲ" },
  { id: "plates", label: "图版", en: "PLATES", num: "Ⅳ" },
  { id: "archive", label: "概念档案", en: "ARCHIVE", num: "Ⅴ" },
  { id: "lexicon", label: "词频", en: "LEXICON", num: "Ⅵ" },
  { id: "final", label: "终末之问", en: "THE END", num: "Ⅶ" },
];

export function Nav({
  menuOpen,
  setMenuOpen,
  onOpenPalette,
}: {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  onOpenPalette: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("atlas");

  useEffect(() => {
    let raf = 0;
    const update = () => {
      setScrolled(window.scrollY > 24);
      const offset = window.innerHeight * 0.34;
      let current = "top";
      for (const link of sectionLinks) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= offset) current = link.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const go = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      window.setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 20);
    }
  };

  return (
    <>
      <header className={`nav ${scrolled ? "scrolled" : ""}`}>
        <div className="container-wide nav-inner">
          <Brand onClick={() => go("top")} />
          <nav className="nav-links" aria-label="主导航">
            {sectionLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                className={`nav-link ${active === link.id ? "active" : ""}`}
                onClick={() => go(link.id)}
              >
                {link.label}
              </button>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="打开概念索引（⌘K）"
              title="概念索引 (⌘K)"
              onClick={onOpenPalette}
            >
              <Search size={15} strokeWidth={1.4} />
            </button>
            <button
              type="button"
              className="icon-btn menu-btn"
              aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={16} strokeWidth={1.4} /> : <Menu size={16} strokeWidth={1.4} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            INDEX OF PASSAGES · 目录
          </div>
          <div className="mobile-menu-links">
            {sectionLinks.map((link) => (
              <button
                type="button"
                key={link.id}
                className="mobile-menu-link"
                onClick={() => go(link.id)}
              >
                <span>{link.label}</span>
                <span className="mn">
                  {link.num} / {link.en}
                </span>
              </button>
            ))}
            <button type="button" className="mobile-menu-link" onClick={() => go("notes")}>
              <span>编者说明</span>
              <span className="mn">Ⅷ / NOTES</span>
            </button>
            <button
              type="button"
              className="mobile-menu-link"
              onClick={() => {
                setMenuOpen(false);
                onOpenPalette();
              }}
            >
              <span>全文索引</span>
              <span className="mn">
                SEARCH <Search size={11} style={{ display: "inline", marginLeft: 4 }} />
              </span>
            </button>
          </div>
          <div className="mobile-menu-footer">
            <span>
              神盒世界 · 无尽回廊
              <br />
              一部关于没有顶点的世界的视觉档案
            </span>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer noopener"
              style={{ color: "rgba(200,169,110,0.7)", textDecoration: "none" }}
            >
              原文 <ExternalLink size={11} style={{ display: "inline" }} />
            </a>
          </div>
        </div>
      )}
    </>
  );
}
