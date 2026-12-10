import React, { useEffect } from 'react';
import { X, ArrowRight, ShieldAlert } from 'lucide-react';
import type { CharacterDossier, ViewMode } from '../types/archive';
import { CHARACTERS } from '../data/characters';
import { SealStamp } from './SealStamp';

interface CharacterModalProps {
  character: CharacterDossier | null;
  viewMode: ViewMode;
  onClose: () => void;
  onSelectCharacter: (id: string) => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({
  character,
  viewMode,
  onClose,
  onSelectCharacter
}) => {
  useEffect(() => {
    if (!character) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [character, onClose]);

  if (!character) return null;

  const relatedChars = character.relatedIds
    .map((id) => CHARACTERS.find((c) => c.id === id))
    .filter((c): c is CharacterDossier => Boolean(c));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#171412]/80 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-4xl max-h-[92vh] paper-surface ink-double-frame shadow-2xl flex flex-col overflow-hidden">
        {/* Top Dossier Header */}
        <div className="px-4 sm:px-7 py-4 bg-[#E7DCC6] border-b-2 border-vermilion flex items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="font-mono text-[12px] sm:text-[13px] font-semibold bg-ink text-[#FAF6ED] px-2 py-0.5">
              {character.fileNo}
            </span>
            <span className="font-serif font-bold text-[13px] text-vermilion tracking-[0.12em]">
              {character.riskLevel}
            </span>
            <SealStamp text={character.sealText} variant={character.sealStyle} size="sm" rotate={-3} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭个人档案"
            className="w-9 h-9 bg-[#FAF6ED] border border-ink/40 hover:bg-vermilion hover:text-[#FAF6ED] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto archival-scroll p-4 sm:p-7 space-y-6">
          {/* Identity + Photo / Monogram Plate */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="md:col-span-5">
              {character.portrait ? (
                <div className="max-w-[320px] md:max-w-none mx-auto space-y-2.5">
                  <div className="archival-photo-frame">
                    <img
                      src={character.portrait}
                      alt={`${character.name} 民国档案肖像`}
                      className={`w-full block object-cover ${
                        character.portraitAspect === 'portrait' ? 'aspect-[2/3]' : 'aspect-[3/2]'
                      }`}
                    />
                  </div>
                  {character.portraitAspect !== 'portrait' && (
                    <div className="p-2.5 bg-[#EFE6D4] border border-ink/25 flex items-center justify-between text-[12px] text-ink-soft">
                      <span>归档状态：<strong className="text-ink font-bold">存照在案</strong></span>
                      <span className="font-mono text-vermilion font-semibold">{character.fileNo}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="border-2 border-dashed border-ink/40 bg-[#EAE0CC] p-8 flex flex-col items-center justify-center text-center min-h-[200px]">
                  <div className="w-20 h-20 border-2 border-vermilion flex items-center justify-center bg-[#FAF6ED]">
                    <span className="font-serif font-bold text-[30px] text-vermilion leading-none">
                      {character.name.slice(0, 1)}
                    </span>
                  </div>
                  <div className="mt-3 font-serif font-bold text-[14px] text-ink tracking-[0.16em]">
                    缺像 · 以印存底
                  </div>
                  <div className="mt-1 font-mono text-[12px] text-ink-soft">
                    {character.fileNo} · {character.stageCode}
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-7">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h2
                  id="dossier-modal-title"
                  className="font-serif font-bold text-[30px] sm:text-[34px] text-ink leading-tight"
                >
                  {character.name}
                </h2>
                {character.originalDraftName && (
                  <span className="font-mono text-[12px] text-cobalt bg-[#E1EAF5] px-2 py-0.5 border border-cobalt/30">
                    {character.originalDraftName}
                  </span>
                )}
              </div>
              <p className="mt-1 font-serif font-bold text-[15px] text-vermilion">
                {character.roleTitle}
              </p>

              {/* Official Metadata Grid */}
              <dl className="mt-4 border border-ink/30 bg-[#FAF6ED] divide-y divide-ink/20 text-[14px]">
                <div className="grid grid-cols-12">
                  <dt className="col-span-4 px-3 py-2 bg-[#EFE6D4] font-serif font-bold text-ink-soft border-r border-ink/20">
                    生卒纪年
                  </dt>
                  <dd className="col-span-8 px-3 py-2 font-mono text-[13px] text-ink">
                    {character.birthDeath}
                  </dd>
                </div>
                <div className="grid grid-cols-12">
                  <dt className="col-span-4 px-3 py-2 bg-[#EFE6D4] font-serif font-bold text-ink-soft border-r border-ink/20">
                    1919年5月龄
                  </dt>
                  <dd className="col-span-8 px-3 py-2 font-mono text-[13px] text-ink">
                    {character.ageInMay1919}
                  </dd>
                </div>
                <div className="grid grid-cols-12">
                  <dt className="col-span-4 px-3 py-2 bg-[#EFE6D4] font-serif font-bold text-ink-soft border-r border-ink/20">
                    字号 / 别称
                  </dt>
                  <dd className="col-span-8 px-3 py-2 text-ink leading-snug">
                    {character.courtesyAndAliases}
                  </dd>
                </div>
                <div className="grid grid-cols-12">
                  <dt className="col-span-4 px-3 py-2 bg-[#EFE6D4] font-serif font-bold text-ink-soft border-r border-ink/20">
                    地下代号
                  </dt>
                  <dd className="col-span-8 px-3 py-2 font-mono text-[13px] font-semibold text-brass">
                    {character.stageCode}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-[15px] leading-[1.72] text-ink">
                {character.oneLiner}
              </p>
            </div>
          </div>

          {/* Appearance & Personality */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#FAF6ED] border border-ink/25">
              <h3 className="font-serif font-bold text-[14px] text-vermilion tracking-[0.12em] pb-1.5 mb-2 border-b border-ink/15">
                一 · 外貌与状态特征
              </h3>
              <p className="text-[14.5px] leading-[1.72] text-ink">{character.appearance}</p>
            </div>
            <div className="p-4 bg-[#FAF6ED] border border-ink/25">
              <h3 className="font-serif font-bold text-[14px] text-vermilion tracking-[0.12em] pb-1.5 mb-2 border-b border-ink/15">
                二 · 性格与精神内核
              </h3>
              <p className="text-[14.5px] leading-[1.72] text-ink">{character.personality}</p>
            </div>
          </div>

          {/* Skills & Hip-hop Style */}
          <div className="p-4 sm:p-5 bg-[#FAF6ED] border border-ink/25">
            <h3 className="font-serif font-bold text-[14px] text-vermilion tracking-[0.12em] pb-1.5 mb-3 border-b border-ink/15">
              三 · 说唱风格、专长与实战技能
            </h3>
            <ul className="space-y-2">
              {character.hiphopAndSkills.map((sk) => (
                <li key={sk} className="text-[14.5px] leading-[1.65] text-ink flex items-start gap-2">
                  <span className="text-vermilion font-bold shrink-0 mt-0.5">▪</span>
                  <span>{sk}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Key Incidents */}
          <div>
            <h3 className="font-serif font-bold text-[15px] text-ink tracking-[0.1em] mb-3 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-vermilion" />
              <span>四 · 关键涉案记录与高光事件</span>
            </h3>
            <div className="space-y-2.5">
              {character.keyIncidents.map((inc) => (
                <div
                  key={inc.label}
                  className="p-3.5 bg-[#FAF6ED] border-l-4 border-vermilion border-t border-r border-b border-t-ink/20 border-r-ink/20 border-b-ink/20"
                >
                  <div className="font-serif font-bold text-[15px] text-ink">{inc.label}</div>
                  <p className="text-[14px] leading-[1.68] text-ink-soft mt-1">{inc.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Revision Comparison Box (hidden in official mode) */}
          {viewMode !== 'official' && (
            <div className="p-4 sm:p-5 audit-box">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="font-serif font-bold text-[14px] text-cobalt tracking-[0.1em]">
                  【编纂校勘 · {character.revisionNote.type}】
                </span>
                <span className="font-mono text-[12px] text-cobalt/80">REVISION NOTE</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[13.5px] leading-[1.65]">
                <div>
                  <div className="font-serif font-bold text-ink-soft mb-0.5">原案情况：</div>
                  <p className="text-ink">{character.revisionNote.original}</p>
                </div>
                <div>
                  <div className="font-serif font-bold text-cobalt mb-0.5">核实史实：</div>
                  <p className="text-ink">{character.revisionNote.historical}</p>
                </div>
                <div>
                  <div className="font-serif font-bold text-emerald mb-0.5">本卷修订：</div>
                  <p className="text-ink">{character.revisionNote.updated}</p>
                </div>
              </div>
            </div>
          )}

          {/* Underground Handwritten Margin Note */}
          {viewMode === 'all' && (
            <div className="p-4 margin-note-card">
              <p className="font-hand text-[15.5px] leading-[1.65] text-emerald">
                “{character.marginNote.text}”
              </p>
              <div className="mt-1 text-right font-mono text-[12px] text-emerald">
                —— 地下室贴纸批注 · {character.marginNote.author}
              </div>
            </div>
          )}

          {/* Related Characters Jump */}
          {relatedChars.length > 0 && (
            <div className="pt-3 border-t border-dashed border-ink/30">
              <div className="font-serif font-bold text-[13px] text-ink-soft mb-2.5">
                关联人物案卷（点击跳转）：
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedChars.map((rc) => (
                  <button
                    key={rc.id}
                    type="button"
                    onClick={() => onSelectCharacter(rc.id)}
                    className="px-3 py-1.5 bg-[#FAF6ED] hover:bg-vermilion hover:text-[#FAF6ED] text-ink border border-ink/35 text-[13px] font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <span>{rc.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
