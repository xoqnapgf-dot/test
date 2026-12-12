import React from 'react';
import { CHARACTER_MAP } from '../data/characters';
import { BUY_XP_AMOUNT, BUY_XP_COST, MAX_LEVEL, REROLL_COST, XP_TO_NEXT_LEVEL, calcSellValue } from '../data/economy';
import { BENCH_SIZE, CharacterDef, DragState, RosterUnit, ShopSlot, StarLevel } from '../types/game';
import { HeadThumb } from './HeadThumb';
import { ArrowUpIcon, CoinIcon, EyeIcon, LockIcon, RefreshIcon } from './Icons';

interface Props {
  roster: RosterUnit[];
  shop: ShopSlot[];
  pool: Record<string, number>;
  gold: number;
  goldDelta?: { id: number; amount: number } | null;
  level: number;
  xp: number;
  shopLocked: boolean;
  selectedUid: string | null;
  drag: DragState | null;
  onBuySlot: (i: number) => void;
  onReroll: () => void;
  onBuyXp: () => void;
  onToggleLock: () => void;
  onSelectBenchUnit: (uid: string) => void;
  onStartBenchDrag: (u: RosterUnit, e: React.PointerEvent) => void;
  onPreviewChar: (c: CharacterDef, star?: StarLevel) => void;
  getMergeHint: (id: string) => 0 | 1 | 2 | 3;
  benchSlotRefs: React.MutableRefObject<Array<HTMLDivElement | null>>;
  sellZoneRef: React.RefObject<HTMLDivElement | null>;
}

export const StarPips: React.FC<{ star: StarLevel; size?: number }> = ({ star, size = 7 }) => (
  <span className="inline-flex gap-[2px]">
    {Array.from({ length: star }, (_, i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 10 10">
        <path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill={star === 3 ? '#ffd970' : star === 2 ? '#eef4fb' : '#d9ae84'} stroke="rgba(6,10,16,0.7)" strokeWidth="0.8" />
      </svg>
    ))}
  </span>
);

export const SilverToken: React.FC<{ charId: string; star: StarLevel; px: number; selected?: boolean }> = ({ charId, star, px, selected }) => {
  const def = CHARACTER_MAP[charId];
  return (
    <div
      className={`relative p-[2.5px] rounded-[7px] transition ${selected ? 'shadow-[0_0_0_2px_#eef4fa,0_0_14px_rgba(220,234,248,0.6)]' : 'shadow-[0_3px_0_#3f4856,0_6px_12px_rgba(0,0,0,0.5)]'}`}
      style={{ background: star === 3 ? 'linear-gradient(145deg,#fff6df,#d6dee8 35%,#e3cf9c 65%,#857a63)' : 'linear-gradient(145deg,#e6edf4,#b8c3d0 42%,#d9e1ea 70%,#768292)' }}
    >
      <div className="relative overflow-hidden rounded-[5px]" style={{ boxShadow: `inset 0 0 0 1px ${def.theme.innerBorder}` }}>
        <HeadThumb charId={charId} px={px} />
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-black/55 to-transparent" />
        <span className="absolute left-1 top-0.5">
          <StarPips star={star} />
        </span>
      </div>
    </div>
  );
};

export const BenchAndShop: React.FC<Props> = (p) => {
  const need = XP_TO_NEXT_LEVEL[p.level] ?? 0;
  const maxed = p.level >= MAX_LEVEL || need <= 0;
  const xpPct = maxed ? 1 : Math.min(1, p.xp / need);
  const bench = new Map<number, RosterUnit>();
  for (const u of p.roster) if (u.location === 'bench') bench.set(u.benchIndex, u);
  const dragDef = p.drag ? CHARACTER_MAP[p.drag.charId] : null;

  return (
    <div className="shrink-0 relative z-20 bg-gradient-to-b from-[#101722] to-[#080c12] border-t border-[#cdd8e4]/14">
      {/* 备战席 */}
      <div className="flex items-center justify-center gap-3 py-1.5 border-b border-white/[0.06] bg-[#0c121a]/80">
        <span className="flex flex-col items-center leading-tight font-serif text-[12px] font-bold text-[#7f91a4]"><span>备战</span><span className="text-[10px] font-sans font-medium text-[#56677a]">{p.roster.filter((u) => u.location === 'bench').length}/{BENCH_SIZE}</span></span>
        <div className="flex items-center gap-2">
          {Array.from({ length: BENCH_SIZE }, (_, i) => {
            const u = bench.get(i);
            const hover = p.drag && p.drag.source !== 'sandbox_enemy' && p.drag.hoverBench === i;
            const dragging = u && p.drag?.source === 'bench' && p.drag.uid === u.uid;
            return (
              <div
                key={i}
                ref={(el) => {
                  p.benchSlotRefs.current[i] = el;
                }}
                onPointerDown={(e) => {
                  if (!u || e.button !== 0) return;
                  p.onSelectBenchUnit(u.uid);
                  p.onStartBenchDrag(u, e);
                }}
                onContextMenu={(e) => {
                  if (!u) return;
                  e.preventDefault();
                  p.onPreviewChar(CHARACTER_MAP[u.charId], u.star);
                }}
                className={`relative w-[62px] h-[62px] grid place-items-center rounded-[8px] transition ${hover ? 'bg-[#2a3a50] shadow-[inset_0_0_0_2px_#e8f0f8]' : 'bg-[#070a0f] shadow-[inset_0_2px_6px_rgba(0,0,0,0.8),inset_0_0_0_1px_rgba(205,218,232,0.1)]'} ${u ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                {!u && <span className="font-serif text-[12px] text-[#3a4757]">{'一二三四五六七八九'[i]}</span>}
                {u && !dragging && (() => {
                  const sameCount = p.roster.filter((r) => r.charId === u.charId && r.star === u.star).length;
                  const isPair = sameCount === 2 && u.star < 3;
                  return (
                    <div className="relative hover:-translate-y-1 transition-transform">
                      <SilverToken charId={u.charId} star={u.star} px={50} selected={p.selectedUid === u.uid} />
                      {isPair && (
                        <span
                          className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1 text-[8px] leading-[11px] font-bold bg-[#1a2838] text-[#dceeff] border border-[#9fd0ff]/65 whitespace-nowrap"
                          title="已有 2 张同星级，再得 1 张升星"
                        >
                          2/3
                        </span>
                      )}
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
      </div>

      {/* 商店台 */}
      <div className="max-w-[1180px] mx-auto px-4 py-2 flex items-stretch gap-3">
        {/* 等级浑仪 */}
        <div className="w-[214px] shrink-0 flex gap-2.5">
          <div className="relative w-[62px] h-[62px] shrink-0 self-center" title={maxed ? '已满级' : `经验 ${p.xp}/${need}`}>
            <svg width="62" height="62" viewBox="0 0 62 62" className="absolute inset-0 -rotate-90">
              <circle cx="31" cy="31" r="27" fill="#0b1018" stroke="rgba(205,218,232,0.14)" strokeWidth="4" />
              <circle cx="31" cy="31" r="27" fill="none" stroke="url(#xpg)" strokeWidth="4" strokeDasharray={`${xpPct * 169.6} 169.6`} strokeLinecap="round" className="transition-all duration-300" />
              <defs>
                <linearGradient id="xpg" x1="0" x2="1">
                  <stop offset="0" stopColor="#4a8cd4" />
                  <stop offset="1" stopColor="#a8dcff" />
                </linearGradient>
              </defs>
              {Array.from({ length: 24 }, (_, k) => (
                <line key={k} x1="31" y1="1.5" x2="31" y2="4" stroke="rgba(205,218,232,0.3)" strokeWidth="1" transform={`rotate(${k * 15} 31 31)`} />
              ))}
            </svg>
            <div className="absolute inset-0 grid place-items-center leading-none text-center">
              <div>
                <div className="text-[9px] text-[#8fa1b3] tracking-widest">等级</div>
                <div className="font-serif text-[22px] font-bold text-[#eef3f8]">{p.level}</div>
                <div className="text-[9px] text-[#7fb6ea] tabular-nums">{maxed ? 'MAX' : `${p.xp}/${need}`}</div>
              </div>
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-1.5 justify-center">
            <button type="button" disabled={maxed || p.gold < BUY_XP_COST} onClick={p.onBuyXp} className="hx-btn hx-btn-azure h-[40px] px-2.5 justify-between text-xs font-bold">
              <span className="flex items-center gap-1">
                <ArrowUpIcon size={14} />
                经验+{BUY_XP_AMOUNT}
                <span className="hx-kbd">F</span>
              </span>
              <span className="flex items-center gap-0.5 text-[#ffe19c]">
                <CoinIcon size={13} />
                {BUY_XP_COST}
              </span>
            </button>
            <button type="button" disabled={p.gold < REROLL_COST} onClick={p.onReroll} className="hx-btn hx-btn-ember h-[40px] px-2.5 justify-between text-xs font-bold">
              <span className="flex items-center gap-1">
                <RefreshIcon size={13} />
                刷新
                <span className="hx-kbd">D</span>
              </span>
              <span className="flex items-center gap-0.5 text-[#ffe19c]">
                <CoinIcon size={13} />
                {REROLL_COST}
              </span>
            </button>
          </div>
        </div>

        {/* 商店卡 + 出售区 */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="hx-label">一费卡池 · 共享</span>
            <div className="flex items-center gap-2">
              <div className="relative flex items-center gap-1.5 pl-1.5 pr-3.5 h-7 rounded-full bg-gradient-to-b from-[#332612] to-[#181208] shadow-[inset_0_0_0_1px_rgba(226,186,120,0.58),0_2px_10px_rgba(0,0,0,0.45)]">
                <CoinIcon size={20} />
                <span className="text-[15px] font-bold text-[#ffe4a0] tabular-nums">{p.gold}</span>
                {p.goldDelta && (
                  <span
                    key={p.goldDelta.id}
                    className={`hx-gold-delta pointer-events-none absolute -top-2.5 right-1 text-xs font-extrabold tabular-nums drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                      p.goldDelta.amount > 0 ? 'text-[#7ef2c2]' : 'text-[#ffb284]'
                    }`}
                  >
                    {p.goldDelta.amount > 0 ? `+${p.goldDelta.amount}` : p.goldDelta.amount}
                  </span>
                )}
              </div>
              <button type="button" onClick={p.onToggleLock} data-active={p.shopLocked} className={`hx-btn h-7 px-2.5 text-[11px] font-bold ${p.shopLocked ? 'hx-btn-bronze' : 'hx-btn-ghost'}`} title="锁定后下回合不自动刷新">
                <LockIcon size={12} locked={p.shopLocked} />
                {p.shopLocked ? '已锁店' : '锁店'}
              </button>
            </div>
          </div>
          <div ref={p.sellZoneRef} className="relative flex-1 min-h-[96px] grid grid-cols-5 gap-2.5">
            {p.drag && (
              <div className={`absolute inset-0 z-20 grid place-items-center rounded-lg transition ${p.drag.overSell ? 'bg-[#3b2810]/95 shadow-[inset_0_0_0_2px_#ffe082]' : 'bg-[#1d150a]/90 shadow-[inset_0_0_0_2px_rgba(217,166,78,0.6)]'}`}>
                <span className="flex items-center gap-2.5 text-[15px] font-bold text-[#ffe49e] tabular-nums">
                  {p.drag.source === 'sandbox_enemy' ? (
                    '松开移除该敌方棋子'
                  ) : (
                    <>
                      <CoinIcon size={22} />
                      松开出售 {p.drag.star}★ {dragDef?.name} · +{calcSellValue(dragDef?.cost ?? 1, p.drag.star)}
                    </>
                  )}
                </span>
              </div>
            )}
            {p.shop.map((slot) => {
              const def = slot.charId && !slot.purchased ? CHARACTER_MAP[slot.charId] : null;
              if (!def) {
                return (
                  <div key={slot.index} className="rounded-lg bg-[#090d13] shadow-[inset_0_2px_8px_rgba(0,0,0,0.7),inset_0_0_0_1px_rgba(205,218,232,0.06)] grid place-items-center text-[11px] text-[#3f4c5c] font-serif">
                    已招募
                  </div>
                );
              }
              const hint = p.getMergeHint(def.id);
              const afford = p.gold >= def.cost;
              const head = def.theme.head ?? { cx: 0.5, cy: 0.3, size: 0.5 };
              return (
                <div
                  key={slot.index}
                  role="button"
                  tabIndex={0}
                  onClick={() => p.onBuySlot(slot.index)}
                  onKeyDown={(e) => (e.key === 'Enter' ? p.onBuySlot(slot.index) : undefined)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    p.onPreviewChar(def, 1);
                  }}
                  className={`group relative rounded-lg p-[2px] cursor-pointer transition duration-150 ${afford ? 'hover:-translate-y-1' : 'opacity-50'} ${hint === 3 ? 'hx-pulse-gold' : ''}`}
                  style={{ background: hint === 3 ? 'linear-gradient(145deg,#fff2c8,#f0b94a 50%,#8f5d14)' : hint === 2 ? 'linear-gradient(145deg,#ffffff,#d4dde8 50%,#8592a3)' : 'linear-gradient(145deg,#e6edf4,#b8c3d0 42%,#d9e1ea 70%,#768292)' }}
                >
                  <div className="relative h-full rounded-[6px] overflow-hidden" style={{ boxShadow: `inset 0 0 0 1px ${def.theme.innerBorder}` }}>
                    <div
                      className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.06]"
                      style={{ backgroundImage: `url(${def.theme.portrait})`, backgroundSize: 'cover', backgroundPosition: `${head.cx * 100}% ${head.cy * 100}%` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070b11] via-[#070b11]/40 to-transparent" />
                    <div className="absolute inset-y-0 left-0 w-1" style={{ background: def.theme.accent }} />
                    {hint >= 2 && (
                      <span className={`absolute top-1.5 left-0 pl-2 pr-2.5 py-[1px] text-[10px] font-bold ${hint === 3 ? 'bg-[#f0b94a] text-[#1a1205]' : 'bg-[#eef4fa] text-[#101720]'}`} style={{ clipPath: 'polygon(0 0,100% 0,88% 100%,0 100%)' }}>
                        {hint === 3 ? '可合 3★' : '可合 2★'}
                      </span>
                    )}
                    {hint === 1 && <span className="absolute top-1.5 left-1.5 px-1.5 text-[10px] font-bold rounded-sm bg-black/60 text-[#dfe8f1] shadow-[inset_0_0_0_1px_rgba(220,232,244,0.4)]">已拥有</span>}
                    {hint === 0 && <span className="absolute top-1.5 left-1.5 px-1.5 text-[10px] rounded-sm bg-black/55 text-[#a9b8c7] tabular-nums">池 {p.pool[def.id] ?? 0}</span>}
                    <button
                      type="button"
                      title="精修预览（右键亦可）"
                      onClick={(e) => {
                        e.stopPropagation();
                        p.onPreviewChar(def, 1);
                      }}
                      className="absolute top-1 right-1 w-5 h-5 grid place-items-center rounded-sm bg-black/55 text-[#cfd9e4] opacity-0 group-hover:opacity-100 hover:text-white transition"
                    >
                      <EyeIcon size={11} />
                    </button>
                    <div className="absolute inset-x-0 bottom-0 px-2 pb-1.5">
                      <div className="flex gap-1 mb-0.5">
                        <span className="px-1 text-[9.5px] rounded-sm bg-black/55 text-[#d5dfe9]">{def.id === 'throne' ? '拳1/炮3' : `射程${def.stats1.range}`}</span>
                        <span className="px-1 text-[9.5px] rounded-sm bg-black/55 text-[#9fd0ff]">{def.stats1.mana ? `蓝${def.stats1.mana}` : '无蓝'}</span>
                      </div>
                      <div className="flex items-end justify-between">
                        <span className="font-serif text-[15px] font-bold text-[#f4f8fc] leading-none">{def.name}</span>
                        <span className="flex items-center gap-0.5 text-xs font-bold text-[#ffe29a]">
                          <CoinIcon size={13} />
                          {def.cost}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
