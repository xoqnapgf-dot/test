import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Bookmark, RotateCcw } from 'lucide-react';
import { CHINESE_FONTS } from './data/chineseFonts';
import { ENGLISH_FONTS } from './data/englishFonts';
import { JAPANESE_FONTS } from './data/japaneseFonts';
import { WORLD_FONTS } from './data/worldFonts';
import {
  ActiveTab,
  FontEntry,
  FontScript,
  LicenseFilter,
  ViewMode,
} from './types/font';
import { Header } from './components/Header';
import { ControlBar } from './components/ControlBar';
import { SpecimenRow } from './components/SpecimenRow';
import { FontDrawer } from './components/FontDrawer';
import { Footer } from './components/Footer';
import { getLoadedFontCount, subscribeFontStats } from './utils/fontLoader';
import { getScriptMeta } from './utils/scriptMeta';

const STORAGE_SAVED_KEY = 'open-type-specimen-saved-v2';
const STORAGE_THEME_KEY = 'open-type-specimen-theme-v1';

const ALL_FONTS: FontEntry[] = [
  ...CHINESE_FONTS,
  ...ENGLISH_FONTS,
  ...JAPANESE_FONTS,
  ...WORLD_FONTS,
];

function loadSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('zh');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [selectedScript, setSelectedScript] = useState<FontScript | '全部'>('全部');
  const [licenseFilter, setLicenseFilter] = useState<LicenseFilter>('all');
  const [fontSize, setFontSize] = useState(34);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(loadSavedIds);
  const [inspectedFont, setInspectedFont] = useState<FontEntry | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [loadedCount, setLoadedCount] = useState(() => getLoadedFontCount());
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const catalogTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      /* ignore */
    }
  }, [savedIds]);

  useEffect(() => subscribeFontStats(() => setLoadedCount(getLoadedFontCount())), []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 120);
      setShowScrollTop(y > 640);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const zhOssCount = useMemo(
    () => CHINESE_FONTS.filter((f) => f.isOpenSource).length,
    [],
  );

  const worldScripts = useMemo(() => {
    const counts = new Map<FontScript, number>();
    for (const f of WORLD_FONTS) counts.set(f.script, (counts.get(f.script) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => getScriptMeta(a[0]).native.localeCompare(getScriptMeta(b[0]).native))
      .map(([script, count]) => ({ script, count }));
  }, []);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const baseList = useMemo(() => {
    if (activeTab === 'zh') return CHINESE_FONTS;
    if (activeTab === 'en') return ENGLISH_FONTS;
    if (activeTab === 'jp') return JAPANESE_FONTS;
    if (activeTab === 'world') return WORLD_FONTS;
    return ALL_FONTS.filter((f) => savedSet.has(f.id));
  }, [activeTab, savedSet]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const f of baseList) counts[f.category] = (counts[f.category] ?? 0) + 1;
    return counts;
  }, [baseList]);

  const scriptCounts = useMemo(() => {
    if (activeTab !== 'world') return {};
    const counts: Record<string, number> = {};
    for (const f of WORLD_FONTS) counts[f.script] = (counts[f.script] ?? 0) + 1;
    return counts;
  }, [activeTab]);

  const filteredFonts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseList.filter((font) => {
      if (
        activeTab !== 'saved' &&
        selectedCategory !== '全部' &&
        font.category !== selectedCategory
      ) {
        return false;
      }
      if (activeTab === 'world' && selectedScript !== '全部' && font.script !== selectedScript) {
        return false;
      }
      if (activeTab === 'zh') {
        if (licenseFilter === 'oss' && !font.isOpenSource) return false;
        if (licenseFilter === 'free' && font.isOpenSource) return false;
      }
      if (q) {
        const meta = getScriptMeta(font.script);
        const hay = [
          font.name,
          font.englishName ?? '',
          font.fontFamily,
          font.designer,
          font.category,
          font.license,
          font.poem,
          font.poemTitle,
          meta.native,
          meta.label,
          String(font.index).padStart(3, '0'),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [baseList, activeTab, selectedCategory, selectedScript, licenseFilter, searchQuery]);

  const handleTabChange = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    setSelectedCategory('全部');
    setSelectedScript('全部');
    setLicenseFilter('all');
    if (window.scrollY > 260 && catalogTopRef.current) {
      catalogTopRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handlePickScript = useCallback(
    (script: FontScript) => {
      setActiveTab('world');
      setSelectedScript(script);
      setSelectedCategory('全部');
      setLicenseFilter('all');
      window.setTimeout(() => {
        if (catalogTopRef.current) {
          catalogTopRef.current.scrollIntoView({ behavior: 'smooth' });
        }
      }, 30);
    },
    [],
  );

  const handleToggleSave = useCallback((id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('全部');
    setSelectedScript('全部');
    setLicenseFilter('all');
  }, []);

  const handleRandomDraw = useCallback(() => {
    const pool = filteredFonts.length > 0 ? filteredFonts : baseList;
    if (pool.length === 0) return;
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && inspectedFont && pick.id === inspectedFont.id) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    setInspectedFont(pick);
    setHighlightedId(pick.id);
    window.setTimeout(() => {
      setHighlightedId((curr) => (curr === pick.id ? null : curr));
    }, 2400);
  }, [filteredFonts, baseList, inspectedFont]);

  const inspectedIndex = useMemo(() => {
    if (!inspectedFont) return -1;
    return filteredFonts.findIndex((f) => f.id === inspectedFont.id);
  }, [filteredFonts, inspectedFont]);

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== '全部' ||
    selectedScript !== '全部' ||
    licenseFilter !== 'all';

  const endOfCatalog =
    filteredFonts.length > 0 && !hasActiveFilter && activeTab !== 'saved';

  const TAB_TITLES: Array<[Exclude<ActiveTab, 'saved'>, number, string]> = [
    ['zh', CHINESE_FONTS.length, '中文'],
    ['en', ENGLISH_FONTS.length, '英文'],
    ['jp', JAPANESE_FONTS.length, '日本語'],
    ['world', WORLD_FONTS.length, '其他语言'],
  ];

  const otherTabs = TAB_TITLES.filter((x) => x[0] !== activeTab).map(
    ([tab, count, label]) => ({ tab, count, label }),
  );

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}>
      <Header
        zhCount={CHINESE_FONTS.length}
        enCount={ENGLISH_FONTS.length}
        jpCount={JAPANESE_FONTS.length}
        worldCount={WORLD_FONTS.length}
        worldScripts={worldScripts}
        zhOssCount={zhOssCount}
        onRandomDraw={handleRandomDraw}
        onPickScript={handlePickScript}
      />

      <div ref={catalogTopRef} />

      <ControlBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        zhTotal={CHINESE_FONTS.length}
        enTotal={ENGLISH_FONTS.length}
        jpTotal={JAPANESE_FONTS.length}
        worldTotal={WORLD_FONTS.length}
        savedCount={savedIds.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categoryCounts={categoryCounts}
        selectedScript={selectedScript}
        onScriptChange={setSelectedScript}
        scriptCounts={scriptCounts}
        licenseFilter={licenseFilter}
        onLicenseFilterChange={setLicenseFilter}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        showCustomInput={showCustomInput}
        onToggleCustomInput={() => setShowCustomInput((s) => !s)}
        customText={customText}
        onCustomTextChange={setCustomText}
        filteredCount={filteredFonts.length}
        isScrolled={isScrolled}
      />

      <main className="flex-1">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          {hasActiveFilter && (
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b py-2.5 text-xs"
              style={{ borderColor: 'var(--rule)', color: 'var(--ink-secondary)' }}
            >
              <span className="min-w-0">
                当前显示{' '}
                <strong
                  className="font-medium tabular-nums"
                  style={{ color: 'var(--ink)', fontFamily: 'var(--font-mono)' }}
                >
                  {filteredFonts.length}
                </strong>{' '}
                款匹配字体
                {selectedCategory !== '全部' ? ` · ${selectedCategory}` : ''}
                {activeTab === 'world' && selectedScript !== '全部'
                  ? ` · ${getScriptMeta(selectedScript).native}`
                  : ''}
                {activeTab === 'zh' && licenseFilter === 'oss' ? ' · 仅标准开源协议' : ''}
                {activeTab === 'zh' && licenseFilter === 'free' ? ' · 免费商用声明' : ''}
                {searchQuery.trim() ? ` · “${searchQuery.trim()}”` : ''}
              </span>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex cursor-pointer items-center gap-1 transition-colors"
                style={{ color: 'var(--seal)' }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>重置筛选</span>
              </button>
            </div>
          )}

          {filteredFonts.length > 0 ? (
            <div
              className={
                viewMode === 'list'
                  ? 'flex flex-col'
                  : `grid grid-cols-1 border-l ${
                      viewMode === 'gallery'
                        ? 'sm:grid-cols-2 xl:grid-cols-3'
                        : 'md:grid-cols-2'
                    }`
              }
              style={{ borderColor: 'var(--rule)' }}
            >
              {filteredFonts.map((font) => (
                <SpecimenRow
                  key={font.id}
                  font={font}
                  fontSize={fontSize}
                  customText={customText}
                  viewMode={viewMode}
                  isSaved={savedSet.has(font.id)}
                  isHighlighted={highlightedId === font.id}
                  onToggleSave={handleToggleSave}
                  onInspect={setInspectedFont}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              {activeTab === 'saved' && savedIds.length === 0 ? (
                <>
                  <Bookmark className="mb-3 h-7 w-7 opacity-40" style={{ color: 'var(--ink-muted)' }} />
                  <p
                    className="text-base font-medium"
                    style={{ fontFamily: 'var(--font-editorial)', color: 'var(--ink)' }}
                  >
                    尚未收藏任何字体
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    浏览各语种样张时，点击右上角书签图标即可将心仪的字体暂存至此，方便对比与下载。
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    {(
                      [
                        ['zh', `中文 ${CHINESE_FONTS.length} 款`],
                        ['en', `英文 ${ENGLISH_FONTS.length} 款`],
                        ['jp', `日文 ${JAPANESE_FONTS.length} 款`],
                        ['world', `其他语言 ${WORLD_FONTS.length} 款`],
                      ] as Array<[ActiveTab, string]>
                    ).map(([tab, label]) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => handleTabChange(tab)}
                        className="cursor-pointer border px-3.5 py-1.5 text-xs font-medium"
                        style={{
                          borderColor: 'var(--rule-strong)',
                          backgroundColor: 'var(--paper-elevated)',
                          color: 'var(--ink)',
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <p
                    className="text-base font-medium"
                    style={{ fontFamily: 'var(--font-editorial)', color: 'var(--ink)' }}
                  >
                    未找到匹配的字体样张
                  </p>
                  <p className="mt-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                    试试更换关键词、搜索文字名称，或重置当前筛选条件。
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-5 inline-flex cursor-pointer items-center gap-1.5 border px-4 py-1.5 text-xs font-medium"
                    style={{
                      borderColor: 'var(--seal)',
                      color: 'var(--seal)',
                      backgroundColor: 'var(--seal-soft)',
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>显示全部字体</span>
                  </button>
                </>
              )}
            </div>
          )}

          {endOfCatalog && (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <p
                className="text-xs tracking-wide"
                style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
              >
                — 已展示全部 {filteredFonts.length} 款字体 —
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {otherTabs.map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => handleTabChange(item.tab)}
                    className="cursor-pointer border px-4 py-2 text-xs font-medium transition-colors"
                    style={{
                      borderColor: 'var(--rule-strong)',
                      backgroundColor: 'var(--paper-elevated)',
                      color: 'var(--ink)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--seal)';
                      e.currentTarget.style.color = 'var(--seal)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--rule-strong)';
                      e.currentTarget.style.color = 'var(--ink)';
                    }}
                  >
                    继续鉴赏 {item.label} {item.count} 款 →
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer loadedCount={loadedCount} totalCount={ALL_FONTS.length} scriptCount={worldScripts.length} />

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-6 bottom-6 z-20 flex h-10 w-10 cursor-pointer items-center justify-center border shadow-sm transition-colors"
          style={{
            backgroundColor: 'var(--paper-elevated)',
            borderColor: 'var(--rule-strong)',
            color: 'var(--ink)',
          }}
          aria-label="回到顶部"
          title="回到顶部"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <FontDrawer
        font={inspectedFont}
        isSaved={inspectedFont ? savedSet.has(inspectedFont.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setInspectedFont(null)}
        onPrev={() => {
          if (inspectedIndex > 0) setInspectedFont(filteredFonts[inspectedIndex - 1]);
        }}
        onNext={() => {
          if (inspectedIndex >= 0 && inspectedIndex < filteredFonts.length - 1) {
            setInspectedFont(filteredFonts[inspectedIndex + 1]);
          }
        }}
        onRandomDraw={handleRandomDraw}
        hasPrev={inspectedIndex > 0}
        hasNext={inspectedIndex >= 0 && inspectedIndex < filteredFonts.length - 1}
      />
    </div>
  );
}

export default App;
