import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MapPin, UserCheck } from 'lucide-react';
import { TIMELINE_EVENTS } from '../data/revisions';
import { CHARACTERS } from '../data/characters';
import type { ViewMode } from '../types/archive';
import { SectionHeader, SealStamp } from './SealStamp';

interface TimelineSectionProps {
  viewMode: ViewMode;
  onSelectCharacter: (id: string) => void;
}

type EraFilter = 'all' | 'early' | 'mid' | 'may4';

const ERA_TABS: { id: EraFilter; label: string; range: string }[] = [
  { id: 'all', label: '全部节点', range: '1910—1919' },
  { id: 'early', label: '辛亥与民初', range: '1910—1916' },
  { id: 'mid', label: '跨洋与暗流', range: '1917—1918' },
  { id: 'may4', label: '宫禁与五四', range: '1919' }
];

export const TimelineSection: React.FC<TimelineSectionProps> = ({
  viewMode,
  onSelectCharacter
}) => {
  const [era, setEra] = useState<EraFilter>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'tl-1910': true,
    'tl-1917-jun': true,
    'tl-1919-mar': true,
    'tl-1919-may': true
  });

  const events =
    era === 'all' ? TIMELINE_EVENTS : TIMELINE_EVENTS.filter((ev) => ev.era === era);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    TIMELINE_EVENTS.forEach((e) => {
      next[e.id] = true;
    });
    setExpandedIds(next);
  };

  const getCharName = (id: string) =>
    CHARACTERS.find((c) => c.id === id)?.name || id;

  const statusVariant = (tag: string) => {
    if (tag === '勘误重构') return 'cobalt';
    if (tag === '新增锚点') return 'emerald';
    return 'vermilion';
  };

  return (
    <section
      id="vol-2"
      className="kraft-surface py-16 sm:py-22 px-4 sm:px-6 lg:px-10 xl:pr-16 border-b-2 border-ink/25"
    >
      <div className="max-w-[1280px] mx-auto">
        <SectionHeader
          folioGlyph="贰"
          volumeNo="卷二 · 十年异史编年"
          serial="VOL.02 / DUAL-TRACK CHRONOLOGY (1910–1919)"
          title="双轨大事年表与密电摘录"
          subtitle="以真实近代史时间线为骨架，补足1916年袁氏病逝、1917年紫禁城空袭、1919年春庄士敦入宫等关键衔接点。每条档案同时呈现“架空主线事件”与“真实历史锚点”，点击涉案人名可直接调阅个人卷宗。"
          stamp="电报纸带档"
        />

        {/* Era Filters & Expand Control */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div className="flex flex-wrap gap-2" role="group" aria-label="时期筛选">
            {ERA_TABS.map((t) => {
              const active = era === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEra(t.id)}
                  className={`px-3.5 py-1.5 border text-[13px] font-serif font-bold cursor-pointer transition-colors ${
                    active
                      ? 'bg-ink text-[#FAF6ED] border-ink'
                      : 'bg-[#FAF6ED] text-ink border-ink/35 hover:border-vermilion'
                  }`}
                >
                  {t.label}{' '}
                  <span className={`font-mono text-[12px] font-normal ${active ? 'text-brass-bright' : 'text-ink-muted'}`}>
                    {t.range}
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={expandAll}
            className="text-[13px] font-serif font-bold text-cobalt hover:text-vermilion underline underline-offset-4 cursor-pointer"
          >
            展开全部密电附页
          </button>
        </div>

        {/* Vertical Dual-Track Chronology Spine */}
        <div className="relative pl-6 sm:pl-9 border-l-2 border-vermilion/65 space-y-5">
          {events.map((ev) => {
            const isOpen = !!expandedIds[ev.id] || viewMode === 'audit';
            return (
              <article
                key={ev.id}
                className="relative bg-[#FAF6ED] border border-ink/35 shadow-[0_3px_0_0_rgba(26,23,20,0.12)]"
              >
                {/* Brass Pin on Left Spine */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] sm:-left-[43px] top-6 w-3.5 h-3.5 rounded-full bg-vermilion ring-4 ring-[#E7DCC6] border border-ink"
                />

                {/* Top Header Strip */}
                <button
                  type="button"
                  onClick={() => toggleExpand(ev.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5EFE1] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                      <span className="font-mono text-[13px] font-semibold bg-ink text-[#FAF6ED] px-2 py-0.5">
                        {ev.date}
                      </span>
                      <span className="font-mono text-[12px] text-ink-muted">{ev.code}</span>
                      <SealStamp
                        text={ev.statusTag}
                        variant={statusVariant(ev.statusTag)}
                        size="sm"
                        rotate={-2}
                      />
                    </div>
                    <h3 className="font-serif font-bold text-[19px] sm:text-[21px] text-ink leading-snug">
                      {ev.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-soft">
                      <MapPin className="w-3.5 h-3.5 text-vermilion shrink-0" />
                      <span>{ev.location}</span>
                    </div>
                  </div>

                  <span className="shrink-0 self-start sm:self-center inline-flex items-center gap-1 text-[12px] font-mono text-ink-soft border border-ink/25 px-2.5 py-1 bg-paper">
                    <span>{isOpen ? '收起附页' : '展开密电'}</span>
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </span>
                </button>

                {/* Primary Summary always readable (never hidden) */}
                <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-dashed border-ink/20">
                  <p className="text-[15px] leading-[1.75] text-ink mt-2.5">
                    {ev.fictionSummary}
                  </p>

                  {/* Expandable Detail: Telegram Clip + History Anchor + Linked Characters */}
                  {isOpen && (
                    <div className="mt-4 space-y-3">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {/* Telegram Slip */}
                        <div className="p-3.5 bg-[#F2E9D5] border border-ink/25">
                          <div className="font-mono text-[12px] font-semibold text-brass tracking-[0.08em] mb-1">
                            TELEGRAM / 档案摘录
                          </div>
                          <p className="text-[13.5px] leading-[1.68] text-ink">
                            {ev.telegramClip}
                          </p>
                        </div>

                        {/* Real History Anchor */}
                        {viewMode !== 'official' && (
                          <div className="p-3.5 audit-box">
                            <div className="font-mono text-[12px] font-semibold text-cobalt tracking-[0.08em] mb-1">
                              HISTORICAL ANCHOR / 史实对照
                            </div>
                            <p className="text-[13.5px] leading-[1.68] text-ink">
                              {ev.historyAnchor}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Linked Characters */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="inline-flex items-center gap-1 text-[12px] font-serif font-bold text-ink-soft">
                          <UserCheck className="w-3.5 h-3.5 text-vermilion" />
                          涉案人物：
                        </span>
                        {ev.relatedCharacters.map((cid) => (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => onSelectCharacter(cid)}
                            className="px-2.5 py-0.5 text-[13px] font-serif bg-paper hover:bg-vermilion hover:text-[#FAF6ED] text-ink border border-ink/30 transition-colors cursor-pointer"
                          >
                            {getCharName(cid)}
                          </button>
                        ))}
                      </div>

                      {/* Underground Margin Note */}
                      {viewMode === 'all' && (
                        <div className="p-3 margin-note-card">
                          <p className="font-hand text-[14.5px] leading-[1.55] text-emerald">
                            “{ev.marginNote}”
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
