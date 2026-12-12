import { notes, table, glossary } from './appendix/data';
import { RoadFigure, RingFigure, RelayFigure, FalseBookFigure } from './appendix/Figures';
import { M, Rich } from './math';
import { CN } from './story';

export const APP_SECTIONS = [
  { id: 'a-read', label: '怎么读' },
  { id: 'a-words', label: '正文的词' },
  { id: 'a-road', label: '图一 · 路' },
  { id: 'a-notes', label: '逐章对照' },
  { id: 'a-values', label: '折叠值核对' },
  { id: 'a-why', label: '为何用不可数' },
  { id: 'a-table', label: '总表' },
  { id: 'a-front', label: '前沿' },
  { id: 'a-errata', label: '错题本' },
  { id: 'a-base', label: '底稿' },
];

const VALUES: { v: string; mad: string; buc: string; src: string }[] = [
  { v: 'ε_0', mad: 'ψ(0)', buc: 'ψ_0(Ω)', src: 'F17 F34' },
  { v: 'ε_1', mad: 'ψ(1)', buc: 'ψ_0(Ω·2)', src: 'F18 F34' },
  { v: 'ζ_0', mad: 'ψ(Ω)', buc: 'ψ_0(Ω^2)', src: 'F20 F34' },
  { v: 'ε_{ζ_0+1}', mad: 'ψ(Ω+1)', buc: 'ψ_0(Ω^2+Ω)', src: 'F20 F35' },
  { v: 'ζ_1', mad: 'ψ(Ω·2)', buc: 'ψ_0(Ω^2·2)', src: 'F21 F35' },
  { v: 'η_0', mad: 'ψ(Ω^2)', buc: 'ψ_0(Ω^3)', src: 'F22 F35' },
  { v: 'Γ_0', mad: 'ψ(Ω^Ω)', buc: 'ψ_0(Ω^Ω)', src: 'F23 F36' },
  { v: 'φ(1,0,0,0)', mad: 'ψ(Ω^{Ω^2})', buc: 'ψ_0(Ω^{Ω^2})', src: 'F09 F36' },
  { v: '小维布伦', mad: 'ψ(Ω^{Ω^ω})', buc: 'ψ_0(Ω^{Ω^ω})', src: 'F10 F36' },
  { v: '大维布伦', mad: 'ψ(Ω^{Ω^Ω})', buc: 'ψ_0(Ω^{Ω^Ω})', src: 'F12 F36' },
  { v: '巴赫曼–霍华德', mad: 'ψ(ε_{Ω+1})', buc: 'ψ_0(ε_{Ω+1}) = ψ_0(Ω_2)', src: 'F25 F36 F37' },
];

const ERRATA: { wrong: string; right: string; where: string; src: string }[] = [
  { wrong: '$ε_0·2$ 是两座塔摞起来。', right: '两段前后排开，$ε_0·2 < ε_1$。正文里同一件事落在 $ζ_0·2 < ε_{ζ_0+1}$（汀十六岁抄两遍门牌）。', where: '第五章', src: 'F66 F69' },
  { wrong: '往 $ε_0$ 头上再叠一层就到 $ε_1$。', right: '$ω^{ε_0} = ε_0$ 叠不动，要从 $ε_0+1$ 起步；在 $Ω$ 那一层同样有 $Ω^{ε_{Ω+1}} = ε_{Ω+1}$（「再往底下垫一层，还是它」）。', where: '第一、六章', src: 'F26 F67' },
  { wrong: '「叠到叠不动」就一定是 $ε_0$。', right: '正文把三种层拆成三个词：往后排（加，停在 $ω^2$）、门里套门（乘，停在 $ω^ω$）、整座塔当层数（次方，停在 $ε_0$）。指数塔「往上叠一层」实际是在塔底垫一层。', where: '第一、三章', src: 'F01 F67' },
  { wrong: '维布伦括号中间那格是乘数。', right: '每一格记右边那格追上自己几次；乘数在外面，$Γ_0·2 < Γ_1$。', where: '第一章', src: 'F07 F66' },
  { wrong: '$ω−1$。', right: '$ω$ 是极限序数，没有前驱，从后面减不了；从前面加（或减）一个仍是 $ω$（$1+ω = ω$）。', where: '第一章', src: 'F68' },
  { wrong: '折叠是把不可数折成可数，或叙述翻倍。', right: '大数只当编号牌，指到的东西一直是可数的；马多尔式 $ψ(Ω·2) = ζ_1$，与 $ζ_0·2$ 毫无关系。', where: '第四、五章', src: 'F29 F69' },
  { wrong: '布赫霍尔茨式里 $ψ_0(Ω·ζ_0+Ω) = ε_{ζ_0+1}$。', right: '$ψ_0(Ω·ζ_0+Ω)$ 仍卡在 $ζ_0$；$ε_{ζ_0+1}$ 应写作 $ψ_0(Ω^2+Ω)$。', where: '折叠值核对', src: 'F35' },
  { wrong: '$Γ_0$ 是二阶算术的证明论序数。', right: '是 ATR$_0$（二阶算术的一个子系统）的证明论序数。', where: '总表', src: 'F07' },
  { wrong: '阿克曼序数＝小维布伦序数。', right: '阿克曼 1951 年的是 $φ(1,0,0,0) = ψ(Ω^{Ω^2})$；有时被混称为更大的小维布伦序数。阿克曼函数是自然数上的快速函数，为另一概念。', where: '第五章、总表', src: 'F09' },
  { wrong: '（克鲁斯卡尔树定理）', right: '在 ACA$_0$ 上等价于「小维布伦序数（SVO）是良序」（拉特延–魏尔曼 1993）；因 ACA$_0$+该定理本身能证 SVO 良序，其证明论序数为 $ε_{SVO+1}$，而 ($Π^1_2$-BI)$^0$ 的证明论序数恰为 SVO。', where: '总表', src: 'F11' },
  { wrong: '第 $ω$ 座不可达基数不再正则。', right: '第 $ω$ 座不可达本身仍是不可达（正则）；奇异的是前 $ω$ 座不可达的上确界。', where: '第八章', src: 'F62' },
  { wrong: '（KPM 年份）', right: '记号系统由拉特延 1990 年发表（AML 29），序数分析 1991 年发表（AML 30）。', where: '第八章、总表', src: 'F41' },
  { wrong: '（丘奇–克莱尼序数）', right: '它是程序能写出的良序的上限，本身可数；ZFC 能证明它存在，但（假设 ZFC 是 $Π^1_1$-可靠的）ZFC 的证明论序数严格在它下面。', where: '第九章', src: 'F52 F59' },
  { wrong: '（位置与多少）', right: '序数的「位置」和基数的「多少」要分开：$ω, ω+1, ω·2, …, ω_1^{CK}$ 乃至 $ω_1$ 之前的全部序数，每一个自身都是可数的；只有 $ω_1$（那边）不可数。', where: '第四、十二章', src: 'F60' },
];

export function Appendix({ onBack, onGo }: { onBack: () => void; onGo: (hash: string) => void }) {
  return (
    <article className="appendix">
      <header className="app-head" id="appendix">
        <p className="app-kicker">附录</p>
        <h1 className="app-title">数学对照</h1>
        <p className="app-sub">按正文顺序，把每一处情节对到它对应的数学事实上。符号、公式和人名只在这里出现。</p>
        <button className="btn ghost" onClick={onBack}>
          回到正文开头
        </button>
      </header>

      <section id="a-read" className="app-sec">
        <h2>怎么读</h2>
        <ul className="plain">
          <li>
            <Rich text="符号约定（全篇一字母一义，避免串读）：$Ω = Ω_1 = ω_1$ 是第一个不可数序数（正文的「那边」）；$Ω_ν = ω_ν$（$ν > 0$）是更高的不可数基数，$Ω_0 = 1$；$κ$ 是第三章用来试错的可数常数（拐杖，即 LVO）；$I, M, K$ 分别是最小（弱）不可达、弱马洛、弱紧基数；$𝕀_N$ 是新井预印本里的序数项（与 $I$ 区分）；$η_0 = φ(3,0)$，有理数的稠密序型改记为 $ℚ$（文献常写 $η$，这里避免与 $η_0$ 重名）；$α, β, γ, δ, λ, ξ$ 仅作临时序数变量。" />
          </li>
          <li>
            <Rich text="折叠函数有两套，起点不同，不要串读：单层部分（第三至六章）用马多尔式 $ψ$，起点 ${0,1,ω,Ω}$，允许加、乘、次方，$ψ(0) = ε_0$；多层部分（第七章）用布赫霍尔茨式 $ψ_ν$，只用加法与 $ψ_μ$，$ψ_0(0) = 1$、$ψ_0(Ω) = ε_0$；第八章起则指耶格、拉特延等人的扩展折叠函数。" />
          </li>
          <li>每条对照先引正文原句，再给数学结论、严格定义、所用条件及去掉条件的反例；较长的证明折在「展开证明」里。底部编号对应项目底稿条目。</li>
        </ul>
      </section>

      <section id="a-words" className="app-sec">
        <h2>正文里的词</h2>
        <p>全篇新造的说法共八个，都是日常字眼，每一个都从已有的规矩里推出来：</p>
        <dl className="gloss">
          {glossary.map((g) => (
            <div key={g.term} className="gloss-row">
              <dt>{g.term}</dt>
              <dd>
                <span className="gloss-math">
                  <Rich text={g.math} />
                </span>
                <span className="gloss-from">{g.from}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="a-road" className="app-sec">
        <RoadFigure />
      </section>

      <section id="a-notes" className="app-sec">
        <h2>逐章对照</h2>
        <nav className="ch-jump" aria-label="按章跳转">
          {notes.map((n, idx) => (
            <button key={n.ch} onClick={() => onGo(`#a-${n.ch}`)}>
              {CN[idx]}
            </button>
          ))}
        </nav>
        {notes.map((n) => (
          <div key={n.ch} className="chnote" id={`a-${n.ch}`}>
            <div className="chnote-head">
              <h3>{n.title}</h3>
              <button className="jump-story" onClick={() => onGo(`#${n.ch}`)}>
                读正文此章
              </button>
            </div>
            {n.lead && (
              <p className="chnote-lead">
                <Rich text={n.lead} />
              </p>
            )}
            {n.entries.map((e, i) => (
              <div key={i} className="entry">
                <blockquote className="entry-quote">{e.quote}</blockquote>
                <p className="entry-fact">
                  <Rich text={e.fact} />
                </p>
                {e.def && (
                  <p className="entry-kv">
                    <span className="k">定义</span>
                    <span>
                      <Rich text={e.def} />
                    </span>
                  </p>
                )}
                {e.cond && (
                  <p className="entry-kv">
                    <span className="k">条件</span>
                    <span>
                      <Rich text={e.cond} />
                    </span>
                  </p>
                )}
                {e.drop && (
                  <p className="entry-kv">
                    <span className="k">去掉会怎样</span>
                    <span>
                      <Rich text={e.drop} />
                    </span>
                  </p>
                )}
                {e.proof && (
                  <details className="entry-proof">
                    <summary>展开证明</summary>
                    <p>
                      <Rich text={e.proof} />
                    </p>
                  </details>
                )}
                <p className="entry-src">底稿 {e.src.join(' · ')}</p>
              </div>
            ))}
            {n.ch === 'c5' && <RingFigure />}
            {n.ch === 'c7' && <RelayFigure />}
            {n.ch === 'c11' && <FalseBookFigure />}
          </div>
        ))}
      </section>

      <section id="a-values" className="app-sec">
        <h2>折叠值核对</h2>
        <p>
          <Rich text="同一个序数在两套折叠函数里的写法。注意：布赫霍尔茨式的换算式 $φ(α,β) = ψ_0(Ω^{α}(1+β))$ 只在 $α < Γ_0$ 且 $β ≤ φ(α+1,0)$ 时成立；到了 $β = ζ_0+1$ 时，$ψ_0(Ω·ζ_0+Ω)$ 仍卡在 $ζ_0$，必须写成 $ψ_0(Ω^2+Ω)$ 才等于 $ε_{ζ_0+1}$。" />
        </p>
        <div className="vtable" role="table">
          <div className="vrow vhead" role="row">
            <span role="columnheader">序数</span>
            <span role="columnheader">马多尔式</span>
            <span role="columnheader">布赫霍尔茨式</span>
          </div>
          {VALUES.map((r) => (
            <div className="vrow" role="row" key={r.v}>
              <span role="cell" className="vcell-v">
                {/[\u4e00-\u9fff]/.test(r.v) ? r.v : <M>{r.v}</M>}
              </span>
              <span role="cell">
                <em className="lbl">马多尔</em>
                <M>{r.mad}</M>
              </span>
              <span role="cell">
                <em className="lbl">布赫霍尔茨</em>
                <M>{r.buc}</M>
                <small className="vsrc">{r.src}</small>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section id="a-why" className="app-sec">
        <h2>为什么用不可数大数，为什么结果仍可数、可计算</h2>
        <ol className="steps">
          <li>
            <strong>结果一定可数。</strong>
            <Rich text=" $C(α)$ 从四个起点 ${0, 1, ω, Ω}$ 出发，每个元素都是有限步运算的产物（可写成一条有限长符号串），所以 $C(α)$ 至多可数。它不可能盖满不可数的 $Ω = ω_1$，因此最小缺口 $ψ(α)$ 必然小于 $Ω$。不论自变量 $α$ 多大（哪怕 $α = ε_{Ω+1}$ 是不可数序数），$ψ(α)$ 都是可数序数。[F28 F29]" />
          </li>
          <li>
            <strong>
              为什么要拿不可数的 <M>Ω</M> 来编号（以及它的精确边界）。
            </strong>
            <Rich text=" 如果把 $Ω$ 换成较小的可数 $ε$ 数 $κ ≤ BH$（例如第三章的拐杖 $κ = LVO$），$C_κ(α)$ 会在中途盖满 $κ$ 以下的全部序数，最小缺口直接跳到 $ε_{κ+1} > κ$，比较规则「所有 $ψ_κ(·) < κ$」随即失效。严格地说，如果事后拿一个已知大于 BH 的可数 $ε$ 数（如 $ω_1^{CK}$）代替 $Ω$，马多尔式 $ψ$ 也不会越过它；但构造之初我们并不知道 BH 有多大。直接选不可数的 $Ω = ω_1$，单凭「可数集盖不满不可数集」即可无条件保证 $ψ(α) < Ω$，而且往后再加任意可数多种新运算也永远不会被追上。[F29 F30]" />
          </li>
          <li>
            <strong>结果一定可计算。</strong>
            <Rich text=" 标准门牌是有限长的符号串，比较两张门牌谁前谁后的规则只看符号本身（原始递归），$Ω, I, M, K$ 在规则里只是占位符号。所以整套记号定义的是 $ℕ$ 上的一个可计算线序，每张落地的门牌所指的都是一个可计算序数（$< ω_1^{CK}$）。[F43 F52]" />
          </li>
          <li>
            <strong>「不可数」只在一处出场：证明良序。</strong>
            <Rich text=" 要担保这套机械规则真的没有无穷下降列（每张门牌都落地），才需要用 $Ω$ 的不可数性（或 $I, M, K$ 的大基数性质，乃至更精细的可数递归类比）把符号映射回真实的序数。比较大小用不到它，最终得到的序数也绝不是不可数的——正文里，这就是老邝不肯盖的那枚「落地章」。[F27 F43 F44]" />
          </li>
        </ol>
      </section>

      <section id="a-table" className="app-sec">
        <h2>总表：从小到大</h2>
        <p className="muted">序数 · 常见写法 · 正文对应 · 对应的公理系统（证明论序数）。问号表示截至 2026 年 12 月尚无公认审定的显式值。</p>
        <ol className="otable">
          {table.map((r, i) => (
            <li key={i} className="orow">
              <span className="o-ord">
                <M>{r.ord}</M>
              </span>
              <span className="o-name">
                {r.name && (
                  <span>
                    <Rich text={r.name} />
                  </span>
                )}
                {r.story && <span className="o-story">{r.story}</span>}
              </span>
              <span className="o-sys">
                <Rich text={r.systems} />
                {r.note && (
                  <span className="o-note">
                    <Rich text={r.note} />
                  </span>
                )}
                <small className="vsrc">{r.src.join(' ')}</small>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section id="a-front" className="app-sec">
        <h2>前沿（查到 2026 年 12 月）</h2>
        <ul className="plain">
          <li>
            <Rich text="拉特延（Rathjen）：正式发表的最强结果是 $Δ^1_2$-CA+BI+无参数 $Π^1_2$-CA（Arch. Math. Logic 44, 2005, 263–362）；他 1995 年在 BSL 报告过完整 $Π^1_2$-CA 的分析，全文至今未完整发表。[F46]" />
          </li>
          <li>
            <Rich text="新井敏康（Arai）：1990 年代起独立研究 $Π^1_2$ 层级，发表过 KPM 与 $Π_3$-反射的序数图分析。其预印本「An ordinal analysis of $Π_N$-Collection」（arXiv:2311.12459，v1 2023-11，v4 2025-08；前置 $Π_1$-Collection 为 arXiv:2112.09871）定理 1.3 声称对每个正整数 $N$ 有 $|Δ^1_{N+2}$-CA+BI$| = |Σ^1_{N+2}$-AC+BI$| = |Σ^1_{N+2}$-DC+BI$| = |KPω+Π_N$-Collection$|_{Σ_1^{ω_1^{CK}}} = ψ_{ω_1^{CK}}(ε_{𝕀_N+1})$（原文以 $Ω$ 记 $ω_1^{CK}$），定理 1.4 取上确界声称给出完整二阶算术 $Z_2$ 的序数 $ψ_{ω_1^{CK}}(𝕀_ω)$。预印本陈述已核对，但尚未经学界公认的同行评议审定。[F47 F48]" />
          </li>
          <li>
            <Rich text="陶斯纳（Towsner）：「Proofs that modify proofs」（arXiv:2403.17922，2024-03）对 $Z_2$ 给出一种定性分析，作者自注「work in progress」，尚未给出显式序数记号系统。[F49]" />
          </li>
          <li>
            <Rich text="2026 年 12 月，Adam P. Goucher 在 MathOverflow（问题 518288）报告了一个 Lean 形式化证明（仓库 github.com/apgoucher/z2_eq_bm4）：基于 Rachel Hunter 的良序证明，巴希库矩阵系统（BMS）的序型等于完整二阶算术 $Z_2$ 的证明论序数（按「$Z_2$ 能证明良序的递归线序的上确界」定义）。报告与代码仓库存在已核实，但独立审核与学界接受程度仍待观察。[F50]" />
          </li>
          <li>
            <Rich text="ZFC：截至 2026 年 12 月尚无公认的序数分析；$Z_2$ 在维基百科仍列为未解问题。无论其精确记号是什么，只要 ZFC 是 $Π^1_1$-可靠的，它的证明论序数就严格小于 $ω_1^{CK}$。[F44 F51 F59]" />
          </li>
        </ul>
      </section>

      <section id="a-errata" className="app-sec">
        <h2>错题本核对</h2>
        <ol className="errata">
          {ERRATA.map((e, i) => (
            <li key={i}>
              <p className="err-wrong">
                <span className="tag">{e.wrong.startsWith('（') ? '注' : '错'}</span>
                <span>
                  <Rich text={e.wrong} />
                </span>
              </p>
              <p className="err-right">
                <span className="tag ok">对</span>
                <span>
                  <Rich text={e.right} />
                  <span className="err-where">
                    见：{e.where} · {e.src}
                  </span>
                </span>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section id="a-base" className="app-sec">
        <h2>底稿说明</h2>
        <p>
          <Rich text="附录中的每个事实和数字均取自源码项目里的底稿（notes/底稿.md，不打入成品页面），共 71 条：其中 59 条已核实来源，10 条由已核定义/定理直接推出并经手算验证（F29、F31、F54、F58、F59、F66–F69、F71），2 条标为「待核」（F48：新井敏康 arXiv:2311.12459 预印本的同行评议审定状态；F50：Goucher 2026 年 12 月 BMS $= |Z_2|$ 形式化证明的独立审核状态）。" />
        </p>
        <button className="btn ghost" onClick={onBack}>
          回到正文开头
        </button>
      </section>
    </article>
  );
}
