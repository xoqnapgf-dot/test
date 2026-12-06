import React, { useState, useEffect } from 'react';
import {
  List,
  X,
  Play,
  Pause,
  SlidersHorizontal,
  Sun,
  Moon,
  Bookmark,
  Disc3,
  ChevronRight,
} from 'lucide-react';
import { CHAPTERS, type BeatPresetId } from '../data/novel';
import { BEAT_PRESETS, audioEngine } from '../utils/audioEngine';

export interface NavSectionItem {
  id: string;
  code: string;
  label: string;
  sub: string;
  group: 'novel' | 'archive';
}

export const NAV_SECTIONS: NavSectionItem[] = [
  { id: 'top', code: '封面', label: '头版总封', sub: 'SHARP WATER', group: 'novel' },
  ...CHAPTERS.map((c) => ({
    id: c.id,
    code: `第${c.numeral}回`,
    label: c.title,
    sub: `${c.timeframe.split('（')[0]} · ${c.bpm} BPM`,
    group: 'novel' as const,
  })),
  {
    id: 'bunker-section',
    code: '机关',
    label: '水果店密码电话亭',
    sub: '直降50米解锁隐藏密档',
    group: 'archive',
  },
  {
    id: 'timeline-section',
    code: '年表',
    label: '1910–1919 跨洲路线',
    sub: '北平 · 武昌 · 剑桥 · 纽约',
    group: 'archive',
  },
  {
    id: 'characters-section',
    code: '名录',
    label: '地下人物档案',
    sub: '十位主角 + 客串群像',
    group: 'archive',
  },
  {
    id: 'mixtape-section',
    code: '黑胶',
    label: '五九母带放碟台',
    sub: '四段伴奏 + 打击垫',
    group: 'archive',
  },
  {
    id: 'facts-section',
    code: '考据',
    label: '原设·重制·史实对照',
    sub: '字数核计与版权跋',
    group: 'archive',
  },
];

interface StickyNavRailProps {
  activeSectionId: string;
  progress: number;
  theme: 'paper' | 'shelter';
  fontSize: 'sm' | 'md' | 'lg';
  showNotes: boolean;
  isPlaying: boolean;
  activePreset: BeatPresetId;
  onJumpTo: (id: string) => void;
  onToggleTheme: () => void;
  onFontSizeChange: (s: 'sm' | 'md' | 'lg') => void;
  onToggleNotes: () => void;
  onPlayPreset: (preset: BeatPresetId) => void;
  onStopAudio: () => void;
}

export const StickyNavRail: React.FC<StickyNavRailProps> = ({
  activeSectionId,
  progress,
  theme,
  fontSize,
  showNotes,
  isPlaying,
  activePreset,
  onJumpTo,
  onToggleTheme,
  onFontSizeChange,
  onToggleNotes,
  onPlayPreset,
  onStopAudio,
}) => {
  const [openPanel, setOpenPanel] = useState<'none' | 'toc' | 'settings' | 'audio'>('none');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPanel('none');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentItem =
    NAV_SECTIONS.find((s) => s.id === activeSectionId) || NAV_SECTIONS[0];

  const handleSelectSection = (id: string) => {
    setOpenPanel('none');
    onJumpTo(id);
  };

  return (
    <>
      {/* Backdrop when a panel is open */}
      {openPanel !== 'none' && (
        <div
          className="fixed inset-0 z-40 bg-black/45"
          onClick={() => setOpenPanel('none')}
          aria-hidden="true"
        />
      )}

      {/* TOC Drawer */}
      {openPanel === 'toc' && (
        <nav
          aria-label="全刊总目导航"
          className="fixed bottom-16 left-2 right-2 sm:left-1/2 sm:-translate-x-1/2 sm:w-[560px] max-h-[84vh] overflow-y-auto z-50 border-2 p-3.5 sm:p-4"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--rule-strong)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
          }}
        >
          <div
            className="flex items-center justify-between pb-2.5 mb-2.5 border-b-2"
            style={{ borderColor: 'var(--rule-strong)' }}
          >
            <div>
              <span className="font-mono-code text-xs font-bold tracking-widest" style={{ color: 'var(--vermilion)' }}>
                INDEX · 全刊总目
              </span>
              <div className="font-serif-display text-base" style={{ color: 'var(--ink-primary)' }}>
                锋利的水：北平地下说唱志
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpenPanel('none')}
              className="p-1.5 border"
              style={{ borderColor: 'var(--rule-soft)', color: 'var(--ink-primary)' }}
              aria-label="关闭目录"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mb-1.5 font-mono-code text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
            正文五回 · SIDE A / B
          </div>
          <div className="space-y-1 mb-3">
            {NAV_SECTIONS.filter((s) => s.group === 'novel').map((item) => {
              const isAct = item.id === activeSectionId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className="w-full px-3 py-1.5 border text-left flex items-center justify-between gap-2 transition-colors"
                  style={{
                    borderColor: isAct ? 'var(--vermilion)' : 'var(--rule-soft)',
                    backgroundColor: isAct ? 'var(--vermilion)' : 'var(--bg-page)',
                    color: isAct ? '#FAF4E8' : 'var(--ink-primary)',
                  }}
                >
                  <div className="min-w-0 flex items-center gap-2.5">
                    <span className="font-mono-code text-xs font-bold w-11 shrink-0 opacity-90">
                      {item.code}
                    </span>
                    <div className="min-w-0">
                      <div className="font-serif-display text-sm truncate">{item.label}</div>
                      <div className="text-xs truncate opacity-75">{item.sub}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 opacity-75" />
                </button>
              );
            })}
          </div>

          <div className="mb-2 font-mono-code text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
            衍生档案与互动 · ARCHIVES
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {NAV_SECTIONS.filter((s) => s.group === 'archive').map((item, idx, arr) => {
              const isAct = item.id === activeSectionId;
              const spanFull = arr.length % 2 === 1 && idx === arr.length - 1;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`px-3 py-2 border text-left transition-colors ${
                    spanFull ? 'sm:col-span-2' : ''
                  }`}
                  style={{
                    borderColor: isAct ? 'var(--vermilion)' : 'var(--rule-soft)',
                    backgroundColor: isAct ? 'var(--vermilion)' : 'var(--bg-surface)',
                    color: isAct ? '#FAF4E8' : 'var(--ink-primary)',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-code text-xs font-bold opacity-85">[{item.code}]</span>
                    <span className="font-serif-display text-xs sm:text-sm truncate">{item.label}</span>
                  </div>
                  <div className="text-xs truncate opacity-75 mt-0.5">{item.sub}</div>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Quick Reading Settings Popover */}
      {openPanel === 'settings' && (
        <div
          role="dialog"
          aria-label="阅读外观调节"
          className="fixed bottom-16 right-2 sm:right-6 left-2 sm:left-auto sm:w-[330px] z-50 border-2 p-4"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--rule-strong)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.42)',
          }}
        >
          <div className="flex items-center justify-between pb-2.5 mb-3 border-b" style={{ borderColor: 'var(--rule-soft)' }}>
            <span className="font-serif-display text-sm" style={{ color: 'var(--ink-primary)' }}>
              版面与阅读调节
            </span>
            <button
              type="button"
              onClick={() => setOpenPanel('none')}
              className="p-1"
              style={{ color: 'var(--ink-muted)' }}
              aria-label="关闭设置"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 text-xs">
            {/* Theme */}
            <div>
              <div className="mb-1.5 font-bold" style={{ color: 'var(--ink-muted)' }}>
                纸色主题
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => theme !== 'paper' && onToggleTheme()}
                  className="py-2 px-3 border font-bold inline-flex items-center justify-center gap-1.5"
                  style={{
                    borderColor: theme === 'paper' ? 'var(--vermilion)' : 'var(--rule-soft)',
                    backgroundColor: theme === 'paper' ? 'var(--vermilion)' : 'var(--bg-page)',
                    color: theme === 'paper' ? '#FAF4E8' : 'var(--ink-primary)',
                  }}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>铅印报纸</span>
                </button>
                <button
                  type="button"
                  onClick={() => theme !== 'shelter' && onToggleTheme()}
                  className="py-2 px-3 border font-bold inline-flex items-center justify-center gap-1.5"
                  style={{
                    borderColor: theme === 'shelter' ? 'var(--vermilion)' : 'var(--rule-soft)',
                    backgroundColor: theme === 'shelter' ? 'var(--vermilion)' : 'var(--bg-page)',
                    color: theme === 'shelter' ? '#FAF4E8' : 'var(--ink-primary)',
                  }}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>防空洞夜灯</span>
                </button>
              </div>
            </div>

            {/* Font size */}
            <div>
              <div className="mb-1.5 font-bold" style={{ color: 'var(--ink-muted)' }}>
                正文字号
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'sm' as const, label: '紧凑 · 小' },
                  { key: 'md' as const, label: '标准 · 中' },
                  { key: 'lg' as const, label: '舒展 · 大' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onFontSizeChange(opt.key)}
                    className="py-2 px-2 border font-bold"
                    style={{
                      borderColor: fontSize === opt.key ? 'var(--vermilion)' : 'var(--rule-soft)',
                      backgroundColor: fontSize === opt.key ? 'var(--vermilion)' : 'var(--bg-page)',
                      color: fontSize === opt.key ? '#FAF4E8' : 'var(--ink-primary)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Marginalia */}
            <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--rule-soft)' }}>
              <span className="inline-flex items-center gap-1.5 font-bold" style={{ color: 'var(--ink-primary)' }}>
                <Bookmark className="w-3.5 h-3.5" style={{ color: 'var(--vermilion)' }} />
                <span>朱砂旁批与史实注</span>
              </span>
              <button
                type="button"
                onClick={onToggleNotes}
                className="px-3 py-1 border font-bold font-mono-code"
                style={{
                  borderColor: showNotes ? 'var(--vermilion)' : 'var(--rule-soft)',
                  backgroundColor: showNotes ? 'var(--vermilion)' : 'var(--bg-page)',
                  color: showNotes ? '#FAF4E8' : 'var(--ink-muted)',
                }}
              >
                {showNotes ? '已开启' : '已隐藏'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mini Beat Switcher Popover */}
      {openPanel === 'audio' && (
        <div
          role="dialog"
          aria-label="快捷伴奏放碟机"
          className="fixed bottom-16 right-2 sm:right-20 left-2 sm:left-auto sm:w-[340px] z-50 border-2 p-4 bg-[#141210] text-[#F2EBD9] border-[#E6B93D]"
          style={{ boxShadow: '0 20px 50px rgba(0,0,0,0.55)' }}
        >
          <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#F2EBD9]/20">
            <span className="font-mono-code text-xs font-bold text-[#E6B93D]">
              MINI DECK · 离线伴奏切换
            </span>
            <button
              type="button"
              onClick={() => setOpenPanel('none')}
              className="p-1 text-[#C7BBA2]"
              aria-label="关闭迷你放碟机"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {(Object.keys(BEAT_PRESETS) as BeatPresetId[]).map((id) => {
              const p = BEAT_PRESETS[id];
              const act = isPlaying && activePreset === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => (act ? onStopAudio() : onPlayPreset(id))}
                  className="p-2.5 text-left border text-xs transition-colors"
                  style={{
                    borderColor: act ? '#E6B93D' : 'rgba(242,235,217,0.22)',
                    backgroundColor: act ? '#B5261E' : '#1F1B16',
                    color: '#FAF4E8',
                  }}
                >
                  <div className="font-bold flex justify-between">
                    <span>{p.name}</span>
                    <span className="font-mono-code">{p.bpm}</span>
                  </div>
                  <div className="text-xs opacity-75 truncate mt-0.5">{act ? '播放中 · 点此停' : p.subtitle}</div>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => audioEngine.padScratch()}
              className="flex-1 py-1.5 text-xs font-mono-code border border-[#F2EBD9]/25 bg-[#241F19] hover:border-[#E6B93D]"
            >
              刷碟
            </button>
            <button
              type="button"
              onClick={() => audioEngine.padClapper()}
              className="flex-1 py-1.5 text-xs font-mono-code border border-[#F2EBD9]/25 bg-[#241F19] hover:border-[#E6B93D]"
            >
              板鼓
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection('mixtape-section')}
              className="flex-1 py-1.5 text-xs font-mono-code border border-[#E6B93D]/55 text-[#E6B93D]"
            >
              完整台
            </button>
          </div>
        </div>
      )}

      {/* Persistent Bottom Vinyl Needle Dock */}
      <div
        className="fixed bottom-0 inset-x-0 z-45 border-t-2"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--rule-strong)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        {/* Groove needle progress bar */}
        <div className="h-[3px] w-full relative" style={{ backgroundColor: 'var(--rule-soft)' }}>
          <div
            className="h-full transition-[width] duration-150"
            style={{
              width: `${Math.max(0, Math.min(100, progress))}%`,
              backgroundColor: 'var(--vermilion)',
            }}
          />
        </div>

        <div className="max-w-[1380px] mx-auto px-2.5 sm:px-6 h-13 flex items-center justify-between gap-2">
          {/* Left: Instant TOC button displaying live current section */}
          <button
            type="button"
            onClick={() => setOpenPanel(openPanel === 'toc' ? 'none' : 'toc')}
            className="inline-flex items-center gap-2 px-2.5 sm:px-3.5 py-1.5 border min-w-0 max-w-[54%] sm:max-w-md transition-colors"
            style={{
              borderColor: openPanel === 'toc' ? 'var(--vermilion)' : 'var(--rule-strong)',
              backgroundColor: openPanel === 'toc' ? 'var(--vermilion)' : 'var(--bg-page)',
              color: openPanel === 'toc' ? '#FAF4E8' : 'var(--ink-primary)',
            }}
            aria-expanded={openPanel === 'toc'}
          >
            <List className="w-4 h-4 shrink-0" />
            <span className="font-mono-code text-xs font-bold shrink-0">
              {currentItem.code}
            </span>
            <span className="text-xs font-serif-display truncate">
              {currentItem.label}
            </span>
          </button>

          {/* Center progress readout (desktop) */}
          <div className="hidden md:flex items-center gap-2 font-mono-code text-xs" style={{ color: 'var(--ink-muted)' }}>
            <span>唱针进度</span>
            <span className="font-bold" style={{ color: 'var(--ink-primary)' }}>
              {String(Math.round(progress)).padStart(2, '0')}%
            </span>
          </div>

          {/* Right: Play/Pause + Deck + Reading Settings */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => (isPlaying ? onStopAudio() : onPlayPreset(activePreset))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 border text-xs font-bold transition-colors"
              style={{
                borderColor: isPlaying ? 'var(--vermilion)' : 'var(--rule-strong)',
                backgroundColor: isPlaying ? 'var(--vermilion)' : 'var(--bg-surface)',
                color: isPlaying ? '#FAF4E8' : 'var(--ink-primary)',
              }}
              aria-label={isPlaying ? '暂停伴奏' : '播放伴奏'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {isPlaying ? BEAT_PRESETS[activePreset].name : '伴奏'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setOpenPanel(openPanel === 'audio' ? 'none' : 'audio')}
              className="inline-flex items-center gap-1 px-2 py-1.5 border text-xs font-bold"
              style={{
                borderColor: openPanel === 'audio' ? 'var(--brass)' : 'var(--rule-soft)',
                backgroundColor: 'var(--bg-page)',
                color: 'var(--ink-primary)',
              }}
              aria-label="切换伴奏曲目"
              aria-expanded={openPanel === 'audio'}
            >
              <Disc3 className={`w-4 h-4 ${isPlaying ? 'vinyl-spinning' : ''}`} />
              <span className="hidden lg:inline">选碟</span>
            </button>

            <button
              type="button"
              onClick={() => setOpenPanel(openPanel === 'settings' ? 'none' : 'settings')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 border text-xs font-bold"
              style={{
                borderColor: openPanel === 'settings' ? 'var(--vermilion)' : 'var(--rule-strong)',
                backgroundColor: openPanel === 'settings' ? 'var(--vermilion)' : 'var(--bg-page)',
                color: openPanel === 'settings' ? '#FAF4E8' : 'var(--ink-primary)',
              }}
              aria-label="阅读设置"
              aria-expanded={openPanel === 'settings'}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">调节</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
