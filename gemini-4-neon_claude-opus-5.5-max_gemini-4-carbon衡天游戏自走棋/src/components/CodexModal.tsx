import React, { useMemo, useState } from 'react';
import { ALL_COST_TIERS, CHARACTERS, COST_META } from '../data/characters';
import { CardStatus, CharacterDef, CostTier } from '../types/game';
import { HeadThumb } from './HeadThumb';
import { CloseIcon, HeartIcon, SearchIcon, SwordIcon } from './Icons';
import { FormattedTier } from './TierBadge';

interface CodexModalProps {
  onClose: () => void;
  onSelectCard: (char: CharacterDef, list: CharacterDef[]) => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ onClose, onSelectCard }) => {
  const [costFilter, setCostFilter] = useState<CostTier | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<CardStatus | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHARACTERS.filter((c) => {
      if (costFilter !== 'all' && c.cost !== costFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.origin.toLowerCase().includes(q) && !(c.skillName ?? '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [costFilter, statusFilter, query]);

  const grouped = useMemo(() => {
    const map = new Map<CostTier, CharacterDef[]>();
    for (const c of filtered) {
      const list = map.get(c.cost) ?? [];
      list.push(c);
      map.set(c.cost, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#04070c]/86 backdrop-blur-md p-6" onClick={onClose}>
      <div className="hx-vault hx-rise w-full max-w-[1230px] h-[88vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* 顶眉 */}
        <div className="relative px-6 py-4 flex items-center justify-between gap-4 shrink-0 bg-gradient-to-b from-[#172130] to-[#111925]">
          <div className="absolute inset-x-0 bottom-0 hx-ticks opacity-55 pointer-events-none" />
          <div className="flex items-center gap-3.5">
            <span className="w-9 h-9 grid place-items-center bg-gradient-to-br from-[#2d3b4e] to-[#182230] border border-[#d2a96a]/55 font-serif font-bold text-[#ffe2a8] text-lg">
              典
            </span>
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#eef3f8] tracking-[0.12em] flex items-center gap-3">
                万界棋子图鉴
                <span className="text-[11px] font-sans font-bold tracking-normal px-2.5 py-0.5 bg-[#d2a96a]/15 border border-[#d2a96a]/40 text-[#ffe2a8] tabular-nums">
                  {CHARACTERS.length} 枚档案 · 1 费 4 位已实装
                </span>
              </h2>
              <p className="text-xs text-[#889aac] mt-0.5">
                完整保留原始设计包全部 1～10 费棋子数值与技能（零改动）· 点选任意卡牌可鉴赏 3D 藏卡与联动招式预演
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <label className="relative flex items-center">
              <SearchIcon size={13} className="absolute left-2.5 text-[#788b9e] pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索名称 / 出处 / 技能"
                className="w-[210px] h-8 pl-8 pr-2.5 text-xs bg-[#0a1018]/90 text-[#eef3f8] placeholder-[#5e7184] border border-[#cdd8e4]/18 focus:border-[#d2a96a]/70 focus:outline-none transition"
              />
            </label>
            <button type="button" onClick={onClose} title="关闭 (Esc)" className="hx-btn hx-btn-ghost w-9 h-8">
              <CloseIcon size={17} />
            </button>
          </div>
        </div>

        {/* 费用与状态筛选条 */}
        <div className="px-6 py-2.5 border-b border-white/[0.08] flex items-center justify-between gap-3 flex-wrap shrink-0 bg-[#0d141e]/90">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setCostFilter('all')}
              className={`hx-btn h-7 px-3 text-xs font-bold ${costFilter === 'all' ? 'hx-btn-silver' : 'hx-btn-ghost'}`}
            >
              全部 {CHARACTERS.length}
            </button>
            {ALL_COST_TIERS.map((cost) => {
              const count = CHARACTERS.filter((c) => c.cost === cost).length;
              const m = COST_META[cost];
              const active = costFilter === cost;
              return (
                <button
                  key={cost}
                  type="button"
                  onClick={() => setCostFilter(cost)}
                  className="px-2.5 h-7 text-xs font-bold transition cursor-pointer border tabular-nums"
                  style={
                    active
                      ? { background: m.badgeBg, color: m.borderTop, borderColor: m.borderTop, boxShadow: `0 0 12px ${m.glow}` }
                      : { background: 'rgba(255,255,255,0.03)', color: '#94a6b8', borderColor: 'rgba(205,218,232,0.12)' }
                  }
                >
                  {cost}费 <span className="opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
          <div className="hx-seg">
            {(
              [
                ['all', '全状态'],
                ['complete', '已实装'],
                ['skill_ready', '含技能'],
                ['stats_only', '仅数值'],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" data-active={statusFilter === k} onClick={() => setStatusFilter(k)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* 档案陈列区 */}
        <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-7">
          {grouped.length === 0 ? (
            <div className="h-48 grid place-items-center text-sm text-[#76889b]">
              没有匹配的棋子，试试清空搜索或切换筛选条件
            </div>
          ) : (
            grouped.map(([cost, list]) => {
              const meta = COST_META[cost];
              const isOne = cost === 1;
              return (
                <section key={cost}>
                  <div className="hx-divider mb-3.5">
                    <span className="w-2 h-2 rotate-45 shrink-0" style={{ background: meta.borderTop, boxShadow: `0 0 8px ${meta.glow}` }} />
                    <h3 className="font-serif text-lg font-bold tracking-[0.1em]" style={{ color: meta.borderTop }}>
                      {meta.label} · {meta.frameName}
                    </h3>
                    <span className="text-xs text-[#7f92a5]">
                      {list.length} 位 ·{' '}
                      {isOne ? '已完全实装（立绘 / 方形棋子 / 专属特效）' : cost <= 3 ? '半成品保留（含完整技能 · 暂不上战场）' : '半成品保留（仅基础九维 · 技能待补全）'}
                    </span>
                  </div>

                  {isOne ? (
                    <div className="grid grid-cols-4 gap-5">
                      {list.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelectCard(c, filtered)}
                          className="group relative rounded-[12px] p-[3.5px] text-left transition-all duration-200 hover:-translate-y-1.5 cursor-pointer"
                          style={{
                            background: 'linear-gradient(145deg, #eef3f8 0%, #bcc6d3 42%, #e0e8f0 70%, #768292 100%)',
                            boxShadow: '0 14px 32px rgba(0,0,0,0.62)',
                          }}
                        >
                          <div
                            className="relative aspect-[3/4] rounded-[9px] overflow-hidden bg-[#121a25] border"
                            style={{ borderColor: c.theme.innerBorder }}
                          >
                            {c.theme.portrait && (
                              <img
                                src={c.theme.portrait}
                                alt={c.name}
                                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                draggable={false}
                              />
                            )}
                            <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/72 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070b11]/96 via-[#070b11]/72 to-transparent" />
                            <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#0b111a]/88 border border-[#d8e2ec]/60 text-[11px] font-bold text-[#eef3f8]">
                              1 费
                            </span>
                            <div className="absolute top-2 right-2 p-[1.5px] rounded-[4px] bg-[#dbe4ee] shadow-md" title="战场方形棋子裁切">
                              <HeadThumb charId={c.id} px={28} className="rounded-[2.5px]" />
                            </div>
                            <div className="absolute inset-x-0 bottom-0 p-3">
                              <div className="font-serif text-[19px] font-bold text-[#f4f8fc] leading-tight tracking-wide">{c.name}</div>
                              <div className="text-[11px] text-[#b4c3d2] truncate mt-0.5">
                                {c.origin} · {c.theme.roleTag}
                              </div>
                              <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-white/12 text-xs font-bold tabular-nums">
                                <span className="flex items-center gap-1 text-[#f2b880]">
                                  <SwordIcon size={12} /> {c.id === 'throne' ? 'HP%' : c.stats1.atk}
                                </span>
                                <span className="text-[11px] text-[#b0c0d0] font-medium">
                                  {c.id === 'throne' ? '拳1/炮3' : `射程 ${c.stats1.range}格`}
                                </span>
                                <span className="flex items-center gap-1 text-[#6ee0a4]">
                                  <HeartIcon size={12} /> {c.stats1.hp}
                                </span>
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-3">
                      {list.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelectCard(c, filtered)}
                          className="hx-plate group p-3.5 text-left transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between min-h-[114px]"
                          style={{ ['--c' as string]: `${meta.borderMid}99`, ['--k' as string]: '7px' }}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-serif text-[16px] font-bold text-[#e9eff6] group-hover:text-white truncate">
                                {c.name}
                              </span>
                              <span
                                className="px-1.5 py-0.5 text-[10.5px] font-bold shrink-0 border tabular-nums"
                                style={{ background: meta.badgeBg, color: meta.borderTop, borderColor: `${meta.borderMid}88` }}
                              >
                                {c.cost} 费
                              </span>
                            </div>
                            <div className="text-[11px] text-[#8fa1b3] mt-0.5 truncate">{c.origin}</div>
                            <div className="text-[11px] text-[#b4c3d2] mt-1 truncate">
                              <FormattedTier text={c.tier} />
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/[0.07] text-[11px] tabular-nums">
                            <span className="text-[#87d6aa]">血 {c.stats1.hp}</span>
                            <span className="text-[#e6b582]">攻 {c.stats1.atk}</span>
                            <span className={c.status === 'skill_ready' ? 'text-[#f2d07e]' : 'text-[#7e91a5]'}>
                              {c.status === 'skill_ready' ? '含技能' : '仅数值'}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
