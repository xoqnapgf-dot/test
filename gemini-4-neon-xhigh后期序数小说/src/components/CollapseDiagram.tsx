import React, { useState } from 'react';
import { MathFormula, RichMathText } from './MathText';
import { WallIcon, StairIcon } from './Icons';

interface StageItem {
  id: string;
  wallTag: string;
  wallLabel: string;
  stairOutput: string;
  stairLabel: string;
  workshopRule: string;
  whyHere: string;
  trapNote?: string;
  frozen?: boolean;
}

const MADORE_STAGES: StageItem[] = [
  {
    id: 'm-0',
    wallTag: '0',
    wallLabel: '尚未动用高墙刻痕',
    stairOutput: 'ψ(0) = ε_{0}',
    stairLabel: '头一轮垫不动处',
    workshopRule: '作坊 $C(0)$ 仅凭种子 $\\{0, 1, ω, Ω\\}$ 与 $+, \\cdot, \\text{exp}$（尚不许调用任何 $ψ(η)$）。',
    whyHere: '靠有限次加、乘、幂从 $0,1,ω$ 造出的全部可数序数，恰好填满 $[0, ε_{0})$，留出的头一个空白门台正是 $ε_{0}$。',
  },
  {
    id: 'm-omega',
    wallTag: 'Ω',
    wallLabel: '高墙墙脚刻痕',
    stairOutput: 'ψ(Ω) = ζ_{0}',
    stairLabel: '$ε$-数首次追上自己',
    workshopRule: '作坊 $C(Ω)$ 虽有种子 $Ω$，但严格要求 $η < Ω$，故仍**不许**计算 $ψ(Ω)$；只允许用 $η < Ω$ 的已有 $ψ(η)$。',
    whyHere: '从 $0,1,ω$ 出发不断应用 $η \\mapsto ε_{η}$ 只能逼近而造不出 $ζ_{0}$，因此在整个区间 $ζ_{0} \\le α \\le Ω$ 上门牌全部卡死在 $ζ_{0}$。',
  },
  {
    id: 'm-omega-1',
    wallTag: 'Ω + 1',
    wallLabel: '墙脚上加单单一格',
    stairOutput: 'ψ(Ω + 1) = ε_{ζ_{0}+1}',
    stairLabel: '死锁瞬间撬开',
    workshopRule: '此时 $Ω < Ω+1$ 且 $Ω \\in C_{0}(Ω+1)$，于是 $ψ(Ω) = ζ_{0}$ 立刻被放进作坊！',
    whyHere: '作坊拿到 $ζ_{0}$ 后，迈出 $+1$ 得 $ζ_{0}+1$，再从底垫层 $ω^{ζ_{0}+1}, ω^{ω^{ζ_{0}+1}}, \\dots$，停在头一个空白门台 $ε_{ζ_{0}+1}$。',
  },
  {
    id: 'm-omega-2',
    wallTag: 'Ω · 2',
    wallLabel: '两道墙脚前后相接',
    stairOutput: 'ψ(Ω · 2) = ζ_{1}',
    stairLabel: '第二座 $ε$-不动点',
    workshopRule: '在 $Ω + 1, Ω + 2, \\dots$ 之后，作坊依次造出 $ε_{ζ_{0}+β}$，一路跑到下一次追上自己 $ζ_{1}$ 再次卡死，直至 $Ω \\cdot 2$。',
    whyHere: '高墙上的「加倍」对应长阶底下重新跑完一整轮 $ε$-不动点循环；空白头门落在 $ζ_{1}$。',
    trapNote: '错题本警报：$ψ(Ω \\cdot 2) = ζ_{1}$，与 $ζ_{0} \\cdot 2$ 毫无关系！$ζ_{0} \\cdot 2$ 连 $ψ(Ω+1) = ε_{ζ_{0}+1}$ 都远远够不到。',
  },
  {
    id: 'm-omega-sq',
    wallTag: 'Ω^{2}',
    wallLabel: '墙脚套墙脚',
    stairOutput: 'ψ(Ω^{2}) = η_{0} = φ(3,0)',
    stairLabel: '$ζ$-数首次追上自己',
    workshopRule: '允许使用全部 $Ω \\cdot β$（$β \\in C(Ω^{2}) \\cap Ω$），相当于放开全部 $β \\mapsto ζ_{β}$。',
    whyHere: '沿着 $ζ_{0}, ζ_{ζ_{0}}, \\dots$ 逼近至 $ζ$-数的首个不动点 $η_{0}$。',
  },
  {
    id: 'm-omega-omega',
    wallTag: 'Ω^{Ω}',
    wallLabel: '墙脚垫在墙脚底',
    stairOutput: 'ψ(Ω^{Ω}) = Γ_{0}',
    stairLabel: '二元格签尽头',
    workshopRule: '允许构造所有 $Ω^{β}$（$β < Ω$），相当于放开整个二元维布伦 $φ(1+β, 0)$。',
    whyHere: '长阶底下被填满到 $α \\mapsto φ(α, 0)$ 的首个不动点 $Γ_{0}$，旧二元格签在此全部被高墙一举吞入。',
  },
  {
    id: 'm-svo',
    wallTag: 'Ω^{Ω^{ω}}',
    wallLabel: '墙塔吞下有限多格',
    stairOutput: 'ψ(Ω^{Ω^{ω}}) = \\text{SVO}',
    stairLabel: '小维布伦序数',
    workshopRule: '越过四元阿克曼序数 $ψ(Ω^{Ω^{2}}) = φ(1,0,0,0)$，将任意有限多格维布伦全部收进闭包。',
    whyHere: '恰好对齐 $\\text{ACA}_{0}$ 上克鲁斯卡尔树定理的证明论门槛。',
  },
  {
    id: 'm-lvo',
    wallTag: 'Ω^{Ω^{Ω}}',
    wallLabel: '墙塔吞下超限格',
    stairOutput: 'ψ(Ω^{Ω^{Ω}}) = \\text{LVO}',
    stairLabel: '大维布伦序数',
    workshopRule: '允许用可构造的超限格位置给格子编号，直至格子排法自身追上自己。',
    whyHere: '小说第一折末尾周满折断竹格签之处；在单面高墙下，这仍只是三层高墙指数塔。',
  },
  {
    id: 'm-bho',
    wallTag: 'ε_{Ω+1}',
    wallLabel: '第一面高墙垫不动处',
    stairOutput: 'ψ(ε_{Ω+1}) = \\text{BHO}',
    stairLabel: '巴赫曼–霍华德序数',
    workshopRule: '作坊仅有单壁 $Ω$ 与 $+, \\cdot, \\text{exp}$；从 $Ω$ 出发造出的高墙指数塔被 $ε_{Ω+1}$ 封顶。',
    whyHere: '因为 $ε_{Ω+1}$ 本身永不进入 $C(α)$，此后所有 $α \\ge ε_{Ω+1}$ 均停在同一点——小说第三折捡到断角梳的风台。',
    frozen: true,
  },
];

const BUCHHOLZ_STAGES: StageItem[] = [
  {
    id: 'b-0',
    wallTag: '0',
    wallLabel: '起点平移：无内置乘幂',
    stairOutput: 'ψ_{0}(0) = 1',
    stairLabel: '单个门槛之上一步',
    workshopRule: 'Buchholz 的 $C_{0}(α)$ 只内置加法 $+$ 与 $ψ_{μ}$（附正常形条件 $ξ \\in C_{μ}(ξ)$），不含乘幂。',
    whyHere: '$C_{0}(0) = \\{0\\}$，头一个未出现序数为 $1$；随后 $ψ_{0}(1)=ω$，$ψ_{0}(α)=ω^{α}$（$α<ε_{0}$）。',
  },
  {
    id: 'b-o1',
    wallTag: 'Ω_{1}',
    wallLabel: '第一面高墙墙脚',
    stairOutput: 'ψ_{0}(Ω_{1}) = ε_{0}',
    stairLabel: '对应 Madore 的 $ψ(0)$',
    workshopRule: '允许全部 $ξ < Ω_{1}$ 的 $ψ_{0}(ξ)=ω^{ξ}$ 与加法，恰好封闭到 $ε_{0}$。',
    whyHere: '切记不要与 Madore 串读：同一记号 $Ω_{1}$ 在 Madore 下落到 $ζ_{0}$，在 Buchholz 下落到 $ε_{0}$。',
  },
  {
    id: 'b-o1-1',
    wallTag: 'Ω_{1} + 1',
    wallLabel: '墙脚加一（正常形约束）',
    stairOutput: 'ψ_{0}(Ω_{1} + 1) = ω^{ε_{0}+1}',
    stairLabel: '等于 $ε_{0} \\cdot ω$（非 $ε_{1}$）',
    workshopRule: '虽然 $ψ_{0}(Ω_{1})=ε_{0}$ 进入作坊，但 $ε_{0}+1 \\notin C_{0}(ε_{0}+1)$，被正常形条件拦住，不能立刻连续叠幂。',
    whyHere: '仅靠加法把 $ε_{0}$ 反复相加，头一个空白门台停在 $ε_{0} \\cdot ω = ω^{ε_{0}+1}$；直到 $ψ_{0}(Ω_{1} \\cdot 2)$ 才到 $ε_{1}$。',
  },
  {
    id: 'b-o1-sq',
    wallTag: 'Ω_{1}^{2}',
    wallLabel: '两道一墙相叠',
    stairOutput: 'ψ_{0}(Ω_{1}^{2}) = ζ_{0}',
    stairLabel: '对应 Madore 的 $ψ(Ω)$',
    workshopRule: '一般地 $ψ_{0}(Ω_{1}^{α}(1+β)) = φ(α,β)$；到 $Ω_{1}^{Ω_{1}}$ 时与 Madore 重新对齐于 $Γ_{0}$。',
    whyHere: '因 Buchholz 省去了内置乘幂，前几级自变量多用了一层 $Ω_{1}$，但结构更瘦削，便于多层接力。',
  },
  {
    id: 'b-o2',
    wallTag: 'Ω_{2}',
    wallLabel: '第二面高墙墙脚',
    stairOutput: 'ψ_{0}(Ω_{2}) = \\text{BHO}',
    stairLabel: '等于 $ψ_{0}(ψ_{1}(Ω_{2})) = ψ_{0}(ε_{Ω_{1}+1})$',
    workshopRule: '第二面高墙 $Ω_{2}=\\aleph_{2}$ 经 $ψ_{1}$ 先把新刻痕折进 $[Ω_{1}, Ω_{2})$，精准咬住第一墙垫不动处 $ε_{Ω_{1}+1}$。',
    whyHere: '一跨到 $Ω_{2}+1$，$ψ_{1}(Ω_{2})=ε_{Ω_{1}+1}$ 立刻成为合法材料，冲破巴赫曼–霍华德死结！',
  },
  {
    id: 'b-ow',
    wallTag: 'Ω_{ω}',
    wallLabel: '一整列高墙的汇聚处',
    stairOutput: 'ψ_{0}(Ω_{ω}) = \\text{BO}',
    stairLabel: '布赫霍尔茨序数（$\\Pi^{1}_{1}\\text{-CA}_{0}$）',
    workshopRule: '允许任意有限号高墙 $Ω_{1}, Ω_{2}, Ω_{3}, \\dots$ 逐层递签：$Ω_{n} \\to \\dots \\to Ω_{1} \\to$ 长阶。',
    whyHere: '逆数学五大公理系统中最强者 $\\Pi^{1}_{1}\\text{-CA}_{0}$ 以及 $\\text{ID}_{<ω}$ 的证明论序数。',
  },
  {
    id: 'b-tfb',
    wallTag: 'ε_{Ω_{ω}+1}',
    wallLabel: '整列高墙再次垫不动',
    stairOutput: 'ψ_{0}(ε_{Ω_{ω}+1}) = \\text{TFB}',
    stairLabel: '竹内–费弗曼–布赫霍尔茨序数',
    workshopRule: 'Buchholz 1986 系统中最高编号高墙止于 $Ω_{ω}$，在其上叠幂至 $ε_{Ω_{ω}+1}$ 后再次封顶。',
    whyHere: '对应 $\\Pi^{1}_{1}\\text{-CA}+\\text{BI}$ 与 $\\text{ID}_{ω}$——小说第四折末尾系着青布腰带头的高台。',
    frozen: true,
  },
];

export const CollapseDiagram: React.FC = () => {
  const [mode, setMode] = useState<'madore' | 'buchholz' | 'counterexample'>('madore');
  const [madoreIdx, setMadoreIdx] = useState<number>(3); // Start on Ω·2 to highlight the sharpest insight!
  const [buchholzIdx, setBuchholzIdx] = useState<number>(4); // Start on Ω_2 (BHO handoff)
  const [ceStep, setCeStep] = useState<number>(2);

  const stages = mode === 'madore' ? MADORE_STAGES : BUCHHOLZ_STAGES;
  const activeIdx = mode === 'madore' ? madoreIdx : buchholzIdx;
  const setActiveIdx = mode === 'madore' ? setMadoreIdx : setBuchholzIdx;
  const current = stages[activeIdx];

  return (
    <section
      id="fig-collapse"
      className="my-8 rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4 sm:p-6"
      aria-label="图一：折叠机剖面交互图"
    >
      {/* Header */}
      <div className="mb-4 border-b border-[var(--border-hairline)] pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.14em] text-[var(--accent-wall)] font-semibold uppercase">
          <WallIcon className="w-4 h-4" />
          <span>图一 · 折叠机剖面（高墙号牌 → 长阶门牌）</span>
        </div>
        <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-[var(--ink-primary)]">
          借高墙的顺序标长阶，为何结果永远留在可数路上
        </h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
          点选左侧高墙上的刻痕，查看作坊 <MathFormula expr="C(α)" /> 允许动用的材料，以及它把号牌挂在长阶底下哪一扇空白门台。切换模式可比对 Madore 与 Buchholz 的起点差异，或亲手撤掉「不可数」条件观察卡死反例。
        </p>

        {/* Mode Switcher */}
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="折叠系统切换">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'madore'}
            onClick={() => setMode('madore')}
            className={`min-h-[40px] px-3.5 py-2 text-[14px] font-medium rounded-sm border transition-colors cursor-pointer ${
              mode === 'madore'
                ? 'border-[var(--accent-wall)] bg-[var(--accent-wall)] text-[#F6F3EC]'
                : 'border-[var(--border-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:border-[var(--accent-wall)]'
            }`}
          >
            Madore 单墙 <MathFormula expr="ψ(α)" />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'buchholz'}
            onClick={() => setMode('buchholz')}
            className={`min-h-[40px] px-3.5 py-2 text-[14px] font-medium rounded-sm border transition-colors cursor-pointer ${
              mode === 'buchholz'
                ? 'border-[var(--accent-wall)] bg-[var(--accent-wall)] text-[#F6F3EC]'
                : 'border-[var(--border-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:border-[var(--accent-wall)]'
            }`}
          >
            Buchholz 多墙 <MathFormula expr="ψ_{0}(α)" />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'counterexample'}
            onClick={() => setMode('counterexample')}
            className={`min-h-[40px] px-3.5 py-2 text-[14px] font-medium rounded-sm border transition-colors cursor-pointer ${
              mode === 'counterexample'
                ? 'border-[var(--accent-seal)] bg-[var(--accent-seal)] text-[#F6F3EC]'
                : 'border-[var(--border-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:border-[var(--accent-seal)]'
            }`}
          >
            反例实验：把高墙换成可数高台
          </button>
        </div>
      </div>

      {mode === 'counterexample' ? (
        <div className="space-y-4">
          <div className="rounded-sm border border-[var(--accent-seal)]/40 bg-[var(--paper-bg)] p-4">
            <div className="text-[14px] font-bold text-[var(--accent-seal)]">
              <RichMathText text="周渠的第一次失败：试图从长阶内部的可数高台（例如 $ε_{0}$ 或 $Γ_{0}$）借号" />
            </div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              假设把高墙 <MathFormula expr="Ω = ω_{1}" /> 降格成一个可数极限序数 <MathFormula expr="B = ε_{0}" />，仍要求 <MathFormula expr="ψ(α) = \min\{β < B \mid β \notin C(α)\}" />。拖动下面进度观察作坊如何把 <MathFormula expr="[0, B)" /> 彻底填满：
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { step: 0, label: '第 1 步：刚起步，下方尚有空门' },
                { step: 1, label: '第 2 步：可数闭包继续往上占满' },
                { step: 2, label: '第 3 步：空门被占光，验轴卡死！' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setCeStep(s.step)}
                  className={`min-h-[40px] px-3 py-1.5 text-[14px] rounded-sm border cursor-pointer transition-colors ${
                    ceStep === s.step
                      ? 'border-[var(--accent-seal)] bg-[var(--accent-seal)] text-[#F6F3EC]'
                      : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Visual fill bar showing countable vs uncountable gap */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-sm border border-[var(--accent-seal)]/40 bg-[var(--paper-card)] p-4">
                <div className="text-[13px] font-bold text-[var(--accent-seal)] mb-2">
                  假高墙 <MathFormula expr="B = ε_{0}" />（可数，基数 <MathFormula expr="\aleph_{0}" />）
                </div>
                <div className="relative h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--paper-bg)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-seal)]/75 transition-all duration-300"
                    style={{ width: ceStep === 0 ? '42%' : ceStep === 1 ? '82%' : '100%' }}
                  />
                  <div className="absolute inset-0 flex items-center justify-between px-3 text-[13px] font-semibold">
                    <span className="text-[#F6F3EC] bg-[var(--ink-primary)]/80 px-1.5 py-0.5 rounded-[2px]">
                      {ceStep === 0 ? (
                        <RichMathText text="$C$ 占去 $ω^{2}$ 以下" />
                      ) : ceStep === 1 ? (
                        <RichMathText text="$C$ 占去 $ω^{ω^{ω}}$ 以下" />
                      ) : (
                        <RichMathText text="$C$ 填满整个 $[0, ε_{0})$" />
                      )}
                    </span>
                    <span className="text-[var(--ink-primary)] bg-[var(--paper-bg)]/95 px-1.5 py-0.5 rounded-[2px]">
                      <MathFormula expr="B = ε_{0}" />
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                  {ceStep === 0 && (
                    <RichMathText text="作坊刚开始只造出有限个与 $ω, ω^{2}$ 等低台阶，$[0, B)$ 里看似还有大片空白。" />
                  )}
                  {ceStep === 1 && (
                    <RichMathText text="因为作坊本身就有可数个（$\\aleph_{0}$）组合，随着加、乘、幂步步展开，空门飞速被吃光。" />
                  )}
                  {ceStep === 2 && (
                    <RichMathText text="因为 $|C(α)| = \\aleph_{0} = |B|$，作坊在到达 $B$ 之前就把 $[0, B)$ 里每一个序数全造完了！集合 $\\{β < B \\mid β \\notin C(α)\\} = \\emptyset$，**找不到头一个空白门台**，折叠直接崩溃。" />
                  )}
                </p>
              </div>

              <div className="rounded-sm border border-[var(--accent-wall)]/40 bg-[var(--paper-card)] p-4">
                <div className="text-[13px] font-bold text-[var(--accent-wall)] mb-2">
                  真高墙 <MathFormula expr="Ω = ω_{1}" />（不可数正则，基数 <MathFormula expr="\aleph_{1}" />）
                </div>
                <div className="relative h-10 w-full rounded-sm border border-[var(--accent-wall)] bg-[var(--paper-bg)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-wall)]/80 transition-all duration-300"
                    style={{ width: ceStep === 0 ? '6%' : ceStep === 1 ? '10%' : '14%' }}
                  />
                  <div className="absolute inset-0 flex items-center justify-between px-3 text-[13px] font-semibold">
                    <span className="text-[var(--ink-primary)] bg-[var(--paper-bg)]/95 px-1.5 py-0.5 rounded-[2px]">
                      <RichMathText text="可数闭包 $C(α)$ 永远只占极小一撮" />
                    </span>
                    <span className="text-[var(--accent-wall)] bg-[var(--paper-bg)]/95 px-1.5 py-0.5 rounded-[2px]">
                      <MathFormula expr="Ω = ω_{1}" />
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                  <RichMathText text="无论高墙号牌 $α$ 借得多高，作坊 $C(α)$ 始终只是从有限种子经有限元运算生成的可数集（$|C(α)|=\\aleph_{0}$）。可数集永远填不满不可数的 $ω_{1}$，因此下方**永远留得住头一个空白门台**，且该门台必定严格小于 $ω_{1}$（始终可数）！" />
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: High Wall Notch Selector */}
          <div className="lg:col-span-5 rounded-sm border border-[var(--accent-wall)]/35 bg-[var(--paper-bg)] p-3.5">
            <div className="mb-2.5 flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
              <span className="text-[14px] font-bold text-[var(--accent-wall)] flex items-center gap-1.5">
                <WallIcon className="w-4 h-4" />
                高墙号牌（自变量 <MathFormula expr="α" />）
              </span>
              <span className="text-[12px] text-[var(--ink-secondary)]">点选刻痕</span>
            </div>
            <div className="space-y-1.5">
              {stages.map((st, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full text-left px-3 py-2.5 rounded-sm border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? st.frozen
                          ? 'border-[var(--accent-seal)] bg-[var(--accent-seal)]/10 text-[var(--ink-primary)]'
                          : 'border-[var(--accent-wall)] bg-[var(--accent-wall)]/12 text-[var(--ink-primary)]'
                        : 'border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--paper-card)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`inline-block w-2.5 h-2.5 shrink-0 rounded-full ${
                          isSelected
                            ? st.frozen
                              ? 'bg-[var(--accent-seal)]'
                              : 'bg-[var(--accent-wall)]'
                            : 'bg-[var(--border-strong)]'
                        }`}
                      />
                      <span className="text-[15px] font-bold text-[var(--ink-primary)]">
                        <MathFormula expr={st.wallTag} />
                      </span>
                    </div>
                    <span className="text-[13px] text-[var(--ink-secondary)] truncate">
                      {st.wallLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Live Collapsing Bridge + Long Stair Landing Result */}
          <div className="lg:col-span-7 space-y-4">
            {/* Bridge summary card */}
            <div className="rounded-sm border border-[var(--border-strong)] bg-[var(--paper-bg)] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                <div className="flex items-center gap-2 text-[14px] font-bold text-[var(--accent-wall)]">
                  <span>高墙刻痕：</span>
                  <span className="rounded-sm bg-[var(--accent-wall)]/12 px-2 py-0.5 text-[16px]">
                    <MathFormula expr={current.wallTag} />
                  </span>
                </div>
                <span className="text-[13px] font-medium text-[var(--ink-secondary)]">
                  ── 借号挂牌 ──▶
                </span>
                <div className="flex items-center gap-2 text-[14px] font-bold text-[var(--accent-seal)]">
                  <StairIcon className="w-4 h-4" />
                  <span>长阶落脚：</span>
                  <span className="rounded-sm bg-[var(--accent-seal)]/12 px-2 py-0.5 text-[16px]">
                    <MathFormula expr={current.stairOutput} />
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <div className="text-[13px] font-bold tracking-wide text-[var(--ink-secondary)]">
                    落脚门台身份
                  </div>
                  <div className="mt-0.5 text-[16px] font-bold text-[var(--ink-primary)]">
                    <RichMathText text={current.stairLabel} />
                    {current.frozen && (
                      <span className="ml-2 inline-block rounded-sm border border-[var(--accent-seal)] px-2 py-0.5 text-[12px] font-semibold text-[var(--accent-seal)]">
                        本套系统上限 · 叠不动
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-3.5">
                  <div className="text-[13px] font-bold text-[var(--accent-wall)]">
                    此刻作坊里的规矩与可用材料
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                    <RichMathText text={current.workshopRule} />
                  </p>
                </div>

                <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-3.5">
                  <div className="text-[13px] font-bold text-[var(--ink-primary)]">
                    为什么头一个空白门台恰好落在这里
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                    <RichMathText text={current.whyHere} />
                  </p>
                </div>

                {current.trapNote && (
                  <div className="rounded-sm border-l-4 border-[var(--accent-seal)] bg-[var(--accent-seal)]/8 p-3.5">
                    <p className="text-[14px] font-semibold leading-relaxed text-[var(--accent-seal)]">
                      <RichMathText text={current.trapNote} />
                    </p>
                  </div>
                )}
              </div>

              {/* Quick Prev / Next buttons for effortless step-by-step climbing */}
              <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeIdx === 0}
                  onClick={() => setActiveIdx(Math.max(0, activeIdx - 1))}
                  className="min-h-[40px] px-3.5 py-1.5 text-[14px] rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--accent-wall)]"
                >
                  ← 退低一道刻痕
                </button>
                <span className="text-[13px] text-[var(--ink-secondary)]">
                  第 {activeIdx + 1} / {stages.length} 阶
                </span>
                <button
                  type="button"
                  disabled={activeIdx === stages.length - 1}
                  onClick={() => setActiveIdx(Math.min(stages.length - 1, activeIdx + 1))}
                  className="min-h-[40px] px-3.5 py-1.5 text-[14px] rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--accent-wall)]"
                >
                  抬高一道刻痕 →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
