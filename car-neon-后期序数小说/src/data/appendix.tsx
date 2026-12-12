import React from 'react';
import { BlockMath, M, Op, SS, SYM, V } from '../components/MathExpr';

export interface ConcordanceItem {
  id: string;
  chapterId: string;
  chapterLabel: string;
  paragraphId: string;
  quote: string;
  title: React.ReactNode;
  symbol: React.ReactNode;
  picture: React.ReactNode;
  definition: React.ReactNode;
  conditions: React.ReactNode[];
  counterexamples: React.ReactNode[];
  proof?: React.ReactNode;
  refs: string[];
}

export type OrdinalStage = 'predicative' | 'single' | 'multi' | 'large-cardinal' | 'boundary';

export interface OrdinalRow {
  id: string;
  stage: OrdinalStage;
  stageLabel: string;
  name: React.ReactNode;
  notation: React.ReactNode;
  systemNote: React.ReactNode;
  theories: React.ReactNode;
  sourceYear: string;
  status: '已确立' | '部分发表/草稿' | '预印本声称' | '未完成/边界';
  remark: React.ReactNode;
  refs: string[];
}

export interface CollapseCompareRow {
  input: React.ReactNode;
  madore: React.ReactNode;
  buchholz: React.ReactNode;
  note: React.ReactNode;
  highlight?: boolean;
}

export interface MisconceptionItem {
  id: string;
  wrong: React.ReactNode;
  right: React.ReactNode;
  detail: React.ReactNode;
  refs: string[];
}

export const CONCORDANCE: ConcordanceItem[] = [
  {
    id: 'm-01',
    chapterId: 'ch-1',
    chapterLabel: '一 · 旧格',
    paragraphId: 'c1-p2',
    quote: '「打开任意一张，它左边压住的那一厚叠，便是它前头全部的纸；要让石槽上的铁钩直接掀到那一缝，抄手只需往铜槽里送进一根纸签，把左手边那叠纸的排法说准。」',
    title: '冯·诺依曼序数与“位置本来就在”',
    symbol: (
      <M>
        α = &#123;<V>β</V> : <V>β</V> &lt; α&#125;
      </M>
    ),
    picture: '序数不是一块孤零零刻出来的石碑，而是长册里的一个位置：翻开它，左手压着它前面全部的位置。',
    definition: (
      <>
        集合 <V>α</V> 称为（冯·诺依曼）序数，当且仅当它是传递的（若 <M><V>x</V> ∈ <V>y</V> ∈ α</M> 则 <M><V>x</V> ∈ α</M>），且按隶属关系 <M>∈</M> 严格良序。每个序数恰好等于所有严格小于它的序数构成的集合。记号系统（签条）并不“制造”序数，只为原本存在的序数分派有限字符串名字。
      </>
    ),
    conditions: [
      <>传递性：翻到某页时，它前面每一页的前面也都一起压在左手边。</>,
      <>严格良序性：任意两页可比先后、无循环，且任意非空页集都有最靠左的一页。</>,
    ],
    counterexamples: [
      <>去掉传递性：集合 <M>&#123;1, 2&#125;</M> 按 <M>∈</M> 良序，但缺了 <M>0</M>，不是规范序数（就像撕掉前面散页的活页纸）。</>,
      <>去掉良序性：整数集 <M><Op>ℤ</Op></M> 或有理数集 <M><Op>ℚ</Op></M> 是全序，但存在没有最小元的非空子集，不是序数。</>,
    ],
    refs: ['F01', 'F03'],
  },
  {
    id: 'm-02',
    chapterId: 'ch-1',
    chapterLabel: '一 · 旧格',
    paragraphId: 'c1-p5',
    quote: '「无论铁钩把《总簿》掀得多深，只要顺着左手纸叠往回退，每回挑一张更靠左的纸掀向右边，不管怎么挑，总在数得完的几下里啪一声磕回冰凉的硬布封面。」',
    title: '良序性与无限递降链的不存在',
    symbol: (
      <M>
        α<sub>0</sub> &gt; α<sub>1</sub> &gt; α<sub>2</sub> &gt; ⋯ 必在有限步终止
      </M>
    ),
    picture: '往前跨过一道折口要走无穷步；但不管站得多深，往回只挑更早的页，永远在有限几步砸回封面 0。',
    definition: (
      <>
        在全序集 <M>(<V>X</V>, &lt;)</M> 上，“每个非空子集有最小元”等价于（使用可数依赖选择 <M><Op>DC</Op></M> 时）“不存在无限严格递降序列 <M><V>x</V><sub>0</sub> &gt; <V>x</V><sub>1</sub> &gt; <V>x</V><sub>2</sub> &gt; ⋯</M>”。对任意序数 <M>α</M>，该性质在 {SYM.e0()}、{SYM.G0()}、{SYM.bhoM()} 乃至一切不可数序数上无例外成立。
      </>
    ),
    conditions: [
      <>每一步必须是<strong>严格</strong>变小（<M>α<sub><V>n</V>+1</sub> &lt; α<sub><V>n</V></sub></M>）。</>,
      <>“无无限降链 ⇒ 良序”的一般等价用到了可数依赖选择公理；不过对可数集（如所有记号系统 <M><Op>OT</Op></M>），可利用自然数枚举直接选出下降链，不需要额外选择公理。</>,
    ],
    counterexamples: [
      <>去掉“严格”允许原地踏步（<M>≤</M>）：<M>1 ≥ 1 ≥ 1 ≥ ⋯</M> 永不终止。</>,
      <>把 <M>(<V>X</V>, &lt;)</M> 换作整数的负半轴或正有理数 <M>(0, 1) ∩ <Op>ℚ</Op></M>：<M>1/2 &gt; 1/3 &gt; 1/4 &gt; ⋯</M> 严格递降却永不落地。</>,
    ],
    proof: (
      <>
        <p><strong>（良序 ⇒ 无无限降链）</strong>反证：若存在严格递降序列 <M>α<sub>0</sub> &gt; α<sub>1</sub> &gt; ⋯</M>，则非空集合 <M><V>S</V> = &#123;α<sub><V>n</V></sub> : <V>n</V> ∈ ω&#125;</M> 必有最小元，设为 <M>α<sub><V>k</V></sub></M>。但 <M>α<sub><V>k</V>+1</sub> ∈ <V>S</V></M> 且 <M>α<sub><V>k</V>+1</sub> &lt; α<sub><V>k</V></sub></M>，矛盾。</p>
        <p className="mt-2"><strong>（可数集上：无无限降链 ⇒ 良序）</strong>若非空可数子集 <M><V>S</V> ⊆ ℕ</M> 无最小元，取 <M><V>x</V><sub>0</sub></M> 为 <M><V>S</V></M> 中自然数编码最小者；归纳地，因 <M><V>x</V><sub><V>n</V></sub></M> 不是 <M><V>S</V></M> 的 <M>&lt;</M>-最小元，集合 <M>&#123;<V>y</V> ∈ <V>S</V> : <V>y</V> &lt; <V>x</V><sub><V>n</V></sub>&#125;</M> 非空，取其中自然数编码最小者为 <M><V>x</V><sub><V>n</V>+1</sub></M>，即得无限严格递降链。注意在第六节的哈里森伪良序中，这一步之所以不能写成<strong>程序</strong>，是因为判别“<M><V>S</V></M> 是否有最小元”或定位落在 <M><Op>η</Op></M> 段的起点不可计算。</p>
      </>
    ),
    refs: ['F01', 'F29'],
  },
  {
    id: 'm-03',
    chapterId: 'ch-1',
    chapterLabel: '一 · 旧格',
    paragraphId: 'c1-p6',
    quote: '「他试过扯掉最前头的衬页封面……整叠没完没了的纸和没扯时一模一样。可要把一整叠没完没了的纸全收住，在后头硬夹进一张青边封底，那张封底前面便抽不出紧挨着的前一页」',
    title: '序数加法非交换、极限序数与“没有 ω − 1”',
    symbol: (
      <M>
        1 + ω = ω &lt; ω + 1
      </M>
    ),
    picture: '无尽书页前加减一张封面，序型不变；无尽书页后面加一张封底，则多出必须翻完无穷页才到达的新位置。',
    definition: (
      <>
        非零序数 <M>λ</M> 称为<strong>极限序数</strong>（小说称“折口”），当且仅当不存在 <M>β</M> 使 <M>λ = β + 1</M>（即它没有直接前驱），此时 <M>λ = ⋃<sub>β &lt; λ</sub> β = sup&#123;β : β &lt; λ&#125;</M>。最小的极限序数是 {SYM.w()}，因此“<M>ω − 1</M>”无定义；从左侧去掉首项 <M>0</M> 后，<M>&#123;1, 2, 3, ⋯&#125;</M> 经序同构 <M><V>n</V> ↦ <V>n</V> − 1</M>（<M><V>n</V> ≥ 1</M>）仍等于 {SYM.w()}；反过来在左侧添一首项得到 <M>1 + ω</M>，经“首项 <M>↦ 0</M>、原 <M><V>n</V> ↦ <V>n</V> + 1</M>”亦与 {SYM.w()} 序同构（<M>1 + ω = ω</M>）。
      </>
    ),
    conditions: [
      <>序数加法 <M>α + β</M> 是“先排 <M>α</M>，再把 <M>β</M> 接在右边”，保留先后顺序，不满足交换律。</>,
    ],
    counterexamples: [
      <>若把 {SYM.w()} 换作任意有限序数 <M><V>n</V> ≥ 1</M>，左右加减 1 对称：<M>1 + <V>n</V> = <V>n</V> + 1</M>，且 <M><V>n</V> − 1</M> 存在。</>,
      <>把后继序数 <M>ω + 1</M> 从右去掉最后一张封底可以得到 {SYM.w()}，但对极限序数 {SYM.w()}、{SYM.w2()}、{SYM.e0()} 本身均无法从右减 1。</>,
    ],
    refs: ['F02', 'F03'],
  },
  {
    id: 'm-04',
    chapterId: 'ch-1',
    chapterLabel: '一 · 旧格',
    paragraphId: 'c1-p7',
    quote: '「拿一整叠没完没了的纸，首尾接在后头摆两叠、三叠……把每一张纸剖开，页里再夹一整叠……拿已有的整叠排法去规定层数，一重重往最底下垫，垫到再往底塞一重仍旧纹丝不动的那道厚锈折口，行里称它头回锁。」',
    title: <>加、乘、次方三种“反复叠一层”与 ε<sub>0</sub> 的性质</>,
    symbol: (
      <M>
        ω<sup>2</sup> &lt; ω<sup>ω</sup> &lt; ε<sub>0</sub>
      </M>
    ),
    picture: <>同样说“叠到叠不动”，不说明怎么叠就有歧义：后面排队停在 ω<sup>2</sup>，页里套页停在 ω<sup>ω</sup>，往塔底垫层 ω 才停在 ε<sub>0</sub>。</>,
    definition: (
      <>
        <BlockMath>
          sup<sub><V>n</V>&lt;ω</sub> (ω · <V>n</V>) = ω<sup>2</sup>
          <span className="mx-3 opacity-40">|</span>
          sup<sub><V>n</V>&lt;ω</sub> (ω<sup><V>n</V></sup>) = ω<sup>ω</sup>
          <span className="mx-3 opacity-40">|</span>
          sup&#123;ω, ω<sup>ω</sup>, ω<sup>ω<sup>ω</sup></sup>, ⋯&#125; = ε<sub>0</sub>
        </BlockMath>
        在指数塔迭代 <M>α ↦ ω<sup>α</sup></M> 中，新一层 {SYM.w()} 是垫在<strong>底数</strong>位置而非顶上。<M>ε<sub>0</sub></M> 是该运算的最小不动点：<M>ω<sup>ε<sub>0</sub></sup> = ε<sub>0</sub></M>。
      </>
    ),
    conditions: [
      <>要离开 {SYM.e0()} 逼近 {SYM.e1()}，必须先跨出一步到 <M>ε<sub>0</sub> + 1</M>，再迭代 <M>α ↦ ω<sup>α</sup></M>。</>,
      <>注意区分运算加在“外面”与“底/指数/编号里”：<M>ε<sub>0</sub> · 2 = ε<sub>0</sub> + ε<sub>0</sub></M> 只是两段前后排开。</>,
    ],
    counterexamples: [
      <>错误做法 1：试图计算 <M>ω<sup>ε<sub>0</sub></sup></M> 突破 {SYM.e0()}。结果等于 <M>ε<sub>0</sub></M> 本身，原地不动。</>,
      <>错误做法 2：以为 <M>ε<sub>0</sub> · 2</M> 是“两座塔摞起来”或到了 {SYM.e1()}。实际 <M>ε<sub>0</sub> · 2 &lt; ε<sub>0</sub> · ω = ω<sup>ε<sub>0</sub>+1</sup> &lt; ε<sub>0</sub><sup>2</sup> &lt; ω<sup>ω<sup>ε<sub>0</sub>+1</sup></sup> &lt; ε<sub>1</sub></M>。</>,
    ],
    refs: ['F04', 'F05'],
  },
  {
    id: 'm-05',
    chapterId: 'ch-1',
    chapterLabel: '一 · 旧格',
    paragraphId: 'c1-p8',
    quote: '「最右一格记第几个，往左每一格绝不当翻倍计份用，单记右边紧挨着那格自咬了几回，满一回左进一、右归零。两格之外连格数行头也自咬了……末了把格子的位数本身也顺着《总簿》的折口排了进去。」',
    title: <>维布伦层级、Γ<sub>0</sub>、小维布伦与大维布伦序数</>,
    symbol: (
      <M>
        φ(α, β) → Γ<sub>0</sub> → <Op>SVO</Op> → <Op>LVO</Op>
      </M>
    ),
    picture: '括号里的格子是超限“数位”，不是空间方向，也不是乘数；每格进位的唯一条件是右边那一格追上了自己。',
    definition: (
      <>
        Veblen (1908) 定义二元函数 <M>φ<sub>0</sub>(β) = ω<sup>β</sup></M>；对 <M>α &gt; 0</M>，<M>φ<sub>α</sub></M> 按递增顺序枚举所有满足“对一切 <M>ξ &lt; α</M> 皆有 <M>φ<sub>ξ</sub>(γ) = γ</M>”的公共不动点。故 <M>φ<sub>1</sub>(β) = ε<sub>β</sub></M>，<M>φ<sub>2</sub>(β) = ζ<sub>β</sub></M>，<M>φ<sub>3</sub>(β) = η<sub>β</sub></M>。首次满足 <M>φ<sub>α</sub>(0) = α</M> 者为费弗曼–许特序数 <M>Γ<sub>0</sub> = φ(1, 0, 0)</M>。
        再扩充为有限多变元（任意 <M><V>n</V></M> 格），其中四格首位 <M>φ(1, 0, 0, 0)</M> 是 1951 年阿克曼序数；全部有限多变元直谓记号的上确界是<strong>小维布伦序数（SVO）</strong>；允许把非零格子的位置下标本身取为直谓序数（超限多变元）的上确界是<strong>大维布伦序数（LVO）</strong>。
      </>
    ),
    conditions: [
      <>每一层 <M>φ<sub>α</sub></M> 都是正规函数（严格递增且在极限处连续），才能保证下一层公共不动点类依然无界闭合。</>,
      <>格子数增至超限时仍须保持“仅有限个格非零”，且所允许的格位下标须由已直谓定义的序数给出。</>,
    ],
    counterexamples: [
      <>把中间格当乘数是错的：<M>Γ<sub>0</sub> · 2 = Γ<sub>0</sub> + Γ<sub>0</sub> &lt; Γ<sub>1</sub> = φ(1, 0, 1) &lt; φ(1, 1, 0) &lt; φ(2, 0, 0)</M>。</>,
      <>若直接允许格位下标“无限多个同时非零”且不设良序截断，容易失去良序性（例如对每个 <M><V>n</V></M> 在第 <M><V>n</V></M> 格置 1 并不断抹去高位）。</>,
    ],
    refs: ['F07', 'F08', 'F09', 'F10'],
  },
  {
    id: 'm-06',
    chapterId: 'ch-2',
    chapterLabel: '二 · 借签',
    paragraphId: 'c2-p1',
    quote: '「早些年查一页真纸，回灯下就要写一整本草簿记清纸背折痕，眼看欠账越滚越厚，永远追不上。后来有一回他把草簿整串收口，发现只要落笔守着规矩，到了折口那一缝，草簿的页数与查过的纸数竟严丝合缝齐了平，一页不多，一页不少。」',
    title: '正规函数不动点引理（含去条件反例）',
    symbol: (
      <M>
        <V>f</V>(λ) = sup<sub><V>n</V>&lt;ω</sub> <V>f</V><sup><V>n</V></sup>(γ) = λ
      </M>
    ),
    picture: '写一页记一整本，途中越落越远；只要到达汇聚处不跳步，那一点正好追平自己。',
    definition: (
      <>
        设 <M><V>f</V> : <Op>Ord</Op> → <Op>Ord</Op></M> 为<strong>正规函数</strong>（严格递增且在所有极限序数处连续，即对任意极限序数 <M>λ</M> 有 <M><V>f</V>(λ) = sup<sub>ξ &lt; λ</sub> <V>f</V>(ξ)</M>）。则对任意起点序数 <M>γ</M>，必存在不动点 <M>α ≥ γ</M> 使得 <M><V>f</V>(α) = α</M>。
      </>
    ),
    conditions: [
      <>条件 A（严格递增）：<M>α &lt; β ⇒ <V>f</V>(α) &lt; <V>f</V>(β)</M>（从而对一切 <M>α</M> 有 <M>α ≤ <V>f</V>(α)</M>）。</>,
      <>条件 B（极限处连续 / 不跳步）：对每个极限序数 <M>λ</M>，<M><V>f</V>(λ) = sup<sub>ξ &lt; λ</sub> <V>f</V>(ξ)</M>。</>,
      <>条件 C（定义域足够封闭）：若把定义域缩为某个固定极限序数 <M>μ</M>，需要 <M>μ</M> 对 <M>ω</M>-迭代闭合（例如正则不可数基数 <M>μ</M>，满足 <M><Op>cf</Op>(μ) &gt; ω</M>）。</>,
    ],
    counterexamples: [
      <><strong>去掉条件 B（对应正文 c2-p2 贺平“每逢折口多滑一页”）</strong>：取 <M><V>f</V>(α) = α + 1</M>（或在极限处定义 <M><V>f</V>(λ) = sup<sub>ξ &lt; λ</sub> <V>f</V>(ξ) + 1</M>）。它严格递增，但在任何极限序数处多跳了一步，结果在全体序数上<strong>一个不动点也没有</strong>，同时也永远漏过极限点本身。</>,
      <><strong>去掉单调性</strong>：<M><V>f</V>(0) = 1, <V>f</V>(1) = 0</M>，且对 <M>α ≥ 2</M> 取 <M><V>f</V>(α) = α + 1</M>，无不动点。（注：若保留“弱递增 + 极限连续”，则 <M>α<sub>0</sub> = 0, α<sub><V>n</V>+1</sub> = <V>f</V>(α<sub><V>n</V></sub>)</M> 仍单调不降，故依然有不动点。）</>,
      <><strong>去掉条件 C</strong>：限制在 {SYM.w()} 上取 <M><V>f</V>(<V>n</V>) = 2<V>n</V> + 1</M>；在 {SYM.w()} 内无极限序数故连续性平凡成立，严格递增，但上确界 {SYM.w()} 不在定义域内，故无不动点。</>,
    ],
    proof: (
      <p>若 <M><V>f</V>(γ) = γ</M>，取 <M>α = γ</M> 即毕。否则由严格递增易归纳得 <M>α ≤ <V>f</V>(α)</M>，故 <M>γ &lt; <V>f</V>(γ)</M>。递归令 <M>α<sub>0</sub> = γ</M>，<M>α<sub><V>n</V>+1</sub> = <V>f</V>(α<sub><V>n</V></sub>)</M>，得严格递增列 <M>α<sub>0</sub> &lt; α<sub>1</sub> &lt; α<sub>2</sub> &lt; ⋯</M>。令 <M>λ = sup<sub><V>n</V>&lt;ω</sub> α<sub><V>n</V></sub></M>，则 <M>λ</M> 为极限序数。对每个 <M>ξ &lt; λ</M>，存在 <M><V>n</V></M> 使 <M>ξ &lt; α<sub><V>n</V></sub></M>，故 <M><V>f</V>(ξ) &lt; <V>f</V>(α<sub><V>n</V></sub>) = α<sub><V>n</V>+1</sub> &lt; λ</M>，于是 <M><V>f</V>(λ) = sup<sub>ξ &lt; λ</sub> <V>f</V>(ξ) ≤ λ</M>；结合 <M>λ ≤ <V>f</V>(λ)</M>，得 <M><V>f</V>(λ) = λ</M>。</p>
    ),
    refs: ['F06'],
  },
  {
    id: 'm-07',
    chapterId: 'ch-2',
    chapterLabel: '二 · 借签',
    paragraphId: 'c2-p7',
    quote: '「西墙脚压着一摞旧年封存的清丈黄册……等到限号正好抵达那一步时，圈里扫进去的《总簿》纸页，把整本黄册从头到尾每一张号全都一页不漏地吞进了左手边。」',
    title: <>为何拿“可数大序数”当编号台会破功（反例 κ = ε<sub>0</sub> 与 κ = Γ<sub>0</sub>）</>,
    symbol: (
      <M>
        <V>C</V>(Γ<sub>0</sub><sup>Γ<sub>0</sub></sup>) ∩ Γ<sub>0</sub> = Γ<sub>0</sub>
      </M>
    ),
    picture: '用同一条可数路上的旧账当高凳，水涨船高之后，墨圈把高凳本身淹没，下面再无空位可勾。',
    definition: (
      <>
        在 Madore 式折叠定义中，若将起点常量 {SYM.Om()} 替换为某个可数序数 <M>κ</M>，即令 <M><V>C</V><sub>0</sub>(α) = &#123;0, 1, ω, κ&#125;</M> 并求 <M>min&#123;β &lt; κ : β ∉ <V>C</V>(α)&#125;</M>，那么一旦存在某个由 <M>κ</M> 构造出的 <M>α</M> 使 <M><V>C</V>(α) ∩ κ = κ</M>，集合 <M>&#123;β &lt; κ : β ∉ <V>C</V>(α)&#125;</M> 变为空集，折叠立刻撞毁（铁钩直接弹回 <M>κ</M> 本身）。
      </>
    ),
    conditions: [
      <>要使“最小不在闭包内的低于 <M>κ</M> 的序数”始终存在，<strong>至少</strong>需要 <M>κ</M> 在整个闭包过程下永远不能被 <M><V>C</V>(α) ∩ κ</M> 填满。</>,
    ],
    counterexamples: [
      <><strong>反例 1（<M>κ = ε<sub>0</sub></M>）</strong>：哪怕限号 <M>α = 0</M>，仅用 <M>0, 1, ω</M> 和 <M>+, ·, <Op>exp</Op></M> 就已生成全部小于 {SYM.e0()} 的序数，<M><V>C</V>(0) ∩ ε<sub>0</sub> = ε<sub>0</sub></M>，一步也迈不出。</>,
      <><strong>反例 2（<M>κ = Γ<sub>0</sub></M>，即正文里的“清丈黄册”）</strong>：起初运转如飞：<M>ψ(0) = ε<sub>0</sub></M>，<M>ψ(κ) = ζ<sub>0</sub></M>，<M>ψ(κ<sup>2</sup>) = η<sub>0</sub></M>，一般地对一切 <M>1 ≤ ξ &lt; Γ<sub>0</sub></M> 有 <M>ψ(κ<sup>ξ</sup>) = φ<sub>1+ξ</sub>(0) &lt; Γ<sub>0</sub></M>。但当限号推至 <M>α = κ<sup>κ</sup> = Γ<sub>0</sub><sup>Γ<sub>0</sub></sup></M> 时，所有 <M>ξ &lt; Γ<sub>0</sub></M> 依次进入闭包，导致 <M><V>C</V>(κ<sup>κ</sup>) ∩ Γ<sub>0</sub> = sup<sub>ξ &lt; Γ<sub>0</sub></sub> φ<sub>1+ξ</sub>(0) = Γ<sub>0</sub></M>，整个黄册被一页不漏吞空。</>,
    ],
    refs: ['F11', 'F15'],
  },
  {
    id: 'm-08',
    chapterId: 'ch-2',
    chapterLabel: '二 · 借签',
    paragraphId: 'c2-p20',
    quote: '「一圈数得清的纸，断然填不满《上簿》底下那片怎么也数不清的空处。……哪怕把限号挪到《上簿》深处天大的页号上……也就必定永远有头一张漏在圈外的草纸，等着铁钩去掀。」',
    title: 'Madore 单层折叠函数 ψ(α) 的严格定义与可数性保证',
    symbol: (
      <M>
        ψ(α) = min&#123;β &lt; Ω : β ∉ <V>C</V>(α)&#125; &lt; Ω
      </M>
    ),
    picture: '《上簿》头一张 Ω 永远高于任何可数墨圈；拿来的大数只当“限号门槛 α”，不倒进圈里，也不改变墨圈的可数大小。',
    definition: (
      <>
        设 <M>Ω = ω<sub>1</sub></M> 为第一个不可数序数（基数为 {SYM.aleph1()}）。对任意序数 <M>α</M>，用超限递归同时定义集合 <M><V>C</V>(α)</M>（墨圈）与序数 <M>ψ(α)</M>（铁钩勾起的头一张漏页）：
        <BlockMath>
          <V>C</V><sub>0</sub>(α) = &#123;0, 1, ω, Ω&#125;
        </BlockMath>
        <BlockMath>
          <V>C</V><sub><V>n</V>+1</sub>(α) = <V>C</V><sub><V>n</V></sub>(α) ∪ &#123;γ + δ, γ · δ, γ<sup>δ</sup> : γ, δ ∈ <V>C</V><sub><V>n</V></sub>(α)&#125; ∪ &#123;ψ(ξ) : ξ ∈ <V>C</V><sub><V>n</V></sub>(α) 且 ξ &lt; α&#125;
        </BlockMath>
        <BlockMath>
          <V>C</V>(α) = ⋃<sub><V>n</V>&lt;ω</sub> <V>C</V><sub><V>n</V></sub>(α),
          <span className="mx-4" />
          ψ(α) = min&#123;β &lt; Ω : β ∉ <V>C</V>(α)&#125;
        </BlockMath>
      </>
    ),
    conditions: [
      <><strong>良定义条件（<M>ξ &lt; α</M>）</strong>：定义 <M>ψ(α)</M> 时只允许调用严格更小自变量 <M>ξ &lt; α</M> 的 <M>ψ(ξ)</M>，保证超限递归不循环。</>,
      <><strong>已在圈内条件（<M>ξ ∈ <V>C</V><sub><V>n</V></sub>(α)</M>）</strong>：不能把 <M>α</M> 以下的<strong>全部</strong>序数一股脑喂给 <M>ψ</M>，否则当 <M>α = Ω</M> 时 <M><V>C</V>(Ω)</M> 会塞进不可数多个元素。</>,
      <><strong>高处门槛（<M>Ω = ω<sub>1</sub></M>）</strong>：确保 <M>|<V>C</V>(α)| = ℵ<sub>0</sub> &lt; ℵ<sub>1</sub> = |Ω|</M>。（注：仅就 Madore 这一个具体函数而言，把 {SYM.Om()} 换成任何严格大于 <Op>BHO</Op> 的 ε-数——例如 {SYM.w1ck()}——也能运转不空，因系统全部输出不超过 <Op>BHO</Op>；选用 {SYM.w1()} 的好处在于靠纯粹的基数势差一劳永逸保证任意有限元操作集都填不满它。）</>,
    ],
    counterexamples: [
      <><strong>去掉“<M>ξ ∈ <V>C</V><sub><V>n</V></sub>(α)</M>”</strong>：若允许对<strong>所有</strong> <M>ξ &lt; α</M> 直接把 <M>ψ(ξ)</M> 放进 <M><V>C</V>(α)</M>，则对一切 <M>α &lt; Ω</M> 函数退化为普通的 <M>ψ(α) = ε<sub>α</sub></M>（例如 <M>ψ(ζ<sub>0</sub> + 1)</M> 会越权喂入原本够不着的 <M>ζ<sub>0</sub></M>，失去有限记号意义），且当 <M>α = Ω</M> 时由康托尔标准形归纳得 <M><V>C</V>(Ω) ∩ Ω = Ω</M>，直接吞满整个 {SYM.Om()} 而失效。</>,
      <><strong>去掉“<M>ξ &lt; α</M>”</strong>：循环定义，无法确定 <M>ψ(α)</M>。</>,
    ],
    proof: (
      <p>对 <M><V>n</V> ∈ ω</M> 做数学归纳：基步 <M>|<V>C</V><sub>0</sub>(α)| = 4 ≤ ℵ<sub>0</sub></M>。归纳步若 <M>|<V>C</V><sub><V>n</V></sub>(α)| ≤ ℵ<sub>0</sub></M>，则来自二元运算 <M>+, ·, <Op>exp</Op></M> 的新元素各自至多 <M>|<V>C</V><sub><V>n</V></sub>(α)|<sup>2</sup> ≤ ℵ<sub>0</sub></M> 个，来自一元运算 <M>ψ</M> 的至多 <M>|<V>C</V><sub><V>n</V></sub>(α)| ≤ ℵ<sub>0</sub></M> 个，故 <M>|<V>C</V><sub><V>n</V>+1</sub>(α)| ≤ ℵ<sub>0</sub></M>。可数个可数集之并 <M><V>C</V>(α)</M> 仍满足 <M>|<V>C</V>(α)| = ℵ<sub>0</sub></M>（使用了弱可数选择；实际上可用自然数有限语法树显式枚举 <M><V>C</V>(α)</M> 中元素，连选择公理都省了！）。于是 <M>|<V>C</V>(α) ∩ Ω| ≤ ℵ<sub>0</sub> &lt; ℵ<sub>1</sub> = |Ω|</M>，故差集 <M>Ω ∖ <V>C</V>(α)</M> 非空，必有最小元 <M>ψ(α) &lt; Ω</M>——永远是可数序数。</p>
    ),
    refs: ['F11', 'F15'],
  },
  {
    id: 'm-09',
    chapterId: 'ch-2',
    chapterLabel: '二 · 借签',
    paragraphId: 'c2-p25',
    quote: '「限号直接压在硬布封面上……头一张没入圈的漏页啪一声落下来，正是贺平闭着眼都摸得着的头回锁。……压到深锁后面那一页。……铁钩没动。还是那道深锁。」',
    title: <>ψ(0) = ε<sub>0</sub> 与停滞区间 ζ<sub>0</sub> ≤ α ≤ Ω</>,
    symbol: (
      <M>
        ψ(0) = ε<sub>0</sub>, <span className="mx-2" /> ψ(α) = ζ<sub>0</sub> (ζ<sub>0</sub> ≤ α ≤ Ω)
      </M>
    ),
    picture: <>ζ<sub>0</sub> 自己进不了墨圈，所以在 ζ<sub>0</sub> 到 Ω（含 Ω 本身）整整一段路上，限号往后推再远，铁钩都钉死在 ζ<sub>0</sub> 上。</>,
    definition: (
      <>
        <ul className="list-disc pl-5 space-y-1">
          <li><M>α = 0</M>：无 <M>ξ &lt; 0</M>，故 <M><V>C</V>(0)</M> 仅是 <M>&#123;0, 1, ω, Ω&#125;</M> 对 <M>+, ·, <Op>exp</Op></M> 的闭包。含 {SYM.Om()} 的非退化项全部 <M>≥ Ω</M>（退化情形如 <M>Ω · 0 = 0</M>、<M>0<sup>Ω</sup> = 0</M>、<M>1<sup>Ω</sup> = 1</M> 仅得已有的 <M>0</M> 和 <M>1</M>），不含 {SYM.Om()} 的项恰好扫遍 {SYM.e0()}，故 <M>ψ(0) = ε<sub>0</sub></M>。</li>
          <li><M>α = 1</M>：<M>0 ∈ <V>C</V><sub>0</sub>(1)</M> 且 <M>0 &lt; 1</M>，故 <M>ψ(0) = ε<sub>0</sub> ∈ <V>C</V><sub>1</sub>(1)</M>，再闭合于 <M>+, ·, <Op>exp</Op></M> 得 <M>ψ(1) = ε<sub>1</sub></M>；依此类推 <M>ψ(ω) = ε<sub>ω</sub></M>，一般地对 <M>α &lt; ζ<sub>0</sub></M> 有 <M>ψ(α) = ε<sub>α</sub></M>。</li>
          <li><M>ζ<sub>0</sub> ≤ α ≤ Ω</M>：归纳可证 <M><V>C</V>(α) ∩ Ω = ζ<sub>0</sub> = sup&#123;ε<sub>0</sub>, ε<sub>ε<sub>0</sub></sub>, ⋯&#125;</M>（因为 <M>α ≤ Ω</M> 时，不能把 {SYM.Om()} 本身喂给 <M>ψ</M>；而任何已经在圈里的 <M>ξ &lt; Ω</M> 都严格小于 {SYM.z0()}，喂给 <M>ψ</M> 得 <M>ε<sub>ξ</sub> &lt; ζ<sub>0</sub></M>）。故 <M>ψ(α)</M> 在整个区间恒等于 {SYM.z0()}，特别地 <M>ψ(Ω) = ζ<sub>0</sub></M>。</li>
        </ul>
      </>
    ),
    conditions: [
      <>严格不等号 <M>ξ &lt; α</M> 导致在 <M>α = Ω</M> 时，“<M>Ω</M>”本身还差一页才能放行。</>,
    ],
    counterexamples: [
      <>常见误算：以为 <M>ψ(Ω)</M> 已经迈过了 {SYM.z0()}。实际要到 <M>ψ(Ω + 1)</M> 才跨出 {SYM.z0()}。</>,
    ],
    refs: ['F12'],
  },
  {
    id: 'm-10',
    chapterId: 'ch-2',
    chapterLabel: '二 · 借签',
    paragraphId: 'c2-p33',
    quote: '「限号：《上簿》头一张，再往后翻一页。……两道门齐齐抽闩，头一张终于准许放行……翻成两叠的从来都是梁上那张号，跟手里这叠草纸翻倍毫无瓜葛。」',
    title: <>破冰 ψ(Ω+1) = ε<sub>ζ<sub>0</sub>+1</sub> 与 ψ(Ω·2) = ζ<sub>1</sub>（对照 ζ<sub>0</sub>·2）</>,
    symbol: (
      <M>
        ψ(Ω + 1) = ε<sub>ζ<sub>0</sub>+1</sub>, <span className="mx-2" /> ψ(Ω · 2) = ζ<sub>1</sub> ≠ ζ<sub>0</sub> · 2
      </M>
    ),
    picture: <>把限号挪到 Ω+1，本来就写在墨圈里的 Ω 终于抽闩放行，把 ζ<sub>0</sub> 送进圈里；ψ(Ω·2) 翻倍的是梁上的编号 Ω，不是下面的纸 ζ<sub>0</sub>。</>,
    definition: (
      <>
        当 <M>α = Ω + 1</M> 时，<M>Ω ∈ <V>C</V><sub>0</sub>(Ω + 1)</M> 且 <M>Ω &lt; Ω + 1</M>，于是 <M>ψ(Ω) = ζ<sub>0</sub></M> 首次进入 <M><V>C</V><sub>1</sub>(Ω + 1)</M>。注意尽管随后 <M>ζ<sub>0</sub> + 1</M> 也进了墨圈且 <M>ζ<sub>0</sub> + 1 &lt; Ω + 1</M>，但由上一条已知 <M>ψ(ζ<sub>0</sub> + 1) = ζ<sub>0</sub></M>，并不会额外跳出新值；真正把可数段推高的是把 <M>ζ<sub>0</sub></M> 闭合于 <M>+, ·, <Op>exp</Op></M>，得到第一个缺口 <M>ψ(Ω + 1) = ε<sub>ζ<sub>0</sub>+1</sub></M>。
        继续推进得 <M>ψ(Ω + β) = ε<sub>ζ<sub>0</sub>+β</sub></M>（<M>1 ≤ β &lt; ζ<sub>1</sub></M>），并在 <M>ζ<sub>1</sub> ≤ β ≤ Ω</M> 再次停滞于 <M>ζ<sub>1</sub></M>，从而 <M>ψ(Ω · 2) = ψ(Ω + Ω) = ζ<sub>1</sub></M>。
      </>
    ),
    conditions: [
      <>须同时牢记 <M>ψ</M> <strong>不是</strong>线性函数或保乘函数：自变量乘 2 不等于函数值乘 2。</>,
    ],
    counterexamples: [
      <>错题本直击：<M>ζ<sub>0</sub> · 2 = ζ<sub>0</sub> + ζ<sub>0</sub></M> 甚至小于 <M>ε<sub>ζ<sub>0</sub>+1</sub> = ψ(Ω + 1)</M>，而 <M>ψ(Ω · 2) = ζ<sub>1</sub> = sup&#123;ζ<sub>0</sub>, ε<sub>ζ<sub>0</sub>+1</sub>, ε<sub>ε<sub>ζ<sub>0</sub>+1</sub></sub>, ⋯&#125;</M>，二者毫无关系。</>,
    ],
    refs: ['F12'],
  },
  {
    id: 'm-11',
    chapterId: 'ch-2',
    chapterLabel: '二 · 借签',
    paragraphId: 'c2-p41',
    quote: '「把限号写成“拿《上簿》往《上簿》最底下垫了一重”。……换了一本挂在梁上的号册，这整整六年，在竹纸条上竟短得写不满半截小指。」',
    title: <>从 ψ(Ω<sup>2</sup>) 到 Γ<sub>0</sub>、阿克曼、SVO 与 LVO 的横扫</>,
    symbol: (
      <M>
        ψ(Ω<sup>2</sup>) = η<sub>0</sub> → ψ(Ω<sup>Ω</sup>) = Γ<sub>0</sub> → ψ(Ω<sup>Ω<sup>ω</sup></sup>) → ψ(Ω<sup>Ω<sup>Ω</sup></sup>)
      </M>
    ),
    picture: '在 Ω 上每升一级简单运算（加 → 乘 → 次方 → 二重次方），塌回可数路后就扫平一整套多格维布伦层级。',
    definition: (
      <>
        在 Madore 折叠函数 <M>ψ</M> 下：
        <ul className="list-disc pl-5 space-y-1 mt-1">
          <li><M>ψ(Ω · (1 + β)) = ζ<sub>β</sub></M>（<M>β &lt; η<sub>0</sub></M>），停滞极限得 <M>ψ(Ω<sup>2</sup>) = η<sub>0</sub> = φ<sub>3</sub>(0)</M>。</li>
          <li>对 <M>1 ≤ α &lt; Γ<sub>0</sub></M>，有 <M>ψ(Ω<sup>α</sup>) = φ<sub>1+α</sub>(0)</M>（注意 <M>α = 0</M> 时 <M>ψ(1) = ε<sub>1</sub> = φ<sub>1</sub>(1)</M>；<M>α = ω</M> 时 <M>1 + ω = ω</M>，故 <M>ψ(Ω<sup>ω</sup>) = φ<sub>ω</sub>(0)</M>）。</li>
          <li><M>ψ(Ω<sup>Ω</sup>) = Γ<sub>0</sub> = φ(1, 0, 0)</M>（首个满足 <M>φ<sub>α</sub>(0) = α</M> 者）。</li>
          <li><M>ψ(Ω<sup>Ω<sup>2</sup></sup>) = φ(1, 0, 0, 0)</M>（1951 年阿克曼序数）。</li>
          <li><M>ψ(Ω<sup>Ω<sup>ω</sup></sup>)</M> = 小维布伦序数（SVO）；<M>ψ(Ω<sup>Ω<sup>Ω</sup></sup>)</M> = 大维布伦序数（LVO）。</li>
        </ul>
      </>
    ),
    conditions: [
      <>以上公式建立在 Madore 单层 <M>ψ</M> 之上（起手含 <M>0, 1, ω, Ω</M> 且对 <M>+, ·, <Op>exp</Op>, ψ</M> 闭合）。换用 Buchholz (1986) 的 <M>ψ<sub>0</sub></M> 时，在主里程碑 <M>ψ(Ω<sup>ω</sup>) = ψ<sub>0</sub>(Ω<sup>ω</sup>) = φ<sub>ω</sub>(0)</M>、<M>ψ(Ω<sup>Ω</sup>) = ψ<sub>0</sub>(Ω<sup>Ω</sup>) = Γ<sub>0</sub></M>、<Op>SVO</Op>、<Op>LVO</Op>、<Op>BHO</Op> 处二者取值相同，但紧邻其后的细步仍因闭包运算不同而有别（例如 <M>ψ(Ω<sup>Ω</sup> + 1) = ε<sub>Γ<sub>0</sub>+1</sub></M>，而 <M>ψ<sub>0</sub>(Ω<sup>Ω</sup> + 1) = Γ<sub>0</sub> · ω</M>）。</>,
    ],
    counterexamples: [
      <>把 <M>α = 0</M> 误代入 <M>ψ(Ω<sup>α</sup>) = φ<sub>1+α</sub>(0)</M> 会算出 <M>ψ(1) = ε<sub>0</sub></M>（错；实际 <M>ψ(0) = ε<sub>0</sub>, ψ(1) = ε<sub>1</sub></M>）。</>,
      <>把 <M>Ω<sup>Ω<sup>2</sup></sup></M> 误改在底数写成 <M>(Ω<sup>2</sup>)<sup>Ω</sup></M>：因序数乘法 <M>2 · Ω = Ω</M>，有 <M>(Ω<sup>2</sup>)<sup>Ω</sup> = Ω<sup>2·Ω</sup> = Ω<sup>Ω</sup></M>，根本迈不过 {SYM.G0()}。</>,
    ],
    refs: ['F08', 'F09', 'F12'],
  },
  {
    id: 'm-12',
    chapterId: 'ch-3',
    chapterLabel: '三 · 顶梁之锁',
    paragraphId: 'c3-p22',
    quote: '「他每一张借签吐出来的纸，全落在下面这本《总簿》里。……想要从《上簿》的头一张出发，在《上簿》自己身上往后走，借签半点忙也帮不上；他手里攥着的，绕来绕去，仍旧只有拼接、夹层、垫底那三样笨办法。」',
    title: '巴赫曼–霍华德序数与单层 ψ 的停滞边界',
    symbol: (
      <M>
        ψ(ε<sub>Ω+1</sub>) = sup&#123;ψ(Ω), ψ(Ω<sup>Ω</sup>), ψ(Ω<sup>Ω<sup>Ω</sup></sup>), ⋯&#125;
      </M>
    ),
    picture: <>换一个不可数高处并没有消灭“叠不动”，只是把“叠不动”搬到了 Ω 自己头上：ε<sub>Ω+1</sub> 进不了墨圈。</>,
    definition: (
      <>
        记 <M>ε<sub>Ω+1</sub> = sup&#123;Ω, Ω<sup>Ω</sup>, Ω<sup>Ω<sup>Ω</sup></sup>, ⋯&#125;</M> 为大于 {SYM.Om()} 的最小 ε-数（因 {SYM.Om()} 本身满足 <M>ω<sup>Ω</sup> = Ω</M>，所以 <M>Ω = ε<sub>Ω</sub></M>，下一个便是 <M>ε<sub>Ω+1</sub></M>）。<strong>巴赫曼–霍华德序数（BHO）</strong>为 <M>ψ(ε<sub>Ω+1</sub>)</M>（Bachmann 1950, Howard 1972）。对一切 <M>α ≥ ε<sub>Ω+1</sub></M>，Madore 的 <M>ψ(α)</M> 恒等于 <M>ψ(ε<sub>Ω+1</sub>)</M>，彻底停滞。它也是 <M><Op>KP</Op>ω</M>、<M><Op>ID</Op><sub>1</sub></M> 与无参数 <M><SS base="Π" sup="1" sub="1" />-<SS base="CA" sup="−" sub="0" /></M> 的证明论序数。
      </>
    ),
    conditions: [
      <>停滞的根源在于：① <M>ψ</M> 的值域被限制在 <M>&lt; Ω</M>；② 对 <M>≥ Ω</M> 的元素，闭包内只允许 <M>+, ·, <Op>exp</Op></M>；③ 起手集里没有任何 <M>≥ ε<sub>Ω+1</sub></M> 的常量。</>,
    ],
    counterexamples: [
      <>若只往 <M><V>C</V><sub>0</sub>(α)</M> 硬塞一个新常量 <M>ε<sub>Ω+1</sub></M>，确实能推到 <M>ψ(ε<sub>Ω+2</sub>)</M>，但立刻又在 <M>ε<sub>Ω+2</sub></M> 处停滞（若进一步把整个函数 <M>α ↦ ε<sub>α</sub></M> 加入闭包，则又停在 <M>ζ<sub>Ω+1</sub></M>）；根本出路是引入第二层正则基数 <M>Ω<sub>2</sub></M> 与能输出 <M>[Ω<sub>1</sub>, Ω<sub>2</sub>)</M> 序数的新函数 <M>ψ<sub>1</sub></M>（即第四节）。</>,
    ],
    proof: (
      <p>对 <M><V>n</V></M> 归纳证明：对任意序数 <M>α</M>，皆有 <M><V>C</V><sub><V>n</V></sub>(α) ⊆ ε<sub>Ω+1</sub></M>。基步：<M>0, 1, ω, Ω &lt; ε<sub>Ω+1</sub></M>。归纳步：因 <M>ε<sub>Ω+1</sub></M> 是 ε-数且大于 {SYM.Om()}，它对序数加、乘、幂完全封闭（若 <M>γ, δ &lt; ε<sub>Ω+1</sub></M>，则 <M>γ + δ, γ · δ, γ<sup>δ</sup> &lt; ε<sub>Ω+1</sub></M>；注意对 <M>γ ≥ 2</M> 有 <M>γ<sup>δ</sup> ≤ (ω<sup>γ</sup>)<sup>δ</sup> = ω<sup>γ·δ</sup> &lt; ε<sub>Ω+1</sub></M>）；又对任意 <M>ξ</M> 有 <M>ψ(ξ) &lt; Ω &lt; ε<sub>Ω+1</sub></M>。于是对<strong>一切</strong> <M>α ≥ ε<sub>Ω+1</sub></M>，条件“<M>ξ ∈ <V>C</V><sub><V>n</V></sub>(α) ∧ ξ &lt; α</M>”与“<M>ξ ∈ <V>C</V><sub><V>n</V></sub>(α) ∧ ξ &lt; ε<sub>Ω+1</sub></M>”完全等价。由归纳即得 <M><V>C</V>(α) = <V>C</V>(ε<sub>Ω+1</sub>)</M>，故 <M>ψ(α) = ψ(ε<sub>Ω+1</sub>)</M>。</p>
    ),
    refs: ['F13', 'F14'],
  },
  {
    id: 'm-13',
    chapterId: 'ch-4',
    chapterLabel: '四 · 重梁',
    paragraphId: 'c4-p5',
    quote: '「先前只有《总簿》能画墨圈、借头顶的号；如今每一重架子各自画一只圈。第一重《上簿》的圈里……再准许它去借第二重《上簿》的页号来拦门放行」',
    title: <>布赫霍尔茨多层折叠函数 ψ<sub>ν</sub>(α)（Buchholz, 1986）</>,
    symbol: (
      <M>
        ψ<sub>ν</sub>(α) = min&#123;γ : γ ∉ <V>C</V><sub>ν</sub>(α)&#125;, <span className="mx-2" /> ν ≤ ω
      </M>
    ),
    picture: <>请更高一层基数 Ω<sub>2</sub> 专门替 Ω<sub>1</sub> 编号，Ω<sub>1</sub> 拿到 ε<sub>Ω<sub>1</sub>+1</sub> 后再回头替可数层 Ω<sub>0</sub> 编号；层层往下压。</>,
    definition: (
      <>
        令 <M>Ω<sub>0</sub> = 1</M>，对 <M>ξ &gt; 0</M> 令 <M>Ω<sub>ξ</sub> = ω<sub>ξ</sub></M>（即基数 <M>ℵ<sub>ξ</sub></M> 的初始序数）。对每个 <M>ν ≤ ω</M> 及任意序数 <M>α</M>，定义 <M><V>C</V><sub>ν</sub>(α)</M> 为满足以下三条的最小集合：① 包含所有 <M>β &lt; Ω<sub>ν</sub></M>；② 对序数加法闭合；③ 对所有 <M>u ≤ ω</M> 及所有 <M>ξ ∈ <V>C</V><sub>ν</sub>(α)</M> 且 <M>ξ &lt; α</M>，包含 <M>ψ<sub><V>u</V></sub>(ξ)</M>。随后令 <M>ψ<sub>ν</sub>(α) = min&#123;γ : γ ∉ <V>C</V><sub>ν</sub>(α)&#125;</M>。
      </>
    ),
    conditions: [
      <>对任意 <M>ν ≤ ω</M>，<M><V>C</V><sub>ν</sub>(α)</M> 的基数满足 <M>|<V>C</V><sub>ν</sub>(α)| ≤ max(ℵ<sub>0</sub>, |Ω<sub>ν</sub>|) &lt; |Ω<sub>ν+1</sub>|</M>（如 <M><V>C</V><sub>0</sub>(0) = &#123;0&#125;</M> 基数为 <M>1</M>），故必定满足 <M>Ω<sub>ν</sub> ≤ ψ<sub>ν</sub>(α) &lt; Ω<sub>ν+1</sub></M>。</>,
      <>注意与 Madore <M>ψ</M> 的区别（对应正卷 c4-p18 贺平在草簿眉角划墨）：Buchholz 1986 <strong>省去了乘、幂和常量 ω</strong>，起点是 <M>ψ<sub>0</sub>(0) = 1</M>、<M>ψ<sub>0</sub>(1) = ω</M>、<M>ψ<sub>0</sub>(Ω<sub>1</sub>) = ε<sub>0</sub></M>，在主里程碑 <M>ψ<sub>0</sub>(Ω<sub>1</sub><sup>ω</sup>) = ψ(Ω<sub>1</sub><sup>ω</sup>) = φ<sub>ω</sub>(0)</M> 与 <M>ψ<sub>0</sub>(Ω<sub>1</sub><sup>Ω<sub>1</sub></sup>) = ψ(Ω<sub>1</sub><sup>Ω<sub>1</sub></sup>) = Γ<sub>0</sub></M> 等处与 Madore 取值相同。</>,
    ],
    counterexamples: [
      <><strong>串读错误</strong>：把 Buchholz 的 <M>ψ<sub>0</sub>(Ω)</M> 当成 {SYM.z0()} 是串读（在 Buchholz 中它是 {SYM.e0()}，{SYM.z0()} 是 <M>ψ<sub>0</sub>(Ω<sup>2</sup>)</M>；在 Madore 中 <M>ψ(Ω) = ζ<sub>0</sub></M>）。</>,
      <><strong>越界误算（对应正卷 c4-p8 贺平的第一次失手）</strong>：虽然 <M>ψ<sub>1</sub>(Ω<sub>2</sub>) = ε<sub>Ω<sub>1</sub>+1</sub></M>，但 <M>ψ<sub>0</sub>(ε<sub>Ω<sub>1</sub>+1</sub> + 1)</M> <strong>仍然停滞在 BHO</strong>（因 <M>Ω<sub>2</sub> &gt; ε<sub>Ω<sub>1</sub>+1</sub> + 1</M>，在 <M><V>C</V><sub>0</sub>(ε<sub>Ω<sub>1</sub>+1</sub> + 1)</M> 中尚未获准调用 <M>ψ<sub>1</sub>(Ω<sub>2</sub>)</M>）。在 <M>ε<sub>Ω<sub>1</sub>+1</sub> ≤ α ≤ Ω<sub>2</sub></M> 整段均有 <M>ψ<sub>0</sub>(α) = <Op>BHO</Op></M>；须把限号直接推至 <M>Ω<sub>2</sub> + 1</M>，才得 <M>ψ<sub>0</sub>(Ω<sub>2</sub> + 1) = <Op>BHO</Op> · ω</M>，正式迈过巴赫曼–霍华德序数。</>,
    ],
    refs: ['F17', 'F32'],
  },
  {
    id: 'm-14',
    chapterId: 'ch-4',
    chapterLabel: '四 · 重梁',
    paragraphId: 'c4-p19',
    quote: '「雾气更深的地方，横着一道宽大的总梁，正好压在这整排暗槽的头顶。……直走到连总梁自己也垫不动的那道折口。」',
    title: '布赫霍尔茨序数（BO）与竹内–费弗曼–布赫霍尔茨序数（TFBO）',
    symbol: (
      <M>
        ψ<sub>0</sub>(Ω<sub>ω</sub>) &lt; ψ<sub>0</sub>(ε<sub>Ω<sub>ω</sub>+1</sub>)
      </M>
    ),
    picture: <>先跨过任意有限层 Ω<sub>n</sub>（停在 BO），再连总梁 Ω<sub>ω</sub> 自己也折叠、叠到 ε<sub>Ω<sub>ω</sub>+1</sub>（停在 TFBO）。</>,
    definition: (
      <>
        设 <M>Ω<sub>ω</sub> = sup<sub><V>n</V>&lt;ω</sub> Ω<sub><V>n</V></sub> = ω<sub>ω</sub></M>。
        <ul className="list-disc pl-5 space-y-1 mt-1">
          <li><strong>布赫霍尔茨序数（BO）</strong>：<M>ψ<sub>0</sub>(Ω<sub>ω</sub>) = sup&#123;ψ<sub>0</sub>(Ω<sub>1</sub>), ψ<sub>0</sub>(Ω<sub>2</sub>), ψ<sub>0</sub>(Ω<sub>3</sub>), ⋯&#125;</M>，是 {SYM.Pi11CA0()}（以及 <M><Op>ID</Op><sub>&lt;ω</sub></M>、<M><Op>KP</Op>ℓ<sub>0</sub></M>）的证明论序数。</li>
          <li><strong>竹内–费弗曼–布赫霍尔茨序数（TFBO）</strong>：<M>ψ<sub>0</sub>(ε<sub>Ω<sub>ω</sub>+1</sub>)</M>，是 Buchholz (1986) 整套记号系统的极限，也是 {SYM.Pi11CABI()}（以及 <M><Op>ID</Op><sub>ω</sub></M>、<M><Op>KP</Op>l</M>）的证明论序数。</li>
        </ul>
      </>
    ),
    conditions: [
      <>尽管 <M>Ω<sub>ω</sub></M> 是<strong>奇异基数</strong>（<M><Op>cf</Op>(Ω<sub>ω</sub>) = ω</M>），它作为基数仍严格大于一切 <M>Ω<sub><V>n</V></sub></M>，且 <M>ψ<sub>ω</sub>(α)</M> 落在 <M>[Ω<sub>ω</sub>, Ω<sub>ω+1</sub>)</M> 内。</>,
      <>注意区分有/无棒归纳（<Op>BI</Op>）与限制/完全归纳：仅限制归纳的 {SYM.Pi11CA0()} 停在 {SYM.bo()}；带完全归纳的 <M><SS base="Π" sup="1" sub="1" />-<Op>CA</Op></M> 在 <M>ψ<sub>0</sub>(Ω<sub>ω</sub> · ε<sub>0</sub>)</M>；再加 <Op>BI</Op> 才到 {SYM.tfbo()}。</>,
    ],
    counterexamples: [
      <>常见混淆：把 <M>ψ<sub>0</sub>(Ω<sub>ω</sub>)</M> 与 <M>ψ<sub>0</sub>(ε<sub>Ω<sub>ω</sub>+1</sub>)</M> 混为一谈。二者之间还隔着把 <M>Ω<sub>ω</sub></M> 自身当作限号进行的整轮累加、嵌套与幂塔折叠。</>,
    ],
    refs: ['F18', 'F31'],
  },
  {
    id: 'm-15',
    chapterId: 'ch-5',
    chapterLabel: '五 · 借梁的残签',
    paragraphId: 'c5-p5',
    quote: '「直接往雾顶更黑处，借了一座孤零零悬在高处的梁。……切记：把这种高梁一座座排成一长串，排到头一道折口后头那一座时，那一座自己仍旧稳稳悬着；垮掉变成平梁的，只是它前面那一整排合拢出来的缝。」',
    title: '不可达基数脚手架与 KPi（含“第 ω 座不可达”勘误）',
    symbol: (
      <M>
        ψ<sub>Ω</sub>(ε<sub><V>I</V>+1</sub>) = |<Op>KPi</Op>| = |<SS base="Δ" sup="1" sub="2" />-<Op>CA</Op> + <Op>BI</Op>|
      </M>
    ),
    picture: '把 Ω 下标怎么叠、怎么合拢也够不到的高梁记作 I；第 ω 座不可达本身仍是正则的，奇异的只是它下面的上确界。',
    definition: (
      <>
        不可数基数 <V>I</V> 称为<strong>弱不可达基数</strong>，当且仅当它是<strong>正则基数</strong>（<M><Op>cf</Op>(<V>I</V>) = <V>I</V></M>，不能用少于 <V>I</V> 个更小序数的并逼近）且是<strong>弱极限基数</strong>（若 <M>κ &lt; <V>I</V></M> 则 <M>κ<sup>+</sup> &lt; <V>I</V></M>）；二者结合可进一步推出 <M><V>I</V> = Ω<sub><V>I</V></sub></M>（单凭弱极限基数未必满足，如 <M>ω<sub>ω</sub> ≠ Ω<sub>ω<sub>ω</sub></sub></M>）。若还将后继换成幂集（<M>κ &lt; <V>I</V> ⇒ 2<sup>κ</sup> &lt; <V>I</V></M>），则称强不可达基数。Jäger 与 Pohlers (1982) 用扩展折叠函数给出了 <Op>KPi</Op>（对应递归不可达宇宙）、<M><SS base="Δ" sup="1" sub="2" />-<Op>CA</Op> + <Op>BI</Op></M> 与 <M><Op>T</Op><sub>0</sub></M> 的证明论序数 <M>ψ<sub>Ω</sub>(ε<sub><V>I</V>+1</sub>)</M>。
      </>
    ),
    conditions: [
      <>必须同时要求“极限基数”与“正则”。</>,
    ],
    counterexamples: [
      <><strong>去掉“正则”</strong>：<M>Ω<sub>ω</sub> = ω<sub>ω</sub></M> 是弱极限基数，但 <M><Op>cf</Op>(ω<sub>ω</sub>) = ω &lt; ω<sub>ω</sub></M>（奇异）；同理，前 ω 座不可达基数的上确界 <M>sup<sub><V>n</V>&lt;ω</sub> <V>I</V><sub><V>n</V></sub></M> 是奇异的（共尾度 ω）。</>,
      <><strong>错题本直击</strong>：如果用 <M>&#123;<V>I</V><sub>α</sub>&#125;</M> 严格递增枚举所有不可达基数，那么<strong>第 ω 座不可达基数 <M><V>I</V><sub>ω</sub></M></strong> 是严格大于 <M>sup<sub><V>n</V>&lt;ω</sub> <V>I</V><sub><V>n</V></sub></M> 的下一个不可达基数，它<strong>本身仍然是不可达的、正则的</strong>。</>,
    ],
    refs: ['F19'],
  },
  {
    id: 'm-16',
    chapterId: 'ch-5',
    chapterLabel: '五 · 借梁的残签',
    paragraphId: 'c5-p9',
    quote: '「任凭你画出一张不跳步、且怎么也走不到头的指路图……不管这张图画得多刁、多稀、多偏，在这座巨梁底下，总早就立着一座刚才那种悬空高梁，恰好落在你画的图上」',
    title: '马洛基数脚手架与 KPM（Rathjen 1990 / 1991）',
    symbol: (
      <M>
        ψ<sub>Ω</sub>(ε<sub><V>M</V>+1</sub>) = |<Op>KPM</Op>|
      </M>
    ),
    picture: '下面每画一张闭无界“地图”（不跳步且没完没了），M 底下必已有正则基数正好踩在地图上。',
    definition: (
      <>
        弱不可达基数 <V>M</V> 称为<strong>弱马洛基数</strong>，当且仅当 <V>M</V> 以下所有正则基数构成的集合在 <V>M</V> 中是<strong>驻集（stationary）</strong>——即与 <V>M</V> 的每一个<strong>闭无界子集（club）</strong>都有非空交集。（等价地说，每个正规函数 <M><V>f</V> : <V>M</V> → <V>M</V></M> 都有一个正则基数不动点。）Michael Rathjen 于 <strong>1990 年</strong>发表基于弱马洛基数的记号系统（<em>Arch. Math. Logic</em> 29:249–263），并于 <strong>1991 年</strong>完成递归马洛集合论 <Op>KPM</Op> 的证明论分析（<em>Arch. Math. Logic</em> 30:377–403）。
      </>
    ),
    conditions: [
      <>地图 <M><V>C</V> ⊆ <V>M</V></M> 必须<strong>既闭</strong>（在极限处包含自身上确界，即不跳步）<strong>又无界</strong>（<M>sup <V>C</V> = <V>M</V></M>）。</>,
    ],
    counterexamples: [
      <><strong>去掉“闭”</strong>：仅要求无界是不够的。<V>M</V> 以下全部<strong>奇异极限基数</strong>（例如共尾度为 ω 的基数）构成无界集，但它与“所有正则基数”之交为空！</>,
      <><strong>去掉“无界”</strong>：单点集 <M>&#123;ω<sub>ω</sub>&#125;</M> 是闭集，显然不含任何不可数正则基数。</>,
    ],
    refs: ['F20'],
  },
  {
    id: 'm-17',
    chapterId: 'ch-5',
    chapterLabel: '五 · 借梁的残签',
    paragraphId: 'c5-p12',
    quote: '「把底下任意两座梁之间都扯上线……给每一根线胡乱涂上红或黑。……总能抽出一长串跟巨梁一样通到底、且彼此连线通体一色的梁架；整座巨梁身上满足的好些规矩，总能在它底下某个矮得多的梁头上，提前照出一个一模一样的缩影。」',
    title: <>弱紧基数（染色与 <SS base="Π" sup="1" sub="1" />-不可描述）与反射原理的序数分析</>,
    symbol: (
      <M>
        Ψ(ε<sub><V>K</V>+1</sub>) = |<Op>KP</Op> + Π<sub>3</sub>-<Op>Ref</Op>|
      </M>
    ),
    picture: '任意给成对高梁染红黑两色，总存在与整座梁等大的单色链；用逻辑话说，就是整座梁的二阶低层性质会反射到下方更小梁上。',
    definition: (
      <>
        不可数基数 <V>K</V> 称为<strong>弱紧基数</strong>，多种等价刻画（在 <Op>ZFC</Op> 下）包括：① <strong>树/染色刻画</strong>：满足分割关系 <M><V>K</V> → (<V>K</V>)<sup>2</sup><sub>2</sub></M>（对 <V>K</V> 的二元子集任意二染色，必有势为 <V>K</V> 的单色子集）；② <strong>不可描述性（反射）</strong>：<V>K</V> 是 <M><SS base="Π" sup="1" sub="1" /></M>-不可描述的——凡是在 <M><V>V</V><sub><V>K</V></sub></M> 中成立的带子集参数的 <M><SS base="Π" sup="1" sub="1" /></M> 命题，必反射到某个 <M>α &lt; <V>K</V></M> 使 <M><V>V</V><sub>α</sub></M> 也满足它。Michael Rathjen (1994, <em>Ann. Pure Appl. Logic</em> 68:181–224) 借此给出 <M><Op>KP</Op> + Π<sub>3</sub>-<Op>Ref</Op></M> 的序数分析；Arai (2004, 2015, 2020) 进一步分析了一阶 <M>Π<sub><V>N</V></sub>-<Op>Ref</Op></M>。
      </>
    ),
    conditions: [
      <>分割关系 <M><V>K</V> → (<V>K</V>)<sup>2</sup><sub>2</sub></M> 中，单色子集必须与 <V>K</V> <strong>等势</strong>（仅要可数单色集在 {SYM.w()} 上就已由拉姆齐定理成立）。</>,
      <>注意：二染色到 <V>K</V> 本身已隐含 <V>K</V> 强不可达且强马洛。</>,
    ],
    counterexamples: [
      <>在 <M>κ = ω<sub>1</sub></M> 上，Sierpiński 染色表明 <M>ω<sub>1</sub> ↛ (ω<sub>1</sub>)<sup>2</sup><sub>2</sub></M>（存在一种对序数对的二染色，既无不可数红团也无不可数蓝团）。更一般地，最小强不可达基数 <V>I</V> 也不是弱紧的：“自身是强不可达基数”在 <M><V>V</V><sub><V>I</V></sub></M> 中可写成一个 <M><SS base="Π" sup="1" sub="1" /></M> 句子（正则性只对所有子集函数全称量化），若 <V>I</V> 是弱紧的，就会反射到某个 <M>α &lt; <V>I</V></M> 使 <M>α</M> 也强不可达，与最小性矛盾。</>,
    ],
    refs: ['F21'],
  },
  {
    id: 'm-18',
    chapterId: 'ch-5',
    chapterLabel: '五 · 借梁的残签',
    paragraphId: 'c5-p16',
    quote: '「干脆，略糙，薄得跟菜市口包粗盐的草纸一样……它们只是盖房子时架在外头的竹脚手。等砖砌实了，人照旧走在平地上，纸照旧躺在这本摸得着封面的《总簿》里。」',
    title: '为何借了大基数，结果依然可数、依然可计算',
    symbol: (
      <M>
        (<Op>OT</Op>, &lt;) 为原始递归良序，<span className="mx-2" /> <Op>otyp</Op>(<Op>OT</Op> ∩ Ω) &lt; <SS base="ω" sup="CK" sub="1" />
      </M>
    ),
    picture: '大基数从没被装进铁钩；铁钩只按有限字符串规则比较刻字。不可数大基数只在“证明这套刻字没有无限降链”时当脚手架出场。',
    definition: (
      <>
        从 Madore <M>ψ</M>、Buchholz <M>ψ<sub>ν</sub></M> 一直到 Jäger–Pohlers、Rathjen 与 Arai 的强折叠系统，真正交付的成品都是一个由<strong>有限字母表</strong>生成的正规形式项集合 <Op>OT</Op>（可编码为 <M>ℕ</M> 的子集），以及定义在字符串上的<strong>语法比较关系 <M>&lt;</M></strong>。判定一个串是否在 <Op>OT</Op> 中、比较两串谁大谁小，全部是<strong>可计算的（甚至原始递归的）</strong>。因此 <Op>OT</Op> 只有可数多个项，其可数初始段的序型严格小于 {SYM.w1ck()}。
      </>
    ),
    conditions: [
      <>必须区分两件事：① <strong>定义语法与比较算法</strong>（纯有限组合，可在 <Op>PRA</Op> 里执行）；② <strong>证明 <M>(<Op>OT</Op>, &lt;)</M> 是良序</strong>（需要强大元理论，用不可数基数给出保序语义解释 <M><V>o</V> : <Op>OT</Op> → <Op>Ord</Op></M>，或如 Rathjen 1993/1994 改用递归大序数与可区分集直接证明良序性）。</>,
    ],
    counterexamples: [
      <>如果只写出语法项和看似合理的折叠规则，却没有<strong>良序性证明</strong>（也没有保序语义），语法关系 <M>&lt;</M> 可能根本暗藏无限降链，就像 Googology 社区历史上多次出现过“看似极强、实则非良基”的记号草案。</>,
    ],
    refs: ['F16', 'F17', 'F20'],
  },
  {
    id: 'm-19',
    chapterId: 'ch-6',
    chapterLabel: '六 · 赵文的膝头',
    paragraphId: 'c6-p9',
    quote: '「凡写得出、能让铁钩照章程分出前后者，皆不过常用字数十枚，缀成有头有尾之一行。按字数由少及多，按笔画由简及繁，天底下所有写得出来之真签法，本即可一二三顺次排成一队。」',
    title: <>程序只有可数个，但“真良序”集 O / WO 是 <SS base="Π" sup="1" sub="1" />-完全的</>,
    symbol: (
      <M>
        <Op>WO</Op> = &#123;<V>e</V> ∈ ℕ : 第 <V>e</V> 号程序计算 ℕ 上的良序&#125; 是 <SS base="Π" sup="1" sub="1" />-完全的
      </M>
    ),
    picture: '把所有有限长程序按字典序排成一队很容易；真正卡死人的是筛掉混在队伍里暗藏无限降链的假良序。',
    definition: (
      <>
        每个图灵机（程序）由有限字符表上的有限字符串描述，因此全体程序可与 <M>ℕ</M> 一一对应（仅 {SYM.aleph0()} 个）。由此全体可计算（递归）良序也只有可数多个，其序型的集合恰好构成 {SYM.w1ck()}。然而，判定编号 <V>e</V> 是否属于良序索引集 <Op>WO</Op>（或 Kleene 记号集 <M>𝒪</M>）是 <strong><M><SS base="Π" sup="1" sub="1" /></M>-完全问题</strong>：不仅图灵机不可判定，连任给有限次图灵跳跃（整个算术层级）乃至所有超算术方法（<M><SS base="Δ" sup="1" sub="1" /></M>）都无法判定。
      </>
    ),
    conditions: [
      <>“把所有可计算良序首尾相接”若想成为一个新的<strong>可计算</strong>良序，需要一个<strong>可计算（或递归可枚举）的良序编号列表</strong>恰好覆盖全部可计算序数（这在外部集合论里存在，但在可计算世界中不存在）。</>,
    ],
    counterexamples: [
      <>如果只拼接某个<strong>固定的可靠形式理论 <V>T</V></strong>（如 <Op>ZFC</Op>）所能<strong>证明</strong>良序的全部原始递归关系：<M>∑<sub><V>T</V> ⊢ <Op>WO</Op>(<V>R</V><sub><V>i</V></sub>)</sub> <V>R</V><sub><V>i</V></sub></M>，因证明可枚举，这个拼接确实是可计算的——但它仍然只是<strong>一个</strong>可计算良序，所以其序型（正是 <M>|<V>T</V>|</M>）依然<strong>严格小于 {SYM.w1ck()}</strong>！</>,
    ],
    refs: ['F26', 'F27', 'F28'],
  },
  {
    id: 'm-20',
    chapterId: 'ch-6',
    chapterLabel: '六 · 赵文的膝头',
    paragraphId: 'c6-p46',
    quote: '「它前头严丝合缝地装进了世上全部真签法能走到的那整段长路。可紧挨着那段长路的后头……悄悄粘上了一大片用夹缝法子密密排开的假影……那片没底的泥潭，连“头一张掉进去的纸”都没有。」',
    title: '哈里森伪良序（Harrison, 1968）',
    symbol: (
      <M>
        <Op>otyp</Op>(<V>H</V>, ≺) = <SS base="ω" sup="CK" sub="1" /> · (1 + η)
      </M>
    ),
    picture: <>前段是全部真可计算序数 <SS base="ω" sup="CK" sub="1" />，后段按有理数 η 稠密排着无数份 <SS base="ω" sup="CK" sub="1" /> 假影；真实降链就在眼前，却没有任何程序能抓出一条。</>,
    definition: (
      <>
        Joseph Harrison (1968, <em>Trans. Amer. Math. Soc.</em> 131(2):526–543) 证明：存在一个<strong>可计算</strong>全序 <M>(<V>H</V>, ≺)</M>（以 <M>ℕ</M> 为底集，关系 <M>≺</M> 可计算），其序型为 <M><SS base="ω" sup="CK" sub="1" /> · (1 + η)</M>（其中 <M>η</M> 为有理数集 <M>(<Op>ℚ</Op>, &lt;)</M> 的稠密无端点可数全序型；若取 Kleene 扩张 <M>𝒪<sup>∗</sup></M> 中某伪记号的初始段，则为 <M><SS base="ω" sup="CK" sub="1" /> · (1 + η) + α</M>，<M>α &lt; <SS base="ω" sup="CK" sub="1" /></M>），且满足：
        <ul className="list-disc pl-5 space-y-1 mt-1">
          <li><strong>真实存在</strong>无限严格递降链（因 <M>η</M> 含严格递降列，如取每个 <M>q<sub><V>n</V></sub> = −<V>n</V></M> 副本的首元）；</li>
          <li><strong>不存在任何超算术的（特别地，不存在任何可计算的）</strong>无限严格递降链；</li>
          <li>每个非空超算术（特别地，可计算/递归可枚举）子集都有 <M>≺</M>-最小元。</li>
        </ul>
      </>
    ),
    conditions: [
      <>找不到降链是对<strong>可计算 / 超算术</strong>序列而言；一旦允许任意集合（非超算术实数，即赵文“不再按章程的手”），不仅存在降链，甚至有连续统多条。</>,
    ],
    counterexamples: [
      <>如果只是一般的非良基可计算序（例如有理数 <M><Op>ℚ</Op></M> 本身，即正文 c6-p14 的废签），程序一眼就能输出 <M>0 &gt; −1 &gt; −2 &gt; ⋯</M> 证伪它；哈里森序的可怕之处在于它对一切超算术检测器完全伪装成良序。</>,
      <>为什么贺平的“竹尺”划不开前段 <M><SS base="ω" sup="CK" sub="1" /></M> 与后段 <M><SS base="ω" sup="CK" sub="1" /> · η</M>？若某点 <M><V>b</V> ∈ <V>H</V></M> 落在前段，其左侧真初始段序型 <M>&lt; <SS base="ω" sup="CK" sub="1" /></M>（划早了）；若 <M><V>b</V></M> 落在后段某 <M>q ∈ <Op>ℚ</Op></M> 副本，因 <M><Op>ℚ</Op></M> 无最小元，总有 <M>q′ &lt; q</M> 也落在后段（划晚了，且后段根本没有最小元）。同时，前段整个集合在 <M>ℕ</M> 中也不是超算术可定义的。</>,
    ],
    proof: (
      <p><strong>经典构造思路（Kleene 树 + Kleene–Brouwer 序）</strong>：由 Kleene 定理，存在一棵无限分支的可计算树 <M><V>T</V> ⊆ ω<sup>&lt;ω</sup></M>，它<strong>有</strong>无限路径，但<strong>没有任何超算术无限路径</strong>。在 <V>T</V> 上定义 Kleene–Brouwer 全序 <M>&lt;<sub><Op>KB</Op></sub></M>：<M>σ &lt;<sub><Op>KB</Op></sub> τ</M> 当且仅当 <M>σ</M> 真延长 <M>τ</M>，或在首个不同位 <V>n</V> 上 <M>σ(<V>n</V>) &lt; τ(<V>n</V>)</M>。显然 <M>&lt;<sub><Op>KB</Op></sub></M> 可计算；树 <V>T</V> 的任意无限路径直接给出 <M>&lt;<sub><Op>KB</Op></sub></M> 的无限递降链；反之，由 <M>&lt;<sub><Op>KB</Op></sub></M> 的任意无限递降链可<strong>算术地</strong>（从而超算术地）抽回 <V>T</V> 的一条无限路径（逐层选出被无限多项延长且该位取值最小的分叉）。因此 <M>(<V>T</V>, &lt;<sub><Op>KB</Op></sub>)</M> 非良序却无超算术递降链；Harrison (1968) 进一步证明其序型必为 <M><SS base="ω" sup="CK" sub="1" /> · (1 + η) + α</M>（截取适当初始段即得 <M><SS base="ω" sup="CK" sub="1" /> · (1 + η)</M>）。</p>
    ),
    refs: ['F28', 'F29'],
  },
  {
    id: 'm-21',
    chapterId: 'ch-7',
    chapterLabel: '七 · 门外有坡',
    paragraphId: 'c7-p3',
    quote: '「在只认签条、只认铁钩的眼里，那道压在全部真签法头顶的青边折口，竖在眼前便是一座光秃秃的石崖。……站回廊外这道不必向铁钩交签的天光里……从崖下随手挑出一、二、三，数得清的那么一串越垫越高的真页，脚掌便能一步一步走上那道平缓的坡」',
    title: <>丘奇–克莱尼序数 <SS base="ω" sup="CK" sub="1" />：内部像崖，外部是坡</>,
    symbol: (
      <M>
        <V>L</V><sub><SS base="ω" sup="CK" sub="1" /></sub> ⊨ <Op>KP</Op>,
        <span className="mx-3" />
        <Op>cf</Op>(<SS base="ω" sup="CK" sub="1" />) = ω
      </M>
    ),
    picture: <>在程序/容许宇宙内部，它像正则不可数基数 ω<sub>1</sub> 一样“不可从下面搭梯逼近”（崖）；站在 ZFC 外部，它只是共尾度 ω 的普通可数极限序数（坡）。</>,
    definition: (
      <>
        <strong>丘奇–克莱尼序数 <M><SS base="ω" sup="CK" sub="1" /></M></strong> 是最小非可计算序数（亦是最小非超算术序数、最小大于 ω 的<strong>容许序数</strong>，即 <M><V>L</V><sub><SS base="ω" sup="CK" sub="1" /></sub></M> 是 Kripke–Platek 集合论 <Op>KP</Op> 的标准模型）。
        <ul className="list-disc pl-5 space-y-1 mt-1">
          <li><strong>为什么内部是崖？</strong>不存在任何可计算（乃至超算术）严格递增序列在 <M><SS base="ω" sup="CK" sub="1" /></M> 中无界（<M><SS base="Π" sup="1" sub="1" /></M>-界限定理）：若存在可计算函数输出一列真良序索引 <M><V>e</V><sub>0</sub>, <V>e</V><sub>1</sub>, …</M>，把它们顺序求和得到的新序关系依然是可计算良序，故其上确界仍严格小于 <M><SS base="ω" sup="CK" sub="1" /></M>。因此它在递归论里扮演着类似于 {SYM.w1()} 的角色（名字也刻意借用下标 1）。</li>
          <li><strong>为什么外部是坡？</strong>在 <Op>ZFC</Op> 中，所有可计算良序只有可数多个，把它们的序型在外部排成一列 <M>γ<sub>0</sub>, γ<sub>1</sub>, γ<sub>2</sub>, …</M> 并令 <M>α<sub><V>n</V></sub> = max&#123;γ<sub>0</sub>, …, γ<sub><V>n</V></sub>&#125; + <V>n</V></M>，即得一条长度为 <strong>ω</strong> 的严格递增列收敛到 <M><SS base="ω" sup="CK" sub="1" /></M>，故共尾度 <M><Op>cf</Op>(<SS base="ω" sup="CK" sub="1" />) = ω</M>（只是这条序列本身不可计算）。</li>
        </ul>
      </>
    ),
    conditions: [
      <>共尾度 <M><Op>cf</Op></M> <strong>强烈依赖你允许使用哪些函数</strong>：允许任意集合论函数时 <M><Op>cf</Op>(<SS base="ω" sup="CK" sub="1" />) = ω</M>；限制在 <M><V>L</V><sub><SS base="ω" sup="CK" sub="1" /></sub></M> 内的 <M>Σ<sub>1</sub></M>-可定义函数时它是“递归正则”的。</>,
      <>对于正卷中“可按签抽”的贺宁原契（以及任何一个 <M><SS base="Π" sup="1" sub="1" /></M>-可靠有效公理系统 <V>T</V> 的证明论序数 <M>|<V>T</V>|</M>），包括 <Op>ZFC</Op> 在内，只要可计算或由可数条证明枚举的良序构成，全部<strong>严格位于 <M><SS base="ω" sup="CK" sub="1" /></M> 之下</strong>。</>,
    ],
    counterexamples: [
      <>不要把 <M><SS base="ω" sup="CK" sub="1" /></M> 误认为不可数：尽管符号里有 <M>ω<sub>1</sub></M>，它的基数是 {SYM.aleph0()}，远小于真正的第一个不可数序数 <M>Ω = ω<sub>1</sub></M>（基数 {SYM.aleph1()}）。</>,
    ],
    refs: ['F26', 'F27'],
  },
  {
    id: 'm-22',
    chapterId: 'ch-7',
    chapterLabel: '七 · 门外有坡',
    paragraphId: 'c7-p13',
    quote: '「而越过那道坡之后，石槽里《总簿》厚得发青的纸边，仍旧密密麻麻往暗处铺着……只是从坡顶头一张起，再也没有一张写得进南廊的签条、叫得出铁钩认得的名。要把坡前坡后，叫得出名的和永远叫不出名的，整大片真纸全都收齐合拢在一处，才真正挨得着梁上那本《上簿》的边。」',
    title: <>两道边界的分清：<SS base="ω" sup="CK" sub="1" /> 与首个不可数序数 ω<sub>1</sub></>,
    symbol: (
      <M>
        <SS base="ω" sup="CK" sub="1" /> ≪ ω<sub>1</sub> (= Ω)
      </M>
    ),
    picture: <>丘奇–克莱尼序数只是“写得进程序”的尽头，仍在可数之门（《总簿》）里面；越过它还有不可数多个无名但良序的可数序数，全部收齐才到达真正的出口 ω<sub>1</sub>。</>,
    definition: (
      <>
        在 <M><SS base="ω" sup="CK" sub="1" /></M> 与 <M>ω<sub>1</sub></M> 之间，所有序数依然都是<strong>可数良序</strong>（基数为 {SYM.aleph0()}，往回退照样有限步归零），只是它们无法写成任何单个普通图灵机的可计算良序。其中许多仍可用集合论公式<strong>定义</strong>（例如以 Kleene <M>𝒪</M> 等非超算术集合为神谕得到的相对化容许序数 <M><SS base="ω" sup="𝒪" sub="1" /></M>、后续容许序数 <M><SS base="ω" sup="CK" sub="2" />, <SS base="ω" sup="CK" sub="3" />, …</M>、稳定序数、直至递归不可达序数等；注意由 Spector 1955 定理，单靠停机神谕 <M>0′</M> 或任何超算术神谕 <V>x</V> 仍满足 <M><SS base="ω" sup={<V>x</V>} sub="1" /> = <SS base="ω" sup="CK" sub="1" /></M>，跨不出这道坡），而绝大部分连一阶集合论公式都分配不到单独名字（因公式同样只有可数多个，而 <M>[<SS base="ω" sup="CK" sub="1" />, ω<sub>1</sub>)</M> 的基数是 {SYM.aleph1()}）。
      </>
    ),
    conditions: [
      <>区分“<strong>能写成程序（可计算 / 有记号）</strong>”、“<strong>能用语言定义（可定义）</strong>”与“<strong>存在且可数（&lt; ω<sub>1</sub>）</strong>”三个截然不同的层次。</>,
    ],
    counterexamples: [
      <>把“所有能用有限说法组合出来的东西全收成一个整体”若指向<strong>可计算良序</strong>，出口是 <M><SS base="ω" sup="CK" sub="1" /></M>；若指向<strong>全体可数良序（不论能否写出或定义）</strong>，出口才是 <M>ω<sub>1</sub></M>。两道门之间隔着基数为 {SYM.aleph1()} 的整片可数荒原。</>,
    ],
    refs: ['F03', 'F27', 'F34'],
  },
];

export const ORDINAL_TABLE: OrdinalRow[] = [
  {
    id: 'o-01',
    stage: 'predicative',
    stageLabel: '初等与直谓',
    name: '最小无限序数',
    notation: <M>ω</M>,
    systemNote: '康托尔标准形',
    theories: (
      <M>
        <Op>Q</Op> / 有界算术附近（基准）
      </M>
    ),
    sourceYear: 'Cantor 1883',
    status: '已确立',
    remark: <>自然数的序型；无直接前驱（无 <M>ω − 1</M>），可数（基数 {SYM.aleph0()}）。</>,
    refs: ['F02', 'F03', 'F35'],
  },
  {
    id: 'o-02',
    stage: 'predicative',
    stageLabel: '初等与直谓',
    name: 'ω 叠乘极限',
    notation: (
      <M>
        ω<sup>ω</sup>
      </M>
    ),
    systemNote: <>Buchholz ψ<sub>0</sub>(ω)</>,
    theories: (
      <>
        <Op>PRA</Op>、{SYM.RCA0()}、{SYM.WKL0()}、
        <M>
          <Op>I</Op>Σ<sub>1</sub>
        </M>
      </>
    ),
    sourceYear: '经典结果',
    status: '已确立',
    remark: <>反复右乘 ω（页里套页）的上确界；大于反复右加 ω 的 {SYM.w2()}。</>,
    refs: ['F04', 'F17', 'F22', 'F30'],
  },
  {
    id: 'o-03',
    stage: 'predicative',
    stageLabel: '初等与直谓',
    name: <>ε<sub>0</sub>（小说：头回锁）</>,
    notation: (
      <M>
        ε<sub>0</sub> = φ<sub>1</sub>(0)
      </M>
    ),
    systemNote: <>Madore ψ(0) / Buchholz ψ<sub>0</sub>(Ω)</>,
    theories: (
      <>
        <Op>PA</Op>（皮亚诺算术）、{SYM.ACA0()}
      </>
    ),
    sourceYear: 'Gentzen 1936 / 1943',
    status: '已确立',
    remark: <>首个满足 <M>ω<sup>α</sup> = α</M> 的序数；注意 <M>PA</M> 与 <M>PA + Con(PA)</M> 证明论序数同为 {SYM.e0()}。</>,
    refs: ['F04', 'F05', 'F12', 'F17', 'F22', 'F23'],
  },
  {
    id: 'o-04',
    stage: 'predicative',
    stageLabel: '初等与直谓',
    name: <>ζ<sub>0</sub></>,
    notation: (
      <M>
        ζ<sub>0</sub> = φ<sub>2</sub>(0)
      </M>
    ),
    systemNote: <>Madore ψ(Ω) / Buchholz ψ<sub>0</sub>(Ω<sup>2</sup>)</>,
    theories: (
      <>
        <M>
          <SS base="ACA" sup="+" sub="0" />
        </M>
      </>
    ),
    sourceYear: 'Veblen 1908 / 逆向数学',
    status: '已确立',
    remark: <>首个满足 <M>ε<sub>α</sub> = α</M> 的序数；Madore 中 <M>ζ<sub>0</sub> ≤ α ≤ Ω</M> 整段停滞于此。</>,
    refs: ['F07', 'F12', 'F17', 'F36'],
  },
  {
    id: 'o-05',
    stage: 'predicative',
    stageLabel: '初等与直谓',
    name: <>ε<sub>ζ<sub>0</sub>+1</sub> 与 ζ<sub>1</sub></>,
    notation: (
      <M>
        ε<sub>ζ<sub>0</sub>+1</sub> &lt; ζ<sub>1</sub> = φ<sub>2</sub>(1)
      </M>
    ),
    systemNote: 'Madore ψ(Ω+1) 与 ψ(Ω·2)',
    theories: <>直谓过渡节点</>,
    sourceYear: 'Veblen 1908 / Madore',
    status: '已确立',
    remark: <>关键避坑：<M>ψ(Ω · 2) = ζ<sub>1</sub></M>，与 <M>ζ<sub>0</sub> · 2</M>（远小于 <M>ε<sub>ζ<sub>0</sub>+1</sub></M>）毫无关系。</>,
    refs: ['F12'],
  },
  {
    id: 'o-06',
    stage: 'predicative',
    stageLabel: '初等与直谓',
    name: <>η<sub>0</sub></>,
    notation: (
      <M>
        η<sub>0</sub> = φ<sub>3</sub>(0)
      </M>
    ),
    systemNote: <>Madore ψ(Ω<sup>2</sup>) / Buchholz ψ<sub>0</sub>(Ω<sup>3</sup>)</>,
    theories: <>二元维布伦第三层首元</>,
    sourceYear: 'Veblen 1908',
    status: '已确立',
    remark: <>首个满足 <M>ζ<sub>α</sub> = α</M> 的序数。</>,
    refs: ['F07', 'F12'],
  },
  {
    id: 'o-07',
    stage: 'predicative',
    stageLabel: '初等与直谓',
    name: <>费弗曼–许特序数 Γ<sub>0</sub></>,
    notation: (
      <M>
        Γ<sub>0</sub> = φ(1, 0, 0)
      </M>
    ),
    systemNote: <>Madore ψ(Ω<sup>Ω</sup>) = Buchholz ψ<sub>0</sub>(Ω<sup>Ω</sup>)</>,
    theories: (
      <>
        {SYM.ATR0()}（<strong>不是</strong>完整二阶算术）
      </>
    ),
    sourceYear: 'Feferman 1964 / Schütte 1965',
    status: '已确立',
    remark: <>直谓分析经典边界；Madore 与 Buchholz 1986 在此主节点取值相同（<M>ψ(Ω<sup>Ω</sup>) = ψ<sub>0</sub>(Ω<sup>Ω</sup>) = Γ<sub>0</sub></M>）。</>,
    refs: ['F07', 'F12', 'F17', 'F22'],
  },
  {
    id: 'o-08',
    stage: 'single',
    stageLabel: '单层折叠内',
    name: '阿克曼序数（1951）',
    notation: (
      <M>
        φ(1, 0, 0, 0) = ψ(Ω<sup>Ω<sup>2</sup></sup>)
      </M>
    ),
    systemNote: '四变元维布伦首位',
    theories: <>三变元直谓维布伦极限</>,
    sourceYear: 'Ackermann 1951',
    status: '已确立',
    remark: <>勿与自然数上的“阿克曼函数”混淆；文献中偶有人把此名混指更大的小维布伦序数。</>,
    refs: ['F08', 'F12'],
  },
  {
    id: 'o-09',
    stage: 'single',
    stageLabel: '单层折叠内',
    name: '小维布伦序数（SVO）',
    notation: (
      <M>
        ψ(Ω<sup>Ω<sup>ω</sup></sup>) = ϑ(Ω<sup>ω</sup>)
      </M>
    ),
    systemNote: <>有限多变元维布伦上界（<M>ϑ</M> 为 Weiermann 记号）</>,
    theories: (
      <>
        在 {SYM.ACA0()} 上，其良序性<strong>等价于</strong>克鲁斯卡尔树定理
      </>
    ),
    sourceYear: 'Veblen 1908 / Rathjen–Weiermann 1993',
    status: '已确立',
    remark: <>也是 <M>(<SS base="Π" sup="1" sub="2" />-<Op>BI</Op>)<sup>0</sup></M> 的证明论序数，独立于 {SYM.ATR0()}。</>,
    refs: ['F09', 'F10', 'F12'],
  },
  {
    id: 'o-10',
    stage: 'single',
    stageLabel: '单层折叠内',
    name: '大维布伦序数（LVO）',
    notation: (
      <M>
        ψ(Ω<sup>Ω<sup>Ω</sup></sup>)
      </M>
    ),
    systemNote: '超限直谓多变元维布伦上界',
    theories: <>扩展克鲁斯卡尔树类最大序型相关</>,
    sourceYear: 'Veblen 1908 / Schütte',
    status: '已确立',
    remark: <>小说第一节末贺平“把排格位数排进折口”的终点；进入单层折叠后仅由 3 个 <M>Ω</M> 叠成（从 <M>Ω</M> 起往底垫两次）。</>,
    refs: ['F09', 'F12'],
  },
  {
    id: 'o-11',
    stage: 'single',
    stageLabel: '单层折叠极限',
    name: '巴赫曼–霍华德序数（BHO）',
    notation: (
      <M>
        ψ(ε<sub>Ω+1</sub>) = ψ<sub>0</sub>(Ω<sub>2</sub>)
      </M>
    ),
    systemNote: <>Madore ψ 极限 / Buchholz ψ<sub>0</sub>(Ω<sub>2</sub>)</>,
    theories: (
      <>
        <M><Op>KP</Op>ω</M>、<M><Op>ID</Op><sub>1</sub></M>、无参数 <M><SS base="Π" sup="1" sub="1" />-<SS base="CA" sup="−" sub="0" /></M>、<Op>CZF</Op>
      </>
    ),
    sourceYear: 'Bachmann 1950 / Howard 1972',
    status: '已确立',
    remark: <>小说第三节“顶梁之锁”：单层 Madore <M>ψ</M> 对一切 <M>α ≥ ε<sub>Ω+1</sub></M> 停滞于此。</>,
    refs: ['F13', 'F14', 'F17'],
  },
  {
    id: 'o-12',
    stage: 'multi',
    stageLabel: '多层折叠',
    name: '布赫霍尔茨序数（BO）',
    notation: (
      <M>
        ψ<sub>0</sub>(Ω<sub>ω</sub>)
      </M>
    ),
    systemNote: 'Buchholz 1986（限用有限层）',
    theories: (
      <>
        {SYM.Pi11CA0()}、<M><Op>ID</Op><sub>&lt;ω</sub></M>、<M><Op>KP</Op>ℓ<sub>0</sub></M>
      </>
    ),
    sourceYear: 'Takeuti 1967 / Buchholz 1986',
    status: '已确立',
    remark: <>逆向数学“五大系统”最强者 {SYM.Pi11CA0()} 的证明论序数；等于 <M>sup<sub><V>n</V>&lt;ω</sub> ψ<sub>0</sub>(Ω<sub><V>n</V></sub>)</M>。</>,
    refs: ['F17', 'F18', 'F35'],
  },
  {
    id: 'o-13',
    stage: 'multi',
    stageLabel: '多层折叠',
    name: <>带完全归纳的 <SS base="Π" sup="1" sub="1" />-CA 序数</>,
    notation: (
      <M>
        ψ<sub>0</sub>(Ω<sub>ω</sub> · ε<sub>0</sub>)
      </M>
    ),
    systemNote: 'Buchholz 1986',
    theories: (
      <>
        <M><SS base="Π" sup="1" sub="1" />-<Op>CA</Op></M>（无 <Op>BI</Op>）、<M><Op>W-ID</Op><sub>ω</sub></M>、<M><Op>W-KPl</Op></M>
      </>
    ),
    sourceYear: 'Buchholz 等 1981',
    status: '已确立',
    remark: <>位于 BO 与 TFBO 之间，体现归纳模式与棒归纳（<Op>BI</Op>）的差别。</>,
    refs: ['F31'],
  },
  {
    id: 'o-14',
    stage: 'multi',
    stageLabel: '多层折叠极限',
    name: '竹内–费弗曼–布赫霍尔茨序数（TFBO）',
    notation: (
      <M>
        ψ<sub>0</sub>(ε<sub>Ω<sub>ω</sub>+1</sub>)
      </M>
    ),
    systemNote: 'Buchholz 1986 系统极限',
    theories: (
      <>
        {SYM.Pi11CABI()}、<M><Op>ID</Op><sub>ω</sub></M>、<M><Op>KPl</Op></M>
      </>
    ),
    sourceYear: 'Takeuti / Feferman / Buchholz 1986',
    status: '已确立',
    remark: <>总梁 <M>Ω<sub>ω</sub></M> 自身也垫到 <M>ε<sub>Ω<sub>ω</sub>+1</sub></M>；名称由 David Madore 提出。</>,
    refs: ['F18', 'F31'],
  },
  {
    id: 'o-15',
    stage: 'multi',
    stageLabel: '超限多层折叠',
    name: <>ε<sub>0</sub> 层迭代折叠</>,
    notation: (
      <M>
        ψ<sub>Ω</sub>(Ω<sub>ε<sub>0</sub></sub>)
      </M>
    ),
    systemNote: '扩展 Buchholz 记号',
    theories: (
      <>
        <M><SS base="Δ" sup="1" sub="2" />-<Op>CA</Op></M>、<M><SS base="Σ" sup="1" sub="2" />-<Op>AC</Op></M>、<M><Op>ID</Op><sub>&lt;ε<sub>0</sub></sub></M>
      </>
    ),
    sourceYear: 'Buchholz 等 1981 / Jäger',
    status: '已确立',
    remark: <>把暗槽层数的下标扩展到超限（无 <Op>BI</Op> 时停在 <M>ε<sub>0</sub></M> 层）。</>,
    refs: ['F31'],
  },
  {
    id: 'o-16',
    stage: 'large-cardinal',
    stageLabel: '大基数脚手架',
    name: '不可达基数的可数折叠',
    notation: (
      <M>
        ψ<sub>Ω</sub>(ε<sub><V>I</V>+1</sub>)
      </M>
    ),
    systemNote: 'Jäger / 扩展 ψ（I：首个弱不可达）',
    theories: (
      <>
        <Op>KPi</Op>、{SYM.Delta12CABI()}、<M><SS base="Σ" sup="1" sub="2" />-<Op>AC</Op> + <Op>BI</Op></M>、<M><Op>T</Op><sub>0</sub></M>
      </>
    ),
    sourceYear: 'Jäger & Pohlers 1982',
    status: '已确立',
    remark: <>小说第五节第一截残签（悬空高梁）；记号本身仍为原始递归良序。</>,
    refs: ['F16', 'F19'],
  },
  {
    id: 'o-17',
    stage: 'large-cardinal',
    stageLabel: '大基数脚手架',
    name: '马洛基数的可数折叠',
    notation: (
      <M>
        ψ<sub>Ω</sub>(ε<sub><V>M</V>+1</sub>)
      </M>
    ),
    systemNote: 'Rathjen ψ（M：首个弱马洛）',
    theories: (
      <>
        <Op>KPM</Op>、<M><SS base="Δ" sup="1" sub="2" />-<Op>CA</Op> + <Op>BI</Op> + (<Op>M</Op>)</M>
      </>
    ),
    sourceYear: 'Rathjen 1990 记号 / 1991 分析',
    status: '已确立',
    remark: <>小说第五节第二截残签（接住指路图的巨梁）；Rathjen 1994 另给出基于递归马洛序数的良序证明。</>,
    refs: ['F20'],
  },
  {
    id: 'o-18',
    stage: 'large-cardinal',
    stageLabel: '大基数脚手架',
    name: '弱紧基数的可数折叠',
    notation: (
      <M>
        Ψ(ε<sub><V>K</V>+1</sub>)
      </M>
    ),
    systemNote: 'Rathjen Ψ（K：首个弱紧）',
    theories: (
      <>
        <M><Op>KP</Op> + Π<sub>3</sub>-<Op>Ref</Op></M>
      </>
    ),
    sourceYear: 'Rathjen 1994 / Arai 2004',
    status: '已确立',
    remark: <>小说第五节第三截残签（红黑染线的巨梁）；Arai (2015, 2020) 进一步推广至一般一阶 <M>Π<sub><V>N</V></sub>-<Op>Ref</Op></M>。</>,
    refs: ['F21'],
  },
  {
    id: 'o-19',
    stage: 'large-cardinal',
    stageLabel: '稳定性与高阶反射',
    name: <>稳定序数 / 无参数 <SS base="Π" sup="1" sub="2" />-概括</>,
    notation: (
      <>
        稳定序数折叠记号（Rathjen 2005 / Arai 2022–2024）
      </>
    ),
    systemNote: 'shrewd / 稳定序数类比',
    theories: (
      <>
        <M><SS base="Δ" sup="1" sub="2" />-<Op>CA</Op> + <Op>BI</Op> + <SS base="Π" sup="1" sub="2" />-<Op>CA</Op><sup>−</sup></M>；含参数完整 <M>{SYM.Pi12CA0()}</M>
      </>
    ),
    sourceYear: 'Rathjen 1995 报告 / 2005 发表',
    status: '部分发表/草稿',
    remark: <>无参数版与稳定性分析已于 2005 年正式刊出；含参数完整 <M><SS base="Π" sup="1" sub="2" />-<Op>CA</Op> + <Op>BI</Op></M> 的系列第三篇长期以草稿/预印本存在。</>,
    refs: ['F24'],
  },
  {
    id: 'o-20',
    stage: 'large-cardinal',
    stageLabel: '研究前沿（截至 2026）',
    name: <>Π<sub><V>N</V></sub>-Collection 层级（对固定 N ≥ 1）</>,
    notation: (
      <M>
        ψ<sub>Ω</sub>(ε<sub><V>I</V><sub><V>N</V></sub>+1</sub>)
      </M>
    ),
    systemNote: <>Arai 记号 OT(<V>I</V><sub><V>N</V></sub>)（非 Buchholz 1986）</>,
    theories: (
      <>
        <M><SS base="Δ" sup="1" sub={<><V>N</V>+2</>} />-<Op>CA</Op> + <Op>BI</Op></M>、
        <M><SS base="Σ" sup="1" sub={<><V>N</V>+2</>} />-<Op>DC</Op> + <Op>BI</Op></M>、
        <M><Op>KP</Op>ω + Π<sub><V>N</V></sub>-<Op>Collection</Op></M>
      </>
    ),
    sourceYear: 'Arai arXiv:2311.12459 v4 (2025-08)',
    status: '预印本声称',
    remark: <>123 页预印本，尚待期刊同行终审与学界完整核验（已有社区尝试在 Lean 4 形式化检验，进行中）。</>,
    refs: ['F25'],
  },
  {
    id: 'o-21',
    stage: 'boundary',
    stageLabel: '研究前沿与未及之地',
    name: '完整二阶算术与 ZFC 的证明论序数',
    notation: (
      <M>
        |<Op>Z</Op><sub>2</sub>| &lt; |<Op>ZFC</Op>| &lt; <SS base="ω" sup="CK" sub="1" />
      </M>
    ),
    systemNote: <>若各自 <SS base="Π" sup="1" sub="1" />-可靠</>,
    theories: (
      <>
        <M><Op>Z</Op><sub>2</sub> = <SS base="Π" sup="1" sub="∞" />-<Op>CA</Op><sub>0</sub></M>（同 <M><Op>ZFC</Op> − <Op>Power</Op></M> 强度）；<Op>ZFC</Op>
      </>
    ),
    sourceYear: '截至 2026 现状',
    status: '未完成/边界',
    remark: <><M>|Z<sub>2</sub>|</M> 已有 Arai（取 <M>sup<sub><V>N</V></sub> ψ<sub>Ω</sub>(<V>I</V><sub><V>N</V></sub>)</M>）与 Towsner 等预印本/草稿探索，尚无定论共识；<Op>ZFC</Op> 尚无自然序数分析，但其值严格低于 {SYM.w1ck()}。</>,
    refs: ['F25', 'F26'],
  },
  {
    id: 'o-22',
    stage: 'boundary',
    stageLabel: '可计算尽头（小说终点）',
    name: '丘奇–克莱尼序数',
    notation: <M><SS base="ω" sup="CK" sub="1" /></M>,
    systemNote: '无任何可计算良序记号',
    theories: (
      <>
        最小大于 ω 的容许序数（<M><V>L</V><sub><SS base="ω" sup="CK" sub="1" /></sub> ⊨ <Op>KP</Op></M>）；<Op>ZFC</Op> 可证其存在
      </>
    ),
    sourceYear: 'Church & Kleene 1936 / Kleene 1938',
    status: '已确立',
    remark: <>小说第六、七节“石崖/门外之坡”：仍为<strong>可数序数</strong>（基数 {SYM.aleph0()}，外部共尾度 ω）。</>,
    refs: ['F27', 'F28', 'F29', 'F33'],
  },
  {
    id: 'o-23',
    stage: 'boundary',
    stageLabel: '可数之门出口',
    name: '首个不可数序数（小说：《上簿》头一张）',
    notation: (
      <M>
        Ω = ω<sub>1</sub>
      </M>
    ),
    systemNote: <>基数 ℵ<sub>1</sub></>,
    theories: <>全体可数序数的集合</>,
    sourceYear: 'Cantor',
    status: '已确立',
    remark: <>它与 {SYM.w1ck()} 之间仍隔着基数为 {SYM.aleph1()} 的整片不可计算可数良序。</>,
    refs: ['F03', 'F27'],
  },
];

export const COLLAPSE_COMPARE: CollapseCompareRow[] = [
  {
    input: <M>0</M>,
    madore: SYM.e0(),
    buchholz: <M>1</M>,
    note: 'Madore 起手带 ω 且含 +, ·, exp；Buchholz 1986 起手只含 {0} 与 +。',
    highlight: true,
  },
  {
    input: <M>1</M>,
    madore: SYM.e1(),
    buchholz: SYM.w(),
    note: 'Buchholz 靠加法把 1 垒成 ω。',
  },
  {
    input: <M>2</M>,
    madore: <M>ε<sub>2</sub></M>,
    buchholz: SYM.w2(),
    note: <>Buchholz 在 α &lt; ε<sub>0</sub> 全段满足 ψ<sub>0</sub>(α) = ω<sup>α</sup>。</>,
  },
  {
    input: SYM.w(),
    madore: <M>ε<sub>ω</sub></M>,
    buchholz: SYM.ww(),
    note: '两套函数处于完全不同的起步档位，切忌串读。',
  },
  {
    input: SYM.e0(),
    madore: <M>ε<sub>ε<sub>0</sub></sub></M>,
    buchholz: SYM.e0(),
    note: <>Buchholz 在 ε<sub>0</sub> ≤ α ≤ Ω 整段停滞于 ε<sub>0</sub>。</>,
    highlight: true,
  },
  {
    input: SYM.z0(),
    madore: SYM.z0(),
    buchholz: SYM.e0(),
    note: <>Madore 在 ζ<sub>0</sub> ≤ α ≤ Ω 整段停滞于 ζ<sub>0</sub>。</>,
  },
  {
    input: SYM.Om(),
    madore: SYM.z0(),
    buchholz: SYM.e0(),
    note: '限号刚到 Ω，因严格小于号 ξ < α，Ω 自身尚未放行。',
    highlight: true,
  },
  {
    input: <M>Ω + 1</M>,
    madore: <M>ε<sub>ζ<sub>0</sub>+1</sub></M>,
    buchholz: <M>ε<sub>0</sub> · ω = ω<sup>ε<sub>0</sub>+1</sup></M>,
    note: 'Ω 首次放行，两套系统同时破冰！',
    highlight: true,
  },
  {
    input: <M>Ω · 2</M>,
    madore: SYM.z1(),
    buchholz: SYM.e1(),
    note: <>Madore 处是 ζ<sub>1</sub>（与 ζ<sub>0</sub>·2 无关）；Buchholz 处是 ε<sub>1</sub>（与 ε<sub>0</sub>·2 无关）。</>,
    highlight: true,
  },
  {
    input: <M>Ω<sup>2</sup></M>,
    madore: SYM.h0(),
    buchholz: SYM.z0(),
    note: '各差一阶维布伦下标。',
  },
  {
    input: <M>Ω<sup>ω</sup></M>,
    madore: <M>φ<sub>ω</sub>(0)</M>,
    buchholz: <M>φ<sub>ω</sub>(0)</M>,
    note: '因 1 + ω = ω，二者在此提前追平！',
    highlight: true,
  },
  {
    input: <M>Ω<sup>Ω</sup></M>,
    madore: SYM.G0(),
    buchholz: SYM.G0(),
    note: <>费弗曼–许特序数 Γ<sub>0</sub>（主里程碑取值相同）。</>,
    highlight: true,
  },
  {
    input: <M>Ω<sup>Ω</sup> + 1</M>,
    madore: <M>ε<sub>Γ<sub>0</sub>+1</sub></M>,
    buchholz: <M>Γ<sub>0</sub> · ω = ω<sup>Γ<sub>0</sub>+1</sup></M>,
    note: <>注意：紧邻大节点后的细步仍不同（Madore 含幂，Buchholz 仅含加）。</>,
  },
  {
    input: <M>Ω<sup>Ω<sup>2</sup></sup></M>,
    madore: <M>φ(1, 0, 0, 0)</M>,
    buchholz: <M>φ(1, 0, 0, 0)</M>,
    note: '阿克曼序数（1951）。',
  },
  {
    input: <M>Ω<sup>Ω<sup>ω</sup></sup></M>,
    madore: '小维布伦序数',
    buchholz: '小维布伦序数',
    note: <>与 Kruskal 树定理在 ACA<sub>0</sub> 上等价。</>,
  },
  {
    input: <M>Ω<sup>Ω<sup>Ω</sup></sup></M>,
    madore: '大维布伦序数',
    buchholz: '大维布伦序数',
    note: '超限直谓维布伦上界。',
  },
  {
    input: <M>ε<sub>Ω+1</sub></M>,
    madore: 'BHO（停滞终点）',
    buchholz: <>BHO（= <M>ψ<sub>0</sub>(Ω<sub>2</sub>)</M>）</>,
    note: <>Madore 到此永久恒定；Buchholz 在 <M>ε<sub>Ω+1</sub> ≤ α ≤ Ω<sub>2</sub></M> 亦停于 BHO。</>,
    highlight: true,
  },
  {
    input: <M>Ω<sub>2</sub> + 1</M>,
    madore: '—（仍为 BHO）',
    buchholz: <M><Op>BHO</Op> · ω</M>,
    note: <>Ω<sub>2</sub> 首次抽闩放行，Buchholz 正式迈过 BHO（而非 <M>ε<sub>Ω+1</sub>+1</M>）。</>,
    highlight: true,
  },
  {
    input: <M>Ω<sub>ω</sub></M>,
    madore: '—（仍为 BHO）',
    buchholz: '布赫霍尔茨序数 BO',
    note: <><SS base="Π" sup="1" sub="1" />-CA<sub>0</sub> 的证明论序数。</>,
  },
  {
    input: <M>ε<sub>Ω<sub>ω</sub>+1</sub></M>,
    madore: '—（仍为 BHO）',
    buchholz: 'TFBO（系统极限）',
    note: <><SS base="Π" sup="1" sub="1" />-CA + BI 的证明论序数。</>,
  },
];

export const MISCONCEPTIONS: MisconceptionItem[] = [
  {
    id: 'err-01',
    wrong: <>{SYM.e0()} · 2 是“两座指数塔摞起来”。</>,
    right: <>两座塔前后排开（<M>ε<sub>0</sub> + ε<sub>0</sub></M>），连 {SYM.e1()} 的边都摸不到。</>,
    detail: <>严格排序：<M>ε<sub>0</sub> · 2 &lt; ε<sub>0</sub> · ω = ω<sup>ε<sub>0</sub>+1</sup> &lt; ε<sub>0</sub><sup>2</sup> &lt; ε<sub>1</sub></M>。乘数加在外面只是排队。</>,
    refs: ['F05'],
  },
  {
    id: 'err-02',
    wrong: <>往 {SYM.e0()} 头上再叠一层就到 {SYM.e1()}。</>,
    right: <><M>ω<sup>ε<sub>0</sub></sup> = ε<sub>0</sub></M>，叠不动；要先到 <M>ε<sub>0</sub> + 1</M> 再迭代 <M>α ↦ ω<sup>α</sup></M> 才逼近 {SYM.e1()}。</>,
    detail: <>不动点的意思正是“再套一次该运算等于自己”。必须先跨出后继一步，打破封闭。</>,
    refs: ['F05'],
  },
  {
    id: 'err-03',
    wrong: <>“天门、两层天门、三层天门……叠到叠不动”就一定是 {SYM.e0()}。</>,
    right: <>不说清叠的是哪一种层就有歧义：接在后面（加）停在 {SYM.w2()}，门里套门（乘）停在 {SYM.ww()}，拿整座塔当新层数（次方）才停在 {SYM.e0()}。</>,
    detail: <>并且指数塔 <M>α ↦ ω<sup>α</sup></M> 所谓“往头上叠一层”，实际是在塔<strong>底</strong>垫一层 {SYM.w()}。</>,
    refs: ['F04'],
  },
  {
    id: 'err-04',
    wrong: <>维布伦括号中间那格是乘数。</>,
    right: <>每一格记的是右边那一格追上自己了几次；乘数写在外面，<M>Γ<sub>0</sub> · 2</M> 连 {SYM.G1()} 都到不了。</>,
    detail: <>括号的格子是超限进位数位，与空间方向无关。</>,
    refs: ['F07'],
  },
  {
    id: 'err-05',
    wrong: <>可以写 <M>ω − 1</M> 表示“无穷的倒数第一页”。</>,
    right: <>{SYM.w()} 是极限序数，没有直接前驱，从后面减不了；从前面拿掉 1 个仍是 {SYM.w()}（<M>1 + ω = ω</M>）。</>,
    detail: <>正如在没有尽头的书页前撕掉封面形状不变，而在其后加封底得到的 <M>ω + 1</M> 才有最后一张。</>,
    refs: ['F02'],
  },
  {
    id: 'err-06',
    wrong: <>折叠是把不可数的大数“压缩/折成”可数的，或把叙述翻倍。</>,
    right: <>不可数大数只当放行编号牌，指到的东西一直是可数序数（最小缺口 <M>min&#123;β &lt; Ω : β ∉ <V>C</V>(α)&#125;</M>）。</>,
    detail: <>特别地，在 Madore 式 <M>ψ</M> 中，<M>ψ(Ω · 2) = ζ<sub>1</sub></M>，与 <M>ζ<sub>0</sub> · 2</M> 毫无关系；在 Buchholz 1986 中，<M>ψ<sub>0</sub>(Ω · 2) = ε<sub>1</sub></M>，与 <M>ε<sub>0</sub> · 2</M> 也毫无关系。</>,
    refs: ['F11', 'F12', 'F15', 'F17'],
  },
  {
    id: 'err-07',
    wrong: <>{SYM.G0()} 是（完整）二阶算术的证明论序数。</>,
    right: <>{SYM.G0()} 是 {SYM.ATR0()}（二阶算术的直谓子系统之一）的证明论序数。</>,
    detail: <>完整二阶算术 {SYM.Z2()} 远超 {SYM.G0()}、BHO、BO、TFBO、不可达、马洛与弱紧的折叠序数。</>,
    refs: ['F22', 'F26'],
  },
  {
    id: 'err-08',
    wrong: <>“阿克曼序数”只有一个意思，或者等同于“阿克曼函数”。</>,
    right: <>阿克曼 1951 年的序数是 <M>φ(1, 0, 0, 0) = ψ(Ω<sup>Ω<sup>2</sup></sup>)</M>；文献中偶被混指更大的小维布伦序数。阿克曼函数则是另一样东西（自然数上的快速增长可计算函数）。</>,
    detail: <>在讨论 Kruskal 树定理时尤其需要写清记号以免混淆。</>,
    refs: ['F08'],
  },
  {
    id: 'err-09',
    wrong: <>克鲁斯卡尔树定理只是比 {SYM.G0()} 强一点，或停在 {SYM.G0()}。</>,
    right: <>在 {SYM.ACA0()} 上，克鲁斯卡尔树定理严格等价于“小维布伦序数 <M>ϑ(Ω<sup>ω</sup>) = ψ(Ω<sup>Ω<sup>ω</sup></sup>)</M> 是良序”（Rathjen &amp; Weiermann, 1993）。</>,
    detail: <>它是 <M>φ(1,0,0,0)</M> 乃至全部有限多变元维布伦序数的上界，严格强于 {SYM.ATR0()}。</>,
    refs: ['F10'],
  },
  {
    id: 'err-10',
    wrong: <>第 ω 座不可达基数不再正则。</>,
    right: <>第 ω 座不可达基数 <M><V>I</V><sub>ω</sub></M> 本身仍然是不可达的（因而是正则的）；奇异的是它下方前 ω 座不可达基数的上确界 <M>sup<sub><V>n</V>&lt;ω</sub> <V>I</V><sub><V>n</V></sub></M>。</>,
    detail: <>按严格递增枚举，枚举出的每一项都属于被枚举的类（正则不可达基数）；极限步先取上确界（共尾度 ω，奇异），再往上找下一个不可达基数作为 <M><V>I</V><sub>ω</sub></M>。</>,
    refs: ['F19'],
  },
  {
    id: 'err-11',
    wrong: <><Op>KPM</Op> 的序数分析年份混写为同一篇或记错为 1994。</>,
    right: <>Rathjen 1990 年发表基于弱马洛基数的记号系统，1991 年发表 <Op>KPM</Op> 的证明论分析论文，1994 年发表基于递归大序数的良序性证明。</>,
    detail: <>三篇均发表于 <em>Archive for Mathematical Logic</em>（卷 29、30、33）。</>,
    refs: ['F20'],
  },
  {
    id: 'err-12',
    wrong: <>因为 <Op>ZFC</Op> 能证明 {SYM.w1ck()} 存在，所以 <Op>ZFC</Op> 的证明论序数大于等于 {SYM.w1ck()}。</>,
    right: <>{SYM.w1ck()} 是程序能写出的良序的上限，它本身可数；<Op>ZFC</Op> 能证明它作为集合存在，但（若 <Op>ZFC</Op> 满足 <M><SS base="Π" sup="1" sub="1" /></M>-可靠性）<Op>ZFC</Op> 的证明论序数严格在 {SYM.w1ck()} 下面。</>,
    detail: <>原因在于 <Op>ZFC</Op> 证良序的原始递归关系只有可数多个，其拼接仍是可计算良序，故序型低于 {SYM.w1ck()}；而 <Op>ZFC</Op> 虽能证明“{SYM.w1ck()} 存在”，却无法为 {SYM.w1ck()} 写出可计算良序表示。</>,
    refs: ['F26', 'F27'],
  },
  {
    id: 'err-13',
    wrong: <><M>ω + 1</M>、<M>ω · 2</M>、{SYM.e0()}、{SYM.G0()}、{SYM.w1ck()} “比自然数多得多，不再可数”。</>,
    right: <>序数的“位置（序型）”与基数的“多少（势）”必须分开：<M>ω, ω + 1, ω · 2, ω<sup>ω</sup>, ε<sub>0</sub>, Γ<sub>0</sub>, <Op>BHO</Op>, <Op>TFBO</Op></M> 乃至 {SYM.w1ck()} 全都是可数的（基数都是 {SYM.aleph0()}）。</>,
    detail: <>直到首个不可数序数 <M>Ω = ω<sub>1</sub></M>，基数才第一次跳到 {SYM.aleph1()}。</>,
    refs: ['F03', 'F27'],
  },
  {
    id: 'err-14',
    wrong: <>两套折叠函数可以混用同一个取值表（比如同时写 <M>ψ(0) = ε<sub>0</sub></M> 和 <M>ψ(Ω) = ε<sub>0</sub></M>）。</>,
    right: <>必须先标明用的是哪一种 <M>ψ</M>：Madore 单层版 <M>ψ(0) = ε<sub>0</sub>, ψ(Ω) = ζ<sub>0</sub></M>；Buchholz (1986) 多层版 <M>ψ<sub>0</sub>(0) = 1, ψ<sub>0</sub>(1) = ω, ψ<sub>0</sub>(Ω) = ε<sub>0</sub></M>。</>,
    detail: <>二者起点不同（初始集与允许运算不同），在主节点 <M>ψ(Ω<sup>ω</sup>) = ψ<sub>0</sub>(Ω<sup>ω</sup>) = φ<sub>ω</sub>(0)</M>、<M>ψ(Ω<sup>Ω</sup>) = ψ<sub>0</sub>(Ω<sup>Ω</sup>) = Γ<sub>0</sub></M> 等处取值相同，但紧邻细步（如 <M>Ω<sup>Ω</sup> + 1</M>）仍有区别。</>,
    refs: ['F12', 'F17'],
  },
];

export const GLOSSARY_MAP = [
  {
    term: '《总簿》',
    derived: '初始设定：左侧铁线穿死的整本长册，打开一页则左手压住它前面全部的纸。',
    math: <>可数序数整段（ω<sub>1</sub> 以内的冯·诺依曼良序位置）</>,
  },
  {
    term: '折口',
    derived: '由“一串翻不尽的纸全停在一处，后面硬夹青边纸”推出。',
    math: '极限序数（汇聚处，无直接前驱）',
  },
  {
    term: '自咬',
    derived: '由“编号与纸页在同一本册子里，守规矩必追平”推出。',
    math: '不动点（f(α) = α）',
  },
  {
    term: '头回锁',
    derived: '由“拿整叠往底垫夹层 + 首次自咬”推出。',
    math: <>ε<sub>0</sub>（α ↦ ω<sup>α</sup> 的最小不动点）</>,
  },
  {
    term: '排格',
    derived: '由“自咬后须新开一档记右边自咬了几回”推出。',
    math: '维布伦括号 φ(…)',
  },
  {
    term: '《上簿》',
    derived: '由“同册借号必被吞满，必须去下面永远填不满的另一册借号”推出（延伸为第二、三重上簿）。',
    math: <>首个不可数序数 Ω = ω<sub>1</sub>（及 Ω<sub>2</sub>, Ω<sub>3</sub>, …）</>,
  },
  {
    term: '借签',
    derived: '由“《上簿》只出限号，在下面《总簿》墨圈外勾出头一张漏页”推出。',
    math: '序数折叠函数 ψ(α) = min{β < Ω : β ∉ C(α)}',
  },
];
