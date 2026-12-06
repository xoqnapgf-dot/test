import React, { useState } from 'react';
import { Users, ArrowUpRight, Sparkles, Maximize2 } from 'lucide-react';
import { CHARACTERS, CAMEOS, type CharacterDossier } from '../data/archive';

interface CharacterDossiersProps {
  onJumpTo: (id: string) => void;
  onOpenLightbox: (img: { src: string; alt: string; plateNo: string; caption: string }) => void;
}

const CHAR_VISUAL: Record<string, { src: string; pos: string; label: string }> = {
  xzm: { src: './images/hero-cover.jpg', pos: '62% 18%', label: '雨夜执麦 · 1919' },
  myq: { src: './images/mei-portrait.jpg', pos: '50% 20%', label: '手缠绷带 · 图版09' },
  hs: { src: './images/ch2-moto-skewer.jpg', pos: '36% 24%', label: '荷清路夜飙 · 1912' },
  bj: { src: './images/bunker-elevator.jpg', pos: '50% 72%', label: '地下总控台 · 1917' },
  wyd: { src: './images/ch4-nyc-concert.jpg', pos: '76% 36%', label: '五九嘶吼 · 1919' },
  lqc: { src: './images/ch4-nyc-concert.jpg', pos: '40% 30%', label: '京韵说唱 · 1919' },
  zsr: { src: './images/ch1-battle.jpg', pos: '70% 24%', label: '冰窖狂野笔神 · 1917' },
  lhy: { src: './images/ch3-cambridge-snow.jpg', pos: '32% 30%', label: '康桥雪夜 · 1917' },
  lsc: { src: './images/ch3-cambridge-snow.jpg', pos: '78% 42%', label: '剑桥哥特拱券 · 1917' },
  zzq: { src: './images/ch4-nyc-concert.jpg', pos: '15% 42%', label: '调光射灯 · 1919' },
};

const FACTIONS = ['全部', '五道口核心', '传奇前辈', '远洋羁绊', '暗影孤客'] as const;

const STAT_META: Array<{ key: keyof CharacterDossier['stats']; label: string }> = [
  { key: 'rhyme', label: '押韵词锋' },
  { key: 'stage', label: '舞台控场' },
  { key: 'nerve', label: '胆识气魄' },
  { key: 'combat', label: '近身武力' },
  { key: 'tongue', label: '嘴毒杀伤' },
];

export const CharacterDossiers: React.FC<CharacterDossiersProps> = ({
  onJumpTo,
  onOpenLightbox,
}) => {
  const [faction, setFaction] = useState<(typeof FACTIONS)[number]>('全部');
  const [selectedId, setSelectedId] = useState<string>('myq');

  const filtered =
    faction === '全部' ? CHARACTERS : CHARACTERS.filter((c) => c.faction === faction);

  const active =
    filtered.find((c) => c.id === selectedId) || filtered[0] || CHARACTERS[0];

  const visual = CHAR_VISUAL[active.id] || CHAR_VISUAL.myq;

  return (
    <section
      id="characters-section"
      className="scroll-mt-14 w-full py-14 sm:py-20 border-t"
      style={{
        borderColor: 'var(--rule-soft)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header + Faction Filter */}
        <div className="broadsheet-rule-top pt-4 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Users className="w-4 h-4" style={{ color: 'var(--vermilion)' }} />
              <span className="font-mono-code text-xs font-bold tracking-[0.2em]" style={{ color: 'var(--vermilion)' }}>
                ARCHIVE 02 · 督军署密档（重制版）
              </span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-4xl" style={{ color: 'var(--ink-primary)' }}>
              地下说唱名录 · 人物档案
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="按阵营筛选人物">
            {FACTIONS.map((f) => {
              const isAct = faction === f;
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  onClick={() => {
                    setFaction(f);
                    const nextList =
                      f === '全部' ? CHARACTERS : CHARACTERS.filter((c) => c.faction === f);
                    if (nextList.length && !nextList.some((c) => c.id === selectedId)) {
                      setSelectedId(nextList[0].id);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-bold border transition-colors"
                  style={{
                    borderColor: isAct ? 'var(--vermilion)' : 'var(--rule-strong)',
                    backgroundColor: isAct ? 'var(--vermilion)' : 'var(--bg-page)',
                    color: isAct ? '#FAF4E8' : 'var(--ink-primary)',
                  }}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Woodcut Seal Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 mb-6">
          {filtered.map((char) => {
            const isSel = char.id === active.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => setSelectedId(char.id)}
                className="p-2.5 border text-left transition-all flex sm:flex-col items-center sm:items-center gap-2 sm:gap-1.5"
                style={{
                  borderColor: isSel ? char.accent : 'var(--rule-soft)',
                  borderWidth: isSel ? '2px' : '1px',
                  backgroundColor: isSel ? 'var(--bg-elevated)' : 'var(--bg-page)',
                  boxShadow: isSel ? 'var(--shadow-card)' : 'none',
                }}
              >
                <span
                  className="w-9 h-9 shrink-0 flex items-center justify-center font-serif-display text-lg leading-none border"
                  style={{
                    backgroundColor: isSel ? char.accent : 'transparent',
                    borderColor: char.accent,
                    color: isSel ? '#FAF4E8' : char.accent,
                  }}
                >
                  {char.chop}
                </span>
                <div className="min-w-0 sm:text-center">
                  <div
                    className="font-serif-display text-xs sm:text-sm truncate"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {char.name.replace('（鲁迅）', '')}
                  </div>
                  <div className="text-xs truncate sm:hidden" style={{ color: 'var(--ink-muted)' }}>
                    {char.firstChapterLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Spotlight Dossier Sheet */}
        <div
          className="border-2 grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
          style={{
            borderColor: 'var(--rule-strong)',
            backgroundColor: 'var(--bg-elevated)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Left visual plate */}
          <div className="lg:col-span-5 bg-[#12100E] relative flex flex-col justify-between border-b-2 lg:border-b-0 lg:border-r-2" style={{ borderColor: 'var(--rule-strong)' }}>
            <button
              type="button"
              onClick={() =>
                onOpenLightbox({
                  src: visual.src,
                  alt: `${active.name}档案插画：${visual.label}`,
                  plateNo: `人物档案 · ${active.name}`,
                  caption: `${active.alias} — ${active.appearance}`,
                })
              }
              className="group relative w-full h-full min-h-[290px] sm:min-h-[360px] block overflow-hidden text-left"
              aria-label={`放大查看${active.name}相关插画`}
            >
              <img
                src={visual.src}
                alt={`${active.name}档案插画：${active.appearance}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                style={{ objectPosition: visual.pos }}
              />
              <div
                className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2"
                style={{
                  background: 'linear-gradient(180deg, transparent 0%, rgba(14,11,9,0.88) 100%)',
                }}
              >
                <div>
                  <div className="font-mono-code text-xs text-[#E6B93D]">{visual.label}</div>
                  <div className="text-xs text-[#E3D9C4] mt-0.5">{active.faction}</div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-mono-code bg-[#12100E]/85 text-[#F2EBD9] border border-[#F2EBD9]/30">
                  <Maximize2 className="w-3 h-3" />
                  <span>原图</span>
                </span>
              </div>
            </button>
          </div>

          {/* Right dossier content */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--rule-soft)' }}>
                <div className="flex items-center gap-3.5">
                  <span
                    className="w-12 h-12 shrink-0 flex items-center justify-center font-serif-display text-2xl text-[#FAF4E8]"
                    style={{ backgroundColor: active.accent }}
                  >
                    {active.chop}
                  </span>
                  <div>
                    <h3 className="font-serif-display text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--ink-primary)' }}>
                      {active.name}
                    </h3>
                    <div className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {active.alias}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpTo(active.firstChapterId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border transition-colors"
                  style={{
                    borderColor: active.accent,
                    color: active.accent,
                    backgroundColor: 'var(--bg-page)',
                  }}
                >
                  <span>初登场：{active.firstChapterLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold px-2 py-0.5 border" style={{ borderColor: 'var(--rule-strong)', color: 'var(--ink-primary)' }}>
                  {active.role}
                </span>
                <span style={{ color: 'var(--ink-muted)' }}>造型：{active.appearance}</span>
              </div>

              <blockquote
                className="mt-4 pl-4 border-l-3 font-serif-display text-base sm:text-lg leading-relaxed"
                style={{ borderColor: active.accent, color: 'var(--ink-primary)' }}
              >
                {active.quote}
              </blockquote>

              <p className="mt-3.5 text-sm sm:text-base leading-[1.82]" style={{ color: 'var(--ink-secondary)' }}>
                {active.bio}
              </p>

              {/* Gear & Quirk */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 border" style={{ borderColor: 'var(--rule-soft)', backgroundColor: 'var(--bg-page)' }}>
                  <div className="font-mono-code text-xs font-bold mb-2" style={{ color: 'var(--ink-muted)' }}>
                    随身器物 / GEAR
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {active.gear.map((g) => (
                      <span
                        key={g}
                        className="text-xs px-2 py-0.5 border"
                        style={{
                          borderColor: 'var(--rule-soft)',
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--ink-primary)',
                        }}
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 border" style={{ borderColor: 'var(--rule-soft)', backgroundColor: 'var(--bg-page)' }}>
                  <div className="font-mono-code text-xs font-bold mb-1.5 flex items-center gap-1" style={{ color: active.accent }}>
                    <Sparkles className="w-3 h-3" />
                    <span>软肋 / 癖好</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {active.weaknessOrQuirk}
                  </p>
                </div>
              </div>
            </div>

            {/* 5 Ink Stat Gauges */}
            <div className="pt-4 border-t" style={{ borderColor: 'var(--rule-soft)' }}>
              <div className="font-mono-code text-xs font-bold mb-3" style={{ color: 'var(--ink-muted)' }}>
                地下战力评估 · BATTLE METRICS（设定娱乐指标）
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {STAT_META.map((m) => {
                  const val = active.stats[m.key];
                  return (
                    <div key={m.key}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span style={{ color: 'var(--ink-secondary)' }}>{m.label}</span>
                        <span className="font-mono-code font-bold" style={{ color: active.accent }}>
                          {val}
                        </span>
                      </div>
                      <div className="h-2 w-full border" style={{ borderColor: 'var(--rule-soft)', backgroundColor: 'var(--bg-page)' }}>
                        <div
                          className="h-full transition-all duration-300"
                          style={{ width: `${val}%`, backgroundColor: active.accent }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Cameo 4-column balanced strip */}
        <div className="mt-8">
          <div className="font-mono-code text-xs font-bold tracking-[0.18em] mb-3" style={{ color: 'var(--ink-muted)' }}>
            特别客串与时代群像 · FEATURED CAMEOS
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {CAMEOS.map((c) => (
              <div
                key={c.name}
                className="p-4 border"
                style={{
                  borderColor: 'var(--rule-soft)',
                  backgroundColor: 'var(--bg-page)',
                }}
              >
                <div className="font-mono-code text-xs mb-1" style={{ color: 'var(--vermilion)' }}>
                  {c.tag}
                </div>
                <div className="font-serif-display text-base mb-1.5" style={{ color: 'var(--ink-primary)' }}>
                  {c.name}
                </div>
                <p className="text-xs leading-[1.75]" style={{ color: 'var(--ink-secondary)' }}>
                  {c.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
