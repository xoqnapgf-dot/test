import React, { useState, useEffect } from 'react';
import { BookOpen, X, Disc3, VolumeX, ArrowUpRight } from 'lucide-react';
import type { ViewMode } from '../types/archive';

export interface NavSection {
  id: string;
  shortTab: string;
  numeral: string;
  title: string;
  desc: string;
}

export const NAV_SECTIONS: NavSection[] = [
  { id: 'cover', shortTab: '封面', numeral: '首', title: '案卷封面与启封说明', desc: '京警特字第壹玖壹玖号 · 卷首总览' },
  { id: 'vol-1', shortTab: '勘误', numeral: '壹', title: '勘误与世界观总纲', desc: '十大史实/逻辑纠偏 · 1919实龄标尺' },
  { id: 'vol-2', shortTab: '年表', numeral: '贰', title: '十年异史编年（1910—1919）', desc: '双轨对照时间轴 · 密电摘录' },
  { id: 'vol-3', shortTab: '人物', numeral: '叁', title: '涉案人物花名册与关系网', desc: '二十二份完整案卷 · 含溥仪等八位新增' },
  { id: 'vol-4', shortTab: '据点', numeral: '肆', title: '核心据点与空间测绘', desc: '五道口地下50米蓝图 · 跨国航线与舞台' },
  { id: 'vol-5', shortTab: '政局', numeral: '伍', title: '政局、劫狱与墨涂公论板', desc: '北洋派系 · 战术协同 · 监听原件' },
  { id: 'vol-6', shortTab: '物证', numeral: '陆', title: '物证室、声浪台与密室锁', desc: '扣押物证 · 留声机打碟 · 电话亭暗码' },
  { id: 'vol-7', shortTab: '附注', numeral: '柒', title: '编纂说明与史实索引', desc: '虚实边界声明 · 封底归档' }
];

interface ArchiveNavProps {
  activeSection: string;
  viewMode: ViewMode;
  onViewModeChange: (m: ViewMode) => void;
  onJumpTo: (id: string) => void;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  scrollProgress: number;
}

const MODE_LABELS: { id: ViewMode; label: string; hint: string }[] = [
  { id: 'all', label: '全览', hint: '官方原档 + 地下手写批注 + 史实勘误' },
  { id: 'official', label: '原档', hint: '仅显示沉浸式民国官方卷宗正文' },
  { id: 'audit', label: '勘误', hint: '聚焦突出原案→史实→修订校勘标记' }
];

export const ArchiveNav: React.FC<ArchiveNavProps> = ({
  activeSection,
  viewMode,
  onViewModeChange,
  onJumpTo,
  isAudioPlaying,
  onToggleAudio,
  scrollProgress
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const current = NAV_SECTIONS.find((s) => s.id === activeSection) || NAV_SECTIONS[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleJump = (id: string) => {
    setDrawerOpen(false);
    onJumpTo(id);
  };

  return (
    <>
      {/* Persistent Top Archival Header Bar */}
      <header
        className="fixed top-0 left-0 right-0 z-40 h-14 bg-[#171412]/95 text-[#FAF6ED] border-b border-[#3D352E] backdrop-blur-sm"
        aria-label="案卷主导航"
      >
        {/* Scroll progress brass hairline */}
        <div
          className="absolute bottom-0 left-0 h-[2px] bg-[#D9483B] transition-[width] duration-150"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%` }}
        />

        <div className="max-w-[1440px] mx-auto h-full px-3 sm:px-6 xl:pr-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Current Volume Stamp & Title */}
          <button
            type="button"
            onClick={() => handleJump('cover')}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
          >
            <span className="shrink-0 w-7 h-7 bg-vermilion text-[#FAF6ED] font-serif font-bold text-[13px] flex items-center justify-center border border-[#F59A92]/40">
              {current.numeral}
            </span>
            <div className="min-w-0 hidden sm:block">
              <div className="font-serif font-bold text-[14px] leading-tight truncate text-[#FAF6ED] group-hover:text-brass-bright transition-colors">
                京师地下声浪案卷
              </div>
              <div className="font-mono text-[12px] leading-tight text-[#C7B8A5] truncate">
                当前：{current.shortTab} · {Math.round(scrollProgress * 100)}%
              </div>
            </div>
            <span className="sm:hidden font-serif font-bold text-[13px] text-[#FAF6ED] truncate">
              {current.shortTab}
            </span>
          </button>

          {/* Right: View Mode Switcher + Audio Toggle + Index Button */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div
              className="flex items-center bg-[#26211D] border border-[#4A4036] p-0.5"
              role="group"
              aria-label="阅卷视角切换"
            >
              {MODE_LABELS.map((m) => {
                const active = viewMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onViewModeChange(m.id)}
                    title={m.hint}
                    aria-pressed={active}
                    className={`px-2 sm:px-2.5 py-1 text-[12px] font-serif font-bold tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? m.id === 'audit'
                          ? 'bg-[#2B5A94] text-[#FAF6ED]'
                          : m.id === 'official'
                          ? 'bg-[#D6A84F] text-[#171412]'
                          : 'bg-vermilion text-[#FAF6ED]'
                        : 'text-[#D6C9B8] hover:text-[#FAF6ED]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleAudio}
              title={isAudioPlaying ? '暂停地下节拍' : '播放地下节拍（五道口 92 BPM）'}
              aria-label={isAudioPlaying ? '暂停地下节拍' : '播放地下节拍'}
              className={`h-8 w-8 sm:w-auto sm:px-2.5 flex items-center justify-center gap-1.5 border text-[12px] font-mono cursor-pointer transition-colors ${
                isAudioPlaying
                  ? 'border-brass-bright bg-brass-bright/20 text-[#F5D692]'
                  : 'border-[#4A4036] bg-[#26211D] text-[#D6C9B8] hover:border-brass-bright/70'
              }`}
            >
              {isAudioPlaying ? (
                <Disc3 className="w-4 h-4 animate-spin" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span className="hidden md:inline">{isAudioPlaying ? '播放中' : '节拍'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="archive-toc-drawer"
              className="h-8 px-2.5 sm:px-3 bg-[#E7DCC6] text-[#1A1714] hover:bg-[#FAF6ED] border border-[#B59E7A] flex items-center gap-1.5 text-[12px] sm:text-[13px] font-serif font-bold tracking-[0.08em] cursor-pointer transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-vermilion" />
              <span>目录</span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Right-Edge Physical Folder Index Tabs (档案侧标签 — crisp instant highlight, zero ghosting) */}
      <nav
        aria-label="卷宗侧边索引标签"
        className="hidden xl:flex fixed right-0 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-1"
      >
        {NAV_SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleJump(sec.id)}
              title={`卷${sec.numeral} · ${sec.title}`}
              aria-current={isActive ? 'location' : undefined}
              className={`relative w-10 flex flex-col items-center justify-center py-2 px-1 border border-r-0 cursor-pointer rounded-l-[2px] shadow-md transition-colors duration-100 ${
                isActive
                  ? 'bg-vermilion text-[#FAF6ED] border-[#F59A92]/70 border-l-[3px] border-l-brass-bright'
                  : 'bg-[#E6DAC2] text-[#26201A] border-[#968162] hover:bg-[#FAF6ED]'
              }`}
            >
              <span className="font-serif font-bold text-[12px] leading-tight">
                {sec.numeral}
              </span>
              <span className="font-serif text-[12px] leading-tight writing-vertical mt-0.5 tracking-[0.06em]">
                {sec.shortTab}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Slide-over Archival Index Drawer (总目检索夹) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="案卷总目录"
          id="archive-toc-drawer"
        >
          <div
            className="fixed inset-0 bg-[#171412]/75 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-md h-full paper-surface border-l-4 border-vermilion shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 sm:p-6 bg-[#E7DCC6] border-b-2 border-ink/25 flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[12px] text-vermilion font-semibold tracking-[0.12em]">
                  INDEX · 京警特字壹玖壹玖号
                </div>
                <h2 className="font-serif font-bold text-[22px] text-ink mt-1">
                  案卷总目与阅卷切换
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="关闭目录"
                className="w-9 h-9 border border-ink/40 bg-[#FAF6ED] hover:bg-vermilion hover:text-[#FAF6ED] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* View mode explanation inside drawer */}
            <div className="px-5 sm:px-6 py-4 bg-[#FAF6ED] border-b border-ink/20">
              <div className="text-[12px] font-serif font-bold text-ink-soft mb-2 tracking-[0.1em]">
                阅卷视角说明（随时切换）
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MODE_LABELS.map((m) => {
                  const active = viewMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onViewModeChange(m.id)}
                      className={`py-1.5 px-2 text-[13px] font-serif font-bold border cursor-pointer transition-colors ${
                        active
                          ? m.id === 'audit'
                            ? 'bg-cobalt text-[#FAF6ED] border-cobalt'
                            : m.id === 'official'
                            ? 'bg-ink text-[#FAF6ED] border-ink'
                            : 'bg-vermilion text-[#FAF6ED] border-vermilion'
                          : 'bg-paper text-ink border-ink/30 hover:border-ink'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[13px] text-ink-soft leading-snug">
                {MODE_LABELS.find((m) => m.id === viewMode)?.hint}
              </p>
            </div>

            {/* Section List */}
            <div className="flex-1 overflow-y-auto archival-scroll p-4 sm:p-5 space-y-2">
              {NAV_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleJump(sec.id)}
                    className={`w-full text-left p-3.5 border transition-colors cursor-pointer flex items-start gap-3 ${
                      isActive
                        ? 'bg-[#F3DFDC] border-vermilion'
                        : 'bg-[#FAF6ED] border-ink/20 hover:border-vermilion/60 hover:bg-[#F5EFE2]'
                    }`}
                  >
                    <span
                      className={`shrink-0 w-8 h-8 flex items-center justify-center font-serif font-bold text-[14px] border ${
                        isActive
                          ? 'bg-vermilion text-[#FAF6ED] border-vermilion'
                          : 'bg-kraft text-ink border-ink/30'
                      }`}
                    >
                      {sec.numeral}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif font-bold text-[15px] text-ink">
                          {sec.title}
                        </span>
                        <ArrowUpRight className="w-4 h-4 shrink-0 text-ink-soft" />
                      </div>
                      <div className="text-[13px] text-ink-soft mt-0.5 leading-snug">
                        {sec.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="px-5 py-3 bg-[#E7DCC6] border-t border-ink/25 flex items-center justify-between text-[12px] font-mono text-ink-soft">
              <span>当前进度：{Math.round(scrollProgress * 100)}%</span>
              <span>离线完整归档 · 1919</span>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
