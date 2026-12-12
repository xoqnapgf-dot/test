import React, { useState } from 'react';
import { M, Op, SS, SYM, V } from './MathExpr';

/* ============================================================================
 * 图一：三种“反复叠一层”与封面/封底不对称（为何无 ω − 1）
 * ==========================================================================*/
type LayerOp = 'add' | 'mul' | 'pow';
type CoverMode = 'base' | 'strip' | 'back';

export const LayeringDiagram: React.FC = () => {
  const [tab, setTab] = useState<'ops' | 'cover' | 'trap'>('ops');
  const [op, setOp] = useState<LayerOp>('pow');
  const [step, setStep] = useState<number>(3); // 1,2,3,4,5(limit)
  const [coverMode, setCoverMode] = useState<CoverMode>('base');
  const [probeDepth, setProbeDepth] = useState<number>(5);

  const isLimit = step === 5;

  const opMeta: Record<
    LayerOp,
    { label: string; bookMetaphor: string; limit: React.ReactNode; rule: React.ReactNode }
  > = {
    add: {
      label: '接在后面（加）',
      bookMetaphor: '把一整叠无尽书页首尾排开，一叠接一叠往后摆。',
      limit: SYM.w2(),
      rule: (
        <M>
          <V>x</V> ↦ <V>x</V> + ω
        </M>
      ),
    },
    mul: {
      label: '页里套页（乘）',
      bookMetaphor: '把已有那一叠的每一张纸剖开，各自夹进一整叠无尽书页。',
      limit: SYM.ww(),
      rule: (
        <M>
          <V>x</V> ↦ <V>x</V> · ω
        </M>
      ),
    },
    pow: {
      label: '往底垫层（次方）',
      bookMetaphor: '把整叠的排法拿来规定层数，往最底下再垫一层 ω（注意不是戴在塔顶）。',
      limit: SYM.e0(),
      rule: (
        <M>
          <V>x</V> ↦ ω<sup><V>x</V></sup>
        </M>
      ),
    },
  };

  const renderStepExpr = () => {
    if (isLimit) return opMeta[op].limit;
    if (op === 'add') {
      return step === 1 ? (
        <M>ω</M>
      ) : (
        <M>
          ω · {step} = {Array.from({ length: step }, () => 'ω').join(' + ')}
        </M>
      );
    }
    if (op === 'mul') {
      return step === 1 ? (
        <M>ω</M>
      ) : (
        <M>
          ω<sup>{step}</sup>
        </M>
      );
    }
    if (step === 1) return <M>ω</M>;
    if (step === 2)
      return (
        <M>
          <span className="diag-base-hl">ω</span>
          <sup>ω</sup>
        </M>
      );
    if (step === 3)
      return (
        <M>
          <span className="diag-base-hl">ω</span>
          <sup>
            ω<sup>ω</sup>
          </sup>
        </M>
      );
    return (
      <M>
        <span className="diag-base-hl">ω</span>
        <sup>
          ω
          <sup>
            ω<sup>ω</sup>
          </sup>
        </sup>
      </M>
    );
  };

  return (
    <figure className="diag-card" aria-label="三种叠一层与封面封底不对称图解">
      <div className="diag-header">
        <div>
          <span className="diag-kicker">图一 · 第一节对照</span>
          <h4 className="diag-title">三种“反复叠一层”与封面 / 封底的不对称</h4>
        </div>
        <div className="diag-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ops'}
            onClick={() => setTab('ops')}
            className={`diag-tab ${tab === 'ops' ? 'is-active' : ''}`}
          >
            三种叠法
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'cover'}
            onClick={() => setTab('cover')}
            className={`diag-tab ${tab === 'cover' ? 'is-active' : ''}`}
          >
            封面与封底
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'trap'}
            onClick={() => setTab('trap')}
            className={`diag-tab ${tab === 'trap' ? 'is-active' : ''}`}
          >
            {SYM.e0()} 常见误区
          </button>
        </div>
      </div>

      {tab === 'ops' && (
        <div className="diag-body">
          <div className="diag-pills">
            {(['add', 'mul', 'pow'] as LayerOp[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setOp(key)}
                className={`diag-pill ${op === key ? 'is-active' : ''}`}
              >
                {opMeta[key].label}
              </button>
            ))}
          </div>

          <p className="diag-desc">
            <strong>{opMeta[op].label}</strong> · 迭代规则 {opMeta[op].rule}：{opMeta[op].bookMetaphor}
          </p>

          <div className="diag-step-row">
            <span className="diag-label">推进步数：</span>
            <div className="diag-step-btns">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStep(n)}
                  className={`diag-step-btn ${step === n ? 'is-active' : ''}`}
                >
                  {n === 5 ? '折口收口' : `第 ${n} 步`}
                </button>
              ))}
            </div>
          </div>

          <div className="diag-stage">
            <div className="diag-result-bar">
              <span className="diag-label">{isLimit ? '汇聚处（最小不动点/极限）：' : `第 ${step} 步位置：`}</span>
              <span className="diag-expr-lg">{renderStepExpr()}</span>
            </div>

            {op === 'add' && (
              <div className="diag-stacks-row">
                {Array.from({ length: isLimit ? 4 : step }).map((_, i) => (
                  <div key={i} className="diag-omega-block">
                    <div className="diag-omega-lines" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="diag-block-cap">第 {i + 1} 叠 ω</span>
                  </div>
                ))}
                {isLimit && (
                  <>
                    <span className="diag-ellipsis">⋯</span>
                    <div className="diag-limit-marker">
                      <span className="diag-limit-tag">{SYM.w2()}</span>
                      <span className="diag-limit-sub">青边折口</span>
                    </div>
                  </>
                )}
              </div>
            )}

            {op === 'mul' && (
              <div className="diag-nest-wrap">
                {Array.from({ length: isLimit ? 4 : step }).map((_, i) => {
                  const isCur = i === (isLimit ? 3 : step - 1);
                  return (
                    <div
                      key={i}
                      className={`diag-nest-box ${isCur ? 'is-active' : ''}`}
                      style={{
                        marginLeft: `${i * 1.15}rem`,
                        borderColor: isCur ? 'var(--fold-color)' : 'var(--rule-strong)',
                      }}
                    >
                      <span className="diag-nest-cap">
                        {i === 0 ? (
                          <>外层第 1 重：<M>ω</M>（整叠无尽书页）</>
                        ) : (
                          <>↳ 剖开上层每一页，内夹整叠 ω → <M>ω<sup>{i + 1}</sup></M></>
                        )}
                      </span>
                    </div>
                  );
                })}
                {isLimit && (
                  <div className="diag-note-inline mt-1">
                    全部有限重套叠汇聚于青边折口 <strong>{SYM.ww()}</strong>（仍是可数序数，且远小于 {SYM.e0()}）。
                  </div>
                )}
              </div>
            )}

            {op === 'pow' && (
              <div className="diag-tower-wrap">
                {isLimit ? (
                  <div className="diag-tower-limit">
                    <div className="diag-tower-col">
                      <span className="diag-tower-chip">⋯</span>
                      <span className="diag-tower-chip">底垫 ω</span>
                      <span className="diag-tower-chip">底垫 ω</span>
                      <span className="diag-tower-chip is-new">新垫 ω 仍在最底</span>
                    </div>
                    <div className="diag-tower-explain">
                      <p>
                        把整串 <M>ω, ω<sup>ω</sup>, ω<sup>ω<sup>ω</sup></sup>, ⋯</M> 汇聚于 <strong>{SYM.e0()}（头回锁）</strong>。
                      </p>
                      <p className="mt-1">
                        往 {SYM.e0()} <strong>最底下</strong>再垫一层 ω，得到的 <M>ω<sup>ε<sub>0</sub></sup></M> 恰好把整座无限高塔向下挪了一格——形状完全不变，故 <M>ω<sup>ε<sub>0</sub></sup> = ε<sub>0</sub></M>。
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="diag-tower-col">
                    {Array.from({ length: step }).map((_, i) => {
                      const isBottomNew = i === step - 1 && step > 1;
                      return (
                        <div key={i} className={`diag-tower-chip ${isBottomNew ? 'is-new' : ''}`}>
                          <span>
                            {i === 0 && step === 1
                              ? '初始一叠：ω'
                              : isBottomNew
                                ? '本步新垫在塔底的底数：ω'
                                : i === 0
                                  ? '最顶层的旧指数：ω'
                                  : '上一步已有的中间层：ω'}
                          </span>
                        </div>
                      );
                    })}
                    {step > 1 && (
                      <p className="diag-note-inline mt-2">
                        朱红框标出本步新增的那一层：做 <M><V>x</V> ↦ ω<sup><V>x</V></sup></M> 时，原来整座塔被抬上去当<strong>指数</strong>，新的一层 ω 垫在<strong>最底</strong>。
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'cover' && (
        <div className="diag-body">
          <div className="diag-pills">
            <button
              type="button"
              onClick={() => setCoverMode('base')}
              className={`diag-pill ${coverMode === 'base' ? 'is-active' : ''}`}
            >
              原册 <M>ω</M>
            </button>
            <button
              type="button"
              onClick={() => setCoverMode('strip')}
              className={`diag-pill ${coverMode === 'strip' ? 'is-active' : ''}`}
            >
              前加 / 撕封面：<M>1 + ω = ω</M>
            </button>
            <button
              type="button"
              onClick={() => setCoverMode('back')}
              className={`diag-pill ${coverMode === 'back' ? 'is-active' : ''}`}
            >
              后加封底：<M>ω + 1 &gt; ω</M>
            </button>
          </div>

          <div className="diag-stage">
            <div className="diag-page-strip">
              {coverMode === 'strip' && (
                <div className="diag-page-cell is-accent">
                  <span className="diag-pg-old">封面</span>
                  <span className="diag-pg-new">编为 0</span>
                </div>
              )}
              {[0, 1, 2, 3, 4].map((n) => (
                <div key={n} className="diag-page-cell">
                  <span className="diag-pg-old">页 {n}</span>
                  <span className="diag-pg-new">
                    {coverMode === 'strip' ? `编为 ${n + 1}` : `编为 ${n}`}
                  </span>
                </div>
              ))}
              {coverMode === 'back' && (
                <div className="diag-page-cell is-probe">
                  <span className="diag-pg-old">⋯ 页 {probeDepth}</span>
                  <span className="diag-pg-new">后还有 {probeDepth + 1}</span>
                </div>
              )}
              <span className="diag-ellipsis">⋯</span>
              {coverMode === 'back' && (
                <div className="diag-page-cell is-seal">
                  <span className="diag-pg-old">青边封底</span>
                  <span className="diag-pg-new">位置 ω</span>
                </div>
              )}
            </div>

            {coverMode === 'base' && (
              <p className="diag-note-inline">
                原册 <M>ω = &#123;0, 1, 2, 3, ⋯&#125;</M> 有起点 0，但没有“最后一页”。
              </p>
            )}
            {coverMode === 'strip' && (
              <p className="diag-note-inline">
                在最左侧加一张封面（或撕掉原封面 0），只要把后面所有页顺次挪一个编号，整本册子的先后形状与 <M>ω</M> <strong>完全同构</strong>：<M>1 + ω = ω</M>。
              </p>
            )}
            {coverMode === 'back' && (
              <div className="space-y-2">
                <p className="diag-note-inline">
                  在无尽书页<strong>右侧</strong>加封底，多出一个必须跨过全部自然数才到达的位置 <M>ω</M>（故整本序型 <M>ω + 1 &gt; ω</M>）。试着从封底往左摸“紧挨着它的前一页”：
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setProbeDepth((d) => (d > 100000 ? 5 : d * 10))}
                    className="diag-action-btn"
                  >
                    往左再逼近一次（当前页 {probeDepth}）
                  </button>
                  <span className="diag-small-muted">
                    页 {probeDepth} 与封底之间仍夹着无穷多页 {probeDepth + 1}, {probeDepth + 2}, ⋯ ——所以不存在 <M>ω − 1</M>。
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'trap' && (
        <div className="diag-body">
          <div className="diag-compare-grid">
            <div className="diag-mini-box is-warn">
              <div className="diag-mini-head">
                <M>ω<sup>ε<sub>0</sub></sup> = ε<sub>0</sub></M>
                <span className="diag-badge-warn">原地踏步</span>
              </div>
              <p>往底垫一层 ω 叠不动，因为 {SYM.e0()} 本身已是 <M>α ↦ ω<sup>α</sup></M> 的不动点。</p>
            </div>
            <div className="diag-mini-box is-warn">
              <div className="diag-mini-head">
                <M>ε<sub>0</sub> · 2 = ε<sub>0</sub> + ε<sub>0</sub></M>
                <span className="diag-badge-warn">只是前后排队</span>
              </div>
              <p>不是“两座塔摞起来”，甚至小于 <M>ε<sub>0</sub> · ω = ω<sup>ε<sub>0</sub>+1</sup></M>，离 {SYM.e1()} 差得极远。</p>
            </div>
            <div className="diag-mini-box is-ok">
              <div className="diag-mini-head">
                <M>ε<sub>0</sub> + 1 → ω<sup>ε<sub>0</sub>+1</sup> → ⋯ → ε<sub>1</sub></M>
                <span className="diag-badge-ok">正确迈出</span>
              </div>
              <p>先多翻过去孤零零 1 张白纸得到 <M>ε<sub>0</sub> + 1</M>，再从它起步反复往底垫 ω，汇聚处才是 {SYM.e1()}。</p>
            </div>
          </div>
        </div>
      )}
    </figure>
  );
};

/* ============================================================================
 * 图二：Madore 单层折叠器 ψ(α) 与墨圈闭包 C(α)
 * ==========================================================================*/
interface MadoreStop {
  id: string;
  shortLabel: React.ReactNode;
  alpha: React.ReactNode;
  value: React.ReactNode;
  name: React.ReactNode;
  upperPos: number; // 0..100 visual track across [0, ε_{Ω+1}+]
  lowerPos: number; // 0..100 visual track inside < Ω
  inOmegaZone: boolean;
  status: 'advancing' | 'stalled' | 'breakthrough' | 'ceiling';
  statusText: string;
  newRelease: React.ReactNode;
  closureSteps: React.ReactNode[];
  note: React.ReactNode;
}

const MADORE_STOPS: MadoreStop[] = [
  {
    id: 'm0',
    shortLabel: <M>0</M>,
    alpha: <M>0</M>,
    value: SYM.e0(),
    name: '头回锁',
    upperPos: 2,
    lowerPos: 12,
    inOmegaZone: false,
    status: 'advancing',
    statusText: '起步',
    newRelease: '无（没有 ξ < 0，不放行任何借签）',
    closureSteps: [
      <><M><V>C</V><sub>0</sub>(0) = &#123;0, 1, ω, Ω&#125;</M></>,
      <>不含 Ω 的部分在 +, ·, <Op>exp</Op> 下生成全部 <M>&lt; ε<sub>0</sub></M></>,
      <>含 Ω 的非退化项（如 Ω+1, Ω<sup>ω</sup>）全部 ≥ Ω（退化项如 Ω·0=0 仅得已有 0, 1）</>,
    ],
    note: <>在 Ω 以下，第一个漏网的最小序数是 {SYM.e0()}。</>,
  },
  {
    id: 'm1',
    shortLabel: <M>1</M>,
    alpha: <M>1</M>,
    value: SYM.e1(),
    name: '第二道锁',
    upperPos: 8,
    lowerPos: 20,
    inOmegaZone: false,
    status: 'advancing',
    statusText: '推进',
    newRelease: <><M>0</M> 首次满足 <M>0 &lt; 1</M> 且在圈中 → 吐出 <M>ψ(0) = ε<sub>0</sub></M></>,
    closureSteps: [
      <><M><V>C</V><sub>1</sub>(1)</M> 迎来新成员 <M>ε<sub>0</sub></M></>,
      <>随后 <M>ε<sub>0</sub> + 1, ω<sup>ε<sub>0</sub>+1</sup>, ω<sup>ω<sup>ε<sub>0</sub>+1</sup></sup>, ⋯</M> 逐轮入圈</>,
      <>与 Ω 相交恰好填满至 <M>ε<sub>1</sub></M></>,
    ],
    note: <>因为有了 <M>ε<sub>0</sub></M> 与 <M>1</M>，加法自动跨出 <M>ε<sub>0</sub> + 1</M>，再由幂塔扫到 {SYM.e1()}。</>,
  },
  {
    id: 'mw',
    shortLabel: SYM.w(),
    alpha: SYM.w(),
    value: <M>ε<sub>ω</sub></M>,
    name: '整串锁之折口',
    upperPos: 15,
    lowerPos: 27,
    inOmegaZone: false,
    status: 'advancing',
    statusText: '推进',
    newRelease: <>全部有限自然数 <M>0, 1, 2, ⋯</M> 获放行 → 吐出 <M>ε<sub>0</sub>, ε<sub>1</sub>, ε<sub>2</sub>, ⋯</M></>,
    closureSteps: [
      <>对每个 <M><V>n</V> &lt; ω</M>，<M><V>n</V> ∈ <V>C</V>(ω)</M> 且 <M><V>n</V> &lt; ω</M></>,
      <>全部 <M>ε<sub><V>n</V></sub></M> 入圈并在 +, ·, <Op>exp</Op> 下闭合</>,
      <>下方最小缺口为 <M>sup<sub><V>n</V></sub> ε<sub><V>n</V></sub> = ε<sub>ω</sub></M></>,
    ],
    note: <>一般地，对一切 <M>α &lt; ζ<sub>0</sub></M>，均有 <M>ψ(α) = ε<sub>α</sub></M>。</>,
  },
  {
    id: 'mz0',
    shortLabel: SYM.z0(),
    alpha: SYM.z0(),
    value: SYM.z0(),
    name: '首次锁号自咬',
    upperPos: 25,
    lowerPos: 36,
    inOmegaZone: false,
    status: 'stalled',
    statusText: '追上自己',
    newRelease: <><M>ε<sub>0</sub>, ε<sub>ε<sub>0</sub></sub>, ⋯</M> 依次自喂入圈，逼近 {SYM.z0()}</>,
    closureSteps: [
      <><M>ψ(0)=ε<sub>0</sub></M> → <M>ψ(ε<sub>0</sub>)=ε<sub>ε<sub>0</sub></sub></M> → <M>ψ(ε<sub>ε<sub>0</sub></sub>)=⋯</M></>,
      <>全部停在 <M>ζ<sub>0</sub></M> 严格下方</>,
      <><M>ζ<sub>0</sub></M> 自身不在墨圈 <M><V>C</V>(ζ<sub>0</sub>)</M> 中 → <M>ψ(ζ<sub>0</sub>) = ζ<sub>0</sub></M></>,
    ],
    note: <>编号与值重合：<M>α = ζ<sub>0</sub> = ψ(ζ<sub>0</sub>)</M>（小说里的“深锁自咬”）。</>,
  },
  {
    id: 'mz0p1',
    shortLabel: <M>ζ<sub>0</sub>+1</M>,
    alpha: <M>ζ<sub>0</sub> + 1</M>,
    value: SYM.z0(),
    name: '死水停滞（不变！）',
    upperPos: 32,
    lowerPos: 36,
    inOmegaZone: false,
    status: 'stalled',
    statusText: '停滞不动',
    newRelease: <>无！虽然 <M>ζ<sub>0</sub> &lt; ζ<sub>0</sub> + 1</M>，但 <M>ζ<sub>0</sub> ∉ <V>C</V>(ζ<sub>0</sub> + 1)</M>，被第二道门槛拦死！</>,
    closureSteps: [
      <>两道门槛缺一不可：① <M>ξ &lt; α</M>；② <M>ξ ∈ <V>C</V><sub><V>n</V></sub>(α)</M></>,
      <>因无法先造出 <M>ζ<sub>0</sub></M>，墨圈可数部分一丁点没长</>,
      <>故 <M>ψ(ζ<sub>0</sub> + 1) = ζ<sub>0</sub></M>（铁钩纹丝不动）</>,
    ],
    note: <>这是最关键的伏笔：对 <M>ζ<sub>0</sub> ≤ α &lt; Ω</M> 中任意大的可数序数，铁钩全都钉死在 {SYM.z0()}。</>,
  },
  {
    id: 'mOm',
    shortLabel: SYM.Om(),
    alpha: SYM.Om(),
    value: SYM.z0(),
    name: '抵梁头（仍差一页！）',
    upperPos: 45,
    lowerPos: 36,
    inOmegaZone: true,
    status: 'stalled',
    statusText: '差一页放行',
    newRelease: <>无！<M>Ω</M> 虽在墨圈 <M><V>C</V><sub>0</sub>(Ω)</M> 里，但不满足<strong>严格小于</strong> <M>ξ &lt; Ω</M></>,
    closureSteps: [
      <><M>Ω ∈ <V>C</V><sub>0</sub>(Ω)</M>（已在圈中，已就位）</>,
      <>但门槛要求 <M>ξ &lt; α = Ω</M>，所以 <M>Ω</M> 本身还差 1 步放行</>,
      <>因此 <M>ψ(Ω) = ζ<sub>0</sub></M>——这就是 Madore 基准值！</>,
    ],
    note: <>记清：<M>ψ(Ω) = ζ<sub>0</sub></M>，而它自己把“<M>Ω</M>”这枚梁头牌挂在了 <M>ζ<sub>0</sub></M> 头上。</>,
  },
  {
    id: 'mOmp1',
    shortLabel: <M>Ω+1</M>,
    alpha: <M>Ω + 1</M>,
    value: <M>ε<sub>ζ<sub>0</sub>+1</sub></M>,
    name: '借签破冰！',
    upperPos: 52,
    lowerPos: 48,
    inOmegaZone: true,
    status: 'breakthrough',
    statusText: '破冰越锁',
    newRelease: <><M>Ω</M> <strong>首次同时满足</strong> <M>Ω ∈ <V>C</V><sub>0</sub></M> 与 <M>Ω &lt; Ω+1</M> → 吐出 <M>ψ(Ω) = ζ<sub>0</sub></M>！</>,
    closureSteps: [
      <><M>ζ<sub>0</sub> = ψ(Ω)</M> 正式掉进下层墨圈 <M><V>C</V><sub>1</sub>(Ω+1)</M></>,
      <>注意：此后喂入可数的 <M>ψ(ζ<sub>0</sub>+1)</M> 仍等于 <M>ζ<sub>0</sub></M>（不越界）</>,
      <>靠 <M>ζ<sub>0</sub></M> 在 +, ·, <Op>exp</Op> 下闭合 → 下方新缺口 <M>ε<sub>ζ<sub>0</sub>+1</sub></M></>,
    ],
    note: <>两道门槛齐开！借来的一张高处牌，只凭“本就在 <M><V>C</V><sub>0</sub></M> 里”，把死水 {SYM.z0()} 砸进了墨圈。</>,
  },
  {
    id: 'mOm2',
    shortLabel: <M>Ω·2</M>,
    alpha: <M>Ω · 2</M>,
    value: SYM.z1(),
    name: <>第二道深锁（≠ ζ<sub>0</sub>·2）</>,
    upperPos: 60,
    lowerPos: 58,
    inOmegaZone: true,
    status: 'advancing',
    statusText: '梁牌翻倍',
    newRelease: <>全部 <M>Ω + β</M>（<M>β &lt; ζ<sub>1</sub></M>）放行 → 依次吐出 <M>ε<sub>ζ<sub>0</sub>+β</sub></M></>,
    closureSteps: [
      <>对 <M>1 ≤ β &lt; ζ<sub>1</sub></M>，有 <M>ψ(Ω + β) = ε<sub>ζ<sub>0</sub>+β</sub></M></>,
      <>在 <M>Ω + ζ<sub>1</sub></M> 到 <M>Ω + Ω = Ω·2</M> 整段再次停滞于 <M>ζ<sub>1</sub></M></>,
      <>注意对比：<M>ζ<sub>0</sub> · 2 &lt; ε<sub>ζ<sub>0</sub>+1</sub> = ψ(Ω+1) ≪ ζ<sub>1</sub> = ψ(Ω·2)</M></>,
    ],
    note: <><strong>错题本重点</strong>：翻倍的是梁上限号 <M>Ω</M>，不是下方结果 <M>ζ<sub>0</sub></M>；<M>ψ(Ω·2) = ζ<sub>1</sub></M> 跟 <M>ζ<sub>0</sub>·2</M> 毫无关系。</>,
  },
  {
    id: 'mOmSq',
    shortLabel: <M>Ω<sup>2</sup></M>,
    alpha: <M>Ω<sup>2</sup></M>,
    value: SYM.h0(),
    name: <>第三层首锁 η<sub>0</sub></>,
    upperPos: 67,
    lowerPos: 66,
    inOmegaZone: true,
    status: 'advancing',
    statusText: '推进',
    newRelease: <>全部 <M>Ω · (1 + β)</M>（<M>β &lt; η<sub>0</sub></M>）放行 → 吐出全部 <M>ζ<sub>β</sub></M></>,
    closureSteps: [
      <>先有 <M>ψ(Ω·2) = ζ<sub>1</sub></M>, <M>ψ(Ω·3) = ζ<sub>2</sub></M>, <M>ψ(Ω·ζ<sub>0</sub>) = ζ<sub>ζ<sub>0</sub></sub></M></>,
      <>上确界为首个满足 <M>ζ<sub>α</sub> = α</M> 的不动点 <M>η<sub>0</sub> = φ<sub>3</sub>(0)</M></>,
    ],
    note: <>梁上一次“页里套页”（<M>Ω · Ω = Ω<sup>2</sup></M>），下方扫平整条 ζ 序列。</>,
  },
  {
    id: 'mOmOm',
    shortLabel: <M>Ω<sup>Ω</sup></M>,
    alpha: <M>Ω<sup>Ω</sup></M>,
    value: SYM.G0(),
    name: '费弗曼–许特序数',
    upperPos: 74,
    lowerPos: 74,
    inOmegaZone: true,
    status: 'breakthrough',
    statusText: '扫平二元维布伦',
    newRelease: <>对全部 <M>1 ≤ ξ &lt; Γ<sub>0</sub></M>，放行 <M>Ω<sup>ξ</sup></M> → 吐出 <M>φ<sub>1+ξ</sub>(0)</M></>,
    closureSteps: [
      <><M>ψ(Ω<sup>ω</sup>) = φ<sub>ω</sub>(0)</M> → <M>ψ(Ω<sup>ε<sub>0</sub></sup>) = φ<sub>ε<sub>0</sub></sub>(0)</M> → ⋯</>,
      <>汇聚于首个满足 <M>φ<sub>α</sub>(0) = α</M> 的 <M>Γ<sub>0</sub></M>（<M>|<Op>ATR</Op><sub>0</sub>|</M>）</>,
      <>若此前把 Ω 错换成可数 <M>κ = Γ<sub>0</sub></M>，恰在此步 <M>κ<sup>κ</sup></M> 把 <M>κ</M> 吞空破功！</>,
    ],
    note: <>也正是自 <M>Ω<sup>ω</sup> / Ω<sup>Ω</sup></M> 起，Madore <M>ψ</M> 与 Buchholz 1986 <M>ψ<sub>0</sub></M> 主节点取值相同（细步如 Ω<sup>Ω</sup>+1 仍不同）。</>,
  },
  {
    id: 'mAck',
    shortLabel: <M>Ω<sup>Ω<sup>2</sup></sup></M>,
    alpha: <M>Ω<sup>Ω<sup>2</sup></sup></M>,
    value: <M>φ(1, 0, 0, 0)</M>,
    name: '阿克曼序数（1951）',
    upperPos: 80,
    lowerPos: 80,
    inOmegaZone: true,
    status: 'advancing',
    statusText: '横扫四格',
    newRelease: <>放行 <M>Ω<sup>Ω·<V>n</V></sup></M> 等项，越过整个三元维布伦 <M>φ(α, β, γ)</M></>,
    closureSteps: [
      <>三元维布伦函数直谓生成全部 <M>&lt; φ(1, 0, 0, 0)</M></>,
      <>最小缺口为 Ackermann (1951) 序数</>,
    ],
    note: <>勿与自然数上的“阿克曼函数”混淆，也与更大的小维布伦序数区分开。</>,
  },
  {
    id: 'mSVO',
    shortLabel: <M>Ω<sup>Ω<sup>ω</sup></sup></M>,
    alpha: <M>Ω<sup>Ω<sup>ω</sup></sup></M>,
    value: <Op>SVO</Op>,
    name: '小维布伦序数',
    upperPos: 85,
    lowerPos: 86,
    inOmegaZone: true,
    status: 'advancing',
    statusText: '横扫有限格',
    newRelease: <>放行全部 <M>Ω<sup>Ω<sup><V>n</V></sup></sup></M>（<M><V>n</V> &lt; ω</M>）</>,
    closureSteps: [
      <>覆盖一切有限多变元维布伦记号 <M>φ(a<sub><V>n</V></sub>, …, a<sub>0</sub>)</M></>,
      <>其良序性在 {SYM.ACA0()} 上等价于克鲁斯卡尔树定理</>,
    ],
    note: <>数得清的任意多排格，在借签里只占三层角标。</>,
  },
  {
    id: 'mLVO',
    shortLabel: <M>Ω<sup>Ω<sup>Ω</sup></sup></M>,
    alpha: <M>Ω<sup>Ω<sup>Ω</sup></sup></M>,
    value: <Op>LVO</Op>,
    name: '大维布伦序数',
    upperPos: 90,
    lowerPos: 91,
    inOmegaZone: true,
    status: 'advancing',
    statusText: '横扫超限格',
    newRelease: <>格位下标本身升至超限直谓序数</>,
    closureSteps: [
      <>覆盖小说第一节末“把排格位数排进折口”的终点</>,
      <>此时在梁上才仅仅搭起 3 层 <M>Ω</M> 幂塔</>,
    ],
    note: <>再往上垫 4 层、5 层、6 层 <M>Ω</M>，仍远未耗尽这单单一层 <M>Ω</M>。</>,
  },
  {
    id: 'mBHO',
    shortLabel: <M>ε<sub>Ω+1</sub></M>,
    alpha: <M>ε<sub>Ω+1</sub></M>,
    value: <Op>BHO</Op>,
    name: '巴赫曼–霍华德序数',
    upperPos: 95,
    lowerPos: 97,
    inOmegaZone: true,
    status: 'ceiling',
    statusText: '顶梁头回锁',
    newRelease: <>放行全部有限高 Ω 幂塔：<M>Ω, Ω<sup>Ω</sup>, Ω<sup>Ω<sup>Ω</sup></sup>, ⋯</M></>,
    closureSteps: [
      <>对一切 <M><V>n</V> &lt; ω</M>，<V>n</V> 层 Ω 幂塔均可由 +, ·, <Op>exp</Op> 造出</>,
      <>它们的上确界是 <M>ε<sub>Ω+1</sub></M>（大于 Ω 的最小 ε-数）</>,
      <>下方最小缺口为 <M>ψ(ε<sub>Ω+1</sub>) = <Op>BHO</Op></M>（<M>|<Op>KP</Op>ω| = |<Op>ID</Op><sub>1</sub>|</M>）</>,
    ],
    note: <>小说第三节的终点：单层 <M>ψ</M> 所能到达的最高处。</>,
  },
  {
    id: 'mBHOp1',
    shortLabel: <M>ε<sub>Ω+1</sub>+1</M>,
    alpha: <M>ε<sub>Ω+1</sub> + 1</M>,
    value: <Op>BHO</Op>,
    name: '永久停滞（撞墙！）',
    upperPos: 100,
    lowerPos: 97,
    inOmegaZone: true,
    status: 'ceiling',
    statusText: '永久封死',
    newRelease: <>无！因 <M>ψ</M> 永远只输出 <M>&lt; Ω</M>，梁上仅靠 +, ·, <Op>exp</Op> <strong>永远造不出 <M>ε<sub>Ω+1</sub></M></strong>！</>,
    closureSteps: [
      <>对任何 <M>α ≥ ε<sub>Ω+1</sub></M>，数学归纳得 <M><V>C</V>(α) ⊆ ε<sub>Ω+1</sub></M></>,
      <>故 <M>ε<sub>Ω+1</sub> ∉ <V>C</V>(ε<sub>Ω+1</sub> + 1)</M>，无法放行</>,
      <>铁钩对一切更大 <M>α</M> 永久定死在 <M>ψ(ε<sub>Ω+1</sub>) = <Op>BHO</Op></M></>,
    ],
    note: <>破局只能像小说第四节那样，引入第二层不可数基数 <M>Ω<sub>2</sub></M> 与新函数 <M>ψ<sub>1</sub></M> 替 <M>Ω<sub>1</sub></M> 编号。</>,
  },
];

const KAPPA_LABELS: React.ReactNode[] = [
  <M>0</M>,
  <M>1</M>,
  SYM.w(),
  SYM.z0(),
  <M>ζ<sub>0</sub>+1</M>,
  <M>κ</M>,
  <M>κ+1</M>,
  <M>κ·2</M>,
  <M>κ<sup>2</sup></M>,
  <M>κ<sup>κ</sup></M>,
  <M>κ<sup>κ<sup>2</sup></sup></M>,
  <M>κ<sup>κ<sup>ω</sup></sup></M>,
  <M>κ<sup>κ<sup>κ</sup></sup></M>,
  <M>ε<sub>κ+1</sub></M>,
  <M>ε<sub>κ+1</sub>+1</M>,
];

export const MadoreFolderDiagram: React.FC = () => {
  const [idx, setIdx] = useState<number>(6); // Default to Ω+1 (the aha breakthrough!)
  const [badKappa, setBadKappa] = useState<boolean>(false);
  const stop = MADORE_STOPS[idx];
  const brokenAtKappa = badKappa && idx >= 9;
  const ceilPct = badKappa ? 74 : 95;

  return (
    <figure className="diag-card" aria-label="Madore 单层折叠函数与墨圈闭包交互模拟器">
      <div className="diag-header">
        <div>
          <span className="diag-kicker">图二 · 第二至三节对照</span>
          <h4 className="diag-title">
            Madore 单层折叠器 <M>ψ(α) = min&#123;β &lt; {badKappa ? 'κ' : 'Ω'} : β ∉ <V>C</V>(α)&#125;</M>
          </h4>
        </div>
        <label className="diag-switch">
          <input
            type="checkbox"
            checked={badKappa}
            onChange={(e) => setBadKappa(e.target.checked)}
          />
          <span>反例实验：把 Ω 换成可数 <M>κ = Γ<sub>0</sub></M></span>
        </label>
      </div>

      <div className="diag-body">
        <div className="diag-selector-bar">
          <button
            type="button"
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
            className="diag-nav-btn"
          >
            ← 上一档
          </button>
          <span className="diag-counter">
            限号 α 第 {idx + 1} / {MADORE_STOPS.length} 档
          </span>
          <button
            type="button"
            onClick={() => setIdx((i) => Math.min(MADORE_STOPS.length - 1, i + 1))}
            disabled={idx === MADORE_STOPS.length - 1}
            className="diag-nav-btn"
          >
            下一档 →
          </button>
        </div>

        <div className="diag-stop-grid" role="group" aria-label="选择限号 α">
          {MADORE_STOPS.map((s, i) => {
            const st = badKappa && i >= 9 ? 'ceiling' : s.status;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setIdx(i)}
                className={`diag-stop-btn ${i === idx ? 'is-active' : ''} is-${st}`}
              >
                {badKappa ? KAPPA_LABELS[i] : s.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Dual-tier ledger schematic */}
        <div className="diag-folder-tiers">
          {/* Upper ledger */}
          <div className={`diag-tier is-upper ${brokenAtKappa ? 'is-broken' : ''}`}>
            <div className="diag-tier-meta">
              <span className="diag-tier-name">
                {badKappa ? (
                  <>假高凳 · 可数旧黄册起点 <M>κ = Γ<sub>0</sub></M></>
                ) : (
                  <>顶梁《上簿》· 限号轨道（基数 {SYM.aleph1()}，下方永远填不满）</>
                )}
              </span>
              <span className={`diag-status-chip is-${brokenAtKappa ? 'ceiling' : stop.status}`}>
                {brokenAtKappa ? '黄册被吞空 · 破功' : stop.statusText}
              </span>
            </div>

            <div className="diag-track" aria-hidden="true">
              <div className="diag-track-omega-line" style={{ left: '45%' }} />
              <div className="diag-track-ceil-line" style={{ left: `${ceilPct}%` }} />
              <div
                className="diag-track-reach"
                style={{ width: `${Math.min(stop.upperPos, ceilPct)}%` }}
              />
              <div className="diag-track-pin" style={{ left: `${stop.upperPos}%` }} />
            </div>

            <div className="diag-track-ticks">
              <span className="diag-tick is-start">0</span>
              <span className="diag-tick is-mid" style={{ left: '45%' }}>
                {badKappa ? <M>κ</M> : <M>Ω</M>}
              </span>
              <span
                className={`diag-tick ${badKappa ? 'is-mid' : 'is-end'}`}
                style={badKappa ? { left: '74%' } : undefined}
              >
                {badKappa ? <M>κ<sup>κ</sup>（吞满线）</M> : <M>ε<sub>Ω+1</sub>（封顶）</M>}
              </span>
            </div>
          </div>

          {/* Hook gate indicator */}
          <div className="diag-gate-row">
            <div className="diag-gate-line" aria-hidden="true" />
            <div className="diag-gate-pill">
              <span className="diag-gate-title">放行门槛（ξ &lt; α 且 ξ ∈ <V>C</V>(α)）：</span>
              <span>
                {brokenAtKappa ? (
                  <>当 α 达到 <M>κ<sup>κ</sup></M>，墨圈在 κ 以下已无任何空位，铁钩直接弹回 κ 本身。</>
                ) : (
                  stop.newRelease
                )}
              </span>
            </div>
            <div className="diag-gate-line" aria-hidden="true" />
          </div>

          {/* Lower ledger */}
          <div className={`diag-tier is-lower ${brokenAtKappa ? 'is-broken' : ''}`}>
            <div className="diag-tier-meta">
              <span className="diag-tier-name">
                石槽《总簿》· 墨圈落影 <M><V>C</V>(α) ∩ {badKappa ? 'κ' : 'Ω'}</M>（始终可数，基数 {SYM.aleph0()}）
              </span>
              <span className="diag-expr-md">
                {brokenAtKappa ? (
                  <span className="diag-broken-text">空集 ∅（无漏页）</span>
                ) : (
                  <>
                    <M>ψ(</M>{badKappa ? KAPPA_LABELS[idx] : stop.alpha}<M>) = </M>
                    <strong>{stop.value}</strong>
                    <span className="diag-val-cn"> · {stop.name}</span>
                  </>
                )}
              </span>
            </div>

            <div className="diag-track is-lower-track" aria-hidden="true">
              <div
                className="diag-track-pages"
                style={{ width: `${brokenAtKappa ? 100 : stop.lowerPos}%` }}
              />
              {!brokenAtKappa && (
                <div className="diag-track-hook" style={{ left: `${stop.lowerPos}%` }} />
              )}
            </div>

            <div className="diag-track-labels">
              <span>封面 0（压实段）</span>
              <span>{brokenAtKappa ? <M>已淹没至 κ</M> : <>红钩 = 头一张漏页</>}</span>
              <span style={{ whiteSpace: 'nowrap' }}>{badKappa ? <M>κ = Γ<sub>0</sub></M> : <M>≪ Ω</M>}</span>
            </div>
          </div>
        </div>

        {/* Stepwise closure derivation */}
        <div className="diag-closure-box">
          <div className="diag-closure-title">本档墨圈闭包过程：</div>
          {brokenAtKappa ? (
            <p className="diag-note-inline">
              当 <M>κ = Γ<sub>0</sub></M> 时，前几档（0, 1, ω, κ, κ+1, κ·2, κ<sup>2</sup>）看似正常；但对一切 <M>1 ≤ ξ &lt; Γ<sub>0</sub></M>，铁钩依次吐出 <M>φ<sub>1+ξ</sub>(0)</M>。到了 <M>α = κ<sup>κ</sup></M>，所有这些序数一起入圈，其上确界恰好等于 <M>Γ<sub>0</sub> = κ</M>，把借来的整本黄册淹没一空。换成不可数基数 <M>Ω = ω<sub>1</sub></M> 后，可数集 <M><V>C</V>(α)</M> 的势 {SYM.aleph0()} 严格小于 {SYM.aleph1()}，此类淹没永不可能发生。
            </p>
          ) : (
            <>
              <ol className="diag-closure-list">
                {stop.closureSteps.map((st, i) => (
                  <li key={i}>{st}</li>
                ))}
              </ol>
              <p className="diag-note-inline mt-2">{stop.note}</p>
            </>
          )}
        </div>
      </div>
    </figure>
  );
};

/* ============================================================================
 * 图三：Buchholz 多层重梁架梯 ψ_ν(α) 与“有限步磕回封面”演示
 * ==========================================================================*/
interface LadderStage {
  key: string;
  label: React.ReactNode;
  activeTiers: number[]; // indices in TIERS (0 = bottom Ω0, 4 = top Ωω)
  expression: React.ReactNode;
  theory: React.ReactNode;
  explanation: React.ReactNode;
  descentChain: React.ReactNode[];
}

const TIERS = [
  { id: 4, sym: <M>Ω<sub>ω</sub></M>, desc: <>总梁 · 奇异极限基数（前 ω 层之并）</> },
  { id: 3, sym: <M>Ω<sub>3</sub> = ω<sub>3</sub></M>, desc: <>第三重《上簿》· 替 Ω<sub>2</sub> 编号</> },
  { id: 2, sym: <M>Ω<sub>2</sub> = ω<sub>2</sub></M>, desc: <>第二重《上簿》· 替 Ω<sub>1</sub> 编号</> },
  { id: 1, sym: <M>Ω<sub>1</sub> = ω<sub>1</sub></M>, desc: <>第一重《上簿》· 替可数层编号</> },
  { id: 0, sym: <M>Ω<sub>0</sub> = 1</M>, desc: <>底层《总簿》· 所有落钩结果均在此（可数）</> },
];

const LADDER_STAGES: LadderStage[] = [
  {
    key: 'l1',
    label: '1. 单层卡死在 BHO',
    activeTiers: [1, 0],
    expression: (
      <M>
        ψ<sub>0</sub>(ε<sub>Ω<sub>1</sub>+1</sub>) = <Op>BHO</Op>
      </M>
    ),
    theory: (
      <M>
        <Op>KP</Op>ω / <Op>ID</Op><sub>1</sub>
      </M>
    ),
    explanation: <>只启用 Ω<sub>1</sub> 与底层 Ω<sub>0</sub> 时，第一重梁只能一路叠到 <M>ε<sub>Ω<sub>1</sub>+1</sub></M>，自己叫不出它的名字。</>,
    descentChain: [
      <M>ψ<sub>0</sub>(ε<sub>Ω<sub>1</sub>+1</sub>)</M>,
      <M>ψ<sub>0</sub>(Ω<sub>1</sub><sup>Ω<sub>1</sub><sup>4</sup></sup>)</M>,
      <M>ψ<sub>0</sub>(Ω<sub>1</sub><sup>Ω<sub>1</sub></sup>) = Γ<sub>0</sub></M>,
      <M>ψ<sub>0</sub>(Ω<sub>1</sub><sup>2</sup>) = ζ<sub>0</sub></M>,
      <M>ψ<sub>0</sub>(Ω<sub>1</sub>) = ε<sub>0</sub></M>,
      <M>ω<sup>3</sup></M>,
      <M>7</M>,
      <M>0（硬布封面）</M>,
    ],
  },
  {
    key: 'l2',
    label: <>2. 请 Ω<sub>2</sub> 替 Ω<sub>1</sub> 叫名</>,
    activeTiers: [2, 1],
    expression: (
      <M>
        ψ<sub>1</sub>(Ω<sub>2</sub>) = ε<sub>Ω<sub>1</sub>+1</sub>
      </M>
    ),
    theory: <>（位于 [Ω<sub>1</sub>, Ω<sub>2</sub>) 内的中间编号牌）</>,
    explanation: <>打开第一重梁的墨圈 <M><V>C</V><sub>1</sub>(Ω<sub>2</sub>)</M>：在 Ω<sub>2</sub> 下方迭代 <M>ψ<sub>1</sub></M>（<M>Ω<sub>1</sub> → Ω<sub>1</sub><sup>2</sup> → Ω<sub>1</sub><sup>Ω<sub>1</sub></sup> → ⋯</M>），头一张漏页正是 <M>ε<sub>Ω<sub>1</sub>+1</sub></M>！</>,
    descentChain: [
      <M>ψ<sub>1</sub>(Ω<sub>2</sub>)</M>,
      <M>ψ<sub>1</sub>(ψ<sub>1</sub>(Ω<sub>1</sub><sup>2</sup>))</M>,
      <M>ψ<sub>1</sub>(Ω<sub>1</sub>) = Ω<sub>1</sub><sup>2</sup></M>,
      <M>ψ<sub>1</sub>(0) = Ω<sub>1</sub></M>,
      <M>Γ<sub>0</sub></M>,
      <M>ε<sub>0</sub></M>,
      <M>0（硬布封面）</M>,
    ],
  },
  {
    key: 'l3',
    label: '3. 逐层回落，跨过 BHO',
    activeTiers: [2, 1, 0],
    expression: (
      <M>
        ψ<sub>0</sub>(Ω<sub>2</sub> + 1) &gt; ψ<sub>0</sub>(Ω<sub>2</sub>) = <Op>BHO</Op>
      </M>
    ),
    theory: <>迈向 <M><Op>ID</Op><sub>2</sub></M>（极限 <M>ψ<sub>0</sub>(Ω<sub>3</sub>)</M>）</>,
    explanation: <>注意 <M>ψ<sub>0</sub>(ε<sub>Ω<sub>1</sub>+1</sub> + 1)</M> 仍卡在 BHO（因 <M>Ω<sub>2</sub></M> 尚未放行）；必须把限号直接推至 <M>Ω<sub>2</sub> + 1</M>，让本就在圈里的 <M>Ω<sub>2</sub></M> 抽闩，<M>ψ<sub>0</sub>(Ω<sub>2</sub>) = <Op>BHO</Op></M> 才入圈，得 <M>ψ<sub>0</sub>(Ω<sub>2</sub> + 1) = <Op>BHO</Op> · ω</M>。</>,
    descentChain: [
      <M>ψ<sub>0</sub>(Ω<sub>2</sub> + 1)</M>,
      <M>ψ<sub>0</sub>(Ω<sub>2</sub>) = <Op>BHO</Op></M>,
      <M>ψ<sub>0</sub>(Ω<sub>1</sub><sup>Ω<sub>1</sub><sup>ω</sup></sup>)</M>,
      <M>ψ<sub>0</sub>(Ω<sub>1</sub>) = ε<sub>0</sub></M>,
      <M>2</M>,
      <M>0（硬布封面）</M>,
    ],
  },
  {
    key: 'l4',
    label: '4. 叠完有限重 → 总梁 BO',
    activeTiers: [4, 3, 2, 1, 0],
    expression: (
      <M>
        ψ<sub>0</sub>(Ω<sub>ω</sub>) = sup<sub><V>n</V>&lt;ω</sub> ψ<sub>0</sub>(Ω<sub><V>n</V></sub>) = <Op>BO</Op>
      </M>
    ),
    theory: (
      <M>
        {SYM.Pi11CA0()} / <Op>ID</Op><sub>&lt;ω</sub>
      </M>
    ),
    explanation: <>请 Ω<sub>3</sub> 破 Ω<sub>2</sub>、Ω<sub>4</sub> 破 Ω<sub>3</sub>……把全部有限重暗槽收拢在总梁 <M>Ω<sub>ω</sub></M> 之下，落回底层即逆向数学五大系统最强者 {SYM.Pi11CA0()} 的证明论序数。</>,
    descentChain: [
      <M>ψ<sub>0</sub>(Ω<sub>ω</sub>)</M>,
      <M>ψ<sub>0</sub>(Ω<sub>5</sub>)</M>,
      <M>ψ<sub>0</sub>(Ω<sub>2</sub>) = <Op>BHO</Op></M>,
      <M>ε<sub>0</sub></M>,
      <M>0（硬布封面）</M>,
    ],
  },
  {
    key: 'l5',
    label: '5. 总梁叠到头 → TFBO',
    activeTiers: [4, 3, 2, 1, 0],
    expression: (
      <M>
        ψ<sub>0</sub>(ε<sub>Ω<sub>ω</sub>+1</sub>) = <Op>TFBO</Op>
      </M>
    ),
    theory: (
      <M>
        {SYM.Pi11CABI()} / <Op>ID</Op><sub>ω</sub> / <Op>KPl</Op>
      </M>
    ),
    explanation: <>连总梁 <M>Ω<sub>ω</sub></M> 自身也继续拼接、嵌套并垫层至 <M>ε<sub>Ω<sub>ω</sub>+1</sub></M>，这是 Buchholz (1986) 整套记号系统的极限；即便深到此处，落回底层依然是可数序数。</>,
    descentChain: [
      <M>ψ<sub>0</sub>(ε<sub>Ω<sub>ω</sub>+1</sub>)</M>,
      <M>ψ<sub>0</sub>(Ω<sub>ω</sub><sup>Ω<sub>ω</sub></sup>)</M>,
      <M>ψ<sub>0</sub>(Ω<sub>ω</sub>) = <Op>BO</Op></M>,
      <M>ψ<sub>0</sub>(Ω<sub>3</sub>)</M>,
      <M>0（硬布封面）</M>,
    ],
  },
];

export const BuchholzLadderDiagram: React.FC = () => {
  const [stageIdx, setStageIdx] = useState<number>(2);
  const [backStep, setBackStep] = useState<number>(0);

  const stage = LADDER_STAGES[stageIdx];
  const atCover = backStep === stage.descentChain.length - 1;

  const selectStage = (i: number) => {
    setStageIdx(i);
    setBackStep(0);
  };

  return (
    <figure className="diag-card" aria-label="Buchholz 多层折叠暗槽架梯图解">
      <div className="diag-header">
        <div>
          <span className="diag-kicker">图三 · 第四节对照</span>
          <h4 className="diag-title">Buchholz (1986) 多层重梁架梯 <M>ψ<sub>ν</sub>(α)</M></h4>
        </div>
      </div>

      <div className="diag-body">
        <div className="diag-pills">
          {LADDER_STAGES.map((st, i) => (
            <button
              key={st.key}
              type="button"
              onClick={() => selectStage(i)}
              className={`diag-pill ${i === stageIdx ? 'is-active' : ''}`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="diag-ladder-layout">
          <div className="diag-ladder-stack">
            {TIERS.map((tier) => {
              const active = stage.activeTiers.includes(tier.id);
              const isBottom = tier.id === 0;
              return (
                <div
                  key={tier.id}
                  className={`diag-beam-row ${active ? 'is-active' : ''} ${isBottom ? 'is-bottom' : ''}`}
                >
                  <span className="diag-beam-sym">{tier.sym}</span>
                  <span className="diag-beam-desc">{tier.desc}</span>
                  <span className="diag-beam-state">
                    {active ? (isBottom ? '落钩产出' : '参与放行 ↓') : '未动用'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="diag-ladder-panel">
            <div className="diag-ladder-expr">{stage.expression}</div>
            <div className="diag-ladder-theory">对应系统：{stage.theory}</div>
            <p className="diag-note-inline mt-2">{stage.explanation}</p>

            <div className="diag-descent-box">
              <div className="diag-descent-head">
                <span>往回翻示例（验证良序必落地）：</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setBackStep((s) => (s < stage.descentChain.length - 1 ? s + 1 : 0))
                    }
                    className="diag-action-btn"
                  >
                    {atCover ? '重新掀回深处' : '往左翻一步 ↓'}
                  </button>
                </div>
              </div>
              <div className="diag-descent-trail">
                {stage.descentChain.slice(0, backStep + 1).map((node, i) => (
                  <span
                    key={i}
                    className={`diag-descent-node ${i === stage.descentChain.length - 1 ? 'is-cover' : ''}`}
                  >
                    {i > 0 && <span className="diag-gt"> &gt; </span>}
                    {node}
                  </span>
                ))}
              </div>
              {atCover && (
                <p className="diag-cover-hit">
                  啪——共 {stage.descentChain.length - 1} 步严格递降，砸回硬布封面 0。无论高梁架了多少重，往下走永远有限步终止。
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
};

/* ============================================================================
 * 图四：丘奇–克莱尼序数与哈里森伪良序 ω₁^CK · (1 + η) 双视角剖面
 * ==========================================================================*/
const RATIONAL_STEPS = ['0', '−1', '−2', '−3', '−4', '−5', '−6', '−7', '−8'];

const PROBE_PROGRAMS: { name: string; steps: React.ReactNode[] }[] = [
  {
    name: '查法甲 · 贪心挑最深页',
    steps: [
      <>第 1 步：落入后段某副本的 <M>ω<sup>2</sup></M> 处</>,
      <>第 2 步：退至该副本 {SYM.e0()}</>,
      <>第 3 步：退至该副本起点 0</>,
      <>第 4 步：程序按规则跨回更早子集最小元 → 停！</>,
    ],
  },
  {
    name: '查法乙 · 专盯折口冷缝',
    steps: [
      <>第 1 步：采样可计算子集 <V>S</V>（非空）</>,
      <>第 2 步：由 Harrison 定理，<V>S</V> 必含最小元</>,
      <>第 3 步：14 步内锁定该最小元 → 停！</>,
    ],
  },
  {
    name: '查法丙 · 嵌套超算术筛查',
    steps: [
      <>第 1 步：引入有限次乃至可计算超限次停机神谕</>,
      <>第 2 步：输出仍属超算术集合（<M><SS base="Δ" sup="1" sub="1" /></M>）</>,
      <>第 3 步：依旧找不到无限降链，踩实底停住！</>,
    ],
  },
];

export const HarrisonCliffDiagram: React.FC = () => {
  const [view, setView] = useState<'internal' | 'external'>('internal');
  const [progIdx, setProgIdx] = useState<number>(0);
  const [rulerPct, setRulerPct] = useState<number>(52);
  const [dropCount, setDropCount] = useState<number>(2);

  const isExternal = view === 'external';

  const getRulerVerdict = () => {
    if (!isExternal) {
      return (
        <>
          内部视角下（当前尺位 {rulerPct}%），尺子前后在所有程序与超算术探针面前均显硬实，没有任何可计算判准能告诉你这一刀是插早了、插晚了、还是刚好。切换右上角「外部视角（ZFC 天光）」可揭晓真实落点。
        </>
      );
    }
    if (rulerPct < 41) {
      return '外部揭晓 · 竹尺插早了：尺子左侧还漏掉了大批明明可计算、往回一定磕回封面的真良序！';
    }
    if (rulerPct > 45) {
      return (
        <>
          外部揭晓 · 竹尺插晚了：尺子已扎进有理数 η 假影区；因为 <Op>ℚ</Op> 没有最小元，尺子左边永远还缩着更早掉进去的假影，根本没有“头一张假影”！
        </>
      );
    }
    return (
      <>
        外部揭晓 · 你目测停在了真假接缝 {SYM.w1ck()} 附近——但集合 <V>H</V> 中前段全体 {SYM.w1ck()} 既非可计算也非超算术，没有任何程序能算准这一刀的位置。
      </>
    );
  };

  return (
    <figure className="diag-card" aria-label="哈里森伪良序与丘奇克莱尼序数内外双视角剖面图">
      <div className="diag-header">
        <div>
          <span className="diag-kicker">图四 · 第六至七节对照</span>
          <h4 className="diag-title">
            哈里森伪良序 <M><SS base="ω" sup="CK" sub="1" /> · (1 + η)</M> 与 {SYM.w1ck()} 的崖 / 坡切换
          </h4>
        </div>
        <div className="diag-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!isExternal}
            onClick={() => setView('internal')}
            className={`diag-tab ${!isExternal ? 'is-active' : ''}`}
          >
            内部视角（铁钩 / 程序）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isExternal}
            onClick={() => setView('external')}
            className={`diag-tab ${isExternal ? 'is-active' : ''}`}
          >
            外部视角（ZFC 天光）
          </button>
        </div>
      </div>

      <div className="diag-body">
        {/* Part A: Harrison ordering */}
        <div className="diag-sub-heading">
          <span>A. 赵文的枣木签：可计算全序 <M>(<V>H</V>, ≺)</M></span>
          <span className="diag-small-muted">
            {isExternal ? '已掀开迷雾：显露真实序型' : '迷雾遮蔽：仅允许程序 / 超算术探测'}
          </span>
        </div>

        <div className="diag-harrison-bar-wrap">
          <div className={`diag-harrison-bar ${isExternal ? 'is-external' : 'is-internal'}`}>
            <div className="diag-h-left">
              <span>{isExternal ? <>前段真路：{SYM.w1ck()}（良序）</> : <>表面处处硬实 · 无法分辨分界</>}</span>
            </div>
            <div className="diag-h-right">
              {isExternal ? (
                <div className="diag-h-copies">
                  <span>⋯</span>
                  <span><M>q=−1</M></span>
                  <span>⋯</span>
                  <span><M>q=−½</M></span>
                  <span>⋯</span>
                  <span><M>q=0</M></span>
                  <span>⋯</span>
                  <span><M>q=1</M></span>
                  <span>⋯</span>
                </div>
              ) : (
                <span>可计算非空子集皆有最小元</span>
              )}
            </div>
            <div
              className="diag-ruler-line"
              style={{ left: `${rulerPct}%` }}
              aria-hidden="true"
            />
          </div>

          <div className="diag-ruler-ctrl">
            <label htmlFor="harrison-ruler" className="diag-label">
              拖动竹尺试图切开真假两半：
            </label>
            <input
              id="harrison-ruler"
              type="range"
              min={12}
              max={88}
              value={rulerPct}
              onChange={(e) => setRulerPct(Number(e.target.value))}
              className="diag-range"
            />
          </div>
          <p className="diag-note-inline">{getRulerVerdict()}</p>
        </div>

        {!isExternal ? (
          <div className="diag-probe-panel">
            <div className="diag-pills">
              {PROBE_PROGRAMS.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setProgIdx(i)}
                  className={`diag-pill ${i === progIdx ? 'is-active' : ''}`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <ul className="diag-closure-list mt-2" style={{ listStyleType: 'none', paddingLeft: 0 }}>
              {PROBE_PROGRAMS[progIdx].steps.map((st, i) => (
                <li key={i}>{st}</li>
              ))}
            </ul>
            <p className="diag-small-muted mt-2">
              提示：点击右上角切换至「外部视角（ZFC 天光）」，看清赵文膝头那条永不落地的真实降链。
            </p>
          </div>
        ) : (
          <div className="diag-probe-panel is-revealed">
            <div className="diag-descent-head">
              <span><strong>非超算术降链</strong>（沿有理数副本 <M>q<sub>0</sub> &gt; q<sub>1</sub> &gt; q<sub>2</sub> &gt; ⋯</M> 往左抽）：</span>
              <button
                type="button"
                onClick={() => setDropCount((c) => c + 1)}
                className="diag-action-btn is-danger"
              >
                赵文再翻一页（已翻 {dropCount} 页，未见封面）
              </button>
            </div>
            <div className="diag-descent-trail mt-2">
              {Array.from({ length: Math.min(dropCount, RATIONAL_STEPS.length) }).map((_, i) => (
                <span key={i} className="diag-descent-node is-falling">
                  {i > 0 && <span className="diag-gt"> ≻ </span>}
                  副本({RATIONAL_STEPS[i]})
                </span>
              ))}
              {dropCount > RATIONAL_STEPS.length && (
                <span className="diag-descent-node is-falling">
                  {' '}≻ ⋯ ≻ 副本(−{dropCount - 1}) ≻ ⋯ 永不落地
                </span>
              )}
            </div>
            <p className="diag-note-inline mt-2">
              每一步都严格更靠左、绝不回头；但要把这些副本逐个精确挑出而不误坠回左端实底，需要<strong>非超算术</strong>信息——任何有限长程序都串不出这条链。
            </p>
          </div>
        )}

        {/* Part B: Two boundaries map */}
        <div className="diag-sub-heading mt-6">
          <span>B. 两道完全不同的边界：{SYM.w1ck()} 与首个不可数序数 <M>Ω = ω<sub>1</sub></M></span>
        </div>

        <div className="diag-boundary-grid">
          <div className="diag-b-seg is-comp">
            <div className="diag-b-title">可计算序数段</div>
            <div className="diag-b-items">
              <M>0, ω, ε<sub>0</sub>, Γ<sub>0</sub>, <Op>SVO</Op>, <Op>BHO</Op>, <Op>BO</Op>, <Op>TFBO</Op>, |<Op>KPi</Op>|, |<Op>KPM</Op>|, …, |<Op>ZFC</Op>|</M>
            </div>
            <div className="diag-b-foot">基数 {SYM.aleph0()} · 可按程序写出 · 妹妹的契在此段内</div>
          </div>

          <div className={`diag-b-wall ${isExternal ? 'is-slope' : 'is-cliff'}`}>
            <div className="diag-b-wall-sym">{SYM.w1ck()}</div>
            <div className="diag-b-wall-tag">{isExternal ? '外部看：一道坡' : '内部看：垂直崖'}</div>
            <div className="diag-b-wall-desc">
              {isExternal ? (
                <>存在不可计算的 ω-序列 <M>α<sub>0</sub> &lt; α<sub>1</sub> &lt; ⋯ → <SS base="ω" sup="CK" sub="1" /></M>（<M><Op>cf</Op> = ω</M>），仍可数！</>
              ) : (
                <>没有任何可计算递增列能逼近其顶（容许序数 <M><V>L</V><sub><SS base="ω" sup="CK" sub="1" /></sub> ⊨ <Op>KP</Op></M>）。</>
              )}
            </div>
          </div>

          <div className="diag-b-seg is-noncomp">
            <div className="diag-b-title">无名可数良序荒原</div>
            <div className="diag-b-items">
              <M><SS base="ω" sup="CK" sub="2" />, <SS base="ω" sup="CK" sub="3" />, …</M> 及不可数多个不可定义可数良序
            </div>
            <div className="diag-b-foot">每个序数本身仍可数、仍良序；整段含 {SYM.aleph1()} 个序数</div>
          </div>

          <div className="diag-b-wall is-omega1">
            <div className="diag-b-wall-sym">
              <M>Ω = ω<sub>1</sub></M>
            </div>
            <div className="diag-b-wall-tag">《上簿》入口</div>
            <div className="diag-b-wall-desc">基数首次跃升至 {SYM.aleph1()}，共尾度即使在 ZFC 中也不可数。</div>
          </div>
        </div>
      </div>
    </figure>
  );
};
