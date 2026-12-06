export type ReadingMode = "plain" | "balanced" | "formal";

export interface NavSection {
  id: string;
  num: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accent: string;
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "sec-hero",
    num: "卷首",
    title: "题签 · 总纲",
    shortTitle: "题签",
    subtitle: "三清境大基数鉴评总览",
    accent: "#1a1917",
  },
  {
    id: "sec-verdict",
    num: "卷一",
    title: "总判 · 结论",
    shortTitle: "总判",
    subtitle: "如何评价与精确量级定性",
    accent: "#9e2d22",
  },
  {
    id: "sec-ladder",
    num: "卷二",
    title: "天阶 · 坐标",
    shortTitle: "天阶",
    subtitle: "全景大基数谱系定位",
    accent: "#27586c",
  },
  {
    id: "sec-zizaitian",
    num: "卷三·上",
    title: "太清 · 自在天",
    shortTitle: "自在天",
    subtitle: "弱紧致基数与刻碑反射实验",
    accent: "#27586c",
  },
  {
    id: "sec-yuyutian",
    num: "卷三·中",
    title: "上清 · 禹余天",
    shortTitle: "禹余天",
    subtitle: "对角线破甲与万仙阵二染色",
    accent: "#1b6052",
  },
  {
    id: "sec-qingweitian",
    num: "卷三·下",
    title: "玉清 · 清微天",
    shortTitle: "清微天",
    subtitle: "不可言说基数与劫书全书实验",
    accent: "#7f5714",
  },
  {
    id: "sec-stele",
    num: "间章",
    title: "碑拓 · 高崖",
    shortTitle: "碑崖",
    subtitle: "入口石碑诗偈与 V=L 断崖",
    accent: "#c99d45",
  },
  {
    id: "sec-critique",
    num: "卷四",
    title: "朱批 · 挑刺",
    shortTitle: "挑刺",
    subtitle: "六条数理张力与典籍考辨",
    accent: "#9e2d22",
  },
  {
    id: "sec-tiers",
    num: "卷五",
    title: "尺衡 · 对照",
    shortTitle: "跨体系",
    subtitle: "四大评级体系与人物战力表",
    accent: "#27586c",
  },
  {
    id: "sec-literary",
    num: "卷六",
    title: "文评 · 美学",
    shortTitle: "文评",
    subtitle: "去术语化、哲学同构与短板",
    accent: "#1b6052",
  },
  {
    id: "sec-source",
    num: "卷七",
    title: "原典 · 对读",
    shortTitle: "原典",
    subtitle: "三清全文逐句朱批考据",
    accent: "#7f5714",
  },
];

/** 原文「自在天 · 自下而上」9 级阶梯 */
export interface ZizaiRung {
  level: number;
  name: string;
  tag: string;
  mathCode: string;
  certainty: "确证" | "条件标定" | "范围估计";
  originalCue: string;
  explanation: string;
  notchRatio: number;
}

export const ZIZAI_INTERNAL_LADDER: ZizaiRung[] = [
  {
    level: 9,
    name: "自在天",
    tag: "道场",
    mathCode: "Π^{1}_{1}-不可描述基数 κ（弱紧致）",
    certainty: "确证",
    originalCue: "「所有洞天都在它里面……刻什么，总有洞天里先立着同一块碑。」",
    explanation:
      "书生刻碑加碑角记号 [[A ⊆ V_{κ}]] 反射到更小洞天 [[⟨V_{α}, ∈, A ∩ V_{α}⟩ ⊨ φ]]，且后文禹余天明言「两处的高本是同一种高，自在天那个是从碑上看出来的，禹余天这个是从万仙阵上看出来的」，以 Hanf–Scott 定理（1961）精确锁定为弱紧致基数。",
    notchRatio: 1.0,
  },
  {
    level: 8,
    name: "骑青牛的老人",
    tag: "踏洞天",
    mathCode: "道场之主 · 踏历 ⟨θ_{ξ} : ξ < κ⟩",
    certainty: "条件标定",
    originalCue: "「把洞天当台阶，一级一级往上走。从最小的那座洞天起，一座一座往上。」",
    explanation:
      "原文阶梯将其排在「群洞天」之上、「自在天」之下（或作为自在天之主）。注意：他从未展示破坏道场的行为，只表现了能把强不可达洞天序列当作台阶逐级步过的存在位格。",
    notchRatio: 0.9,
  },
  {
    level: 7,
    name: "群洞天",
    tag: "天外有天",
    mathCode: "强不可达驻集（蕴含马洛基数结构）",
    certainty: "确证",
    originalCue: "「洞天多到这个地步：在自在天里往上走，只要一路不跳步，早晚会踏上一座。」",
    explanation:
      "「往上走一路不跳步」对应闭无界集（club [[C ⊆ κ]]）；「早晚踏上一座」说明强不可达基数在 [[κ]] 中构成驻集（stationary set）。这正是马洛基数（Mahlo, 1911–1913）的定义——而每个弱紧致基数天然是马洛基数，且其下马洛基数也构成驻集。",
    notchRatio: 0.78,
  },
  {
    level: 6,
    name: "洞天",
    tag: "最小的一座",
    mathCode: "首个强不可达基数 θ_{0}（模型 V_{θ_{0}}）",
    certainty: "确证",
    originalCue: "「每一座都是一整片天地，从下面靠自己的本事上不去，洞天和洞天之间也互相上不去。」",
    explanation:
      "同时满足不可数、正则（叠并上不去）与强极限（取幂集上不去）的基数 [[θ_{0}]]。[[V_{θ_{0}}]] 是 ZFC 的标准传递模型（对应格罗滕迪克宇宙），所以文本称「每一座都是一整片天地」。最小洞灵即伴随 [[V_{θ_{0}}]] 而生的等量级守护者。",
    notchRatio: 0.66,
  },
  {
    level: 5,
    name: "大胖球",
    tag: "老师",
    mathCode: "迭代幂集 ℶ_{α} 与共尾叠加（< θ_{0}）",
    certainty: "范围估计",
    originalCue: "「能把自己一层层往上叠，也能把自身一切可能凝成外壳不停往外长，可怎么长都摸不到洞天的边。」",
    explanation:
      "「一层层往上叠」= 替换/取上确界（[[sup]]）；「一切可能凝成外壳往外长」= 反复取幂集（[[λ ↦ 2^{λ}]]，即贝斯数 [[ℶ_{α}]] 序列）。二者正是 ZFC 内部从下方构造大集合的全部基本手段，而强不可达基数的本质就是对这两类操作严格封闭，因此它清楚自己永远摸不到洞天。",
    notchRatio: 0.54,
  },
  {
    level: 4,
    name: "学生",
    tag: "实践课后",
    mathCode: "超穷队列求和 / 上确界汇集（< θ_{0}）",
    certainty: "范围估计",
    originalCue: "「排成一条没有尽头的队，让整条队的分量汇进每一个学生身上。」",
    explanation:
      "经过实践课把整条无限队列的分量汇聚到个体，对应取极限/基数和（例如 [[sup_{n < ω} λ_{n}]]，如 [[ℵ_{ω}]] 或 [[ℶ_{ω}]] 等奇异极限基数操作），精确高度原文未定，明确低于大胖球。",
    notchRatio: 0.43,
  },
  {
    level: 3,
    name: "金身罗汉",
    tag: "大无量",
    mathCode: "幂集 2^{λ}（若小无量 = ℵ_{0}，则 2^{ℵ_{0}} = ℶ_{1} = c）",
    certainty: "条件标定",
    originalCue: "「曾一手托住小无量个世界，看穿其中一切灯火明灭的组合，那是他说的大无量之境。」",
    explanation:
      "「每个世界灯火明灭」= 布尔二值函数 [[f : λ → {0, 1}]]，「一切组合」即幂集 [[P(λ)]]，基数为 [[2^{λ}]]。他又将「无穷细的时间点收成一瞬，数不清」，恰合实数连续统 [[c = 2^{ℵ_{0}}]]（注意：若「小无量」指高于 [[ℵ_{0}]] 的基数，则大无量相应为该基数的幂集，故标为条件标定）。",
    notchRatio: 0.34,
  },
  {
    level: 2,
    name: "考察队",
    tag: "数不到头",
    mathCode: "ℵ_{0} 与超穷序数枚举（ω, ω^{2}, …）",
    certainty: "条件标定",
    originalCue: "「能把一个个数得过来的东西全数完……标了无限个，又无限个无限个……任意两个坐标之间也还有没标上的。」",
    explanation:
      "「一个个数得过来的全数完」直指可数无穷 [[ℵ_{0}]]；「无限个无限个」对应 [[ω · ω = ω^{2}]] 等可数序数推进；「任意两坐标间仍有未标上」揭示了稠密/不可数连续统（或不可数坐标空间）的阻隔，最终只能放弃丈量顺来路退出。",
    notchRatio: 0.25,
  },
  {
    level: 1,
    name: "误入的来客",
    tag: "入口",
    mathCode: "有限 / 寻常外界尺度（< ℵ_{0}）",
    certainty: "范围估计",
    originalCue: "「它的入口散在各处，多到数不清，误入是常事。要走，就顺着来时的那一条回去。」",
    explanation:
      "普通踏入自在天表层的来客，唯一确定的坐标就是自己进来的那一条入口路径。",
    notchRatio: 0.18,
  },
];

/** 全景 ZFC 大基数阶梯（Cantor's Attic 18 级，从低到高排序，展示时自上而下或自下而上） */
export type RealmBadge =
  | "zizai-low"
  | "zizai-island"
  | "zizai-mahlo"
  | "dual-wc"
  | "subtle-gate"
  | "qingwei"
  | "cliff"
  | "beyond";

export interface CardinalRung {
  id: string;
  rank: number;
  zhName: string;
  enName: string;
  formula: string;
  band: "ZFC 内部可达" | "中小大基数（V=L 相容）" | "V=L 断崖" | "中大型大基数（V≠L）" | "超越 AC（ZF）";
  inL: "是（ZFC 可证）" | "是（向下绝对到 L）" | "否（打破 V=L）" | "否（与 AC 矛盾）";
  origin: string;
  textMatch: string;
  highlight?: "zizai" | "yuyu" | "dual" | "qingwei" | "cliff" | "gate" | "island";
  summary: string;
  formalNote: string;
  tierHint: string;
}

export const LARGE_CARDINAL_LADDER: CardinalRung[] = [
  {
    id: "aleph0",
    rank: 1,
    zhName: "可数无穷",
    enName: "Countable infinity",
    formula: "ℵ_{0} = |ω| = ℶ_{0}",
    band: "ZFC 内部可达",
    inL: "是（ZFC 可证）",
    origin: "Cantor (1874)",
    textMatch: "考察队（硅基）",
    summary: "「能把一个个数得过来的东西全数完」。自然数集的基数，一切超穷基数的起点。",
    formalNote: "[[ℵ_{0}]] 其实是正则且强极限的基数，但定义「不可达基数」时特意加上「不可数」将其排除。",
    tierHint: "ZFC 无穷公理",
  },
  {
    id: "continuum",
    rank: 2,
    zhName: "连续统基数",
    enName: "Continuum",
    formula: "c = 2^{ℵ_{0}} = ℶ_{1}",
    band: "ZFC 内部可达",
    inL: "是（ZFC 可证）",
    origin: "Cantor (1874 / 1891)",
    textMatch: "金身罗汉 · 大无量（条件标定）",
    summary: "对可数世界取「一切灯火明灭的组合」（幂集）。在 ZFC 中是否等于 [[ℵ_{1}]]（连续统假设 CH）独立不可判定。",
    formalNote: "若罗汉所述「小无量」等于 [[ℵ_{0}]]，则大无量为 [[2^{ℵ_{0}} = ℶ_{1}]]；在 [[V = L]] 中成立 GCH，故 [[2^{ℵ_{0}} = ℵ_{1}]]。",
    tierHint: "幂集一步跃升",
  },
  {
    id: "beth-fixed",
    rank: 3,
    zhName: "高阶贝斯数与不动点",
    enName: "Beth numbers & Aleph fixed points",
    formula: "ℶ_{α},  κ = ℵ_{κ}（奇异）",
    band: "ZFC 内部可达",
    inL: "是（ZFC 可证）",
    origin: "Cantor / Zermelo",
    textMatch: "学生（实践课后）→ 大胖球（老师）",
    summary: "反复取幂集与取极限可造出 [[ℶ_{ω}]] 乃至首个不动点 [[κ = ℵ_{κ}]]，但这类不动点共尾度仅为 [[ω]]，是奇异基数，仍摸不到强不可达基数的边。",
    formalNote: "首个满足 [[κ = ℵ_{κ}]] 的基数是 [[sup{ℵ_{0}, ℵ_{ℵ_{0}}, …}]]，因此 [[cf(κ) = ω < κ]]，可用替换公理在 ZFC 内直接证明存在。",
    tierHint: "ZFC 内可达上限区域",
  },
  {
    id: "inaccessible",
    rank: 4,
    zhName: "强不可达基数",
    enName: "Strongly inaccessible cardinal",
    formula: "θ > ω,  cf(θ) = θ,  ∀λ < θ (2^{λ} < θ)",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Hausdorff (1908 弱) · Sierpiński–Tarski / Zermelo (1930 强)",
    textMatch: "自在天 · 洞天（最小洞天 θ_{0} 与最小洞灵）",
    highlight: "island",
    summary: "大基数殿堂的第一道门槛。从下方靠任何「叠加」（正则性）与「取幂集」（强极限）都上不去，[[V_{θ}]] 本身即是一个完整的 ZFC 模型。",
    formalNote: "等价于 [[Σ^{1}_{1}]]-不可描述（亦等价于对所有正整数 [[n]] 均 [[Π^{0}_{n}]]-不可描述）。按哥德尔第二不完备定理，ZFC 无法证明其存在。",
    tierHint: "第一道大基数门槛",
  },
  {
    id: "mahlo",
    rank: 5,
    zhName: "马洛基数",
    enName: "Mahlo cardinal",
    formula: "{α < κ : α 强不可达} 在 κ 中驻（stationary）",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Paul Mahlo (1911–1913)",
    textMatch: "自在天 · 群洞天（「一路不跳步，早晚踏上一座」）",
    highlight: "zizai",
    summary: "不仅是超不可达基数的极限，而且下方强不可达基数多到能截住每一条闭无界路径（club）。骑青牛老人踏过的即是这片浩瀚洞天群。",
    formalNote: "「[[κ]] 是马洛基数」在 [[V_{κ}]] 上是 [[Π^{1}_{1}]] 句子：[[∀C ⊆ κ (club(C) → ∃α ∈ C (inacc(α)))]]。再往上还有 [[α]]-马洛、极大马洛（greatly Mahlo）。",
    tierHint: "超越一切超不可达迭代",
  },
  {
    id: "weakly-compact",
    rank: 6,
    zhName: "弱紧致基数",
    enName: "Weakly compact cardinal",
    formula: "Π^{1}_{1}-不可描述  ⇔  κ → (κ)^{2}_{2}",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Erdős–Tarski (1961) · Hanf–Scott (1961)",
    textMatch: "★ 太清·自在天（书生刻碑） ≡ 上清·禹余天（万仙阵）",
    highlight: "dual",
    summary: "本设定第一座核心双子高碑！自在天的「刻碑反射」与禹余天的「万仙阵二染色」在 ZFC 中严格等价。因禹余天可布严诛仙阵，此处精确对应非微妙的弱紧致基数（最典型即最小弱紧致基数）。",
    formalNote: "对不可数基数 [[κ]]，以下等价：① [[Π^{1}_{1}]]-不可描述；② [[κ → (κ)^{2}_{2}]]；③ 强不可达且具树性质；④ 无穷逻辑 [[L_{κ,κ}]] 满足弱紧致性。下方马洛基数构成驻集。",
    tierHint: "太清 & 上清精准锚点",
  },
  {
    id: "indescribable",
    rank: 7,
    zhName: "高阶 / 完全不可描述基数",
    enName: "Π^{m}_{n}- & Totally indescribable",
    formula: "∀m, n ≥ 1,  κ 为 Π^{m}_{n}-不可描述",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Hanf & Scott (1961)",
    textMatch: "（位于自在天/禹余天与清微天之间，清微天内有驻多个）",
    summary: "不仅能反射 [[Π^{1}_{1}]] 碑文，还能反射任意有限阶（二阶、三阶……[[m]] 阶）、任意有限次量词交替（[[∀∃∀…]]）的句子。",
    formalNote: "[[Σ^{1}_{n+1}]]-不可描述 [[⇔]] [[Π^{1}_{n}]]-不可描述。完全不可描述基数位于微妙基数之下，甚至在每个微妙基数下方构成驻集。",
    tierHint: "三清间隙第一重",
  },
  {
    id: "unfoldable",
    rank: 8,
    zhName: "可展开 / 强可展开基数",
    enName: "Unfoldable / Strongly unfoldable",
    formula: "∀θ, ∀A ⊆ κ, ∃j : M → N, crit(j)=κ, j(κ) ≥ θ",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Andrés Villaveces (1996)",
    textMatch: "（位于三清间隙；弱紧致即 κ-可展开）",
    summary: "将弱紧致基数的初等嵌入刻画向任意高序数 [[θ]] 展开。相容性强度高于完全不可描述基数，但低于微妙基数。",
    formalNote: "在 [[V = L]] 中，最小强可展开基数大于最小 [[Π^{m}_{n}]]-不可描述基数；微妙基数的相容性严格强于可展开基数（Villaveces 1996）。",
    tierHint: "三清间隙第二重",
  },
  {
    id: "subtle",
    rank: 9,
    zhName: "微妙基数",
    enName: "Subtle cardinal",
    formula: "∀⟨A_{α} ⊆ α⟩ ∀club C ⊆ κ, ∃α < β ∈ C (A_{β} ∩ α = A_{α})",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Jensen & Kunen (1969)",
    textMatch: "⚡ 诛仙阵开始「布不严」的精确门槛（抄书人所见）",
    highlight: "gate",
    summary: "只要到了微妙基数，通天无论怎么在劫路上刻剑光，总有前后两劫 [[α < β]] 对得上，诛仙阵必漏！反直觉的是：最小微妙基数相容性远超完全不可描述基数，自己却不是弱紧致基数。",
    formalNote: "因微妙性本身是 [[Π^{1}_{1}]] 命题，最小微妙基数可被 [[Π^{1}_{1}]] 描述（故非弱紧致）。但其下方完全不可描述基数（及弱紧致基数）构成驻集，且满足 [[♢_{κ}]]。",
    tierHint: "破诛仙阵最低门槛",
  },
  {
    id: "almost-ineffable",
    rank: 10,
    zhName: "殆不可言说基数",
    enName: "Almost (Weakly) ineffable",
    formula: "∀⟨A_{α} ⊆ α⟩ ∃A ⊆ κ,  |{α < κ : A ∩ α = A_{α}}| = κ",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Jensen & Kunen (1969)",
    textMatch: "（全书存在，但应劫仅保证大小 κ、未必截住每条劫路）",
    summary: "比微妙基数更进一步：不仅能碰见一对对得上的前后两劫，还存在一部全书 [[A ⊆ κ]] 使应劫多达 [[κ]] 个（无界），但应劫未必是驻集。",
    formalNote: "每个殆不可言说基数都是微妙基数且下方微妙基数构成驻集；但最小殆不可言说基数是 [[Π^{1}_{2}]]-可描述的。",
    tierHint: "清微天前最后一级",
  },
  {
    id: "ineffable",
    rank: 11,
    zhName: "不可言说基数",
    enName: "Ineffable cardinal (2-ineffable)",
    formula: "∀⟨A_{α} ⊆ α⟩ ∃A ⊆ κ,  {α : A ∩ α = A_{α}} 驻于 κ",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Jensen & Kunen (1969)",
    textMatch: "★ 玉清·清微天（劫书、全书、应劫驻集、黍米珠）",
    highlight: "qingwei",
    summary: "本设定当前最高锚点！全书 [[A]] 对应的「应劫」是驻集，故无论哪条劫路都「在劫难逃」。等价于每个二染色都有「驻的」齐次集（直接补足了禹余天万仙阵堵不住路的遗憾）！",
    formalNote: "不可言说基数是 [[Π^{1}_{2}]]-不可描述基数，因此把「弱紧致」（[[Π^{1}_{2}]] 性质）反射到下方驻多个 [[α < κ]] 上——这正是清微天「黍米珠」满劫路皆是的严格定理！而不可言说性本身为 [[Π^{1}_{3}]]，故最小者下方无不可言说基数。",
    tierHint: "玉清精准锚点（本卷顶峰）",
  },
  {
    id: "completely-ineffable",
    rank: 12,
    zhName: "n-不可言说 / 完全不可言说",
    enName: "n- / Totally / Completely ineffable",
    formula: "∀f : [κ]^{n} → 2, ∃驻齐次集 H（对所有 n < ω）",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Baumgartner (1975) · Abramson et al. (1977)",
    textMatch: "（已高于本设定清微天）",
    summary: "将二元染色推广到 [[n]] 元子集（[[3]]-不可言说即严格强于不可言说），乃至允许在驻集族 [[R]] 中不断提纯齐次集（完全不可言说）。",
    formalNote: "仍向下绝对到 [[L]]（Abramson et al. 1977）。完全不可言说基数对一切 [[n]] 均 [[Π^{1}_{n}]]-不可描述。",
    tierHint: "高出清微天 · 仍在 L 内",
  },
  {
    id: "remarkable-silver",
    rank: 13,
    zhName: "显著 / ω-Erdős / 虚拟大基数",
    enName: "Remarkable · ω-Erdős · Silver cardinals",
    formula: "κ → (ω)^{<ω}_{2}  等（仍兼容 V = L）",
    band: "中小大基数（V=L 相容）",
    inL: "是（向下绝对到 L）",
    origin: "Erdős–Hajnal · Schindler · Gitman",
    textMatch: "（L 内相容区的最顶端高原）",
    summary: "包括 1-可迭代、显著基数（remarkable）、[[ω]]-Erdős、虚拟秩入秩与 Silver 基数——它们把哥德尔可构造宇宙 [[L]] 内部所能容纳的相容性推到了极限边缘。",
    formalNote: "Silver 基数强于最小不可言说、最小显著、最小 [[ω]]-Erdős 等几乎所有已知与 [[V=L]] 相容的大基数，但仍弱于 [[0^{♯}]]。",
    tierHint: "V=L 高原悬崖边缘",
  },
  {
    id: "zero-sharp",
    rank: 14,
    zhName: "零井号（V = L 分界悬崖）",
    enName: "Zero sharp (0#)",
    formula: "0^{♯} 存在  ⇔  ∃非平凡初等嵌入 j : L → L",
    band: "V=L 断崖",
    inL: "否（打破 V=L）",
    origin: "Silver (1966) · Solovay (1967)",
    textMatch: "※ 推测可能对应「仍在崖上」之崖界（推论，原文未明言）",
    highlight: "cliff",
    summary: "大基数史上最著名的分水岭！一旦 [[0^{♯}]] 存在，[[V ≠ L]]，且 [[V]] 中每一个不可数基数（Silver 不可辨元）在 [[L]] 里看来都自动是不可言说乃至完全不可言说基数！",
    formalNote: "[[0^{♯}]] 本身可编码为一个 [[Σ^{1}_{3}]] 实数（描述 [[L]] 的不可辨元理论）。它标志着从「可构造内部组合性质」迈向「非可构造宇宙与初等嵌入」的大断崖。",
    tierHint: "集合论核心分水岭",
  },
  {
    id: "ramsey",
    rank: 15,
    zhName: "拉姆齐基数",
    enName: "Ramsey cardinal",
    formula: "κ → (κ)^{<ω}_{2}",
    band: "中大型大基数（V≠L）",
    inL: "否（打破 V=L）",
    origin: "Erdős & Hajnal (1962)",
    textMatch: "（远高于本设定；打破 V=L）",
    summary: "把所有有限元子集同时二染色，仍能找到大小为 [[κ]]、在每个维度 [[n]] 上都同色的齐次集。蕴含 [[0^{♯}]] 存在。",
    formalNote: "有趣细节：拉姆齐基数是完全不可言说基数的驻极限，但最小拉姆齐基数因本身是 [[Π^{1}_{2}]] 性质而「非不可言说」。",
    tierHint: "初入 V≠L 领域",
  },
  {
    id: "measurable",
    rank: 16,
    zhName: "可测基数",
    enName: "Measurable cardinal",
    formula: "∃非平凡初等嵌入 j : V → M,  crit(j) = κ",
    band: "中大型大基数（V≠L）",
    inL: "否（打破 V=L）",
    origin: "Ulam (1930) · Scott (1961)",
    textMatch: "（远高于本设定；中大型大基数起点）",
    summary: "存在非主 [[κ]]-完备超滤。Dana Scott（1961）借超幂构造证明：若存在可测基数，则 [[V ≠ L]]。它是不可言说基数的驻极限。",
    formalNote: "可测基数是 [[Π^{2}_{1}]]-不可描述的（三阶语言反射），超越了全部二阶 [[Π^{1}_{n}]] 层级。",
    tierHint: "大型大基数起点",
  },
  {
    id: "woodin-supercompact",
    rank: 17,
    zhName: "伍丁 / 超紧致 / 秩入秩 I_{0}",
    enName: "Woodin · Supercompact · Rank-into-rank I_{0}",
    formula: "j : L(V_{λ+1}) → L(V_{λ+1}),  crit(j) < λ",
    band: "中大型大基数（V≠L）",
    inL: "否（打破 V=L）",
    origin: "Solovay–Reinhardt (1974) · Woodin (1984)",
    textMatch: "（ZFC 相容大基数谱系的远方天顶）",
    summary: "强基数 → 伍丁基数 → 强紧致 → 超紧致 → 可扩张 → 沃彭卡原理 → 巨大基数 → [[I_{3}, I_{2}, I_{1}, I_{0}]]，构成了 ZFC 体系内已知相容（未导出矛盾）的最高天穹。",
    formalNote: "Kunen（1971）证明在 ZFC 下不存在非平凡初等嵌入 [[j : V_{λ+2} → V_{λ+2}]]，[[I_{0}]] 紧贴 Kunen 不可能性界限。",
    tierHint: "ZFC 已知相容极限带",
  },
  {
    id: "reinhardt-berkeley",
    rank: 18,
    zhName: "莱因哈特 / 伯克利基数",
    enName: "Reinhardt / Berkeley cardinals",
    formula: "∃非平凡 j : V → V（需舍弃选择公理 AC）",
    band: "超越 AC（ZF）",
    inL: "否（与 AC 矛盾）",
    origin: "Reinhardt (1967) · Woodin (1992)",
    textMatch: "（论战圈常提及的 ZF 顶峰，但 ZFC 下不成立）",
    summary: "在 ZFC 中被 Kunen 定理证伪，仅在舍弃选择公理的 ZF 体系中探讨。",
    formalNote: "中文「叠盒子」圈高频引用莱因哈特与伯克利基数；本设定主动止步于 [[V=L]] 内的不可言说基数，足见作者追求的是「精确可写、定理扎实」而非盲目报菜名。",
    tierHint: "ZF 非选择公理区",
  },
];

export interface MappingRow {
  term: string;
  quote: string;
  math: string;
  note: string;
  certainty: "精确对应" | "结构对应" | "条件标定" | "文学意象";
}

export const ZIZAI_MAPPINGS: MappingRow[] = [
  {
    term: "自在天填不满",
    quote: "「来过的人、带进来的城、挖出来的夹层，放进去都占不了它多少。」",
    math: "cf(κ) = κ,  ∀X (|X| < κ ⇒ |X| < κ)",
    note: "正则基数与强极限的直观感受：小于 [[κ]] 份小集合的并集永远填不满 [[κ]]。",
    certainty: "结构对应",
  },
  {
    term: "表层与夹层",
    quote: "「每一层都和表层一样大……夹层的数目和坐标一样多，但都不算道场本身。」",
    math: "λ × λ = λ（对无穷基数 λ）；或真子结构",
    note: "无论在表层内复制多少等势副本（基数乘法吸收），仍远低于正则不可达的整体宇宙 [[V_{κ}]]。",
    certainty: "结构对应",
  },
  {
    term: "洞天（岛）",
    quote: "「每一座都是一整片天地，从下面靠自己的本事上不去，洞天和洞天之间也互相上不去。」",
    math: "V_{θ}（θ 强不可达，即 Grothendieck 宇宙）",
    note: "对幂集和替换封闭：低处 ZFC 操作到达不了 [[θ_{0}]]，[[V_{θ_{0}}]] 内部操作也到达不了 [[θ_{1}]]。",
    certainty: "精确对应",
  },
  {
    term: "群洞天 · 一路不跳步",
    quote: "「在自在天里往上走，只要一路不跳步，早晚会踏上一座。」",
    math: "∀club C ⊆ κ,  C ∩ Inacc ≠ ∅（马洛性）",
    note: "「不跳步」= 对极限序数封闭（closed）；「一路往上」= 无界（unbounded）。洞天集与任意 club 相交即驻集（stationary）。",
    certainty: "精确对应",
  },
  {
    term: "书生刻碑与碑角记号",
    quote: "「碑上刻一句只有道场当得起的话……碑角划了一道记号……碑小一圈，记号只是短了一截。」",
    math: "⟨V_{κ}, ∈, A⟩ ⊨ φ ⇒ ∃α < κ, ⟨V_{α}, ∈, A ∩ V_{α}⟩ ⊨ φ",
    note: "[[Π^{1}_{1}]]-不可描述基数定义！碑文 = [[Π^{1}_{1}]] 句子 [[φ]]；碑角记号 = 参数谓词 [[A ⊆ V_{κ}]]；「短了一截」= 截断 [[A ∩ V_{α}]]！",
    certainty: "精确对应",
  },
  {
    term: "半透明平台（洞灵来请）",
    quote: "「从下面上不去，除非洞天的洞灵放下一块半透明的平台来请。」",
    math: "不可从 V_{λ} (λ<θ) 内定义跃迁至 V_{θ}",
    note: "极优雅的叙事处理：用「外在邀请」绕开「从下方靠自身公理跃升」的逻辑禁令。",
    certainty: "文学意象",
  },
  {
    term: "金身罗汉 · 大无量",
    quote: "「一手托住小无量个世界，看穿其中一切灯火明灭的组合。」",
    math: "|P(λ)| = 2^{λ}（若 λ = ℵ_{0} 则为 c = ℶ_{1}）",
    note: "灯火明/灭构成二元赋值，全部组合即幂集；追时间源头未果呼应 [[κ > 2^{λ}]]。",
    certainty: "条件标定",
  },
  {
    term: "大胖球往上叠与长外壳",
    quote: "「能把自己一层层往上叠，也能把自身一切可能凝成外壳不停往外长。」",
    math: "替换/取并 sup + 迭代幂集 ℶ_{α}（< θ_{0}）",
    note: "精准具象化了不可达基数要同时防住的两种攀登方式：正则性挡「叠」，强极限挡「长外壳」。",
    certainty: "精确对应",
  },
];

export const YUYU_MAPPINGS: MappingRow[] = [
  {
    term: "截教弟子之数",
    quote: "「禹余天有多大，弟子就有多少。」",
    math: "|D| = κ（与道场等势）",
    note: "为在弟子集合上施加 [[κ]]-阶拉姆齐二染色铺设顶点集。",
    certainty: "精确对应",
  },
  {
    term: "万仙阵（相亲 / 相忌）",
    quote: "「任意两个同门，要么相亲，要么相忌……总能挑出一支人马，人数和禹余天一样多，两两全相亲或全相忌。」",
    math: "κ → (κ)^{2}_{2}：∀f : [κ]^{2} → {0, 1}, ∃H (|H|=κ, f↾[H]^{2} 常值)",
    note: "Erdős–Tarski（1961）弱紧致基数的图论/划分刻画：任意 [[κ]] 阶图必含大小为 [[κ]] 的团或独立集。",
    certainty: "精确对应",
  },
  {
    term: "凑齐了未必堵得住路",
    quote: "「有时候从下往上走一趟，一个人也碰不上。」",
    math: "|H| = κ 但未必驻：∃club C ⊆ κ 使 H ∩ C = ∅",
    note: "全篇最内行的伏笔之一！一句白话精准切开了「弱紧致（无界齐次集）」与「不可言说（驻齐次集）」的本质鸿沟。",
    certainty: "精确对应",
  },
  {
    term: "通天的「截」与破无漏甲",
    quote: "「和点在第一处的那一件，差在第一处；和点在第二处的那一件，差在第二处。」",
    math: "D = {x ∈ X : x ∉ f(x)} ∉ rng(f)（Cantor 1891）",
    note: "无漏甲片 = 映射 [[f : X → P(X)]]；通天出招 = 对角集 [[D]]；《周易》「大衍五十用四十九，遁去的一」神级化用。",
    certainty: "精确对应",
  },
  {
    term: "够不着的，截不了",
    quote: "「截要截在对方身上，他得够得着对方的全部。够不着的，截不了。」",
    math: "分离公理要求 X 为已被统摄的集合（非真类 / 非越界）",
    note: "给「杀伐第一」加上了严谨的数学边界：对角化不能凭空变成无条件秒杀技。",
    certainty: "结构对应",
  },
  {
    term: "诛仙阵与剑光刻往事",
    quote: "「路上任意两处，后一处说起前一处以下的事，和前一处自己刻的，总有一点不一样。」",
    math: "∃⟨A_{α} ⊆ α⟩, ∃club C ⊆ κ, ∀α < β ∈ C (A_{β} ∩ α ≠ A_{α})",
    note: "这正是「非微妙基数（not subtle）」的精确反例序列！在最小弱紧致基数上可布严，在微妙/不可言说基数上必漏。",
    certainty: "精确对应",
  },
  {
    term: "自在天与禹余天等高",
    quote: "「两处的高本是同一种高，自在天那个是从碑上看出来的，禹余天这个是从万仙阵上看出来的。」",
    math: "Π^{1}_{1}-不可描述  ⇔  κ → (κ)^{2}_{2}（不可数 κ）",
    note: "直接把 Hanf–Scott 定理与 Erdős–Tarski 刻画写成了宗门传闻，毫无违和感。",
    certainty: "精确对应",
  },
];

export const QINGWEI_MAPPINGS: MappingRow[] = [
  {
    term: "按劫计日、无穷串后仍有劫",
    quote: "「一串劫过完，哪怕这一串数不到头，后面也接着有一劫。往上没有最后一劫。」",
    math: "序数 α < κ（含后继 α+1 与极限序数 λ = sup）",
    note: "用日常汉语精准定义了超穷序数轴（良序且在 [[κ]] 下对极限封闭）。",
    certainty: "精确对应",
  },
  {
    term: "劫书云篆（明 / 晦）",
    quote: "「前面每一劫，它都记一个字，不是明，就是晦。赤明劫的劫书只有两个字。」",
    math: "κ-序列 ⟨A_{α} ⊆ α : α < κ⟩（等价于 f_{α} : α → {0, 1}）",
    note: "延康=0、龙汉=1、赤明=2，故赤明劫书恰有 2 个字（分别记延康、龙汉），严丝合缝！",
    certainty: "精确对应",
  },
  {
    term: "全书与应劫在劫难逃",
    quote: "「从哪一劫起步，一劫接一劫地往上过，中间不漏一劫，也不停下，早晚过进一个应劫。」",
    math: "∃A ⊆ κ 使 {α < κ : A ∩ α = A_{α}} 为 κ 的驻集",
    note: "Jensen & Kunen（1969）不可言说基数（ineffable cardinal）的逐字标准定义！",
    certainty: "精确对应",
  },
  {
    term: "抄书人所见 & 诛仙阵漏剑",
    quote: "「只要一劫不漏地往上抄，总会抄到前后两劫，说起从前一字不差。」",
    math: "∀club C ⊆ κ, ∃α < β ∈ C (A_{β} ∩ α = A_{α})",
    note: "微妙性（subtlety）推论：任取应劫驻集与 club [[C]] 交集中的两点 [[α < β]]，必有 [[A_{β} ∩ α = (A ∩ β) ∩ α = A ∩ α = A_{α}]]。",
    certainty: "精确对应",
  },
  {
    term: "全书拼不出来",
    quote: "「拿各劫的劫书去凑，凑到哪里都只是一个开头；哪些劫是应劫，劫里的人也不知道。」",
    math: "A ∈ P(κ) ⊆ V_{κ+1}，非任一 α < κ 处的有界片断",
    note: "不可言说性只存在性地保证有全局子集 [[A ⊆ κ]]，无法在内部用单个有界初始段 [[A_{α}]] 穷尽或局部辨识。",
    certainty: "结构对应",
  },
  {
    term: "黍米珠满劫路皆是",
    quote: "「珠子里也有人刻碑……和自在天一个样……一劫一劫往上过，不漏也不停，总要撞上一颗。」",
    math: "{α < κ : α 弱紧致} 为 κ 的驻集（由 Π^{1}_{2}-不可描述反射）",
    note: "不可言说基数是 [[Π^{1}_{2}]]-不可描述的；而「弱紧致」恰为 [[Π^{1}_{2}]] 命题，故反射到下方驻多个 [[α < κ]]！",
    certainty: "精确对应",
  },
  {
    term: "珠子里有没有全书答不上",
    quote: "「有人问珠子里有没有全书，出来的人答不上。」",
    math: "「不可言说」为 Π^{1}_{3} 命题，最小者下方无不可言说基数",
    note: "如果清微天是最小不可言说基数，则珠子 [[V_{α}]] 里虽有弱紧致碑文（乃至完全不可描述/微妙/殆不可言说），却真的没有不可言说全书！留白极其克制精准。",
    certainty: "精确对应",
  },
];

/** 卷四：严谨挑刺（6 条数理张力与典籍考辨） */
export interface CritiqueItem {
  id: string;
  num: string;
  severity: "数理简化" | "隐含前提" | "反直觉陷阱" | "典籍版本" | "量级边界";
  title: string;
  quote: string;
  realm: "自在天" | "禹余天" | "清微天" | "全篇";
  analysis: string;
  verdict: string;
}

export const CRITIQUE_ITEMS: CritiqueItem[] = [
  {
    id: "c1",
    num: "一",
    severity: "数理简化",
    title: "「最小那座洞天」不可能反射所有碑文",
    realm: "自在天",
    quote: "「第二年，最小那座洞天的洞灵放下平台……一进门就是一块碑，字和书生刻的一样，碑小一圈，碑角也有那道记号，只是短了一截。」",
    analysis:
      "[[Π^{1}_{1}]]-不可描述性保证：若 [[⟨V_{κ}, ∈, A⟩ ⊨ φ]]，则存在**无界多个（事实上构成驻集）**的强不可达基数 [[α < κ]] 满足 [[⟨V_{α}, ∈, A ∩ V_{α}⟩ ⊨ φ]]。它**绝不保证是最小的那一座洞天 [[θ_{0}]]**！举个最简单的反例：只要书生刻一句「这片天里浮着至少一座洞天」（即 [[∃θ (θ 强不可达)]]，连 [[Π^{1}_{1}]] 都用不上，只是 [[Σ_{1}]] 一阶句），它在 [[V_{κ}]] 中为真，但在最小洞天 [[V_{θ_{0}}]] 里必然为假。",
    verdict:
      "善意解读：书生**第一回**恰好刻了一句不含更高存在见证的句子（例如「从下面叠和取幂集都到不了头」），所以最小洞天里也有；后文「过些年另一座洞天的洞灵来请」就贴合得多了。",
  },
  {
    id: "c2",
    num: "二",
    severity: "数理简化",
    title: "「越小的洞天，碑上的字越清楚」属纯诗意反转",
    realm: "自在天",
    quote: "「总有洞天先立着同一块碑，还不止一座，越小的洞天，碑上的字越清楚。」",
    analysis:
      "集合论的反射原理只给真值等价（[[⊨ φ]]），没有「越小越清楚」的单调性。恰恰相反，对包含高阶参数的命题或更复杂的马洛/超不可达见证，通常必须走到**足够大**的 [[α < κ]]（逼近 [[κ]] 的驻集）上才成立，太小的洞天根本承接不住。",
    verdict:
      "文学效果极佳（强化书生的挫败感与反讽张力），但在硬核数学考据中应明确标为文学修辞，而非定理本身的性质。",
  },
  {
    id: "c3",
    num: "三",
    severity: "数理简化",
    title: "「刻什么都一样」省略了量词复杂度上限 [[Π^{1}_{1}]]",
    realm: "自在天",
    quote: "「后来书生才弄明白，刻什么都一样：总有洞天先立着同一块碑……凭他刻得出的话，说不出来。」",
    analysis:
      "弱紧致基数**仅仅**反射 [[Π^{1}_{1}]] 句子（二阶全称量词 [[∀X ⊆ V_{κ}]] 领衔）。如果书生改用 [[Π^{1}_{2}]] 句子（[[∀X ∃Y]]），例如直接把隔壁禹余天的规矩刻在碑上——「**任意把所有点两两分亲疏，总能挑出与天等大的同色队列**」（[[κ → (κ)^{2}_{2}]]）——那么在**最小**弱紧致基数上，底下**没有任何一座洞天**能满足这句话！",
    verdict:
      "换言之，书生之所以刻不出区别，是因为他的「刻碑语言」局限在 [[Π^{1}_{1}]]（以及等价的 [[Σ^{1}_{2}]]？注意：[[Σ^{1}_{2}]]-不可描述 [[⇔ Π^{1}_{1}]]-不可描述！所以哪怕允许 [[∃X ∀Y]] 确实仍刻不出，但一旦到 [[∀X ∃Y]] 即 [[Π^{1}_{2}]] 就立竿见影地分开了）。",
  },
  {
    id: "c4",
    num: "四",
    severity: "隐含前提",
    title: "禹余天必须限定为「非微妙的弱紧致基数」",
    realm: "禹余天",
    quote: "「禹余天和自在天一样高……诛仙阵布得满禹余天……也有布不严的天……清微天就是一处。」",
    analysis:
      "「弱紧致」与「能布严诛仙阵（非微妙）」并非永远捆绑。例如**清微天（不可言说基数）本身也是弱紧致基数**，但它同时是微妙基数，所以布不严诛仙阵。只有取**低于微妙阈值的弱紧致基数**（最自然即**最小弱紧致基数**），才同时满足：① 有万仙阵 [[κ → (κ)^{2}_{2}]]；② 不是微妙基数，从而允许存在反相干序列 [[A_{β} ∩ α ≠ A_{α}]] 布严诛仙阵。",
    verdict:
      "严格补全前提后，全文三清关系完全自洽：自在天 ≡ 禹余天 = 最小（或非微妙）弱紧致基数 [[κ_{0}]]；清微天 = 最小（或某）不可言说基数 [[λ_{0} > κ_{0}]]。",
  },
  {
    id: "c5",
    num: "五",
    severity: "反直觉陷阱",
    title: "破得了诛仙阵，未必就有自在天的碑（非全序陷阱）",
    realm: "清微天",
    quote: "「剑光怎么刻都行，路上总有两处对得上……清微天就是一处。」",
    analysis:
      "这是大基数里最容易让读者误解的「非全序」奇观：仅凭「诛仙阵布不严」只推出**微妙基数（subtle）**。虽然微妙基数的相容性强度远超弱紧致基数（甚至下方完全不可描述基数构成驻集），但**最小的微妙基数 [[δ_{0}]] 本身并不是弱紧致基数**——因为「是微妙基数」本身是一条 [[Π^{1}_{1}]] 句子，如果 [[δ_{0}]] 弱紧致，它就会反射到更小的微妙基数上，矛盾！",
    verdict:
      "作者在清微天里**没有**止步于「破诛仙阵（微妙）」，而是明确补全了「全书 + 应劫在劫难逃（不可言说）」和「黍米珠驻集（[[Π^{1}_{2}]] 反射）」，稳稳绕过了这个深坑！这反而证明作者对大基数理解相当深。",
  },
  {
    id: "c6",
    num: "六",
    severity: "典籍版本",
    title: "「自在天」改名与五劫顺序的道藏出处考辨",
    realm: "全篇",
    quote: "「自在天是太清道德天尊的道场……最早的几劫叫延康、龙汉、赤明、开皇。」",
    analysis:
      "① **三清名号**：传统道教三清境为玉清清微天、上清禹余天、太清**大赤天**。本文把太清道场改名「自在天」（呼应碑背诗「大罗无量自在天」），需提醒读者勿与佛教色究竟天「大自在天」或欲界第六天「他化自在天」混淆。② **五劫顺序**：《灵宝经》与陆修静《灵宝经目序》主流为「龙汉 → 延康 → 赤明 → 开皇 → 上皇」，而本文「**延康、龙汉、赤明、开皇**」与**《隋书·经籍志四》**完全吻合，并非杜撰！③ **《度人经》化用**：清微天卷首引文逐字取自《灵宝无量度人上品妙经》卷二（玉宸大道品）；五色狮子、说经十遍、地陷一半、悬黍米宝珠俱出自该经卷一，功底扎实。",
    verdict:
      "唯独要注意：自在天段落内夹杂「考察队（硅基）、无限长校车、大胖球、明王不动」等轻喜剧/科幻元素，与禹余天、清微天高度古雅的道藏笔法存在轻微语调落差。",
  },
];

/** 卷五：四大评级体系对照 */
export interface TierSystemSpec {
  id: "zfc" | "cn-box" | "vsbw" | "csap";
  name: string;
  shortName: string;
  tagline: string;
  authority: string;
  caveat: string;
  rows: {
    realm: string;
    color: string;
    grade: string;
    legacyGrade?: string;
    basis: string;
  }[];
}

export const TIER_SYSTEMS: TierSystemSpec[] = [
  {
    id: "zfc",
    name: "ZFC / Cantor's Attic（标准数理大基数谱系）",
    shortName: "ZFC 集合论",
    tagline: "最精确、零争议的原生标尺",
    authority: "数理逻辑学界标准（Kanamori / Jech / Cantor's Attic）",
    caveat: "直接对应公理相容性强度，不牵涉「物理维度」或「战斗破坏力」的跨界换算。",
    rows: [
      {
        realm: "自在天 · 最小洞天",
        color: "#27586c",
        grade: "强不可达基数（Strongly Inaccessible）",
        basis: "不可数、正则、强极限；模型 [[V_{θ_{0}} ⊨ ZFC]]，对应格罗滕迪克宇宙。",
      },
      {
        realm: "自在天 · 群洞天结构",
        color: "#27586c",
        grade: "马洛基数驻集结构（Mahlo）",
        basis: "强不可达洞天与每条闭无界路径相交（构成驻集）。",
      },
      {
        realm: "太清 · 自在天",
        color: "#27586c",
        grade: "弱紧致基数（Weakly Compact）",
        basis: "[[Π^{1}_{1}]]-不可描述基数（书生刻碑 + 碑角参数截断 [[A ∩ V_{α}]]）。与 [[V=L]] 相容。",
      },
      {
        realm: "上清 · 禹余天",
        color: "#1b6052",
        grade: "弱紧致基数（非微妙）",
        basis: "二染色划分 [[κ → (κ)^{2}_{2}]]（万仙阵），且存在反相干序列（诛仙阵可布严）。与 [[V=L]] 相容。",
      },
      {
        realm: "玉清 · 清微天",
        color: "#7f5714",
        grade: "不可言说基数（Ineffable）",
        basis: "任意 [[κ]]-序列存在全局 [[A ⊆ κ]] 使应劫构成驻集；[[Π^{1}_{2}]]-不可描述，仍与 [[V=L]] 相容。",
      },
    ],
  },
  {
    id: "cn-box",
    name: "中文论战 / 叠盒子圈（大基数直标）",
    shortName: "中文盒子圈",
    tagline: "中小大基数中上段 · 硬核「实心盒」",
    authority: "中文虚构战力/贴吧知乎大基数考据流常见刻度",
    caveat: "在动辄空喊「伯克利 / 复宇宙 / 终极 L / 数学宇宙 / 绝对无限」的堆词圈里，本设定绝对高度不算天花板，但**论证扎实度（非空口叠词）远胜绝大多数网文**——论战圈俗称「含金量极高的实心盒」。",
    rows: [
      {
        realm: "自在天 · 洞天",
        color: "#27586c",
        grade: "基准不可达盒（大基数入门）",
        basis: "已彻底甩开一切有限维、[[ℵ_{0}]]、连续统、高阶 [[ℵ]]/[[ℶ]] 与奇异不动点。",
      },
      {
        realm: "太清 · 自在天",
        color: "#27586c",
        grade: "弱紧致级（实证反射刻画）",
        basis: "完整写出了参数截断与马洛驻集铺垫，非「报个名词了事」，严格认盒极稳。",
      },
      {
        realm: "上清 · 禹余天",
        color: "#1b6052",
        grade: "弱紧致级（实证划分刻画）",
        basis: "精确区分「无界齐次集」与「驻集」，并附康托尔对角化机制与反相干阵法。",
      },
      {
        realm: "玉清 · 清微天",
        color: "#7f5714",
        grade: "不可言说级（V=L 相容区中上）",
        basis: "稳压不可达、马洛、弱紧致、完全不可描述、微妙、殆不可言说；低于 [[0^{♯}]]、Ramsey、可测、伍丁、超紧致、[[I_{0}]] 与非 AC 的莱因哈特/伯克利。",
      },
    ],
  },
  {
    id: "vsbw",
    name: "VS Battles Wiki（2024 新规 vs 2024 前旧规）",
    shortName: "VSBW 新旧规",
    tagline: "必须区分 2024 改版！新旧判法天差地别",
    authority: "VS Battles Wiki 官方 Tiering System（已核实）",
    caveat: "2024 年 VSBW 重大改版后，**废除了用集合论基数直接换算 1-A / High 1-A / Tier 0 的旧法**！新规严格要求「质的超越（Qualitative Superiority，不可表示为低阶之并集/求和）」。很多中文二手搬运仍混用旧规，务必看清两栏。",
    rows: [
      {
        realm: "自在天 · 最小洞天",
        color: "#27586c",
        grade: "新规：High 1-B+（若按时空集合计）",
        legacyGrade: "旧规：基准 High 1-A",
        basis: "新规官方明言：不可达基数个时空仍属组合并集范畴，落于 High 1-B+（除非另证质性超越）。",
      },
      {
        realm: "太清 · 自在天",
        color: "#27586c",
        grade: "新规：High 1-B+ 上层（不达 Low 1-A 整类 V）",
        legacyGrade: "旧规：Tier 0（深入 Boundless）",
        basis: "新规以整个冯·诺依曼真类宇宙 [[V]] 对应 Low 1-A；单个集合 [[V_{κ}]] 仍属 High 1-B+。若读者把「不可描述」强解读为本体论质性超越，属争议区。",
      },
      {
        realm: "上清 · 禹余天",
        color: "#1b6052",
        grade: "新规：High 1-B+ 上层（与自在天同档）",
        legacyGrade: "旧规：Tier 0（深入 Boundless）",
        basis: "数学结构同为弱紧致基数，新旧规均与自在天并列；个体战力另需看 Feats。",
      },
      {
        realm: "玉清 · 清微天",
        color: "#7f5714",
        grade: "新规：High 1-B+ 极深层（仍为集合 V_{λ}）",
        legacyGrade: "旧规：Tier 0（远高于弱紧致）",
        basis: "按 VSBW 现行严规，即便不可言说基数仍是可由低阶元素取并而成的集合模型，不直接给 1-A 或 Tier 0。",
      },
    ],
  },
  {
    id: "csap",
    name: "CSAP（Character Stats and Profiles Wiki）",
    shortName: "CSAP 体系",
    tagline: "看「是否超越维度概念」，不靠基数直推",
    authority: "CSAP Wiki Tiering System（已核实）",
    caveat: "CSAP 的 1-A（Outerverse）以「超越维度/时空/科学定义之形而上学存在」为门槛，**不对纯大基数直接赋 1-A**。因此下面给出「严格字面判」与「宽容语境判」两档区间。",
    rows: [
      {
        realm: "自在天 · 洞天",
        color: "#27586c",
        grade: "严判：High 1-B · 宽判：待证 Low 1-A",
        basis: "原文未明说「超越维度概念本身」，仅写不可从下方操作攀登；严判止步 High 1-B。",
      },
      {
        realm: "太清 · 自在天 / 上清 · 禹余天",
        color: "#1b6052",
        grade: "严判：High 1-B · 宽判：1-A ~ High 1-A（有争议）",
        basis: "若把洞天视作独立时空宇宙层级、道场视作超越一切可构造层级的无界本体，方能讨论 1-A；纯按数学空间标定仍属 High 1-B。",
      },
      {
        realm: "玉清 · 清微天",
        color: "#7f5714",
        grade: "严判：High 1-B · 宽判：High 1-A+ / 1-S 边缘（强争议）",
        basis: "因原文明确未引入「维度概念超越」术语，CSAP 严判与宽判分歧极大，不建议拿 CSAP 作为主标尺。",
      },
    ],
  },
];

/** 人物 / 实体：道场量级 vs 实证表现（Feats） */
export interface CharacterRating {
  name: string;
  title: string;
  realm: "自在天" | "禹余天" | "清微天";
  roleColor: string;
  scaleAnchor: string;
  featLevel: string;
  featStatus: "有明确表现" | "位格/机制表现" | "无破坏表现" | "仅传闻/未证";
  detail: string;
}

export const CHARACTER_RATINGS: CharacterRating[] = [
  {
    name: "讲经的人（玉清元始天尊）",
    title: "清微天之主",
    realm: "清微天",
    roleColor: "#7f5714",
    scaleAnchor: "不可言说基数道场之主（λ）",
    featLevel: "悬黍米珠纳整场法会（内蕴弱紧致天境）",
    featStatus: "位格/机制表现",
    detail: "讲经十遍地陷一半，悬黍米珠收纳全法会；珠内含「刻碑如自在天」之天境（弱紧致）。是否等同或超越「全书」原文留白。",
  },
  {
    name: "骑青牛的老人（太清道德天尊）",
    title: "自在天之主",
    realm: "自在天",
    roleColor: "#27586c",
    scaleAnchor: "弱紧致基数道场之主（κ）",
    featLevel: "踏历强不可达洞天序列为台阶",
    featStatus: "无破坏表现",
    detail: "「没人见过他出手，只见过他走路」。能从最小洞天起逐级踏上群洞天，留四句碑诗。无任何攻伐破坏表现。",
  },
  {
    name: "通天（上清灵宝天尊）",
    title: "禹余天之主 · 截教教主",
    realm: "禹余天",
    roleColor: "#1b6052",
    scaleAnchor: "弱紧致基数道场之主（κ，非微妙）",
    featLevel: "对角线破甲 + 布诛仙阵截杀不死物 + 喊齐万仙阵",
    featStatus: "有明确表现",
    detail: "三清中唯一展示直接攻伐机制者：「截」对任何可统摄之集合 [[X]] 必破 [[f : X → P(X)]]；诛仙阵在非微妙天境无解，但在清微天布不严，主动收剑。",
  },
  {
    name: "最小的洞灵",
    title: "第一级台阶之灵",
    realm: "自在天",
    roleColor: "#27586c",
    scaleAnchor: "首个强不可达基数（θ_{0}）",
    featLevel: "「本事和洞天一样大」，可降平台请人并回放青牛一幕",
    featStatus: "位格/机制表现",
    detail: "离不开自身洞天，但原文直接声明其力量与最小洞天等齐，是文本中量级表述最实诚的配角之一。",
  },
  {
    name: "不死的东西",
    title: "禹余天外来灾厄",
    realm: "禹余天",
    roleColor: "#1b6052",
    scaleAnchor: "依赖前后往事相干重生的存在（≤ κ）",
    featLevel: "吞食截教弟子、多次打碎复生；殒于诛仙阵",
    featStatus: "有明确表现",
    detail: "只要路上存在前后两处相干（[[A_{β} ∩ α = A_{α}]]）就能接回原样；被诛仙阵反相干序列切断续命锚点而亡。",
  },
  {
    name: "漏道人",
    title: "原无漏甲主人 · 截教弟子",
    realm: "禹余天",
    roleColor: "#1b6052",
    scaleAnchor: "任意集合 X 上满射防御 f : X → P(X)（未定基数）",
    featLevel: "一处一片甲，被通天一招对角化破开",
    featStatus: "位格/机制表现",
    detail: "康托尔定理的拟人化牺牲品。无论其自身规模 [[|X|]] 多大（只要在通天够得着的范围内），永远存在至少一招 [[D ∉ rng(f)]]。",
  },
  {
    name: "大胖球",
    title: "学院老师",
    realm: "自在天",
    roleColor: "#27586c",
    scaleAnchor: "强不可达 θ_{0} 之下的高阶可达基数",
    featLevel: "叠并 + 迭代幂集长外壳；隐约感应高处青牛经过",
    featStatus: "有明确表现",
    detail: "能随手把乱长的学生砸回原样、排无限队列汇分量，但明知自己怎么长都摸不到最小洞天的边。",
  },
  {
    name: "道人（原金身罗汉）",
    title: "刻碑守门者",
    realm: "自在天",
    roleColor: "#27586c",
    scaleAnchor: "大无量 = 2^{λ}（条件标定 c = ℶ_{1}）",
    featLevel: "一手托小无量世界、收无穷细时间点成一瞬",
    featStatus: "有明确表现",
    detail: "唯一当面向老子讨得四句诗的人，正面刻「自在天」、背面刻诗。后留发云游，破黄布未换。",
  },
  {
    name: "抄书人",
    title: "赤明劫生人",
    realm: "清微天",
    roleColor: "#7f5714",
    scaleAnchor: "可跨超穷劫路抄录的观察者（无战力表现）",
    featLevel: "沿劫路一劫不漏上行，实证微妙性相干对",
    featStatus: "无破坏表现",
    detail: "生于第 2 劫（赤明），自证前后两劫必有对得上之处，听经后收笔，是全卷最具学者悲情的角色。",
  },
  {
    name: "点名的龟",
    title: "截教卵生弟子",
    realm: "禹余天",
    roleColor: "#1b6052",
    scaleAnchor: "试图枚举 [κ]^{2} 的记录者（无战力表现）",
    featLevel: "逐对记录亲疏，从未记完",
    featStatus: "无破坏表现",
    detail: "反衬万仙阵「存在性（非构造性）」的绝妙喜剧角色——拉姆齐定理保证齐次集存在，无需先枚举完所有边。",
  },
  {
    name: "考察队",
    title: "外界 · 硅基",
    realm: "自在天",
    roleColor: "#27586c",
    scaleAnchor: "可数无穷 ℵ_{0} ~ 早期超穷序数枚举",
    featLevel: "分出无数子体同时标记坐标与夹层，无果撤离",
    featStatus: "有明确表现",
    detail: "第一个认真丈量自在天的外来者，凸显可数/序列标定面对高阶基数时的彻底无力。",
  },
  {
    name: "学院校长（传闻）",
    title: "传闻中的大人物",
    realm: "自在天",
    roleColor: "#27586c",
    scaleAnchor: "传闻称「洞天那一等（强不可达）」",
    featLevel: "无任何实证，被大胖球当场吐槽否定",
    featStatus: "仅传闻/未证",
    detail: "「那老家伙要真有这么厉害，早就忍不住昭告天下了。」严格考据必须标为未证实传闻。",
  },
];

export interface LiteraryScore {
  label: string;
  score: number;
  note: string;
  color: string;
}

export const LITERARY_SCORES: LiteraryScore[] = [
  {
    label: "去术语化文学转译",
    score: 9.6,
    note: "全文零英文、零数学名词，却让内行一眼认出每条公理与定理。",
    color: "#1b6052",
  },
  {
    label: "数理核心定理精度",
    score: 9.4,
    note: "碑角截断、无界非驻、对角化、反相干序列、应劫驻集、黍米珠反射几乎严丝合缝，仅少数文学简化。",
    color: "#27586c",
  },
  {
    label: "道教哲学与典故同构",
    score: 9.0,
    note: "「道可道非常道」「遁去的一」「开劫度人·悬珠纳众」与三大定理天然互文，《度人经》引文准确。",
    color: "#7f5714",
  },
  {
    label: "文风整体统一性",
    score: 7.9,
    note: "禹余天与清微天古雅克制如一，但自在天中段（大胖球、无限校车、硅基考察队）偏轻喜剧科幻，略显跳脱。",
    color: "#9e2d22",
  },
];

export const REFERENCES = [
  { group: "集合论原典", text: "Cantor, G. (1891). Über eine elementare Frage der Mannigfaltigkeitslehre（对角线法与康托尔定理）." },
  { group: "集合论原典", text: "Hausdorff, F. (1908) 引入弱不可达基数；Mahlo, P. (1911–1913) 研究马洛基数；Sierpiński, W. & Tarski, A. (1930) / Zermelo, E. (1930) 引入强不可达基数。" },
  { group: "集合论原典", text: "Gödel, K. (1938). The Consistency of the Axiom of Choice and of the Generalized Continuum-Hypothesis（可构造宇宙 L）." },
  { group: "集合论原典", text: "Erdős, P. & Tarski, A. (1961). On some problems involving inaccessible cardinals（弱紧致基数与划分性质）." },
  { group: "集合论原典", text: "Hanf, W. P. & Scott, D. S. (1961). Classifying inaccessible cardinals, Notices AMS 8: 445（不可描述基数）." },
  { group: "集合论原典", text: "Scott, D. S. (1961). Measurable cardinals and constructible sets（可测基数蕴含 V ≠ L）." },
  { group: "集合论原典", text: "Jensen, R. & Kunen, K. (1969). Some Combinatorial Properties of L and V（微妙、殆不可言说与不可言说基数）." },
  { group: "集合论原典", text: "Baumgartner, J. (1975). Ineffability properties of cardinals. I；Abramson, Harrington, Kleinberg & Zwicker (1977)（完全不可言说基数）." },
  { group: "集合论教材", text: "Jech, T. (2003). Set Theory (3rd Millennium ed.)；Kanamori, A. (2008). The Higher Infinite；Cantor's Attic 开源大基数百科。" },
  { group: "道藏与史志", text: "《周易·系辞上》；《正统道藏·洞真部》之《灵宝无量度人上品妙经》卷一、卷二（玉宸大道品）；《隋书·经籍志四》。" },
];
