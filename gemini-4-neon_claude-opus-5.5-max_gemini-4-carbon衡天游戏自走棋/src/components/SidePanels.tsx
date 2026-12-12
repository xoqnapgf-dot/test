import React, { useEffect, useState } from 'react';
import { CHARACTER_MAP, ONE_COST_CHARACTERS, calcDamageReductionPct, getIzanagiSkill, getThroneCannonRaw, getThronePunchRaw, getWukongSlamRaw, getYutuRageParams, scaleStats } from '../data/characters';
import { MAX_INTEREST, calcInterest, calcSellValue, calcStreakBonus } from '../data/economy';
import { AiState, CharacterDef, CombatLogEntry, CombatUnit, EnemyPlacement, GameMode, GamePhase, RosterUnit, StarLevel, UnitCombatStat } from '../types/game';
import { StarPips } from './BenchAndShop';
import { HeadThumb } from './HeadThumb';
import { BoltIcon, BootIcon, CoinIcon, EyeIcon, HeartIcon, ShieldIcon, SwordIcon, TargetIcon, WardIcon } from './Icons';

export const LeftPanel: React.FC<{
  mode: GameMode;
  gold: number;
  baseIncome: number;
  streak: number;
  roster: RosterUnit[];
  ai?: AiState | null;
  onPreviewChar: (c: CharacterDef, star?: StarLevel) => void;
}> = ({ mode, gold, baseIncome, streak, roster, ai, onPreviewChar }) => {
  const interest = calcInterest(gold);
  const sb = calcStreakBonus(streak);
  return (
    <aside className="w-[204px] shrink-0 p-2.5 flex flex-col gap-2.5 select-none bg-[#0a0f16]/80 border-r border-white/[0.06] z-10 overflow-y-auto custom-scroll">
      <section className="hx-plate hx-plate-bronze p-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="hx-label">利息钱串</span>
          <span className="text-[11px] font-bold text-[#ffd278] tabular-nums">+{interest}/{MAX_INTEREST}</span>
        </div>
        <div className="flex items-end justify-between px-0.5">
          {Array.from({ length: MAX_INTEREST }, (_, i) => {
            const lit = i < interest;
            return (
              <div key={i} className="flex flex-col items-center gap-0.5" title={`存满 ${(i + 1) * 10} 金 +${i + 1} 利息`}>
                <div className={`transition duration-300 ${lit ? 'drop-shadow-[0_0_6px_rgba(242,188,78,0.8)]' : 'grayscale opacity-30'}`}>
                  <CoinIcon size={24} />
                </div>
                <span className={`text-[9px] tabular-nums ${lit ? 'text-[#ffd985]' : 'text-[#516070]'}`}>{(i + 1) * 10}</span>
              </div>
            );
          })}
        </div>
        {mode !== 'sandbox' && (
          <div className="mt-2 pt-2 border-t border-white/[0.07] space-y-1 text-[11px] tabular-nums">
            {[
              ['基础收入', baseIncome],
              ['存款利息', interest],
              [streak >= 0 ? '连胜奖励' : '连败奖励', sb],
            ].map(([k, v]) => (
              <div key={k as string} className="flex justify-between text-[#8fa1b3]">
                <span>{k}</span>
                <span className={(v as number) > 0 ? 'text-[#ffe0a0]' : 'text-[#56677a]'}>+{v}</span>
              </div>
            ))}
            <div className="flex justify-between items-center font-bold text-[#ffe29a] pt-0.5">
              <span>下回合至少</span>
              <span className="flex items-center gap-1">
                <CoinIcon size={12} />+{baseIncome + interest + sb}
              </span>
            </div>
          </div>
        )}
      </section>

      {mode === 'versus' && ai && (
        <section className="hx-plate hx-plate-cinnabar p-2.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="hx-label">对手情报</span>
            <span className="text-[10px] text-[#f0a49c]">{ai.difficulty === 'hard' ? '困难' : ai.difficulty === 'normal' ? '普通' : '简单'}</span>
          </div>
          <div className="font-serif text-[14px] font-bold text-[#ffd8d2]">{ai.name}</div>
          <div className="grid grid-cols-3 gap-1 mt-1.5 text-[10.5px] tabular-nums text-center">
            <span className="rounded bg-black/30 py-0.5 text-[#ff9a90]">♥ {ai.hp}</span>
            <span className="rounded bg-black/30 py-0.5 text-[#cfe2f5]">Lv.{ai.level}</span>
            <span className="rounded bg-black/30 py-0.5 text-[#ffe29a]">{ai.gold}金</span>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {ai.roster.filter((u) => u.location === 'board').map((u) => (
              <div key={u.uid} className="relative rounded-[4px] overflow-hidden shadow-[0_0_0_1px_rgba(240,120,110,0.5)]" title={`${u.star}★ ${CHARACTER_MAP[u.charId].name}`}>
                <HeadThumb charId={u.charId} px={26} />
                <span className="absolute bottom-0 inset-x-0 text-center text-[8px] leading-[10px] bg-black/60 text-[#ffd970]">{u.star}★</span>
              </div>
            ))}
          </div>
          {ai.lastActions.length > 0 && <div className="mt-1.5 text-[10px] text-[#a99090] leading-snug">{ai.lastActions.join(' · ')}</div>}
        </section>
      )}

      <section className="hx-plate p-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="hx-label">一费四将</span>
          <span className="text-[10px] text-[#6f8296]">点击 / 右键卡牌详览</span>
        </div>
        <div className="space-y-1.5">
          {ONE_COST_CHARACTERS.map((c) => {
            const owned = roster.filter((u) => u.charId === c.id);
            const best = owned.reduce<StarLevel>((m, u) => (u.star > m ? u.star : m), 1);
            const onBoard = owned.filter((u) => u.location === 'board').length;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onPreviewChar(c, owned.length ? best : 1)}
                className={`relative w-full flex items-center gap-2 pl-2 p-1 pr-1.5 text-left transition cursor-pointer overflow-hidden ${owned.length ? 'bg-[#172231] shadow-[inset_0_0_0_1px_rgba(205,218,232,0.18)]' : 'bg-transparent opacity-68 hover:opacity-100'} hover:bg-[#1e2c3f]`}
              >
                <span className="absolute inset-y-0 left-0 w-[2.5px] transition-opacity" style={{ background: c.theme.accent, opacity: owned.length ? 1 : 0.35 }} />
                <div className="rounded-[4px] overflow-hidden shrink-0" style={{ boxShadow: `0 0 0 1px ${c.theme.innerBorder}` }}>
                  <HeadThumb charId={c.id} px={30} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-serif text-[12.5px] font-bold text-[#eaf0f6] leading-tight">{c.name}</div>
                  <div className="text-[10px] text-[#7d90a3] truncate">{c.theme.roleTag}</div>
                </div>
                {owned.length > 0 && (
                  <div className="flex flex-col items-end gap-0.5">
                    <StarPips star={best} size={6} />
                    <span className="text-[9px] text-[#8fa1b3]">{onBoard ? `场上${onBoard}` : '备战'}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>


    </aside>
  );
};

interface RightProps {
  mode: GameMode;
  phase: GamePhase;
  stats: UnitCombatStat[];
  logs: CombatLogEntry[];
  selectedCombatUnit: CombatUnit | null;
  selectedRosterUnit: RosterUnit | null;
  selectedEnemy: { index: number; unit: EnemyPlacement } | null;
  onOpenPreview: (c: CharacterDef, star: StarLevel) => void;
  onSellUnit: (uid: string) => void;
  onToggleDeploy: (uid: string) => void;
  onSandboxSpawn: (team: 'player' | 'enemy', charId: string, star: StarLevel) => void;
  onSandboxClearEnemies: () => void;
  onSandboxAddGold: () => void;
  onSandboxMaxLevel: () => void;
  onSandboxPreset: (p: 'wukong3' | 'yutu3' | 'all4') => void;
}

export const RightPanel: React.FC<RightProps> = (p) => {
  const [tab, setTab] = useState<'inspect' | 'damage' | 'log' | 'sandbox'>(p.mode === 'sandbox' ? 'sandbox' : 'inspect');
  const [metric, setMetric] = useState<'damage' | 'heal' | 'taken'>('damage');
  const [sbStar, setSbStar] = useState<StarLevel>(3);
  const [sbTeam, setSbTeam] = useState<'player' | 'enemy'>('player');
  useEffect(() => {
    setTab(p.mode === 'sandbox' ? 'sandbox' : 'inspect');
  }, [p.mode]);
  const eff = tab === 'sandbox' && p.mode !== 'sandbox' ? 'inspect' : tab;
  const val = (s: UnitCombatStat) => (metric === 'heal' ? s.healingDone : metric === 'taken' ? s.damageTaken : s.damageDealt);
  const mine = p.stats.filter((s) => s.team === 'player').sort((a, b) => val(b) - val(a));
  const theirs = p.stats.filter((s) => s.team === 'enemy').sort((a, b) => val(b) - val(a));
  const maxV = Math.max(1, ...p.stats.map(val));
  const cid = p.selectedCombatUnit?.charId ?? p.selectedRosterUnit?.charId ?? p.selectedEnemy?.unit.charId ?? null;
  const def = cid ? CHARACTER_MAP[cid] : null;
  const star: StarLevel = p.selectedCombatUnit?.star ?? p.selectedRosterUnit?.star ?? p.selectedEnemy?.unit.star ?? 1;
  const tabs = [
    ['inspect', '检视'],
    ['damage', '统计'],
    ['log', '战报'],
    ...(p.mode === 'sandbox' ? [['sandbox', '演武']] : []),
  ] as Array<[typeof tab, string]>;

  const Bars = ({ list, enemy }: { list: UnitCombatStat[]; enemy?: boolean }) => (
    <div className="space-y-1">
      {list.map((s) => {
        const v = val(s);
        return (
          <div key={s.id} className={`flex items-center gap-1.5 ${s.alive ? '' : 'opacity-45'}`}>
            <div className="rounded-[3px] overflow-hidden shrink-0" style={{ boxShadow: `0 0 0 1px ${enemy ? 'rgba(240,120,110,0.6)' : 'rgba(95,224,160,0.5)'}` }}>
              <HeadThumb charId={s.charId} px={20} alt={s.isClone} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between text-[10.5px] leading-tight">
                <span className="text-[#dce6f0] truncate">{s.isClone ? '小悟空' : `${s.star}★${s.name}`}</span>
                <span className="font-bold tabular-nums text-[#eef4fa]">{v}</span>
              </div>
              <div className="h-[5px] bg-black/50 flex overflow-hidden">
                {metric === 'damage' ? (
                  <>
                    <div className="bg-[#e88948]" style={{ width: `${(s.physicalDealt / maxV) * 100}%` }} />
                    <div className="bg-[#52c7e0]" style={{ width: `${(s.magicDealt / maxV) * 100}%` }} />
                  </>
                ) : (
                  <div className={metric === 'heal' ? 'bg-[#4fd698]' : 'bg-[#d96262]'} style={{ width: `${(v / maxV) * 100}%` }} />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <aside className="w-[244px] shrink-0 p-2.5 flex flex-col gap-2 select-none bg-[#0a0f16]/80 border-l border-white/[0.06] z-10 overflow-hidden">
      <div className="hx-seg w-full">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" data-active={eff === id} onClick={() => setTab(id)} className="flex-1">
            {label}
          </button>
        ))}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto custom-scroll pr-0.5">
        {eff === 'inspect' &&
          (def ? (
            <Inspector def={def} star={star} cu={p.selectedCombatUnit} ru={p.selectedRosterUnit} enemy={p.selectedCombatUnit ? p.selectedCombatUnit.team === 'enemy' : !!p.selectedEnemy && !p.selectedRosterUnit} phase={p.phase} onPreview={() => p.onOpenPreview(def, star)} onSell={p.selectedRosterUnit ? () => p.onSellUnit(p.selectedRosterUnit!.uid) : undefined} onDeploy={p.selectedRosterUnit && p.phase === 'prep' ? () => p.onToggleDeploy(p.selectedRosterUnit!.uid) : undefined} />
          ) : (
            <div className="h-full grid place-items-center text-center px-4 text-xs text-[#6f8296]">
              <div className="space-y-2">
                <svg width="46" height="46" viewBox="0 0 46 46" className="mx-auto opacity-40">
                  <rect x="9" y="9" width="28" height="28" rx="5" fill="none" stroke="#cdd8e4" strokeDasharray="4 3" />
                  <rect x="17" y="17" width="12" height="12" rx="2" fill="#cdd8e4" fillOpacity="0.3" />
                </svg>
                <div>点选战场或备战席上的棋子</div>
                <div className="text-[10.5px] text-[#55677a]">查看实时属性、技能与方形射程</div>
              </div>
            </div>
          ))}
        {eff === 'damage' && (
          <div className="space-y-2.5">
            <div className="hx-seg w-full">
              {(['damage', 'heal', 'taken'] as const).map((m) => (
                <button key={m} type="button" data-active={metric === m} onClick={() => setMetric(m)} className="flex-1 !text-[10.5px]">
                  {m === 'damage' ? '输出' : m === 'heal' ? '治疗' : '承伤'}
                </button>
              ))}
            </div>
            {mine.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#62758a]">开战后实时统计</div>
            ) : (
              <>
                <div className="text-[10px] font-bold text-[#5fe0a0] tracking-widest">己方</div>
                <Bars list={mine} />
                <div className="text-[10px] font-bold text-[#ff8a80] tracking-widest pt-1">敌方</div>
                <Bars list={theirs} enemy />
                {metric === 'damage' && (
                  <div className="flex justify-end gap-3 text-[10px] text-[#7d90a3]">
                    <span className="flex items-center gap-1">
                      <i className="w-2 h-2 bg-[#e88948]" />物理
                    </span>
                    <span className="flex items-center gap-1">
                      <i className="w-2 h-2 bg-[#52c7e0]" />魔法
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        )}
        {eff === 'log' && (
          <div className="space-y-1">
            {p.logs.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#62758a]">暂无战报</div>
            ) : (
              p.logs.map((l) => (
                <div key={l.id} className="text-[11px] leading-snug pl-2 py-1 border-l-2" style={{ borderColor: l.kind === 'system' ? '#d2a96a' : l.kind === 'heal' ? '#5fd3b1' : l.kind === 'passive' ? '#ffd278' : l.team === 'player' ? '#5fe0a0' : '#ff7a70' }}>
                  <span className="text-[#5f7184] tabular-nums mr-1">{l.time.toFixed(1)}s</span>
                  <span className={l.kind === 'system' ? 'text-[#ffd985]' : l.team === 'player' ? 'text-[#dce6f0]' : 'text-[#f2b0aa]'}>{l.text}</span>
                </div>
              ))
            )}
          </div>
        )}
        {eff === 'sandbox' && (
          <div className="space-y-2.5 text-xs">
            <div className="hx-plate hx-plate-jade p-2.5 space-y-2">
              <span className="hx-label">资源</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={p.onSandboxAddGold} className="hx-btn hx-btn-ember h-7 text-[11px] font-bold">
                  +20 金币
                </button>
                <button type="button" onClick={p.onSandboxMaxLevel} className="hx-btn hx-btn-azure h-7 text-[11px] font-bold">
                  满级 Lv.9
                </button>
              </div>
            </div>
            <div className="hx-plate p-2.5 space-y-2">
              <span className="hx-label">放置一费棋子</span>
              <div className="hx-seg w-full">
                <button type="button" data-active={sbTeam === 'player'} onClick={() => setSbTeam('player')} className="flex-1">
                  己方
                </button>
                <button type="button" data-active={sbTeam === 'enemy'} onClick={() => setSbTeam('enemy')} className="flex-1">
                  敌方
                </button>
              </div>
              <div className="hx-seg w-full">
                {([1, 2, 3] as StarLevel[]).map((s) => (
                  <button key={s} type="button" data-active={sbStar === s} onClick={() => setSbStar(s)} className="flex-1">
                    {s}★
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ONE_COST_CHARACTERS.map((c) => (
                  <button key={c.id} type="button" disabled={p.phase !== 'prep'} onClick={() => p.onSandboxSpawn(sbTeam, c.id, sbStar)} className="flex items-center gap-1.5 p-1 rounded-md bg-black/30 shadow-[inset_0_0_0_1px_rgba(205,218,232,0.12)] hover:shadow-[inset_0_0_0_1px_rgba(230,240,250,0.5)] disabled:opacity-40 cursor-pointer transition">
                    <div className="rounded-[3px] overflow-hidden">
                      <HeadThumb charId={c.id} px={24} />
                    </div>
                    <span className="font-serif text-[11.5px] font-bold text-[#e6edf5]">{c.name}</span>
                  </button>
                ))}
              </div>
              <button type="button" disabled={p.phase !== 'prep'} onClick={p.onSandboxClearEnemies} className="hx-btn hx-btn-ghost w-full h-7 text-[11px] !text-[#f29e9e]">
                清空敌方
              </button>
            </div>
            <div className="hx-plate p-2.5 space-y-1.5">
              <span className="hx-label">技能测试场景</span>
              {(
                [
                  ['all4', '2★ 四将完整团战'],
                  ['wukong3', '3★ 孙悟空 · 毫毛分身'],
                  ['yutu3', '3★ 御兔 · 狂暴与后跳'],
                ] as const
              ).map(([k, label]) => (
                <button key={k} type="button" disabled={p.phase !== 'prep'} onClick={() => p.onSandboxPreset(k)} className="w-full text-left px-2 py-1.5 rounded bg-white/[0.04] hover:bg-white/[0.09] text-[11px] text-[#e6edf5] disabled:opacity-40 cursor-pointer">
                  ▸ {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

const Inspector: React.FC<{
  def: CharacterDef;
  star: StarLevel;
  cu: CombatUnit | null;
  ru: RosterUnit | null;
  enemy: boolean;
  phase: GamePhase;
  onPreview: () => void;
  onSell?: () => void;
  onDeploy?: () => void;
}> = ({ def, star, cu, ru, enemy, phase, onPreview, onSell, onDeploy }) => {
  const s = scaleStats(def.stats1, star);
  const clone = cu?.isClone ?? false;
  const rage = cu?.yutuForm === 'rage';
  const hp = cu ? cu.hp : s.hp;
  const maxHp = cu ? cu.maxHp : s.hp;
  const atk = cu ? cu.atk : s.atk;
  let line = '';
  if (def.id === 'wukong') line = clone ? '毫毛分身 · 1/10 基础数值，仅普攻' : `定海重砸 ${getWukongSlamRaw(star, atk)} 物理${star === 3 ? ' · 阵亡化 3 小猴' : ''}`;
  else if (def.id === 'throne') line = `拳(1格) ${getThronePunchRaw(maxHp, cu?.bonusAsPct ?? 0)} 物理 ⇄ 炮(3格) ${getThroneCannonRaw(maxHp, s.ap)} 魔法`;
  else if (def.id === 'izanagi') {
    const k = getIzanagiSkill(star, s.ap);
    line = `周围1格 ${k.magicDmg} 法伤 · 自身+1格最低血友军 +${k.heal}`;
  } else if (def.id === 'yutu') {
    const r = getYutuRageParams(star, cu ? cu.baseAtk : s.atk);
    line = `怒拳 ${r.punchRaw} · 数值×${r.rageMult.toFixed(2)} ${r.rageSec}秒 · 跳回4格`;
  }
  const stat = (icon: React.ReactNode, k: string, v: string | number) => (
    <div className="flex items-center justify-between px-2 py-1 rounded bg-black/25 shadow-[inset_0_0_0_1px_rgba(205,218,232,0.07)]">
      <span className="flex items-center gap-1 text-[#8fa1b3]">
        {icon}
        {k}
      </span>
      <span className="font-bold text-[#eef4fa]">{v}</span>
    </div>
  );
  return (
    <div className="space-y-2 hx-rise">
      <div className={`hx-plate p-2 overflow-hidden ${enemy ? 'hx-plate-cinnabar' : 'hx-plate-jade'}`}>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(circle at 18% 26%, ${def.theme.glow.replace(/[\d.]+\)$/, '0.24)')}, transparent 64%)` }}
        />
        <div className="relative flex items-center gap-2.5">
          <div className="p-[2px] rounded-[6px]" style={{ background: 'linear-gradient(145deg,#e6edf4,#b8c3d0 42%,#768292)' }}>
            <div className="rounded-[4px] overflow-hidden">
              <HeadThumb charId={def.id} px={52} alt={clone || rage} />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={`text-[9.5px] font-bold px-1 rounded-sm ${enemy ? 'bg-[#3a1717] text-[#ffa6a6]' : 'bg-[#123326] text-[#84f2c2]'}`}>{enemy ? '敌方' : '己方'}</span>
              {!clone && <StarPips star={star} size={8} />}
            </div>
            <div className="font-serif text-[16px] font-bold text-[#f2f6fa] leading-tight mt-0.5">{clone ? '小悟空' : rage ? '御兔 · 狂暴' : def.name}</div>
            <div className="text-[10px] text-[#7d90a3] truncate">{def.theme.roleTag}</div>
          </div>
        </div>
        <div className="mt-2 space-y-1">
          <div className="flex justify-between text-[10.5px] tabular-nums">
            <span className="text-[#8fa1b3]">生命</span>
            <span className="font-bold text-[#e6edf5]">
              {hp}/{maxHp}
            </span>
          </div>
          <div className="h-[7px] bg-black/50 overflow-hidden">
            <div className={`h-full transition-all ${enemy ? 'bg-gradient-to-r from-[#b8302e] to-[#ff7a72]' : 'bg-gradient-to-r from-[#23a061] to-[#6ff0a8]'}`} style={{ width: `${(hp / maxHp) * 100}%` }} />
          </div>
          {def.id === 'throne' ? (
            <div className="grid grid-cols-2 gap-1 text-[10px] font-bold text-center">
              <span className={`py-0.5 rounded-sm ${(cu?.throneNextMode ?? 'punch') === 'punch' ? 'bg-[#a8692c] text-white' : 'bg-white/5 text-[#7f8e9e]'}`}>下击 · 拳 1格</span>
              <span className={`py-0.5 rounded-sm ${cu?.throneNextMode === 'cannon' ? 'bg-[#a8302c] text-white' : 'bg-white/5 text-[#7f8e9e]'}`}>下击 · 炮 3格</span>
            </div>
          ) : rage && cu ? (
            <div className="h-[5px] bg-[#240d0b]">
              <div className="h-full bg-gradient-to-r from-[#e53935] to-[#ffb300]" style={{ width: `${(cu.yutuRageTimer / Math.max(0.1, cu.yutuRageMax)) * 100}%` }} />
            </div>
          ) : (cu ? cu.maxMana : s.mana) > 0 && !clone ? (
            <div className="h-[5px] bg-black/50">
              <div className="h-full" style={{ width: `${((cu?.mana ?? 0) / (cu?.maxMana ?? s.mana)) * 100}%`, background: `linear-gradient(90deg, ${def.theme.manaFill[0]}, ${def.theme.manaFill[1]})` }} />
            </div>
          ) : null}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1 text-[11px] tabular-nums">
        {stat(<SwordIcon size={11} className="text-[#f2a866]" />, '攻击', def.id === 'throne' ? '血量%' : atk)}
        {stat(<TargetIcon size={11} className="text-[#cfd9e4]" />, '射程', def.id === 'throne' && !cu ? '1/3' : `${cu ? cu.range : s.range}格`)}
        <div title={`物理减伤 ${calcDamageReductionPct(cu ? cu.armor : s.armor).toFixed(1)}%`}>
          {stat(<ShieldIcon size={11} className="text-[#d9b87c]" />, '护甲', cu ? cu.armor : s.armor)}
        </div>
        <div title={`魔法减伤 ${calcDamageReductionPct(cu ? cu.mr : s.mr).toFixed(1)}%`}>
          {stat(<WardIcon size={11} className="text-[#a59ef5]" />, '魔抗', cu ? cu.mr : s.mr)}
        </div>
        {stat(<BoltIcon size={11} className="text-[#f5d066]" />, '攻速', `${(cu ? cu.as : s.as).toFixed(2)}`)}
        {stat(<BootIcon size={11} className="text-[#8ad4e8]" />, '移速', `${(cu ? cu.ms : s.ms).toFixed(1)}`)}
      </div>
      <div className="rounded px-2.5 py-2 bg-black/25 shadow-[inset_0_0_0_1px_rgba(205,218,232,0.07)] text-[11px]">
        <div className="font-bold leading-snug" style={{ color: def.theme.accentBright }}>
          {def.skillName}
        </div>
        <div className="text-[#cfd9e4] leading-snug mt-0.5">{line}</div>
      </div>
      <button type="button" onClick={onPreview} className="hx-btn hx-btn-ghost w-full h-8 text-xs font-bold">
        <EyeIcon size={13} />
        精修预览
      </button>
      {ru && (
        <div className="grid grid-cols-2 gap-1.5">
          {onDeploy && phase === 'prep' && (
            <button type="button" onClick={onDeploy} className="hx-btn hx-btn-ghost h-8 text-[11px] font-bold">
              {ru.location === 'board' ? '撤回' : '上阵'}
              <span className="hx-kbd">W</span>
            </button>
          )}
          {onSell && (
            <button type="button" onClick={onSell} className={`hx-btn hx-btn-ember h-8 text-[11px] font-bold ${onDeploy && phase === 'prep' ? '' : 'col-span-2'}`}>
              <CoinIcon size={12} />+{calcSellValue(def.cost, star)}
              <span className="hx-kbd">E</span>
            </button>
          )}
        </div>
      )}
      {cu && (
        <div className="flex justify-between text-[10.5px] tabular-nums text-[#8fa1b3] px-1">
          <span>
            输出 <b className="text-[#f2b880]">{cu.damageDealt}</b>
          </span>
          <span className="flex items-center gap-0.5">
            <HeartIcon size={10} className="text-[#56d692]" />
            <b className="text-[#7ef2c2]">{cu.healingDone}</b>
          </span>
          <span>
            击杀 <b className="text-[#eef4fa]">{cu.kills}</b>
          </span>
        </div>
      )}
    </div>
  );
};
