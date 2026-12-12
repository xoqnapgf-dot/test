import React, { useEffect, useRef, useState } from 'react';
import { AiDifficulty, GameMode, GamePhase } from '../types/game';
import {
  AbyssIcon,
  BookIcon,
  ChevronDownIcon,
  ExitDoorIcon,
  FlameIcon,
  HeartIcon,
  HomeIcon,
  MenuIcon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
  SandboxIcon,
  SoundIcon,
  SwordIcon,
  TowerIcon,
  VersusIcon,
} from './Icons';

interface TopBarProps {
  mode: GameMode;
  aiDifficulty: AiDifficulty;
  phase: GamePhase;
  stageLabel: string;
  title: string;
  playerHp: number;
  aiHp?: number;
  aiName?: string;
  streak: number;
  campaignIndex: number;
  campaignTotal: number;
  endlessBest: number;
  prepTimer: number;
  prepAutoTimer: boolean;
  onTogglePrepTimer: () => void;
  combatElapsed: number;
  overtime: boolean;
  speed: 1 | 2 | 3;
  onChangeSpeed: (s: 1 | 2 | 3) => void;
  paused: boolean;
  onTogglePause: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onStartCombat: () => void;
  onOpenCodex: () => void;
  onOpenMenu: () => void;
  onSwitchMode: (mode: GameMode, difficulty?: AiDifficulty) => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  canStartCombat: boolean;
}

const MODE_META: Record<GameMode, { label: string; sub: string; icon: React.ReactNode; color: string; pill: string }> = {
  campaign: {
    label: '闯关',
    sub: '15 关手工试炼',
    icon: <TowerIcon size={14} />,
    color: '#d2a96a',
    pill: 'text-[#f0dbb0] border-[#d2a96a]/55 bg-[#2a2012]/88 hover:border-[#f0ca82]',
  },
  versus: {
    label: '人机对战',
    sub: '共享卡池运营',
    icon: <VersusIcon size={14} />,
    color: '#e2615a',
    pill: 'text-[#ffc7c0] border-[#e2615a]/55 bg-[#2d1616]/88 hover:border-[#ff8e86]',
  },
  endless: {
    label: '无尽深渊',
    sub: '无限递增层数',
    icon: <AbyssIcon size={14} />,
    color: '#9a86ff',
    pill: 'text-[#d2c4ff] border-[#9a86ff]/55 bg-[#1d1730]/88 hover:border-[#bfb0ff]',
  },
  sandbox: {
    label: '自由演武',
    sub: '任意布阵测试',
    icon: <SandboxIcon size={14} />,
    color: '#5fd3b1',
    pill: 'text-[#b0f2de] border-[#5fd3b1]/55 bg-[#112620]/88 hover:border-[#84f5d3]',
  },
};

const HpGauge: React.FC<{ value: number; label: string; side: 'left' | 'right'; color: string }> = ({
  value,
  label,
  side,
  color,
}) => (
  <div className={`flex items-center gap-1.5 ${side === 'right' ? 'flex-row-reverse' : ''}`}>
    <div
      className={`flex items-center gap-1 text-xs font-bold tabular-nums ${side === 'right' ? 'flex-row-reverse' : ''}`}
      style={{ color }}
    >
      <HeartIcon size={13} />
      {value}
    </div>
    <div
      className="w-[82px] h-[7px] bg-[#080c12] shadow-[inset_0_0_0_1px_rgba(205,218,232,0.16)] relative overflow-hidden"
      style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}
    >
      <div
        className="absolute inset-y-0 left-0 transition-all duration-500"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'repeating-linear-gradient(90deg, transparent 0 7px, rgba(8,12,18,0.72) 7px 8.2px)' }}
      />
    </div>
    <span className="text-[11px] text-[#9fb0c2] max-w-[66px] truncate">{label}</span>
  </div>
);

export const TopBar: React.FC<TopBarProps> = (p) => {
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement | null>(null);
  const meta = MODE_META[p.mode];
  const streakAbs = Math.abs(p.streak);
  const timerPct = p.prepAutoTimer ? Math.max(0, Math.min(1, p.prepTimer / 45)) : 1;

  useEffect(() => {
    if (!dropOpen) return;
    const onDown = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [dropOpen]);

  return (
    <header className="relative h-[52px] shrink-0 px-3 flex items-center justify-between gap-2 select-none z-30 bg-gradient-to-b from-[#131c29] to-[#0b1119] border-b border-[#cdd8e4]/14">
      <div className="absolute inset-x-0 bottom-0 hx-ticks opacity-55 pointer-events-none" />

      {/* 左：朱砂印（回主页） + 可下拉切换模式徽牌 + 血量 */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={p.onReturnTitle}
          title="返回标题页"
          className="w-8 h-8 shrink-0 grid place-items-center bg-gradient-to-br from-[#d6594f] to-[#8c2822] text-[#fff2e8] font-serif font-bold text-[17px] shadow-[inset_0_0_0_1.5px_rgba(255,222,202,0.52),0_2px_10px_rgba(0,0,0,0.55)] rotate-[-4deg] hover:rotate-0 hover:brightness-110 transition cursor-pointer"
        >
          衡
        </button>

        {/* 模式快捷切换下拉菜单 */}
        <div ref={dropRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setDropOpen((v) => !v)}
            title="点击切换玩法模式或退出"
            className={`h-7 px-2.5 text-[11.5px] font-bold border rounded-[4px] flex items-center gap-1.5 cursor-pointer transition ${meta.pill}`}
          >
            {meta.icon}
            <span>{meta.label}</span>
            <ChevronDownIcon size={12} className={`opacity-80 transition-transform ${dropOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropOpen && (
            <div className="hx-vault hx-drop absolute left-0 top-[calc(100%+7px)] w-[258px] p-2.5 z-50 space-y-1.5">
              <div className="hx-label px-1 pb-1">切换模式</div>
              {(['campaign', 'versus', 'endless', 'sandbox'] as const).map((mk) => {
                const mm = MODE_META[mk];
                const active = p.mode === mk;
                return (
                  <div
                    key={mk}
                    className="p-2 transition cursor-pointer"
                    style={{
                      background: active ? `${mm.color}1c` : 'rgba(10, 15, 23, 0.72)',
                      boxShadow: active ? `inset 0 0 0 1px ${mm.color}aa` : 'inset 0 0 0 1px rgba(205,218,232,0.1)',
                    }}
                    onClick={() => {
                      setDropOpen(false);
                      p.onSwitchMode(mk, mk === 'versus' ? p.aiDifficulty : undefined);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#f0f5fa]">
                        <span style={{ color: mm.color }}>{mm.icon}</span>
                        {mm.label}
                        <span className="text-[10px] font-normal text-[#889aac]">{mm.sub}</span>
                      </span>
                      {active && <span className="w-1.5 h-1.5 rounded-full" style={{ background: mm.color }} />}
                    </div>
                    {mk === 'versus' && (
                      <div className="hx-seg w-full mt-1.5" onClick={(e) => e.stopPropagation()}>
                        {(['easy', 'normal', 'hard'] as const).map((d) => (
                          <button
                            key={d}
                            type="button"
                            data-active={p.mode === 'versus' && p.aiDifficulty === d}
                            onClick={() => {
                              setDropOpen(false);
                              p.onSwitchMode('versus', d);
                            }}
                            className="flex-1 !py-[2px] !text-[10px]"
                          >
                            {d === 'easy' ? '简单' : d === 'normal' ? '普通' : '困难'}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-1.5 mt-1 border-t border-white/[0.08] grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDropOpen(false);
                    p.onRestart();
                  }}
                  className="hx-btn hx-btn-ghost h-7 text-[11px] font-bold"
                >
                  <RefreshIcon size={11} />
                  重开本局
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDropOpen(false);
                    p.onReturnTitle();
                  }}
                  className="hx-btn hx-btn-ghost h-7 text-[11px] font-bold !text-[#ffb8b0]"
                >
                  <ExitDoorIcon size={11} />
                  返回主页
                </button>
              </div>
            </div>
          )}
        </div>

        {p.mode === 'versus' ? (
          <div className="flex items-center gap-2">
            <HpGauge value={p.playerHp} label="你" side="left" color="#5fe0a0" />
            <span className="w-5 h-5 rotate-45 grid place-items-center bg-[#281f12] border border-[#d2a96a]/65 shrink-0">
              <span className="-rotate-45 font-serif text-[10.5px] font-bold text-[#ffe2a8]">对</span>
            </span>
            <HpGauge value={p.aiHp ?? 100} label={p.aiName ?? '电脑'} side="right" color="#ff7a70" />
          </div>
        ) : p.mode !== 'sandbox' ? (
          <HpGauge value={p.playerHp} label="弈者" side="left" color="#5fe0a0" />
        ) : null}

        {streakAbs >= 2 && p.mode !== 'sandbox' && (
          <span
            className={`flex items-center gap-0.5 text-[11px] font-bold px-1.5 h-5 rounded-sm shrink-0 ${
              p.streak > 0 ? 'text-[#ffd278] bg-[#2a1e0e] border border-[#d2a96a]/40' : 'text-[#9fd4ff] bg-[#10202e] border border-[#6fb4ff]/35'
            }`}
          >
            <FlameIcon size={11} />
            {streakAbs}
            {p.streak > 0 ? '连胜' : '连败'}
          </span>
        )}
      </div>

      {/* 中：雕塑感阶段标 + 进度节点 + 开战 */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="flex flex-col items-center leading-none">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[11px] font-bold text-[#d8b06f] tabular-nums tracking-wider">{p.stageLabel}</span>
            <span className="font-serif text-[14.5px] font-bold text-[#f0f5fa]">{p.title}</span>
          </div>
          {p.mode === 'campaign' && (
            <div className="flex items-center gap-[4px] mt-1.5">
              {Array.from({ length: p.campaignTotal }, (_, i) => {
                const isBoss = i % 3 === 2;
                const done = i < p.campaignIndex;
                const cur = i === p.campaignIndex;
                return (
                  <span
                    key={i}
                    className={`transition ${isBoss ? 'w-[6px] h-[6px] rotate-45' : 'w-[5px] h-[3.5px]'} ${
                      done
                        ? 'bg-[#d2a96a]'
                        : cur
                          ? 'bg-[#f8fbff] shadow-[0_0_7px_rgba(255,255,255,0.9)] scale-110'
                          : isBoss
                            ? 'bg-[#463a2a]'
                            : 'bg-[#2a3545]'
                    }`}
                  />
                );
              })}
            </div>
          )}
          {p.mode === 'endless' && (
            <span className="text-[10px] text-[#aea2de] mt-1">
              {p.endlessBest > 0 ? `最高纪录 第 ${p.endlessBest} 层` : '首次挑战 · 尚无纪录'}
            </span>
          )}
        </div>

        {p.phase === 'prep' && (
          <>
            {p.mode !== 'sandbox' && (
              <button
                type="button"
                onClick={p.onTogglePrepTimer}
                title="点击暂停/恢复备战倒计时"
                className="relative w-9 h-9 grid place-items-center cursor-pointer hover:scale-105 transition"
              >
                <svg width="36" height="36" viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
                  <circle cx="18" cy="18" r="15" fill="#090e15" stroke="rgba(205,218,232,0.16)" strokeWidth="2.5" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    stroke={p.prepTimer <= 10 && p.prepAutoTimer ? '#ff7a70' : '#d2a96a'}
                    strokeWidth="2.5"
                    strokeDasharray={`${timerPct * 94.2} 94.2`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className={`relative text-[11px] font-bold tabular-nums ${p.prepTimer <= 10 && p.prepAutoTimer ? 'text-[#ffa69e]' : 'text-[#eef3f8]'}`}>
                  {p.prepAutoTimer ? Math.ceil(p.prepTimer) : '∞'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={p.onStartCombat}
              disabled={!p.canStartCombat}
              className="hx-btn hx-btn-bronze hx-shine h-8 px-4 text-[13px] font-bold tracking-wider"
            >
              <SwordIcon size={14} />
              开战
              <span className="hx-kbd">Space</span>
            </button>
          </>
        )}
        {(p.phase === 'combat' || p.phase === 'round_end') && (
          <span
            className={`px-3 h-7 grid place-items-center text-xs font-bold tabular-nums border ${
              p.overtime
                ? 'text-[#ffc49e] bg-[#33190f] border-[#ff884d]/65'
                : 'text-[#9ef2d2] bg-[#0f241e] border-[#4fd1a5]/50'
            }`}
          >
            {p.phase === 'round_end' ? '回合结算' : p.overtime ? `加时狂热 ${p.combatElapsed.toFixed(1)}s` : `交战 ${p.combatElapsed.toFixed(1)}s`}
          </span>
        )}
      </div>

      {/* 右：倍速 / 暂停 / 图鉴 / 音效 / 菜单 / 显式「主页」退出 */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="hx-seg">
          {([1, 2, 3] as const).map((s) => (
            <button key={s} type="button" data-active={p.speed === s} onClick={() => p.onChangeSpeed(s)} title={`战斗速度 ${s}× [${s}]`}>
              {s}×
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={p.onTogglePause}
          disabled={p.phase !== 'combat'}
          title="暂停 / 继续 [Space]"
          data-active={p.paused}
          className="hx-btn hx-btn-ghost w-7 h-7"
        >
          {p.paused ? <PlayIcon size={12} /> : <PauseIcon size={12} />}
        </button>
        <button type="button" onClick={p.onOpenCodex} title="万界图鉴 [Tab]" className="hx-btn hx-btn-ghost h-7 px-2.5 text-xs font-bold">
          <BookIcon size={13} />
          图鉴
        </button>
        <button type="button" onClick={p.onToggleMute} title={p.muted ? '开启音效' : '静音'} className="hx-btn hx-btn-ghost w-7 h-7">
          <SoundIcon size={14} muted={p.muted} />
        </button>
        <button type="button" onClick={p.onOpenMenu} title="弈局菜单 / 切换模式 [Esc]" className="hx-btn hx-btn-ghost h-7 px-2 text-xs font-bold">
          <MenuIcon size={13} />
          菜单
        </button>
        <button
          type="button"
          onClick={p.onReturnTitle}
          title="退出并返回标题页"
          className="hx-btn hx-btn-ghost h-7 px-2 text-xs font-bold !text-[#e8d5c8] hover:!text-[#ffcbc4]"
        >
          <HomeIcon size={13} />
          主页
        </button>
      </div>
    </header>
  );
};
