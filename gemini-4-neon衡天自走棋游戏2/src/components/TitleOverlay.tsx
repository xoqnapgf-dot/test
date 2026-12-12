import React, { useState } from 'react';
import { ACTIVE_POOL_CHARS } from '../data/characters';
import { AI_DIFFICULTY_META } from '../game/aiOpponent';
import { sfx } from '../game/audio';
import type { AiDifficulty, GameMode } from '../game/types';
import { CardArtFrame } from './CardArtFrame';
import {
  AstrolabeCrest,
  CeremonialLaunchButton,
  IconBook,
  IconCrown,
  IconInfinity,
  IconSwords,
} from './OrnateFrame';

interface TitleOverlayProps {
  bestEndlessWave: number;
  onStart: (mode: GameMode, difficulty: AiDifficulty) => void;
  onOpenCodex: (charId: string | null) => void;
}

const MODE_OPTIONS: Array<{
  id: GameMode;
  label: string;
  tag: string;
  cta: string;
  subCta: string;
}> = [
  {
    id: 'vs_ai',
    label: '人机对弈',
    tag: '1v1 镜面经济',
    cta: '开局对弈',
    subCta: '100 血 · 共享 1/2 费卡池',
  },
  {
    id: 'campaign',
    label: '十阶闯关',
    tag: '15 关战术阵',
    cta: '踏入试炼',
    subCta: '阶段 1-1 至 5-3',
  },
  {
    id: 'endless',
    label: '无尽试炼',
    tag: '无限攀升波次',
    cta: '挑战无尽',
    subCta: '开局 8 金 · 冲刺全 3★',
  },
];

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  bestEndlessWave,
  onStart,
  onOpenCodex,
}) => {
  const [selectedMode, setSelectedMode] = useState<GameMode>('vs_ai');
  const [difficulty, setDifficulty] = useState<AiDifficulty>('smart');

  const activeOpt = MODE_OPTIONS.find((m) => m.id === selectedMode)!;
  const cardCount = ACTIVE_POOL_CHARS.length;
  const fanStyle = (i: number): React.CSSProperties => {
    const mid = (cardCount - 1) / 2;
    const offset = i - mid;
    return {
      transform: `rotate(${(offset * 3.4).toFixed(2)}deg) translateY(${Math.abs(offset) * 8}px)`,
      zIndex: 10 - Math.round(Math.abs(offset)),
    };
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-[#0b0e14]/74 via-[#0b0e14]/48 to-[#0b0e14]/86 px-8 select-none overflow-hidden">
      {/* Aurora 流光（青碧 + 鎏金两团缓移光斑，让标题背景呼吸） */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="title-aurora-a absolute -left-[8%] top-[6%] w-[46vw] h-[46vw] rounded-full blur-[90px]"
          style={{ background: 'radial-gradient(circle, rgba(74,196,180,0.16) 0%, rgba(74,196,180,0) 68%)' }}
        />
        <div
          className="title-aurora-b absolute -right-[10%] bottom-[2%] w-[50vw] h-[50vw] rounded-full blur-[100px]"
          style={{ background: 'radial-gradient(circle, rgba(224,184,104,0.17) 0%, rgba(224,184,104,0) 68%)' }}
        />
      </div>

      {/* 旋转古铜星盘徽章 + 主标题 */}
      <div className="relative flex flex-col items-center">
        <AstrolabeCrest className="absolute -top-[78px] w-[250px] h-[250px] opacity-55" />

        {/* 顶部星印小徽标 */}
        <div className="relative z-10 flex items-center gap-3 mb-2">
          <span className="w-12 h-px bg-gradient-to-r from-transparent via-[#d9b872]/80 to-[#fff0c2]" />
          <svg width="16" height="16" viewBox="0 0 20 20" className="text-[#f3d997]">
            <polygon points="10,1 12.4,7.6 19,10 12.4,12.4 10,19 7.6,12.4 1,10 7.6,7.6" fill="currentColor" />
            <circle cx="10" cy="10" r="2.2" fill="#1a1306" />
          </svg>
          <span className="text-xs tracking-[0.3em] text-[#e6d1a0] font-medium">
            卡牌自走棋 · 桌面横屏
          </span>
          <svg width="16" height="16" viewBox="0 0 20 20" className="text-[#f3d997]">
            <polygon points="10,1 12.4,7.6 19,10 12.4,12.4 10,19 7.6,12.4 1,10 7.6,7.6" fill="currentColor" />
            <circle cx="10" cy="10" r="2.2" fill="#1a1306" />
          </svg>
          <span className="w-12 h-px bg-gradient-to-l from-transparent via-[#d9b872]/80 to-[#fff0c2]" />
        </div>

        <h1 className="relative z-10 font-serif-display text-[56px] leading-none font-bold tracking-[0.16em] text-[#faf6ec] pl-[0.16em] drop-shadow-[0_6px_22px_rgba(0,0,0,0.92)]">
          衡天<span className="text-[#e6be6c] mx-2 font-normal">·</span>弈册
        </h1>

        <p className="relative z-10 mt-2 text-sm text-[#d4cec0] tracking-[0.12em]">
          无格十阶天盘 · 一费四将与盘古 / 天师完全实装 · 41 位全卡档案收录
        </p>
      </div>

      {/* 6 张现役典藏卡扇形陈列（1 费淡银 + 2 费青玉/紫微） */}
      <div className="mt-6 mb-9 flex items-center justify-center gap-3.5">
        {ACTIVE_POOL_CHARS.map((char, idx) => (
          <div
            key={char.id}
            style={fanStyle(idx)}
            className="group relative w-[132px] transition-all duration-300 ease-out hover:!-translate-y-4 hover:!rotate-0 hover:scale-[1.08] hover:z-30"
            title={`点击预览「${char.name}」`}
          >
            <CardArtFrame
              char={char}
              star={1}
              size="fan"
              onClick={() => onOpenCodex(char.id)}
            />
            <div className="pointer-events-none absolute -bottom-7 inset-x-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-center z-30">
              <span className="inline-block px-2 py-0.5 text-xs bg-[#10131a]/95 border border-[#dce4ee]/45 text-[#eef2f7] rounded-xs whitespace-nowrap shadow-lg">
                {char.cardTheme?.roleTag}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 三模式无框悬浮圆弧玉签选择器（告别死板方盒） */}
      <div className="flex flex-col items-center gap-2.5 mb-5">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-[#0b0e14]/76 border border-[#d6b26a]/34 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
          {MODE_OPTIONS.map((opt) => {
            const active = selectedMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  sfx.unlock();
                  sfx.playClick();
                  setSelectedMode(opt.id);
                }}
                className={`relative px-5 py-2 rounded-full flex items-center gap-2.5 transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-[#3d3019] to-[#20180b] border border-[#f0cf82]/85 text-[#fff4d6] shadow-[0_0_18px_rgba(240,202,112,0.28)]'
                    : 'border border-transparent text-[#b9b4aa] hover:text-[#f2eee6] hover:bg-white/6'
                }`}
              >
                <span className={active ? 'text-[#f7d888]' : 'text-[#8e8a80]'}>
                  {opt.id === 'vs_ai' ? (
                    <IconSwords size={15} />
                  ) : opt.id === 'campaign' ? (
                    <IconCrown size={15} />
                  ) : (
                    <IconInfinity size={16} />
                  )}
                </span>
                <div className="text-left leading-tight">
                  <div className="font-serif-display text-sm font-bold tracking-wide">{opt.label}</div>
                  <div className={`text-xs ${active ? 'text-[#e8d1a0]' : 'text-[#8f8a80]'}`}>{opt.tag}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 人机难度档位 / 无尽最高记录 */}
        <div className="h-[30px] flex items-center justify-center">
          {selectedMode === 'vs_ai' && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#a8a296]">电脑棋力：</span>
              {(['casual', 'smart', 'master'] as AiDifficulty[]).map((d) => {
                const meta = AI_DIFFICULTY_META[d];
                const act = difficulty === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      sfx.unlock();
                      sfx.playClick();
                      setDifficulty(d);
                    }}
                    className={`px-3 py-0.5 rounded-full border transition-colors cursor-pointer ${
                      act
                        ? 'bg-[#c9a45c]/32 border-[#f0d48a] text-[#fff4d6] font-semibold'
                        : 'bg-[#12161e]/72 border-white/14 text-[#a8a399] hover:text-[#f0ece2]'
                    }`}
                  >
                    {meta.label}
                  </button>
                );
              })}
              <span className="text-[#c9c3b6] ml-1">· {AI_DIFFICULTY_META[difficulty].desc}</span>
            </div>
          )}
          {selectedMode === 'campaign' && (
            <div className="text-xs text-[#c7c1b4]">
              挑战 15 场预设一费战术敌阵，通关 5-3 后可无缝转入无尽试炼
            </div>
          )}
          {selectedMode === 'endless' && (
            <div className="text-xs text-[#c7c1b4]">
              开局赠送 8 金币，迎战四大流派循环升级的无限波次
              {bestEndlessWave > 0 && (
                <span className="text-[#ffe08a] font-semibold ml-2">· 最高纪录：第 {bestEndlessWave} 波</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 仪式感主启动按钮 + 霜银典藏牌库入口 */}
      <div className="flex items-center gap-5">
        <CeremonialLaunchButton
          label={activeOpt.cta}
          subLabel={activeOpt.subCta}
          onClick={() => onStart(selectedMode, difficulty)}
        />

        <button
          type="button"
          onClick={() => onOpenCodex(null)}
          className="sheen-btn orb-btn group px-6 py-3 gap-2.5 text-sm font-semibold tracking-wider text-[#eef3f8] !border-[#c6d2e0]/60"
        >
          <IconBook size={16} className="text-[#d0dceb] group-hover:text-white transition-colors" />
          <span>万界牌库</span>
          <span className="font-num text-xs text-[#c2d0e0]">(41)</span>
        </button>
      </div>
    </div>
  );
};
