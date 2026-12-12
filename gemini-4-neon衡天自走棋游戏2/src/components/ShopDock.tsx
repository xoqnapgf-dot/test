import React from 'react';
import {
  BENCH_SIZE,
  BUY_XP_COST,
  CHARACTER_MAP,
  COST_FRAME_PALETTE,
  MAX_LEVEL,
  REROLL_COST,
  XP_TO_NEXT_LEVEL,
  getSellValue,
  getShopOdds,
} from '../data/characters';
import type { DragState, GamePhase, RosterUnit, ShopSlot, StarLevel } from '../game/types';
import { CoinIcon, StarGems } from './CardArtFrame';
import {
  IconLock,
  IconRefresh,
  IconSwords,
  IconXpUp,
  SquarePortrait,
} from './OrnateFrame';

interface ShopDockProps {
  phase: GamePhase;
  paused: boolean;
  gold: number;
  goldDelta: { value: number; id: number } | null;
  level: number;
  xp: number;
  boardCount: number;
  benchUnits: RosterUnit[];
  shop: ShopSlot[];
  shopLocked: boolean;
  shopCollapsed: boolean;
  allOwnedUnits: RosterUnit[];
  drag: DragState | null;
  selectedUnitUid: number | null;
  hoveredUnitUid: number | null;
  onToggleCollapse: () => void;
  onToggleLock: () => void;
  onBuyXp: () => void;
  onReroll: () => void;
  onBuySlot: (slotIndex: number) => void;
  onStartCombat: () => void;
  onTogglePause: () => void;
  onNextRound: () => void;
  onBenchPointerDown: (e: React.PointerEvent, unit: RosterUnit) => void;
  onHoverBenchUnit: (unit: RosterUnit | null) => void;
  onHoverShopChar: (charId: string | null) => void;
  onInspectChar: (charId: string, star: StarLevel) => void;
  benchContainerRef: React.RefObject<HTMLDivElement | null>;
  sellZoneRef: React.RefObject<HTMLDivElement | null>;
}

function getUpgradeHint(charId: string, owned: RosterUnit[]): 'none' | 'pair' | 'star2' | 'star3' {
  const c1 = owned.filter((u) => u.charId === charId && u.star === 1).length;
  const c2 = owned.filter((u) => u.charId === charId && u.star === 2).length;
  if (c1 >= 2 && c2 >= 2) return 'star3';
  if (c1 >= 2) return 'star2';
  if (c1 === 1 || c2 >= 1) return 'pair';
  return 'none';
}

function getCostFrameGrad(cost: number, star: StarLevel = 1): string {
  if (cost === 2) {
    return star === 3
      ? 'linear-gradient(140deg, #e8fff7, #8ae6cb, #2b6e5b)'
      : 'linear-gradient(140deg, #b8f0de, #58b096, #275c4d)';
  }
  const pal = COST_FRAME_PALETTE[1];
  return star === 3
    ? 'linear-gradient(140deg, #fbfaf5, #e8d9b2, #99a3b2)'
    : `linear-gradient(140deg, ${pal.rimLight}, ${pal.rimMid}, ${pal.rimDark})`;
}

/** 圆形等级与经验星环（告别死板长条进度栏） */
const LevelXpRing: React.FC<{ level: number; xp: number; xpNeeded: number }> = ({
  level,
  xp,
  xpNeeded,
}) => {
  const isMax = level >= MAX_LEVEL;
  const pct = isMax ? 1 : Math.max(0, Math.min(1, xp / Math.max(1, xpNeeded)));
  const size = 62;
  const r = 26;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);

  return (
    <div
      style={{ width: size, height: size }}
      title={isMax ? '已达满级 Lv.10' : `等级 ${level} · 经验 ${xp}/${xpNeeded}`}
      className="relative shrink-0 rounded-full flex flex-col items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.6)]"
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle at 35% 28%, #253447 0%, #0d131b 78%)',
          border: '1px solid rgba(220, 194, 134, 0.45)',
        }}
      />
      <svg width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3.5" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#6cc2ff"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 280ms ease' }}
        />
      </svg>
      <span className="relative z-10 font-num text-sm font-bold text-[#ffe6a0] leading-none">
        Lv.{level}
      </span>
      <span className="relative z-10 font-num text-[12px] text-[#b8cde0] leading-none mt-0.5">
        {isMax ? '满' : `${xp}/${xpNeeded}`}
      </span>
    </div>
  );
};

export const ShopDock: React.FC<ShopDockProps> = ({
  phase,
  paused,
  gold,
  goldDelta,
  level,
  xp,
  boardCount,
  benchUnits,
  shop,
  shopLocked,
  shopCollapsed,
  allOwnedUnits,
  drag,
  selectedUnitUid,
  hoveredUnitUid,
  onToggleCollapse,
  onToggleLock,
  onBuyXp,
  onReroll,
  onBuySlot,
  onStartCombat,
  onTogglePause,
  onNextRound,
  onBenchPointerDown,
  onHoverBenchUnit,
  onHoverShopChar,
  onInspectChar,
  benchContainerRef,
  sellZoneRef,
}) => {
  const xpNeeded = XP_TO_NEXT_LEVEL[level] ?? 0;
  const benchMap = new Map<number, RosterUnit>(benchUnits.map((u) => [u.benchIndex, u]));

  const odds = getShopOdds(level);
  const odds1 = odds.find((o) => o.cost === 1)?.weight ?? 76;
  const odds2 = odds.find((o) => o.cost === 2)?.weight ?? 24;
  const p1 = Math.round((odds1 / (odds1 + odds2)) * 100);
  const p2 = 100 - p1;

  const dragDef = drag ? CHARACTER_MAP.get(drag.charId) : null;
  const dragSellValue = drag && dragDef ? getSellValue(dragDef.cost, drag.star) : 0;

  return (
    <div className="pointer-events-none relative z-20 shrink-0 flex flex-col items-center px-4 select-none">
      {/* ==================== 悬浮玉石备战托盘（去全宽黑条） ==================== */}
      <div className="pointer-events-auto flex items-center justify-center gap-2.5 mb-1.5 px-4 py-1.5 rounded-full bg-[#0d1016]/80 border border-[#d6b26a]/34 backdrop-blur-md shadow-[0_8px_22px_rgba(0,0,0,0.62)]">
        <span className="text-xs font-serif-display tracking-widest text-[#d4c49c] shrink-0 pl-1">
          备战
        </span>

        <div ref={benchContainerRef} className="flex items-center gap-1.5">
          {Array.from({ length: BENCH_SIZE }).map((_, idx) => {
            const unit = benchMap.get(idx);
            const isDragTarget = drag?.hoverBenchIndex === idx && !drag.hoverSellZone;
            const isBeingDragged = drag?.source === 'bench' && drag.unitUid === unit?.uid;
            const def = unit ? CHARACTER_MAP.get(unit.charId) : null;
            const isFocused = unit && (selectedUnitUid === unit.uid || hoveredUnitUid === unit.uid);
            const isFreshMerge = !!unit?.justMergedAt && performance.now() - unit.justMergedAt < 800;

            return (
              <div
                key={idx}
                data-bench-index={idx}
                className={`relative w-[48px] h-[48px] rounded-[7px] border transition-all flex items-center justify-center ${
                  isDragTarget
                    ? 'border-[#f5d27e] bg-[#c9a45c]/28 shadow-[inset_0_0_12px_rgba(245,210,126,0.42)] scale-105'
                    : unit && !isBeingDragged
                      ? isFocused
                        ? 'border-[#f4f8fc] bg-[#222833] shadow-[0_0_12px_rgba(220,234,250,0.42)]'
                        : 'border-white/20 bg-[#181c24]'
                      : 'border-[#c9b282]/20 bg-[#080a0f]/85 shadow-[inset_0_2px_6px_rgba(0,0,0,0.8)]'
                }`}
              >
                {!unit && (
                  <svg width="9" height="9" viewBox="0 0 10 10" className="opacity-22 pointer-events-none">
                    <polygon points="5,1 9,5 5,9 1,5" fill="none" stroke="#d9b262" strokeWidth="1" />
                  </svg>
                )}

                {unit && def?.cardTheme && (
                  <div
                    key={`${unit.uid}-${unit.star}`}
                    onPointerDown={(e) => {
                      if (e.button === 0) onBenchPointerDown(e, unit);
                    }}
                    onMouseEnter={() => onHoverBenchUnit(unit)}
                    onMouseLeave={() => onHoverBenchUnit(null)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      onInspectChar(unit.charId, unit.star);
                    }}
                    title={`${def.name} ${unit.star}★（${def.cost}费${
                      unit.charId === 'tianshi' && (unit.growthStacks ?? 0) > 0
                        ? ` · 万分日进 ${unit.growthStacks}层`
                        : ''
                    } · 拖拽上阵/换位 · 右键预览）`}
                    className={`relative w-full h-full rounded-[6px] p-[2px] cursor-grab active:cursor-grabbing transition-all ${
                      isFreshMerge ? 'bench-merge-pop' : ''
                    } ${
                      isBeingDragged ? 'opacity-25' : 'opacity-100 hover:-translate-y-0.5 hover:brightness-110'
                    }`}
                    style={{ background: getCostFrameGrad(def.cost, unit.star) }}
                  >
                    <div className="relative w-full h-full rounded-[4px] overflow-hidden bg-[#14171f]">
                      <SquarePortrait artKey={unit.charId} alt={def.name} className="w-full h-full" />
                      <div className="absolute top-[1px] inset-x-0 flex justify-center pointer-events-none">
                        <span className="px-1 rounded-full bg-black/82 leading-none py-[1px]">
                          <StarGems star={unit.star} size={7.5} />
                        </span>
                      </div>
                      <span
                        className="absolute bottom-0 inset-x-0 h-[2.5px]"
                        style={{ backgroundColor: def.cardTheme.accent }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 立体铸金金币徽章 */}
        <div className="relative ml-1">
          <div
            className="px-3.5 py-1.5 rounded-full flex items-center gap-1.5 min-w-[74px] justify-center shadow-[0_4px_12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,244,204,0.35)]"
            style={{
              background: 'linear-gradient(180deg, #2d2312 0%, #171209 100%)',
              border: '1.5px solid rgba(232, 192, 108, 0.72)',
            }}
          >
            <CoinIcon size={16} />
            <span data-testid="gold-value" className="font-num text-base font-bold text-[#ffefb8] leading-none">
              {gold}
            </span>
          </div>
          {goldDelta && (
            <span
              key={goldDelta.id}
              className={`gold-float absolute -top-5 right-2 text-xs font-num font-bold pointer-events-none ${
                goldDelta.value >= 0 ? 'text-[#ffe38a]' : 'text-[#ff9c94]'
              }`}
            >
              {goldDelta.value >= 0 ? `+${goldDelta.value}` : goldDelta.value}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="orb-btn px-2.5 h-8 text-xs text-[#d8d1c4] hover:text-white shrink-0"
          title={shopCollapsed ? '展开商店牌匣' : '收起商店牌匣'}
        >
          {shopCollapsed ? '牌匣 ▲' : '收起 ▼'}
        </button>
      </div>

      {/* ==================== 居中悬浮雕花黑曜石商店牌匣 ==================== */}
      {!shopCollapsed && (
        <div className="pointer-events-auto shop-chest w-full max-w-[1110px] px-4 pt-2 pb-2.5 flex items-center gap-3.5">
          {/* 顶部中央古铜亮弧线 */}
          <span className="pointer-events-none absolute top-0 left-12 right-12 h-[1.5px] bg-gradient-to-r from-transparent via-[#f2d282]/75 to-transparent" />

          {/* 左侧：圆形等级经验星环 + 双斜切金属扳机按钮 */}
          <div className="flex items-center gap-2.5 shrink-0">
            <LevelXpRing level={level} xp={xp} xpNeeded={xpNeeded} />

            <div className="w-[144px] flex flex-col gap-1.5">
              <button
                type="button"
                disabled={level >= MAX_LEVEL || gold < BUY_XP_COST}
                onClick={onBuyXp}
                className="sheen-btn trigger-btn h-[38px] px-3 border flex items-center justify-between text-xs font-semibold cursor-pointer disabled:opacity-38 disabled:cursor-not-allowed bg-gradient-to-b from-[#284263] to-[#132133] border-[#7eb5ed]/68 text-[#ecf5ff] shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
              >
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <IconXpUp size={13} className="text-[#9ed0ff]" />
                  <span>升级</span>
                  <span className="text-[#9ec7f0] font-num">F</span>
                </span>
                <span className="inline-flex items-center gap-0.5 font-num text-[#ffe6a0]">
                  <CoinIcon size={12} />{BUY_XP_COST}
                </span>
              </button>

              <button
                type="button"
                disabled={gold < REROLL_COST}
                onClick={onReroll}
                className="sheen-btn trigger-btn h-[38px] px-3 border flex items-center justify-between text-xs font-semibold cursor-pointer disabled:opacity-38 disabled:cursor-not-allowed bg-gradient-to-b from-[#544120] to-[#2d210e] border-[#e6be6c]/75 text-[#fff4d6] shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
              >
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <IconRefresh size={13} className="text-[#f5d27e]" />
                  <span>刷新</span>
                  <span className="text-[#e8ce92] font-num">D</span>
                </span>
                <span className="inline-flex items-center gap-0.5 font-num text-[#ffe6a0]">
                  <CoinIcon size={12} />{REROLL_COST}
                </span>
              </button>
            </div>
          </div>

          {/* 中央：概率细带/锁商店 + 5 张按费用配框的商店卡牌 */}
          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div
                className="flex items-center gap-2 text-xs"
                title={`当前 Lv.${level} 商店刷新概率：1 费（霜银）${p1}% · 2 费（青玉）${p2}%`}
              >
                <span className="inline-flex items-center gap-1 text-[#dce4ee]">
                  <span className="w-2 h-2 rounded-full bg-[#dce4ee]" />
                  1费 <strong className="font-num">{p1}%</strong>
                </span>
                <div className="w-20 h-1.5 rounded-full overflow-hidden bg-black/60 flex">
                  <div className="h-full bg-[#cfd8e3] transition-all duration-300" style={{ width: `${p1}%` }} />
                  <div className="h-full bg-[#5cc4a6] transition-all duration-300" style={{ width: `${p2}%` }} />
                </div>
                <span className="inline-flex items-center gap-1 text-[#9be8d0]">
                  <span className="w-2 h-2 rounded-full bg-[#5cc4a6]" />
                  2费 <strong className="font-num">{p2}%</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onToggleLock}
                className={`shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  shopLocked
                    ? 'bg-[#c9a45c]/32 border-[#ebd08a] text-[#fff4d1]'
                    : 'bg-white/5 border-white/15 text-[#c2bdb3] hover:text-white hover:border-white/32'
                }`}
                title="锁定后下回合不会自动刷新商店"
              >
                <IconLock locked={shopLocked} size={11} />
                <span>{shopLocked ? '已锁定' : '锁商店'}</span>
              </button>
            </div>

            <div ref={sellZoneRef} className="relative grid grid-cols-5 gap-2.5">
              {shop.map((slot) => {
                if (!slot.charId || slot.purchased) {
                  return (
                    <div
                      key={slot.slotIndex}
                      className="h-[88px] rounded-[8px] border border-[#c9b282]/14 bg-[#090b10]/78 shadow-inner flex flex-col items-center justify-center gap-1 text-xs text-[#615d54]"
                    >
                      <svg width="13" height="13" viewBox="0 0 14 14" className="opacity-30">
                        <polygon points="7,1 13,7 7,13 1,7" fill="none" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                      <span>{slot.purchased ? '已购入' : '卡池空'}</span>
                    </div>
                  );
                }

                const def = CHARACTER_MAP.get(slot.charId)!;
                const theme = def.cardTheme!;
                const hint = getUpgradeHint(def.id, allOwnedUnits);
                const instantMergeHint = getUpgradeHint(
                  def.id,
                  phase === 'prep' ? allOwnedUnits : benchUnits,
                );
                const canAfford = gold >= def.cost;
                const benchFull = benchUnits.length >= BENCH_SIZE;
                const canBuyEvenFull = instantMergeHint === 'star2' || instantMergeHint === 'star3';
                const disabled = !canAfford || (benchFull && !canBuyEvenFull);

                const borderBg =
                  hint === 'star3'
                    ? 'linear-gradient(140deg, #fff4c4, #e8b548, #9c6a16)'
                    : def.cost === 2
                      ? hint === 'star2'
                        ? 'linear-gradient(140deg, #e8fff8, #7de3c6, #2d7a64)'
                        : 'linear-gradient(140deg, #a8edd8, #52ad92, #25594a)'
                      : hint === 'star2'
                        ? 'linear-gradient(140deg, #ffffff, #dce6f2, #9aa9bc)'
                        : 'linear-gradient(140deg, #e8eef4, #c1cad6, #7a8696)';

                return (
                  <button
                    key={slot.slotIndex}
                    type="button"
                    disabled={disabled}
                    onClick={() => onBuySlot(slot.slotIndex)}
                    onMouseEnter={() => onHoverShopChar(def.id)}
                    onMouseLeave={() => onHoverShopChar(null)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      onInspectChar(def.id, 1);
                    }}
                    title={`点击购买 ${def.name}（${def.cost}金币） · 右键查看完整牌面`}
                    style={{ background: borderBg }}
                    className={`shop-card-btn sheen-btn group relative h-[88px] rounded-[8px] p-[2.5px] text-left cursor-pointer disabled:opacity-42 disabled:cursor-not-allowed ${
                      hint === 'star3'
                        ? 'upgrade-glow-3'
                        : hint === 'star2'
                          ? 'upgrade-glow-2'
                          : 'shadow-[0_6px_14px_rgba(0,0,0,0.56)]'
                    }`}
                  >
                    <div className="relative w-full h-full rounded-[5.5px] overflow-hidden bg-[#151820]">
                      <img
                        src={theme.art}
                        alt={def.name}
                        draggable={false}
                        style={{ objectPosition: theme.shopArtPosition }}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-108"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(10,12,17,0.14) 0%, rgba(10,12,17,0.06) 36%, rgba(9,11,16,0.94) 94%)',
                        }}
                      />
                      <div
                        className="absolute top-0 inset-x-0 h-[2.5px]"
                        style={{ backgroundColor: theme.accent }}
                      />

                      {(hint === 'star2' || hint === 'star3' || hint === 'pair') && (
                        <div
                          className={`absolute top-1.5 left-1.5 px-1.5 py-[1px] rounded-full text-xs font-bold leading-tight ${
                            hint === 'star3'
                              ? 'bg-[#b37412] text-[#fff6d6] border border-[#ffe699]'
                              : hint === 'star2'
                                ? 'bg-[#21334a]/95 text-[#f4f8ff] border border-[#e6effa]'
                                : 'bg-black/76 text-[#dde3ec] border border-white/25'
                          }`}
                        >
                          {hint === 'star3' ? '可升3★' : hint === 'star2' ? '可升2★' : '已持有'}
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 px-2 pb-1.5 pt-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-serif-display text-sm font-bold text-[#faf6ec] truncate">
                            {def.name}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-xs font-num font-bold text-[#ffe8a6] shrink-0">
                            <CoinIcon size={11} />{def.cost}
                          </span>
                        </div>
                        <div className="text-xs text-[#ccc8be] truncate leading-tight">
                          {theme.roleTag}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* 拖拽出售覆盖层（区分 1 费与 2 费返还规则） */}
              {drag && (
                <div
                  className={`absolute inset-0 z-30 rounded-[8px] border-2 border-dashed flex flex-col items-center justify-center transition-all pointer-events-none ${
                    drag.hoverSellZone
                      ? 'bg-[#4f1b20]/94 border-[#ff9b7d] text-[#fff4d9] scale-[1.01]'
                      : 'bg-[#1a1314]/86 border-[#d9935e]/78 text-[#f2dbb3]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-base font-serif-display font-bold">
                    <span>
                      拖至此处出售 {dragDef?.name}（{drag.star}★）
                    </span>
                    <span className="inline-flex items-center gap-1 font-num text-[#ffe38a]">
                      +{dragSellValue} <CoinIcon size={16} />
                    </span>
                  </div>
                  <span className="text-xs text-[#d9c5a8] mt-0.5">
                    {dragDef?.cost === 2
                      ? '2 费售出：1★ 2金 / 2★ 5金 / 3★ 17金 · [E] 快捷出售'
                      : '1 费卡全额返还金币 · 也可悬停按 [E] 快捷出售'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 右侧：圆形「铜铸战鼓开战印章」（带旋转古铜星环，告别呆板矩形大按钮！） */}
          <div className="relative w-[96px] h-[96px] shrink-0 flex items-center justify-center">
            {/* 缓转外圈星盘刻度环 */}
            <svg
              width="96"
              height="96"
              viewBox="0 0 96 96"
              className={`pointer-events-none absolute inset-0 ${phase === 'prep' || phase === 'round_end' ? 'drum-ring-spin' : 'opacity-45'}`}
              aria-hidden="true"
            >
              <circle
                cx="48"
                cy="48"
                r="45"
                fill="none"
                stroke={phase === 'combat' ? '#b8c9de' : '#e8c472'}
                strokeWidth="1"
                strokeDasharray="4 6"
                opacity="0.68"
              />
              {[0, 90, 180, 270].map((deg) => (
                <circle
                  key={deg}
                  cx={48 + Math.cos((deg * Math.PI) / 180) * 45}
                  cy={48 + Math.sin((deg * Math.PI) / 180) * 45}
                  r="2.2"
                  fill={phase === 'combat' ? '#dce6f2' : '#ffe9a8'}
                />
              ))}
            </svg>

            {phase === 'prep' && (
              <button
                type="button"
                onClick={onStartCombat}
                className="sheen-btn start-breath relative w-[78px] h-[78px] rounded-full border-2 border-[#fff2c9] text-[#1c1205] hover:scale-105 transition-transform cursor-pointer flex flex-col items-center justify-center leading-tight"
                style={{
                  background: 'radial-gradient(circle at 34% 26%, #fff1c2 0%, #e0b152 54%, #9e6b18 100%)',
                }}
              >
                <IconSwords size={15} className="mb-0.5 text-[#2d1d06]" />
                <span className="font-serif-display text-base font-bold tracking-wider">开 战</span>
                <span className="font-num text-xs font-bold text-[#3f2907]">
                  {boardCount}/{level}
                </span>
              </button>
            )}

            {phase === 'combat' && (
              <button
                type="button"
                onClick={onTogglePause}
                className="sheen-btn relative w-[78px] h-[78px] rounded-full border-2 border-[#d4e0ee]/80 text-[#f2f6fb] hover:scale-105 transition-transform cursor-pointer flex flex-col items-center justify-center leading-tight shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
                style={{
                  background: 'radial-gradient(circle at 34% 26%, #3c4a61 0%, #202836 60%, #121720 100%)',
                }}
              >
                <span className="font-serif-display text-base font-bold tracking-wider">
                  {paused ? '继 续' : '暂 停'}
                </span>
                <span className="text-xs text-[#bcc7d6] mt-0.5">Space</span>
              </button>
            )}

            {phase === 'round_end' && (
              <button
                type="button"
                onClick={onNextRound}
                className="sheen-btn start-breath relative w-[78px] h-[78px] rounded-full border-2 border-[#fff2c9] text-[#1c1205] hover:scale-105 transition-transform cursor-pointer flex flex-col items-center justify-center leading-tight"
                style={{
                  background: 'radial-gradient(circle at 34% 26%, #fff1c2 0%, #e0b152 54%, #9e6b18 100%)',
                }}
              >
                <span className="font-serif-display text-sm font-bold tracking-wide">下一轮</span>
                <span className="text-xs font-semibold text-[#3f2907] mt-0.5">Space</span>
              </button>
            )}

            {(phase === 'victory' || phase === 'defeat' || phase === 'title') && (
              <div className="w-[78px] h-[78px] rounded-full border border-white/15 bg-black/45 flex items-center justify-center text-xs text-[#a5a096]">
                {phase === 'victory' ? '已胜出' : phase === 'defeat' ? '已终局' : '待开局'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
