import React, { useState } from 'react';
import { MathFormula, RichMathText } from './MathText';
import { StepDownIcon, DoorOpenIcon } from './Icons';

interface TrueDropStep {
  expr: string;
  desc: string;
}

const TRUE_STAIR_DROPS: TrueDropStep[] = [
  { expr: 'ψ(ε_{Ω+1})', desc: '起点：巴赫曼–霍华德序数（一面高墙垫不动处）' },
  { expr: 'ψ(Ω^{Ω^{Ω}})', desc: '第 1 退：落入大维布伦序数（剥去高墙极限壳）' },
  { expr: 'ψ(Ω^{Ω})', desc: '第 2 退：落入费弗曼–许特序数 $Γ_{0}$' },
  { expr: 'ψ(Ω) = ζ_{0}', desc: '第 3 退：落入首个 $ε$-不动点 $ζ_{0}$' },
  { expr: 'ψ(0) = ε_{0}', desc: '第 4 退：落入头一轮垫不动处 $ε_{0}$' },
  { expr: 'ω^{ω}', desc: '第 5 退：落入台里套台极限' },
  { expr: 'ω \\cdot 3 + 2', desc: '第 6 退：落入低处汇聚台之上有限步' },
  { expr: '4', desc: '第 7 退：落入门槛上数步（有限自然数）' },
  { expr: '0', desc: '第 8 退：靴底重重砸回青石门槛——有限步必落底！' },
];

const COMPUTABLE_PROBES: { label: string; result: string }[] = [
  {
    label: '程序探针 #1（优先挑最近较小项）',
    result: '连续检查 24 步后稳稳停在某局部块底端，未发现无限递降链。',
  },
  {
    label: '程序探针 #2（专门跨块向左试探）',
    result: '跨过若干稠密插块后落入前段良序区 $ω_{1}^{CK}$ 内，7 步即落回门槛 $0$。',
  },
  {
    label: '程序探针 #3（超算术级递归搜索）',
    result: '依 Harrison (1968) 定理：不存在任何超算术递降序列——全部可写查法均报「清白」。',
  },
];

export const StepBackLab: React.FC = () => {
  const [lens, setLens] = useState<'inside' | 'outside'>('inside');
  const [trueStep, setTrueStep] = useState<number>(0);
  const [probeIdx, setProbeIdx] = useState<number>(0);
  const [harrisonDrops, setHarrisonDrops] = useState<number>(1);

  const currentTrue = TRUE_STAIR_DROPS[trueStep];
  const atThreshold = trueStep === TRUE_STAIR_DROPS.length - 1;

  const harrisonChain = Array.from({ length: harrisonDrops }, (_, i) => {
    const denom = Math.pow(2, i + 1);
    return `ω_{1}^{CK} \\cdot (1 + \\text{1/${denom}})`;
  });

  return (
    <section
      id="fig-stepback"
      className="my-8 rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4 sm:p-6"
      aria-label="图二：退步落底测试与悬崖缓坡视角切换"
    >
      {/* Header */}
      <div className="mb-5 border-b border-[var(--border-hairline)] pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.14em] text-[var(--accent-seal)] font-semibold uppercase">
          <DoorOpenIcon className="w-4 h-4" />
          <span>图二 · 真阶、哈里森假阶与丘奇–克莱尼序数的双面貌</span>
        </div>
        <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-[var(--ink-primary)]">
          铜门内的绝崖，走出门外只是一道缓坡
        </h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
          先切换「铜门内 / 走出铜门外」两种视界，观察 <MathFormula expr="ω_{1}^{CK}" /> 的形态转变；再亲手在下方对比真阶的有限步落底与哈里森假阶的无底坠落。
        </p>

        {/* Lens Toggle */}
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="视界切换">
          <button
            type="button"
            role="tab"
            aria-selected={lens === 'inside'}
            onClick={() => setLens('inside')}
            className={`min-h-[42px] px-4 py-2 text-[14px] font-medium rounded-sm border cursor-pointer transition-colors ${
              lens === 'inside'
                ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F6F3EC]'
                : 'border-[var(--border-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]'
            }`}
          >
            视角一：留在铜门内（只认程序 / 黑字签谱）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lens === 'outside'}
            onClick={() => setLens('outside')}
            className={`min-h-[42px] px-4 py-2 text-[14px] font-medium rounded-sm border cursor-pointer transition-colors ${
              lens === 'outside'
                ? 'border-[var(--accent-wall)] bg-[var(--accent-wall)] text-[#F6F3EC]'
                : 'border-[var(--border-hairline)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:border-[var(--accent-wall)]'
            }`}
          >
            视角二：推开后门走出铜门（外部集合论视角）
          </button>
        </div>
      </div>

      {/* Cliff vs Slope Structural Panel */}
      <div className="mb-6 rounded-sm border border-[var(--border-strong)] bg-[var(--paper-bg)] p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Clean high-legibility architectural schematic SVG (viewBox sized so rendered text stays >=13.5px everywhere) */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 260 156"
              className="w-full h-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)]"
              role="img"
              aria-label={lens === 'inside' ? '铜门内视角：丘奇-克莱尼序数宛如垂直悬崖' : '铜门外视角：丘奇-克莱尼序数只是可数缓坡，远方才是第一面不可数高墙'}
            >
              {lens === 'inside' ? (
                <>
                  <line x1="14" y1="140" x2="178" y2="140" stroke="#1D1B18" strokeWidth="2" />
                  <polyline
                    points="22,140 46,140 46,128 74,128 74,116 104,116 104,104 136,104 136,92 162,92"
                    fill="none"
                    stroke="#9E3B2B"
                    strokeWidth="2.4"
                  />
                  <line x1="178" y1="18" x2="178" y2="146" stroke="#1D1B18" strokeWidth="3.2" />
                  <rect x="178" y="18" width="70" height="122" fill="#2D4A5E" fillOpacity="0.16" />
                  <path d="M138 82 L170 82" stroke="#9E3B2B" strokeWidth="2" strokeDasharray="4 3" />
                  <path d="M170 75 L170 89" stroke="#9E3B2B" strokeWidth="2.4" />
                  <text x="18" y="34" fontSize="15" fontWeight="700" fill="#1D1B18">
                    铜门内（程序眼）
                  </text>
                  <text x="18" y="56" fontSize="14" fill="#534E45">
                    可计算序列止于崖下
                  </text>
                  <text x="190" y="76" fontSize="15" fontWeight="700" fill="#1D1B18">
                    绝崖
                  </text>
                  <text x="190" y="100" fontSize="15" fill="#2D4A5E" fontWeight="700">
                    ω<tspan dy="4" fontSize="10.5">1</tspan><tspan dy="-9" dx="-5" fontSize="10">CK</tspan>
                  </text>
                </>
              ) : (
                <>
                  <line x1="12" y1="142" x2="210" y2="142" stroke="#1D1B18" strokeWidth="1.5" opacity="0.35" />
                  <path d="M16 136 L126 94 L204 64" fill="none" stroke="#2D4A5E" strokeWidth="2.4" />
                  {[
                    [28, 131],
                    [50, 123],
                    [72, 114],
                    [92, 107],
                    [110, 100],
                    [126, 94],
                  ].map(([cx, cy], idx) => (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r={idx === 5 ? 5 : 3.5}
                      fill={idx === 5 ? '#9E3B2B' : '#2D4A5E'}
                    />
                  ))}
                  <line x1="212" y1="16" x2="212" y2="146" stroke="#2D4A5E" strokeWidth="3.2" />
                  <rect x="212" y="16" width="38" height="130" fill="#2D4A5E" fillOpacity="0.22" />
                  <text x="16" y="32" fontSize="15" fontWeight="700" fill="#2D4A5E">
                    铜门外（集合论眼）
                  </text>
                  <text x="16" y="54" fontSize="14" fill="#534E45">
                    可数步平缓登上坡沿
                  </text>
                  <text x="86" y="74" fontSize="14" fontWeight="700" fill="#9E3B2B">
                    坡沿 ω<tspan dy="3.5" fontSize="10">1</tspan><tspan dy="-8" dx="-4.5" fontSize="9.5">CK</tspan>
                  </text>
                  <text x="122" y="128" fontSize="14" fill="#534E45">
                    无名可数阶
                  </text>
                  <text x="216" y="76" fontSize="14" fontWeight="700" fill="#2D4A5E">
                    高墙
                  </text>
                  <text x="220" y="98" fontSize="15" fontWeight="700" fill="#2D4A5E">
                    ω<tspan dy="3.5" fontSize="10.5">1</tspan>
                  </text>
                </>
              )}
            </svg>
            <div className="mt-2 text-[13px] text-[var(--ink-secondary)] px-1">
              {lens === 'inside' ? (
                <RichMathText text="崖下可计算长阶：$0 \\to ε_{0} \\to Γ_{0} \\to \\text{BHO} \\to \\text{KPM} \\to \\cdots < ω_{1}^{CK}$" />
              ) : (
                <RichMathText text="门外缓坡顺序：$α_{0} < α_{1} < α_{2} < \\cdots \\to ω_{1}^{CK} < \\text{无名可数阶} < ω_{1}$" />
              )}
            </div>
          </div>

          <div className="md:col-span-6 space-y-2.5">
            {lens === 'inside' ? (
              <>
                <div className="text-[15px] font-bold text-[var(--ink-primary)]">
                  内部性质：可容许性（<MathFormula expr="Σ_{1}" />-有界 / 递归正则）
                </div>
                <p className="text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                  <RichMathText text="因为不存在任何可计算或超算术映射能把 $ω$ 共尾地映到 $ω_{1}^{CK}$，站在只认程序与黑字签谱的铜门里，每一套合法签谱、甚至 ZFC 的证明论序数，都被死死拦在 $ω_{1}^{CK}$ 之下——它表现得像一道攀不上去的垂直绝崖。" />
                </p>
              </>
            ) : (
              <>
                <div className="text-[15px] font-bold text-[var(--accent-wall)]">
                  外部真相：仍是可数序数，共尾度仅为 <MathFormula expr="\mathrm{cf}(ω_{1}^{CK}) = ω" />
                </div>
                <p className="text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                  <RichMathText text="跳出程序限制，站在外部集合论视野看，$ω_{1}^{CK}$ 只是可数个可计算序数的上确界，只需一列普通的可数步子 $α_{0} < α_{1} < α_{2} < \\cdots$（虽不可计算，但确实存在）就能平缓走上坡沿。越过它之后，还有浩瀚无垠的无名可数序数，一路伸向远方真正不可数的第一面高墙 $ω_{1}$。" />
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Step-back side-by-side interactive test */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* True Well-Ordered Stair */}
        <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-bg)] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
              <span className="text-[15px] font-bold text-[var(--ink-primary)] flex items-center gap-1.5">
                <StepDownIcon className="w-4 h-4 text-[var(--accent-wall)]" />
                真阶：巴赫曼–霍华德序数退步试验
              </span>
              <span className="text-[12px] font-semibold px-2 py-0.5 rounded-sm bg-[var(--accent-wall)]/12 text-[var(--accent-wall)]">
                良序 · 必落底
              </span>
            </div>

            <div className="mt-3.5 rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-3.5">
              <div className="text-[12px] text-[var(--ink-secondary)]">当前靴底所踏门台</div>
              <div className="mt-1 text-[20px] font-bold text-[var(--ink-primary)]">
                <MathFormula expr={currentTrue.expr} />
              </div>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                <RichMathText text={currentTrue.desc} />
              </p>
            </div>

            {/* Breadcrumb trail of finite drops */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {TRUE_STAIR_DROPS.slice(0, trueStep + 1).map((item, idx) => (
                <span
                  key={idx}
                  className={`inline-flex items-center rounded-sm px-2 py-1 text-[13px] border ${
                    idx === trueStep
                      ? 'border-[var(--accent-wall)] bg-[var(--accent-wall)]/12 font-bold text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <MathFormula expr={item.expr} />
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex flex-wrap gap-2">
            <button
              type="button"
              disabled={atThreshold}
              onClick={() => setTrueStep((s) => Math.min(TRUE_STAIR_DROPS.length - 1, s + 1))}
              className="min-h-[42px] px-4 py-2 text-[14px] font-medium rounded-sm bg-[var(--accent-wall)] text-[#F6F3EC] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              {atThreshold ? '已重重落回门槛 0' : '往回退一步 ↓'}
            </button>
            <button
              type="button"
              onClick={() => setTrueStep(0)}
              className="min-h-[42px] px-3.5 py-2 text-[14px] rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)] cursor-pointer hover:border-[var(--accent-wall)]"
            >
              回到高台重试
            </button>
          </div>
        </div>

        {/* Harrison Pseudo-Well-Ordering */}
        <div className="rounded-sm border border-[var(--accent-seal)]/45 bg-[var(--paper-bg)] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
              <span className="text-[15px] font-bold text-[var(--accent-seal)] flex items-center gap-1.5">
                <StepDownIcon className="w-4 h-4" />
                假阶：哈里森伪良序 <MathFormula expr="ω_{1}^{CK} \cdot (1 + η)" />
              </span>
              <span className="text-[12px] font-semibold px-2 py-0.5 rounded-sm bg-[var(--accent-seal)]/12 text-[var(--accent-seal)]">
                {lens === 'inside' ? '程序查不出破绽' : '暗藏无底坠落'}
              </span>
            </div>

            {lens === 'inside' ? (
              <div className="mt-3.5 space-y-3">
                <p className="text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                  <RichMathText text="当前在**铜门内（程序眼）**。无论你派哪一套可计算或超算术检查法往下搜寻，都永远找不到那条无底的坠落链：" />
                </p>
                <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-3.5">
                  <div className="text-[13px] font-bold text-[var(--ink-primary)]">
                    {COMPUTABLE_PROBES[probeIdx].label}
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                    <RichMathText text={COMPUTABLE_PROBES[probeIdx].result} />
                  </p>
                </div>
                <p className="text-[13px] text-[var(--accent-seal)]">
                  提示：点击上方「推开后门走出铜门」，立刻看见隐藏在稠密尾部中的真正无底链。
                </p>
              </div>
            ) : (
              <div className="mt-3.5 space-y-3">
                <p className="text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                  <RichMathText text="当前已**走出铜门外（集合论眼）**。稠密尾部 $ω_{1}^{CK} \\cdot η$（$η$ 同构于有理数 $\\mathbb{Q}$）暴露无遗——每退一步，脚下总能插入更低的一块，永无门槛：" />
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)]">
                  {harrisonChain.map((expr, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-sm border border-[var(--accent-seal)]/40 bg-[var(--accent-seal)]/8 px-2 py-1 text-[13px] font-medium text-[var(--ink-primary)]"
                    >
                      <MathFormula expr={expr} />
                    </span>
                  ))}
                  <span className="inline-flex items-center px-2 py-1 text-[13px] font-bold text-[var(--accent-seal)]">
                    &gt; ··· 永不落底
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex flex-wrap gap-2">
            {lens === 'inside' ? (
              <>
                <button
                  type="button"
                  onClick={() => setProbeIdx((p) => (p + 1) % COMPUTABLE_PROBES.length)}
                  className="min-h-[42px] px-4 py-2 text-[14px] font-medium rounded-sm bg-[var(--ink-primary)] text-[#F6F3EC] cursor-pointer"
                >
                  换一套程序继续查探
                </button>
                <button
                  type="button"
                  onClick={() => setLens('outside')}
                  className="min-h-[42px] px-3.5 py-2 text-[14px] font-medium rounded-sm border border-[var(--accent-seal)] text-[var(--accent-seal)] bg-[var(--paper-card)] cursor-pointer"
                >
                  走出铜门看破绽 →
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setHarrisonDrops((d) => Math.min(10, d + 1))}
                  className="min-h-[42px] px-4 py-2 text-[14px] font-medium rounded-sm bg-[var(--accent-seal)] text-[#F6F3EC] cursor-pointer"
                >
                  继续往下退一步（已退 {harrisonDrops} 步，仍无底）
                </button>
                <button
                  type="button"
                  onClick={() => setHarrisonDrops(1)}
                  className="min-h-[42px] px-3.5 py-2 text-[14px] rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)] cursor-pointer"
                >
                  拉回麻绳重来
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
