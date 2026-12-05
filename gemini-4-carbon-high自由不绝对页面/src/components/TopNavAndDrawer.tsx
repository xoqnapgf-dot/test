import React from 'react';
import { CONCEPT_INDEX, MOVEMENTS, MovementId } from '../data/essayData';

interface TopNavProps {
  activeMovement: MovementId;
  scrollProgress: number;
  studyMode: boolean;
  onToggleStudyMode: () => void;
  fontSizeScale: 'sm' | 'md' | 'lg';
  onChangeFontSize: (scale: 'sm' | 'md' | 'lg') => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  onSelectMovement: (id: MovementId) => void;
  onJumpToParagraph: (id: string) => void;
  returnTarget: { id: string; label: string } | null;
  onReturnJump: () => void;
}

export const TopNavAndDrawer: React.FC<TopNavProps> = ({
  activeMovement,
  scrollProgress,
  studyMode,
  onToggleStudyMode,
  fontSizeScale,
  onChangeFontSize,
  drawerOpen,
  onToggleDrawer,
  onSelectMovement,
  onJumpToParagraph,
  returnTarget,
  onReturnJump,
}) => {
  const currentMeta = MOVEMENTS.find((m) => m.id === activeMovement) || MOVEMENTS[0];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#141413]/95 backdrop-blur-md text-[#EDE9E0] border-b border-[#2C2A26]">
        {/* Architectural Hairline Progress Gauge */}
        <div className="h-[2px] w-full bg-[#24221F] overflow-hidden">
          <div
            className="h-full bg-[#D96B43] transition-[width] duration-150 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%` }}
          />
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-12 sm:h-14 flex items-center justify-between gap-2">
          {/* Left: Collection Mark & Active Movement */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onSelectMovement('prologue')}
              className="flex items-center gap-2 text-left shrink-0 cursor-pointer group"
              title="回到开篇总纲"
            >
              <span className="w-2 h-2 bg-[#D96B43] inline-block shrink-0" />
              <span className="font-mono text-[11px] tracking-[0.14em] text-[#C9C2B4] group-hover:text-white">
                适之选集
              </span>
            </button>

            <span className="text-[#45413B] hidden sm:inline">/</span>

            <div className="hidden md:flex items-center gap-1.5 min-w-0">
              {MOVEMENTS.map((m) => {
                const isActive = m.id === activeMovement;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMovement(m.id)}
                    className={`px-2 py-1 font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#D96B43] text-[#141413] font-semibold'
                        : 'text-[#9C9588] hover:text-[#EDE9E0] hover:bg-[#22201D]'
                    }`}
                  >
                    {m.roman === '00' ? '序' : m.roman} · {m.code.split(' · ')[1]}
                  </button>
                );
              })}
            </div>

            {/* Compact indicator on mobile */}
            <span className="md:hidden font-mono text-[11px] text-[#D96B43] whitespace-nowrap">
              {currentMeta.roman === '00' ? '序' : currentMeta.roman}·{currentMeta.code.split(' · ')[1]}
            </span>
          </div>

          {/* Right: Bespoke Editorial Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Study vs Pure Verbatim Toggle */}
            <button
              type="button"
              onClick={onToggleStudyMode}
              className={`px-2 sm:px-2.5 py-1 border font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                studyMode
                  ? 'border-[#D96B43]/70 bg-[#D96B43]/15 text-[#F2B8A2]'
                  : 'border-[#3A3731] bg-[#1D1C19] text-[#B8B2A6]'
              }`}
              title="切换研读图解视图与纯享原典视图（两种模式下原文均100%完整呈现）"
            >
              <span className="sm:hidden">{studyMode ? '◉ 批注本' : '○ 原典本'}</span>
              <span className="hidden sm:inline">{studyMode ? '◉ 思辨批注本' : '○ 纯享原典本'}</span>
            </button>

            {/* Font Size Selector (hidden on narrowest xs, accessible in drawer too) */}
            <div
              className="hidden sm:flex items-center border border-[#33302B] bg-[#1B1A18]"
              role="group"
              aria-label="正文字号调节"
            >
              {(
                [
                  { key: 'sm', label: '小' },
                  { key: 'md', label: '标' },
                  { key: 'lg', label: '朗' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onChangeFontSize(opt.key)}
                  className={`px-2 py-1 font-mono text-[11px] cursor-pointer transition-colors ${
                    fontSizeScale === opt.key
                      ? 'bg-[#EDE9E0] text-[#141413] font-semibold'
                      : 'text-[#8F887B] hover:text-[#EDE9E0]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Concept & Directory Drawer Trigger */}
            <button
              type="button"
              onClick={onToggleDrawer}
              aria-expanded={drawerOpen}
              className="px-2 sm:px-2.5 py-1 border border-[#3A3731] bg-[#1F1E1B] hover:border-[#D96B43] text-[#EDE9E0] font-mono text-[11px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">索引</span>
              <span className="hidden sm:inline">脉络索引</span>
              <span className="text-[#D96B43]">{drawerOpen ? '×' : '≡'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-down / Right Architectural Index Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex justify-end"
          onClick={onToggleDrawer}
        >
          <div
            className="w-full max-w-md bg-[#161513] text-[#EDE9E0] border-l border-[#33302B] h-full overflow-y-auto p-6 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#2C2A26]">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#D96B43] uppercase">
                    ARCHITECTURAL INDEX · 导览与概念脉络
                  </div>
                  <div className="text-base font-semibold mt-0.5">《自由不绝对，即绝对不自由》</div>
                </div>
                <button
                  type="button"
                  onClick={onToggleDrawer}
                  className="w-8 h-8 border border-[#3A3731] text-[#C9C2B4] hover:text-white font-mono cursor-pointer"
                  aria-label="关闭脉络索引面板"
                >
                  ×
                </button>
              </div>

              {/* Mobile Font Size Control inside Drawer */}
              <div className="sm:hidden flex items-center justify-between py-2 border-b border-[#2C2A26]">
                <span className="font-mono text-xs text-[#9C9588]">阅读字号调节</span>
                <div className="flex items-center border border-[#33302B]">
                  {(
                    [
                      { key: 'sm', label: '紧凑' },
                      { key: 'md', label: '标准' },
                      { key: 'lg', label: '舒朗' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onChangeFontSize(opt.key)}
                      className={`px-2.5 py-1 font-mono text-xs cursor-pointer ${
                        fontSizeScale === opt.key
                          ? 'bg-[#D96B43] text-[#141413] font-semibold'
                          : 'text-[#9C9588]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Six Movements Navigation */}
              <div>
                <div className="font-mono text-[11px] text-[#9C9588] uppercase tracking-wider mb-3">
                  一、全篇六幕论证结构（点击直达）
                </div>
                <div className="space-y-2">
                  {MOVEMENTS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onSelectMovement(m.id);
                        onToggleDrawer();
                      }}
                      className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                        activeMovement === m.id
                          ? 'border-[#D96B43] bg-[#221D1A]'
                          : 'border-[#292723] bg-[#1B1A18] hover:border-[#4A463F]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#D96B43] mb-0.5">
                        <span>
                          {m.roman} · {m.code}
                        </span>
                        <span className="text-[#857F74]">{m.sourceLinesRange}</span>
                      </div>
                      <div className="text-sm font-medium text-[#F2EFE9]">{m.editorialTitle}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Concept Concordance */}
              <div>
                <div className="font-mono text-[11px] text-[#9C9588] uppercase tracking-wider mb-3">
                  二、核心哲学概念交叉索引（点击段落标号定位）
                </div>
                <div className="space-y-3">
                  {CONCEPT_INDEX.map((c) => (
                    <div key={c.id} className="p-3.5 border border-[#2C2A26] bg-[#1B1A18]">
                      <div className="text-sm font-semibold text-[#F2EFE9] mb-1">{c.term}</div>
                      <p className="text-xs text-[#9C9588] leading-relaxed mb-2.5">{c.definition}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {c.paragraphIds.map((pid) => {
                          const num = pid.replace('sec-', '§');
                          return (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => {
                                onJumpToParagraph(pid);
                                onToggleDrawer();
                              }}
                              className="px-2 py-0.5 font-mono text-[11px] border border-[#3B3832] bg-[#24221F] text-[#E6825C] hover:border-[#D96B43] cursor-pointer"
                            >
                              {num}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#2C2A26] font-mono text-[11px] text-[#787268] leading-relaxed">
              校勘说明：本页正文严格遵循适之《自由不绝对，即绝对不自由》原典文本（共 23 段正文，计 3,580 字符），一字未改、未删、未概括。
            </div>
          </div>
        </div>
      )}

      {/* Floating Return Anchor Pill after Cross-Reference Jump */}
      {returnTarget && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            type="button"
            onClick={onReturnJump}
            className="px-3.5 py-2 bg-[#141413] text-[#F2EFE9] border border-[#D96B43] shadow-lg font-mono text-xs flex items-center gap-2 hover:bg-[#221E1B] cursor-pointer"
          >
            <span className="text-[#D96B43]">↩</span>
            <span>返回刚才阅读处（{returnTarget.label}）</span>
          </button>
        </div>
      )}
    </>
  );
};
