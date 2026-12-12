import React, { useState } from 'react';
import {
  COLLAPSE_COMPARE,
  CONCORDANCE,
  GLOSSARY_MAP,
  MISCONCEPTIONS,
  ORDINAL_TABLE,
  OrdinalStage,
} from '../data/appendix';
import {
  BuchholzLadderDiagram,
  HarrisonCliffDiagram,
  LayeringDiagram,
  MadoreFolderDiagram,
} from './AppendixDiagrams';
import { BlockMath, M, Op, SS, SYM, V } from './MathExpr';

export const APPENDIX_SECTIONS = [
  { id: 'app-core', numeral: '甲', title: '折叠核心与专名' },
  { id: 'app-diagrams', numeral: '乙', title: '图解与两套记号' },
  { id: 'app-concordance', numeral: '丙', title: '逐段对照与反例' },
  { id: 'app-table', numeral: '丁', title: '总表与错题核清' },
  { id: 'app-frontier', numeral: '戊', title: '前沿现状' },
];

interface AppendixViewProps {
  onJumpToNovelParagraph: (chapterId: string, paragraphId: string) => void;
  onReturnToNovel: () => void;
}

const CHAPTER_FILTERS = [
  { id: 'all', label: '全部（22 条）' },
  { id: 'ch-1', label: '一 · 旧格' },
  { id: 'ch-2', label: '二 · 借签' },
  { id: 'ch-3', label: '三 · 顶梁' },
  { id: 'ch-4', label: '四 · 重梁' },
  { id: 'ch-5', label: '五 · 残签' },
  { id: 'ch-6', label: '六 · 赵文' },
  { id: 'ch-7', label: '七 · 坡阶' },
];

const STAGE_FILTERS: { id: 'all' | OrdinalStage; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'predicative', label: '初等与直谓' },
  { id: 'single', label: '单层折叠' },
  { id: 'multi', label: '多层折叠' },
  { id: 'large-cardinal', label: '大基数与稳定性' },
  { id: 'boundary', label: '边界与前沿' },
];

export const AppendixView: React.FC<AppendixViewProps> = ({
  onJumpToNovelParagraph,
  onReturnToNovel,
}) => {
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<'all' | OrdinalStage>('all');

  const visibleConcordance =
    chapterFilter === 'all'
      ? CONCORDANCE
      : CONCORDANCE.filter((item) => item.chapterId === chapterFilter);

  const visibleOrdinals =
    stageFilter === 'all'
      ? ORDINAL_TABLE
      : ORDINAL_TABLE.filter((row) => row.stage === stageFilter);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  };

  return (
    <div className="appendix-shell">
      {/* Masthead */}
      <header className="appendix-header" id="app-top">
        <div className="appendix-eyebrow">后卷 · 数理校勘别册</div>
        <h1 className="appendix-title">从排格尽头到丘奇–克莱尼序数</h1>
        <p className="appendix-lead">
          本卷与正卷《底页》分离排印。正卷里的所有书页、折口、铁钩、上簿与假签，在此给出严格数学定义、所用条件、去条件反例、可折叠证明、从小到大的证明论序数总表，以及截至 2026 年查得的前沿现状。文末方括号如 <code>[F12]</code> 对应源码项目核查底稿 <code>RESEARCH_LEDGER.md</code> 中的条目编号。
        </p>

        <nav className="appendix-subnav" aria-label="别册节次导航">
          {APPENDIX_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className="appendix-subnav-btn"
            >
              <span className="appendix-subnav-num">{sec.numeral}</span>
              <span>{sec.title}</span>
            </button>
          ))}
        </nav>

        <div className="appendix-symbol-legend">
          <div className="appendix-legend-title">全卷单一字母约定（一个符号在同一套体系中只代表一物）：</div>
          <div className="appendix-legend-grid">
            <span>{SYM.w()}：最小无限序数</span>
            <span><M>ε<sub>α</sub>, ζ<sub>α</sub>, η<sub>α</sub></M>：维布伦前三层</span>
            <span>{SYM.G0()}：费弗曼–许特序数</span>
            <span><M>Ω = ω<sub>1</sub></M>：首个不可数序数</span>
            <span><M>Ω<sub>ν</sub> = ω<sub>ν</sub></M>：第 ν 不可数初始序数（<M>Ω<sub>0</sub>=1</M>）</span>
            <span><M>ψ</M>：Madore 单层折叠函数</span>
            <span><M>ψ<sub>ν</sub></M>：Buchholz (1986) 多层折叠</span>
            <span><M><V>C</V>(α)</M>：给定限号 α 时的闭包（墨圈）</span>
            <span><M>ϑ</M>：Weiermann 折叠函数（仅见 SVO）</span>
            <span><M><V>I</V>, <V>M</V>, <V>K</V></M>：弱不可达、弱马洛、弱紧</span>
            <span>{SYM.w1ck()}：丘奇–克莱尼序数</span>
            <span><M>η</M>（无下标，仅第六节）：有理数序型</span>
            <span><M><Op>BI</Op></M>：棒归纳公理模式</span>
          </div>
        </div>
      </header>

      {/* SECTION 甲: Core 4 Questions & Glossary */}
      <section className="appendix-section" id="app-core">
        <div className="app-sec-head">
          <span className="app-sec-num">甲</span>
          <div>
            <h2>折叠核心四问与正卷专名对照</h2>
            <p className="app-sec-sub">先给直接结论，细节与证明见后文丙节。</p>
          </div>
        </div>

        <div className="core-qa-grid">
          <article className="core-qa-card">
            <h3>
              <span className="core-qa-idx">01</span>
              为什么拿来编号的大数 <M>Ω</M> 必须不可数？
            </h3>
            <p>
              结论：为了让“闭包 <M><V>C</V>(α)</M> 在 <M>Ω</M> 以下永远留有空位”。如果把 <M>Ω</M> 换成与 <M>ω</M> 等势的可数序数 <M>κ</M>，比如 <M>κ = ε<sub>0</sub></M>（在 <M>α = 0</M> 立刻填满）或 <M>κ = Γ<sub>0</sub></M>（在 <M>α = κ<sup>κ</sup></M> 填满：<M><V>C</V>(κ<sup>κ</sup>) ∩ Γ<sub>0</sub> = sup<sub>ξ &lt; Γ<sub>0</sub></sub> φ<sub>1+ξ</sub>(0) = Γ<sub>0</sub></M>），下面的纸叠会把借来的起跑线本身吞光，空位消失，编号牌与被编号者重合。选用不可数基数 <M>Ω = ω<sub>1</sub></M>（基数 {SYM.aleph1()}）后，可数集 <M><V>C</V>(α)</M> 的大小 {SYM.aleph0()} 严格小于 {SYM.aleph1()}，无论怎么加有限元运算，下方必定留有最小缺口 <M>ψ(α) &lt; Ω</M>。
            </p>
            <p className="core-qa-note">
              精确补充：仅针对 Madore <strong>这一个</strong>具体操作集，把 <M>Ω</M> 换成一个“足够封闭、不能被这几条规则填满”的较大可数序数（例如 {SYM.w1ck()}）也能避免吞空；选 <M>Ω = ω<sub>1</sub></M> 是靠基数势差一劳永逸，不必挑操作集。<span className="ref-tag">[F11]</span><span className="ref-tag">[F15]</span>
            </p>
          </article>

          <article className="core-qa-card">
            <h3>
              <span className="core-qa-idx">02</span>
              为什么拿来的编号再大，结果依然可数、仍可写成程序？
            </h3>
            <p>
              结论：折叠函数<strong>并没有</strong>把 <M>Ω</M> 压缩塞进输出里。<M>α</M> 只是一道<strong>限号门槛</strong>：判断“已经造出来的哪些 <M>ξ</M> 允许喂给 <M>ψ(ξ)</M>”。起手集合 <M><V>C</V><sub>0</sub>(α) = &#123;0, 1, ω, Ω&#125;</M> 只有 4 个元素；每一步只施加有限元运算（加、乘、幂和一元函数 <M>ψ</M>），因此 <M><V>C</V><sub><V>n</V></sub>(α)</M> 每层都是可数集，可数个可数集之并 <M><V>C</V>(α)</M> 仍是可数集（基数 {SYM.aleph0()}）。既然输出 <M>ψ(α)</M> 是小于 <M>Ω = ω<sub>1</sub></M> 的最小漏网序数，它本身必然是可数序数。
            </p>
            <p className="core-qa-note">
              并且，只把真正能生成的项保留为正规形式字符串集合 <Op>OT</Op>，每一项都是有限字符串，判定合法与比较大小都是原始递归算法，因此序型严格低于 {SYM.w1ck()}。<span className="ref-tag">[F15]</span><span className="ref-tag">[F16]</span>
            </p>
          </article>

          <article className="core-qa-card">
            <h3>
              <span className="core-qa-idx">03</span>
              既然记号本身完全可计算，“不可数”到底在哪里出场？
            </h3>
            <p>
              结论：<strong>只在语义解释与证明“没有无限递降链（良序性）”时出场。</strong>写记号、算标准形、比两个记号谁前谁后，全部是有限字符串操作，不需要任何不可数集合。但要<strong>证明</strong>这个递归全序 <M>(<Op>OT</Op>, &lt;)</M> 不像哈里森伪良序那样暗藏无限降链，最直接的办法是在集合论里借用 <M>Ω</M>（乃至不可达、马洛、弱紧基数）构造保序单射 <M><V>o</V> : <Op>OT</Op> → <Op>Ord</Op></M>。更进一步，证明论学家（如 Rathjen 1993/1994）甚至可以用“递归大序数”（如递归马洛序数）替代真正的大基数完成良序证明，代价是技术复杂得多。<span className="ref-tag">[F16]</span><span className="ref-tag">[F20]</span>
            </p>
          </article>

          <article className="core-qa-card">
            <h3>
              <span className="core-qa-idx">04</span>
              证明论序数与一致性强度是什么关系？
            </h3>
            <p>
              对一个包含足够算术且 <M><SS base="Π" sup="1" sub="1" /></M>-可靠的有效公理系统 <V>T</V>，它的<strong>证明论序数</strong>定义为：
            </p>
            <BlockMath>
              |<V>T</V>| = sup&#123;<Op>otyp</Op>(≺) : ≺ 为原始递归良序，且 <V>T</V> ⊢ <Op>WO</Op>(≺)&#125;
            </BlockMath>
            <p>
              对延伸 {SYM.ACA0()} 的自然理论，<M>|<V>S</V>| &lt; |<V>T</V>|</M> 精确等价于 <V>T</V> 能证明 <V>S</V> 的 <M><SS base="Π" sup="1" sub="1" /></M>-反射（从而能证明 <V>S</V> 一致）。但要注意细微区别：<strong>证明论序数不完全等同于单纯的一致性（<M><SS base="Π" sup="0" sub="1" /></M>）强度</strong>——例如 <Op>PA</Op> 与 <M><Op>PA</Op> + <Op>Con</Op>(<Op>PA</Op>)</M> 的证明论序数同为 {SYM.e0()}，尽管后者一致性更强。<span className="ref-tag">[F23]</span>
            </p>
          </article>
        </div>

        <div className="app-subblock mt-10">
          <h3 className="app-h3">正卷七个专名映射表（全篇仅此七个）</h3>
          <div className="responsive-table-wrap">
            <table className="app-table">
              <thead>
                <tr>
                  <th style={{ width: '16%' }}>正卷专名</th>
                  <th style={{ width: '48%' }}>如何从已有规矩推出</th>
                  <th style={{ width: '36%' }}>对应数学概念</th>
                </tr>
              </thead>
              <tbody>
                {GLOSSARY_MAP.map((g) => (
                  <tr key={g.term}>
                    <td data-label="正卷专名">
                      <strong>{g.term}</strong>
                    </td>
                    <td data-label="规矩由来">{g.derived}</td>
                    <td data-label="对应数学概念">{g.math}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 乙: Interactive Diagrams & Comparison */}
      <section className="appendix-section" id="app-diagrams">
        <div className="app-sec-head">
          <span className="app-sec-num">乙</span>
          <div>
            <h2>交互图解与两套折叠函数对照</h2>
            <p className="app-sec-sub">全部由《总簿》《上簿》、墨圈、铁钩与限号同一套意象延伸而来，可逐步点按验算。</p>
          </div>
        </div>

        <div className="space-y-8">
          <LayeringDiagram />
          <MadoreFolderDiagram />
          <BuchholzLadderDiagram />

          {/* Madore vs Buchholz strict side-by-side table */}
          <div className="app-subblock">
            <h3 className="app-h3">
              防串读对照：Madore 单层 <M>ψ(α)</M> 与 Buchholz (1986) 多层 <M>ψ<sub>0</sub>(α)</M>
            </h3>
            <p className="app-para mb-4">
              两套函数都用希腊字母 <M>ψ</M>，但初始集与闭包运算不同：<strong>Madore 式</strong>令 <M><V>C</V><sub>0</sub>(α) = &#123;0, 1, ω, Ω&#125;</M> 且对 <M>+, ·, <Op>exp</Op>, ψ</M> 闭合；<strong>Buchholz (1986) 式</strong>令 <M><V>C</V><sub>ν</sub>(α)</M> 包含 <M>&lt; Ω<sub>ν</sub></M>（<M>Ω<sub>0</sub> = 1</M>）且<strong>仅</strong>对加法 <M>+</M> 与全部 <M>ψ<sub><V>u</V></sub></M>（<M><V>u</V> ≤ ω</M>）闭合。因此前半段起点差了一截，切勿把两列混读；在主里程碑 <M>ψ(Ω<sup>ω</sup>) = ψ<sub>0</sub>(Ω<sup>ω</sup>) = φ<sub>ω</sub>(0)</M>（因 <M>1 + ω = ω</M>）与 <M>ψ(Ω<sup>Ω</sup>) = ψ<sub>0</sub>(Ω<sup>Ω</sup>) = Γ<sub>0</sub></M> 等处二者取值相同，但紧邻其后的细步（见表中 <M>Ω<sup>Ω</sup> + 1</M> 一行）仍因闭包运算不同而有别。<span className="ref-tag">[F11]</span><span className="ref-tag">[F12]</span><span className="ref-tag">[F17]</span>
            </p>
            <div className="responsive-table-wrap">
              <table className="app-table app-table-compact">
                <thead>
                  <tr>
                    <th style={{ width: '16%' }}>输入限号 <M>α</M></th>
                    <th style={{ width: '22%' }}>Madore <M>ψ(α)</M></th>
                    <th style={{ width: '24%' }}>Buchholz <M>ψ<sub>0</sub>(α)</M></th>
                    <th style={{ width: '38%' }}>关键说明</th>
                  </tr>
                </thead>
                <tbody>
                  {COLLAPSE_COMPARE.map((row, i) => (
                    <tr key={i} className={row.highlight ? 'is-row-hl' : ''}>
                      <td data-label="限号 α">
                        <strong>{row.input}</strong>
                      </td>
                      <td data-label="Madore ψ(α)">{row.madore}</td>
                      <td data-label="Buchholz 多层 ψ">{row.buchholz}</td>
                      <td data-label="关键说明">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <HarrisonCliffDiagram />
        </div>
      </section>

      {/* SECTION 丙: Paragraph-by-paragraph Concordance */}
      <section className="appendix-section" id="app-concordance">
        <div className="app-sec-head">
          <span className="app-sec-num">丙</span>
          <div>
            <h2>逐节逐段对照（定义 · 条件 · 反例 · 证明）</h2>
            <p className="app-sec-sub">按正卷阅读顺序排列；每条可点击右上按钮直接跳回正卷对应段落。证明默认折起，按需展开。</p>
          </div>
        </div>

        <div className="filter-bar" role="group" aria-label="按小说节次筛选">
          {CHAPTER_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setChapterFilter(f.id)}
              className={`filter-btn ${chapterFilter === f.id ? 'is-active' : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="concordance-list">
          {visibleConcordance.map((item) => (
            <article key={item.id} className="conc-card" id={item.id}>
              <div className="conc-top">
                <div className="conc-meta">
                  <span className="conc-ch">{item.chapterLabel}</span>
                  <span className="conc-id">{item.paragraphId}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToNovelParagraph(item.chapterId, item.paragraphId)}
                  className="conc-jump-btn"
                >
                  回到正卷该段 ↗
                </button>
              </div>

              <blockquote className="conc-quote">{item.quote}</blockquote>

              <div className="conc-title-row">
                <h3 className="conc-title">{item.title}</h3>
                <div className="conc-symbol">{item.symbol}</div>
              </div>

              <p className="conc-picture">
                <span className="conc-tag">画面</span>
                <span>{item.picture}</span>
              </p>

              <div className="conc-def">
                <span className="conc-tag is-def">定义</span>
                <div>{item.definition}</div>
              </div>

              <div className="conc-two-col">
                <div className="conc-box">
                  <h4>用到的条件</h4>
                  <ul>
                    {item.conditions.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div className="conc-box is-counter">
                  <h4>去掉条件会怎样 / 反例</h4>
                  <ul>
                    {item.counterexamples.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {item.proof && (
                <details className="conc-proof">
                  <summary>展开证明 / 推导步骤</summary>
                  <div className="conc-proof-body">{item.proof}</div>
                </details>
              )}

              <div className="conc-refs">
                底稿依据：
                {item.refs.map((r) => (
                  <span key={r} className="ref-tag">
                    [{r}]
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 丁: Master Table & Misconception Sheet */}
      <section className="appendix-section" id="app-table">
        <div className="app-sec-head">
          <span className="app-sec-num">丁</span>
          <div>
            <h2>从小到大的序数总表与错题本核清</h2>
            <p className="app-sec-sub">所有证明论序数与年份均对照源码底稿核验；请留意各行所标明的折叠函数记号体系，勿跨体系串读。</p>
          </div>
        </div>

        <div className="filter-bar" role="group" aria-label="按阶段筛选序数总表">
          {STAGE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStageFilter(f.id)}
              className={`filter-btn ${stageFilter === f.id ? 'is-active' : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="responsive-table-wrap">
          <table className="app-table app-master-table">
            <thead>
              <tr>
                <th style={{ width: '17%' }}>序数 / 名称</th>
                <th style={{ width: '19%' }}>规范写法</th>
                <th style={{ width: '21%' }}>对应公理系统（证明论序数）</th>
                <th style={{ width: '14%' }}>文献与状态</th>
                <th style={{ width: '29%' }}>备注与底稿</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrdinals.map((row) => (
                <tr key={row.id}>
                  <td data-label="序数 / 名称">
                    <div className="tbl-stage">{row.stageLabel}</div>
                    <strong>{row.name}</strong>
                  </td>
                  <td data-label="规范写法">
                    <div className="tbl-notation">{row.notation}</div>
                    <div className="tbl-sysnote">{row.systemNote}</div>
                  </td>
                  <td data-label="对应公理系统">{row.theories}</td>
                  <td data-label="文献与状态">
                    <div className="tbl-year">{row.sourceYear}</div>
                    <span
                      className={`status-badge ${
                        row.status === '已确立'
                          ? 'is-solid'
                          : row.status === '预印本声称'
                            ? 'is-preprint'
                            : 'is-partial'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td data-label="备注与底稿">
                    <span>{row.remark}</span>{' '}
                    <span className="inline-refs">
                      {row.refs.map((r) => (
                        <span key={r} className="ref-tag">
                          [{r}]
                        </span>
                      ))}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Misconceptions */}
        <div className="app-subblock mt-12" id="app-misconceptions">
          <h3 className="app-h3">错题本逐条核清（共 14 条）</h3>
          <div className="err-grid">
            {MISCONCEPTIONS.map((item, index) => (
              <article key={item.id} className="err-card">
                <div className="err-num">条目 {String(index + 1).padStart(2, '0')}</div>
                <div className="err-row is-wrong">
                  <span className="err-stamp is-wrong">误</span>
                  <p>{item.wrong}</p>
                </div>
                <div className="err-row is-right">
                  <span className="err-stamp is-right">正</span>
                  <p>{item.right}</p>
                </div>
                <p className="err-detail">
                  {item.detail}{' '}
                  {item.refs.map((r) => (
                    <span key={r} className="ref-tag">
                      [{r}]
                    </span>
                  ))}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 戊: Frontier Research */}
      <section className="appendix-section" id="app-frontier">
        <div className="app-sec-head">
          <span className="app-sec-num">戊</span>
          <div>
            <h2>序数分析前沿现状（截至 2026 年查得记录）</h2>
            <p className="app-sec-sub">严格区分“已正式经同行评审刊出的结果”与“预印本声称 / 尚待全面核验的草稿”。</p>
          </div>
        </div>

        <div className="frontier-list">
          <article className="frontier-card">
            <div className="frontier-head">
              <h3>
                1. Rathjen 与 <M>{SYM.Pi12CA0()}</M>（稳定性与 shrewd 基数）
              </h3>
              <span className="status-badge is-partial">无参数版已发表 · 完整版草稿</span>
            </div>
            <p>
              越过弱紧基数对应的 <M><Op>KP</Op> + Π<sub>3</sub>-<Op>Ref</Op></M>（Rathjen 1994）之后，二阶算术的 <M><SS base="Π" sup="1" sub="2" />-<Op>CA</Op></M> 在集合论侧等价于 <M><Op>KP</Op> + Σ<sub>1</sub>-<Op>Separation</Op></M>，核心序数性质不再只是局部一阶反射，而是<strong>稳定性（stability）</strong>：<M><V>L</V><sub>π</sub> ≺<sub>Σ<sub>1</sub></sub> <V>L</V><sub>β</sub></M>（在大基数类比侧对应 Rathjen 1995 引入的 shrewd cardinals 等更强反射概念）。
            </p>
            <p>
              Michael Rathjen 于 1995 年在 <em>Bulletin of Symbolic Logic</em>（1(4):468–485）报告了对 <M><SS base="Π" sup="1" sub="2" />-<Op>CA</Op></M> 及相关系统的序数分析；在计划的三篇系列长文中，前两篇已于 <strong>2005 年</strong>正式刊出于 <em>Archive for Mathematical Logic</em> 卷 44：分别是稳定性分析（pp. 1–62）与<strong>无参数</strong> <M><SS base="Π" sup="1" sub="2" /></M>-概括 <M><SS base="Δ" sup="1" sub="2" />-<Op>CA</Op> + <Op>BI</Op> + <SS base="Π" sup="1" sub="2" />-<Op>CA</Op><sup>−</sup></M> 的完整分析（pp. 263–362）。而涵盖带集合参数的完整 <M><SS base="Π" sup="1" sub="2" />-<Op>CA</Op> + <Op>BI</Op></M> 的第三篇长文长期停留在预印本/草稿与记号表示系统阶段，截至 2025–2026 年查得的多方文献（含 Towsner 2025 与 nLab 2026 年 1 月修订记录）仍未以完整终稿期刊论文发表。<span className="ref-tag">[F24]</span>
            </p>
          </article>

          <article className="frontier-card">
            <div className="frontier-head">
              <h3>
                2. Toshiyasu Arai（新井敏康）近年对{' '}
                <M>
                  <SS base="Δ" sup="1" sub={<><V>N</V>+2</>} />-<Op>CA</Op> + <Op>BI</Op>
                </M>{' '}
                的工作
              </h3>
              <span className="status-badge is-preprint">arXiv 预印本声称（2023–2025）</span>
            </div>
            <p>
              在 2004–2015 年用序数图分析 <M>Π<sub>3</sub></M>-与一般 <M>Π<sub><V>N</V></sub></M>-反射、并于 2020 年（<em>J. Symb. Logic</em> 85(3):1163–1185）给出简化版 <M>ψ</M> 函数分析之后，东京大学的新井敏康继续沿“算子控制推导 + 显式莫斯托夫斯基塌缩（Mostowski collapsing）+ 最大特异集”推进：
            </p>
            <ul className="frontier-ul">
              <li>
                2022/2023 年：正式发表最大特异集良序性证明（<em>Arch. Math. Logic</em> 62(3):333–357, 2023），并提交单个稳定序数（对应 <M><SS base="Σ" sup="1−" sub="2" />-<Op>CA</Op> + {SYM.Pi11CA0()}</M>）的序数分析预印本 <code>arXiv:2208.12944</code>（v11 修订于 2024 年 8 月 7 日）。
              </li>
              <li>
                2021 年提交 <code>arXiv:2112.09871</code> 处理 <M><Op>KP</Op>ω + Π<sub>1</sub>-<Op>Collection</Op></M>（对应 <M><SS base="Σ" sup="1" sub="3" />-<Op>DC</Op> + <Op>BI</Op></M>），后并入更一般化的后续论文。
              </li>
              <li>
                <strong>2023 年 11 月 21 日提交、2025 年 8 月 12 日修订至 v4</strong> 的 123 页预印本 <em>An ordinal analysis of <M>Π<sub><V>N</V></sub></M>-Collection</em>（<code>arXiv:2311.12459</code>）中，Arai 声称对<strong>每一个固定的正整数 <V>N</V></strong> 给出：
                <BlockMath>
                  |<SS base="Δ" sup="1" sub={<><V>N</V>+2</>} />-<Op>CA</Op> + <Op>BI</Op>| = |<SS base="Σ" sup="1" sub={<><V>N</V>+2</>} />-<Op>AC</Op> + <Op>BI</Op>| = |<SS base="Σ" sup="1" sub={<><V>N</V>+2</>} />-<Op>DC</Op> + <Op>BI</Op>| = |<Op>KP</Op>ω + Π<sub><V>N</V></sub>-<Op>Collection</Op>|<sub><SS base="Σ" sup="Ω" sub="1" /></sub> = ψ<sub>Ω</sub>(ε<sub><V>I</V><sub><V>N</V></sub>+1</sub>)
                </BlockMath>
                （此处 <M><V>I</V><sub><V>N</V></sub></M> 是代表满足 <M><Op>KP</Op>ω + Π<sub><V>N</V></sub>-<Op>Collection</Op> + (<V>V</V> = <V>L</V>)</M> 的序数项，记号 <M><Op>OT</Op>(<V>I</V><sub><V>N</V></sub>)</M> 是新构造的专用递归记号系统）。
              </li>
            </ul>
            <p className="mt-2">
              <strong>核查状态说明</strong>：截至本底稿 2026 年查得的公开记录，<code>arXiv:2311.12459</code> 仍为预印本，尚未查到已完成期刊正式发表与学界全面同行核验的公告。因为证明极其庞大（123 页，高度复杂的同步归纳定义），有开源形式化尝试（如 <code>koteitan/oa-of-pi-n-collection-lean</code>）正试着在 Lean 4 中逐段检验，目前仍处于前半部分记号与顺序的进行中状态。<span className="ref-tag">[F25]</span>
            </p>
          </article>

          <article className="frontier-card">
            <div className="frontier-head">
              <h3>
                3. 完整二阶算术 {SYM.Z2()} 的现状
              </h3>
              <span className="status-badge is-preprint">有预印本声称 · 尚未形成定论共识</span>
            </div>
            <p>
              完整二阶算术 <M><Op>Z</Op><sub>2</sub> = <SS base="Π" sup="1" sub="∞" />-<Op>CA</Op><sub>0</sub></M>（加依赖选择后同 <M><Op>ZFC</Op> − <Op>Power</Op></M> 的 <M><SS base="Π" sup="1" sub="1" /></M> 强度）恰好是所有有限阶 <M><SS base="Δ" sup="1" sub={<><V>N</V>+2</>} />-<Op>CA</Op> + <Op>BI</Op></M>（<M><V>N</V> &lt; ω</M>）之并。因此若 Arai (<code>arXiv:2311.12459</code>) 的结果经彻底核验成立，对所有 <V>N</V> 取上确界 <M>ψ<sub>Ω</sub>(<V>I</V><sub>ω</sub>) := sup<sub><V>N</V>&lt;ω</sub> ψ<sub>Ω</sub>(<V>I</V><sub><V>N</V></sub>)</M> 即给出 {SYM.Z2()} 的证明论序数。
            </p>
            <p>
              此外，Henry Towsner（2025 年 <code>arXiv:2504.02131</code> 等工作草稿，<em>Polymorphic Ordinal Notations</em> 与 <em>Proofs that Modify Proofs</em>）也在探索另一条逼近 {SYM.Pi12CA0()} 乃至 {SYM.Z2()} 的路径（同样标明为进行中草稿；MathOverflow 讨论亦提及 Fedor Pakhomov 曾有未发表声称）。综合各方文献（含 Hanul Jeon 2026-02 预印本 <code>arXiv:2406.03801v4</code> 与 MathOverflow 讨论），学界普遍认为：由于极端的技术门槛，在独立核验或机器形式化完成之前，尚不能把 {SYM.Z2()} 的序数分析视为已完全落定的教科书定论。<span className="ref-tag">[F25]</span><span className="ref-tag">[F26]</span>
            </p>
          </article>

          <article className="frontier-card">
            <div className="frontier-head">
              <h3>
                4. <Op>ZFC</Op>（含幂集公理的集合论）的现状
              </h3>
              <span className="status-badge is-partial">尚无自然序数分析</span>
            </div>
            <p>
              一旦恢复<strong>幂集公理</strong>进入完整 <Op>ZFC</Op>，目前<strong>没有任何</strong>自然的序数记号系统与序数分析；学界共识是即便 {SYM.Z2()} 的分析完全过关，距离三阶算术乃至 <Op>ZFC</Op> 仍有极长距离。
            </p>
            <p>
              同时必须把“我们写不出自然记号”与“它不存在或超过 {SYM.w1ck()}”分开：只要 <Op>ZFC</Op> 是 <M><SS base="Π" sup="1" sub="1" /></M>-可靠的，它在形式语言里能够证明良序的原始递归序关系只有可数多个（所有形式证明都是有限字符串），因此其证明论序数 <M>|<Op>ZFC</Op>|</M> <strong>确实存在，而且严格小于 {SYM.w1ck()}</strong>——即便 <Op>ZFC</Op> 自身只需几行就能证明 {SYM.w1ck()} 和 {SYM.w1()} 作为集合存在。至于为何不能直接把“<M>∑<sub><Op>ZFC</Op> ⊢ <Op>WO</Op>(<V>R</V><sub><V>i</V></sub>)</sub> <V>R</V><sub><V>i</V></sub></M>”当成序数分析的答案：这种人工拼接虽是序型等于 <M>|<Op>ZFC</Op>|</M> 的可计算良序，却把整个 <Op>ZFC</Op> 的证明枚举黑箱塞了进去，不提供独立的良序结构洞察，也无法支撑有意义的一致性归约。<span className="ref-tag">[F26]</span><span className="ref-tag">[F27]</span>
            </p>
          </article>
        </div>
      </section>

      <footer className="appendix-footer">
        <button type="button" onClick={onReturnToNovel} className="volume-switch-btn">
          ← 合上别册，返回正卷《底页》
        </button>
      </footer>
    </div>
  );
};
