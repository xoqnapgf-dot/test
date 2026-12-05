import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { POLYTOPES } from "../lib/geometry";
import { polytopeText, useLang } from "../lib/i18n";
import { PLANES } from "../lib/math4d";
import { ObjectGlyph } from "./FormPanel";
import { AxisChip } from "./ui";

export default function GuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t, lang } = useLang();
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = original;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="guide-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="guide-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
      >
        <div className="guide-ambient" aria-hidden="true" />
        <header className="guide-head">
          <div>
            <div className="font-mono text-[8px] uppercase tracking-[0.18em] text-[var(--amber)]">
              {t("guide.eyebrow")}
            </div>
            <h2 id="guide-title" className="guide-title">
              {t("guide.titlePre")}
              <em>{t("guide.titleEm")}</em>
              {t("guide.titlePost")}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="icon-button"
            aria-label={t("guide.close")}
          >
            <X size={15} />
          </button>
        </header>

        <div className="guide-scroll">
          <p className="guide-lede">{t("guide.lede")}</p>

          <div className="guide-grid">
            <article className="guide-card">
              <span className="guide-card-index">{t("guide.c1Index")}</span>
              <h3>{t("guide.c1Title")}</h3>
              <p>
                {t("guide.c1BodyA")}
                <code>[x, y, z, w]</code>
                {t("guide.c1BodyB")}
                <strong>w</strong>
                {t("guide.c1BodyC")}
              </p>
              <div className="guide-vectors">
                {["X", "Y", "Z", "W"].map((axis) => (
                  <div key={axis} className="guide-vector">
                    <AxisChip axis={axis} />
                    <span className="h-[1px] flex-1 bg-[var(--line-soft)]" />
                    <span className="font-mono text-[9px] text-[var(--muted)]">
                      {axis === "W" ? t("guide.hidden") : t("guide.visible")}
                    </span>
                  </div>
                ))}
              </div>
            </article>

            <article className="guide-card">
              <span className="guide-card-index">{t("guide.c2Index")}</span>
              <h3>{t("guide.c2Title")}</h3>
              <p>
                {t("guide.c2BodyA")}
                <code>XW</code>
                {t("guide.and")}
                <code>YW</code>
                {t("guide.c2BodyB")}
              </p>
              <div className="guide-planes">
                {PLANES.map((plane) => (
                  <span key={plane.id} className="guide-plane">
                    {plane.id}
                  </span>
                ))}
              </div>
            </article>

            <article className="guide-card">
              <span className="guide-card-index">{t("guide.c3Index")}</span>
              <h3>{t("guide.c3Title")}</h3>
              <p>
                {t("guide.c3BodyA")}
                <code>
                  p′ = p<sub>xyz</sub> · d₄/(d₄ − w)
                </code>
                {t("guide.c3BodyB")}
              </p>
              <div className="guide-formula">
                <span>R⁴</span>
                <ArrowRight size={10} />
                <span>R³</span>
                <ArrowRight size={10} />
                <span>R²</span>
                <span className="guide-formula-note font-mono">
                  {t("guide.doublePerspective")}
                </span>
              </div>
            </article>

            <article className="guide-card guide-card-wide">
              <span className="guide-card-index">{t("guide.c4Index")}</span>
              <h3>{t("guide.c4Title")}</h3>
              <p>{t("guide.c4Body")}</p>
            </article>
          </div>

          <div className="guide-forms">
            <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--faint)]">
              {t("guide.forms")}
            </span>
            <div className="guide-form-list">
              {Object.values(POLYTOPES).map((polytope) => {
                const text = polytopeText(lang, polytope);
                return (
                  <div key={polytope.id} className="guide-form">
                    <span style={{ color: polytope.accent }}>
                      <ObjectGlyph polytope={polytope} size={30} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-medium text-[var(--ink-dim)]">
                        {text.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[7px] uppercase tracking-[0.1em] text-[var(--faint)]">
                        {t("guide.formStats", {
                          v: polytope.stats.vertices,
                          e: polytope.stats.edges,
                          f: polytope.stats.faces,
                          c: polytope.stats.cells,
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <footer className="guide-footer">
            <span className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-[var(--faint)]">
              {t("guide.tips")}
            </span>
            <button type="button" onClick={onClose} className="guide-enter">
              {t("guide.enter")} <ArrowRight size={11} />
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
