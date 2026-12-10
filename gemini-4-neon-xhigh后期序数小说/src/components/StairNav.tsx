import React, { useEffect } from 'react';
import { NOVEL_SECTIONS } from '../data/novel';
import { APPENDIX_SECTIONS } from './AppendixView';
import { LedgerIndexIcon, CloseIcon, StairIcon, BookMarkIcon } from './Icons';

export type ViewMode = 'novel' | 'appendix';
export type FontSizeKey = 'sm' | 'md' | 'lg';
export type PaperToneKey = 'rice' | 'slate';

interface StairNavProps {
  view: ViewMode;
  activeSectionId: string;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  onSwitchView: (nextView: ViewMode) => void;
  onJumpSection: (targetView: ViewMode, sectionId: string) => void;
  fontSize: FontSizeKey;
  setFontSize: (s: FontSizeKey) => void;
  paperTone: PaperToneKey;
  setPaperTone: (t: PaperToneKey) => void;
}

export const StairNav: React.FC<StairNavProps> = ({
  view,
  activeSectionId,
  drawerOpen,
  setDrawerOpen,
  onSwitchView,
  onJumpSection,
  fontSize,
  setFontSize,
  paperTone,
  setPaperTone,
}) => {
  const currentList =
    view === 'novel'
      ? NOVEL_SECTIONS.map((s) => ({ id: s.id, numeral: `第${s.numeral}折`, title: s.title }))
      : APPENDIX_SECTIONS.map((s) => ({ id: s.id, numeral: s.numeral, title: s.title }));

  const currentItem = currentList.find((x) => x.id === activeSectionId) ?? currentList[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  const rulerVisibilityClass =
    view === 'novel' ? 'hidden xl:flex' : 'hidden min-[1460px]:flex';

  return (
    <>
      {/* Unified Quiet Sticky Folio Running-Header (never overlaps text on any viewport) */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--paper-bg)]">
        <div
          className="h-[3px] w-full bg-gradient-to-r from-[var(--accent-seal)]/75 via-[var(--border-strong)] to-[var(--accent-wall)]/75"
          aria-hidden="true"
        />
        <div className="mx-auto max-w-[58rem] px-4 sm:px-8 h-12 flex items-center justify-between gap-2">
          {/* Left: Title + One-tap TOC/Settings trigger showing active landing */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onSwitchView('novel')}
              className="shrink-0 text-[15px] tracking-[0.18em] font-bold text-[var(--ink-primary)] hover:text-[var(--accent-seal)] transition-colors cursor-pointer"
            >
              回阶
            </button>
            <span className="w-px h-4 bg-[var(--border-hairline)] shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="stair-ledger-drawer"
              className="min-h-[36px] px-2 py-1 rounded-[2px] flex items-center gap-1.5 text-[13px] sm:text-[14px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--paper-card)] transition-colors cursor-pointer min-w-0"
            >
              <LedgerIndexIcon className="w-4 h-4 text-[var(--accent-seal)] shrink-0" />
              <span className="truncate">
                {currentItem ? `${currentItem.numeral} · ${currentItem.title}` : '阶目'}
              </span>
            </button>
          </div>

          {/* Right: Clean Novel / Appendix tabs */}
          <nav aria-label="正文与附录切换" className="flex items-center gap-3 sm:gap-4 shrink-0 text-[14px]">
            <button
              type="button"
              onClick={() => onSwitchView('novel')}
              className={`min-h-[36px] px-1 cursor-pointer transition-colors ${
                view === 'novel'
                  ? 'font-bold text-[var(--ink-primary)] border-b-2 border-[var(--accent-seal)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              正文
            </button>
            <button
              type="button"
              onClick={() => onSwitchView('appendix')}
              className={`min-h-[36px] px-1 cursor-pointer transition-colors ${
                view === 'appendix'
                  ? 'font-bold text-[var(--accent-wall)] border-b-2 border-[var(--accent-wall)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              附录
            </button>
          </nav>
        </div>
      </header>

      {/* Intentional Outer-Margin Architectural Stair-Ruler (wide screens only, never crowds prose or tables) */}
      <aside
        aria-label="左侧阶尺定位"
        className={`${rulerVisibilityClass} fixed left-6 top-1/2 -translate-y-1/2 z-20 flex-col gap-1 w-[212px]`}
      >
        <div className="mb-2 flex items-center gap-2 text-[12px] tracking-[0.18em] text-[var(--ink-secondary)]">
          <StairIcon className="w-3.5 h-3.5 text-[var(--accent-seal)]" />
          <span>{view === 'novel' ? '长阶定位' : '附录索引'}</span>
        </div>
        <div className="border-l border-[var(--border-hairline)] pl-3 space-y-1">
          {currentList.map((item, idx) => {
            const active = item.id === activeSectionId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpSection(view, item.id)}
                className={`group relative w-full text-left py-1.5 pr-1 text-[13px] transition-colors cursor-pointer flex items-baseline gap-2 ${
                  active
                    ? 'font-bold text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[13px] top-1/2 -translate-y-1/2 h-[2px] transition-all ${
                    active
                      ? 'w-3 bg-[var(--accent-seal)]'
                      : 'w-1.5 bg-[var(--border-strong)] group-hover:w-2.5'
                  }`}
                />
                <span
                  className={`shrink-0 text-[12px] ${
                    active ? 'text-[var(--accent-seal)]' : 'opacity-70'
                  }`}
                >
                  {view === 'novel' ? `〇${idx + 1}` : item.numeral}
                </span>
                <span className="leading-snug">{item.title}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] space-y-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <LedgerIndexIcon className="w-3.5 h-3.5" />
            <span>字号与纸色调节</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchView(view === 'novel' ? 'appendix' : 'novel')}
            className="text-[13px] text-[var(--ink-secondary)] hover:text-[var(--accent-wall)] transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <BookMarkIcon className="w-3.5 h-3.5" />
            <span>{view === 'novel' ? '翻开别册附录' : '返回正文小说'}</span>
          </button>
        </div>
      </aside>

      {/* Slide-over Ledger Drawer (TOC + Reading Comfort Controls) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="阶目与阅读设置">
          {/* Backdrop */}
          <button
            type="button"
            aria-label="关闭目录"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#1D1B18]/35 cursor-pointer"
          />

          {/* Panel */}
          <div
            id="stair-ledger-drawer"
            className="relative z-10 w-[86vw] max-w-[360px] h-full overflow-y-auto border-l border-[var(--border-strong)] bg-[var(--paper-bg)] px-5 py-6 flex flex-col justify-between gap-6"
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <div className="text-[12px] tracking-[0.2em] text-[var(--ink-secondary)]">
                    回阶 · 卷目
                  </div>
                  <div className="text-[18px] font-bold text-[var(--ink-primary)] mt-0.5">
                    目录与阅览调节
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="关闭目录抽屉"
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)] hover:border-[var(--accent-seal)] cursor-pointer"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              {/* View Mode Tabs */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSwitchView('novel');
                    setDrawerOpen(false);
                  }}
                  className={`min-h-[42px] px-3 py-2 text-[14px] font-bold rounded-[2px] border cursor-pointer transition-colors ${
                    view === 'novel'
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F6F3EC]'
                      : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)]'
                  }`}
                >
                  正文 · 小说
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchView('appendix');
                    setDrawerOpen(false);
                  }}
                  className={`min-h-[42px] px-3 py-2 text-[14px] font-bold rounded-[2px] border cursor-pointer transition-colors ${
                    view === 'appendix'
                      ? 'border-[var(--accent-wall)] bg-[var(--accent-wall)] text-[#F6F3EC]'
                      : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)]'
                  }`}
                >
                  别册 · 附录
                </button>
              </div>

              {/* Section Jump List — Context-pure: Novel shows novel chapters only; Appendix shows appendix index */}
              {view === 'novel' ? (
                <div className="mt-6">
                  <div className="text-[12px] font-bold tracking-[0.16em] text-[var(--ink-secondary)] mb-2.5">
                    正文六折
                  </div>
                  <ul className="space-y-1">
                    {NOVEL_SECTIONS.map((s) => {
                      const active = activeSectionId === s.id;
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onJumpSection('novel', s.id);
                              setDrawerOpen(false);
                            }}
                            className={`w-full text-left min-h-[40px] px-3 py-2 rounded-[2px] text-[14px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                              active
                                ? 'bg-[var(--accent-seal)]/12 text-[var(--ink-primary)] font-bold border-l-2 border-[var(--accent-seal)]'
                                : 'text-[var(--ink-primary)] hover:bg-[var(--paper-card)]'
                            }`}
                          >
                            <span>
                              <span className="text-[13px] text-[var(--accent-seal)] mr-2">
                                第{s.numeral}折
                              </span>
                              {s.title}
                            </span>
                            {active && (
                              <span className="text-[12px] text-[var(--accent-seal)] shrink-0">当前</span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-5 pt-4 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => {
                        onSwitchView('appendix');
                        setDrawerOpen(false);
                      }}
                      className="w-full min-h-[42px] px-3.5 py-2 text-[14px] font-semibold rounded-[2px] border border-[var(--accent-wall)]/45 bg-[var(--paper-card)] text-[var(--accent-wall)] hover:bg-[var(--accent-wall)] hover:text-[#F6F3EC] transition-colors cursor-pointer text-left flex items-center justify-between"
                    >
                      <span>另页翻开别册附录</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-6">
                  <div className="text-[12px] font-bold tracking-[0.16em] text-[var(--accent-wall)] mb-2.5">
                    附录六节
                  </div>
                  <ul className="space-y-1">
                    {APPENDIX_SECTIONS.map((s) => {
                      const active = activeSectionId === s.id;
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onJumpSection('appendix', s.id);
                              setDrawerOpen(false);
                            }}
                            className={`w-full text-left min-h-[40px] px-3 py-2 rounded-[2px] text-[14px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                              active
                                ? 'bg-[var(--accent-wall)]/12 text-[var(--ink-primary)] font-bold border-l-2 border-[var(--accent-wall)]'
                                : 'text-[var(--ink-primary)] hover:bg-[var(--paper-card)]'
                            }`}
                          >
                            <span>
                              <span className="text-[12px] text-[var(--accent-wall)] mr-2 font-semibold">
                                {s.numeral}
                              </span>
                              {s.title}
                            </span>
                            {active && (
                              <span className="text-[12px] text-[var(--accent-wall)] shrink-0">当前</span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-5 pt-4 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => {
                        onSwitchView('novel');
                        setDrawerOpen(false);
                      }}
                      className="w-full min-h-[42px] px-3.5 py-2 text-[14px] font-semibold rounded-[2px] border border-[var(--border-strong)] bg-[var(--paper-card)] text-[var(--ink-primary)] hover:border-[var(--accent-seal)] hover:text-[var(--accent-seal)] transition-colors cursor-pointer text-left flex items-center justify-between"
                    >
                      <span>← 返回正文《回阶》</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Reading Comfort Controls (Astigmatism & Mobile Friendly) */}
            <div className="border-t border-[var(--border-hairline)] pt-5 space-y-4">
              <div>
                <div className="text-[12px] font-bold tracking-[0.14em] text-[var(--ink-secondary)] mb-2">
                  正文字号
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'sm' as FontSizeKey, label: '标准' },
                    { key: 'md' as FontSizeKey, label: '舒朗' },
                    { key: 'lg' as FontSizeKey, label: '大字' },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setFontSize(opt.key)}
                      className={`min-h-[38px] text-[14px] rounded-[2px] border cursor-pointer transition-colors ${
                        fontSize === opt.key
                          ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F6F3EC] font-bold'
                          : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[12px] font-bold tracking-[0.14em] text-[var(--ink-secondary)] mb-2">
                  纸面底色
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaperTone('rice')}
                    className={`min-h-[38px] text-[14px] rounded-[2px] border cursor-pointer flex items-center justify-center gap-2 ${
                      paperTone === 'rice'
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F6F3EC] font-bold'
                        : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full bg-[#F6F3EC] border border-[#999]" aria-hidden="true" />
                    素宣
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaperTone('slate')}
                    className={`min-h-[38px] text-[14px] rounded-[2px] border cursor-pointer flex items-center justify-center gap-2 ${
                      paperTone === 'slate'
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F6F3EC] font-bold'
                        : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full bg-[#EAE9E2] border border-[#888]" aria-hidden="true" />
                    暮青
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
