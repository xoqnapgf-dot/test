export interface CardinalSpectrumNode {
  id: string;
  rank: number;
  mathName: string;
  enName: string;
  symbol: string;
  storyEntity: string;
  realm: '下界/来客' | '自在天' | '禹余天' | '清微天' | '崖外/镜界';
  inL: boolean;
  secondOrderComplexity: string;
  definingProperty: string;
  storyEvidence: string;
}

export interface CrossMappingItem {
  id: string;
  category: '宇宙层级' | '路径与拓扑' | '逻辑与反射' | '组合与对角线' | '序列与凝聚' | '谱系边界';
  realm: '自在天' | '禹余天' | '清微天' | '跨天界';
  storyTerm: string;
  originalQuote: string;
  mathTerm: string;
  formalExpression: string;
  proofAndDeduction: string;
}

export const CARDINAL_SPECTRUM: CardinalSpectrumNode[] = [
  {
    id: 'sp-1',
    rank: 1,
    mathName: '可数无穷基数与可数超限序数',
    enName: 'Countable Infinity & Countable Ordinals',
    symbol: 'ℵ_0, ω, ω^2, ω^ω',
    storyEntity: '考察队（外界·硅基）·「数不到头」',
    realm: '下界/来客',
    inL: true,
    secondOrderComplexity: 'ZFC 基础无穷公理',
    definingProperty: '能将可逐一编号（可数）的对象全部枚举完毕，但受困于不可数连续统的存在（不可数不能由稠密推出，须由 Cantor 证明）',
    storyEvidence: '「能把一个个数得过来的东西全数完……标了无限个，又无限个无限个，外面还有空间，任意两个坐标之间也还有没标上的」',
  },
  {
    id: 'sp-2',
    rank: 2,
    mathName: '连续统基数 / 幂集运算（「大无量」）',
    enName: 'Continuum / Power Set Cardinal',
    symbol: '2^{ℵ_0} = |{0,1}^{ℵ_0}| = |ℝ| = ℶ_1 (广义 2^λ)',
    storyEntity: '金身罗汉（后为刻碑道人）·「大无量」',
    realm: '下界/来客',
    inL: true,
    secondOrderComplexity: 'ZFC 幂集公理',
    definingProperty: '可数无穷世界二元状态组合 {0,1}^{ℵ_0} 与实数连续时间点 |ℝ| 等势，不可数（「数不清」）',
    storyEvidence: '「一手托住小无量个世界，看穿其中一切灯火明灭的组合」∧「无穷细的时间点被他收成一瞬，数不清，他管那叫大无量」',
  },
  {
    id: 'sp-3',
    rank: 3,
    mathName: '可数共尾极限基数与阿列夫不动点',
    enName: 'Singular Limit & Aleph Fixed Point',
    symbol: 'ℵ_ω = sup_{n<ω} ℵ_n,  α_F = ℵ_{α_F}',
    storyEntity: '学生 ·「实践课后 / 明王不动」',
    realm: '下界/来客',
    inL: true,
    secondOrderComplexity: 'ZFC 替换公理（ω-序列）',
    definingProperty: '将序型 ω 的无尽队列整体分量汇入个体并迭代，触及共尾度 ω 的奇异极限及不动点 α = ℵ_α',
    storyEvidence: '「把学生们排成一条没有尽头的队，让整条队的分量汇进每一个学生身上……有一个蹦起来喊了一句『明王不动』」',
  },
  {
    id: 'sp-4',
    rank: 4,
    mathName: 'ZFC 内部超限叠高与幂集迭代总上界',
    enName: 'ZFC Constructible / Iterative Ceiling (< δ_0)',
    symbol: 'V_{α+1} = P(V_α) ∧ sup_{i<γ} β_i  (α, γ < δ_0)',
    storyEntity: '大胖球 ·「学院的老师」',
    realm: '下界/来客',
    inL: true,
    secondOrderComplexity: 'ZFC 全套造集公理极限',
    definingProperty: '自由交织超限替换叠高（sup）与幂集凝壳（P(X)），跨越任意高阶不动点，但对 δ_0 严格封闭',
    storyEvidence: '「能把自己一层层往上叠，也能把自身一切可能凝成外壳不停往外长，可怎么长都摸不到洞天的边」',
  },
  {
    id: 'sp-5',
    rank: 5,
    mathName: '最小强不可达基数',
    enName: 'Least Strongly Inaccessible Cardinal',
    symbol: 'δ_0 > ω : cf(δ_0) = δ_0 ∧ ∀λ < δ_0 (2^λ < δ_0)',
    storyEntity: '洞天 ·「最小的一座 / 第一级台阶」',
    realm: '自在天',
    inL: true,
    secondOrderComplexity: 'Π^1_1(V_{δ_0}) 可刻画',
    definingProperty: '对替换叠高（正规性）与幂集凝壳（强极限性）双重封闭，V_{δ_0} ⊨ ZFC 自成完整天地',
    storyEvidence: '「每一座都是一整片天地，从下面靠自己的本事上不去……最小的洞灵说自己只是一节台阶，而且是最小的一节」',
  },
  {
    id: 'sp-6',
    rank: 6,
    mathName: '马洛基数（及超马洛群落）',
    enName: 'Mahlo Cardinal (Mahlo 1911)',
    symbol: '{δ < κ : δ ∈ Inacc} ∈ Stationary(κ)',
    storyEntity: '群洞天 & 骑青牛的老人 ·「踏洞天」',
    realm: '自在天',
    inL: true,
    secondOrderComplexity: 'Π^1_1(V_κ) 可刻画',
    definingProperty: '下方强不可达基数（洞天）构成平稳集，沿任意闭无界路（不跳步）攀登早晚踏上一座洞天',
    storyEvidence: '「在自在天里往上走，只要一路不跳步，早晚会踏上一座洞天」',
  },
  {
    id: 'sp-7',
    rank: 7,
    mathName: '弱紧基数 ≡ Π^1_1-不可描述基数',
    enName: 'Weakly Compact ≡ Π^1_1-Indescribable Cardinal',
    symbol: 'κ → (κ)^2_2  ⟺  κ ∈ Π^1_1-Indescribable',
    storyEntity: '自在天（从碑上看） ≡ 禹余天（从万仙阵上看）',
    realm: '自在天',
    inL: true,
    secondOrderComplexity: 'Π^1_2(V_κ) 可刻画',
    definingProperty: '二阶 Π^1_1 语句带碑角参数反射至洞天 ⟺ 二染色必有基数 κ 同色万仙阵（Erdős–Tarski / Hanf–Scott 1961）；诛仙阵可布满全天，故 κ ∉ Subtle',
    storyEvidence: '「禹余天和自在天一样高。宗门里有人说，两处的高本是同一种高，自在天那个是从碑上看出来的，禹余天这个是从万仙阵上看出来的」',
  },
  {
    id: 'sp-8',
    rank: 8,
    mathName: '微妙基数',
    enName: 'Subtle Cardinal (Jensen & Kunen 1969)',
    symbol: '∀Club C ⊆ κ ∀⟨S_α ⊆ α⟩ ∃α < β ∈ C (S_β ∩ α = S_alpha)',
    storyEntity: '清微天劫路（抄书人所见 & 通天诛仙阵必漏之界）',
    realm: '清微天',
    inL: true,
    secondOrderComplexity: 'Π^1_1(V_κ) 可刻画',
    definingProperty: '全不可描述基数的平稳极限；任意不漏劫路（Club）上任意劫书/剑光序列必有前后两处一字不差，反微妙诛仙阵无法布严',
    storyEvidence: '「通天去了清微天，把诛仙阵布在一条劫路上。剑光怎么刻，路上总有前后两劫对得上。他换路，换刻法，换了许多回，每一回都漏」',
  },
  {
    id: 'sp-9',
    rank: 9,
    mathName: '几乎不可言说基数（过渡阶）',
    enName: 'Almost / Weakly Ineffable Cardinal (Jensen & Kunen 1969)',
    symbol: '∀⟨S_α ⊆ α⟩ ∃S ⊆ κ ( |{α < κ : S ∩ α = S_alpha}| = κ )',
    storyEntity: '清微天内高阶黍米珠可兼具的上界性质',
    realm: '清微天',
    inL: true,
    secondOrderComplexity: 'Π^1_2(V_κ) 可刻画',
    definingProperty: '兼为弱紧基数与微妙基数的极限，存在无界多（但未必平稳）的吻合劫；可被不可言说基数的 Π^1_2-不可描述性向下反射至黍米珠中',
    storyEvidence: '「珠子里也是一片天，也一劫一劫地过，也浮着劫书……刻什么，里面更小的天上都先立着同一块碑，和自在天一个样」',
  },
  {
    id: 'sp-10',
    rank: 10,
    mathName: '不可言说基数（三清道场最高定标）',
    enName: 'Ineffable Cardinal (Jensen & Kunen 1969)',
    symbol: '∀⟨S_α ⊆ α⟩ ∃S ⊆ κ [ {α < κ : S ∩ α = S_alpha} ∈ Stationary(κ) ]',
    storyEntity: '清微天（玉清元始天尊道场 · 全书、应劫与黍米珠）',
    realm: '清微天',
    inL: true,
    secondOrderComplexity: 'Π^1_3(V_κ) 刻画（自身具 Π^1_2-不可描述性）',
    definingProperty: '任意劫书列表必有全局「全书」S ⊆ κ 使「应劫」构成平稳集（在劫难逃）；等价于二染色必有平稳同色集；下方平稳分布黍米珠，但最小 Ineffable 不向珠内反射 Π^1_3 全书性质',
    storyEvidence: '「劫书再乱，也有一部全书……应劫在劫难逃：照不漏劫的走法往上过，早晚过进一个应劫」∧「有人问珠子里有没有全书，出来的人答不上」',
  },
  {
    id: 'sp-11',
    rank: 11,
    mathName: 'V=L 悬崖边界（0# / 拉姆齐）与初等嵌入宇宙真镜（可测基数及以上）',
    enName: 'ω_1-Erdős / Ramsey / 0# (V ≠ L) & Measurable Embeddings (j: V → M)',
    symbol: 'κ(ω_1), κ → (κ)^{<ω}_2 ⟹ 0# (j : L → L) < Measurable (j : V → M)',
    storyEntity: '方位判词所指上界：「仍在崖上，还照不见镜子」',
    realm: '崖外/镜界',
    inL: false,
    secondOrderComplexity: '超越 V = L 小大基数谱系',
    definingProperty: '不可言说基数（及可数指标 κ(ω)）仍与 V=L 相容（「仍在崖上」）；越过 κ(ω_1)/拉姆齐基数即得 0#，这是 V=L 的界；0# 给出 L 的非平凡自嵌入 j: L→L，照见的是 L 而非整个宇宙；照见整个宇宙 V 的 j: V→M 须待可测基数（「还照不见镜子」）',
    storyEvidence: '「方位：高处，比自在天、禹余天还高，仍在崖上，还照不见镜子」',
  },
];

export const CROSS_MAPPING_ITEMS: CrossMappingItem[] = [
  {
    id: 'cm-1',
    category: '路径与拓扑',
    realm: '跨天界',
    storyTerm: '不跳步（自在天）/ 不留缺口的路（禹余天）/ 不漏劫（清微天）',
    originalQuote:
      '步子迈多大都行，只是走过一串没有尽头的台阶，就得落在紧跟这一串的那一级上，而且一直往上，不停下。',
    mathTerm: '闭无界集 (Club Set, Closed and Unbounded Subset)',
    formalExpression: 'C ⊆ κ : (∀α < κ ∃β ∈ C, β > α) ∧ (∀γ < κ ∀⟨α_i⟩_{i<γ} ⊆ C, sup_{i<γ} α_i ∈ C)',
    proofAndDeduction:
      '三座道场采用不同名目描述同一个超限拓扑概念：「步子迈多大都行 / 可以隔开许多劫」指无需包含后继序数 α+1；「走过一串没有尽头的台阶，就得落在紧跟这一串的那一级上」指对长度小于 κ 的严格递增序列取上确界封闭（Closed）；「一直往上，不停下」指在 κ 中共尾无界（Unbounded）。三者严格同构于不可数正规基数 κ 上的闭无界集（Club set）。',
  },
  {
    id: 'cm-2',
    category: '路径与拓扑',
    realm: '跨天界',
    storyTerm: '早晚踏上一座洞天 / 应劫在劫难逃 / 总要撞上一颗黍米珠',
    originalQuote:
      '只要一路不跳步，早晚会踏上一座……照不漏劫的走法往上过，早晚过进一个应劫……和应劫一样，照不漏劫的走法往上过，总要撞上一颗。',
    mathTerm: '平稳集 (Stationary Set)',
    formalExpression: 'S ∈ Stationary(κ)  ⟺  ∀C ⊆ κ (Club(C) ⟹ S ∩ C ≠ ∅)',
    proofAndDeduction:
      '在集合论中，与每一条闭无界集 C 均非空相交的子集 S ⊆ κ 称为平稳集。文中三处平稳集精准锚定了三层大基数性质：(1) 洞天（强不可达基数）平稳 ⟹ 自在天为马洛基数；(2) 应劫 {α : S ∩ α = S_α} 平稳 ⟹ 清微天为不可言说基数；(3) 黍米珠（弱紧/微妙基数）平稳 ⟹ 不可言说基数的 Π^1_2 向下反射定理。',
  },
  {
    id: 'cm-3',
    category: '宇宙层级',
    realm: '自在天',
    storyTerm: '小无量与大无量（金身罗汉的两处界定）',
    originalQuote:
      '曾一手托住小无量个世界，看穿其中一切灯火明灭的组合，那是他说的大无量之境……无穷细的时间点被他收成一瞬，数不清，他管那叫大无量。',
    mathTerm: '可数无穷 ℵ_0 与连续统基数 2^{ℵ_0} = |ℝ| = ℶ_1 的等势定理',
    formalExpression: '小无量 = ℵ_0  ⟹  |{0, 1}^{ℵ_0}| = 2^{ℵ_0} = |ℝ| = ℶ_1 (大无量)',
    proofAndDeduction:
      '人物志与故事二给出了「大无量」的两种刻画：其一是可数无穷（小无量 ℵ_0）个世界中二元状态（灯火明灭 0/1）的全部组合 {0,1}^{ℵ_0}；其二是连续时间轴上「数不清（不可数，对比考察队的『数得过来』ℵ_0）」的无穷细时间点 ℝ。在集合论中，|{0,1}^{ℵ_0}| 与 |ℝ| 严格相等，同为连续统基数 2^{ℵ_0} = ℶ_1（广义推广为幂集算子 λ ↦ 2^λ）。',
  },
  {
    id: 'cm-4',
    category: '宇宙层级',
    realm: '自在天',
    storyTerm: '学生「明王不动」与大胖球的叠高、凝壳 vs. 最小洞天',
    originalQuote:
      '把学生们排成一条没有尽头的队，让整条队的分量汇进每一个学生身上……喊了一句『明王不动』……大胖球能把自己一层层往上叠，也能把自身一切可能凝成外壳不停往外长，可怎么长都摸不到洞天的边。',
    mathTerm: '阿列夫不动点 (α = ℵ_α)、ZFC 替换/幂集封闭性与最小强不可达基数 δ_0',
    formalExpression: 'α = ℵ_α < δ_0 ； ∀α < δ_0 (sup_{i<α} β_i < δ_0 ∧ 2^{|V_α|} < δ_0) ⟹ (V_{δ_0}, ∈) ⊨ ZFC',
    proofAndDeduction:
      '「明王不动」双关集合论中的「不动点（Fixed Point，α = ℵ_α）」。大胖球掌握了 ZFC 内部构造大集合的全部两项公理操作：「一层层往上叠」即替换公理取超限上确界 sup，「把自身一切可能凝成外壳」即幂集公理 X ↦ P(X)。最小洞天 δ_0 作为第一个强不可达基数，同时具备正规性（封锁叠高）与强极限性（封锁凝壳），故 ZFC 内部一切运算均不可达 δ_0。',
  },
  {
    id: 'cm-5',
    category: '逻辑与反射',
    realm: '自在天',
    storyTerm: '书生刻碑、碑角记号短一截与「越小的洞天字越清楚」',
    originalQuote:
      '碑上刻一句只有道场当得起的话……又在碑角划了一道记号。一进门就是一块碑，字和书生刻的一样，碑小一圈，碑角也有那道记号，只是短了一截……越小的洞天，碑上的字越清楚。',
    mathTerm: 'Π^1_1-不可描述基数 (Hanf & Scott 1961) 与二阶参数截断反射',
    formalExpression: '∀A ⊆ V_κ ∀φ ∈ Π^1_1 [ (V_κ, ∈, A) ⊨ φ ⟹ ∃α ∈ Inacc ∩ κ, (V_α, ∈, A ∩ V_α) ⊨ φ ]',
    proofAndDeduction:
      '碑文对应二阶语句 φ，碑角记号对应二阶子集参数 A ⊆ V_κ；洞天内的碑小一圈对应子模型 V_α（α < κ），记号短了一截对应参数截断 A ∩ V_α。简单明晰的低复杂度语句在最小洞天 δ_0 处即已反射且论域紧致透明；欲避开小洞天则须构造极度繁复的高阶公式，故「越小的洞天，碑上的字越清楚」。',
  },
  {
    id: 'cm-6',
    category: '组合与对角线',
    realm: '禹余天',
    storyTerm: '通天「截」字诀破漏道人「无漏甲」',
    originalQuote:
      '先把甲片和身上的地方一一对上号，从头点一遍。点完，通天出了一招：照第一片认的那套打法，改掉第一处；照第二片认的那套，改掉第二处；一处一处改下去。这一招哪一片都不认得。',
    mathTerm: '康托尔定理 (Cantor\'s Theorem, 1891) 与康托尔对角线法则',
    formalExpression: '∀Φ : X → {0,1}^X (x ↦ f_x), 令 d(x) = 1 − f_x(x) ⟹ ∀x ∈ X (d ≠ f_x), |X| < 2^{|X|}',
    proofAndDeduction:
      '身体部位集 X 与甲片集建立双射 x ↦ f_x，每片甲对应一套「打与不打的取舍」f_x ∈ {0,1}^X。通天沿对角线逐位取反构造 d(x) = 1 - f_x(x)，必不属于 ran(Φ)，截出《周易》四十有九之外「遁去的一」。',
  },
  {
    id: 'cm-7',
    category: '组合与对角线',
    realm: '禹余天',
    storyTerm: '万仙阵同高定理与「沿不留缺口的路走一趟，一个人也碰不上」',
    originalQuote:
      '不管怎么乱，总能从里面挑出一支人马，人数和禹余天一样多，彼此两两全都相亲，或者两两全都相忌……有时候沿一条不留缺口的路从下往上走一趟，一个人也碰不上……自在天那个是从碑上看出来的，禹余天这个是从万仙阵上看出来的。',
    mathTerm: 'Erdős–Tarski 弱紧等价定理 κ → (κ)^2_2 ⟺ Π^1_1-不可描述（无界同色集未必平稳）',
    formalExpression: 'κ → (κ)^2_2 ⟺ κ ∈ Π^1_1-Indescribable ； ∃c : [κ]^2 → 2 ∀H (同色 ⟹ ¬Stationary(H))',
    proofAndDeduction:
      '(1) 万仙阵即 κ → (κ)^2_2，与自在天的 Π^1_1-不可描述性严格等价，故两处是「同一种高」（弱紧基数）；(2) 弱紧基数仅保证同色集 |H| = κ（无界），不保证 H 平稳（二染色必有平稳同色集等价于不可言说基数 Ineffable），因此在禹余天存在闭无界路 C 满足 H ∩ C = ∅，沿途碰不上万仙阵中一人。',
  },
  {
    id: 'cm-8',
    category: '序列与凝聚',
    realm: '禹余天',
    storyTerm: '诛仙阵四剑斩杀不死之物 vs. 清微天劫路必漏',
    originalQuote:
      '路上每一处挂一道剑光，剑光里刻着一段往事，讲这一处以下的事……路上任意两处，后一处说起前一处以下的事，和前一处自己刻的，总有一点不一样……通天去了清微天，把诛仙阵布在一条劫路上。剑光怎么刻，路上总有前后两劫对得上。',
    mathTerm: '反微妙序列 (¬Subtle) 与微妙基数 (Subtle Cardinal, Jensen & Kunen 1969)',
    formalExpression: '禹余天：∃Club C ∃⟨S_α⟩ ∀α < β ∈ C (S_β ∩ α ≠ S_α) ； 清微天：∀Club C ∀⟨S_α⟩ ∃α < β ∈ C (S_β ∩ α = S_alpha)',
    proofAndDeduction:
      '诛仙阵是在闭无界路 C 上构造处处不相干的初始段序列 ⟨S_α ⊆ α⟩。诛仙阵布满禹余天，即禹余天上存在闭无界路与相干全失的剑光序列，故禹余天不是微妙基数；诛仙阵可严密布设，并阻断依赖初始段同构的不死生物再生；而清微天满足微妙基数公理，任何闭无界路上的任何序列必有相干对 α < β，诛仙阵必然漏开。',
  },
  {
    id: 'cm-9',
    category: '序列与凝聚',
    realm: '清微天',
    storyTerm: '劫书、全书与「应劫在劫难逃」',
    originalQuote:
      '劫书再乱，也有一部全书。全书给开天以来的每一劫都记一个字。有些劫，劫书和全书在这一劫以前一字不差，清微天的人叫这样的劫应劫。应劫在劫难逃……照不漏劫的走法往上过，早晚过进一个应劫。',
    mathTerm: '不可言说基数 (Ineffable Cardinal, Jensen & Kunen 1969)',
    formalExpression: '∀⟨S_α ⊆ α : α < κ⟩ ∃S ⊆ κ [ {α < κ : S ∩ α = S_alpha} ∈ Stationary(κ) ]',
    proofAndDeduction:
      '「劫书」为任意 κ-列表 ⟨S_α ⊆ α⟩，「全书」为全局二阶子集 S ⊆ κ（属于 V_{κ+1} ∖ V_κ，故不浮在任何单劫天上），「应劫」为凝聚集合 {α < κ : S ∩ α = S_α}，「在劫难逃」即该集合与一切闭无界集（不漏劫路）相交，构成平稳集。此即不可言说基数的标准数学定义。',
  },
  {
    id: 'cm-10',
    category: '逻辑与反射',
    realm: '清微天',
    storyTerm: '黍米珠：「和自在天一个样」，但「问珠子里有没有全书，出来的人答不上」',
    originalQuote:
      '珠子里也有人刻碑，刻什么，里面更小的天上都先立着同一块碑，和自在天一个样。有人问珠子里有没有全书，出来的人答不上。这样的珠子，清微天里不止一颗，和应劫一样，照不漏劫的走法往上过，总要撞上一颗。',
    mathTerm: '二阶量词复杂度分层（Π^1_2 反射 vs. Π^1_3 不可反射边界）',
    formalExpression: 'Ineffable ⊆ Π^1_2-Indescribable ⟹ Stationary({α < κ : V_α ⊨ WeaklyCompact})，但 Ineffable 为 Π^1_3 性质',
    proofAndDeduction:
      '在 V_α 上，「弱紧（自在天）」是 Π^1_2 句子，「微妙（劫书相干）」是 Π^1_1 句子，而「不可言说（存在全书使应劫平稳）」是 Π^1_3 句子（∀⟨S_ξ⟩ ∃S ∀Club C …）。不可言说基数 κ 是 Π^1_2-不可描述的，故将「自在天 + 劫书」性质反射到平稳多个黍米珠 V_α 上（哪条劫路上都有）；但最小不可言说基数不是 Π^1_3-不可描述的，珠内并不具备 Π^1_3 全书性质（且珠内居民无法观测 V_{α+1}），故出来的人答不上。',
  },
  {
    id: 'cm-11',
    category: '谱系边界',
    realm: '清微天',
    storyTerm: '「仍在崖上，还照不见镜子」',
    originalQuote: '方位：高处，比自在天、禹余天还高，仍在崖上，还照不见镜子',
    mathTerm: '可构造宇宙 V = L 相容性之崖与非平凡初等嵌入 j : V → M（及 j : L → L）之镜',
    formalExpression: 'Ineffable, κ(ω) ⊆ Con(V = L) [崖上] < κ(ω_1), Ramsey ⟹ 0# (j:L→L) < Measurable (j:V→M) [镜]',
    proofAndDeduction:
      '本段「崖」与「镜」是两道不同的门槛，须分开读。文本未明言「崖」为何线，此处取哥德尔 V=L 相容之界作解：清微天（不可言说基数）与 V=L 相容，即向下绝对于 L，仍低于 κ(ω_1)、拉姆齐基数与 0#；(2)「仍在崖上」：从强不可达、弱紧直至不可言说基数（乃至 κ(ω)），全部对哥德尔可构造宇宙 L 向下绝对（与 V = L 相容，统称小大基数），尚未跨过 κ(ω_1)/拉姆齐基数触发 0# 从而脱离 V = L 之崖（另一广义参照为 ZFC 顶端的 Kunen 不相容性悬崖）；(3)「还照不见镜子」：尚未出现将整个宇宙保真映射为自身等距镜像的非平凡初等嵌入——无论是 0# 等价的 j: L → L（Kunen 定理），还是可测基数超幂给出的全宇宙初等嵌入 j: V → M（Scott 1961）。',
  },
];
