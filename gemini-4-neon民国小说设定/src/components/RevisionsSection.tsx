import React, { useState } from 'react';
import { REVISION_ITEMS, ANACHRONISM_TIERS } from '../data/revisions';
import type { ViewMode, RevisionItem } from '../types/archive';
import { SectionHeader, SealStamp } from './SealStamp';
import { AgeScaleChart } from './AgeScaleChart';

interface RevisionsSectionProps {
  viewMode: ViewMode;
  onSelectCharacter: (id: string) => void;
}

const CATEGORIES: Array<'全部' | RevisionItem['category']> = [
  '全部',
  '名号与年龄',
  '史实时间线',
  '地名与器物',
  '人设与逻辑'
];

export const RevisionsSection: React.FC<RevisionsSectionProps> = ({
  viewMode,
  onSelectCharacter
}) => {
  const [selectedCat, setSelectedCat] = useState<'全部' | RevisionItem['category']>('全部');

  const filtered =
    selectedCat === '全部'
      ? REVISION_ITEMS
      : REVISION_ITEMS.filter((r) => r.category === selectedCat);

  const severityVariant = (s: RevisionItem['severity']) => {
    if (s === '重大勘误') return 'vermilion';
    if (s === '合史存证') return 'emerald';
    return 'cobalt';
  };

  return (
    <section
      id="vol-1"
      className="paper-surface py-16 sm:py-22 px-4 sm:px-6 lg:px-10 xl:pr-16 border-b-2 border-ink/20"
    >
      <div className="max-w-[1280px] mx-auto">
        <SectionHeader
          folioGlyph="壹"
          volumeNo="卷一 · 总纲与校勘"
          serial="VOL.01 / COLLATION LEDGER"
          title="原案勘误表与世界观重构法则"
          subtitle="本世界观的核心魅力在于“民国历史肌理 × 街头嘻哈精神 × 超前器物荒诞拼贴”。修订原则是：保留一切有意为之的跨时代浪漫与混搭，仅纠偏无心造成的史实硬伤（如笔名、地名、卒年、指挥权）与人设自相矛盾。"
          stamp="朱丝栏校勘本"
        />

        {/* Part A: Three-Tier Anachronism Rules (错时器物并置法则) */}
        <div className="mb-14">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h3 className="font-serif font-bold text-[20px] sm:text-[22px] text-ink">
              壹 · 三层“错时并置”世界观法则
            </h3>
            <span className="font-mono text-[12px] text-ink-soft">
              为何长衫、银票、微博与无人机能共处同一时空？
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 border-2 border-ink/80 bg-[#FAF6ED]">
            {ANACHRONISM_TIERS.map((tier, idx) => (
              <div
                key={tier.tierCode}
                className={`p-5 sm:p-6 flex flex-col ${
                  idx < 2 ? 'border-b-2 lg:border-b-0 lg:border-r-2 border-ink/25' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-vermilion/40">
                  <span className="font-mono text-[12px] font-semibold text-vermilion tracking-[0.1em]">
                    {tier.tierCode}
                  </span>
                  <span className="font-mono text-[12px] text-ink-muted">0{idx + 1}/03</span>
                </div>
                <h4 className="font-serif font-bold text-[19px] text-ink">{tier.title}</h4>
                <p className="text-[13px] font-serif text-brass font-bold mt-0.5">{tier.subtitle}</p>
                <p className="text-[14px] text-ink-soft leading-[1.7] mt-3">{tier.rule}</p>

                <ul className="mt-4 pt-3 border-t border-dashed border-ink/20 space-y-2.5 flex-1">
                  {tier.items.map((it) => (
                    <li key={it.name} className="text-[14px] leading-[1.6]">
                      <span className="font-serif font-bold text-ink">▪ {it.name}：</span>
                      <span className="text-ink-soft">{it.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Part B: 8-Item Vermilion Ruled Collation Ledger (八大勘误对照簿) */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <h3 className="font-serif font-bold text-[20px] sm:text-[22px] text-ink">
                贰 · 十大关键勘误与逻辑修正簿
              </h3>
              <p className="text-[14px] text-ink-soft mt-1">
                逐条比对原设定、多来源核实史实与最终修订方案（当前显示 {filtered.length} 条）。
              </p>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="勘误类别筛选">
              {CATEGORIES.map((cat) => {
                const active = selectedCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCat(cat)}
                    className={`px-3 py-1.5 text-[13px] font-serif font-bold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-vermilion text-[#FAF6ED] border-vermilion'
                        : 'bg-[#FAF6ED] text-ink border-ink/30 hover:border-vermilion'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vermilion Framed Ledger (No horizontal scroll at any width) */}
          <div className="zhusi-frame bg-[#FAF6ED] p-2 sm:p-4">
            {/* Desktop Column Header */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-4 py-2.5 bg-[#F3DFDC] border-b-2 border-vermilion/60 font-serif font-bold text-[13px] text-vermilion tracking-[0.1em]">
              <div className="col-span-3">编号与条目</div>
              <div className="col-span-3">原案表述</div>
              <div className="col-span-3">史实核查 / 症结</div>
              <div className="col-span-3">本卷修订方案</div>
            </div>

            <div className="divide-y divide-vermilion/25">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className={`p-4 sm:p-5 transition-colors ${
                    viewMode === 'audit' ? 'bg-[#EEF3FA]/80' : 'hover:bg-[#F7F1E3]'
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    {/* Col 1: Topic & Stamp */}
                    <div className="lg:col-span-3">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-mono text-[12px] font-semibold text-ink bg-kraft px-1.5 py-0.5 border border-ink/25">
                          {item.code}
                        </span>
                        <SealStamp
                          text={item.severity}
                          variant={severityVariant(item.severity)}
                          size="sm"
                          rotate={-2}
                        />
                      </div>
                      <h4 className="font-serif font-bold text-[17px] leading-[1.35] text-ink">
                        {item.topic}
                      </h4>
                      <div className="mt-1 font-mono text-[12px] text-ink-muted">
                        分类：{item.category}
                      </div>
                    </div>

                    {/* Col 2: Original Draft */}
                    <div className="lg:col-span-3">
                      <div className="lg:hidden font-serif font-bold text-[12px] text-vermilion mb-1">
                        【原案表述】
                      </div>
                      <p className="text-[14px] leading-[1.68] text-ink-soft">
                        {item.originalDraft}
                      </p>
                    </div>

                    {/* Col 3: Historical Fact */}
                    <div className="lg:col-span-3">
                      <div className="lg:hidden font-serif font-bold text-[12px] text-cobalt mb-1">
                        【史实核查 / 症结】
                      </div>
                      <p
                        className={`text-[14px] leading-[1.68] ${
                          viewMode === 'audit'
                            ? 'text-cobalt font-normal bg-[#E1EAF5] p-2.5 border-l-2 border-cobalt'
                            : 'text-ink'
                        }`}
                      >
                        {item.historicalFact}
                      </p>
                    </div>

                    {/* Col 4: Revised Setting */}
                    <div className="lg:col-span-3">
                      <div className="lg:hidden font-serif font-bold text-[12px] text-emerald mb-1">
                        【本卷修订方案】
                      </div>
                      <p className="text-[14px] leading-[1.68] text-ink">
                        {item.revisedSetting}
                      </p>
                    </div>
                  </div>

                  {/* Underground Handwritten Margin Note */}
                  {viewMode === 'all' && (
                    <div className="mt-3 pt-2.5 border-t border-dashed border-emerald/30 flex items-start gap-2">
                      <span className="shrink-0 font-mono text-[12px] text-emerald font-semibold">
                        [批注]
                      </span>
                      <p className="font-hand text-[14px] sm:text-[15px] leading-[1.55] text-emerald">
                        {item.marginNote}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Part C: 1919.05.04 Real-Age Generation Spectrum Chart */}
        <div className="mt-12">
          <AgeScaleChart onSelectCharacter={onSelectCharacter} />
        </div>
      </div>
    </section>
  );
};
