import React from 'react';
import {
  Bookmark,
  LayoutGrid,
  List,
  Moon,
  PenLine,
  RotateCcw,
  Rows3,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  ActiveTab,
  EN_CATEGORIES,
  FontScript,
  JP_CATEGORIES,
  LicenseFilter,
  TAB_META,
  ViewMode,
  WORLD_CATEGORIES,
  ZH_CATEGORIES,
} from '../types/font';
import { getScriptMeta } from '../utils/scriptMeta';

interface ControlBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  zhTotal: number;
  enTotal: number;
  jpTotal: number;
  worldTotal: number;
  savedCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  categoryCounts: Record<string, number>;
  selectedScript: FontScript | '全部';
  onScriptChange: (script: FontScript | '全部') => void;
  scriptCounts: Record<string, number>;
  licenseFilter: LicenseFilter;
  onLicenseFilterChange: (lf: LicenseFilter) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  showCustomInput: boolean;
  onToggleCustomInput: () => void;
  customText: string;
  onCustomTextChange: (txt: string) => void;
  filteredCount: number;
  isScrolled: boolean;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  activeTab,
  onTabChange,
  zhTotal,
  enTotal,
  jpTotal,
  worldTotal,
  savedCount,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categoryCounts,
  selectedScript,
  onScriptChange,
  scriptCounts,
  licenseFilter,
  onLicenseFilterChange,
  fontSize,
  onFontSizeChange,
  viewMode,
  onViewModeChange,
  isDark,
  onToggleTheme,
  showCustomInput,
  onToggleCustomInput,
  customText,
  onCustomTextChange,
  filteredCount,
  isScrolled,
}) => {
  const categories =
    activeTab === 'zh'
      ? ZH_CATEGORIES
      : activeTab === 'en'
        ? EN_CATEGORIES
        : activeTab === 'jp'
          ? JP_CATEGORIES
          : activeTab === 'world'
            ? WORLD_CATEGORIES
            : [];

  const tabCounts: Record<Exclude<ActiveTab, 'saved'>, number> = {
    zh: zhTotal,
    en: enTotal,
    jp: jpTotal,
    world: worldTotal,
  };

  const searchPlaceholder =
    activeTab === 'en'
      ? 'Search fonts, designers, or poems…'
      : activeTab === 'jp'
        ? 'フォント・作者・句を検索…'
        : activeTab === 'world'
          ? 'Search script, style, or poem…'
          : '搜索字体、作者或诗句…';

  const customPlaceholder =
    activeTab === 'en'
      ? `Type any phrase to preview all ${enTotal} English fonts…`
      : activeTab === 'jp'
        ? 'ここに文字を入力して一括プレビュー…'
        : activeTab === 'world'
          ? 'Type in any script to preview every font in that writing system…'
          : '输入任意文字实时预览（留空恢复每款字体的专属原创诗词）…';

  return (
    <div
      className={`toolbar sticky top-0 z-30 border-b backdrop-blur-xl ${
        isScrolled ? 'is-scrolled' : ''
      }`}
      style={{
        backgroundColor: 'var(--paper-translucent)',
        borderColor: 'var(--rule)',
      }}
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* ── Primary row ── */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 transition-all duration-200"
          style={{ paddingTop: isScrolled ? 8 : 12, paddingBottom: isScrolled ? 8 : 12 }}
        >
          <nav className="flex items-center gap-0.5" role="tablist" aria-label="字体语种分类">
            {(Object.keys(TAB_META) as Array<Exclude<ActiveTab, 'saved'>>).map((tab) => {
              const active = activeTab === tab;
              const meta = TAB_META[tab];
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab)}
                  className="relative cursor-pointer px-3 py-1.5 text-sm font-medium transition-colors"
                  style={{ color: active ? 'var(--ink)' : 'var(--ink-muted)' }}
                >
                  <span>{meta.label}</span>
                  <span
                    className="ml-1.5 text-[11px] tabular-nums"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      color: active ? 'var(--seal)' : 'var(--ink-muted)',
                    }}
                  >
                    {tabCounts[tab]}
                  </span>
                  {active && (
                    <span
                      className="absolute right-2.5 bottom-0 left-2.5 h-[2px]"
                      style={{ backgroundColor: 'var(--seal)' }}
                    />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'saved'}
              onClick={() => onTabChange('saved')}
              className="relative inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors"
              style={{ color: activeTab === 'saved' ? 'var(--ink)' : 'var(--ink-muted)' }}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                style={{ color: activeTab === 'saved' ? 'var(--seal)' : 'currentColor' }}
              />
              <span>收藏</span>
              <span
                className="text-[11px] tabular-nums"
                style={{
                  fontFamily: 'var(--font-mono)',
                  color: activeTab === 'saved' ? 'var(--seal)' : 'var(--ink-muted)',
                }}
              >
                {savedCount}
              </span>
              {activeTab === 'saved' && (
                <span
                  className="absolute right-2 bottom-0 left-2 h-[2px]"
                  style={{ backgroundColor: 'var(--seal)' }}
                />
              )}
            </button>
          </nav>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial sm:gap-2.5">
            <div className="relative min-w-[150px] flex-1 sm:w-52 sm:flex-initial">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: 'var(--ink-muted)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label="搜索字体"
                className="w-full border py-1.5 pr-7 pl-8 text-xs transition-colors focus:outline-none"
                style={{
                  backgroundColor: 'var(--paper-elevated)',
                  borderColor: 'var(--rule)',
                  color: 'var(--ink)',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--rule-strong)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'var(--rule)';
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer p-0.5"
                  style={{ color: 'var(--ink-muted)' }}
                  aria-label="清空搜索"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div
              className="hidden items-center gap-2 border px-2.5 py-1.5 lg:flex"
              style={{
                borderColor: 'var(--rule)',
                backgroundColor: 'var(--paper-elevated)',
              }}
            >
              <span className="text-[11px] select-none" style={{ color: 'var(--ink-muted)' }}>
                字号
              </span>
              <input
                type="range"
                min={22}
                max={58}
                step={1}
                value={fontSize}
                onChange={(e) => onFontSizeChange(Number(e.target.value))}
                className="specimen-slider w-16"
                aria-label="调整样张字号"
              />
              <span
                className="w-8 text-right text-[11px] tabular-nums"
                style={{
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--ink-secondary)',
                }}
              >
                {fontSize}
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleCustomInput}
              className="inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs transition-colors"
              style={{
                borderColor: showCustomInput || customText ? 'var(--seal)' : 'var(--rule)',
                backgroundColor:
                  showCustomInput || customText ? 'var(--seal-soft)' : 'var(--paper-elevated)',
                color:
                  showCustomInput || customText ? 'var(--seal)' : 'var(--ink-secondary)',
              }}
              title="自定义试写文字"
            >
              <PenLine className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">试写</span>
            </button>

            <div
              className="hidden items-center border sm:flex"
              style={{
                borderColor: 'var(--rule)',
                backgroundColor: 'var(--paper-elevated)',
              }}
              role="group"
              aria-label="排版视图切换"
            >
              {(
                [
                  ['list', List, '通栏样张'],
                  ['grid', LayoutGrid, '双栏索引'],
                  ['gallery', Rows3, '三栏画廊'],
                ] as Array<[ViewMode, typeof List, string]>
              ).map(([mode, Icon, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onViewModeChange(mode)}
                  className="cursor-pointer p-1.5 transition-colors"
                  style={{
                    backgroundColor: viewMode === mode ? 'var(--ink)' : 'transparent',
                    color: viewMode === mode ? 'var(--paper)' : 'var(--ink-muted)',
                  }}
                  title={label}
                  aria-label={label}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="cursor-pointer border p-1.5 transition-colors"
              style={{
                borderColor: 'var(--rule)',
                backgroundColor: 'var(--paper-elevated)',
                color: 'var(--ink-secondary)',
              }}
              title={isDark ? '切换为宣纸浅色' : '切换为墨夜深色'}
              aria-label={isDark ? '切换为宣纸浅色' : '切换为墨夜深色'}
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* ── Custom preview text ── */}
        {showCustomInput && (
          <div className="flex items-center gap-2.5 border-t py-2.5" style={{ borderColor: 'var(--rule)' }}>
            <span className="shrink-0 text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
              统一试写
            </span>
            <input
              type="text"
              value={customText}
              onChange={(e) => onCustomTextChange(e.target.value)}
              placeholder={customPlaceholder}
              className="flex-1 bg-transparent text-xs focus:outline-none sm:text-sm"
              style={{ color: 'var(--ink)' }}
            />
            {customText && (
              <button
                type="button"
                onClick={() => onCustomTextChange('')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 px-2 py-1 text-[11px]"
                style={{ color: 'var(--seal)' }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>恢复诗句</span>
              </button>
            )}
          </div>
        )}

        {/* ── Filter row ── */}
        {activeTab !== 'saved' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t py-2" style={{ borderColor: 'var(--rule)' }}>
            <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto py-0.5">
              <FilterChip
                active={selectedCategory === '全部'}
                onClick={() => onCategoryChange('全部')}
                count={activeTab === 'zh' ? zhTotal : activeTab === 'en' ? enTotal : activeTab === 'jp' ? jpTotal : worldTotal}
              >
                全部
              </FilterChip>
              {categories.map((cat) => (
                <FilterChip
                  key={cat}
                  active={selectedCategory === cat}
                  onClick={() => onCategoryChange(cat)}
                  count={categoryCounts[cat] ?? 0}
                >
                  {cat}
                </FilterChip>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {activeTab === 'zh' ? (
                <div className="flex items-center gap-0.5 text-[11px]" role="group" aria-label="授权类型筛选">
                  {(
                    [
                      ['all', '全部授权'],
                      ['oss', '开源协议'],
                      ['free', '免费商用'],
                    ] as Array<[LicenseFilter, string]>
                  ).map(([val, label]) => {
                    const active = licenseFilter === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => onLicenseFilterChange(val)}
                        className="cursor-pointer border px-2 py-0.5 transition-colors"
                        style={{
                          borderColor: active ? 'var(--seal)' : 'transparent',
                          color: active ? 'var(--seal)' : 'var(--ink-muted)',
                          backgroundColor: active ? 'var(--seal-soft)' : 'transparent',
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              ) : activeTab === 'world' ? (
                <span
                  className="text-[11px] whitespace-nowrap tabular-nums"
                  style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
                >
                  {filteredCount} / {worldTotal} · {Object.keys(scriptCounts).length} 种文字
                </span>
              ) : (
                <span
                  className="text-[11px] whitespace-nowrap tabular-nums"
                  style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
                >
                  {filteredCount} / {activeTab === 'en' ? enTotal : jpTotal}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div
            className="flex items-center justify-between border-t py-2 text-xs"
            style={{ borderColor: 'var(--rule)', color: 'var(--ink-muted)' }}
          >
            <span>已收藏的常用字体样张（保存在本地浏览器中）</span>
            <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
              {filteredCount} 款
            </span>
          </div>
        )}

        {/* ── Script filter for the world tab ── */}
        {activeTab === 'world' && (
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t py-2" style={{ borderColor: 'var(--rule)' }}>
            <ScriptChip
              active={selectedScript === '全部'}
              onClick={() => onScriptChange('全部')}
              native="全部文字"
              label="All scripts"
              count={worldTotal}
            />
            {Object.entries(scriptCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([script, count]) => {
                const meta = getScriptMeta(script as FontScript);
                return (
                  <ScriptChip
                    key={script}
                    active={selectedScript === script}
                    onClick={() => onScriptChange(script as FontScript)}
                    native={meta.native}
                    label={meta.label}
                    count={count}
                    hue={meta.hue}
                  />
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};

const FilterChip: React.FC<{
  active: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}> = ({ active, onClick, count, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="shrink-0 cursor-pointer px-2.5 py-1 text-xs transition-colors"
    style={{
      backgroundColor: active ? 'var(--ink)' : 'transparent',
      color: active ? 'var(--paper)' : 'var(--ink-secondary)',
    }}
  >
    {children}
    <span
      className="ml-1 text-[10px] opacity-70 tabular-nums"
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      {count}
    </span>
  </button>
);

const ScriptChip: React.FC<{
  active: boolean;
  onClick: () => void;
  native: string;
  label: string;
  count: number;
  hue?: string;
}> = ({ active, onClick, native, label, count, hue = 'var(--seal)' }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex shrink-0 cursor-pointer items-baseline gap-1.5 border px-2.5 py-1 text-xs transition-colors"
    style={{
      borderColor: active ? hue : 'var(--rule)',
      backgroundColor: active ? 'var(--paper-elevated)' : 'transparent',
      color: active ? hue : 'var(--ink-secondary)',
    }}
  >
    <span className="text-[13px] leading-none">{native}</span>
    <span
      className="text-[9.5px] tabular-nums opacity-70"
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      {label} {count}
    </span>
  </button>
);
