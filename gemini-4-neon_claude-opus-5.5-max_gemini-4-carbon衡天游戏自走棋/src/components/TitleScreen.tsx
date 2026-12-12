import React, { useState } from 'react';
import { CHARACTERS, ONE_COST_CHARACTERS } from '../data/characters';
import { AiDifficulty, CharacterDef } from '../types/game';
import { AbyssIcon, BookIcon, SandboxIcon, TowerIcon, VersusIcon } from './Icons';

interface Props {
  endlessBest: number;
  campaignBest: number;
  onStartCampaign: () => void;
  onStartVersus: (d: AiDifficulty) => void;
  onStartEndless: () => void;
  onStartSandbox: () => void;
  onOpenCodex: () => void;
  onPreviewCard: (c: CharacterDef) => void;
}

export const TitleScreen: React.FC<Props> = (p) => {
  const [hov, setHov] = useState<number | null>(null);
  const [diff, setDiff] = useState<AiDifficulty>('normal');

  const modes = [
    { key: 'campaign', icon: <TowerIcon size={26} />, title: '闯关', en: 'CAMPAIGN', desc: '15 道手工设计的一费试炼，从单兵斥候到全 3★ 四天王', foot: p.campaignBest > 0 ? `最远抵达 第 ${p.campaignBest} 关` : '5 阶段 · 首领关', tone: '#d2a96a', onClick: p.onStartCampaign },
    { key: 'versus', icon: <VersusIcon size={26} />, title: '人机对战', en: 'VERSUS AI', desc: '与电脑弈手同场运营：共享卡池、各自升级刷新，谁先把对方生命打到零', foot: null, tone: '#e2615a', onClick: () => p.onStartVersus(diff) },
    { key: 'endless', icon: <AbyssIcon size={26} />, title: '无尽深渊', en: 'ENDLESS', desc: '层层加深的一费敌阵，第 16 层起深渊加成逐层叠加，挑战你的极限', foot: p.endlessBest > 0 ? `最高纪录 第 ${p.endlessBest} 层` : '尚无纪录 · 等你开辟', tone: '#9a86ff', onClick: p.onStartEndless },
    { key: 'sandbox', icon: <SandboxIcon size={26} />, title: '自由演武', en: 'SANDBOX', desc: '随意摆放敌我 1★~3★ 棋子，内置技能测试场景，研究站位与连招', foot: '无限金币 · 满级', tone: '#5fd3b1', onClick: p.onStartSandbox },
  ];

  return (
    <div className="fixed inset-0 z-30 flex flex-col overflow-hidden select-none bg-[#080c12]">
      <img src="./images/arena_bg.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-48 scale-105" draggable={false} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_34%,rgba(24,36,52,0.18),rgba(6,9,14,0.93)_76%)]" />
      <svg
        width="760"
        height="760"
        viewBox="0 0 760 760"
        className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 opacity-[0.09] pointer-events-none hx-spin-slow"
      >
        <circle cx="380" cy="380" r="350" fill="none" stroke="#dbe4ee" strokeWidth="1" strokeDasharray="6 10" />
        <circle cx="380" cy="380" r="286" fill="none" stroke="#d2a96a" strokeWidth="1" />
        <circle cx="380" cy="380" r="218" fill="none" stroke="#dbe4ee" strokeWidth="0.8" />
        <polygon points="380,44 716,380 380,716 44,380" fill="none" stroke="#d2a96a" strokeWidth="0.8" />
      </svg>

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-8 pt-5 flex items-center justify-between text-[11px] text-[#8fa1b3]">
        <span className="tracking-[0.3em] text-[#c3cfdb]">HENGTIAN · CARD AUTOBATTLER</span>
        <span>电脑横屏 · 10 格无格线战场 · 方形卡牌棋子 · 收录 {CHARACTERS.length} 枚档案</span>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 px-6">
        <div className="flex items-center gap-10">
          <div className="text-right">
            <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.3em] text-[#d2a96a] mb-2">
              <span className="w-8 h-px bg-[#d2a96a]/60" />
              诸界量级 · 卡牌自走棋
            </div>
            <h1 className="font-serif text-[64px] leading-none font-bold tracking-[0.16em] text-[#f2f6fa] drop-shadow-[0_6px_24px_rgba(0,0,0,0.8)]">衡天棋局</h1>
            <p className="text-[13px] text-[#a9b8c8] mt-3">淡银一费四将 · 实时交锋 · 点选右侧卡牌鉴赏详情</p>
          </div>
          <div className="flex items-center" style={{ perspective: 900 }}>
            {ONE_COST_CHARACTERS.map((c, i) => {
              const on = hov === i;
              return (
                <button
                  key={c.id}
                  type="button"
                  onMouseEnter={() => setHov(i)}
                  onMouseLeave={() => setHov(null)}
                  onClick={() => p.onPreviewCard(c)}
                  className="relative w-[124px] h-[184px] -ml-6 first:ml-0 rounded-[11px] p-[3.5px] cursor-pointer"
                  style={{
                    background: 'linear-gradient(145deg,#eef3f8,#b8c3d0 42%,#d9e1ea 70%,#768292)',
                    transform: `translateY(${on ? -18 : [10, 0, 0, 10][i]}px) rotate(${on ? 0 : [-8, -3, 3, 8][i]}deg) scale(${on ? 1.1 : 1})`,
                    transition: 'transform 260ms cubic-bezier(.22,1,.36,1), box-shadow 260ms',
                    zIndex: on ? 10 : i,
                    boxShadow: on ? `0 24px 48px rgba(0,0,0,.85), 0 0 26px ${c.theme.glow}` : '0 16px 34px rgba(0,0,0,.7)',
                  }}
                >
                  <div className="relative w-full h-full rounded-[8px] overflow-hidden" style={{ boxShadow: `inset 0 0 0 1px ${c.theme.innerBorder}` }}>
                    <img src={c.theme.portrait} alt={c.name} className="w-full h-full object-cover object-top" draggable={false} />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/90 to-transparent" />
                    <span className="absolute bottom-2 inset-x-0 text-center font-serif text-[15px] font-bold text-white tracking-wider">{c.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 w-full max-w-[1120px]">
          {modes.map((m, i) => (
            <div key={m.key} className="hx-rise group" style={{ animationDelay: `${i * 70}ms` }}>
              <div role="button" tabIndex={0} onClick={m.onClick} onKeyDown={(e) => (e.key === 'Enter' ? m.onClick() : undefined)} className="hx-plate relative h-full p-4 cursor-pointer transition duration-200 group-hover:-translate-y-1" style={{ ['--c' as string]: `${m.tone}aa` }}>
                <div className="absolute inset-x-0 top-0 h-[2px] opacity-70 group-hover:opacity-100 transition" style={{ background: `linear-gradient(90deg, transparent, ${m.tone}, transparent)` }} />
                <div className="flex items-start justify-between">
                  <span className="w-11 h-11 grid place-items-center rounded-md transition group-hover:scale-105" style={{ color: m.tone, background: `${m.tone}1a`, boxShadow: `inset 0 0 0 1px ${m.tone}66` }}>
                    {m.icon}
                  </span>
                  <span className="text-[9.5px] tracking-[0.25em] text-[#6f8296] mt-1">{m.en}</span>
                </div>
                <div className="font-serif text-[22px] font-bold text-[#f2f6fa] mt-3">{m.title}</div>
                <p className="text-[12px] leading-relaxed text-[#9fb0c2] mt-1.5 min-h-[54px]">{m.desc}</p>
                {m.key === 'versus' ? (
                  <div className="hx-seg w-full mt-2" onClick={(e) => e.stopPropagation()}>
                    {(['easy', 'normal', 'hard'] as const).map((d) => (
                      <button key={d} type="button" data-active={diff === d} onClick={() => setDiff(d)} className="flex-1">
                        {d === 'easy' ? '简单' : d === 'normal' ? '普通' : '困难'}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 h-[26px] flex items-center text-[11px] font-bold" style={{ color: m.tone }}>
                    {m.foot}
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between text-[12px] font-bold" style={{ color: m.tone }}>
                  <span>进入</span>
                  <span className="transition-transform group-hover:translate-x-1">⟶</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button type="button" onClick={p.onOpenCodex} className="hx-btn hx-btn-ghost h-9 px-5 text-[13px] font-bold">
          <BookIcon size={15} />
          万界图鉴 · {CHARACTERS.length} 枚档案
        </button>
      </div>

      <div className="relative z-10 pb-4 flex justify-center gap-5 text-[11px] text-[#6f8296]">
        {['刷新 D', '经验 F', '出售 E', '上下阵 W', '开战/暂停 Space', '速度 1/2/3', '右键卡牌 精修预览'].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
};
