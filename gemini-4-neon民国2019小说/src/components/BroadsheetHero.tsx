import React from 'react';
import { Play, Pause, BookOpen, Lock, Sun, Moon, ArrowDownRight } from 'lucide-react';
import { CHAPTERS, NOVEL_META, countStoryStats } from '../data/novel';
import { VinylDisc } from './VinylDisc';

interface BroadsheetHeroProps {
  theme: 'paper' | 'shelter';
  onToggleTheme: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onJumpTo: (id: string) => void;
}

export const BroadsheetHero: React.FC<BroadsheetHeroProps> = ({
  theme,
  onToggleTheme,
  isPlaying,
  onTogglePlay,
  onJumpTo,
}) => {
  const stats = React.useMemo(() => countStoryStats(), []);

  return (
    <header id="top" className="relative w-full">
      {/* Top Republic Newspaper Dateline Bar */}
      <div
        className="w-full border-b-2"
        style={{
          borderColor: 'var(--rule-strong)',
          backgroundColor: 'var(--bg-page)',
        }}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span
              className="font-mono-code font-bold tracking-widest uppercase px-2 py-0.5 border"
              style={{
                borderColor: 'var(--vermilion)',
                color: 'var(--vermilion)',
              }}
            >
              NO.08
            </span>
            <span className="font-serif-display tracking-wider" style={{ color: 'var(--ink-primary)' }}>
              {NOVEL_META.issue}
            </span>
            <span className="hidden sm:inline" style={{ color: 'var(--ink-muted)' }}>
              ｜ 民国元年—八年（1910–1919）
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-4 w-full sm:w-auto">
            <span className="font-mono-code text-xs" style={{ color: 'var(--ink-secondary)' }}>
              <span className="sm:hidden">五回全本 · {stats.cjkCount.toLocaleString()} 汉字</span>
              <span className="hidden sm:inline">
                五回全本 · {stats.cjkCount.toLocaleString()} 汉字（含标点西文 {stats.totalVisibleNoSpace.toLocaleString()} 字）
              </span>
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
              style={{
                borderColor: 'var(--rule-strong)',
                color: 'var(--ink-primary)',
                backgroundColor: 'var(--bg-surface)',
              }}
              aria-label={theme === 'paper' ? '切换至防空洞夜灯模式' : '切换至铅印报纸模式'}
            >
              {theme === 'paper' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>夜灯版</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>纸印版</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Full-Bleed Editorial Cover Frame */}
      <div className="max-w-[1380px] mx-auto px-0 sm:px-6 lg:px-10 sm:pt-5">
        <div
          className="relative overflow-hidden sm:border-2 min-h-[540px] sm:min-h-[590px] lg:min-h-[650px] flex items-end lg:items-center"
          style={{
            borderColor: 'var(--rule-strong)',
            backgroundColor: '#12100E',
          }}
        >
          {/* Full-bleed hero artwork */}
          <img
            src="./images/hero-cover.jpg"
            alt="1919年雨夜北平胡同，戴圆框眼镜、身着长衫与红围巾的徐志摩立于复古黑摩托旁手握话筒，背后灯火通明的地下砖拱门敞开"
            className="absolute inset-0 w-full h-full object-cover object-[70%_22%] sm:object-[66%_25%] lg:object-center select-none"
          />

          {/* Painterly high-contrast scrim protecting left typography without hiding Xu Zhimo */}
          <div
            className="absolute inset-0 pointer-events-none hidden lg:block"
            style={{
              background:
                'linear-gradient(96deg, rgba(14,11,9,0.94) 0%, rgba(14,11,9,0.84) 34%, rgba(14,11,9,0.34) 55%, rgba(14,11,9,0.08) 78%, rgba(14,11,9,0.38) 100%)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none lg:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(14,11,9,0.42) 0%, rgba(14,11,9,0.32) 34%, rgba(14,11,9,0.86) 64%, rgba(14,11,9,0.96) 100%)',
            }}
          />

          {/* Top-right subtle archival corner badge (desktop) */}
          <div className="hidden md:flex absolute top-5 right-5 z-10 items-center gap-3 px-3.5 py-2 border border-[#F2EBD9]/30 bg-[#12100E]/75 backdrop-blur-xs">
            <VinylDisc spinning={isPlaying} size={46} labelChar="伍" />
            <div className="text-left leading-tight">
              <div className="font-mono-code text-xs tracking-widest text-[#E6B93D]">
                {isPlaying ? 'ON AIR · 放碟中' : 'SIDE A / B · 离线合成'}
              </div>
              <div className="text-xs text-[#F2EBD9]/90 mt-0.5">
                四段民国嘻哈伴奏可同步播放
              </div>
            </div>
          </div>

          {/* Masthead editorial text block */}
          <div className="relative z-10 w-full px-5 sm:px-9 lg:px-14 pt-52 pb-8 sm:pt-14 sm:pb-11 lg:py-14 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="seal-chop-solid text-xs px-2.5 py-1 tracking-[0.18em]">
                五道口禁印
              </span>
              <span className="font-mono-code text-xs tracking-[0.2em] text-[#E6B93D] uppercase">
                SHARP WATER · 1910–1919
              </span>
            </div>

            <h1
              className="font-serif-display text-[#F7F1E2] tracking-[0.06em] leading-[1.06]"
              style={{ fontSize: 'clamp(3rem, 7.2vw, 5.5rem)' }}
            >
              {NOVEL_META.title}
            </h1>

            <div className="mt-2.5 flex items-center gap-3">
              <span className="h-[2px] w-10 bg-[#B5261E] shrink-0" />
              <p className="font-serif-display text-lg sm:text-xl lg:text-2xl tracking-[0.18em] text-[#EFE7D4]">
                北平地下说唱志
              </p>
            </div>

            <p className="mt-4 sm:mt-5 text-sm sm:text-base leading-[1.85] text-[#DDD3BE] max-w-[34rem]">
              {NOVEL_META.tagline}
            </p>

            {/* Primary CTA controls */}
            <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onJumpTo('ch-1')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-bold tracking-wider bg-[#B5261E] text-[#FAF4E8] border border-[#DF564E]/60 hover:bg-[#991E18] transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>开卷阅读 · 第壹回</span>
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm sm:text-base font-bold tracking-wider bg-[#1A1612]/90 text-[#F2EBD9] border border-[#E6B93D]/70 hover:bg-[#2A231B] transition-colors"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 text-[#E6B93D]" />
                    <span>暂停黑胶伴奏</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-[#E6B93D]" />
                    <span>落针配乐阅读</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onJumpTo('bunker-section')}
                className="inline-flex items-center gap-1.5 px-3.5 py-3 text-xs sm:text-sm font-bold tracking-wider text-[#E6B93D] border border-[#F2EBD9]/30 bg-[#12100E]/70 hover:border-[#E6B93D] transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>水果店密码梯</span>
              </button>
            </div>

            {/* Subtle credit strip */}
            <div className="mt-6 pt-4 border-t border-[#F2EBD9]/20 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#C7BBA2]">
              <span>重制结构：原八章精编为五回</span>
              <span>内含：10幅定制石印插画 · 实时合成器 · 隐藏密档</span>
            </div>
          </div>
        </div>
      </div>

      {/* Broadsheet Five-Chapter Quick Index Strip */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 mt-5 mb-8">
        <div
          className="border-t-2 border-b-2"
          style={{ borderColor: 'var(--rule-strong)' }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
            {CHAPTERS.map((ch, idx) => {
              const cStat = stats.perChapter[idx];
              const isLast = idx === CHAPTERS.length - 1;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpTo(ch.id)}
                  className={`group text-left p-4 transition-colors flex flex-col justify-between gap-2 hover:bg-black/5 ${
                    isLast ? 'sm:col-span-2 lg:col-span-1' : ''
                  } ${idx > 0 ? 'border-t lg:border-t-0 lg:border-l' : ''} ${
                    idx === 1 ? 'sm:border-t-0' : ''
                  } ${idx % 2 === 1 ? 'sm:border-l' : ''}`}
                  style={{ borderColor: 'var(--rule-soft)' }}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="font-serif-display text-xl leading-none"
                        style={{ color: ch.accent }}
                      >
                        {ch.numeral}
                      </span>
                      <span className="font-mono-code text-xs" style={{ color: 'var(--ink-muted)' }}>
                        {ch.bpm} BPM
                      </span>
                    </span>
                    <ArrowDownRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                      style={{ color: 'var(--ink-muted)' }}
                    />
                  </div>
                  <div>
                    <div
                      className="font-serif-display text-sm sm:text-base leading-snug group-hover:underline underline-offset-4"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {ch.title}
                    </div>
                    <div className="mt-1 text-xs leading-normal" style={{ color: 'var(--ink-muted)' }}>
                      {ch.timeframe.split('（')[0]} · {cStat.cjk}字
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fast jump tabs to derivative archive sections */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold tracking-wider" style={{ color: 'var(--ink-muted)' }}>
              衍生档案直达：
            </span>
            {[
              { id: 'bunker-section', label: '① 防空洞密码梯' },
              { id: 'timeline-section', label: '② 1910–1919 跨洲路线' },
              { id: 'characters-section', label: '③ 人物地下名录' },
              { id: 'mixtape-section', label: '④ 五九母带放碟台' },
              { id: 'facts-section', label: '⑤ 史实对照札记' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpTo(item.id)}
                className="px-2.5 py-1 border transition-colors hover:opacity-80"
                style={{
                  borderColor: 'var(--rule-soft)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--ink-secondary)',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="font-mono-code text-xs" style={{ color: 'var(--ink-muted)' }}>
            预计通读：约 14 分钟
          </span>
        </div>
      </div>
    </header>
  );
};
