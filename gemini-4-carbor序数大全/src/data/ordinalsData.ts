import { ORDINAL_IMAGERY } from "./ordinalsImagery";
import { ORDINALS_LOWER } from "./ordinalsLower";
import { ORDINALS_NEW_RUNGS } from "./ordinalsNewRungs";
import { ORDINALS_UPPER } from "./ordinalsUpper";
import {
  EPISTEMIC_META,
  EpistemicStatus,
  HorizonMarker,
  OrdinalEntry,
  OrderRelation,
  RawOrdinalEntry,
  RELATION_META,
  StructuralZone,
  ZONE_LABEL,
} from "./ordinalsTypes";

export { EPISTEMIC_META, RELATION_META, ZONE_LABEL };
export type { EpistemicStatus, HorizonMarker, OrdinalEntry, OrderRelation, StructuralZone };

interface SpineSlot {
  id: string;
  zone: StructuralZone;
  tierTag: string;
  relToNext?: OrderRelation;
  relNote?: string;
  horizonBefore?: HorizonMarker;
  landmarkTex?: string;
}

/**
 * Single authoritative complexity ordering from ω (#01) strictly up to ω₁ (#67).
 * Every epistemic category (canonical, frontier, ambiguous, conjectural, independent)
 * is merged directly into this ONE unbroken mathematical sequence.
 */
const MASTER_SPINE: SpineSlot[] = [
  // ---- Arithmetic & Epsilon Tower ----
  { id: "omega", zone: "arith", tierTag: "初等算术", relToNext: "<", relNote: "尾部 +1，产生最大元（1+ω=ω ≠ ω+1）", landmarkTex: "\\omega" },
  { id: "omega-plus-1", zone: "arith", tierTag: "初等算术", relToNext: "<", relNote: "反复有限次后继 +1" },
  { id: "omega-plus-n", zone: "arith", tierTag: "初等算术", relToNext: "<", relNote: "对有限偏移 n 取极限" },
  { id: "omega-2", zone: "arith", tierTag: "初等算术", relToNext: "<", relNote: "继续串联更多份 ω" },
  { id: "omega-n", zone: "arith", tierTag: "初等算术", relToNext: "<", relNote: "对倍数 n 取极限（二阶聚点）" },
  { id: "omega-sq", zone: "arith", tierTag: "初等算术", relToNext: "<", relNote: "有限维字典序升幂", landmarkTex: "\\omega^2" },
  { id: "omega-pow-n", zone: "arith", tierTag: "初等算术", relToNext: "<<", relNote: "对维度 n 取极限，首次乘法封闭" },
  { id: "omega-omega", zone: "arith", tierTag: "乘法主序数", relToNext: "<", relNote: "指数从 ω 推进至 ω²", landmarkTex: "\\omega^\\omega" },
  { id: "omega-omega-sq", zone: "arith", tierTag: "乘法主序数", relToNext: "<", relNote: "指数推进至 ω^ω 及 k 层幂塔" },
  { id: "omega-tower-3", zone: "arith", tierTag: "指数幂塔", relToNext: "<<", relNote: "对幂塔高度 k 取极限，首个 ω^α=α 不动点" },
  { id: "epsilon-0", zone: "arith", tierTag: "指数不动点", relToNext: "<", relNote: "以 ε₀+1 重启 ω-幂塔", landmarkTex: "\\varepsilon_0" },
  { id: "epsilon-1", zone: "arith", tierTag: "指数不动点", relToNext: "<", relNote: "下标推进至极限 ω" },
  { id: "epsilon-omega", zone: "arith", tierTag: "指数不动点", relToNext: "<", relNote: "将 ε₀ 自身嵌入下标" },
  { id: "epsilon-eps0", zone: "arith", tierTag: "指数不动点", relToNext: "<<", relNote: "无限套嵌 ε_{ε_{ε_…}}，二阶求导" },

  // ---- Veblen Fixed-Point Hierarchy ----
  { id: "zeta-0", zone: "veblen", tierTag: "二元维布伦", relToNext: "<", relNote: "推进 φ(2, α) 的第二下标", landmarkTex: "\\zeta_0" },
  { id: "zeta-higher", zone: "veblen", tierTag: "二元维布伦", relToNext: "<<", relNote: "无限套嵌 ζ_{ζ_{ζ_…}}，三阶求导" },
  { id: "eta-0", zone: "veblen", tierTag: "二元维布伦", relToNext: "<", relNote: "求导阶数 n → ω（共同不动点）" },
  { id: "phi-omega-0", zone: "veblen", tierTag: "二元维布伦", relToNext: "<", relNote: "求导阶数推进至 ε₀" },
  { id: "phi-eps0-0", zone: "veblen", tierTag: "二元维布伦", relToNext: "<<", relNote: "对第一变元对角化：φ(Γ₀,0)=Γ₀" },
  { id: "gamma-0", zone: "veblen", tierTag: "强临界 / 元直谓", relToNext: "<", relNote: "枚举后续强临界序数 Γ_α", landmarkTex: "\\Gamma_0" },
  { id: "gamma-eps0", zone: "veblen", tierTag: "强临界 / 元直谓", relToNext: "<<", relNote: "无限套嵌 Γ_{Γ_{Γ_…}}" },
  { id: "phi-1-1-0", zone: "veblen", tierTag: "三元维布伦", relToNext: "<<", relNote: "三元第一变元对角化至四元起点" },
  { id: "ackermann", zone: "veblen", tierTag: "多元维布伦", relToNext: "<<", relNote: "变元个数 4 → 任意有限 k" },
  { id: "svo", zone: "veblen", tierTag: "超限维布伦", relToNext: "<", relNote: "位置索引 ω → ω+1（加有限着色）", landmarkTex: "\\mathrm{SVO}" },
  { id: "labelled-kruskal", zone: "veblen", tierTag: "超限维布伦", relToNext: "<<", relNote: "位置索引自身无限自举套嵌" },
  { id: "lvo", zone: "veblen", tierTag: "超限维布伦", relToNext: "<<", relNote: "跨出纯维布伦，坍缩完整 Ω-幂塔 ε_{Ω+1}", landmarkTex: "\\mathrm{LVO}" },

  // ---- Threshold A: Impredicative Collapsing ----
  {
    id: "bho",
    zone: "ocf",
    tierTag: "单基数坍缩",
    relToNext: "<<",
    relNote: "引入第二基数 Ω₂ 打破 ε_{Ω+1} 停滞",
    landmarkTex: "\\mathrm{BHO}",
    horizonBefore: {
      id: "hz-ocf",
      code: "门槛 A · 非直谓坍缩",
      label: "由此起借用不可数基数 Ω 坍缩命名可数序数（输出仍严格 < ω₁ᶜᴷ，记法不再唯一）",
      tex: "\\psi_0(\\alpha) = \\min(\\Omega \\setminus C_0(\\alpha))",
      note: "自下而上的维布伦枚举到此让位于自上而下的序数坍缩函数（OCF）。",
      tone: "teal",
    },
  },
  { id: "id2", zone: "ocf", tierTag: "多基数坍缩", relToNext: "<<", relNote: "基数个数 2, 3, 4, … → ω" },
  { id: "bo", zone: "ocf", tierTag: "多基数坍缩", relToNext: "<", relNote: "集合归纳 → 完整二阶归纳 (×ε₀)", landmarkTex: "\\mathrm{BO}" },
  { id: "pi11-ca-full", zone: "ocf", tierTag: "多基数坍缩", relToNext: "<<", relNote: "加入条棒归纳 BI，叠出 Ω_ω 幂塔" },
  { id: "tfbo", zone: "ocf", tierTag: "多基数坍缩", relToNext: "<", relNote: "下标突破 ω，进入超限 Ω_ν", landmarkTex: "\\mathrm{TFBO}" },
  { id: "id-transfinite", zone: "ocf", tierTag: "超限下标坍缩", relToNext: "<<", relNote: "对下标 α ↦ Ω_α 取首个不动点 Φ₁(0)" },
  { id: "ebo", zone: "ocf", tierTag: "阿列夫不动点坍缩", relToNext: "<", relNote: "FRS (1987)：完整 GMT 严格强于 Π¹₁-TR₀", landmarkTex: "\\mathrm{EBO}" },
  { id: "gmt", zone: "ocf", tierTag: "组合区间", relToNext: "<?", relNote: "区间未钉死：已知 > |Π¹₁-TR₀| 且 < |Π¹₂-CA₀|，是否 < ψ_Ω(I) 开放" },

  // ---- High-Order Proof-Theoretic Ordinals (still ALL computable < ω₁ᶜᴷ) ----
  { id: "psi-inaccessible", zone: "high-pto", tierTag: "不可达坍缩", relToNext: "<<", relNote: "在首个弱不可达基数 I 上叠幂塔 ε_{I+1}" },
  { id: "kpi", zone: "high-pto", tierTag: "不可达坍缩", relToNext: "<<", relNote: "迭代 I₂, I_ω 至超不可达 I(κ,0)", landmarkTex: "|\\mathrm{KPi}|" },
  { id: "hyper-inaccessible", zone: "high-pto", tierTag: "超不可达坍缩", relToNext: "<<", relNote: "跃迁至首个弱马洛基数 M（正则驻集）" },
  { id: "kpm", zone: "high-pto", tierTag: "马洛坍缩", relToNext: "<<", relNote: "迭代 α-马洛、超马洛、极大马洛", landmarkTex: "|\\mathrm{KPM}|" },
  { id: "hyper-mahlo", zone: "high-pto", tierTag: "超马洛坍缩", relToNext: "<<", relNote: "跃迁至弱紧（Π¹₁-不可描述）基数 K" },
  { id: "kp-pi3", zone: "high-pto", tierTag: "弱紧反映坍缩", relToNext: "<<", relNote: "Π₃-反映 → 任意有限 Π_N-反映", landmarkTex: "\\Psi_\\Omega^{\\varepsilon_{K+1}}" },
  { id: "kp-pin", zone: "high-pto", tierTag: "一阶反映坍缩", relToNext: "<<", relNote: "一阶反映 → 向上 Σ₁-稳定性（单稳定 S）" },
  { id: "single-stable", zone: "high-pto", tierTag: "稳定性坍缩", relToNext: "<<", relNote: "无参数 Π¹⁻₂-CA → 带任意参数 Π¹₂-CA₀" },
  { id: "pi12-ca0", zone: "high-pto", tierTag: "机敏基数坍缩", relToNext: "<<", relNote: "Σ₁-分离 → Π₁-收集（推出 Σ₁-分离！）", landmarkTex: "|\\Pi^1_2\\text{-CA}_0|" },
  { id: "pi1-collection", zone: "high-pto", tierTag: "Π₁-收集坍缩", relToNext: "<<", relNote: "N=1 → Π¹₃-CA₀ 及任意有限 N 之 Π_N-收集", landmarkTex: "\\mathrm{Arai\\,'25}" },
  { id: "pi-n-collection", zone: "high-pto", tierTag: "高阶解析 / Π_N", relToNext: "<<", relNote: "对一切有限 N 取上确界，合拢完整 Z₂" },
  { id: "z2", zone: "high-pto", tierTag: "完整二阶算术", relToNext: "conj<", relNote: "猜想关系：TON 下界与高阶良基性均未证", landmarkTex: "|Z_2|" },
  { id: "taranovsky", zone: "high-pto", tierTag: "猜想记法 TON", relToNext: "conj<", relNote: "猜想对照：Taranovsky 预期变体甚至可探更高" },
  { id: "pto-zfc", zone: "high-pto", tierTag: "集合论 PTO", relToNext: "<<", relNote: "加入不可达、可测、伍丁、超紧、I₀ 公理", landmarkTex: "|\\mathrm{ZFC}|" },
  { id: "zfc-large-cardinals", zone: "high-pto", tierTag: "大基数理论 PTO", relToNext: "<<", relNote: "Σ¹₁-有界性：一切可靠理论全锁死于 ω₁ᶜᴷ 下方！" },

  // ---- Threshold B: The Church-Kleene Computability Cliff ----
  {
    id: "church-kleene",
    zone: "nonrec",
    tierTag: "首个非递归 / 容许",
    relToNext: "<<",
    relNote: "超跳跃（克莱尼 O 神谕）推进至 ω₂ᶜᴷ, …, ω_ωᶜᴷ",
    landmarkTex: "\\omega_1^{CK}",
    horizonBefore: {
      id: "hz-ck",
      code: "门槛 B · ω₁ᶜᴷ 可计算性绝壁",
      label: "由此起不再存在任何图灵机良序编码（进入非递归域，但基数依然是 ℵ₀！）",
      tex: "\\forall T\\,(\\text{r.e., }\\Pi^1_1\\text{-sound}) \\implies |T|_{\\Pi^1_1} < \\omega_1^{CK}",
      note: "#01–#49 全部可计算；#50–#66 不可计算但仍可数（cf = ω）。",
      tone: "rose",
    },
  },
  { id: "iterated-ck", zone: "nonrec", tierTag: "迭代容许", relToNext: "<<", relNote: "ω_ωᶜᴷ 本身非容许；首个容许极限即 ι₀" },
  { id: "rec-inacc-mahlo", zone: "nonrec", tierTag: "递归不可达", relToNext: "<<", relNote: "跨越一切递归超不可达，抵递归驻性 ρ₀", landmarkTex: "\\iota_0" },
  { id: "rho-0", zone: "nonrec", tierTag: "递归马洛", relToNext: "<<", relNote: "跨越递归超马洛，抵 Π₃-反映（递归弱紧）", landmarkTex: "\\rho_0" },
  { id: "rec-wc", zone: "nonrec", tierTag: "Π₃-反映", relToNext: "<<", relNote: "Π₄, Π₅, … → 全一阶反映 Π_ω = (+1)-稳定", landmarkTex: "\\kappa^{\\Pi_3}" },
  { id: "kappa-pi-omega", zone: "nonrec", tierTag: "全一阶反映", relToNext: "<<", relNote: "(+1)-稳定延伸至 (+)-稳定（二阶 Π¹₁-反映）" },
  { id: "kappa-plus-stable", zone: "nonrec", tierTag: "二阶 Π¹₁-反映", relToNext: "<<", relNote: "α-稳定序数无界化 → 首个不可 Σ₁-投影点" },
  { id: "nonprojectible", zone: "nonrec", tierTag: "L 精细结构", relToNext: "<<", relNote: "L 满足 Σ₁-分离 → 满足 Π₁-收集（Σ₂-容许）", landmarkTex: "\\pi_0^{\\mathrm{np}}" },
  { id: "sigma2-adm", zone: "nonrec", tierTag: "Σ₂-容许", relToNext: "<<", relNote: "因 ζ Σ₂-容许且 L_λ ≺₁ L_ζ ≺₂ L_Σ，反映得 σ₂ < λ！" },
  { id: "ittm", zone: "nonrec", tierTag: "超图灵 ITTM", relToNext: "<<", relNote: "L_{β₀} ⊨ ZFC⁻ 内存在 Σ₂-重复快照，故 Σ < β₀", landmarkTex: "\\lambda,\\zeta,\\Sigma" },
  { id: "beta-0", zone: "nonrec", tierTag: "首个 L-隙 / Z₂ 模型", relToNext: "<<", relNote: "补入幂集公理（假设存在传递 ZFC 模型）", landmarkTex: "\\beta_0" },
  { id: "beta-zfc", zone: "nonrec", tierTag: "ZFC 最小传递模型", relToNext: "<<", relNote: "“∃传递 M ⊨ ZFC”为真 Σ₁ 句，反映入 L_{δ¹₂}！" },
  { id: "delta12", zone: "nonrec", tierTag: "最小稳定序数", relToNext: "<<", relNote: "Σ₁-初等嵌入 L → Σ₂, Σ₃, …-初等嵌入 L", landmarkTex: "\\delta^1_2" },

  // ---- Threshold C: Breakdown of Shoenfield Absoluteness ----
  {
    id: "sigma-n-stable",
    zone: "meta",
    tierTag: "L 内 Σₙ-稳定",
    relToNext: "<=",
    relNote: "V=L 下 δ¹ₙ = s_{n−1}；外层含非可构造实数时可更强",
    horizonBefore: {
      id: "hz-abs",
      code: "门槛 C · 绝对性边界",
      label: "越过 δ¹₂ 后 Shoenfield 绝对性失效，部分序数的相对排位随集合论模型（V=L / 力迫 / 0♯）改变",
      tex: "(\\delta^1_2)^L = (\\delta^1_2)^V, \\quad \\text{但 } \\delta^1_3 \\stackrel{?}{\\lessgtr} \\omega_1^L",
      note: "sₙ 仍绝对锚死在 ω₁ᴸ 之下，而 δ¹ₙ 与 ω₁ᴸ 间顺序独立于 ZFC。",
      tone: "amber",
    },
  },
  { id: "delta13", zone: "meta", tierTag: "轻体射影序数", relToNext: "<", relNote: "二阶算术可定义 → 任意固定 Σₙ^V 集合论可定义", landmarkTex: "\\delta^1_3" },
  { id: "definable-sup", zone: "meta", tierTag: "可定义陷阱纠偏", relToNext: "<?", relNote: "ω₁ᴸ 无参数 Δ₂-可定义，但在 V=L / 逐点可定义模型中情形迥异" },
  { id: "omega1-l", zone: "meta", tierTag: "内模型赝不可数", relToNext: "<=", relNote: "V=L 取等号；Levy 坍缩或 0♯ 存在时严格 < ω₁", landmarkTex: "\\omega_1^L" },

  // ---- Threshold D: First Uncountable Cardinal ----
  {
    id: "omega-1",
    zone: "meta",
    tierTag: "不可数起点 · ℵ₁",
    landmarkTex: "\\omega_1",
    horizonBefore: {
      id: "hz-w1",
      code: "门槛 D · 不可数悬崖 (ℵ₀ → ℵ₁)",
      label: "前 66 级全在阿列夫零之内；此处基数发生整段旅程唯一一次真正跃升！",
      tex: "|\\alpha| = \\aleph_0 \\;(\\forall \\alpha < \\omega_1) \\;\\longrightarrow\\; |\\omega_1| = \\aleph_1",
      note: "在可数选择公理 AC_ω 下 cf(ω₁) = ω₁，一切可数序列永不可及。",
      tone: "indigo",
    },
  },
];

const RAW_POOL = new Map<string, RawOrdinalEntry>();
for (const entry of [...ORDINALS_LOWER, ...ORDINALS_UPPER, ...ORDINALS_NEW_RUNGS]) {
  RAW_POOL.set(entry.id, entry);
}

export const ALL_ORDINALS: OrdinalEntry[] = MASTER_SPINE.map((slot, index) => {
  const raw = RAW_POOL.get(slot.id);
  if (!raw) {
    throw new Error(`Missing ordinal definition for spine id: ${slot.id}`);
  }
  const imagery = ORDINAL_IMAGERY[slot.id];
  if (!imagery) {
    throw new Error(`Missing literary imagery for spine id: ${slot.id}`);
  }
  return {
    ...raw,
    rank: index + 1,
    zone: slot.zone,
    tierTag: slot.tierTag,
    imagery,
    relToNext: slot.relToNext,
    relNote: slot.relNote,
    horizonBefore: slot.horizonBefore,
    landmarkTex: slot.landmarkTex,
  };
});

export const HORIZON_MARKERS: Array<{ rank: number; marker: HorizonMarker }> = ALL_ORDINALS
  .filter((o) => o.horizonBefore)
  .map((o) => ({ rank: o.rank, marker: o.horizonBefore! }));

export interface PairComparisonResult {
  left: OrdinalEntry;
  right: OrdinalEntry;
  relationTex: string;
  relationLabel: string;
  tone: "canonical" | "leap" | "warn" | "conj";
  rankDiff: number;
  horizonsCrossed: HorizonMarker[];
  explanation: string;
}

const FAMOUS_PAIR_NOTES: Record<
  string,
  { relTex?: string; label?: string; tone?: PairComparisonResult["tone"]; text: string }
> = {
  "omega|omega-plus-1": {
    relTex: "<",
    text: "序数加法**不满足交换律**：$1+\\omega=\\omega$，但 $\\omega+1$ 在全体自然数之后追加了最大元，破坏序同构，故 $\\omega < \\omega+1$（尽管基数同为 $\\aleph_0$）。",
  },
  "omega-omega|epsilon-0": {
    relTex: "\\ll",
    text: "$\\omega^\\omega$ 是 $\\mathrm{PRA} / \\mathrm{RCA}_0$ 的上限（$2$ 层幂塔）；$\\varepsilon_0$ 是**所有有限层幂塔** $\\omega \\uparrow\\uparrow k$ 的极限，也是 $\\mathrm{PA} / \\mathrm{ACA}_0$ 的上限。",
  },
  "zeta-0|phi-omega-0": {
    relTex: "\\ll",
    text: "易错点澄清：$\\mathrm{ACA}_0^+$ 的证明论序数是 **$\\zeta_0 = \\varphi(2,0)$**（Marcone–Montalbán 2011），严格小于有限阶维布伦极限 **$\\varphi(\\omega,0) = |\\mathrm{RA}_{<\\omega}|$**。",
  },
  "svo|labelled-kruskal": {
    relTex: "<",
    text: "无标记 Kruskal 树定理对应 **$\\mathrm{SVO} = \\theta(\\Omega^\\omega)$**；允许任意有限种颜色着色（著名 `TREE(n)` 所在舞台）对应 **$\\theta(\\Omega^{\\omega+1})$**，仅将位置坐标推进 $1$ 格。",
  },
  "labelled-kruskal|bho": {
    relTex: "\\ll",
    text: "流行科普常把 `TREE(3)` 夸大成 $\\mathrm{BHO}$ 级别；实际上整个有限着色树定理 $\\theta(\\Omega^{\\omega+1})$ 甚至远小于大维布伦序数 $\\mathrm{LVO} = \\theta(\\Omega^\\Omega)$，更远小于 **$\\mathrm{BHO} = \\psi_0(\\varepsilon_{\\Omega+1})$**！",
  },
  "bo|tfbo": {
    relTex: "\\ll",
    text: "三连台阶别混用：$\\mathrm{BO} = \\psi_0(\\Omega_\\omega) = |\\Pi^1_1\\text{-CA}_0|$（集合归纳）$< \\psi_0(\\Omega_\\omega\\cdot\\varepsilon_0) = |\\Pi^1_1\\text{-CA}|$（全归纳）$< \\mathrm{TFBO} = \\psi_0(\\varepsilon_{\\Omega_\\omega+1}) = |\\Pi^1_1\\text{-CA}+\\mathrm{BI}|$（条棒归纳）。",
  },
  "ebo|kpi": {
    relTex: "\\ll",
    text: "高频误区纠正！**$\\mathrm{EBO} = \\psi_0(\\Omega_{\\Omega_\\cdot}) = \\psi_0(\\Phi_1(0)) = |\\Pi^1_1\\text{-TR}_0|$** 坍缩的只是**奇异**阿列夫不动点 $\\Phi_1(0)$（$\\mathrm{cf}=\\omega$）；而 **$|\\mathrm{KPi}| = \\psi_\\Omega(\\varepsilon_{I+1})$** 坍缩的是第一个**正则**不可达基数 $I$ 之幂塔，中间还隔着整条基数维布伦层级 $\\Phi_\\alpha$！",
  },
  "ebo|gmt": {
    relTex: "<",
    text: "Friedman–Robertson–Seymour (1987) 证明完整的罗伯逊–西摩图子式定理不可在 $\\Pi^1_1\\text{-TR}_0$ 中证明，故 **$\\mathrm{EBO} = |\\Pi^1_1\\text{-TR}_0| < |\\mathrm{GMT}|_{\\Pi^1_1}$**。",
  },
  "gmt|kpi": {
    relTex: "\\overset{?}{\\lessgtr}",
    label: "相对排位未最终钉死（开放）",
    tone: "warn",
    text: "已知 $|\\mathrm{GMT}|_{\\Pi^1_1} > |\\Pi^1_1\\text{-TR}_0|$，且 Krombholz–Rathjen (2019, `arXiv:1907.00412`) 首次给出了显式上界，但完整 GMT 的**精确单一序数闭式**是否严格低于 $|\\mathrm{KPi}|$ 仍需紧界收拢。",
  },
  "pi12-ca0|pi1-collection": {
    relTex: "\\ll",
    text: "直觉反转！在 $\\mathrm{KP}\\omega$ 上，**$\\Pi_1$-收集（$\\Sigma_2$-收集）结合 $\\Delta_0$-分离可直接推出完整 $\\Sigma_1$-分离**！因此 $|\\mathrm{KP}\\omega+\\Pi_1\\text{-Collection}| = |\\Delta^1_3\\text{-CA}+\\mathrm{BI}|$ **严格大于** $|\\Pi^1_2\\text{-CA}_0| = |\\mathrm{KP}\\omega+\\Sigma_1\\text{-Sep}|$。",
  },
  "z2|taranovsky": {
    relTex: "<_{\\mathrm{conj}}",
    label: "猜想序关系（未证！）",
    tone: "conj",
    text: "Taranovsky (`arXiv:1610.04633`) **猜想**其高阶记法系统 $C(\\Omega_\\omega,0)$ 及变体威力可达甚至超越 $Z_2$，但**下界与高阶良基性均未证明**（且带穿透变体 MP 已于 2023 年被证非良基！）。同时 Arai (2025) 宣称 $|Z_2| = \\psi_\\Omega(I_\\omega)$ 亦待独立审定。",
  },
  "pto-zfc|church-kleene": {
    relTex: "\\ll",
    text: "全图谱最震撼定理之一：只要 $\\mathrm{ZFC}$ 是 $\\Pi^1_1$-可靠的，由 **$\\Sigma^1_1$-有界性定理**，$|\\mathrm{ZFC}|_{\\Pi^1_1}$ 是**递归可枚举的真良序之上确界**，因此它**本身就是可计算序数，严格小于 $\\omega_1^{CK}$**！",
  },
  "pto-zfc|beta-zfc": {
    relTex: "\\ll",
    text: "切勿混为一谈！**$|\\mathrm{ZFC}|_{\\Pi^1_1}$**（`#48`）是 $\\mathrm{ZFC}$ 能证明良基的可计算良序上限（$< \\omega_1^{CK}$）；**$\\beta_{\\mathrm{ZFC}}$**（`#61`）是**装下整个 $\\mathrm{ZFC}$ 传递模型 $L_\\alpha$** 的最小高度（$\\gg \\omega_1^{CK}$，且需假设传递模型存在）。",
  },
  "kpi|rec-inacc-mahlo": {
    relTex: "\\ll",
    text: "同理对比：$\\psi_\\Omega(\\varepsilon_{I+1}) = |\\mathrm{KPi}|$（`#36`）是 $\\mathrm{KPi}$ 的**证明论序数（可计算，$< \\omega_1^{CK}$）**；$\\iota_0$（`#52`）是让 $L_{\\iota_0} \\models \\mathrm{KPi}$ 的**最小传递模型高度（非递归，$\\gg \\omega_1^{CK}$）**。",
  },
  "rec-wc|sigma2-adm": {
    relTex: "\\ll",
    text: "术语陷阱！$\\kappa^{\\Pi_3}$（`#54`）在 Feferman 旧文献中偶称 *2-admissible*，实际只是 $\\Pi_3$-反映序数；而真正的 **$\\Sigma_2$-容许序数 $\\sigma_2^{\\mathrm{adm}}$**（`#58`）蕴含 $\\Sigma_1$-分离，遥遥领先于 $\\kappa^{\\Pi_\\omega}$、$\\kappa^{(^+)}$ 与非投影序数 $\\pi_0^{\\mathrm{np}}$！",
  },
  "nonprojectible|sigma2-adm": {
    relTex: "\\ll",
    text: "$\\pi_0^{\\mathrm{np}}$ 仅要求 $L_\\alpha \\models \\mathrm{KP}\\omega + \\Sigma_1\\text{-Sep}$（$\\Pi_2$-反映于 $\\alpha$-稳定序数）；$\\sigma_2^{\\mathrm{adm}}$ 要求 $L_\\alpha \\models \\mathrm{KP}\\omega + \\Pi_1\\text{-Col}$（$\\Pi_3$-反映于 $\\alpha$-稳定序数），且自动推出 $\\Sigma_1$-分离，故严格更大（Madore 2017）。",
  },
  "sigma2-adm|ittm": {
    relTex: "\\ll",
    text: "三行神证：由 Welch 定理 $L_\\lambda \\prec_{\\Sigma_1} L_\\zeta \\prec_{\\Sigma_2} L_\\Sigma$ 且 $\\zeta$ 是 $\\Sigma_2$-容许的。故 $\\Sigma_1$ 语句“$\\exists \\alpha\\,(L_\\alpha \\models \\Sigma_2\\text{-adm})$”在 $L_\\Sigma$ 中成立（$\\zeta$ 见证），依次反映入 $L_\\zeta$ 与 $L_\\lambda$，立得 $\\sigma_2^{\\mathrm{adm}} < \\lambda < \\zeta < \\Sigma$！",
  },
  "ittm|beta-0": {
    relTex: "\\ll",
    text: "因 $L_{\\beta_0} \\models \\mathrm{ZFC}^-$，由 Lévy 反射存在 $\\gamma_1 < \\gamma_2 < \\beta_0$ 满足 $L_{\\gamma_1} \\prec_{\\Sigma_2} L_{\\gamma_2}$。任何 ITTM 运行至 $\\gamma_2$ 时必重演 $\\gamma_1$ 的纸带快照并死循环，故全部意外可写序数 $\\Sigma < \\beta_0$！",
  },
  "beta-zfc|delta12": {
    relTex: "\\ll",
    text: "假设存在传递 $\\mathrm{ZFC}$ 模型，则“$\\exists x\\,(x\\text{ 传递} \\land x \\models \\mathrm{ZFC})$”是 $L$ 中为真的无参数 **$\\Sigma_1$ 语句**。因为 $L_{\\delta^1_2} \\prec_{\\Sigma_1} L$，见证必然早已出现在 $L_{\\delta^1_2}$ 内部，故 $\\beta_{\\mathrm{ZFC}} < \\delta^1_2$！",
  },
  "delta13|omega1-l": {
    relTex: "\\overset{?}{\\lessgtr}",
    label: "相对顺序独立于 ZFC！",
    tone: "warn",
    text: "在 **$V = L$** 下，$\\delta^1_3 = s_2 < \\omega_1^L$；但在存在最小 $\\Delta^1_3$ 坍缩实数（Abraham; Kanovei–Lyubetsky 2019）或强假设如 $0^\\sharp$ 的模型中，**$\\omega_1^L$ 可被 $\\Delta^1_3$ 压扁，导致 $\\omega_1^L < \\delta^1_3$**！",
  },
  "omega1-l|omega-1": {
    relTex: "\\le",
    label: "≤（是否相等独立于 ZFC）",
    tone: "warn",
    text: "因 $L \\subseteq V$，恒有 $\\omega_1^L \\le \\omega_1$。在 **$V = L$** 下两者**相等**（$|\\omega_1^L| = \\aleph_1$）；在 **Levy 坍缩** $L[G]$ 或存在 **$0^\\sharp$**（如可测基数）的宇宙中，**$\\omega_1^L < \\omega_1$ 退化为可数序数**！",
  },
};

export function compareOrdinalsPair(a: OrdinalEntry, b: OrdinalEntry): PairComparisonResult {
  if (a.id === b.id) {
    return {
      left: a,
      right: b,
      relationTex: "=",
      relationLabel: "同一排位条目",
      tone: "canonical",
      rankDiff: 0,
      horizonsCrossed: [],
      explanation: `两者均为第 **#${String(a.rank).padStart(2, "0")}** 级 **${a.nameZh}**。请选择另一序数进行跨阶对比。`,
    };
  }

  const swapped = a.rank > b.rank;
  const lo = swapped ? b : a;
  const hi = swapped ? a : b;
  const key = `${lo.id}|${hi.id}`;
  const famous = FAMOUS_PAIR_NOTES[key];

  const slice = ALL_ORDINALS.slice(lo.rank - 1, hi.rank - 1);
  const horizonsCrossed = ALL_ORDINALS.slice(lo.rank, hi.rank)
    .filter((o) => o.horizonBefore)
    .map((o) => o.horizonBefore!);

  const hasConj = slice.some((s) => s.relToNext === "conj<");
  const hasUncertain = slice.some((s) => s.relToNext === "<?");
  const allLe = slice.every((s) => s.relToNext === "<=");
  const hasLeap = slice.some((s) => s.relToNext === "<<") || hi.rank - lo.rank >= 3;

  // Notice: if crossing a proven major absolute wall (like ω₁ᶜᴷ) or non-adjacent proven gap (like GMT vs KPM? GMT < |Π¹₂-CA₀|), resolve exactness!
  const involvesUncertainEndpoint =
    (lo.id === "gmt" && hi.rank < ALL_ORDINALS.find((x) => x.id === "pi12-ca0")!.rank) ||
    (lo.id === "taranovsky" || hi.id === "taranovsky") ||
    (lo.id === "delta13" && (hi.id === "definable-sup" || hi.id === "omega1-l")) ||
    (lo.id === "definable-sup" && hi.id === "omega1-l");

  const invertTex = (tex: string): string => {
    if (!swapped) return tex;
    return tex
      .replace(/\\lessgtr\b/g, "__LG__")
      .replace(/\\ll\b/g, "__GG__")
      .replace(/\\le\b/g, "__GE__")
      .replace("\\overset{?}{<}", "__QGT__")
      .replace("<_{\\mathrm{conj}}", "__CGT__")
      .replace(/</g, ">")
      .replace(/__LG__/g, "\\lessgtr")
      .replace(/__GG__/g, "\\gg")
      .replace(/__GE__/g, "\\ge")
      .replace("__QGT__", "\\overset{?}{>}")
      .replace("__CGT__", ">_{\\mathrm{conj}}");
  };

  if (famous) {
    const baseTex = famous.relTex ?? (hasLeap ? "\\ll" : "<");
    return {
      left: a,
      right: b,
      relationTex: invertTex(baseTex),
      relationLabel:
        famous.label ??
        (swapped ? `严格大于（高 ${hi.rank - lo.rank} 级）` : `严格小于（低 ${hi.rank - lo.rank} 级）`),
      tone: famous.tone ?? (baseTex.includes("ll") ? "leap" : "canonical"),
      rankDiff: hi.rank - lo.rank,
      horizonsCrossed,
      explanation: famous.text,
    };
  }

  // Taranovsky vs non-recursive (>= ω₁ᶜᴷ): IF well-founded, it IS strictly < ω₁ᶜᴷ!
  const ckRank = ALL_ORDINALS.find((x) => x.id === "church-kleene")!.rank;
  if (lo.id === "taranovsky" && hi.rank >= ckRank) {
    return {
      left: a,
      right: b,
      relationTex: invertTex("<_{\\mathrm{wf}}"),
      relationLabel: "若良基则严格小于 ω₁ᶜᴷ 及以上",
      tone: "conj",
      rankDiff: hi.rank - lo.rank,
      horizonsCrossed,
      explanation:
        "Taranovsky 记法系统 $C(\\Omega_\\omega,0)$ 的比较关系是**原始递归可计算的**。只要它确实良基（无无穷降链），其序型就必然是**递归序数**，严格小于 $\\omega_1^{CK}$ 从而远小于 " +
        hi.nameZh +
        "。",
    };
  }

  let baseTex = hasLeap ? "\\ll" : "<";
  let relationLabel = swapped
    ? `严格${hasLeap ? "远" : ""}大于（领先 ${hi.rank - lo.rank} 级）`
    : `严格${hasLeap ? "远" : ""}小于（落后 ${hi.rank - lo.rank} 级）`;
  let tone: PairComparisonResult["tone"] = hasLeap ? "leap" : "canonical";

  if (allLe) {
    baseTex = "\\le";
    relationLabel = swapped ? "大于或等于（公理/模型依赖）" : "小于或等于（公理/模型依赖）";
    tone = "warn";
  } else if (involvesUncertainEndpoint && hasConj) {
    baseTex = "<_{\\mathrm{conj}}";
    relationLabel = "猜想序关系（待证）";
    tone = "conj";
  } else if (involvesUncertainEndpoint && hasUncertain) {
    baseTex = "\\overset{?}{\\lessgtr}";
    relationLabel = "预期排位（模型依赖或区间未钉死）";
    tone = "warn";
  }

  const singleStepNote =
    hi.rank - lo.rank === 1 && lo.relNote
      ? `相邻直接跃迁：${lo.relNote}。`
      : `在单一复杂度主链中，**${lo.nameZh}**（#${String(lo.rank).padStart(2, "0")}，${lo.tierTag}）经由 **${hi.rank - lo.rank - 1}** 个中间层级攀升至 **${hi.nameZh}**（#${String(hi.rank).padStart(2, "0")}，${hi.tierTag}）。`;

  const barrierText =
    horizonsCrossed.length > 0
      ? ` 期间跨越 ${horizonsCrossed.length} 道本质相变门槛：${horizonsCrossed.map((h) => `**${h.code}**`).join(" → ")}。`
      : lo.rank < ckRank && hi.rank < ckRank
      ? " 两者均严格位于 $\\omega_1^{CK}$ 以下，基数同为 $\\aleph_0$ 且均属**可计算（递归）序数**域。"
      : hi.id !== "omega-1"
      ? " 尽管排位悬殊，两者在 $\\mathrm{ZFC}$ 中作为集合的基数**依然全等于 $\\aleph_0$**（同属第二数类）。"
      : " 前者基数为 $\\aleph_0$（可数），后者 $\\omega_1$ 基数为 **$\\aleph_1$（首个不可数）**。";

  return {
    left: a,
    right: b,
    relationTex: invertTex(baseTex),
    relationLabel,
    tone,
    rankDiff: hi.rank - lo.rank,
    horizonsCrossed,
    explanation: singleStepNote + barrierText,
  };
}
