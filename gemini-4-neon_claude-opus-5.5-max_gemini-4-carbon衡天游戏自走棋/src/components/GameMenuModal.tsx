import React, { useEffect, useState } from 'react';
import { AiDifficulty, GameMode } from '../types/game';
import {
  AbyssIcon,
  BookIcon,
  CloseIcon,
  ExitDoorIcon,
  PlayIcon,
  RefreshIcon,
  SandboxIcon,
  SoundIcon,
  TowerIcon,
  VersusIcon,
} from './Icons';

interface GameMenuModalProps {
  currentMode: GameMode;
  currentDifficulty: AiDifficulty;
  muted: boolean;
  onResume: () => void;
  onSwitchMode: (mode: GameMode, difficulty?: AiDifficulty) => void;
  onRestart: () => void;
  onOpenCodex: () => void;
  onToggleMute: () => void;
  onReturnTitle: () => void;
}

export const GameMenuModal: React.FC<GameMenuModalProps> = ({
  currentMode,
  currentDifficulty,
  muted,
  onResume,
  onSwitchMode,
  onRestart,
  onOpenCodex,
  onToggleMute,
  onReturnTitle,
}) => {
  const [diff, setDiff] = useState<AiDifficulty>(currentDifficulty);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onResume();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onResume]);

  const modes: Array<{ key: GameMode; title: string; sub: string; tone: string; icon: React.ReactNode }> = [
    { key: 'campaign', title: '闯关试炼', sub: '15 关手工阵 · 5 阶段', tone: '#d2a96a', icon: <TowerIcon size={18} /> },
    { key: 'versus', title: '人机对战', sub: '共享卡池 · 运营对决', tone: '#e2615a', icon: <VersusIcon size={18} /> },
    { key: 'endless', title: '无尽深渊', sub: '无限递增 · 冲击纪录', tone: '#9a86ff', icon: <AbyssIcon size={18} /> },
    { key: 'sandbox', title: '自由演武', sub: '自由摆放 · 技能测试', tone: '#5fd3b1', icon: <SandboxIcon size={18} /> },
  ];

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-[#04070c]/82 backdrop-blur-md p-6" onClick={onResume}>
      <div className="hx-vault hx-rise w-full max-w-[490px] p-6 relative" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onResume} title="继续游戏 (Esc)" className="hx-btn hx-btn-ghost absolute top-4 right-4 w-8 h-8">
          <CloseIcon size={16} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <span className="w-8 h-8 grid place-items-center bg-gradient-to-br from-[#d4574d] to-[#8f2a24] text-[#fff1e6] font-serif font-bold text-base rotate-[-4deg]">
            衡
          </span>
          <div>
            <h2 className="font-serif text-[22px] leading-none font-bold tracking-[0.14em] text-[#f2f6fa]">弈局菜单</h2>
            <p className="text-[11px] text-[#7f92a5] mt-1">随时切换玩法、重新开局或退回标题页</p>
          </div>
        </div>

        {/* 切换模式四宫格 */}
        <div className="hx-label mb-2">切换玩法模式</div>
        <div className="grid grid-cols-2 gap-2">
          {modes.map((m) => {
            const isCur = m.key === currentMode;
            return (
              <div
                key={m.key}
                role="button"
                tabIndex={0}
                onClick={() => onSwitchMode(m.key, m.key === 'versus' ? diff : undefined)}
                onKeyDown={(e) => (e.key === 'Enter' ? onSwitchMode(m.key, m.key === 'versus' ? diff : undefined) : undefined)}
                className="p-2.5 cursor-pointer transition hover:-translate-y-0.5 flex flex-col justify-start gap-1.5"
                style={{
                  background: isCur ? `${m.tone}1c` : 'rgba(10, 15, 23, 0.78)',
                  boxShadow: isCur ? `inset 0 0 0 1.5px ${m.tone}` : 'inset 0 0 0 1px rgba(205,218,232,0.12)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-serif text-[15px] font-bold text-[#f0f5fa]">
                    <span style={{ color: m.tone }}>{m.icon}</span>
                    {m.title}
                  </span>
                  {isCur && (
                    <span className="text-[9.5px] font-bold px-1.5 py-0.5" style={{ background: `${m.tone}30`, color: m.tone }}>
                      当前
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#8fa1b3]">{m.sub}</div>
                {m.key === 'versus' && (
                  <div className="hx-seg w-full" onClick={(e) => e.stopPropagation()}>
                    {(['easy', 'normal', 'hard'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        data-active={diff === d}
                        onClick={() => {
                          setDiff(d);
                          onSwitchMode('versus', d);
                        }}
                        className="flex-1 !py-[2px] !text-[10.5px]"
                      >
                        {d === 'easy' ? '简单' : d === 'normal' ? '普通' : '困难'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="hx-ticks my-4 opacity-50" />

        {/* 快捷操作 */}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onRestart} className="hx-btn hx-btn-ember h-9 text-xs font-bold">
            <RefreshIcon size={13} />
            重新开始当前局
          </button>
          <button
            type="button"
            onClick={() => {
              onResume();
              onOpenCodex();
            }}
            className="hx-btn hx-btn-ghost h-9 text-xs font-bold"
          >
            <BookIcon size={13} />
            打开万界图鉴
          </button>
          <button type="button" onClick={onToggleMute} className="hx-btn hx-btn-ghost h-9 text-xs font-bold">
            <SoundIcon size={13} muted={muted} />
            {muted ? '音效：已静音' : '音效：已开启'}
          </button>
          <button type="button" onClick={onReturnTitle} className="hx-btn hx-btn-ghost h-9 text-xs font-bold !text-[#ffb8b0]">
            <ExitDoorIcon size={13} />
            退出到标题页
          </button>
        </div>

        <button type="button" onClick={onResume} className="hx-btn hx-btn-silver w-full h-10 mt-3 text-[13px] font-bold tracking-wider">
          <PlayIcon size={12} />
          继续当前弈局
          <span className="hx-kbd">Esc</span>
        </button>
      </div>
    </div>
  );
};
