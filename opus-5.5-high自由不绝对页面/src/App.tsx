import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Hero from "./components/Hero";
import { TopBar, TocRail, TocSheet } from "./components/Chrome";
import { DisplayLine, Paragraph, Plate, PullQuote, SectionOpener } from "./components/Reading";
import { FigAbstract, FigCollapse, FigFoundation, FigFunnel, FigNotIs, FigRestore, FigRift, FigRunner, FigTwoDims, FigVenn } from "./components/Figures";
import { Afterword, Finale } from "./components/Finale";
import { TEXT } from "./content/text";
import { SECTIONS } from "./content/meta";
import { SCALES, useFontScale, useReadingState, useTheme } from "./hooks";

/** 段后插入的图解 / 拉引（不改动原文） */
const INSERTS: Record<number, Record<number, ReactNode>> = {
  0: { 1: <FigNotIs /> },
  1: { 2: <FigVenn />, 4: <FigRunner /> },
  2: { 3: <FigTwoDims />, 4: <FigAbstract /> },
  3: { 0: <PullQuote>人类并没有通过文明的进步获得更多的自由</PullQuote>, 2: <FigFunnel /> },
  4: { 0: <FigFoundation />, 1: <FigCollapse />, 3: <FigRift /> },
  5: { 2: <FigRestore /> },
};
/** 原文中独立成句的命题，以展示字号排出 */
const DISPLAY: Record<number, number> = { 0: 0, 5: 0 };

const CLOSING = "用最原始、最基本的逻辑去撕裂那些虚妄的樊笼，一步一步恢复我们原本拥有的绝对自由。";

function useMarginMode(scaleIdx: number) {
  useEffect(() => {
    const calc = () => {
      const base = window.innerWidth <= 640 ? 16.5 : 18;
      const fs = base * SCALES[scaleIdx];
      const measure = Math.min(34 * fs, window.innerWidth - 40);
      const side = (window.innerWidth - measure) / 2;
      const mode = side >= 300 ? "wide" : side >= 96 ? "mid" : "narrow";
      document.documentElement.setAttribute("data-margins", mode);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [scaleIdx]);
}

export default function App() {
  const { theme, toggle } = useTheme();
  const font = useFontScale();
  useMarginMode(font.idx);
  const ids = useMemo(() => [...SECTIONS.map((s) => s.id), "afterword"], []);
  const { active, progress } = useReadingState(ids);
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);

  let globalNo = 0;

  return (
    <div className="app">
      <a href="#s1" className="skip-link">
        跳至正文
      </a>
      <TopBar
        theme={theme}
        onToggleTheme={toggle}
        font={font}
        active={Math.min(active, SECTIONS.length - 1)}
        progress={progress}
        onMenu={() => setMenu(true)}
      />
      <TocRail active={active} progress={progress} />
      <TocSheet open={menu} onClose={closeMenu} active={active} theme={theme} onToggleTheme={toggle} font={font} />

      <Hero theme={theme} />

      <main className="main" id="main">
        {TEXT.sections.map((paras, si) => {
          const meta = SECTIONS[si];
          return (
            <section key={meta.id} id={meta.id} className="sec" data-i={si} aria-labelledby={`${meta.id}-h`}>
              <div id={`${meta.id}-h`} className="sec-head">
                <SectionOpener meta={meta} index={si} paraCount={paras.length} />
              </div>
              {meta.plate && <Plate {...meta.plate} />}
              <div className="reading prose-zh">
                {paras.map((para, pi) => {
                  globalNo += 1;
                  const isDisplay = DISPLAY[si] === pi;
                  return (
                    <div key={pi} className="para-block">
                      {isDisplay ? (
                        <DisplayLine text={para} section={si} para={pi} />
                      ) : (
                        <Paragraph text={para} section={si} para={pi} globalNo={globalNo} />
                      )}
                      {INSERTS[si]?.[pi] && <div className="insert">{INSERTS[si][pi]}</div>}
                    </div>
                  );
                })}
              </div>
              {si < TEXT.sections.length - 1 && (
                <div className="sec-end" aria-hidden="true">
                  <span />
                  <i>{meta.num}</i>
                  <span />
                </div>
              )}
            </section>
          );
        })}
        <Finale theme={theme} closing={CLOSING} />
        <Afterword author={TEXT.author} />
      </main>
      <div className="grain" aria-hidden="true" />
    </div>
  );
}
