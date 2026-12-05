import React, { useState } from 'react';
import {
  BookOpen,
  Users,
  Compass,
  Search,
  X,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import {
  CHAPTERS,
  CHARACTERS,
  LANDMARKS,
  LandmarkNode,
  STRATA_CONFIG,
} from '../data/whiteLightData';
import { soundEngine } from '../utils/soundEngine';

interface ChapterCodexModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToLandmark: (landmark: LandmarkNode) => void;
}

export const ChapterCodexModal: React.FC<ChapterCodexModalProps> = ({
  isOpen,
  onClose,
  onJumpToLandmark,
}) => {
  const [mode, setMode] = useState<'chapters' | 'characters'>('chapters');
  const [selectedPart, setSelectedPart] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredChapters = CHAPTERS.filter((ch) => {
    const matchPart = selectedPart === 'all' || ch.part === selectedPart;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      ch.titleEn.toLowerCase().includes(q) ||
      ch.titleZh.toLowerCase().includes(q) ||
      ch.summary.toLowerCase().includes(q) ||
      ch.mathTheme.toLowerCase().includes(q);
    return matchPart && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md">
      <div
        className="relative w-full max-w-6xl max-h-[90vh] flex flex-col rounded-2xl border border-amber-400/40 bg-slate-950/95 text-slate-100 shadow-[0_0_70px_rgba(251,191,36,0.22)] overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(7, 10, 20, 0.93), rgba(4, 6, 14, 0.98)), url('./images/parchment-brass-bg.jpg')`,
          backgroundSize: 'cover',
        }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-amber-500/30 bg-slate-950/85">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-400/15 border border-amber-300/40 flex items-center justify-center text-amber-300">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-amber-300/80">
                COMPLETE LITERARY & TOPOLOGICAL CODEX · 全书27章与人物空间考据典籍
              </div>
              <h2 className="text-lg md:text-xl font-bold text-white">
                Rudy Rucker《White Light》四卷二十七章全息地图索引
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick(760);
                setMode('chapters');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                mode === 'chapters'
                  ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              全书 27 章节索引
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick(840);
                setMode('characters');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                mode === 'characters'
                  ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              核心人物与漫游轨迹
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white hover:border-amber-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-Toolbar for Chapters */}
        {mode === 'chapters' && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-slate-900/75 border-b border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: '全部章节 (Ch.1–27)' },
                { id: 1 as const, label: 'Part I · 地球与离魂 (Ch.1–8)' },
                { id: 2 as const, label: 'Part II · 西蒙反面 Mount On (Ch.9–15)' },
                { id: 3 as const, label: 'Part III · 西蒙正面荒漠 (Ch.16–21)' },
                { id: 4 as const, label: 'Part IV · 重返人间与分球 (Ch.22–27)' },
              ].map((p) => (
                <button
                  key={String(p.id)}
                  type="button"
                  onClick={() => setSelectedPart(p.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono border transition ${
                    selectedPart === p.id
                      ? 'bg-amber-400/20 border-amber-300 text-amber-200 font-semibold'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索章节、定理、地标..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        )}

        {/* Content Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {mode === 'chapters' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredChapters.map((ch) => {
                const lm = LANDMARKS.find((l) => l.id === ch.landmarkId) || LANDMARKS[0];
                const stratumCfg = STRATA_CONFIG[ch.stratum];
                return (
                  <div
                    key={ch.number}
                    className="flex flex-col justify-between p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/50 transition group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className="px-2 py-0.5 text-[10px] font-mono rounded border"
                          style={{
                            borderColor: stratumCfg.borderColor,
                            backgroundColor: stratumCfg.badgeBg,
                            color: stratumCfg.color,
                          }}
                        >
                          PART {ch.part} · CH.{ch.number}
                        </span>
                        <span className="text-[11px] font-mono text-amber-300/90">
                          {ch.cardinalityLevel}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-white group-hover:text-amber-200 transition">
                        {ch.titleZh}
                      </h3>
                      <div className="text-[11px] font-mono text-slate-400 mb-2">
                        {ch.titleEn}
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed mb-3">
                        {ch.summary}
                      </p>

                      <div className="p-2.5 rounded-lg bg-slate-950/90 border border-slate-800/90 text-[11px] space-y-1 mb-3">
                        <div className="text-amber-300/90 font-mono">
                          ∑ 数学核心：{ch.mathTheme}
                        </div>
                        <div className="text-slate-400 font-mono">
                          ⌖ 空间轨迹：{ch.spatialMovement}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playHarmonicChime(528);
                        onJumpToLandmark(lm);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-amber-400/15 border border-amber-400/35 text-xs text-amber-200 hover:bg-amber-400 hover:text-slate-950 font-medium transition"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <Compass className="w-3.5 h-3.5 shrink-0" />
                        <span>三维运镜定位：{lm.nameZh}</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHARACTERS.map((char) => (
                <div
                  key={char.id}
                  className="p-4 rounded-xl bg-slate-900/85 border border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: char.color }}
                        />
                        {char.nameZh} ({char.nameEn})
                      </h3>
                      <div className="text-xs text-amber-300/90 font-mono mt-0.5">
                        {char.role}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800">
                    原型象征：{char.archetype}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{char.description}</p>
                  <div className="pt-1">
                    <div className="text-[10px] font-mono uppercase text-slate-400 mb-1.5">
                      人物关联三维地标节点（点击直接跳转）：
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {char.trajectory.map((lmId) => {
                        const lm = LANDMARKS.find((l) => l.id === lmId);
                        if (!lm) return null;
                        return (
                          <button
                            key={lmId}
                            type="button"
                            onClick={() => {
                              soundEngine.playHarmonicChime(528);
                              onJumpToLandmark(lm);
                              onClose();
                            }}
                            className="px-2 py-1 rounded bg-slate-950 border border-slate-700 hover:border-amber-300 text-[11px] text-amber-200 transition"
                          >
                            {lm.code} · {lm.nameZh}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
