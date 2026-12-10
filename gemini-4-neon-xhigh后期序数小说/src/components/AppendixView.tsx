import React, { useState } from 'react';
import {
  CORRESPONDENCE_ENTRIES,
  FOLDING_COMPARISON,
  PTO_TABLE,
  MISTAKE_CORRECTIONS,
} from '../data/appendix';
import { MathFormula, RichMathText } from './MathText';
import { CollapseDiagram } from './CollapseDiagram';
import { StepBackLab } from './StepBackLab';
import { ScaffoldDiagram } from './ScaffoldDiagram';
import { ChevronIcon } from './Icons';

export const APPENDIX_SECTIONS = [
  { id: 'app-collapse', numeral: '附一', title: '折叠机制与起点核对' },
  { id: 'app-scaffold', numeral: '附二', title: '多墙递签与大基数脚手架' },
  { id: 'app-harrison', numeral: '附三', title: '退步、假阶与悬崖缓坡' },
  { id: 'app-correspondence', numeral: '附四', title: '正文逐折数学对照' },
  { id: 'app-pto', numeral: '附五', title: '序数与公理系统总表' },
  { id: 'app-mistakes', numeral: '附六', title: '错题本逐条核正' },
];

interface AppendixViewProps {
  onJumpToNovel: (paragraphId: string) => void;
  onReturnToNovel: () => void;
}

export const AppendixView: React.FC<AppendixViewProps> = ({
  onJumpToNovel,
  onReturnToNovel,
}) => {
  const [secFilter, setSecFilter] = useState<string>('all');
  const [openProofs, setOpenProofs] = useState<Record<string, boolean>>({});

  const toggleProof = (id: string) => {
    setOpenProofs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredEntries =
    secFilter === 'all'
      ? CORRESPONDENCE_ENTRIES
      : CORRESPONDENCE_ENTRIES.filter((e) => e.sectionId === secFilter);

  return (
    <div className="mx-auto max-w-[58rem] px-4 sm:px-8 pt-8 sm:pt-12 pb-28">
      {/* Appendix Header */}
      <header className="mb-10 border-b border-[var(--border-strong)] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[13px] font-bold tracking-[0.2em] text-[var(--accent-wall)]">
            《回阶》别册 · 数学附录
          </div>
          <button
            type="button"
            onClick={onReturnToNovel}
            className="min-h-[38px] px-3.5 py-1.5 text-[14px] font-medium rounded-[2px] border border-[var(--border-strong)] bg-[var(--paper-card)] text-[var(--ink-primary)] hover:border-[var(--accent-seal)] hover:text-[var(--accent-seal)] transition-colors cursor-pointer"
          >
            ← 返回正文小说
          </button>
        </div>

        <h1 className="mt-4 text-[28px] sm:text-[36px] font-bold tracking-[0.06em] text-[var(--ink-primary)] leading-tight">
          从维布伦尽头到丘奇–克莱尼序数
        </h1>
        <p className="mt-3 text-[15px] sm:text-[16px] leading-relaxed text-[var(--ink-secondary)] max-w-[44rem]">
          本附录将小说《回阶》中的每一处意象与人物抉择，逐段映射回严格的序数折叠函数、证明论序数分析与可计算性理论；所有定义、取值、公理系统与年份均经多源核实，并标明定理所需条件及去条件反例。
        </p>

        {/* Quick Anchor Strip */}
        <nav aria-label="附录分节导航" className="mt-6 flex flex-wrap gap-2">
          {APPENDIX_SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-[14px] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)] hover:border-[var(--accent-wall)] hover:text-[var(--accent-wall)] transition-colors"
            >
              <span className="text-[12px] font-bold text-[var(--accent-wall)]">{s.numeral}</span>
              <span>{s.title}</span>
            </a>
          ))}
        </nav>
      </header>

      <div className="space-y-16">
        {/* ================= 附一：折叠函数机制与起点核对 ================= */}
        <section id="app-collapse" data-nav-section="app-collapse" className="scroll-mt-16">
          <div className="mb-5">
            <div className="text-[13px] font-bold tracking-[0.18em] text-[var(--accent-wall)]">
              附一 · 核心机制
            </div>
            <h2 className="mt-1.5 text-[22px] sm:text-[26px] font-bold text-[var(--ink-primary)]">
              折叠函数：为何大数必须不可数，结果却始终可数可计算
            </h2>
          </div>

          {/* Three Core Questions Directly Answered */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4">
              <div className="text-[14px] font-bold text-[var(--accent-wall)]">
                ① 为什么借来的高墙必须不可数？
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                <RichMathText text="闭包 $C(α)$ 从有限种子经有限元运算生成，基数恒为 $\\aleph_{0}$。只有基准界 $Ω$ 不可数（如 $ω_{1}$，基数 $\\aleph_{1} > \\aleph_{0}$）且正则，才能保证 $C(α) \\cap Ω$ 永远填不满 $[0, Ω)$，从而下方**必定存在头一个未占用的空白门台** $ψ(α) < Ω$。" />
              </p>
            </div>
            <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4">
              <div className="text-[14px] font-bold text-[var(--accent-seal)]">
                ② 为什么号牌再大，结果仍可数、仍可计算？
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                <RichMathText text="高墙刻痕只当「顺序标签」，并非把不可数数压扁。由于 $ψ(α) < ω_{1}$，输出必然可数；而真正落到纸面的记号系统 $(OT, \\prec)$ 只是一套有限字符的语法项和原始递归比较规则，本身完全可写成程序，序型严格低于 $ω_{1}^{CK}$。" />
              </p>
            </div>
            <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4">
              <div className="text-[14px] font-bold text-[var(--ink-primary)]">
                ③「不可数」到底在哪一步真正出场？
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                <RichMathText text="程序运行比较记号大小时，根本用不到不可数集合。不可数正则基数只在元数学中**证明这套记号系统确实是良序**（不存在无限递降链）时出场；且正如 Rathjen (1994) 所示，即便在良序证明中也可改用对应的可数递归大序数替代。" />
              </p>
            </div>
          </div>

          {/* Interactive Collapse Diagram */}
          <CollapseDiagram />

          {/* Side-by-side Madore vs Buchholz Verified Table */}
          <div className="mt-8">
            <h3 className="text-[18px] sm:text-[20px] font-bold text-[var(--ink-primary)]">
              Madore 单墙 <MathFormula expr="ψ(α)" /> 与 Buchholz 多墙 <MathFormula expr="ψ_{0}(α)" /> 精确取值对照
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              <RichMathText text="两者起点完全不同：Madore 内置 $+, \\cdot, \\text{exp}$ 与种子 $\\{0,1,ω,Ω\\}$，从 $ψ(0)=ε_{0}$ 起步；Buchholz (1986) 仅内置加法 $+$ 与带正常形约束 $ξ \\in C_{μ}(ξ)$ 的 $ψ_{μ}$，从 $ψ_{0}(0)=1$、$ψ_{0}(Ω_{1})=ε_{0}$ 起步。**阅读不同文献时务必先核对起点，切勿串读。**" />
            </p>

            {/* Desktop table (md+) */}
            <div className="hidden md:block mt-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-bg)]">
              <table className="w-full border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[var(--border-strong)] bg-[var(--paper-card)] text-[13px] font-bold text-[var(--ink-secondary)]">
                    <th className="py-3 px-3.5">序数名称 / 常见记号</th>
                    <th className="py-3 px-3.5 text-[var(--accent-wall)]">Madore 单墙 <MathFormula expr="ψ" /></th>
                    <th className="py-3 px-3.5 text-[var(--accent-seal)]">Buchholz 多墙 <MathFormula expr="ψ_{0}" /></th>
                    <th className="py-3 px-3.5">关键辨析与底稿编号</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {FOLDING_COMPARISON.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[var(--paper-card)]/60">
                      <td className="py-3 px-3.5 align-top">
                        <div className="font-bold text-[var(--ink-primary)]">
                          <RichMathText text={row.ordinalName} />
                        </div>
                        <div className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                          <RichMathText text={row.standardSymbol} />
                        </div>
                      </td>
                      <td className="py-3 px-3.5 align-top font-semibold text-[var(--accent-wall)]">
                        <RichMathText text={row.madoreExpr} />
                      </td>
                      <td className="py-3 px-3.5 align-top font-semibold text-[var(--accent-seal)]">
                        <RichMathText text={row.buchholzExpr} />
                      </td>
                      <td className="py-3 px-3.5 align-top text-[var(--ink-secondary)] leading-relaxed">
                        <RichMathText text={row.note} />
                        <span className="ml-1.5 text-[12px] text-[var(--ink-muted)]">
                          [{row.factRefs.join(', ')}]
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards (< md) — ZERO horizontal scroll! */}
            <div className="md:hidden mt-4 space-y-3">
              {FOLDING_COMPARISON.map((row, idx) => (
                <div
                  key={idx}
                  className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-3.5 space-y-2 text-[14px]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-1.5">
                    <span className="font-bold text-[var(--ink-primary)]">
                      <RichMathText text={row.ordinalName} />
                    </span>
                    <span className="text-[13px] text-[var(--ink-secondary)]">
                      <RichMathText text={row.standardSymbol} />
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <div>
                      <span className="text-[13px] text-[var(--ink-secondary)]">Madore：</span>
                      <span className="font-semibold text-[var(--accent-wall)]">
                        <RichMathText text={row.madoreExpr} />
                      </span>
                    </div>
                    <div>
                      <span className="text-[13px] text-[var(--ink-secondary)]">Buchholz：</span>
                      <span className="font-semibold text-[var(--accent-seal)]">
                        <RichMathText text={row.buchholzExpr} />
                      </span>
                    </div>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    <RichMathText text={row.note} />{' '}
                    <span className="text-[12px] opacity-75">[{row.factRefs.join(', ')}]</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 附二：多墙递签与大基数脚手架 ================= */}
        <section id="app-scaffold" data-nav-section="app-scaffold" className="scroll-mt-16">
          <div className="mb-3">
            <div className="text-[13px] font-bold tracking-[0.18em] text-[var(--accent-wall)]">
              附二 · 向上拓展
            </div>
            <h2 className="mt-1.5 text-[22px] sm:text-[26px] font-bold text-[var(--ink-primary)]">
              多墙递签与不可达、马洛、弱紧大基数脚手架
            </h2>
          </div>
          <ScaffoldDiagram />
        </section>

        {/* ================= 附三：退步、哈里森假阶与悬崖缓坡 ================= */}
        <section id="app-harrison" data-nav-section="app-harrison" className="scroll-mt-16">
          <div className="mb-3">
            <div className="text-[13px] font-bold tracking-[0.18em] text-[var(--accent-seal)]">
              附三 · 写得出来的尽头
            </div>
            <h2 className="mt-1.5 text-[22px] sm:text-[26px] font-bold text-[var(--ink-primary)]">
              哈里森伪良序与丘奇–克莱尼序数 <MathFormula expr="ω_{1}^{CK}" />
            </h2>
          </div>
          <StepBackLab />
        </section>

        {/* ================= 附四：正文逐折逐段数学对照 ================= */}
        <section id="app-correspondence" data-nav-section="app-correspondence" className="scroll-mt-16">
          <div className="mb-5">
            <div className="text-[13px] font-bold tracking-[0.18em] text-[var(--accent-wall)]">
              附四 · 逐折详注
            </div>
            <h2 className="mt-1.5 text-[22px] sm:text-[26px] font-bold text-[var(--ink-primary)]">
              正文情节与严格数学定义逐段对照（含条件、反例与证明）
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              点击任意卡片右上角的「回看正文此段」，可直接跳回小说对应段落；证明要点默认收起，需要时自行展开。
            </p>

            {/* Section Filter */}
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { id: 'all', label: '全部六折' },
                { id: 'sec-1', label: '第一折' },
                { id: 'sec-2', label: '第二折' },
                { id: 'sec-3', label: '第三折' },
                { id: 'sec-4', label: '第四折' },
                { id: 'sec-5', label: '第五折' },
                { id: 'sec-6', label: '第六折' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSecFilter(tab.id)}
                  className={`min-h-[38px] px-3 py-1.5 text-[14px] rounded-[2px] border cursor-pointer transition-colors ${
                    secFilter === tab.id
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F6F3EC] font-semibold'
                      : 'border-[var(--border-hairline)] bg-[var(--paper-card)] text-[var(--ink-primary)] hover:border-[var(--accent-wall)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            {filteredEntries.map((entry) => {
              const proofOpen = !!openProofs[entry.id];
              return (
                <article
                  key={entry.id}
                  className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                    <div>
                      <div className="text-[13px] font-bold text-[var(--accent-wall)]">
                        {entry.sectionLabel}
                        <span className="ml-2 font-normal text-[var(--ink-secondary)]">
                          底稿核查：[{entry.factRefs.join(', ')}]
                        </span>
                      </div>
                      <h3 className="mt-1 text-[18px] font-bold text-[var(--ink-primary)]">
                        <RichMathText text={entry.mathTitle} />
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToNovel(entry.paragraphId)}
                      className="shrink-0 min-h-[36px] px-3 py-1 text-[13px] font-medium rounded-[2px] border border-[var(--border-strong)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:border-[var(--accent-seal)] hover:text-[var(--accent-seal)] transition-colors cursor-pointer"
                    >
                      回看正文此段 ↗
                    </button>
                  </div>

                  {/* Story Quote */}
                  <blockquote className="mt-3.5 border-l-2 border-[var(--accent-seal)]/60 pl-3.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                    {entry.storyBeat}
                  </blockquote>

                  {/* Definition */}
                  <p className="mt-3.5 text-[15px] leading-[1.85] text-[var(--ink-primary)]">
                    <RichMathText text={entry.definition} />
                  </p>

                  {entry.formula && <MathFormula expr={entry.formula} block />}

                  {/* Conditions & Counterexample */}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-bg)] p-3.5">
                      <div className="text-[13px] font-bold text-[var(--accent-wall)]">
                        用到的关键条件
                      </div>
                      <ul className="mt-1.5 space-y-1.5 text-[14px] leading-relaxed text-[var(--ink-primary)] list-disc pl-4">
                        {entry.conditions.map((cond, i) => (
                          <li key={i}>
                            <RichMathText text={cond} />
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-sm border border-[var(--accent-seal)]/35 bg-[var(--paper-bg)] p-3.5">
                      <div className="text-[13px] font-bold text-[var(--accent-seal)]">
                        去掉一个条件会怎样（反例）
                      </div>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                        <RichMathText text={entry.counterexample} />
                      </p>
                    </div>
                  </div>

                  {/* Optional Foldable Proof */}
                  {entry.proofFold && (
                    <div className="mt-3.5">
                      <button
                        type="button"
                        onClick={() => toggleProof(entry.id)}
                        aria-expanded={proofOpen}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-[14px] font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--paper-bg)] text-[var(--accent-wall)] hover:border-[var(--accent-wall)] cursor-pointer"
                      >
                        <ChevronIcon className="w-4 h-4" open={proofOpen} />
                        <span>{proofOpen ? '收起证明概要' : '展开证明概要'}</span>
                      </button>
                      {proofOpen && (
                        <div className="mt-2.5 rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-bg)] p-4 text-[14px] leading-relaxed text-[var(--ink-primary)]">
                          <RichMathText text={entry.proofFold} />
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* ================= 附五：从小到大的序数与公理系统总表 ================= */}
        <section id="app-pto" data-nav-section="app-pto" className="scroll-mt-16">
          <div className="mb-5">
            <div className="text-[13px] font-bold tracking-[0.18em] text-[var(--accent-wall)]">
              附五 · 一致性强度标尺
            </div>
            <h2 className="mt-1.5 text-[22px] sm:text-[26px] font-bold text-[var(--ink-primary)]">
              从小到大的序数、写法与公理系统总表（含 2026 前沿现状）
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              <RichMathText text="对递归可公理化且 $\\Pi^{1}_{1}$-可靠的理论 $T$，其**证明论序数（PTO）** $|T|$ 衡量 $T$ 能证明良序的原始递归良序之上确界（自然记号下，$\\text{PRA}+\\text{TI}(|T|)$ 可证 $\\mathrm{Con}(T)$）。" />
            </p>
          </div>

          {/* Desktop Ledger Table (lg+) */}
          <div className="hidden lg:block rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-bg)]">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[var(--border-strong)] bg-[var(--paper-card)] text-[13px] font-bold text-[var(--ink-secondary)]">
                  <th className="py-3 px-3 w-12">阶</th>
                  <th className="py-3 px-3 w-44">序数</th>
                  <th className="py-3 px-3 w-52">常见写法</th>
                  <th className="py-3 px-3">对应公理系统（PTO）</th>
                  <th className="py-3 px-3 w-56">文献与核查注记</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {PTO_TABLE.map((row) => (
                  <tr key={row.rank} className="hover:bg-[var(--paper-card)]/65">
                    <td className="py-3.5 px-3 align-top text-[13px] font-bold text-[var(--accent-wall)]">
                      {row.rank}
                    </td>
                    <td className="py-3.5 px-3 align-top font-bold text-[var(--ink-primary)]">
                      <RichMathText text={row.ordinalName} />
                    </td>
                    <td className="py-3.5 px-3 align-top text-[var(--accent-wall)] font-medium">
                      <RichMathText text={row.notations} />
                    </td>
                    <td className="py-3.5 px-3 align-top text-[var(--ink-primary)] leading-relaxed">
                      <RichMathText text={row.systems} />
                    </td>
                    <td className="py-3.5 px-3 align-top text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                      <div className="font-semibold text-[var(--ink-primary)]">{row.yearAndAuthors}</div>
                      <div className="mt-0.5">
                        <RichMathText text={row.statusNote} />{' '}
                        <span className="text-[12px] opacity-75">[{row.factRefs.join(', ')}]</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Stacked Cards (< lg) — ZERO horizontal overflow! */}
          <div className="lg:hidden space-y-3.5">
            {PTO_TABLE.map((row) => (
              <div
                key={row.rank}
                className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4 space-y-2 text-[14px]"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-bold px-1.5 py-0.5 rounded-[2px] bg-[var(--accent-wall)]/12 text-[var(--accent-wall)]">
                      {row.rank}
                    </span>
                    <span className="font-bold text-[16px] text-[var(--ink-primary)]">
                      <RichMathText text={row.ordinalName} />
                    </span>
                  </div>
                  <span className="text-[12px] text-[var(--ink-secondary)]">
                    [{row.factRefs.join(', ')}]
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[var(--ink-secondary)]">写法：</span>
                  <span className="text-[var(--accent-wall)] font-medium">
                    <RichMathText text={row.notations} />
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[var(--ink-secondary)]">公理系统：</span>
                  <RichMathText text={row.systems} className="text-[var(--ink-primary)]" />
                </div>
                <div className="text-[13px] text-[var(--ink-secondary)] leading-relaxed pt-1 border-t border-[var(--border-hairline)]/60">
                  <strong className="text-[var(--ink-primary)]">{row.yearAndAuthors}</strong> —{' '}
                  <RichMathText text={row.statusNote} />
                </div>
              </div>
            ))}
          </div>

          {/* 2026 Frontier Status Box */}
          <div className="mt-6 rounded-sm border border-[var(--accent-wall)]/45 bg-[var(--paper-card)] p-5 space-y-3">
            <div className="text-[15px] font-bold text-[var(--accent-wall)]">
              序数分析前沿现状核记（截至 2026 年）
            </div>
            <ul className="space-y-2.5 text-[14px] leading-relaxed text-[var(--ink-primary)] list-disc pl-5">
              <li>
                <RichMathText text="**$\\Pi^{1}_{2}\\text{-CA}_{0}$ 与 Michael Rathjen 的系列工作**：Rathjen 原计划用三篇论文完成完整 $\\Pi^{1}_{2}$-概括的序数分析，其中正式刊出并获学界广泛引用的最高阶段为 2005 年发表于 *Arch. Math. Logic* 44(3) 的**无集合参数**版本 $\\Delta^{1}_{2}\\text{-CA}+\\text{BI}+\\Pi^{1}_{2}\\text{-CA}^{-}$（对应稳定序数）。含参数的完整 $\\Pi^{1}_{2}\\text{-CA}_{0}$（第三篇）长期未刊出完整的同行评审正式版，期间 Jan-Carl Stegert 亦曾指出弱版本草稿中的技术问题并修补了部分稳定序数片段。[F25]" />
              </li>
              <li>
                <RichMathText text="**Toshiyasu Arai（新井敏康）近年对 $\\Delta^{1}_{N+2}\\text{-CA}+\\text{BI}$ 与 $\\Pi_{N}$-Collection 的推进**：Arai 于 2023 年发表极大可分辨集良序证明（*Arch. Math. Logic* 62），并在预印本 arXiv:2208.12944（v11 修订于 2024 年 8 月，分析单个稳定序数）与 **arXiv:2311.12459**（v1 提交于 2023 年 11 月，**v4 修订于 2025 年 8 月 12 日**，吸收了早先撤回的 $N=1$ 版 arXiv:2112.09871）中，对任意正整数 $N$ 给出 $\\text{KP}ω+\\Pi_{N}\\text{-Collection}$ 的序数分析，定理 1.3 得出 $|\\Delta^{1}_{N+2}\\text{-CA}+\\text{BI}| = |\\Sigma^{1}_{N+2}\\text{-AC}+\\text{BI}| = |\\Sigma^{1}_{N+2}\\text{-DC}+\\text{BI}| = ψ_{Ω}(ε_{I_{N}+1})$。上述最新预印本目前处于同行检验与社区 Lean 4 形式化试验阶段（此外 Henry Towsner 于 2025 年亦提交了探索新记号路线的预印本）。[F25]" />
              </li>
              <li>
                <RichMathText text="**完整二阶算术 $Z_{2}$ 与 $\\text{ZFC}$ 的现状**：截至 2026 年，完整二阶算术（$\\Pi^{1}_{\\infty}\\text{-CA}_{0}$）以及带幂集公理的 $\\text{ZF}$ / $\\text{ZFC}$，仍无公认的显式自然递归序数分析（Arai 2011/2013 针对 $\\text{ZF}$ 给出的属可数非能行上界，而非传统递归序数分析）。但依据 $\\Sigma^{1}_{1}$-有界定理，只要 $\\text{ZFC}$ 本身 $\\Pi^{1}_{1}$-可靠，其证明论序数必然存在且**严格低于 $ω_{1}^{CK}$**。[F23, F24, F25]" />
              </li>
            </ul>
          </div>
        </section>

        {/* ================= 附六：错题本逐条核正清单 ================= */}
        <section id="app-mistakes" data-nav-section="app-mistakes" className="scroll-mt-16">
          <div className="mb-5">
            <div className="text-[13px] font-bold tracking-[0.18em] text-[var(--accent-seal)]">
              附六 · 排雷清单
            </div>
            <h2 className="mt-1.5 text-[22px] sm:text-[26px] font-bold text-[var(--ink-primary)]">
              错题本逐条核正
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              以下逐条对应常见误读与错题本条目，确保正文与附录无一处混用。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MISTAKE_CORRECTIONS.map((item, idx) => (
              <div
                key={idx}
                className="rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-card)] p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-[14px]">
                    <span className="shrink-0 mt-0.5 inline-block px-1.5 py-0.5 text-[12px] font-bold rounded-[2px] bg-[var(--accent-seal)]/15 text-[var(--accent-seal)]">
                      误
                    </span>
                    <span className="text-[var(--ink-secondary)] line-through decoration-[var(--accent-seal)]/50">
                      <RichMathText text={item.wrong} />
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-[14px]">
                    <span className="shrink-0 mt-0.5 inline-block px-1.5 py-0.5 text-[12px] font-bold rounded-[2px] bg-[var(--accent-wall)]/15 text-[var(--accent-wall)]">
                      正
                    </span>
                    <span className="font-bold text-[var(--ink-primary)]">
                      <RichMathText text={item.right} />
                    </span>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)] pt-2 border-t border-[var(--border-hairline)]/70">
                  <RichMathText text={item.reason} />{' '}
                  <span className="text-[12px] opacity-75">[{item.factRefs.join(', ')}]</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
