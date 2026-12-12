export type EpistemicStatus =
  | "canonical"
  | "frontier"
  | "ambiguous"
  | "conjectural"
  | "independent";

export type OrderRelation = "<" | "<<" | "<=" | "<?" | "conj<";

export interface EpistemicMeta {
  id: EpistemicStatus;
  glyph: string;
  label: string;
  shortLabel: string;
  english: string;
  plateClass: string;
  inkVar: string;
  borderVar: string;
  badgeBgVar: string;
  description: string;
}

export const EPISTEMIC_META: Record<EpistemicStatus, EpistemicMeta> = {
  canonical: {
    id: "canonical",
    glyph: "■",
    label: "经典定论",
    shortLabel: "经典",
    english: "CANONICAL",
    plateClass: "plate-canonical",
    inkVar: "var(--ink-secondary)",
    borderVar: "var(--rule-strong)",
    badgeBgVar: "var(--bg-subtle)",
    description: "定义、良基性、序位置与对应理论均获同行评审经典文献完全确立。",
  },
  frontier: {
    id: "frontier",
    glyph: "◈",
    label: "前沿研究",
    shortLabel: "前沿",
    english: "FRONTIER",
    plateClass: "plate-frontier",
    inkVar: "var(--frontier-ink)",
    borderVar: "var(--frontier-border)",
    badgeBgVar: "var(--frontier-badge-bg)",
    description: "近年（2018–2025）活跃推进的严格证明论或超图灵计算成果、上界改进或预印本/形式化尝试。",
  },
  ambiguous: {
    id: "ambiguous",
    glyph: "△",
    label: "歧义 / 争议",
    shortLabel: "歧义",
    english: "DISPUTED",
    plateClass: "plate-ambiguous",
    inkVar: "var(--ambiguous-ink)",
    borderVar: "var(--ambiguous-border)",
    badgeBgVar: "var(--ambiguous-badge-bg)",
    description: "存在历史命名冲突、不同 OCF 记法撞车、哲学边界争论、公开核验争议或元数学定义陷阱。",
  },
  conjectural: {
    id: "conjectural",
    glyph: "❖",
    label: "猜想 / 未解",
    shortLabel: "未解",
    english: "OPEN / CONJECTURE",
    plateClass: "plate-conjectural",
    inkVar: "var(--conjectural-ink)",
    borderVar: "var(--conjectural-border)",
    badgeBgVar: "var(--conjectural-badge-bg)",
    description: "核心良基性、证明论强度下界或同行审定自然记法系统尚未最终定案的公开难题与前沿猜想。",
  },
  independent: {
    id: "independent",
    glyph: "∥",
    label: "模型 / 公理依赖",
    shortLabel: "模型依赖",
    english: "INDEPENDENT",
    plateClass: "plate-independent",
    inkVar: "var(--independent-ink)",
    borderVar: "var(--independent-border)",
    badgeBgVar: "var(--independent-badge-bg)",
    description: "相对序位置、存在传递模型前提、基数性或共尾度独立于 ZFC / ZF。",
  },
};

export interface HorizonMarker {
  id: string;
  code: string;
  label: string;
  tex: string;
  note: string;
  tone: "teal" | "rose" | "amber" | "indigo";
}

export interface OrdinalReference {
  authors: string;
  title: string;
  venue: string;
  year: string;
}

export interface StatusNote {
  heading: string;
  body: string;
  verdict?: string;
}

export interface CrossNotation {
  system: string;
  tex: string;
}

export type StructuralZone =
  | "arith"
  | "veblen"
  | "ocf"
  | "high-pto"
  | "nonrec"
  | "meta";

export const ZONE_LABEL: Record<
  StructuralZone,
  { name: string; color: string }
> = {
  arith: { name: "初等算术 / ε", color: "#3b5978" },
  veblen: { name: "维布伦不动点", color: "#2d6a6a" },
  ocf: { name: "基础 OCF 坍缩", color: "#0e7474" },
  "high-pto": { name: "高阶证明论坍缩", color: "#9a5114" },
  nonrec: { name: "非递归容许 / 稳定", color: "#9f1239" },
  meta: { name: "模型敏感 / 不可数", color: "#5b43c2" },
};

export type RawOrdinalEntry = Omit<
  OrdinalEntry,
  "rank" | "zone" | "tierTag" | "imagery"
> & {
  rank?: number;
  eraId?: string;
};

export interface OrdinalImagery {
  /** Short poetic stamp (3–6 Chinese characters) */
  epithet: string;
  /** Literary, concrete analogy capturing the exact structural mechanism */
  metaphor: string;
  /** Guardrail stating precisely where the metaphor holds and where strict math diverges */
  rigorBoundary: string;
}

export interface OrdinalEntry {
  id: string;
  rank: number;
  zone: StructuralZone;
  tierTag: string;
  imagery: OrdinalImagery;
  tex: string;
  altTex?: string[];
  nameZh: string;
  nameEn: string;
  searchAliases: string[];
  status: EpistemicStatus;
  kindLabel: string;
  cardinalityTex: string;
  cofinalityTex: string;
  computabilityClass: string;
  fundamentalSeqOrClosure: string;
  theoryEquivalent: string;
  growthOrModelProperty: string;
  summary: string;
  formalDefinition: string;
  crossNotations: CrossNotation[];
  complexityLeap: string;
  applications: string[];
  statusNote?: StatusNote;
  references: OrdinalReference[];
  exactOrderCaveat?: string;
  /** Exact mathematical ordering symbol linking THIS ordinal to rank + 1 */
  relToNext?: OrderRelation;
  /** Brief phrase directly explaining the step from THIS ordinal to rank + 1 */
  relNote?: string;
  /** Subtle hairline phase-transition line rendered directly above this rung on the single ladder */
  horizonBefore?: HorizonMarker;
  /** Whether to highlight on the compact scrollspy minimap */
  landmarkTex?: string;
}

export const RELATION_META: Record<
  OrderRelation,
  { symbol: string; tex: string; title: string; badgeTone: "neutral" | "leap" | "warn" | "conj" }
> = {
  "<": {
    symbol: "<",
    tex: "<",
    title: "严格小于（连续构造推进）",
    badgeTone: "neutral",
  },
  "<<": {
    symbol: "≪",
    tex: "\\ll",
    title: "严格远小于（跨越不动点 / 坍缩 / 逻辑闭包跃迁）",
    badgeTone: "leap",
  },
  "<=": {
    symbol: "≤",
    tex: "\\le",
    title: "小于或等于（等号是否成立取决于公理或模型）",
    badgeTone: "warn",
  },
  "<?": {
    symbol: "≶?",
    tex: "\\overset{?}{<}",
    title: "预期小于，但精确相对排位尚未钉死或依赖集合论模型",
    badgeTone: "warn",
  },
  "conj<": {
    symbol: "<*",
    tex: "<_{\\mathrm{conj}}",
    title: "猜想序关系（强度下界或良基性尚未完全证毕）",
    badgeTone: "conj",
  },
};
