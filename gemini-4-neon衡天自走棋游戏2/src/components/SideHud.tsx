import React, { useEffect, useState } from 'react';
import {
  ACTIVE_POOL_CHARS,
  CHARACTER_MAP,
  COST_FRAME_PALETTE,
  getBaseIncome,
  getInterestBonus,
  getPoolCopies,
  getSellValue,
  getStreakBonus,
  scaleStats,
} from '../data/characters';
import type {
  AiOpponentState,
  CombatUnit,
  GameMode,
  GamePhase,
  RoundLogEntry,
  StarLevel,
  UnitStatSnapshot,
  WaveDef,
} from '../game/types';
import { CoinIcon, StarGems } from './CardArtFrame';
import { CornerBrackets, DiamondDivider, IconStat, SquarePortrait } from './OrnateFrame';

/** 圆形铸造生命星环徽章（替代死板长方形血条盒子） */
const HpOrbMedallion: React.FC<{
  hp: number;
  maxHp: number;
  tone: 'ally' | 'enemy';
  size?: number;
}> = ({ hp, maxHp, tone, size = 54 }) => {
  const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);
  const strokeColor =
    tone === 'ally'
      ? pct > 0.4
        ? '#4ce0a2'
        : '#f2746b'
      : '#eb5e6d';
  const rimColor = tone === 'ally' ? '#e5c478' : '#e08993';

  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 rounded-full flex items-center justify-center shadow-[0_8px_18px_rgba(0,0,0,0.65)]"
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            tone === 'ally'
              ? 'radial-gradient(circle at 32% 28%, #263230 0%, #0d1216 78%)'
              : 'radial-gradient(circle at 32% 28%, #382228 0%, #120d11 78%)',
          border: `1.5px solid ${rimColor}88`,
        }}
      />
      <svg width={size} height={size} className="relative z-10 -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="3.5"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 320ms ease' }}
        />
      </svg>
      <span className="absolute z-20 font-num text-sm font-bold text-[#faf6ec] leading-none">
        {hp}
      </span>
    </div>
  );
};

function getCostFrameGrad(cost: number): string {
  const pal = COST_FRAME_PALETTE[cost as keyof typeof COST_FRAME_PALETTE] ?? COST_FRAME_PALETTE[1];
  return `linear-gradient(140deg, ${pal.rimLight}, ${pal.rimMid}, ${pal.rimDark})`;
}

interface LeftHudProps {
  mode: GameMode;
  hp: number;
  maxHp: number;
  gold: number;
  streak: number;
  wave: WaveDef;
  ai: AiOpponentState | null;
  poolRemaining: Record<string, number>;
  boardCount: number;
  level: number;
  bestEndlessWave: number;
  onInspectChar: (charId: string, star?: StarLevel) => void;
}

export const LeftHud: React.FC<LeftHudProps> = ({
  mode,
  hp,
  maxHp,
  gold,
  streak,
  wave,
  ai,
  poolRemaining,
  boardCount,
  level,
  bestEndlessWave,
  onInspectChar,
}) => {
  const [showIncomeTip, setShowIncomeTip] = useState(false);
  const [poolOpen, setPoolOpen] = useState(true);
  const interest = getInterestBonus(gold);
  const streakAbs = Math.abs(streak);
  const streakBonus = getStreakBonus(streakAbs);
  const baseInc = getBaseIncome(wave.index);
  const aiBoardCount = ai ? ai.roster.filter((u) => u.location === 'board').length : wave.units.length;

  return (
    <aside className="pointer-events-auto w-[212px] flex flex-col gap-3 select-none">
      {/* ① 己方弈手：圆铸生命星环 + 斜切飘带 + 铜轨利息金珠 */}
      <div
        className="relative"
        onMouseEnter={() => setShowIncomeTip(true)}
        onMouseLeave={() => setShowIncomeTip(false)}
      >
        <div className="flex items-center">
          <HpOrbMedallion hp={hp} maxHp={maxHp} tone="ally" size={54} />
          <div className="ribbon-left -ml-3 pl-5 pr-5 py-1.5 flex-1 min-w-0 border-y border-[#e0be72]/35">
            <div className="flex items-center justify-between gap-1 leading-tight">
              <span className="font-serif-display text-xs font-bold text-[#f7ecd2] tracking-wide">
                己方弈手
              </span>
              <span className="text-xs font-num">
                <strong className={boardCount < level ? 'text-[#ffe28a]' : 'text-[#eef3f8]'}>
                  {boardCount}/{level}
                </strong>
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 mt-1 text-xs leading-none">
              {streakAbs >= 2 ? (
                <span className={streak > 0 ? 'text-[#ffcf82] font-semibold' : 'text-[#a8d4ff] font-semibold'}>
                  {streakAbs}{streak > 0 ? '连胜' : '连败'} +{streakBonus}
                </span>
              ) : (
                <span className="text-[#a8a296]">
                  {streak === 1 ? '1 胜' : streak === -1 ? '1 败' : '人口已备'}
                </span>
              )}
              <span className="inline-flex items-center gap-0.5 text-[#f5d27e] font-num font-semibold">
                +{baseInc + interest + streakBonus}
                <CoinIcon size={11} />
              </span>
            </div>
          </div>
        </div>

        {/* 悬浮铜轨 5 颗立体铸金利息圆珠 */}
        <div className="relative mt-2 pl-2 pr-3 flex items-center gap-2">
          <span className="pointer-events-none absolute left-4 right-5 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-[#d9b262]/60 via-[#d9b262]/40 to-transparent" />
          {[1, 2, 3, 4, 5].map((pip) => {
            const lit = interest >= pip;
            return (
              <div
                key={pip}
                title={`${pip * 10} 金币解锁 +${pip} 利息`}
                className={`relative z-10 w-[24px] h-[24px] rounded-full border flex items-center justify-center text-xs font-num font-bold transition-all duration-200 ${
                  lit
                    ? 'border-[#fff2c7] text-[#241604] shadow-[0_0_12px_rgba(248,208,108,0.68)] scale-105'
                    : 'bg-[#0d1016]/90 border-[#c9b282]/35 text-[#7c776d]'
                }`}
                style={
                  lit
                    ? {
                        background:
                          'radial-gradient(circle at 34% 28%, #fff6d1 0%, #e5b44e 52%, #9c6a18 100%)',
                      }
                    : undefined
                }
              >
                {pip}
              </div>
            );
          })}
        </div>

        {/* 悬停收入明细浮卷 */}
        {showIncomeTip && (
          <div className="plate-obsidian absolute left-full top-0 ml-2 w-[234px] z-40 p-3 text-xs space-y-1 !border-[#e0be72]/65">
            <CornerBrackets tone="gold" size={5} />
            <div className="font-serif-display font-bold text-[#f7dfa4]">下轮预计经济收入</div>
            <DiamondDivider className="my-1" />
            <div className="flex justify-between text-[#dcd7ce]">
              <span>基础收入</span>
              <span className="font-num">+{baseInc}</span>
            </div>
            <div className="flex justify-between text-[#dcd7ce]">
              <span>利息星珠（{interest}/5）</span>
              <span className="font-num">+{interest}</span>
            </div>
            <div className="flex justify-between text-[#dcd7ce]">
              <span>连胜 / 连败</span>
              <span className="font-num">+{streakBonus}</span>
            </div>
            <div className="flex justify-between text-[#8ef0c8]">
              <span>若本局胜出</span>
              <span className="font-num">+1</span>
            </div>
            <div className="pt-1 border-t border-white/10 text-[#a09b91] whitespace-nowrap">
              连胜/败：2-3(+1) · 4(+2) · 5+(+3)
            </div>
          </div>
        )}
      </div>

      {/* ② 敌方对手 / 关卡阵型（无沉重四周黑框） */}
      <div className="space-y-1.5">
        {mode === 'vs_ai' && ai ? (
          <>
            <div className="flex items-center">
              <HpOrbMedallion hp={ai.hp} maxHp={ai.maxHp} tone="enemy" size={48} />
              <div className="ribbon-left -ml-2.5 pl-4 pr-5 py-1 flex-1 min-w-0 border-y border-[#e07b85]/38">
                <div className="flex items-center justify-between gap-1 leading-tight">
                  <span className="font-serif-display text-xs font-bold text-[#ffd1d6] truncate">
                    {ai.name}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-num text-[#f0cb78] shrink-0">
                    <CoinIcon size={11} />{ai.gold}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 mt-0.5 text-xs text-[#c7c0b6] leading-none">
                  <span className="font-num">Lv.{ai.level} ({aiBoardCount}/{ai.level})</span>
                </div>
              </div>
            </div>
            <div
              className="pl-2.5 text-xs text-[#e8d1a0] truncate drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]"
              title={ai.lastActionNote}
            >
              · {ai.lastActionNote}
            </div>
          </>
        ) : (
          <div className="ribbon-left pl-3 pr-6 py-1.5 border-l-2 border-l-[#e06a78] border-y border-[#e07b85]/28">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#f5aeb6] font-semibold">
                {mode === 'endless' ? `无尽 · ${wave.stageLabel}` : `敌阵 · ${wave.stageLabel}`}
              </span>
              <span className="font-num text-[#c9c3b8]">{wave.units.length} 骑</span>
            </div>
            <div className="font-serif-display text-sm font-bold text-[#faf6ec] truncate leading-snug">
              {wave.title}
            </div>
            <div className="text-xs text-[#bdb7ac] truncate">{wave.subtitle}</div>
            {mode === 'endless' && bestEndlessWave > 0 && (
              <div className="text-xs text-[#f0d080] mt-0.5">最高纪录 · 第 {bestEndlessWave} 波</div>
            )}
          </div>
        )}

        {/* 无框敌方上阵方棋微阵（严格区分 1费淡银 / 2费青玉） */}
        <div className="flex items-center gap-1.5 flex-wrap pl-1">
          {wave.units.map((u, idx) => {
            const def = CHARACTER_MAP.get(u.charId);
            if (!def) return null;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onInspectChar(u.charId, u.star)}
                title={`预览敌方 ${def.name} ${u.star}★（${def.cost}费）`}
                className="relative w-9 h-9 p-[1.5px] rounded-[5px] hover:scale-110 hover:-translate-y-0.5 transition-transform cursor-pointer shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
                style={{ background: getCostFrameGrad(def.cost) }}
              >
                <SquarePortrait artKey={u.charId} alt={def.name} className="w-full h-full rounded-[3.5px]" />
                <span className="absolute inset-x-0 bottom-0 bg-black/80 flex justify-center py-[1px] rounded-b-[3px]">
                  <StarGems star={u.star} size={6.5} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ③ 可折叠「2×3 牌库微章架」（彻底解放左侧青铜浑天仪画作！） */}
      <div className="w-[174px]">
        <button
          type="button"
          onClick={() => setPoolOpen((v) => !v)}
          className="w-full flex items-center justify-between px-2.5 py-1 rounded-full bg-[#0e1218]/78 border border-[#c6cfd9]/30 hover:border-[#e6eef7]/65 text-xs text-[#e6edf5] backdrop-blur-sm transition-colors cursor-pointer"
        >
          <span className="font-serif-display font-bold tracking-wide">
            {mode === 'vs_ai' ? '共享牌库' : '现役牌库'}
          </span>
          <svg
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`text-[#b6c2d1] transition-transform duration-200 ${poolOpen ? 'rotate-180' : ''}`}
          >
            <polyline points="2.5 7.5 6 4 9.5 7.5" />
          </svg>
        </button>

        {poolOpen && (
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 p-1.5 rounded-lg bg-[#0d1117]/72 border border-white/10 backdrop-blur-sm">
            {ACTIVE_POOL_CHARS.map((c) => {
              const total = getPoolCopies(c.cost);
              const rem = poolRemaining[c.id] ?? total;
              const pct = Math.max(0, Math.min(100, (rem / total) * 100));
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onInspectChar(c.id, 1)}
                  title={`${c.name}（${c.cost}费） · 卡池剩余 ${rem}/${total} · 点击预览`}
                  className="group relative aspect-square p-[1.5px] rounded-[6px] transition-transform hover:-translate-y-0.5 hover:scale-105 cursor-pointer shadow-md"
                  style={{ background: getCostFrameGrad(c.cost) }}
                >
                  <div className="relative w-full h-full rounded-[4.5px] overflow-hidden bg-[#141820]">
                    <SquarePortrait artKey={c.id} alt={c.name} className="w-full h-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-transparent to-black/15" />
                    {/* 剩余张数（清晰 ≥12px） */}
                    <span className="absolute bottom-[3px] right-1 font-num text-xs font-bold text-[#faf6ec] leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                      {rem}
                    </span>
                    {/* 底部角色色库存细线 */}
                    <div className="absolute inset-x-0 bottom-0 h-[2.5px] bg-black/75">
                      <div
                        className="h-full transition-all duration-200"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: c.cardTheme?.accent ?? '#c6cfd9',
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};

export interface InspectedTarget {
  charId: string;
  star: StarLevel;
  side: 'ally' | 'enemy';
  ownedUid?: number;
  ownedLocation?: 'board' | 'bench';
  growthStacks?: number;
  liveUnit?: CombatUnit;
}

interface RightHudProps {
  phase: GamePhase;
  inspected: InspectedTarget | null;
  allyStats: UnitStatSnapshot[];
  enemyStats: UnitStatSnapshot[];
  logs: RoundLogEntry[];
  onOpenFullPreview: (charId: string, star: StarLevel) => void;
  onQuickToggleDeploy: (uid: number) => void;
  onQuickSell: (uid: number) => void;
}

export const RightHud: React.FC<RightHudProps> = ({
  phase,
  inspected,
  allyStats,
  enemyStats,
  logs,
  onOpenFullPreview,
  onQuickToggleDeploy,
  onQuickSell,
}) => {
  const [tab, setTab] = useState<'stats' | 'unit'>('unit');
  const [metric, setMetric] = useState<'dmg' | 'taken' | 'heal'>('dmg');
  const [statSide, setStatSide] = useState<'ally' | 'enemy'>('ally');
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (phase === 'combat') setTab('stats');
  }, [phase]);

  useEffect(() => {
    if (phase === 'prep' && inspected) {
      setTab('unit');
      setCollapsed(false);
    }
  }, [phase, inspected?.charId, inspected?.star, inspected?.side, inspected?.ownedUid]);

  const showUnit = inspected !== null && (tab === 'unit' || (phase === 'prep' && allyStats.length === 0));
  const list = statSide === 'ally' ? allyStats : enemyStats;
  const maxVal = Math.max(
    1,
    ...list.map((s) => (metric === 'dmg' ? s.dmgTotal : metric === 'taken' ? s.dmgTaken : s.healingDone)),
  );

  if (collapsed) {
    return (
      <aside className="pointer-events-auto flex flex-col items-end select-none">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="orb-btn px-3.5 py-1.5 text-xs font-serif-display font-bold text-[#f3e6c8]"
        >
          ‹ 展开战报
        </button>
      </aside>
    );
  }

  return (
    <aside className="pointer-events-auto w-[228px] flex flex-col gap-2 select-none">
      {/* 悬浮圆弧胶囊标签切换 */}
      <div className="flex items-center justify-end gap-1.5">
        <div className="inline-flex items-center p-0.5 rounded-full bg-[#0d1118]/85 border border-[#d4b67a]/38 backdrop-blur-md shadow-lg">
          <button
            type="button"
            onClick={() => setTab('unit')}
            className={`px-3 py-1 rounded-full text-xs font-serif-display font-bold transition-all cursor-pointer ${
              showUnit
                ? 'bg-gradient-to-b from-[#e4ecf5]/28 to-[#9fb0c4]/18 text-[#f7fafe] shadow-inner'
                : 'text-[#a29d93] hover:text-[#eeeae0]'
            }`}
          >
            检视
          </button>
          <button
            type="button"
            onClick={() => setTab('stats')}
            className={`px-3 py-1 rounded-full text-xs font-serif-display font-bold transition-all cursor-pointer ${
              !showUnit
                ? 'bg-gradient-to-b from-[#f0ca75]/32 to-[#a67824]/22 text-[#fff3d1] shadow-inner'
                : 'text-[#a29d93] hover:text-[#eeeae0]'
            }`}
          >
            战绩
          </button>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          title="收起右侧面板"
          className="orb-btn w-7 h-7 text-xs text-[#cbc5b8] hover:text-white"
        >
          ›
        </button>
      </div>

      {showUnit && inspected ? (
        <QuickUnitCard
          phase={phase}
          inspected={inspected}
          onOpenFullPreview={onOpenFullPreview}
          onQuickToggleDeploy={onQuickToggleDeploy}
          onQuickSell={onQuickSell}
        />
      ) : (
        /* 无死板方框的流线型悬浮战绩带（类云顶右侧飘浮输出表） */
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-2 py-1 rounded-full bg-[#0d1017]/75 border border-white/10 backdrop-blur-sm text-xs">
            <div className="flex items-center gap-0.5">
              {(
                [
                  ['dmg', '输出'],
                  ['taken', '承伤'],
                  ['heal', '治疗'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMetric(k)}
                  className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                    metric === k
                      ? 'bg-[#d9b262]/30 text-[#fff3d4] font-semibold'
                      : 'text-[#9e998f] hover:text-[#e6e2d8]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStatSide(statSide === 'ally' ? 'enemy' : 'ally')}
              className={`px-2 py-0.5 rounded-full font-semibold cursor-pointer transition-colors ${
                statSide === 'ally'
                  ? 'text-[#8cf0c8] bg-[#1e4d3b]/55'
                  : 'text-[#ffaab4] bg-[#4f1e26]/55'
              }`}
            >
              {statSide === 'ally' ? '己方' : '敌方'}
            </button>
          </div>

          {list.length === 0 ? (
            <div className="ribbon-right px-3 py-5 text-center text-xs text-[#a5a096]">
              {phase === 'prep' ? '开战后实时记录输出、承伤与治疗' : '暂无战绩'}
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[265px] overflow-y-auto custom-scroll pr-0.5">
              {list.map((s) => {
                const def = CHARACTER_MAP.get(s.charId);
                const val = metric === 'dmg' ? s.dmgTotal : metric === 'taken' ? s.dmgTaken : s.healingDone;
                const physW = metric === 'dmg' ? (s.dmgPhysical / maxVal) * 100 : 0;
                const magW = metric === 'dmg' ? (s.dmgMagic / maxVal) * 100 : 0;
                const singleW = (val / maxVal) * 100;
                return (
                  <div
                    key={s.sourceUid}
                    className={`ribbon-right px-2.5 py-1.5 flex items-center gap-2 transition-opacity ${
                      !s.alive ? 'opacity-58' : ''
                    }`}
                  >
                    <div
                      className="w-8 h-8 p-[1.5px] rounded-[5px] shrink-0 shadow"
                      style={{ background: getCostFrameGrad(def?.cost ?? 1) }}
                    >
                      <SquarePortrait artKey={s.charId} alt={s.name} className="w-full h-full rounded-[3.5px]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs mb-0.5 leading-none">
                        <span className="text-[#f2eee4] truncate">
                          {s.name} <span className="text-[#e8c980] font-num">{s.star}★</span>
                        </span>
                        <span className="font-num font-bold text-[#faf6ec] ml-1">
                          {Math.round(val)}
                        </span>
                      </div>
                      <div className="h-[6px] rounded-full bg-black/65 overflow-hidden flex">
                        {metric === 'dmg' ? (
                          <>
                            <div
                              className="h-full transition-all duration-150"
                              style={{ width: `${physW}%`, background: 'linear-gradient(90deg, #c97b2c, #f5b95e)' }}
                            />
                            <div
                              className="h-full transition-all duration-150"
                              style={{ width: `${magW}%`, background: 'linear-gradient(90deg, #2ca6b8, #72f5ee)' }}
                            />
                          </>
                        ) : metric === 'taken' ? (
                          <div
                            className="h-full transition-all duration-150"
                            style={{ width: `${singleW}%`, background: 'linear-gradient(90deg, #9e3d48, #e87885)' }}
                          />
                        ) : (
                          <div
                            className="h-full transition-all duration-150"
                            style={{ width: `${singleW}%`, background: 'linear-gradient(90deg, #2b9c6e, #66f0b8)' }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {metric === 'dmg' && list.length > 0 && (
            <div className="flex items-center justify-end gap-3 px-2 text-xs text-[#bdb8ae] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#f0ac54]" />物理
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#62e8f0]" />魔法
              </span>
            </div>
          )}

          {logs.length > 0 && (
            <div className="mt-1 space-y-1 px-2 py-1.5 rounded-md bg-gradient-to-l from-[#0b0e14]/82 to-[#0b0e14]/35 backdrop-blur-xs">
              {logs.slice(0, 3).map((lg) => (
                <div key={lg.id} className="text-xs leading-snug text-[#d6d1c7] truncate" title={lg.text}>
                  <span className="text-[#948f85] font-num mr-1.5">{lg.time.toFixed(1)}s</span>
                  <span
                    className={
                      lg.tone === 'heal'
                        ? 'text-[#8cf0c8]'
                        : lg.tone === 'skill'
                          ? 'text-[#f7d88c]'
                          : ''
                    }
                  >
                    {lg.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};

const QuickUnitCard: React.FC<{
  phase: GamePhase;
  inspected: InspectedTarget;
  onOpenFullPreview: (charId: string, star: StarLevel) => void;
  onQuickToggleDeploy: (uid: number) => void;
  onQuickSell: (uid: number) => void;
}> = ({ phase, inspected, onOpenFullPreview, onQuickToggleDeploy, onQuickSell }) => {
  const def = CHARACTER_MAP.get(inspected.charId);
  if (!def) return null;
  const theme = def.cardTheme;
  const live = inspected.liveUnit;
  const scaled = scaleStats(def.stats1, inspected.star);

  // 天师「万分日进」备战期也同步反映已叠层数的真实血/攻
  const stacks =
    def.id === 'tianshi'
      ? Math.max(0, Math.min(10, live ? live.tianshiStacks : (inspected.growthStacks ?? 0)))
      : 0;
  const growthMult = def.id === 'tianshi' ? 1 + 0.025 * stacks : 1;
  const previewMaxHp = Math.round(scaled.hp * growthMult);
  const previewAtk = Math.round(scaled.atk * growthMult);

  const hp = live ? Math.round(live.hp) : previewMaxHp;
  const maxHp = live ? Math.round(live.maxHp) : previewMaxHp;
  const atk = live ? Math.round(live.atk) : previewAtk;
  const armor = live ? Math.round(live.armor) : scaled.armor;
  const mr = live ? Math.round(live.mr) : scaled.mr;
  const asVal = live ? (def.id === 'throne' ? 0.5 : live.as) : scaled.as;
  const msVal = live ? live.ms : scaled.ms;
  const rangeLabel =
    def.id === 'throne'
      ? live
        ? live.throneNextMode === 'punch'
          ? '1格(拳)'
          : '3格(炮)'
        : '1/3格'
      : live?.yutuRaging
        ? '1格(怒)'
        : `${live ? live.range : scaled.range}格`;

  const artKey = live?.isClone
    ? 'wukong_clone'
    : live?.yutuRaging
      ? 'yutu_rage'
      : def.id;

  const canOperateOwned =
    inspected.ownedUid !== undefined &&
    (phase === 'prep' || inspected.ownedLocation === 'bench');
  const sellPrice = getSellValue(def.cost, inspected.star);
  const accent = theme?.accent ?? '#c6cfd9';

  return (
    <div
      className="glass-scroll p-3 space-y-2.5 overflow-hidden"
      style={{
        borderTopColor: `${accent}bb`,
        backgroundImage: `radial-gradient(120% 45% at 50% 0%, ${accent}24 0%, rgba(14,17,24,0) 75%)`,
      }}
    >
      {/* 头像 + 名称 */}
      <div className="flex items-center gap-2.5">
        <div
          className="w-13 h-13 p-[2px] rounded-[7px] shrink-0 shadow-lg"
          style={{
            background: live?.assimilated
              ? 'linear-gradient(140deg, #f0e2ff, #b58cf2, #5b3c8c)'
              : getCostFrameGrad(def.cost),
          }}
        >
          <SquarePortrait artKey={artKey} alt={def.name} className="w-full h-full rounded-[5px]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            {!live?.isClone && <StarGems star={inspected.star} size={10} />}
            <span
              className={`text-xs font-semibold ${
                live?.assimilated
                  ? 'text-[#dcc4ff]'
                  : inspected.side === 'ally'
                    ? 'text-[#7ee8be]'
                    : 'text-[#f5909b]'
              }`}
            >
              {live?.assimilated ? '同化分身' : inspected.side === 'ally' ? '己方' : '敌方'}
            </span>
          </div>
          <div className="font-serif-display text-base font-bold text-[#faf6ec] truncate leading-tight">
            {live?.isClone ? '小悟空' : live?.yutuRaging ? '御兔 · 狂暴' : def.name}
          </div>
          <div className="text-xs text-[#b8b3a8] truncate">{def.origin}</div>
        </div>
      </div>

      {/* 生命与专属资源槽 */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-[#94e3be] inline-flex items-center gap-1">
            <IconStat kind="hp" size={12} /> 生命
          </span>
          <span className="font-num text-[#f5f1e8] font-semibold">
            {hp} / {maxHp}
          </span>
        </div>
        <div className="h-2 rounded-full bg-black/65 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100))}%`,
              background:
                inspected.side === 'ally'
                  ? 'linear-gradient(90deg, #279969, #54e3a8)'
                  : 'linear-gradient(90deg, #ad3241, #eb6372)',
            }}
          />
        </div>

        {def.id === 'throne' ? (
          <div className="grid grid-cols-2 gap-1.5 text-xs pt-0.5">
            <div
              className={`py-0.5 text-center rounded-full border transition-colors ${
                !live || live.throneNextMode === 'punch'
                  ? 'border-[#dce8f7] bg-[#c6d6ea]/22 text-[#f5f9fd] font-semibold'
                  : 'border-white/10 bg-black/30 text-[#888f9a]'
              }`}
            >
              拳 1格 · {Math.round(maxHp * 0.06)}
            </div>
            <div
              className={`py-0.5 text-center rounded-full border transition-colors ${
                live?.throneNextMode === 'cannon'
                  ? 'border-[#ffe28a] bg-[#ffcf5c]/24 text-[#fff4c7] font-semibold'
                  : 'border-white/10 bg-black/30 text-[#888f9a]'
              }`}
            >
              炮 3格 · {Math.round(maxHp * 0.08)}
            </div>
          </div>
        ) : live?.yutuRaging ? (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#ff9c8a] font-semibold">
              <span>狂暴 ×{live.yutuRageMult.toFixed(2)}</span>
              <span className="font-num">{Math.max(0, live.yutuRageTimer).toFixed(1)}s</span>
            </div>
            <div className="h-1.5 rounded-full bg-black/65 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(0, Math.min(100, (live.yutuRageTimer / Math.max(0.01, live.yutuRageDuration)) * 100))}%`,
                  background: 'linear-gradient(90deg, #ff4545, #ffcc5c)',
                }}
              />
            </div>
          </div>
        ) : !live?.isClone && (live ? live.manaMax > 0 : scaled.mana > 0) ? (
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-[#88d0f7] inline-flex items-center gap-1">
                <IconStat kind="mana" size={11} /> 法力
              </span>
              <span className="font-num text-[#e0ecfa]">
                {live ? Math.round(live.mana) : 0} / {scaled.mana}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-black/65 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${live ? Math.min(100, (live.mana / scaled.mana) * 100) : 0}%`,
                  backgroundColor: theme?.barColor ?? '#4c96e8',
                }}
              />
            </div>
          </div>
        ) : null}

        {/* 天师「万分日进」成长层数专属进度条 */}
        {def.id === 'tianshi' && (
          <div className="pt-0.5 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#d6beff] font-medium">万分日进</span>
              <span className="font-num text-[#ffe396] font-semibold">
                {stacks}/10 (+{(stacks * 2.5).toFixed(stacks % 2 === 0 ? 0 : 1)}%)
              </span>
            </div>
            <div className="flex gap-[2px] h-1.5">
              {Array.from({ length: 10 }).map((_, idx) => (
                <span
                  key={idx}
                  className="flex-1 rounded-full"
                  style={{
                    backgroundColor:
                      idx < stacks ? (stacks >= 10 ? '#ffe082' : '#b894f5') : 'rgba(255,255,255,0.1)',
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* 盘古霸体免控倒计时提示 */}
        {live && live.ccImmuneTimer > 0 && (
          <div className="flex items-center justify-between text-xs text-[#8ff5de] font-semibold pt-0.5">
            <span>开天免控霸体</span>
            <span className="font-num">{live.ccImmuneTimer.toFixed(1)}s</span>
          </div>
        )}
      </div>

      {/* 6 项精炼属性（无硬边框柔和底衬） */}
      <div className="grid grid-cols-2 gap-1 text-xs">
        {(
          [
            ['atk', '攻击', def.id === 'throne' ? '按血量' : `${atk}`, 'text-[#f5c97e]'],
            ['range', '射程', rangeLabel, 'text-[#e0e8f2]'],
            ['armor', '护甲', `${armor}`, 'text-[#ebe6dc]'],
            ['mr', '魔抗', `${mr}`, 'text-[#ebe6dc]'],
            ['as', '攻速', asVal.toFixed(2), 'text-[#ebe6dc]'],
            ['ms', '移速', msVal.toFixed(1), 'text-[#ebe6dc]'],
          ] as const
        ).map(([kind, label, val, col]) => (
          <div key={kind} className="rounded bg-black/32 px-2 py-1 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[#a8a399]">
              <IconStat kind={kind} size={11} />
              {label}
            </span>
            <span className={`font-num font-semibold ${col}`}>{val}</span>
          </div>
        ))}
      </div>

      {/* 技能摘要 */}
      {def.skillName && !live?.isClone && (
        <div className="pt-1 border-t border-white/10">
          <div className="text-xs font-serif-display font-bold text-[#f5d88e] truncate">
            {def.skillName}
          </div>
          {def.skillTierLines && (
            <div className="text-xs text-[#d2cec5] mt-0.5 leading-snug">
              {def.skillTierLines[inspected.star - 1]}
            </div>
          )}
        </div>
      )}

      {/* 快捷操作（仅己方棋子） */}
      {canOperateOwned && inspected.ownedUid !== undefined && (
        <div className="grid grid-cols-2 gap-1.5">
          {phase === 'prep' && (
            <button
              type="button"
              onClick={() => onQuickToggleDeploy(inspected.ownedUid!)}
              className="py-1 rounded-full text-xs font-semibold border border-[#d6ba7d]/48 bg-[#282216]/85 hover:bg-[#3a311e] text-[#f7e3b2] transition-colors cursor-pointer"
            >
              {inspected.ownedLocation === 'board' ? '撤回 [W]' : '上阵 [W]'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onQuickSell(inspected.ownedUid!)}
            className={`${phase !== 'prep' ? 'col-span-2' : ''} py-1 rounded-full text-xs font-semibold border border-[#de7d88]/52 bg-[#3a1a20]/85 hover:bg-[#522129] text-[#ffd6da] transition-colors cursor-pointer`}
          >
            出售 +{sellPrice} [E]
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => onOpenFullPreview(def.id, inspected.star)}
        className="sheen-btn w-full py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/18 border border-[#dce4ee]/45 text-[#f4f7fb] transition-colors cursor-pointer"
      >
        展开典藏牌面与演武
      </button>
    </div>
  );
};
