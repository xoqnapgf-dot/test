import React, { useEffect } from 'react';
import { NOVEL_CHAPTERS } from '../data/novel';
import { APPENDIX_SECTIONS } from './AppendixView';

export type Volume = 'novel' | 'appendix';
export type ThemeMode = 'day' | 'lamp';
export type FontScale = 'sm' | 'md' | 'lg';

interface SpineNavProps {
  volume: Volume;
  activeId: string;
  scrollRatio: number;
  drawerOpen: boolean;
  theme: ThemeMode;
  fontScale: FontScale;
  onToggleDrawer: (open: boolean) => void;
  onSelectVolume: (v: Volume) => void;
  onJumpNovelChapter: (chapterId: string) => void;
  onJumpAppendixSection: (sectionId: string) => void;
  onScrollTop: () => void;
  onChangeTheme: (t: ThemeMode) => void;
  onChangeFontScale: (s: FontScale) => void;
}

/** Generate logarithmically compressed paper-edge lines mimicking stacked pages on the left hand. */
function buildCompressedLines(ratio: number, maxLines = 28): number[] {
  const count = Math.max(0, Math.round(ratio * maxLines));
  if (count === 0) return [];
  const positions: number[] = [];
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    // Compress earlier lines tighter near the top spine (limit-ordinal crowding look)
    const y = Math.pow(t, 1.42) * ratio * 100;
    positions.push(Number(y.toFixed(2)));
  }
  return positions;
}

export const SpineNav: React.FC<SpineNavProps> = ({
  volume,
  activeId,
  scrollRatio,
  drawerOpen,
  theme,
  fontScale,
  onToggleDrawer,
  onSelectVolume,
  onJumpNovelChapter,
  onJumpAppendixSection,
  onScrollTop,
  onChangeTheme,
  onChangeFontScale,
}) => {
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggleDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, onToggleDrawer]);

  const activeNovel =
    NOVEL_CHAPTERS.find((c) => c.id === activeId) ?? NOVEL_CHAPTERS[0];
  const activeAppendix =
    APPENDIX_SECTIONS.find((s) => s.id === activeId) ?? APPENDIX_SECTIONS[0];

  const currentLabel =
    volume === 'novel'
      ? `底页 · ${activeNovel.numeral} · ${activeNovel.title}`
      : `附录 · ${activeAppendix.numeral} · ${activeAppendix.title}`;

  const compressedYs = buildCompressedLines(scrollRatio, 30);
  const notches =
    volume === 'novel'
      ? NOVEL_CHAPTERS.map((c) => ({
          id: c.id,
          y: c.spineDepth * 100,
          label: `第${c.numeral}节 · ${c.title}`,
        }))
      : APPENDIX_SECTIONS.map((s, i) => ({
          id: s.id,
          y: ((i + 0.5) / APPENDIX_SECTIONS.length) * 92 + 4,
          label: `${s.numeral} · ${s.title}`,
        }));

  return (
    <>
      {/* Desktop / Wide left iron-stitched compressed-page spine */}
      <aside className="spine-rail" aria-label="书脊进度与快速导航">
        <button
          type="button"
          onClick={() => onToggleDrawer(true)}
          className="spine-btn"
          aria-expanded={drawerOpen}
          aria-controls="folio-drawer"
          title="打开折口签录与阅读设置"
        >
          <span className="spine-stitch" aria-hidden="true" />
          <span className="spine-btn-text">签录</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectVolume(volume === 'novel' ? 'appendix' : 'novel')}
          className="spine-btn is-subtle"
          title={volume === 'novel' ? '切换至后卷附录' : '返回正卷《底页》'}
        >
          <span className="spine-btn-text">{volume === 'novel' ? '附录' : '正卷'}</span>
        </button>

        {/* Compressed left-hand stacked paper thickness bar with clickable fold notches */}
        <div className="spine-edge-wrap" aria-label={`当前位置：${currentLabel}`}>
          <div className="spine-svg-box">
            <svg
              viewBox="0 0 28 200"
              preserveAspectRatio="none"
              className="spine-edge-svg"
              aria-hidden="true"
            >
              {/* Base ledger border */}
              <rect x="6" y="0" width="16" height="200" fill="none" stroke="var(--spine-frame)" strokeWidth="0.8" />
              {/* Stacked compressed page lines behind current scroll position */}
              {compressedYs.map((y, idx) => (
                <line
                  key={idx}
                  x1="7"
                  x2="21"
                  y1={y * 2}
                  y2={y * 2}
                  stroke="var(--spine-leaf)"
                  strokeWidth={idx === compressedYs.length - 1 ? '1.3' : '0.6'}
                  opacity={0.35 + (idx / Math.max(compressedYs.length, 1)) * 0.5}
                />
              ))}
              {/* Indigo-teal chapter fold notches */}
              {notches.map((n) => (
                <line
                  key={n.id}
                  x1="3"
                  x2="25"
                  y1={n.y * 2}
                  y2={n.y * 2}
                  stroke={n.id === activeId ? 'var(--seal-color)' : 'var(--fold-color)'}
                  strokeWidth={n.id === activeId ? '2.2' : '1.1'}
                  opacity={n.id === activeId ? 1 : 0.65}
                />
              ))}
            </svg>
            {notches.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`spine-notch-hit ${n.id === activeId ? 'is-active' : ''}`}
                style={{ top: `${n.y}%` }}
                title={`跳至 ${n.label}`}
                aria-label={`跳至 ${n.label}`}
                onClick={() =>
                  volume === 'novel'
                    ? onJumpNovelChapter(n.id)
                    : onJumpAppendixSection(n.id)
                }
              />
            ))}
          </div>
          <span className="spine-cur-mark" aria-hidden="true">
            {volume === 'novel' ? activeNovel.numeral : activeAppendix.numeral}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onChangeTheme(theme === 'day' ? 'lamp' : 'day')}
          className="spine-btn is-subtle"
          title={theme === 'day' ? '切换夜间松油灯纸色' : '切换日间宣纸色'}
        >
          <span className="spine-btn-text">{theme === 'day' ? '夜灯' : '宣纸'}</span>
        </button>

        <button
          type="button"
          onClick={onScrollTop}
          className="spine-btn is-cover"
          title="回到封面置顶"
        >
          <span className="spine-btn-text">封面</span>
          <span className="spine-stitch" aria-hidden="true" />
        </button>
      </aside>

      {/* Mobile & Tablet quiet sticky header */}
      <header className="top-bar">
        <button
          type="button"
          onClick={() => onToggleDrawer(true)}
          className="top-bar-loc"
          aria-expanded={drawerOpen}
          aria-controls="folio-drawer"
        >
          <span className="top-bar-dot" aria-hidden="true" />
          <span className="top-bar-title">{currentLabel}</span>
        </button>
        <div className="top-bar-actions">
          <button
            type="button"
            onClick={() => onSelectVolume(volume === 'novel' ? 'appendix' : 'novel')}
            className="top-bar-btn"
          >
            {volume === 'novel' ? '附录' : '正卷'}
          </button>
          <button
            type="button"
            onClick={() => onToggleDrawer(true)}
            className="top-bar-btn is-outline"
            aria-expanded={drawerOpen}
            aria-controls="folio-drawer"
          >
            签录
          </button>
        </div>
        <div className="top-bar-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(scrollRatio * 100)}%` }} />
        </div>
      </header>

      {/* Right-edge subtle running header watermark for ultra-wide desktop balance */}
      <div className="wide-margin-note" aria-hidden="true">
        <span>{volume === 'novel' ? '底页' : '校勘别册'}</span>
        <span className="wide-margin-sep" />
        <span>{volume === 'novel' ? `第${activeNovel.numeral}节 · ${activeNovel.title}` : `${activeAppendix.numeral} · ${activeAppendix.title}`}</span>
      </div>

      {/* Overlay + Folio Drawer */}
      {drawerOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => onToggleDrawer(false)}
          role="presentation"
        >
          <nav
            id="folio-drawer"
            className="folio-drawer"
            aria-label="全书折口签录"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-head">
              <div>
                <div className="drawer-kicker">南廊账局单行本</div>
                <div className="drawer-title">折口签录</div>
              </div>
              <button
                type="button"
                onClick={() => onToggleDrawer(false)}
                className="drawer-close"
                aria-label="关闭目录"
              >
                合上 ×
              </button>
            </div>

            <div className="drawer-scroll">
              <div className="drawer-group">
                <div className="drawer-group-head">
                  <span>正卷 · 《底页》</span>
                  <span className="drawer-group-tag">七节全文</span>
                </div>
                <ul className="drawer-list">
                  {NOVEL_CHAPTERS.map((ch) => {
                    const isCur = volume === 'novel' && activeId === ch.id;
                    return (
                      <li key={ch.id}>
                        <button
                          type="button"
                          onClick={() => onJumpNovelChapter(ch.id)}
                          className={`drawer-item ${isCur ? 'is-active' : ''}`}
                        >
                          <span className="drawer-item-num">{ch.numeral}</span>
                          <span className="drawer-item-main">
                            <span className="drawer-item-title">{ch.title}</span>
                            <span className="drawer-item-sub">{ch.subtitle}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="drawer-divider" aria-hidden="true" />

              <div className="drawer-group">
                <div className="drawer-group-head">
                  <span>后卷 · 附录</span>
                  <span className="drawer-group-tag">数理校勘与图解</span>
                </div>
                <ul className="drawer-list">
                  {APPENDIX_SECTIONS.map((sec) => {
                    const isCur = volume === 'appendix' && activeId === sec.id;
                    return (
                      <li key={sec.id}>
                        <button
                          type="button"
                          onClick={() => onJumpAppendixSection(sec.id)}
                          className={`drawer-item ${isCur ? 'is-active' : ''}`}
                        >
                          <span className="drawer-item-num is-app">{sec.numeral}</span>
                          <span className="drawer-item-main">
                            <span className="drawer-item-title">{sec.title}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="drawer-controls">
              <div className="ctrl-row">
                <span className="ctrl-label">纸色</span>
                <div className="ctrl-seg">
                  <button
                    type="button"
                    onClick={() => onChangeTheme('day')}
                    className={theme === 'day' ? 'is-active' : ''}
                  >
                    日间宣纸
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTheme('lamp')}
                    className={theme === 'lamp' ? 'is-active' : ''}
                  >
                    夜间松油
                  </button>
                </div>
              </div>

              <div className="ctrl-row">
                <span className="ctrl-label">字号</span>
                <div className="ctrl-seg">
                  {([
                    ['sm', '紧凑'],
                    ['md', '标准'],
                    ['lg', '大字'],
                  ] as [FontScale, string][]).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onChangeFontScale(val)}
                      className={fontScale === val ? 'is-active' : ''}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onScrollTop();
                  onToggleDrawer(false);
                }}
                className="drawer-top-btn"
              >
                往回磕回封面（置顶）↑
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
};
