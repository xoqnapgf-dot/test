import React from 'react';
import { GameMode, RoundSummary } from '../types/game';
import { HeadThumb } from './HeadThumb';
import { CoinIcon, CrownIcon, HeartIcon, PlayIcon, RefreshIcon } from './Icons';

export const RoundEndBanner: React.FC<{ summary: RoundSummary; aiName?: string; onContinue: () => void }> = ({ summary: s, aiName, onContinue }) => {
  const mvp = [...s.stats].filter((x) => x.team === 'player').sort((a, b) => b.damageDealt - a.damageDealt)[0];
  const isDraw = !!s.draw;
  const tone = isDraw ? '#b8c8dc' : s.won ? '#e8c378' : '#e06666';
  return (
    <div className="absolute inset-0 z-20 grid place-items-center bg-[#05080c]/58 backdrop-blur-[2px]">
      <div className="hx-vault hx-rise w-[406px] p-5" style={{ ['--c' as string]: `${tone}dd` }}>
        <div className="text-center">
          <div className="text-[10.5px] tracking-[0.25em] text-[#8fa1b3]">{s.stage} · {s.waveTitle}</div>
          <h3 className="font-serif text-[34px] font-bold tracking-[0.16em] mt-1" style={{ color: isDraw ? '#e2ecf6' : s.won ? '#ffe19c' : '#ff9c9c' }}>
            {isDraw ? '平' : s.won ? '胜' : '负'}
            <span className="text-[20px] ml-1 tracking-[0.1em]">{isDraw ? '· 势均力敌' : s.won ? '· 回合胜利' : '· 回合失利'}</span>
          </h3>
          <div className="text-[11px] text-[#8fa1b3] mt-1 tabular-nums">
            交战 {s.durationSec.toFixed(1)} 秒 · {isDraw ? '双方无损 · 连胜/连败保留' : `敌方存活 ${s.survivingEnemies}`}
          </div>
        </div>
        {s.mode === 'versus' && (
          <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs tabular-nums">
            <div className="rounded py-1.5 bg-black/30">
              <div className="text-[10px] text-[#8fa1b3]">你</div>
              <div className={`font-bold ${s.hpLost ? 'text-[#ff8f8f]' : 'text-[#7ef2c2]'}`}>{s.hpLost ? `♥ -${s.hpLost}` : '无损'}</div>
            </div>
            <div className="rounded py-1.5 bg-black/30">
              <div className="text-[10px] text-[#8fa1b3]">{aiName ?? '电脑'}</div>
              <div className={`font-bold ${s.aiHpLost ? 'text-[#ff8f8f]' : 'text-[#7ef2c2]'}`}>{s.aiHpLost ? `♥ -${s.aiHpLost}` : '无损'}</div>
            </div>
          </div>
        )}
        {s.mode !== 'versus' && s.mode !== 'sandbox' && !s.won && !isDraw && (
          <div className="mt-3 text-center text-xs font-bold text-[#ff8f8f] flex items-center justify-center gap-1">
            <HeartIcon size={12} />
            生命 -{s.hpLost}
          </div>
        )}
        {s.mode !== 'sandbox' && (
          <div className="mt-3 rounded bg-black/30 p-2.5 space-y-1 text-[11.5px] tabular-nums">
            {[
              ['回合基础收入', s.baseIncome],
              ['存款利息', s.interestIncome],
              ['连胜 / 连败', s.streakIncome],
              ['胜场奖励', s.winBonus],
            ].map(([k, v]) => (
              <div key={k as string} className="flex justify-between text-[#b0bfcd]">
                <span>{k}</span>
                <span className={(v as number) > 0 ? 'text-[#ffe0a0]' : 'text-[#56677a]'}>+{v}</span>
              </div>
            ))}
            <div className="flex justify-between items-center pt-1.5 mt-1 border-t border-white/10 font-bold text-[#ffe29a]">
              <span className="flex items-center gap-1.5">
                <CoinIcon size={14} />
                进入下一回合获得
              </span>
              <span className="text-[14px]">+{s.totalIncome}</span>
            </div>
          </div>
        )}
        {mvp && (
          <div className="mt-2.5 flex items-center gap-2 px-2 py-1.5 rounded bg-white/[0.04]">
            <CrownIcon size={14} className="text-[#ffd278]" />
            <div className="rounded-[3px] overflow-hidden">
              <HeadThumb charId={mvp.charId} px={22} alt={mvp.isClone} />
            </div>
            <span className="text-[11.5px] text-[#dfe8f1] flex-1">{mvp.isClone ? '小悟空' : `${mvp.star}★ ${mvp.name}`}</span>
            <span className="text-[11.5px] font-bold text-[#f2b880] tabular-nums">{mvp.damageDealt}</span>
          </div>
        )}
        <button type="button" onClick={onContinue} className="hx-btn hx-btn-silver w-full h-10 mt-4 text-[13px] font-bold tracking-wider">
          <PlayIcon size={12} />
          {s.mode === 'sandbox' ? '返回布阵' : '下一回合'}
          <span className="hx-kbd">Space</span>
        </button>
      </div>
    </div>
  );
};

export const GameOverOverlay: React.FC<{
  mode: GameMode;
  victory: boolean;
  stage: string;
  roundsWon: number;
  maxStreak: number;
  totalGoldEarned: number;
  playerHp: number;
  aiName?: string;
  endlessLayer?: number;
  newRecord?: boolean;
  onRestart: () => void;
  onContinueEndless?: () => void;
  onReturnTitle: () => void;
}> = (p) => {
  const tone = p.victory ? '#f0c778' : '#d96262';
  const title = p.mode === 'endless' ? '深渊止步' : p.victory ? (p.mode === 'versus' ? '弈胜一局' : '衡天问鼎') : '棋局落幕';
  const desc =
    p.mode === 'endless'
      ? `你在深渊第 ${p.endlessLayer} 层力竭${p.newRecord ? '，刷新了最高纪录！' : '。'}`
      : p.mode === 'versus'
        ? p.victory
          ? `你击败了 ${p.aiName}！运营与站位都更胜一筹。`
          : `${p.aiName} 赢下了这局，调整经济节奏再来。`
        : p.victory
          ? '15 道一费试炼全部告破！可继续挑战无尽层数或重新开局。'
          : '生命值归零，调整站位与经济节奏再战。';
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-[#04060a]/85 backdrop-blur-md p-6">
      <div className="hx-plate hx-rise w-full max-w-[480px] p-7 text-center" style={{ ['--c' as string]: `${tone}dd` }}>
        <div className="text-[10.5px] tracking-[0.3em] text-[#8fa1b3]">{p.stage}</div>
        <h2 className="font-serif text-[42px] font-bold tracking-[0.16em] mt-1" style={{ color: p.victory ? '#ffe49e' : '#ffa3a3' }}>
          {title}
        </h2>
        <p className="text-[13px] text-[#b0bfcd] mt-2">{desc}</p>
        <div className="grid grid-cols-2 gap-2 mt-5 text-left tabular-nums">
          {[
            [p.mode === 'endless' ? '抵达层数' : '抵达阶段', p.mode === 'endless' ? `第 ${p.endlessLayer} 层` : p.stage, '#eef4fa'],
            ['剩余生命', p.playerHp, '#6ee0a4'],
            ['胜场 / 最高连胜', `${p.roundsWon} / ${p.maxStreak}`, '#ffd278'],
            ['累计金币', p.totalGoldEarned, '#f5c770'],
          ].map(([k, v, c]) => (
            <div key={k as string} className="rounded p-2.5 bg-black/30 shadow-[inset_0_0_0_1px_rgba(205,218,232,0.07)]">
              <div className="text-[10.5px] text-[#7d90a3]">{k}</div>
              <div className="text-[17px] font-bold mt-0.5" style={{ color: c as string }}>
                {v}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-center gap-2.5">
          {p.onContinueEndless && (
            <button type="button" onClick={p.onContinueEndless} className="hx-btn hx-btn-bronze h-10 px-5 text-[13px] font-bold">
              继续无尽（第 16 层）
            </button>
          )}
          <button type="button" onClick={p.onRestart} className="hx-btn hx-btn-silver h-10 px-5 text-[13px] font-bold">
            <RefreshIcon size={14} />
            再来一局
          </button>
          <button type="button" onClick={p.onReturnTitle} className="hx-btn hx-btn-ghost h-10 px-4 text-[13px] font-bold">
            标题页
          </button>
        </div>
      </div>
    </div>
  );
};
