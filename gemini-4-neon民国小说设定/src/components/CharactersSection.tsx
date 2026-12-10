import React, { useState, useMemo } from 'react';
import { FolderOpen, Network, LayoutGrid, Sparkles, Search, X, Archive } from 'lucide-react';
import { CHARACTERS, RELATIONSHIP_EDGES } from '../data/characters';
import type { CharacterCategory, ViewMode, CharacterDossier } from '../types/archive';
import { SectionHeader, SealStamp } from './SealStamp';
import { RelationshipGraph } from './RelationshipGraph';

interface CharactersSectionProps {
  viewMode: ViewMode;
  onSelectCharacter: (id: string) => void;
  onJumpToEvidence: (evId: string) => void;
}

const FILTER_TABS: { id: CharacterCategory; label: string; count: number }[] = [
  { id: 'all', label: '全部案卷', count: CHARACTERS.length },
  { id: 'core', label: '原案核心', count: CHARACTERS.filter((c) => c.group === 'core').length },
  { id: 'new', label: '新增特档', count: CHARACTERS.filter((c) => c.group === 'new').length },
  { id: 'supporting', label: '配角与群体', count: CHARACTERS.filter((c) => c.group === 'supporting').length },
  { id: 'revised', label: '含勘误修订', count: CHARACTERS.filter((c) => c.hasRevision).length }
];

export const CharactersSection: React.FC<CharactersSectionProps> = ({
  viewMode,
  onSelectCharacter,
  onJumpToEvidence
}) => {
  const [category, setCategory] = useState<CharacterCategory>('all');
  const [displayMode, setDisplayMode] = useState<'cards' | 'graph'>('cards');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    return CHARACTERS.filter((c) => {
      if (category === 'revised' && !c.hasRevision) return false;
      if (category !== 'all' && category !== 'revised' && c.group !== category) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        c.name,
        c.originalDraftName || '',
        c.courtesyAndAliases,
        c.stageCode,
        c.roleTitle,
        c.oneLiner,
        ...c.hiphopAndSkills,
        ...c.keyIncidents.map((i) => `${i.label} ${i.detail}`)
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [category, normalizedQuery]);

  // Spotlight Puyi separately in 'all' or 'new' (when not searching) so the 6 core portrait cards form a balanced 3x2 grid!
  const puyiSpotlight =
    !normalizedQuery && (category === 'all' || category === 'new')
      ? filtered.find((c) => c.id === 'puyi')
      : undefined;

  const portraitCards = filtered.filter((c) => c.portrait && c.id !== puyiSpotlight?.id);
  const sealCards = filtered.filter((c) => !c.portrait);

  const renderPortraitCard = (ch: CharacterDossier) => (
    <article
      key={ch.id}
      className={`folio-card border flex flex-col ${
        viewMode === 'audit' && ch.hasRevision
          ? 'border-2 border-cobalt'
          : 'border-ink/35 hover:border-vermilion/60'
      }`}
    >
      {/* Top Registration Strip */}
      <div className="px-3.5 py-2 bg-[#EAE0CC] border-b border-ink/25 flex items-center justify-between gap-2">
        <span className="font-mono text-[12px] font-semibold text-ink">{ch.fileNo}</span>
        <SealStamp text={ch.sealText} variant={ch.sealStyle} size="sm" rotate={-2} />
      </div>

      {/* Clean Silver-Gelatin Portrait with dark mount (zero overlays over image!) */}
      <button
        type="button"
        onClick={() => onSelectCharacter(ch.id)}
        className="block w-full p-3 pb-0 cursor-pointer group text-left"
        aria-label={`调阅 ${ch.name} 完整档案`}
      >
        <div className="bg-[#1D1814] p-1 border border-ink/45 overflow-hidden">
          <div className="overflow-hidden">
            <img
              src={ch.portrait}
              alt={`${ch.name} 档案肖像`}
              style={{ objectPosition: ch.portraitPosition || '50% 20%' }}
              className="w-full aspect-[4/3] object-cover block group-hover:scale-[1.03] transition-transform duration-300"
            />
          </div>
        </div>
      </button>

      {/* Content Body */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-serif font-bold text-[22px] text-ink leading-tight">
            {ch.name}
          </h3>
          <span className="font-mono text-[12px] text-ink-muted">
            {ch.ageInMay1919.split('（')[0]}
          </span>
        </div>
        <div className="mt-1 font-mono text-[12px] text-brass font-semibold">
          {ch.stageCode}
        </div>
        <p className="mt-2 text-[14px] leading-[1.68] text-ink-soft flex-1">
          {ch.oneLiner}
        </p>

        {viewMode === 'audit' && (
          <div className="mt-3 p-2.5 audit-box text-[12.5px] leading-snug text-cobalt">
            <strong className="font-bold">[{ch.revisionNote.type}]</strong>{' '}
            {ch.revisionNote.updated.slice(0, 62)}…
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-dashed border-ink/25 flex items-center justify-between gap-2">
          <span className="text-[12px] font-serif text-vermilion font-bold">
            {ch.riskLevel}
          </span>
          <button
            type="button"
            onClick={() => onSelectCharacter(ch.id)}
            className="inline-flex items-center gap-1.5 text-[13px] font-serif font-bold text-ink hover:text-vermilion cursor-pointer transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5 text-vermilion" />
            <span>调阅卷宗</span>
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <section
      id="vol-3"
      className="paper-surface py-16 sm:py-22 px-4 sm:px-6 lg:px-10 xl:pr-16 border-b-2 border-ink/20"
    >
      <div className="max-w-[1280px] mx-auto">
        <SectionHeader
          folioGlyph="叁"
          volumeNo="卷三 · 涉案人物花名册"
          serial={`VOL.03 / PERSONNEL DOSSIERS (${CHARACTERS.length} FILES)`}
          title="人物档案全集与红线关系图谱"
          subtitle="完整收录原案10位核心人物与4组配角群体（逐一核实1919年5月实龄与字号笔名），并新增溥仪、蔡元培、钱玄同、辜鸿铭、庄士敦、陆小曼、赵元任、梅兰芳共8份扩充特档。支持按原名/笔名/技能关键词检索。"
          stamp="存照甲档 + 印鉴乙档"
        />

        {/* Toolbar: Category Filter + Search + View Switch (Cards vs Red-String Graph) */}
        <div className="space-y-3 mb-8 pb-4 border-b border-ink/20">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {displayMode === 'cards' ? (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="人物类别筛选">
                {FILTER_TABS.map((t) => {
                  const active = category === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCategory(t.id)}
                      className={`px-3 py-1.5 text-[13px] font-serif font-bold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-vermilion text-[#FAF6ED] border-vermilion'
                          : 'bg-[#FAF6ED] text-ink border-ink/30 hover:border-vermilion'
                      }`}
                    >
                      {t.label}{' '}
                      <span
                        className={`font-mono text-[12px] font-normal ${
                          active ? 'text-[#FCE8E6]' : 'text-ink-muted'
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-[14px] text-ink-soft font-serif">
                当前处于<strong className="text-ink font-bold">暗房红线关系网</strong>视图，涵盖18位核心与新增人物的{' '}
                <span className="font-mono font-semibold text-vermilion">{RELATIONSHIP_EDGES.length}</span> 条交叉线索。
              </div>
            )}

            {/* Mode Toggle */}
            <div className="inline-flex self-start lg:self-auto border border-ink/40 bg-kraft p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setDisplayMode('cards')}
                className={`px-3 py-1.5 text-[13px] font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  displayMode === 'cards'
                    ? 'bg-ink text-[#FAF6ED]'
                    : 'text-ink hover:bg-[#FAF6ED]/60'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>案卷花名册</span>
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('graph')}
                className={`px-3 py-1.5 text-[13px] font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  displayMode === 'graph'
                    ? 'bg-ink text-[#FAF6ED]'
                    : 'text-ink hover:bg-[#FAF6ED]/60'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>红线关系图谱</span>
              </button>
            </div>
          </div>

          {/* Archival Keyword Search Input */}
          {displayMode === 'cards' && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
              <div className="relative max-w-md w-full">
                <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="检索姓名、原案笔名或关键词（如：巴金 / 罂粟 / 京剧 / 方言）"
                  aria-label="检索人物档案"
                  className="w-full pl-9 pr-9 py-1.5 bg-[#FAF6ED] border border-ink/35 text-[13.5px] font-serif text-ink placeholder:text-ink-muted/80 focus:border-vermilion"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="清空检索词"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-vermilion cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="font-mono text-[12px] text-ink-soft">
                当前命中 <strong className="text-vermilion">{filtered.length}</strong> / {CHARACTERS.length} 份卷宗
              </div>
            </div>
          )}
        </div>

        {displayMode === 'graph' ? (
          <RelationshipGraph onOpenDossier={onSelectCharacter} />
        ) : filtered.length === 0 ? (
          <div className="p-10 bg-[#FAF6ED] border-2 border-dashed border-ink/30 text-center">
            <p className="font-serif text-[16px] text-ink">
              未检索到与“<strong className="text-vermilion">{searchQuery}</strong>”匹配的案卷。
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategory('all');
              }}
              className="mt-3 px-4 py-1.5 bg-ink text-[#FAF6ED] font-serif font-bold text-[13px] cursor-pointer"
            >
              重置筛选与检索
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Special Editorial Spotlight: Puyi (宫密·〇壹壹) */}
            {puyiSpotlight && (
              <article className="bg-[#FAF6ED] border-2 border-vermilion shadow-[0_14px_34px_-16px_rgba(26,22,19,0.45)]">
                <div className="px-4 sm:px-6 py-2.5 bg-[#F3DFDC] border-b border-vermilion/40 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-vermilion" />
                    <span className="font-serif font-bold text-[13px] text-vermilion tracking-[0.14em]">
                      宫禁特别增补档 · {puyiSpotlight.fileNo}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <SealStamp text="新增特档" variant="emerald" size="sm" rotate={-2} />
                    <SealStamp text="宫禁密档" variant="vermilion" size="sm" rotate={2} />
                  </div>
                </div>

                <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-5">
                    <button
                      type="button"
                      onClick={() => onSelectCharacter(puyiSpotlight.id)}
                      className="block w-full archival-photo-frame cursor-pointer group"
                      aria-label="调阅爱新觉罗·溥仪完整档案"
                    >
                      <img
                        src={puyiSpotlight.portrait}
                        alt="爱新觉罗·溥仪 1919年紫禁城黄昏档案肖像"
                        className="w-full aspect-[3/2] object-cover object-[50%_18%] block group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </button>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-baseline gap-3">
                      <h3 className="font-serif font-bold text-[28px] sm:text-[32px] text-ink leading-tight">
                        {puyiSpotlight.name}
                      </h3>
                      <span className="font-mono text-[13px] text-brass font-semibold">
                        {puyiSpotlight.stageCode} · {puyiSpotlight.ageInMay1919}
                      </span>
                    </div>
                    <p className="mt-1 font-serif font-bold text-[14px] text-vermilion">
                      {puyiSpotlight.roleTitle}
                    </p>
                    <p className="mt-3 text-[15px] leading-[1.75] text-ink">
                      {puyiSpotlight.oneLiner}
                    </p>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-paper border border-ink/25">
                        <div className="font-serif font-bold text-[13px] text-vermilion">
                          ▪ 天安门红墙夜涂案
                        </div>
                        <p className="text-[13.5px] text-ink-soft leading-relaxed mt-1">
                          买通太监溜出神武门，随梅贻琦、胡适于天安门西侧红墙喷涂反军阀涂鸦（落款 XUAN-T），由庄士敦打掩护、陆小曼裁纸模。
                        </p>
                      </div>
                      <div className="p-3 bg-paper border border-ink/25">
                        <div className="font-serif font-bold text-[13px] text-vermilion">
                          ▪ 御花园私植罂粟案
                        </div>
                        <p className="text-[13.5px] text-ink-soft leading-relaxed mt-1">
                          因岁费被拖欠，在御花园废圃偷种罂粟想换钱买进口黑胶；被梅贻琦撞破后连夜铲除大半，仅留一株压片作警示证物。
                        </p>
                      </div>
                    </div>

                    {viewMode === 'all' && (
                      <div className="mt-3.5 p-2.5 margin-note-card">
                        <p className="font-hand text-[14px] text-emerald leading-snug">
                          “{puyiSpotlight.marginNote.text}” —— {puyiSpotlight.marginNote.author}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectCharacter(puyiSpotlight.id)}
                        className="px-4 py-2 bg-vermilion hover:bg-[#891B14] text-[#FAF6ED] font-serif font-bold text-[14px] inline-flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <FolderOpen className="w-4 h-4" />
                        <span>展开溥仪完整宫禁密档</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToEvidence('ev-01')}
                        className="px-3.5 py-2 bg-kraft hover:bg-kraft-deep text-ink border border-ink/35 font-serif font-bold text-[13.5px] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Archive className="w-4 h-4 text-vermilion" />
                        <span>查验关联证物 #01</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Portrait Cards Grid (Balanced 3x2 when viewing all/core) */}
            {portraitCards.length > 0 && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h3 className="font-serif font-bold text-[18px] text-ink">
                    存照甲档（银盐肖像存底 · {portraitCards.length} 人）
                  </h3>
                  <span className="font-mono text-[12px] text-ink-muted">
                    点击卡片查阅完整技能与勘误
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {portraitCards.map(renderPortraitCard)}
                </div>
              </div>
            )}

            {/* Seal/Monogram Index Cards (乙级与密档名录) */}
            {sealCards.length > 0 && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pt-2 border-t border-ink/20">
                  <h3 className="font-serif font-bold text-[18px] text-ink">
                    印鉴存底名录（缺像 / 密档 / 群体 · {sealCards.length} 份）
                  </h3>
                  <span className="font-mono text-[12px] text-ink-muted">
                    含“李尧棠〔原案巴金〕”重点纠偏及七位新增人物
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sealCards.map((ch, idx) => (
                    <article
                      key={ch.id}
                      className={`folio-card p-4 border flex gap-4 items-start ${
                        sealCards.length % 2 === 1 && idx === 0
                          ? 'md:col-span-2 !bg-[#F1F5FB]'
                          : ''
                      } ${
                        viewMode === 'audit' && ch.hasRevision
                          ? 'border-2 border-cobalt'
                          : ch.id === 'liyaotang'
                          ? 'border-2 border-cobalt/75'
                          : 'border-ink/30 hover:border-vermilion/55'
                      }`}
                    >
                      {/* Square Engraved Seal Monogram */}
                      <div
                        className={`shrink-0 w-14 h-14 border-2 flex flex-col items-center justify-center ${
                          ch.group === 'new'
                            ? 'border-emerald bg-[#E5EFEA] text-emerald'
                            : ch.id === 'liyaotang'
                            ? 'border-cobalt bg-[#E1EAF5] text-cobalt'
                            : ch.group === 'supporting'
                            ? 'border-brass bg-[#F5EDD9] text-brass'
                            : 'border-vermilion/80 bg-[#F3DFDC] text-vermilion'
                        }`}
                      >
                        <span className="font-serif font-bold text-[22px] leading-none">
                          {ch.name.slice(0, 1)}
                        </span>
                        <span className="font-mono text-[12px] leading-none mt-1">
                          {ch.sealText}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <h4 className="font-serif font-bold text-[19px] text-ink leading-tight">
                              {ch.name}
                            </h4>
                            {ch.originalDraftName && (
                              <span
                                className={`font-mono text-[12px] px-1.5 py-0.5 ${
                                  ch.group === 'new'
                                    ? 'bg-[#E0ECE7] text-emerald'
                                    : 'bg-[#E1EAF5] text-cobalt'
                                }`}
                              >
                                {ch.originalDraftName}
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[12px] text-ink-muted">
                            {ch.fileNo}
                          </span>
                        </div>

                        <div className="mt-1 text-[13px] font-serif font-bold text-brass">
                          {ch.roleTitle}
                        </div>
                        <p className="mt-1.5 text-[14px] leading-[1.65] text-ink-soft">
                          {ch.oneLiner}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dashed border-ink/20">
                          <span className="font-mono text-[12px] text-ink-muted">
                            {ch.ageInMay1919} · {ch.stageCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectCharacter(ch.id)}
                            className="inline-flex items-center gap-1 text-[13px] font-serif font-bold text-vermilion hover:underline cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>阅卷</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
