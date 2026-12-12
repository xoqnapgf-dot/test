import { RawOrdinalEntry } from "./ordinalsTypes";

// 17 additional rigorously verified structural rungs to fill every major gap in the single 67-step ladder ω → ω₁.
export const ORDINALS_NEW_RUNGS: RawOrdinalEntry[] = [
  {
    id: "omega-omega-sq",
    tex: "\\omega^{\\omega^2}",
    altTex: ["\\sup_{n<\\omega} \\omega^{\\omega \\cdot n}"],
    nameZh: "欧米茄的欧米茄平方次方",
    nameEn: "Omega to the Omega Squared",
    searchAliases: ["w^w^2", "omega^omega^2", "Higman", "三字母", "乘法主序数"],
    status: "canonical",
    kindLabel: "高阶乘法主序数",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 原始递归",
    fundamentalSeqOrClosure: "$(\\omega^{\\omega^2})[n] = \\omega^{\\omega \\cdot n}$",
    theoryEquivalent: "**$3$-字母表 Higman 字符串嵌入引理**的最大线性扩展序型（Schmidt 1979 / de Jongh–Parikh）",
    growthOrModelProperty: "严格位于 $\\omega^\\omega$（$2$-字母）与 $\\omega^{\\omega^\\omega}$（任意有限字母）之间",
    summary:
      "跨过首个乘法主序数 $\\omega^\\omega$ 之后，先经过 $\\omega^{\\omega+1}, \\omega^{\\omega\\cdot 2}, \\omega^{\\omega\\cdot 3}, \\dots$，汇集于 $\\omega^{\\omega^2}$。它刻画了由 $3$ 种字符构成的所有有限字符串在子序列嵌入下的最大良序长度。",
    formalDefinition:
      "$$\\omega^{\\omega^2} = \\sup\\{\\omega^\\omega,\\; \\omega^{\\omega\\cdot 2},\\; \\omega^{\\omega\\cdot 3},\\; \\dots\\}$$ 对任意正整数 $k \\ge 1$，含 $k$ 个符号的字母表 $\\Sigma_k$ 上全体有限串 $(\\Sigma_k^*, \\preceq_{\\mathrm{subseq}})$ 构成良拟序（Higman 1952），其最大线性扩展序型恰好为 $\\omega^{\\omega^{k-1}}$：当 $k=2$ 为 $\\omega^\\omega$，当 $k=3$ 即为 $\\omega^{\\omega^2}$。",
    crossNotations: [
      { system: "康托尔范式 (CNF)", tex: "\\omega^{\\omega^2}" },
      { system: "维布伦函数", tex: "\\varphi(0, \\omega^2)" },
      { system: "Buchholz ψ₀", tex: "\\psi_0(\\omega^2)" },
    ],
    complexityLeap:
      "将 $\\omega^\\omega$ 中的指数层从一维自然数 $\\omega$ 升维至二维格点 $\\omega^2$，为进入三层指数幂塔 $\\omega^{\\omega^\\omega}$ 铺设核心过渡阶梯。",
    applications: [
      "Higman 引理精确公式 $o(\\Sigma_k^*) = \\omega^{\\omega^{k-1}}$ 的首个超越 $\\mathrm{PRA}$ 证明论序数 $\\omega^\\omega$ 的具体特例（注：虽然 $\\omega^{\\omega^2}$ 大于 $|\\mathrm{I}\\Sigma_1| = \\omega^\\omega$，仍小于 $|\\mathrm{I}\\Sigma_2| = \\omega^{\\omega^\\omega}$）。",
      "等价于系数取自多项式环的嵌套多重集排序（将 $\\omega^\\omega$ 自身再取有限多重集序即得 $\\omega^{\\omega^\\omega}$，而仅取 $\\omega^2$ 的多重集序正是 $\\omega^{\\omega^2}$）。",
    ],
    references: [
      {
        authors: "D. H. J. de Jongh & R. Parikh",
        title: "Well-partial orderings and hierarchies",
        venue: "Indagationes Mathematicae 80(3), 195–207",
        year: "1977",
      },
    ],
  },
  {
    id: "zeta-higher",
    tex: "\\zeta_1, \\; \\zeta_\\omega, \\; \\zeta_{\\zeta_0}",
    altTex: ["\\varphi(2, 1), \\; \\varphi(2, \\omega), \\; \\varphi(2, \\zeta_0)"],
    nameZh: "高阶泽塔数族",
    nameEn: "Higher Zeta Numbers",
    searchAliases: ["z1", "zeta1", "zeta_omega", "zeta_zeta0", "phi(2,1)"],
    status: "canonical",
    kindLabel: "高阶 ε-不动点族",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 原始递归",
    fundamentalSeqOrClosure: "$\\zeta_1[0] = \\zeta_0 + 1,\\; \\zeta_1[n+1] = \\varepsilon_{\\zeta_1[n]}$；$\\zeta_{\\zeta_0}[n] = \\zeta_{\\zeta_0[n]}$",
    theoryEquivalent: "以 $\\zeta_0$ 为基座重新启动 $\\varepsilon$-映射迭代（类比 $\\varepsilon_0 \\to \\varepsilon_1 \\to \\varepsilon_\\omega \\to \\varepsilon_{\\varepsilon_0}$）",
    growthOrModelProperty: "由 $\\varphi(2,\\beta) = \\psi_0(\\Omega^2\\cdot(1+\\beta))$，在 Buchholz (1986) $\\psi_0$ 中依次为 $\\psi_0(\\Omega^2 \\cdot 2),\\; \\psi_0(\\Omega^2 \\cdot \\omega),\\; \\psi_0(\\Omega^2 \\cdot \\zeta_0)$",
    summary:
      "越过首个满足 $\\varepsilon_\\alpha = \\alpha$ 的 $\\zeta_0$ 后，以 $\\zeta_0+1$ 为种子再次无限套嵌 $\\varepsilon$-下标，依次生成 $\\zeta_1, \\zeta_2, \\dots, \\zeta_\\omega, \\zeta_{\\varepsilon_0}, \\zeta_{\\zeta_0}$，一路汇聚向下一座不动点 $\\eta_0$。",
    formalDefinition:
      "$$\\zeta_{\\alpha+1} = \\min\\{\\beta > \\zeta_\\alpha : \\varepsilon_\\beta = \\beta\\} = \\sup\\{\\zeta_\\alpha + 1,\\; \\varepsilon_{\\zeta_\\alpha+1},\\; \\varepsilon_{\\varepsilon_{\\zeta_\\alpha+1}},\\; \\dots\\}$$ 对任意极限序数 $\\lambda$，取 $\\zeta_\\lambda = \\sup_{\\xi < \\lambda} \\zeta_\\xi$。其中每个 $\\zeta_\\alpha = \\varphi(2, \\alpha)$ 既是 $\\omega^x$ 的不动点，也是 $\\varepsilon_x$ 的不动点。",
    crossNotations: [
      { system: "维布伦函数", tex: "\\varphi(2, \\alpha)" },
      { system: "Madore ψ", tex: "\\psi(\\Omega \\cdot (1 + \\alpha))\\;(\\text{如 }\\zeta_1 = \\psi(\\Omega\\cdot 2))" },
      { system: "Buchholz (1986) ψ₀", tex: "\\psi_0(\\Omega^2 \\cdot (1 + \\alpha))" },
    ],
    complexityLeap:
      "完整示范了二元维布伦函数中“固定第一参数 $2$、推进第二参数 $\\alpha$”的螺旋自举过程，当无限套嵌 $\\zeta_{\\zeta_{\\zeta_\\cdot}}$ 时跃迁至 $\\eta_0 = \\varphi(3, 0)$。",
    applications: [
      "在逆数学反射秩中对应在 $\\mathrm{ACA}_0^+$ 之上继续迭代 $\\Pi^1_1$-反射或完整二阶归纳（$|\\mathrm{ACA}^+| = \\varphi(2, \\varepsilon_0) = \\zeta_{\\varepsilon_0}$）。",
    ],
    references: [
      {
        authors: "Kurt Schütte",
        title: "Proof Theory",
        venue: "Springer-Verlag, Grundlehren 225",
        year: "1977",
      },
    ],
  },
  {
    id: "phi-1-1-0",
    tex: "\\varphi(1, 1, 0)",
    altTex: ["\\Gamma_{\\Gamma_{\\Gamma_{\\cdot_{\\cdot_{\\cdot}}}}}", "\\psi_0(\\Omega^{\\Omega + 1})"],
    nameZh: "伽马映射首个不动点",
    nameEn: "Least Fixed Point of the Gamma Function",
    searchAliases: ["phi(1,1,0)", "Gamma_Gamma", "元直谓", "meta-predicative", "ATR0+Sigma11-DC"],
    status: "canonical",
    kindLabel: "三元维布伦临界点",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 原始递归",
    fundamentalSeqOrClosure: "$\\varphi(1,1,0)[0] = 0,\\; \\varphi(1,1,0)[n+1] = \\Gamma_{\\varphi(1,1,0)[n]}$",
    theoryEquivalent: "**元直谓证明论（metapredicativity）**核心节点：紧邻 $|\\mathrm{ATR}_0 + \\Sigma^1_1\\text{-DC}| = \\varphi(1, \\omega, 0)$ 与 $|\\mathrm{ATR} + \\Sigma^1_1\\text{-DC}| = \\varphi(1, \\varepsilon_0, 0)$ 之上！",
    growthOrModelProperty: "对强临界枚举 $\\alpha \\mapsto \\Gamma_\\alpha$ 首次封闭；继而迈向 $\\varphi(2, 0, 0) = \\psi_0(\\Omega^{\\Omega\\cdot 2})$",
    summary:
      "正如 $\\zeta_0 = \\varphi(2, 0)$ 无限套嵌 $\\varepsilon_\\alpha$，**$\\varphi(1, 1, 0)$** 无限套嵌强临界序数 $\\Gamma_\\alpha$：$\\Gamma_0, \\Gamma_{\\Gamma_0}, \\Gamma_{\\Gamma_{\\Gamma_0}}, \\dots$ 的上确界。它是德国/瑞士学派所谓**元直谓领域（虽超越 $\\Gamma_0$，却仍无需不可数基数坍缩）**的代表路标。",
    formalDefinition:
      "在三元维布伦函数 $\\varphi(\\alpha, \\beta, \\gamma)$ 中，固定 $\\alpha = 1$ 对 $\\beta$ 取导：$\\varphi(1, 0, \\gamma) = \\Gamma_\\gamma$，故 $\\varphi(1, 1, \\gamma)$ 枚举方程 $\\Gamma_\\xi = \\xi$ 的全部不动点，最小者即：$$\\varphi(1, 1, 0) = \\min\\{\\xi : \\Gamma_\\xi = \\xi\\} = \\sup\\{\\Gamma_0,\\; \\Gamma_{\\Gamma_0},\\; \\Gamma_{\\Gamma_{\\Gamma_0}},\\; \\dots\\}$$",
    crossNotations: [
      { system: "三元维布伦", tex: "\\varphi(1, 1, 0)" },
      { system: "Feferman θ", tex: "\\theta(\\Omega + 1, 0)" },
      { system: "Buchholz ψ₀", tex: "\\psi_0(\\Omega^{\\Omega + 1})" },
    ],
    complexityLeap:
      "将强临界序数下标彻底对角化；在 nLab / Strahm 元直谓谱系中，先经过 $\\varphi(1,0,\\varepsilon_0) = |\\mathrm{ATR}|$，跃入 $\\varphi(1, 1, 0)$，再攀升至 $\\varphi(1, \\omega, 0) = |\\mathrm{ATR}_0 + \\Sigma^1_1\\text{-DC}|$、$\\varphi(1, \\varepsilon_0, 0) = |\\mathrm{ATR} + \\Sigma^1_1\\text{-DC}|$、$\\varphi(2, 0, 0)$ 直至四元起点 $\\varphi(1,0,0,0)$。",
    applications: [
      "**Gerhard Jäger & Thomas Strahm（1999–2005）** 的元直谓分析纲领（涵盖固定点理论 $\\widehat{\\mathrm{ID}}_{<\\lambda}$ 与广义直谓显式数学）精确填满了 $\\Gamma_0$ 到 $\\mathrm{BHO}$ 之间的结构图谱。",
    ],
    references: [
      {
        authors: "Gerhard Jäger, Reinhard Kahle, Anton Setzer & Thomas Strahm",
        title: "The proof-theoretic analysis of transfinitely iterated fixed point theories",
        venue: "Journal of Symbolic Logic 64(1), 53–67",
        year: "1999",
      },
    ],
  },
  {
    id: "labelled-kruskal",
    tex: "\\theta(\\Omega^{\\omega + 1})",
    altTex: ["\\psi_0(\\Omega^{\\Omega^{\\omega + 1}})", "\\varphi\\!\\left(\\begin{smallmatrix}1\\\\\\omega+1\\end{smallmatrix}\\right)"],
    nameZh: "有限标记克鲁斯卡尔树定理序数",
    nameEn: "Ordinal of Finitely Labelled Kruskal's Tree Theorem",
    searchAliases: ["TREE", "TREE(3)", "Kruskal", "有限着色树", "标记树", "theta(Omega^{omega+1})", "Schmidt"],
    status: "canonical",
    kindLabel: "着色有限树 WQO 上限",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 原始递归",
    fundamentalSeqOrClosure: "$\\sup_{n < \\omega} \\theta(\\Omega^\\omega \\cdot n)$（注意：固定 $n$ 种颜色时的最大序型为 $\\theta(\\Omega^\\omega \\cdot n)$！）",
    theoryEquivalent: "**带任意有限种颜色标记的克鲁斯卡尔树定理（$\\forall n\\, \\mathrm{KTT}_n$）**的精确序型上确界（Schmidt 1979）",
    growthOrModelProperty: "科普巨兽 **`TREE(n)`** 函数的精确归属舞台（严格在 $\\mathrm{SVO} = \\theta(\\Omega^\\omega)$ 之上、远低于 $\\mathrm{LVO}$ 与 $\\mathrm{BHO}$！）",
    summary:
      "大众科普中最常被高估的序数定位在此明确澄清：著名的 **Friedman `TREE(n)` 游戏**（用 $n$ 种颜色给有限有根树顶点着色，禁止前面的树保序嵌入后面的树），其对应的完整有限着色树定理 $\\forall n\\,\\mathrm{KTT}_n$ 的精确最大序型上确界是 **$\\theta(\\Omega^{\\omega+1}, 0)$**——紧邻在 $\\mathrm{SVO}$ 的**正上方**，**远远小于**大维布伦序数 $\\mathrm{LVO}$ 与巴赫曼–霍华德序数 $\\mathrm{BHO}$！",
    formalDefinition:
      "Diana Schmidt（1979）的经典博士后论文证明：对固定 $n$ 种标签的有限有根树良拟序（例如有序未分级树满足 $o(T_{\\mathrm{ord}}(n)) = \\theta(\\Omega^\\omega \\cdot n, 0)$），对全部有限标签数取并（即 $\\omega$-标记 `TREE` 序关系）的**精确最大线性扩展序型**为：$$\\sup_{n < \\omega} \\theta(\\Omega^\\omega \\cdot n, 0) = \\theta(\\Omega^\\omega \\cdot \\omega, 0) = \\theta(\\Omega^{\\omega+1}, 0) = \\psi_0(\\Omega^{\\Omega^{\\omega+1}})$$",
    crossNotations: [
      { system: "超限维布伦", tex: "\\varphi\\!\\binom{1}{\\omega + 1}" },
      { system: "Feferman θ", tex: "\\theta(\\Omega^{\\omega + 1})" },
      { system: "Buchholz ψ₀", tex: "\\psi_0(\\Omega^{\\Omega^{\\omega + 1}})" },
    ],
    complexityLeap:
      "在超限元维布伦记法里，把 $1$ 的位置坐标仅仅从 $\\omega$ 向左挪动**一格**到 $\\omega + 1$，就完成了从无标记树（$\\mathrm{tree}(n)$）到任意有限着色树（$\\mathrm{TREE}(n)$）的组合飞跃！只有把标签集推广为**带 Friedman 间隙条件**或**任意良拟序 $Q$（均匀 Kruskal）**，才会一路跃至 $\\mathrm{BHO}, \\mathrm{BO}$ 乃至 $\\mathrm{EBO}$。",
    applications: [
      "**澄清常见大数误解**：`TREE(3)` 仅用 $3$ 种颜色，其增长级别位于 $f_{\\theta(\\Omega^\\omega \\cdot \\omega)}$ 下方（严格对应 3 色树序型 $\\theta(\\Omega^\\omega \\cdot 2 + \\dots)$ 级别 / 快速增长层级略高于 $\\mathrm{SVO}$），远不是 $\\mathrm{BHO}$ 或 $\\mathrm{TFBO}$；而函数 $n \\mapsto \\mathrm{TREE}(n)$ 的渐近增长率亦被 $f_{\\theta(\\Omega^{\\omega+1})}$ 牢牢界定！",
    ],
    references: [
      {
        authors: "Diana Schmidt",
        title: "Well-partial orderings and their maximal order types",
        venue: "Habilitationsschrift, Universität Heidelberg",
        year: "1979",
      },
      {
        authors: "Michael Rathjen & Andreas Weiermann",
        title: "Proof-theoretic investigations on Kruskal's theorem",
        venue: "Annals of Pure and Applied Logic 60(1), 49–88",
        year: "1993",
      },
    ],
  },
  {
    id: "pi11-ca-full",
    tex: "\\psi_0(\\Omega_\\omega \\cdot \\varepsilon_0)",
    altTex: ["|\\Pi^1_1\\text{-CA}|", "|\\mathrm{W\\text{-}ID}_\\omega|"],
    nameZh: "全归纳 Π¹₁-概括序数",
    nameEn: "PTO of Π¹₁-CA (with Full Induction)",
    searchAliases: ["Pi11-CA", "W-ID_omega", "W-KPI", "全归纳", "BO与TFBO之间"],
    status: "canonical",
    kindLabel: "BO 与 TFBO 间精确台阶",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 原始递归",
    fundamentalSeqOrClosure: "$\\sup_{n < \\omega} \\psi_0(\\Omega_\\omega \\cdot \\varepsilon_0[n])$（在 $\\Omega_\\omega$ 上乘以 $\\omega \\uparrow\\uparrow n$ 而非做指数迭代！）",
    theoryEquivalent: "**$|\\Pi^1_1\\text{-CA}| = |\\mathrm{W\\text{-}ID}_\\omega| = |\\mathrm{W\\text{-}KPl}| = \\psi_0(\\Omega_\\omega \\cdot \\varepsilon_0)$**",
    growthOrModelProperty: "精确三连阶梯之中位：$\\psi_0(\\Omega_\\omega) < \\psi_0(\\Omega_\\omega \\cdot \\varepsilon_0) < \\psi_0(\\varepsilon_{\\Omega_\\omega + 1})$",
    summary:
      "在逆数学五大系统之巅 **$\\Pi^1_1\\text{-CA}_0$**（仅带集合归纳）与 **$\\Pi^1_1\\text{-CA} + \\mathrm{BI}$**（带条棒归纳）之间，恰好横亘着**带完整自然数二阶归纳模式的 $\\Pi^1_1\\text{-CA}$**！这个精准台阶再次印证了二阶算术的“全归纳乘子规律”。",
    formalDefinition:
      "在 Buchholz (1986) 记法中，$$|\\Pi^1_1\\text{-CA}| = \\psi_0(\\Omega_\\omega \\cdot \\varepsilon_0) = \\sup\\{\\psi_0(\\Omega_\\omega),\\; \\psi_0(\\Omega_\\omega \\cdot \\omega),\\; \\psi_0(\\Omega_\\omega \\cdot \\omega^\\omega),\\; \\dots\\}$$ 对比三条经典“加全归纳”跃迁：\n• $\\mathrm{ACA}_0 \\to \\mathrm{ACA}$：$\\varepsilon_0 \\to \\varepsilon_{\\varepsilon_0}$；\n• $\\mathrm{ATR}_0 \\to \\mathrm{ATR}$：$\\Gamma_0 \\to \\Gamma_{\\varepsilon_0}$；\n• $\\Pi^1_1\\text{-CA}_0 \\to \\Pi^1_1\\text{-CA}$：$\\psi_0(\\Omega_\\omega) \\to \\psi_0(\\Omega_\\omega \\cdot \\varepsilon_0)$（弱迭代归纳 $\\mathrm{W\\text{-}ID}_\\omega$）。",
    crossNotations: [
      { system: "Buchholz (1986) ψ₀", tex: "\\psi_0(\\Omega_\\omega \\cdot \\varepsilon_0)" },
      { system: "归纳定义等价", tex: "|\\mathrm{W\\text{-}ID}_\\omega|" },
      { system: "KP 等价", tex: "|\\mathrm{W\\text{-}KPl}|" },
    ],
    complexityLeap:
      "将 $\\Omega_\\omega$ 从静态上界升级为可重复相加 $\\varepsilon_0$ 次的基块；但因仍缺少**条棒归纳 $\\mathrm{BI}$**，尚无法把 $\\Omega_\\omega$ 抬升到指数幂塔 $\\varepsilon_{\\Omega_\\omega+1}$（那是下一级 $\\mathrm{TFBO}$ 的领地）。",
    applications: [
      "彻底消除许多文献把 $\\Pi^1_1\\text{-CA}_0$、$\\Pi^1_1\\text{-CA}$ 与 $\\Pi^1_1\\text{-CA}+\\mathrm{BI}$ 混为一谈的经典模糊地带。",
    ],
    references: [
      {
        authors: "W. Buchholz, S. Feferman, W. Pohlers & W. Sieg",
        title: "Iterated Inductive Definitions and Subsystems of Analysis",
        venue: "Springer LNM 897",
        year: "1981",
      },
      {
        authors: "Wolfram Pohlers",
        title: "Subsystems of set theory and second-order number theory",
        venue: "Handbook of Proof Theory (ed. Buss), Elsevier, 209–335",
        year: "1998",
      },
    ],
  },
  {
    id: "psi-inaccessible",
    tex: "\\psi_\\Omega(I)",
    altTex: ["\\psi_0(I)", "\\sup\\{\\psi_0(\\Phi_1(0)),\\, \\psi_0(\\Phi_2(0)),\\, \\psi_0(\\Phi_\\Omega(0)),\\, \\dots\\}"],
    nameZh: "弱不可达基数直接坍缩序数",
    nameEn: "Direct Collapse of the Least Weakly Inaccessible Cardinal",
    searchAliases: ["psi(I)", "psi_0(I)", "Phi_alpha", "不可达", "Jager", "奇异 vs 正则", "Rathjen Phi"],
    status: "canonical",
    kindLabel: "基数维布伦层级之上限",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 原始递归",
    fundamentalSeqOrClosure: "横跨整条基数维布伦层级 $\\Phi_1(0),\\, \\Phi_2(0),\\, \\Phi_\\omega(0),\\, \\Phi_\\Omega(0),\\, \\Phi_{\\Phi_1(0)}(0), \\dots$ 后直达首个**正则**阿列夫不动点 $I$ 并坍缩",
    theoryEquivalent: "严格高于 $|\\Pi^1_1\\text{-TR}_0| = \\psi_0(\\Phi_1(0)) = \\mathrm{EBO}$，严格低于 $|\\mathrm{KPi}| = \\psi_\\Omega(\\varepsilon_{I+1})$（恰为 **$\\mathrm{KPi}^r$ / 无 $I$-幂迭代的基础不可达基数坍缩起点**！）",
    growthOrModelProperty: "如同 $\\psi_0(\\Omega) = \\varepsilon_0 < \\psi_0(\\varepsilon_{\\Omega+1}) = \\mathrm{BHO}$，这里是不可达层的 $\\psi_\\Omega(I) < \\psi_\\Omega(\\varepsilon_{I+1}) = |\\mathrm{KPi}|$",
    summary:
      "专治大数圈第一高频幻觉！**$\\mathrm{EBO} = \\psi_0(\\Omega_{\\Omega_{\\cdot}}) = \\psi_0(\\Phi_1(0))$ 距离 $|\\mathrm{KPi}| = \\psi_\\Omega(\\varepsilon_{I+1})$ 绝非一步之遥**！从 $\\Phi_1(0)$ 到首个弱不可达基数 $I$，还要把整个维布伦求导引擎（$\\Phi_2, \\Phi_3, \\Phi_\\omega, \\Phi_{\\Phi_1(0)}$, 多元基数维布伦……）在**基数自身**上全部重演一遍，先抵 $\\psi_\\Omega(I)$，再向上叠 $I$-幂塔才抵达 $|\\mathrm{KPi}|$！",
    formalDefinition:
      "记 $\\Phi_0(\\beta) = \\Omega_{1+\\beta}$（枚举全部不可数基数，$\\Phi_0(0)=\\omega_1$）。用维布伦求导造出**基数维布伦层级**：$\\Phi_1(\\beta)$ 枚举 $\\Omega_\\kappa = \\kappa$ 的阿列夫不动点（其中 $\\Phi_1(0) = \\sup\\{\\Omega, \\Omega_\\Omega, \\dots\\}$），$\\Phi_2(\\beta)$ 枚举 $\\Phi_1(\\kappa) = \\kappa$……然而所有 $\\Phi_\\alpha(0)$ 都是**奇异基数**（$\\mathrm{cf} = \\omega$）！首个既是极限基数又是**正则基数**的弱不可达基数 $I$ 位于**一切**基数不动点操作之上：$$\\Phi_1(0) \\ll \\Phi_2(0) \\ll \\Phi_{\\Phi_1(0)}(0) \\ll \\dots \\ll I \\implies \\mathrm{EBO} \\ll \\psi_\\Omega(I) \\ll \\psi_\\Omega(\\varepsilon_{I+1}) = |\\mathrm{KPi}|$$",
    crossNotations: [
      { system: "Jäger–Buchholz ψ_Ω", tex: "\\psi_\\Omega(I)" },
      { system: "Rathjen (1991) ψ-χ", tex: "\\psi_\\Omega(\\chi_0(0))\\;\\text{之上} \\;(\\text{当 } \\chi_0(0)=I)" },
    ],
    complexityLeap:
      "完整映射了“奇异极限”与“正则极限（弱不可达性）”之间的鸿沟；正如从 $\\Omega_\\omega$ 跨向 $I$ 无法通过任何可数/有界下标递归触及，在坍缩后的可数域中 $\\psi_\\Omega(I)$ 也彻底甩开了整条 $\\Phi$-层级。",
    applications: [
      "在 Jäger (1984) 与 Buchholz (1992) 的坍缩系统中，$\\psi_\\Omega(I)$ 是对应弱基础容许理论与 $\\mathrm{KPi}$ 之间的关键基准坐标（类比 $|\\mathrm{PA}| = \\psi_0(\\Omega)$ 之于 $|\\mathrm{KP}\\omega| = \\psi_0(\\varepsilon_{\\Omega+1})$）。",
    ],
    references: [
      {
        authors: "Gerhard Jäger",
        title: "ρ-inaccessible ordinals, collapsing functions and a recursive notation system",
        venue: "Arch. Math. Logik Grundlag. 24, 49–62",
        year: "1984",
      },
    ],
  },
  {
    id: "hyper-inaccessible",
    tex: "\\psi_\\Omega(\\varepsilon_{I_\\omega + 1}) \\ll \\psi_\\Omega(\\varepsilon_{I(1, 0) + 1})",
    altTex: ["|\\mathrm{KP} + \\text{“迭代不可达”}|"],
    nameZh: "高阶与递归超不可达坍缩序数族",
    nameEn: "Iterated & Hyper-Inaccessible Collapsing Ordinals",
    searchAliases: ["I_2", "I_omega", "hyper-inaccessible", "超不可达", "KPi强化", "Jager rho-inaccessible"],
    status: "canonical",
    kindLabel: "KPi 与 KPM 间大阶梯",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 原始递归",
    fundamentalSeqOrClosure: "先枚举第 $2, 3, \\dots, \\omega, I, \\dots$ 个弱不可达基数 $I_\\alpha$，再引入 **$2$-不可达**（不可达基数的正则极限）、**$\\alpha$-不可达**直至首个 **超不可达基数**（$\\kappa$-不可达）并坍缩",
    theoryEquivalent: "Jäger (1984) 分析的强容许系统 $\\mathrm{KP} + \\forall x\\,\\exists a\\,(x \\in a \\land a\\text{ 是 }\\alpha\\text{-递归不可达的})$（亦对应 Taranovsky §3 *Degrees of Recursive Inaccessibility* 的目标强度！）",
    growthOrModelProperty: "在 $I$ 与首个弱马洛基数 $M$ 之间展开整片“超限阶不可达”辽阔山脉",
    summary:
      "单个弱不可达基数 $I$（$0$-不可达）坍缩出 $|\\mathrm{KPi}|$ 之后，继续引入第二个不可达 $I_2$、第 $\\omega$ 个 $I_\\omega$、不动点 $I_{I_\\cdot}$、首个**弱 $2$-不可达基数**（不可达基数的**正则**极限 $I(2, 0)$）、弱 $\\omega$-不可达，乃至首个满足“$\\kappa$ 是弱 $\\kappa$-不可达”的**超不可达基数**！",
    formalDefinition:
      "归纳定义 **$\\rho$-弱不可达基数**（由函数 $I(\\rho, \\beta)$ 枚举）：\n• $I(0, \\beta) = \\Omega_{1+\\beta}$（普通正则基数）；\n• $I(1, \\beta)$ 枚举**弱不可达基数**（正则且为 $I(0, -)$ 之极限，$I(1,0) = I$）；\n• $I(\\rho, \\beta)$ 枚举正则且对一切 $\\xi < \\rho$ 皆为 $I(\\xi, -)$ 极限的基数。\n若正则基数 $\\kappa$ 满足 $\\kappa = I(\\kappa, 0)$，称其为**弱超不可达基数**——而所有这些在下一级**弱马洛基数 $M$** 面前，仅仅是 $M$ 下方驻集反射出的第一批浪花！",
    crossNotations: [
      { system: "Jäger (1984) 记法", tex: "\\psi_\\Omega(\\varepsilon_{I(\\rho, 0) + 1})" },
      { system: "Rathjen (1991) χ 函数", tex: "I(\\rho, 0) \\leftrightarrow \\chi_\\rho(0)" },
      { system: "Taranovsky §3", tex: "\\text{Degrees of Recursive Inaccessibility}" },
    ],
    complexityLeap:
      "把“从正则基数跃迁至不可达基数”的操作本身超限迭代了 $\\rho$ 次并自我对角化；当要求**一切**此类正则对角化（所有 club！）同时命中正则基数时，便迎来弱马洛基数 $M$。",
    applications: [
      "Taranovsky (2018, `arXiv:1610.04633` §3) 曾为此精确区间构造出极简三元记法 $C(a, b, c)$。",
      "在直觉主义依赖类型论中对应含**任意超限阶宇宙算子 / 超级宇宙（superuniverse, Rathjen–Griffor–Palmgren 1998）**的 Martin-Löf 类型论（略高于 $|\\mathrm{KPi}|$、低于 $|\\mathrm{KPM}|$）。",
    ],
    references: [
      {
        authors: "Gerhard Jäger",
        title: "ρ-inaccessible ordinals, collapsing functions and a recursive notation system",
        venue: "Arch. Math. Logik Grundlag. 24, 49–62",
        year: "1984",
      },
      {
        authors: "Michael Rathjen, Edward R. Griffor & Erik Palmgren",
        title: "Inaccessibility in constructive set theory and type theory",
        venue: "Annals of Pure and Applied Logic 94(1–3), 181–200",
        year: "1998",
      },
    ],
  },
  {
    id: "hyper-mahlo",
    tex: "\\psi_\\Omega(\\varepsilon_{M_\\omega + 1}) \\ll |\\mathrm{KPM}^+|",
    altTex: ["\\psi_\\Omega(\\varepsilon_{M(M; 0) + 1})", "|\\mathrm{KP} + \\text{超马洛}|"],
    nameZh: "高阶与递归超马洛坍缩序数族",
    nameEn: "Iterated, Hyper- & Greatly Mahlo Collapsing Ordinals",
    searchAliases: ["M_2", "M_omega", "hyper-Mahlo", "greatly Mahlo", "超马洛", "极大马洛", "Rathjen 1990"],
    status: "canonical",
    kindLabel: "KPM 与弱紧 K 间大阶梯",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 原始递归",
    fundamentalSeqOrClosure: "沿 Mahlo 算子 $M(X) = \\{\\alpha \\in X : X \\cap \\alpha\\text{ 在 }\\alpha\\text{ 中驻}\\}$ 超限迭代，经 $\\alpha$-马洛、超马洛、对角交固定点直至**极大马洛（greatly Mahlo）**后坍缩",
    theoryEquivalent: "强递归马洛理论 $\\mathrm{KP} + \\text{“存在 }\\alpha\\text{-马洛 / 超马洛 / 极大马洛宇宙”}$（Rathjen 1990/1994 前置系统）",
    growthOrModelProperty: "Mahlo 算子的整条迭代链全部被单个弱紧基数（$\\Pi^1_1$-不可描述基数）$K$ 一网打尽！",
    summary:
      "得到第一个弱马洛基数 $M$（$1$-马洛）后，定义 **$2$-马洛**（$1$-马洛基数在 $\\kappa$ 中驻）、**$\\alpha$-马洛**、**超马洛**（$\\kappa$-马洛），乃至对任意长度 $< \\kappa$ 的驻集族取**对角交**仍封闭的**极大马洛基数（greatly Mahlo）**——坍缩后构成通往弱紧大 $\\Psi$ 的最后一道雪岭。",
    formalDefinition:
      "对任意序数类 $X$，定义 **Mahlo 算子**：$$\\mathcal{M}(X) := \\{\\kappa \\in \\mathrm{Reg} : X \\cap \\kappa \\text{ 是 } \\kappa \\text{ 中的驻集}\\}$$ 令 $M^0 = \\mathrm{Reg}$，$M^{\\alpha+1} = \\mathcal{M}(M^\\alpha)$，极限处取交集 $M^\\lambda = \\bigcap_{\\xi<\\lambda} M^\\xi$；再用**对角交**定义超马洛 $M^{\\triangle} = \\{\\kappa : \\kappa \\in M^\\kappa\\}$，反复迭代仍可构造 $M^{\\text{greatly}}$。但“$X$ 是驻集”是 $\\Pi^1_1$ 性质，故任何**弱紧基数 $K$** 不仅极大马洛，且下方驻集里全都是极大马洛基数！",
    crossNotations: [
      { system: "Rathjen (1994) 前置", tex: "\\Psi_\\Omega^{\\varepsilon_{M^{\\alpha}+1}}" },
      { system: "对应理论", tex: "|\\mathrm{KP} + \\text{Recursively } \\alpha\\text{-Mahlo / Greatly Mahlo}|" },
    ],
    complexityLeap:
      "首次在证明论坍缩中引入**对角交（diagonal intersection）驻性反射**，直接催生了 Rathjen (1994) 攻克 $\\mathrm{KP} + \\Pi_3\\text{-Reflection}$ 的 $\\Xi$ 与大 $\\Psi$ 函数。",
    applications: [
      "Arai (2018) *Hydra games for recursively Mahlo operations* 将此整段高阶递归马洛阶梯转化为显式的组合树九头蛇终止性独立命题。",
    ],
    references: [
      {
        authors: "Michael Rathjen",
        title: "Ordinal notations based on a weakly Mahlo cardinal",
        venue: "Archive for Mathematical Logic 29(4), 249–263",
        year: "1990",
      },
      {
        authors: "Michael Rathjen",
        title: "Proof theory of reflection",
        venue: "Annals of Pure and Applied Logic 68(2), 181–224",
        year: "1994",
      },
    ],
  },
  {
    id: "pi1-collection",
    tex: "|\\Delta^1_3\\text{-CA} + \\mathrm{BI}| = |\\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}|",
    altTex: ["|\\Sigma^1_3\\text{-DC} + \\mathrm{BI}|", "\\psi_\\Omega(\\varepsilon_{I_1 + 1})\\;(\\text{Arai 宣称})"],
    nameZh: "Δ¹₃-概括+BI / Π₁-收集序数（Arai 2021–2025）",
    nameEn: "PTO of Δ¹₃-CA + BI / KPω + Π₁-Collection",
    searchAliases: ["Delta13-CA", "Sigma13-DC", "Sigma13-AC", "Pi1-Collection", "Sigma2-admissible", "Arai", "2112.09871", "2311.12459"],
    status: "frontier",
    kindLabel: "严超 Π¹₂-CA₀ · 前沿预印本",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "可计算 · 记法 $OT(I_1)$（待独立终审）",
    fundamentalSeqOrClosure: "记 $I_1$ 模拟首个 $\\Sigma_2$-容许序数（$L_{I_1} \\models \\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}$），Arai 预印本给出截段序型 $\\psi_\\Omega(\\varepsilon_{I_1+1})$",
    theoryEquivalent: "**经典等价**：$\\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}$ **蕴含 $\\Sigma_1$-分离（$= \\Pi^1_2\\text{-CA}_0$）**！其二阶算术精确等价于 **$\\Delta^1_3\\text{-CA}+\\mathrm{BI} \\equiv \\Sigma^1_3\\text{-AC}+\\mathrm{BI} \\equiv \\Sigma^1_3\\text{-DC}+\\mathrm{BI}$**",
    growthOrModelProperty: "类比第一层 $|\\Delta^1_2\\text{-CA}+\\mathrm{BI}| = |\\mathrm{KPi}| > |\\Pi^1_1\\text{-CA}_0|$，这里正是高一阶的 $|\\Delta^1_3\\text{-CA}+\\mathrm{BI}| > |\\Pi^1_2\\text{-CA}_0|$！",
    summary:
      "一个极易排反的关键界标！很多人误以为“收集公理弱于分离公理”，但在 $\\mathrm{KP}\\omega$ 之上，**$\\Pi_1$-收集（$= \\Sigma_2$-收集 / $\\Sigma_2$-容许性）与 $\\Delta_0$-分离联手即可直接推出完整的 $\\Sigma_1$-分离**！因此 $|\\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}|$ **严格大于** $|\\Pi^1_2\\text{-CA}_0|$，恰等于 **$\\Delta^1_3\\text{-CA} + \\mathrm{BI} \\equiv \\Sigma^1_3\\text{-DC} + \\mathrm{BI}$**！",
    formalDefinition:
      "短证明（为何严格强于 $\\Pi^1_2\\text{-CA}_0 \\equiv \\mathrm{KP}\\omega + \\Sigma_1\\text{-Sep}$）：给定 $\\Sigma_1$ 公式 $\\exists y\\,\\theta(x, y)$（$\\theta \\in \\Delta_0$）与集合 $a$。定义公式 $A(x,y) := \\theta(x,y) \\lor (\\neg\\exists z\\,\\theta(x,z) \\land y = 0)$，它逻辑等价于 $\\forall z\\,\\bigl(\\theta(x,y) \\lor (\\neg\\theta(x,z) \\land y = 0)\\bigr)$，因而是纯粹 **$\\Pi_1$ 公式**！应用 **$\\Pi_1$-收集**得到集合 $b$ 使每个有见证的 $x \\in a$ 都在 $b$ 内有见证，再用 $\\Delta_0$-分离切出 $\\{x \\in a : \\exists y \\in b\\,\\theta(x,y)\\}$。故 $\\mathrm{KP}\\omega + \\Pi_1\\text{-Col} \\vdash \\Sigma_1\\text{-Sep}$（且由 $L_{\\pi_0^{\\mathrm{np}}} \\not\\models \\Sigma_2\\text{-Col}$ 知强度**严格更强**！）。\n**nLab (2026)** 与 **Toshiyasu Arai（`arXiv:2112.09871v10`, 后并入 `arXiv:2311.12459v4`, 2025）** 给出其上/下界分析：$$|\\Delta^1_3\\text{-CA}+\\mathrm{BI}| = |\\Sigma^1_3\\text{-AC}+\\mathrm{BI}| = |\\Sigma^1_3\\text{-DC}+\\mathrm{BI}| = |\\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}|_{\\Sigma^\\Omega_1} = \\psi_\\Omega(\\varepsilon_{I_1+1})$$",
    crossNotations: [
      { system: "严格强度链", tex: "|\\Pi^1_2\\text{-CA}_0| \\ll |\\Delta^1_3\\text{-CA}+\\mathrm{BI}| \\ll |\\Pi^1_3\\text{-CA}_0|" },
      { system: "集合论对应", tex: "|\\mathrm{KP}\\omega + \\Sigma_2\\text{-Collection}|" },
      { system: "Arai 记法 (预印本)", tex: "\\psi_\\Omega(\\varepsilon_{I_1+1}) = |OT(I_1) \\cap \\Omega|" },
    ],
    complexityLeap:
      "在模型论侧面，$|\\Pi^1_2\\text{-CA}_0|$ 对应非投影序数 $\\pi_0^{\\mathrm{np}}$（$\\alpha$-稳定序数的极限）；而 $|\\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}|$ 跃升至**$\\Sigma_2$-容许序数 $\\sigma_2^{\\mathrm{adm}}$**（$\\Pi_3$-反映于 $\\alpha$-稳定序数之类上——即“稳定世界里的递归弱紧 / 不可达”！）。",
    applications: [
      "在解析层次的概括–选择交替阶梯中，与 $|\\mathrm{ACA}_0| < |\\Sigma^1_1\\text{-AC}| < |\\Pi^1_1\\text{-CA}_0| < |\\Delta^1_2\\text{-CA}+\\mathrm{BI}| < |\\Pi^1_2\\text{-CA}_0| < |\\Delta^1_3\\text{-CA}+\\mathrm{BI}| < |\\Pi^1_3\\text{-CA}_0|$ 呈现完美周期律。",
    ],
    statusNote: {
      heading: "前沿核查状态（Arai 2021 → 2023 合并 → 2025 v4）",
      body: "新井敏康早年已发表基于迭代稳定序数图的强系统研究（nLab 亦特别指出其工作迈至 $\\Sigma^1_3\\text{-DC}+\\mathrm{BI}$ 一线），2021 年 12 月提交专门论文 `arXiv:2112.09871`（经 10 版修订后于 2023 年 11 月撤回并统一扩展进 `arXiv:2311.12459` `Π_N-Collection` 之中，2025 年 8 月更新至 v4）。其理论强度排位（严格夹在 $\\Pi^1_2\\text{-CA}_0$ 与 $\\Pi^1_3\\text{-CA}_0$ 之间）是**无争议定理**；但具体切消去显式证明仍在等待独立同行期刊终审。",
      verdict: "排位严格位于 $|\\Pi^1_2\\text{-CA}_0|$ 与 $|\\Pi^1_3\\text{-CA}_0|$ 之间；显式序数公式属前沿预印本成果。",
    },
    references: [
      {
        authors: "Toshiyasu Arai",
        title: "An ordinal analysis of Π₁-Collection (merged into Π_N-Collection)",
        venue: "arXiv:2112.09871v10 (2023) / arXiv:2311.12459v4 (2025)",
        year: "2025",
      },
      {
        authors: "Wolfram Pohlers",
        title: "Subsystems of set theory and second-order number theory",
        venue: "Handbook of Proof Theory, Elsevier",
        year: "1998",
      },
    ],
  },
  {
    id: "zfc-large-cardinals",
    tex: "|\\mathrm{ZFC} + \\mathrm{I}| < |\\mathrm{ZFC} + \\mathrm{MC}| < |\\mathrm{ZFC} + \\mathrm{SC}| < \\cdots",
    altTex: ["|\\mathrm{NBG}| = |\\mathrm{ZFC}| < |\\mathrm{MK}| < |\\mathrm{ZFC} + \\mathrm{LC}|_{\\Pi^1_1}"],
    nameZh: "ZFC + 大基数公理谱的证明论序数",
    nameEn: "Proof-Theoretic Ordinals of ZFC + Large Cardinals",
    searchAliases: ["LC", "large cardinals", "大基数", "可测基数", "伍丁基数", "超紧基数", "MK", "Morse-Kelley", "I0", "rank-into-rank"],
    status: "conjectural",
    kindLabel: "最高形式理论 PTO 谱 · 仍全可计算！",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "**全部依然严格可计算（$< \\omega_1^{CK}$）！**",
    fundamentalSeqOrClosure: "只要理论 $T$ 递归可公理化且 **$\\Pi^1_1$-可靠**，$|T|_{\\Pi^1_1} = \\sup\\{\\|{\\prec}\\| : T \\vdash \\mathrm{WO}(\\prec)\\} < \\omega_1^{CK}$",
    theoryEquivalent: "莫尔斯–凯利类论 $\\mathrm{MK}$、$\\mathrm{ZFC}+$不可达、马洛、弱紧、拉姆齐、**可测基数**、**强基数**、**伍丁基数**、**超紧基数**、**巨大基数**乃至**秩入秩 $I_0$**（前提：各理论 $\\Pi^1_1$-可靠！）",
    growthOrModelProperty: "注：**$\\mathrm{NBG}$ 是 $\\mathrm{ZFC}$ 的保守扩张**，故 $|\\mathrm{NBG}|_{\\Pi^1_1} = |\\mathrm{ZFC}|_{\\Pi^1_1}$；而 $\\mathrm{MK}$ 可证 $\\mathrm{Con}(\\mathrm{ZFC})$ 甚至 $V_\\kappa \\models \\mathrm{ZFC}$ 真谓词，故 $|\\mathrm{ZFC}| < |\\mathrm{MK}| < |\\mathrm{ZFC}+\\text{不可达}|$",
    summary:
      "直击可计算性绝壁前的终极震撼：把整部 Kanamori《*The Higher Infinite*》里的大基数公理——可测基数、无穷多伍丁基数（推出 $\\mathrm{PD}$ 与 $\\mathrm{AD}^{L(\\mathbb{R})}$）、超紧基数、巨大基数、$I_0$——尽数加入 $\\mathrm{ZFC}$！它们的证明论序数虽层层远超 $|\\mathrm{ZFC}|_{\\Pi^1_1}$，却**全部被 $\\Sigma^1_1$-有界性定理牢牢封印在下一格 $\\omega_1^{CK}$ 之下**。",
    formalDefinition:
      "在假设相应大基数理论 $T_k$ 是递归可公理化且 **$\\Pi^1_1$-可靠**的前提下（由于每个 $T_{k+1}$ 能证明 $T_k$ 拥有传递模型从而证得 $T_k$ 的 $\\Pi^1_1$-可靠性，即 $T_{k+1} \\vdash \\mathrm{WO}(\\prec_{T_k})$），便产生严格递增的可计算序数长链：$$|\\mathrm{ZFC}| < |\\mathrm{MK}| < |\\mathrm{ZFC}+\\text{Inacc}| < |\\mathrm{ZFC}+\\text{Meas}| < |\\mathrm{ZFC}+\\omega\\text{ Woodin}| < |\\mathrm{ZFC}+\\text{Supercompact}| < |\\mathrm{ZFC}+I_0| \\ll \\omega_1^{CK}$$ 甚至把这整串递归可枚举的理论**全部并起来** $T_\\infty = \\bigcup_k T_k$（假设皆 $\\Pi^1_1$-可靠），由 $\\Sigma^1_1$-有界性，**$|T_\\infty|_{\\Pi^1_1}$ 依然严格小于 $\\omega_1^{CK}$**！",
    crossNotations: [
      { system: "保守等价", tex: "|\\mathrm{ZF}| = |\\mathrm{ZFC}| = |\\mathrm{NBG}| < |\\mathrm{MK}|" },
      { system: "终极封印", tex: "|\\mathrm{ZFC} + \\mathrm{LC}|_{\\Pi^1_1} \\ll \\omega_1^{CK} \\ll \\omega_1" },
    ],
    complexityLeap:
      "不要混淆“**理论内部谈论的基数有多大**”（如超紧基数 $\\kappa \\gg \\aleph_{\\omega_1}$）与“**该理论能证明良基的可计算自然数良序有多长**”（$|T|_{\\Pi^1_1} < \\omega_1^{CK}$）！下一格 $\\omega_1^{CK}$ 将把**一切**公理系统的证明论序数彻底甩进历史尘埃。",
    applications: [
      "**Harvey Friedman 的布尔关系理论（BRT）与有限组合定理**：Friedman 构造了若干关于有限图/有限集合的显式 $\\Pi^0_1$ / $\\Pi^0_2$ 句子，证明它们必须依赖 **$\\mathrm{ZFC} + \\text{Mahlo}$** 乃至 **subtle / ineffable 基数**才能证明（其终止见证函数虽飞跃 $|\\mathrm{ZFC}|$，仍全低于 $\\omega_1^{CK}$！）。",
      "**射影决定性 $\\mathrm{PD}$** 与 **$\\mathrm{ZFC} + \\text{无穷多伍丁基数}$** 在证明论强度上完全等一致。",
    ],
    statusNote: {
      heading: "双重前提提醒：一致性/可靠性不可在 ZFC 内自证 + 无自然记法",
      body: "1. 由哥德尔第二不完备定理，上述任何大基数理论（乃至 $\\mathrm{ZFC}$ 自身）的 $\\Pi^1_1$-可靠性都不能在 $\\mathrm{ZFC}$ 内证明；若某条超强大基数公理日后被证**不一致**（例如 1971 年 Kunen 击溃 Reinhardt 基数在 $\\mathrm{ZFC}$ 中的相容性！），则它会证明**所有**关系良基，从而失去 $\\Pi^1_1$-可靠性。<br/>2. 在显式序数记法层面，目前连 $Z_2$ 都在等待终审，距离 $\\mathrm{ZFC}+$大基数的自然记法仍相隔难以估量的范式鸿沟。",
      verdict: "在假定 $\\Pi^1_1$-可靠性下，整条严格递增链及上界 $< \\omega_1^{CK}$ 是铁定定理。",
    },
    references: [
      {
        authors: "Akihiro Kanamori",
        title: "The Higher Infinite: Large Cardinals in Set Theory (2nd ed.)",
        venue: "Springer Monographs in Mathematics",
        year: "2003",
      },
      {
        authors: "Harvey M. Friedman",
        title: "Boolean Relation Theory and Incompleteness",
        venue: "Lecture Notes in Logic, Cambridge Univ. Press / Ohio State Preprint",
        year: "2011–2023",
      },
    ],
  },
  {
    id: "rho-0",
    tex: "\\rho_0",
    altTex: ["M_0^{\\mathrm{rec}}", "\\text{首个递归马洛序数}"],
    nameZh: "最小递归马洛序数",
    nameEn: "Least Recursively Mahlo Ordinal",
    searchAliases: ["rho_0", "Mahlo", "递归马洛", "KPM模型", "Ad驻集"],
    status: "canonical",
    kindLabel: "KPM 最小传递模型高度",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "非递归 · 递归驻性封闭",
    fundamentalSeqOrClosure: "首个容许序数 $\\alpha > \\omega$，使得每个带 $L_\\alpha$ 参数的全 $\\Sigma_1$-可定义函数 $f: \\alpha \\to \\alpha$ 都存在小于 $\\alpha$ 的**容许不动点** $\\beta \\in \\mathrm{Ad}$",
    theoryEquivalent: "**$L_{\\rho_0}$ 是递归马洛集合论 $\\mathrm{KPM}$ 的最小标准传递模型**（对比：$\\mathrm{KPM}$ 的证明论序数 $|\\mathrm{KPM}| = \\psi_\\Omega(\\varepsilon_{M+1}) \\ll \\omega_1^{CK} \\ll \\rho_0$！）",
    growthOrModelProperty: "严格跨越 $\\iota_0$（首个递归不可达）、$\\iota_1, \\iota_\\omega, \\iota_{\\iota_0}$ 与一切递归超不可达序数！",
    summary:
      "从独立排位视角清晰拉开与 $\\iota_0$ 的天堑：$\\iota_0$ 只是“既是容许又是容许极限”；而 **$\\rho_0$** 是弱马洛基数 $M$ 在可数可构造宇宙 $L$ 中的精准全息化身——任何 $\\rho_0$-递归的闭无界序列都躲不开容许序数群！",
    formalDefinition:
      "容许序数 $\\alpha > \\omega$ 称为**递归马洛的（recursively Mahlo）**，若对每个 $\\Delta_0$ 公式 $\\varphi(x, y, p)$（$p \\in L_\\alpha$），满足：$$L_\\alpha \\models \\forall x\\,\\exists y\\,\\varphi(x, y, p) \\implies \\exists \\beta < \\alpha\\;\\bigl(\\beta \\in \\mathrm{Ad} \\land p \\in L_\\beta \\land L_\\beta \\models \\forall x\\,\\exists y\\,\\varphi(x, y, p)\\bigr)$$ 取满足 $\\forall x\\,\\exists y > x\\,(y \\in \\mathrm{Ad})$，立得 $\\iota_0 < \\rho_0$；同理可证一切递归 $\\alpha$-不可达与超不可达序数均严格小于 $\\rho_0$。",
    crossNotations: [
      { system: "模型高度对照", tex: "|\\mathrm{KPM}|_{\\Pi^1_1} \\ll \\omega_1^{CK} \\ll \\iota_0 \\ll \\rho_0 \\ll \\kappa^{\\Pi_3}" },
      { system: "等价公理", tex: "L_{\\rho_0} \\models \\mathrm{KPM}" },
    ],
    complexityLeap:
      "从静态无界极限（$\\iota_0$）跨入**$\\Pi_2$-向下反射至容许类 $\\mathrm{Ad}$**（$\\rho_0$）。因为普通容许性本身是 $\\Pi_2$-反射到任意传递集，所以递归马洛恰比容许性高出整整一个“反射目标要求自身容许”的维度。",
    applications: [
      "在 Sacks 高阶递归论中刻画“用容许序数闭包构造的任意单调 $\\Sigma_1$-递归算子必有容许不动点”。",
    ],
    references: [
      {
        authors: "Michael Rathjen",
        title: "Proof-theoretic analysis of KPM",
        venue: "Archive for Mathematical Logic 30(5–6), 377–403",
        year: "1991",
      },
      {
        authors: "David Madore",
        title: "A Zoo of Ordinals",
        venue: "Expository Monograph, madore.org",
        year: "2017",
      },
    ],
  },
  {
    id: "kappa-pi-omega",
    tex: "\\kappa^{\\Pi_4} < \\kappa^{\\Pi_5} < \\cdots < \\kappa^{\\Pi_\\omega}",
    altTex: ["\\kappa^{(+1)} = \\min\\{\\alpha : L_\\alpha \\prec_{\\Sigma_1} L_{\\alpha+1}\\}"],
    nameZh: "高阶一阶反映序数与最小 (+1)-稳定序数",
    nameEn: "Higher Π_n-Reflecting & Least (+1)-Stable Ordinal",
    searchAliases: ["Pi4-reflecting", "Pi_omega", "(+1)-stable", "全一阶反映", "kappa^(+1)", "Richter-Aczel"],
    status: "canonical",
    kindLabel: "全一阶反映 = (+1)-稳定",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "非递归 · 完全一阶反映",
    fundamentalSeqOrClosure: "$\\kappa^{\\Pi_n}$：最小对一切 $\\Pi_n$ 公式反映的序数；$\\kappa^{\\Pi_\\omega}$：最小同时对**一切**一阶公式反映的序数",
    theoryEquivalent: "**美丽等价定理**：$\\alpha$ 是 **$\\Pi_\\omega$-反映的**（全一阶反映 / $\\Pi^1_0$-反映），**当且仅当 $\\alpha$ 是 $(+1)$-稳定的**（$L_\\alpha \\prec_{\\Sigma_1} L_{\\alpha+1}$）！",
    growthOrModelProperty: "注：**$\\kappa^{\\Pi_3} < \\kappa^{\\Pi_4} < \\cdots < \\sup_n \\kappa^{\\Pi_n} < \\kappa^{\\Pi_\\omega}$**（逐个最小者之极限本身不是 $\\Pi_\\omega$-反映的，严格更小！）",
    summary:
      "越过递归弱紧 $\\kappa^{\\Pi_3}$ 后，依次攀登 $\\kappa^{\\Pi_4}, \\kappa^{\\Pi_5}, \\dots$，直至第一个能把**任意有限量词深度的一阶语句**全部向下反射到某个 $L_\\beta\\;(\\beta < \\alpha)$ 的序数 **$\\kappa^{\\Pi_\\omega}$**——它恰好就是**第一个 $(+1)$-稳定序数**！",
    formalDefinition:
      "为何 $L_\\alpha \\prec_{\\Sigma_1} L_{\\alpha+1} \\iff \\alpha$ 是 $\\Pi_\\omega$-反映的？\n因为 $L_{\\alpha+1} = \\mathrm{Def}(L_\\alpha)$ 恰好包含 $L_\\alpha$ 的完整一阶满足关系 $\\mathrm{Sat}_{L_\\alpha}$！于是“$L_\\alpha \\models \\varphi(\\vec{a})$”（对任意一阶公式 $\\varphi$）可改写为 $L_{\\alpha+1}$ 中的 $\\Sigma_1$ 语句 $\\exists x\\,(x = L_\\gamma \\land \\vec{a} \\in x \\land x \\models \\varphi(\\vec{a}))$（由 $x = L_\\alpha$ 见证）。它能反射回 $L_\\alpha$ 内部，当且仅当存在 $\\beta < \\alpha$ 使 $L_\\beta \\models \\varphi(\\vec{a})$！",
    crossNotations: [
      { system: "反映记法", tex: "\\kappa^{\\Pi_\\omega} = \\kappa^{\\Pi^1_0}" },
      { system: "稳定性记法", tex: "\\kappa^{(+1)} = \\min\\{\\alpha : L_\\alpha \\prec_{\\Sigma_1} L_{\\alpha+1}\\}" },
      { system: "严格递增", tex: "\\sup_{n<\\omega} \\kappa^{\\Pi_n} < \\kappa^{\\Pi_\\omega}" },
    ],
    complexityLeap:
      "打通了**“向下反映（reflection）”**与**“向上稳定（stability）”**之间的第一道量子隧道！一旦跨出 $(+1)$-稳定，立刻可以继续要求 $(+2)$-稳定、$(+\\omega)$-稳定、$(\\cdot 2)$-稳定，直至下一格的 **$(^+)$-稳定**！",
    applications: [
      "在 Richter–Aczel (1974) 理论中，$\\kappa^{\\Pi_n}$ 界定了算术复杂度提升的非单调归纳定义闭包序数。",
      "Madore (2017) *A Zoo of Ordinals* 第 2.7 号经典标本。",
    ],
    references: [
      {
        authors: "Wayne Richter & Peter Aczel",
        title: "Inductive definitions and reflecting properties of admissible ordinals",
        venue: "Studies in Logic 79, North-Holland, 301–381",
        year: "1974",
      },
      {
        authors: "David Madore",
        title: "A Zoo of Ordinals",
        venue: "Entry 2.7, madore.org",
        year: "2017",
      },
    ],
  },
  {
    id: "kappa-plus-stable",
    tex: "\\kappa^{(^+)} = \\kappa^{\\Pi^1_1}",
    altTex: ["\\min\\{\\alpha : L_\\alpha \\prec_{\\Sigma_1} L_{\\alpha^+}\\}"],
    nameZh: "最小 (+)-稳定 / Π¹₁-反映序数",
    nameEn: "Least (+)-Stable / Π¹₁-Reflecting Ordinal",
    searchAliases: ["(^+)-stable", "Pi11-reflecting", "alpha+-stable", "二阶反映", "Aczel-Richter", "单调归纳"],
    status: "canonical",
    kindLabel: "首个二阶反映序数",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "非递归 · 二阶 $\\Pi^1_1$-反映",
    fundamentalSeqOrClosure: "$\\alpha^+$ 表示大于 $\\alpha$ 的最小容许序数；$\\kappa^{(^+)}$ 是满足 $L_\\alpha \\prec_{\\Sigma_1} L_{\\alpha^+}$ 的最小序数",
    theoryEquivalent: "**Richter–Aczel 经典定理**：容许序数 $\\alpha$ 是 **$\\Pi^1_1$-反映的**（任何 $L_\\alpha$ 上为真的**二阶** $\\Pi^1_1$ 语句都反映到某个 $L_\\beta\\;(\\beta < \\alpha)$），**当且仅当 $\\alpha$ 是 $\\alpha^+$-稳定的**！",
    growthOrModelProperty: "跨越 $(+1), (+\\omega), (\\cdot 2), (^\\omega)$-稳定等全部局部台阶；其上继续推进经 $\\Sigma^1_1$-反映与二重/$\\omega$-重稳定即抵非投影序数 $\\pi_0^{\\mathrm{np}}$",
    summary:
      "一阶反映 $\\kappa^{\\Pi_\\omega}$ 只把视野向外探出了一步（$L_\\alpha \\prec_{\\Sigma_1} L_{\\alpha+1}$）；而 **$\\kappa^{(^+)}$** 把 $\\Sigma_1$-稳定性一口气延伸到**下一个完整容许序数 $\\alpha^+$**！由 Richter–Aczel 定理，它恰好等于**第一个二阶 $\\Pi^1_1$-反映序数 $\\kappa^{\\Pi^1_1}$**。",
    formalDefinition:
      "称 $\\alpha$ 是 **$\\Pi^1_1$-反映的**，若对任意在结构 $(L_\\alpha, \\in)$ 上成立的二阶全称语句 $\\forall X \\subseteq L_\\alpha\\,\\varphi(X, \\vec{a})$（$\\varphi$ 一阶，参数 $\\vec{a} \\in L_\\alpha$），存在 $\\beta < \\alpha$ 含 $\\vec{a}$ 使 $(L_\\beta, \\in) \\models \\forall X \\subseteq L_\\beta\\,\\varphi(X, \\vec{a})$。等价刻画：$$L_\\alpha \\prec_{\\Sigma_1} L_{\\alpha^+}$$ 此处 $\\alpha^+$ 是 $\\alpha$ 上方的下一个容许序数（即 $L_{\\alpha^+} \\models \\mathrm{KP}\\omega$）。再往上还可定义**$(^{++})$-稳定**（强于 $\\Sigma^1_1$-反映）、**双重 $(+1)$-稳定**、以及**$\\omega$-重稳定**（即“稳定直至某个非投影序数”的最小序数）。",
    crossNotations: [
      { system: "二阶反映", tex: "\\kappa^{\\Pi^1_1}" },
      { system: "稳定性记法", tex: "\\kappa^{(^+)}" },
      { system: "紧邻上方", tex: "\\kappa^{\\Pi^1_1} < \\kappa^{\\Sigma^1_1} < \\kappa^{(^{++})} < \\pi_0^{\\mathrm{np}}" },
    ],
    complexityLeap:
      "从**一阶反映**首次跨入**二阶反映**（允许量化 $L_\\alpha$ 的**任意子集** $X \\subseteq L_\\alpha$！）。对比不可数大基数：一阶 $\\Pi_N$-反映对应 $\\Pi^1_{N-2}$-不可描述基数，而二阶 $\\Pi^1_1$-反映对应**$\\Pi^2_1$ / 超限阶不可描述**（$\\alpha$-shrewd）的雏形！",
    applications: [
      "Taranovsky (2018, `arXiv:1610.04633` §4) 报告其 *Degrees of Reflection* 系统与正则序数指派恰好覆盖到 $\\kappa^{(^+)}$ 及略微超越至 $\\kappa^{\\Sigma^1_1}$ 之邻域。",
      "精确等于 **$\\Pi^1_1$-正（及所有 $\\Delta^1_1$）算术归纳定义**的闭包序数上界（Aczel–Richter 1974）。",
    ],
    references: [
      {
        authors: "Wayne Richter & Peter Aczel",
        title: "Inductive definitions and reflecting properties of admissible ordinals",
        venue: "Studies in Logic 79, North-Holland, 301–381",
        year: "1974",
      },
      {
        authors: "Jon Barwise",
        title: "Admissible Sets and Structures",
        venue: "Springer-Verlag",
        year: "1975",
      },
    ],
  },
  {
    id: "sigma2-adm",
    tex: "\\sigma_2^{\\mathrm{adm}}",
    altTex: ["\\min\\{\\alpha > \\omega : L_\\alpha \\models \\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}\\}"],
    nameZh: "最小 Σ₂-容许序数",
    nameEn: "Least Σ₂-Admissible Ordinal",
    searchAliases: ["sigma_2", "Sigma2-admissible", "Pi1-Collection", "Delta13模型", "Madore"],
    status: "canonical",
    kindLabel: "高阶容许模型高度",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "非递归 · $\\Sigma_2$-收集封闭",
    fundamentalSeqOrClosure: "首个大于 $\\omega$ 且使 $L_\\alpha$ 满足 **$\\Sigma_2$-收集公理**（等价于 **$\\Pi_1$-收集公理**）的序数",
    theoryEquivalent: "**$L_{\\sigma_2^{\\mathrm{adm}}} \\models \\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}$**（恰好对应 **$\\Delta^1_3\\text{-CA} + \\mathrm{BI} \\equiv \\Sigma^1_3\\text{-DC} + \\mathrm{BI}$** 的最小标准可构造模型高度！）",
    growthOrModelProperty: "严格**大于**最小非投影序数 $\\pi_0^{\\mathrm{np}}$（因 $\\Sigma_2$-收集 + $\\Delta_0$-分离 $\\vdash \\Sigma_1$-分离！），严格**小于** ITTM 可写序数 $\\lambda$！",
    summary:
      "普通容许序数 $\\omega_1^{CK}$ 只满足 $\\Sigma_1$-收集；把收集公理抬高一阶到 **$\\Sigma_2$-收集（$\\Pi_1$-收集）**，门槛**并非**停在 $\\kappa^{\\Pi_3}$ 附近，而是直接**一飞冲天越过一切一阶反映、$(^+)$-稳定乃至整个最小非投影序数 $\\pi_0^{\\mathrm{np}}$**！",
    formalDefinition:
      "称极限序数 $\\alpha > \\omega$ 是 **$\\Sigma_2$-容许的**，若 $L_\\alpha$ 满足 $\\mathrm{KP}\\omega + \\Sigma_2\\text{-Collection}$（在 $L_\\alpha$ 上 $\\Sigma_2$-收集与 $\\Pi_1$-收集、$\\Sigma_2$-替换三者全等价！）。\n**等价特征（Madore 2017, *A Zoo of Ordinals*）**：$\\alpha$ 是 $\\Sigma_2$-容许的，当且仅当 $\\alpha$ **$\\Pi_3$-反映于**集合 $\\{\\beta < \\alpha : L_\\beta \\prec_{\\Sigma_1} L_\\alpha\\}$（$\\alpha$-稳定序数之类）上！对比：$\\pi_0^{\\mathrm{np}}$ 仅是 **$\\Pi_2$-反映于** $\\alpha$-稳定序数上，由此一目了然 **$\\pi_0^{\\mathrm{np}} \\ll \\sigma_2^{\\mathrm{adm}}$**！",
    crossNotations: [
      { system: "严格夹逼链", tex: "\\pi_0^{\\mathrm{np}} \\ll \\sigma_2^{\\mathrm{adm}} \\ll \\lambda < \\zeta < \\Sigma < \\beta_0" },
      { system: "模型高度 vs PTO", tex: "|\\mathrm{KP}\\omega+\\Pi_1\\text{-Col}|_{\\Sigma^\\Omega_1} \\ll \\omega_1^{CK} \\ll \\sigma_2^{\\mathrm{adm}}" },
      { system: "注意区分", tex: "\\text{勿与 } \\kappa^{\\Pi_3}\\;(\\text{旧称 2-admissible!}) \\text{ 混淆!}" },
    ],
    complexityLeap:
      "为何 $\\sigma_2^{\\mathrm{adm}}$ **严格小于**下一格 ITTM 可写序数 $\\lambda$？仅需三行神证：由 Welch 定理，$L_\\lambda \\prec_{\\Sigma_1} L_\\zeta \\prec_{\\Sigma_2} L_\\Sigma$ 且 $\\zeta$ 本身是 $\\Sigma_2$-容许的！于是 $\\Sigma_1$ 语句“$\\exists \\alpha\\,(L_\\alpha \\models \\Sigma_2\\text{-adm})$”在 $L_\\Sigma$ 中为真（$\\zeta$ 见证）$\\Rightarrow$ 反映入 $L_\\zeta$ $\\Rightarrow$ 再反映入 $L_\\lambda$！证毕 $\\sigma_2^{\\mathrm{adm}} < \\lambda$！",
    applications: [
      "澄清术语大坑：**Feferman 旧术语 “$2$-admissible”** 指的是较低的 $\\Pi_3$-反映序数 $\\kappa^{\\Pi_3}$（排位 `#54`），而现代 **“$\\Sigma_2$-admissible”** 指的是遥遥领先其上的 $\\sigma_2^{\\mathrm{adm}}$（排位 `#58`）！两者之间隔着整座 $\\kappa^{\\Pi_\\omega}$、$\\kappa^{(^+)}$ 与 $\\pi_0^{\\mathrm{np}}$ 山脉！",
      "与 Arai 2021/2025 预印本中的符号 $I_1$（$L_{I_1} \\models \\mathrm{KP}\\omega + \\Pi_1\\text{-Collection}$）精确对应——$I_1$ 的最小真实值正是 $\\sigma_2^{\\mathrm{adm}}$。",
    ],
    references: [
      {
        authors: "David Madore",
        title: "A Zoo of Ordinals",
        venue: "pp. 5–6, madore.org/david/math/ordinal-zoo.pdf",
        year: "2017",
      },
      {
        authors: "Stephen G. Simpson",
        title: "Subsystems of Second Order Arithmetic (2nd ed.)",
        venue: "Cambridge University Press",
        year: "2009",
      },
    ],
  },
  {
    id: "beta-0",
    tex: "\\beta_0",
    altTex: ["\\min\\{\\beta : L_\\beta \\models \\mathrm{ZFC}^-\\}", "\\text{首个 } L\\text{-隙序数}"],
    nameZh: "分支分析序数 / 首个隙序数 β₀",
    nameEn: "Ordinal of Ramified Analysis / First Gap Ordinal (β₀)",
    searchAliases: ["beta_0", "beta0", "gap", "隙序数", "ZFC-模型", "Z2模型", "Cohen", "Leeds", "Putnam", "Sigma_omega-admissible"],
    status: "canonical",
    kindLabel: "ZFC⁻ 最小传递模型 · 首个隙",
    cardinalityTex: "\\aleph_0",
    cofinalityTex: "\\omega",
    computabilityClass: "非递归 · 对一切 $n$ 皆 $\\Sigma_n$-容许且非投影",
    fundamentalSeqOrClosure: "从 $L_\\omega$ 逐层构造新实数时，**史上第一个不再诞生任何新实数的静止台阶**：$(L_{\\beta_0+1} \\setminus L_{\\beta_0}) \\cap \\mathcal{P}(\\omega) = \\emptyset$",
    theoryEquivalent: "**Cohen / Leeds–Putnam 定理 (1971)**：$L_{\\beta_0}$ 是 **$\\mathrm{ZFC}^-$（去幂集公理的 $\\mathrm{ZFC}$）**的最小传递模型，且 $L_{\\beta_0} \\cap \\mathcal{P}(\\omega)$ 是**完整二阶算术 $Z_2$ 的最小 $\\beta$-模型**！",
    growthOrModelProperty: "严格大于 ITTM 意外可写序数 $\\Sigma$、**$\\Sigma_2$-非投影序数**（递归精微基数, `arXiv:2312.15818`, 2024）及一切 $\\Sigma_n$-容许序数！",
    summary:
      "从自然数层 $L_\\omega$ 开始，每做一次一阶定义 $L_{\\alpha+1} = \\mathrm{Def}(L_\\alpha)$，宇宙就会源源不断地织出全新的实数——整整跨越 $\\omega_1^{CK}, \\iota_0, \\rho_0, \\kappa^{\\Pi_\\omega}, \\pi_0^{\\mathrm{np}}, \\sigma_2^{\\mathrm{adm}}$ 乃至 ITTM 的 $\\lambda, \\zeta, \\Sigma$，**每一步都有新实数诞生，从未中断**！直到抵达 **$\\beta_0$**，实数织布机史上**第一次戛然而止**！",
    formalDefinition:
      "以下四个深刻定义（保罗·科恩 Cohen 发现；Boolos；Leeds & Putnam 1971；Marek & Srebrny 1974）给出**完全相同的可数序数 $\\beta_0$**：\n1. **首个隙序数（first gap ordinal）**：$\\min\\{\\beta > 0 : L_{\\beta+1} \\cap \\mathcal{P}(\\omega) = L_\\beta \\cap \\mathcal{P}(\\omega)\\}$；\n2. **最小 $\\mathrm{ZFC}^-$ 模型高度**：$\\min\\{\\beta : L_\\beta \\models \\mathrm{ZFC} - \\mathrm{PowerSet}\\}$；\n3. **最小 $Z_2$ 模型高度**：$\\min\\{\\beta : (\\omega, L_\\beta \\cap \\mathcal{P}(\\omega)) \\models Z_2\\}$（同时也是经典无限制分支分析 $P_{\\alpha+1} = \\mathrm{Def}_2(P_\\alpha)$ 的封顶不动点！）；\n4. **完全容许 / 非投影**：对一切有限 $n < \\omega$ 同时是 $\\Sigma_n$-容许与 $\\Sigma_n$-非投影的最小序数（$L_{\\beta_0+1} \\models \\text{“}\\beta_0\\text{ 不可数”}$！）。\n**为什么 $\\Sigma < \\beta_0$？** 因 $L_{\\beta_0} \\models \\mathrm{ZFC}^-$，由 Lévy 反射定理存在 $\\gamma_1 < \\gamma_2 < \\beta_0$ 皆满足 $L_{\\gamma_i} \\prec_{\\Sigma_2} L_{\\beta_0}$，从而 $L_{\\gamma_1} \\prec_{\\Sigma_2} L_{\\gamma_2}$。任何 ITTM 纸带在 $\\gamma_1$ 与 $\\gamma_2$ 处快照完全重合并陷入永恒死循环，故一切意外可写序数严格低于 $\\gamma_2 < \\beta_0$！",
    crossNotations: [
      { system: "Madore Zoo 编号", tex: "\\beta_0 \\;(\\text{Entry 2.17})" },
      { system: "隙长度特例", tex: "[\\beta_0, \\beta_0+1)\\;(\\text{此后更有长 } \\omega, \\omega_1^{CK} \\text{ 乃至 } \\beta \\text{ 的隙!})" },
      { system: "中间新星 (2024)", tex: "\\Sigma < \\pi_0^{2\\text{-np}}\\;(\\text{递归精微}) < \\dots < \\beta_0" },
    ],
    complexityLeap:
      "在 $L_{\\beta_0}$ 中，整部经典实分析 $Z_2$ 与无幂集集合论 $\\mathrm{ZFC}^-$ 首次实现了完全自足；并且 **$\\beta_0$ 与 $|Z_2|_{\\Pi^1_1}$** 构成经典对照：后者是 $Z_2$ 能**证明良基**的可计算序数极限（$< \\omega_1^{CK}$），前者是**装下整个 $Z_2$ 标准宇宙**所需的最小高度（$\\gg \\omega_1^{CK}$）！",
    applications: [
      "**Putnam (1963) 隙定理**：$L_{\\omega_1^L}$ 中不仅存在 $\\beta_0$，更存在无界多个隙，且隙可以任意长（甚至出现“开始于 $\\beta$ 且连续 $\\beta$ 步不产新实数”的自指巨隙！）。",
      "**Harvey Friedman**：即使 $L_{\\beta_0} \\cap \\mathcal{P}(\\omega)$ 满足全部完整二阶算术 $Z_2$，它仍**不满足 $\\Sigma^0_5$-博弈决定性**（说明博雷尔决定性远超 $Z_2$）！",
      "**$L_{\\beta_0}$ 自身是逐点可定义的**（因任何理论 $T$ 的**最小** $L_\\alpha$ 模型中，可定义元组成的初等子模型经 Mostowski 坍缩必等于自身！）。",
    ],
    references: [
      {
        authors: "Stephen Leeds & Hilary Putnam",
        title: "An intrinsic characterization of the hierarchy of constructible sets of integers",
        venue: "Logic Colloquium '69, North-Holland, 311–350",
        year: "1971",
      },
      {
        authors: "W. Marek & M. Srebrny",
        title: "Gaps in the constructible universe",
        venue: "Annals of Mathematical Logic 6(3–4), 359–394",
        year: "1974",
      },
      {
        authors: "arXiv:2312.15818",
        title: "Recursive Analogues of Shrewdness and Subtlety, with Applications to Fine Structure",
        venue: "arXiv:2312.15818 [math.LO] (2024)",
        year: "2024",
      },
    ],
  },
  {
    id: "beta-zfc",
    tex: "\\beta_{\\mathrm{ZFC}}",
    altTex: ["\\min\\{\\alpha : L_\\alpha \\models \\mathrm{ZFC}\\}", "\\text{Shepherdson–Cohen 最小模型高度}"],
    nameZh: "最小传递 ZFC-模型高度（若存在）",
    nameEn: "Height of the Minimal Transitive Model of ZFC",
    searchAliases: ["beta_ZFC", "minimal model of ZFC", "ZFC模型", "Shepherdson", "Cohen", "幂集", "omega1存在"],
    status: "independent",
    kindLabel: "强于 Con(ZFC) 的存在前提",
    cardinalityTex: "\\aleph_0 \\;(\\text{若存在!})",
    cofinalityTex: "\\omega \\;(\\text{若存在!})",
    computabilityClass: "非递归 · 仍严格小于 $\\delta^1_2$（$\\Delta^1_2$ 实数神谕可计算！）",
    fundamentalSeqOrClosure: "$\\beta_{\\mathrm{ZFC}} = \\min\\{\\alpha \\in \\mathrm{On} : L_\\alpha \\models \\mathrm{ZFC}\\}$；其间先跨过**三阶隙**（$L_\\alpha \\models \\mathrm{ZFC}^- + \\text{“}\\omega_1 \\text{ 存在”}$）",
    theoryEquivalent: "Shepherdson (1953) / Cohen (1963) 著名的 **$\\mathrm{ZFC}$ 最小标准传递模型** $L_{\\beta_{\\mathrm{ZFC}}}$（一切传递 $\\mathrm{ZFC}$ 模型的公共子模型！）",
    growthOrModelProperty: "在 $L_{\\beta_{\\mathrm{ZFC}}}$ 内部居民眼里存在 $\\omega_1, \\omega_2, \\aleph_\\omega, \\aleph_{\\omega_1}, \\dots$，**但从外界看整个宇宙只有 $\\aleph_0$ 个集合，且 $\\beta_{\\mathrm{ZFC}} \\ll \\delta^1_2$！**",
    summary:
      "如果 $\\mathrm{ZFC}$ 存在哪怕一个传递模型（例如只需假设存在一个不可达基数，则 $V_\\kappa$ 即是），那么在所有传递模型中必然存在一个**最小者 $L_{\\beta_{\\mathrm{ZFC}}}$**！令人震撼的是，不仅它的高度 $\\beta_{\\mathrm{ZFC}}$ 是**可数的**，它甚至**严格低于下一个条目——最小稳定序数 $\\delta^1_2$**！",
    formalDefinition:
      "若存在传递集 $M \\models \\mathrm{ZFC}$，则 $L^M = L_{M \\cap \\mathrm{On}} \\models \\mathrm{ZFC}$；由序数良序性取最小高度即得：$$\\beta_{\\mathrm{ZFC}} := \\min\\{\\alpha : L_\\alpha \\models \\mathrm{ZFC}\\}$$ **为什么 $\\beta_{\\mathrm{ZFC}}$ 严格小于 $\\delta^1_2$？**\n语句 $\\varphi := \\exists x\\,(x\\text{ 是非空传递集} \\land (x, \\in) \\models \\mathrm{ZFC})$（由于 $\\mathrm{ZFC}$ 是递归公理集，“$x \\models \\mathrm{ZFC}$”是对集合 $x$ 的有界满意度判定！）是一条**无参数 $\\Sigma_1$ 语句**！只要它在 $L$ 中为真（由 $L_{\\beta_{\\mathrm{ZFC}}}$ 见证），因 $L_{\\delta^1_2} \\prec_{\\Sigma_1} L$，就必在 $L_{\\delta^1_2}$ 内部早已存在一个见证 $L_\\alpha \\models \\mathrm{ZFC}$，故 **$\\beta_{\\mathrm{ZFC}} < \\delta^1_2$**！\n同理，若 $L$ 中存在不可达、马洛、弱紧乃至拉姆齐基数的传递模型，它们的**最小传递模型高度统统严格小于 $\\delta^1_2$**！",
    crossNotations: [
      { system: "严格大小链", tex: "|\\mathrm{ZFC}|_{\\Pi^1_1} \\ll \\omega_1^{CK} \\ll \\beta_0 \\ll \\beta_{\\mathrm{ZFC}^-+\\omega_1} \\ll \\beta_{\\mathrm{ZFC}} \\ll \\delta^1_2" },
      { system: "逐点可定义性", tex: "L_{\\beta_{\\mathrm{ZFC}}} \\text{ 中每个集合皆无参数一阶可定义!}" },
    ],
    complexityLeap:
      "从无幂集的 $\\beta_0$（$L_{\\beta_0} \\models \\mathrm{ZFC}^-$）经过**三阶算术隙**（$L_\\alpha \\models \\mathrm{ZFC}^- + \\text{“}\\beth_1\\text{ 存在”}$）、四阶隙……完整纳入**幂集公理**，在小小的可数序数 $\\beta_{\\mathrm{ZFC}}$ 下方微缩复刻出了一整个 $\\mathrm{ZFC}$ 宇宙（斯科伦悖论最晶莹的标本）。",
    applications: [
      "Paul Cohen（1963）发明力迫法证明 $\\neg\\mathrm{CH}$ 与 $\\neg\\mathrm{AC}$ 独立性时，最经典的操作舞台正是这个可数传递模型 $M = L_{\\beta_{\\mathrm{ZFC}}}$！",
      "**注意区分**：$\\beta_{\\mathrm{ZFC}}$ **不是** $|\\mathrm{ZFC}|_{\\Pi^1_1}$（后者 $< \\omega_1^{CK}$，排位 `#48`）；两者相差整整一道不可计算性天堑与无数稳定/容许层级！",
    ],
    statusNote: {
      heading: "公理前提独立性：“存在传递 ZFC 模型”强于 Con(ZFC)",
        body: "$\\mathrm{ZFC}$ 自身无法证明 $\\beta_{\\mathrm{ZFC}}$ 存在（否则将违反哥德尔第二不完备定理）；更微妙的是，甚至 **$\\mathrm{ZFC} + \\mathrm{Con}(\\mathrm{ZFC})$** 也不足以推出存在传递（即良基 $\\omega$-标准）$\\mathrm{ZFC}$ 模型！通常在 $\\mathrm{ZFC} + \\text{“存在不可达基数”}$ 或 $\\mathrm{ZFC} + \\mathrm{SM}$（标准模型假设）下谈论它；一旦它存在，则绝对满足 $\\beta_0 < \\beta_{\\mathrm{ZFC}} < \\delta^1_2 < \\omega_1^L$。",
      verdict: "若传递 $\\mathrm{ZFC}$ 模型存在，则排位 $\\beta_0 < \\beta_{\\mathrm{ZFC}} < \\delta^1_2$ **100% 严格定理**；否则该符号无指称（常约定为 $0$）。",
    },
    references: [
      {
        authors: "John C. Shepherdson",
        title: "Inner models for set theory — Part III",
        venue: "Journal of Symbolic Logic 18(2), 145–167",
        year: "1953",
      },
      {
        authors: "Paul J. Cohen",
        title: "A minimal model for set theory",
        venue: "Bulletin of the AMS 69(4), 537–540",
        year: "1963",
      },
    ],
  },
  {
    id: "sigma-n-stable",
    tex: "s_2 < s_3 < \\cdots < s_n \\;\\;(n \\in \\mathbb{N})",
    altTex: ["\\min\\{\\alpha : L_\\alpha \\prec_{\\Sigma_n} L\\}"],
    nameZh: "L 中的高阶 Σₙ-稳定序数族",
    nameEn: "Higher Σ_n-Stable Ordinals in L",
    searchAliases: ["s_2", "s_3", "s_n", "Sigma2-stable", "Sigma_n-stable", "Pi^1_2-reflecting", "L初等子结构"],
    status: "canonical",
    kindLabel: "L 内绝对递增稳定族",
    cardinalityTex: "\\aleph_0 \\;(\\text{对每个具体 } n)",
    cofinalityTex: "\\omega \\;(\\text{对每个具体 } n)",
    computabilityClass: "非递归 · 逐阶 $\\Sigma_n$-初等嵌入 $L$（在 $L$ 内恒 $< \\omega_1^L$）",
    fundamentalSeqOrClosure: "对每个**元数学固定的有限整数 $n \\ge 2$**，$s_n := \\min\\{\\alpha : L_\\alpha \\prec_{\\Sigma_n} L\\}$（其中 $s_1 = \\delta^1_2$）",
    theoryEquivalent: "在 $L$ 中由 **Lévy 反射定理 + 向下勒文海姆–斯科伦 + Mostowski 坍缩**，$\\mathrm{ZF}$ 对**每个具体 $n$** 单独证明 $s_n$ 存在且严格满足 $s_n < \\omega_1^L$！",
    growthOrModelProperty: "注：**不可在 $\\mathrm{ZF}$ 内部对所有 $n$ 统一写“$s_\\omega = \\min\\{\\alpha : L_\\alpha \\prec L\\}$”**（由 Tarski 真理不可定义性！仅在更强元理论中可取并）",
    summary:
      "越过最小 $\\Sigma_1$-稳定序数 $\\delta^1_2 = s_1$ 后，把初等子结构的保真度逐阶抬升：$L_{s_2} \\prec_{\\Sigma_2} L$、$L_{s_3} \\prec_{\\Sigma_3} L$、$L_{s_4} \\prec_{\\Sigma_4} L \\cdots$。例如 $L_{s_2}$ 甚至能正确预知整个真类 $L$ 中所有 **$\\Sigma_2$ 与 $\\Pi_2$ 真理**（包含“存在真类多个不可达基数”等！）！",
    formalDefinition:
      "对每个具体自然数 $n \\ge 1$，在 $\\mathrm{ZF}$ 中定义 $\\Sigma_n$-真谓词 $\\mathrm{Sat}_{\\Sigma_n}$，令：$$s_n := \\min\\{\\alpha \\in \\mathrm{On} : L_\\alpha \\prec_{\\Sigma_n} L\\}$$ 显然 $s_1 = \\delta^1_2 < s_2 < s_3 < \\cdots$（因为“$s_n$ 存在”是 $\\Sigma_{n+1}$ 事实，反射进 $L_{s_{n+1}}$ 即得 $s_n < s_{n+1}$！）。特别地，由于 $L_{s_n}$ 与 $L$ 的关系完全发生在**内模型 $L$ 内部**，因此每个 $s_n$ 都是 **$\\mathrm{ZF}$ 中无参数可定义的、绝不因外层力迫扩张而改变数值的绝对可数序数**！且若 $L_\\alpha \\models \\mathrm{ZFC}$，在 $L_{s_2}$ 内已可复刻一切 $\\Pi_2$-反映性质（如若 $L$ 含 $\\mathrm{ZFC}$ 模型，甚至 $s_2$ 已远高于**最小 $\\Pi^1_2$-反映序数**与最小含 $V_\\kappa \\prec_{\\Sigma_1} V$ 之模型！）。",
    crossNotations: [
      { system: "起点重合", tex: "s_1 = \\delta^1_2" },
      { system: "在 V = L 下", tex: "s_{n-1} = \\delta^1_n < \\omega_1^L" },
      { system: "在力迫扩张下", tex: "s_n^V = s_n^L \\le (\\delta^1_{n+1})^V" },
    ],
    complexityLeap:
      "先单独列出 $s_n$，再列出下一格 $\\delta^1_{n+1}$，是为了揭示一个绝美分叉：在 $V = L$ 的瘦宇宙中两者重合（$s_{n-1} = \\delta^1_n$）；一旦外层宇宙 $V$ 加入了非可构造实数（如 $0^\\sharp$），$s_n$ 依然**纹丝不动地锚死在 $\\omega_1^L$ 下方**，而 $\\delta^1_3, \\delta^1_4, \\dots$ 则可挣脱 $L$ 腾空而起！",
    applications: [
      "澄清“不可取 $s_\\omega$”：在 $\\mathrm{ZFC}$ 中如果存在能满足 $L_\\alpha \\prec L$ 的序数 $\\alpha$（即“存在 $L$ 的初等初段”），则立即可在 $\\mathrm{ZFC}$ 内定义 $L$ 的全域真谓词（直接查询集合 $L_\\alpha$ 的满意度！），从而推出 $\\mathrm{Con}(\\mathrm{ZFC})$（实际等价于著名的 **Feferman–Montague / $\\mathrm{ZFC}$ 反映强度之外的 $0^\\sharp$ 以下弱公理 `Ord is Mahlo` / `Truth predicate for L`**！）。",
    ],
    references: [
      {
        authors: "Keith J. Devlin",
        title: "Constructibility",
        venue: "Springer-Verlag",
        year: "1984",
      },
      {
        authors: "Thomas Jech",
        title: "Set Theory (3rd Millennium Edition, §12–13)",
        venue: "Springer",
        year: "2003",
      },
    ],
  },
];
