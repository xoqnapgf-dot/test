import React, { useState } from 'react';
import { MathFormula, RichMathText } from './MathText';
import { WallIcon } from './Icons';

interface ScaffoldTier {
  id: string;
  label: string;
  symbol: string;
  storyRef: string;
  relaySteps: string[];
  scaffoldRole: string;
  countableResult: string;
  systemMatch: string;
  warningNote: string;
}

const SCAFFOLD_TIERS: ScaffoldTier[] = [
  {
    id: 't-omega1',
    label: '单面高墙',
    symbol: 'Ω_{1}',
    storyRef: '第二至三折',
    relaySteps: ['第一面高墙 $Ω_{1}$', '单步折叠 $ψ$', '长阶可数门台（止于 $\\text{BHO}$）'],
    scaffoldRole: '提供长阶永远填不满的不可数正则界 $Ω_{1}=ω_{1}$，保证作坊下方永远留得出空白门台。',
    countableResult: '所有记号串由有限字符生成，折出的每个序数都 $< \\text{BHO} < ω_{1}^{CK}$。',
    systemMatch: '$\\text{KP}ω$、$\\text{ID}_{1}$、无参数 $\\Pi^{1}_{1}\\text{-CA}_{0}$',
    warningNote: '单墙在 $ε_{Ω_{1}+1}$ 处自身垫不动，故无法突破巴赫曼–霍华德序数。',
  },
  {
    id: 't-buchholz',
    label: '一列高墙递签',
    symbol: 'Ω_{2}, \\dots, Ω_{ω}',
    storyRef: '第四折',
    relaySteps: ['更高高墙 $Ω_{n}$', '逐层递签 $ψ_{n-1} \\to \\dots \\to ψ_{1}$', '第一面高墙 $[Ω_{1}, Ω_{2})$', '终落长阶 $ψ_{0}$（至 $\\text{TFB}$）'],
    scaffoldRole: '用 $Ω_{2}$ 标破第一面高墙的死结 $ε_{Ω_{1}+1}$，再用 $Ω_{3}$ 标第二面……形成可数长的正则基数梯队。',
    countableResult: 'Buchholz 记号集合 $OT$ 是原始递归可计算的；$ψ_{0}(Ω_{ω})$ 与 $\\text{TFB}$ 全是可数序数。',
    systemMatch: '$\\Pi^{1}_{1}\\text{-CA}_{0}$（$ψ_{0}(Ω_{ω})$）；$\\Pi^{1}_{1}\\text{-CA}+\\text{BI}$ 与 $\\text{ID}_{ω}$（$\\text{TFB}$）',
    warningNote: '递签是接力而非一步跳压：$Ω_{2}$ 先标出 $Ω_{1}$ 上的新刻痕，再由 $ψ_{0}$ 落回长阶。',
  },
  {
    id: 't-inaccessible',
    label: '弱不可达基数架',
    symbol: 'I',
    storyRef: '第五折（一）',
    relaySteps: ['弱不可达基数 $I$', '下属正则基数层 $Ω_{ξ}$', '多层递签 $ψ_{κ}$', '终落长阶 $ψ_{Ω}(ε_{I+1})$'],
    scaffoldRole: '$I$ 既是不可数正则基数，又是正则基数的极限——底下任意短于 $I$ 的高墙串都堆不到 $I$。',
    countableResult: 'Jäger & Pohlers (1982) 对应的序数记号完全可计算，其可数截段仍远低于 $ω_{1}^{CK}$。',
    systemMatch: '$\\text{KPi}$（递归不可达宇宙）、$\\Delta^{1}_{2}\\text{-CA}+\\text{BI}$、$T_{0}$',
    warningNote: '错题本核正：第 $ω$ 座不可达基数本身仍是不可达（正则）的；奇异的是前 $ω$ 座的上确界。',
  },
  {
    id: 't-mahlo',
    label: '弱马洛基数架',
    symbol: 'M',
    storyRef: '第五折（二）',
    relaySteps: ['弱马洛基数 $M$', '驻集内不可达基数层', '多层递签 $ψ_{κ}$', '终落长阶 $ψ_{Ω}(ε_{M+1})$'],
    scaffoldRole: '$M$ 之下不可达基数构成驻集：任何在 $M$ 下不跳步（闭无界）的上升路线必撞上不可达基数。',
    countableResult: 'Rathjen 1990 年记号系统与 1991 年 KPM 分析表明：记号系统完全原始递归可写。',
    systemMatch: '$\\text{KPM}$（递归马洛宇宙）',
    warningNote: 'Rathjen (1994) 证明甚至不必动用实无穷马洛基数，改用 ZFC 中直接存在的「递归马洛序数」也能证良序。',
  },
  {
    id: 't-weakly-compact',
    label: '弱紧 / 反射基数架',
    symbol: 'K',
    storyRef: '第五折（三）',
    relaySteps: ['弱紧基数 $K$（$\\Pi^{1}_{1}$-不可描述）', '反射出的低阶马洛/不可达层', '逐层递签 $ψ_{κ}$', '终落长阶 $ψ_{Ω}(ε_{K+1})$'],
    scaffoldRole: '具备二染色划分性质与反射性质：整面巨壁上成立的 $\\Pi^{1}_{1}$ 规律必在下方某矮层原样映现。',
    countableResult: 'Rathjen (1994) 记号系统及 Arai 对 $\\Pi_{N}$-反射的推广仍是纯有限规则程序，仍严格低于 $ω_{1}^{CK}$。',
    systemMatch: '$\\text{KP}+\\Pi_{3}\\text{-Ref}$；推广至 $\\text{KP}\\Pi_{N}$（Arai）',
    warningNote: '无论脚手架架到多高，「不可数」从未进入程序运行，只在元数学良序证明中出场。',
  },
];

export const ScaffoldDiagram: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState<number>(3); // Start on Mahlo (KPM)
  const tier = SCAFFOLD_TIERS[selectedIdx];

  return (
    <section
      id="fig-scaffold"
      className="my-8 rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4 sm:p-6"
      aria-label="图三：多墙递签与大基数脚手架结构图"
    >
      <div className="mb-4 border-b border-[var(--border-hairline)] pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.14em] text-[var(--accent-wall)] font-semibold uppercase">
          <WallIcon className="w-4 h-4" />
          <span>图三 · 多墙递签与大基数脚手架（为何仍是十二页黑字）</span>
        </div>
        <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-[var(--ink-primary)]">
          号牌架子越搭越高，落脚处始终是可计算的可数长阶
        </h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
          切换不同层级的云端脚手架，观察「递签链条」如何把极高处的顺序规矩逐层送回纸面签谱 <MathFormula expr="(OT, \prec)" />。
        </p>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="脚手架层级切换">
          {SCAFFOLD_TIERS.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={idx === selectedIdx}
              onClick={() => setSelectedIdx(idx)}
              className={`min-h-[40px] px-3 py-1.5 text-[14px] font-medium rounded-sm border cursor-pointer transition-colors ${
                idx === selectedIdx
                  ? 'border-[var(--accent-wall)] bg-[var(--accent-wall)] text-[#F6F3EC]'
                  : 'border-[var(--border-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:border-[var(--accent-wall)]'
              }`}
            >
              {t.label} <span className="ml-1 opacity-85"><MathFormula expr={t.symbol} /></span>
            </button>
          ))}
        </div>
      </div>

      {/* Relay Chain Visual */}
      <div className="rounded-sm border border-[var(--border-strong)] bg-[var(--paper-bg)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="text-[16px] font-bold text-[var(--ink-primary)]">
            {tier.label}（<MathFormula expr={tier.symbol} />）
          </div>
          <span className="text-[13px] px-2.5 py-0.5 rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-secondary)]">
            对应正文：{tier.storyRef}
          </span>
        </div>

        {/* Step-down relay blocks */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 my-4">
          {tier.relaySteps.map((step, i) => {
            const isTop = i === 0;
            const isBottom = i === tier.relaySteps.length - 1;
            return (
              <React.Fragment key={i}>
                <div
                  className={`flex-1 min-w-[155px] rounded-sm border px-3.5 py-2.5 text-[14px] leading-snug ${
                    isTop
                      ? 'border-[var(--accent-wall)] bg-[var(--accent-wall)]/12 font-bold text-[var(--accent-wall)]'
                      : isBottom
                        ? 'border-[var(--accent-seal)] bg-[var(--accent-seal)]/10 font-bold text-[var(--accent-seal)]'
                        : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="text-[12px] font-normal opacity-75 mb-0.5">
                    {isTop ? '最高脚手架' : isBottom ? '最终落脚' : `递签中继 ${i}`}
                  </div>
                  <RichMathText text={step} />
                </div>
                {i < tier.relaySteps.length - 1 && (
                  <div className="text-center text-[var(--ink-secondary)] font-bold text-[15px] sm:px-0.5" aria-hidden="true">
                    <span className="hidden sm:inline">→</span>
                    <span className="sm:hidden">↓</span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Two-column separation: Uncountable Scaffold vs Countable Program */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-sm border border-[var(--accent-wall)]/35 bg-[var(--paper-card)] p-4">
            <div className="text-[13px] font-bold text-[var(--accent-wall)]">
              ① 不可数大基数充当的角色（只在良序证明中出场）
            </div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-primary)]">
              <RichMathText text={tier.scaffoldRole} />
            </p>
          </div>
          <div className="rounded-sm border border-[var(--accent-seal)]/35 bg-[var(--paper-card)] p-4">
            <div className="text-[13px] font-bold text-[var(--accent-seal)]">
              ② 落成纸面的签谱（始终可数、始终可写成程序）
            </div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-primary)]">
              <RichMathText text={tier.countableResult} />
            </p>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[14px]">
          <div>
            <span className="font-bold text-[var(--ink-secondary)]">对应公理系统：</span>
            <RichMathText text={tier.systemMatch} className="text-[var(--ink-primary)]" />
          </div>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)] bg-[var(--paper-card)] px-3 py-2 rounded-sm border-l-2 border-[var(--accent-wall)]">
          <RichMathText text={tier.warningNote} />
        </p>
      </div>
    </section>
  );
};
