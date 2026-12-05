import { useEffect, useRef } from "react";
import { Bookmark, BookmarkCheck, ChevronRight, MapPin, X } from "lucide-react";
import { locations } from "../data/archive";
import { resolveArchiveImage } from "../data/embedded-images";
import { useArchive } from "../lib/archive-context";
import { useLockBody } from "../lib/hooks";
import { SceneFor } from "./scenes";

export function LocationSheet({ id }: { id: string }) {
  const { navigate, isBookmarked, toggleBookmark, paletteOpen } = useArchive();
  const location = locations.find((item) => item.id === id);
  const closeRef = useRef<HTMLButtonElement>(null);
  useLockBody(true);

  useEffect(() => {
    document.title = location
      ? `${location.name} / ${location.en} · 花园档案`
      : "未知坐标 · 花园档案";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !paletteOpen) navigate("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, paletteOpen]);

  if (!location) {
    return (
      <div className="sheet-overlay loc-sheet">
        <div className="sheet-scroll">
          <div className="sheet-toolbar">
            <span>COORDINATE NOT FOUND</span>
            <button className="dz-close" onClick={() => navigate("/")}>
              <span>关闭</span><X size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="sheet-missing">
            <span className="mono">NO SUCH COORDINATE</span>
            <h1>地图上没有这个坐标</h1>
            <button className="btn btn--gold" onClick={() => navigate("/")}>返回档案</button>
          </div>
        </div>
      </div>
    );
  }

  const sealed = isBookmarked("location", location.id);
  const isHotel = location.visual === "hotel";

  return (
    <div
      className={`sheet-overlay loc-sheet loc--${location.visual}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${location.name}坐标档案`}
      style={{ "--sheet-accent": location.accent } as React.CSSProperties}
    >
      <div className="sheet-toolbar">
        <div className="dz-file">
          <span className="dz-file-mark">{location.index}</span>
          <span>{location.name} / {location.en}</span>
          <span className="dz-file-sep" aria-hidden="true" />
          <span className="dz-file-type">坐标档案</span>
        </div>
        <div className="dz-toolbar-actions">
          <button
            className={`dz-seal ${sealed ? "is-sealed" : ""}`}
            aria-pressed={sealed}
            onClick={() =>
              toggleBookmark({
                kind: "location",
                id: location.id,
                title: location.name,
                meta: location.category,
              })
            }
          >
            {sealed ? <BookmarkCheck size={12} strokeWidth={1.4} /> : <Bookmark size={12} strokeWidth={1.4} />}
            <span>{sealed ? "已封存" : "封存"}</span>
          </button>
          <button
            className="dz-close"
            ref={closeRef}
            onClick={() => navigate("/")}
            aria-label="关闭坐标档案"
          >
            <span>关闭</span><X size={14} strokeWidth={1.4} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="sheet-scroll">
        <div className="loc-inner">
          <header className="loc-head">
            <span className="loc-index">{location.index} / COORDINATE</span>
            <span>{location.category}</span>
            <span className="loc-coordinate">
              <MapPin size={10} strokeWidth={1.3} aria-hidden="true" />
              {location.coordinates}
            </span>
          </header>

          <div className="loc-hero">
            <div className="loc-hero-art">
              {location.image && (
                <img
                  className="loc-scene-image"
                  src={location.image}
                  alt={`${location.name}的概念场景图；不是原典插图。`}
                />
              )}
              {location.visual !== "hotel" && (
                <span className="loc-scene-overlay" aria-hidden="true">
                  <SceneFor visual={location.visual} variant="hero" />
                </span>
              )}
              {location.visual === "hotel" && <span className="loc-hotel-keys" aria-hidden="true">∞ / 1 — ℵ₀</span>}
              {location.visual === "agate" && <span className="loc-evidence-tape" aria-hidden="true">DO NOT ENTER / 004</span>}
              <div className="loc-hero-shade" aria-hidden="true" />
            </div>
            <div className="loc-title">
              <span className="loc-eyebrow">{location.index} / {location.en}</span>
              <h1>{location.name}</h1>
              <span className="loc-en">{location.category}</span>
              <p>{location.summary}</p>
              {location.imageCaption && (
                <span className="loc-image-credit">
                  {location.imageCaption}
                  {location.imageCredit ? ` / ${location.imageCredit}` : ""}
                </span>
              )}
              {isHotel && (
                <div className="loc-hotel-badge" aria-hidden="true">
                  <span>VACANCY</span>
                  <strong>ALWAYS</strong>
                  <span>ROOMS</span>
                  <strong>ℵ₀</strong>
                </div>
              )}
            </div>
          </div>

          <div className="loc-content">
            <div className="loc-facts">
              <span className="loc-label">FIELD DATA / 现场登记</span>
              <dl>
                {location.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="loc-quotes">
              <span className="loc-label">原文坐标 / TEXTUAL COORDINATES</span>
              {location.quotes.map((quote) => (
                <blockquote key={quote.source}>
                  {quote.text}
                  <cite>{quote.source}</cite>
                </blockquote>
              ))}
            </div>
          </div>

          <div className="loc-sections">
            {location.sections.map((section, index) => (
              <section key={section.title}>
                <span className="loc-section-index">0{index + 1}</span>
                <div>
                  <h2>{section.title}</h2>
                  <p>{section.body}</p>
                </div>
              </section>
            ))}
          </div>

          {location.visual === "gallery" && (
            <div className="loc-vitrines">
              <figure className="loc-vitrine-plate">
                <img
                  src={resolveArchiveImage("./images/gallery-orbs.jpg")}
                  alt="陈列馆夜间球体标本概念显影图"
                 
                  decoding="async"
                />
                <figcaption>
                  <span>EXHIBIT PLATE / 专属宇宙球体标本</span>
                  <span>ARCHIVE DARKROOM RECONSTRUCTION</span>
                </figcaption>
              </figure>
              <div className="loc-vitrine-grid" aria-label="陈列馆中的宇宙标本（概念示意）">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className={`is-orb-${(index % 3) + 1}`}>
                    <span />
                    <em>ASSIGNED {String(index + 1).padStart(2, "0")}</em>
                  </div>
                ))}
              </div>
              <aside className="loc-vitrine-note">
                <span className="loc-label">EXHIBIT LOG / 陈列记录</span>
                <p>
                  展柜不是隐喻：它们是权限。每一个球体内部都有一个专属宇宙，边界由算力墙锁死；
                  只有委员会能开启通往下一层的门。
                </p>
                <dl>
                  <div><dt>展柜</dt><dd>06 / 仅示意</dd></div>
                  <div><dt>开启权限</dt><dd>委员会 · 未授予</dd></div>
                  <div><dt>离境许可</dt><dd>不存在</dd></div>
                </dl>
              </aside>
            </div>
          )}

          <div className="loc-caveat">
            <span className="loc-label">ARCHIVE NOTE / 校勘</span>
            <p>{location.caveat}</p>
          </div>

          <footer className="loc-foot">
            <button onClick={() => navigate("/")}>
              <ChevronRight size={12} strokeWidth={1.4} aria-hidden="true" />
              返回坐标总览
            </button>
            <span>{location.index} / {location.en}</span>
            <span>END OF COORDINATE FILE</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
