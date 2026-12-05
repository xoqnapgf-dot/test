export interface ChapterMeta {
  id: string;
  num: string;
  short: string;
  title: string;
  en: string;
  group: "登记与保管" | "观测与记录" | "判断与控制";
  access: "L2" | "L3";
  keywords: string;
}

/** 按《IMS 机构基础手册》"基础记录要素"组织：编号与版本 → 保管条件 → 实际观测 → 解释与替代解释 → 来源 → 方法 → 事件 → 陈述 → 局限、风险判断与后续决定 */
export const CHAPTERS: ChapterMeta[] = [
  { id: "registry", num: "00", short: "登记页", title: "项目登记页", en: "REGISTRY SHEET", group: "登记与保管", access: "L2", keywords: "编号 摘要 权属 返还 长明 遥测 目录 FR-O-0007" },
  { id: "custody", num: "01", short: "保管条件", title: "保管条件与安全措施", en: "CUSTODY CONDITIONS", group: "登记与保管", access: "L2", keywords: "反向暗室 光照 80000 照度 MK-IV 护目镜 黑暗禁令 转运 核查 双人 驻留" },
  { id: "object", num: "02", short: "实际观测·物品", title: "实际观测 · 物品本体", en: "OBSERVATIONS · OBJECT", group: "观测与记录", access: "L2", keywords: "羽毛 45厘米 LLNL 电镜 结晶硅 聚合物 抗损 反照率 换羽 质量" },
  { id: "behaviour", num: "03", short: "实际观测·激活", title: "实际观测 · 激活行为及其解释", en: "OBSERVATIONS · ACTIVATION", group: "观测与记录", access: "L2", keywords: "逆向燃烧 10lx 阈值 白色介质 光子置换 暗物质湮灭 半径 200 fMRI 杏仁核 顶叶 模拟 交互" },
  { id: "provenance", num: "04", short: "来源与移交", title: "来源记录与移交链", en: "PROVENANCE & CUSTODY CHAIN", group: "观测与记录", access: "L2", keywords: "1944 阿登 修道院 圣奥贝尔 MFAA 壁画 光之羽 圣物清册 移交 AEC 洛斯阿拉莫斯 内利斯" },
  { id: "methods", num: "05", short: "研究记录", title: "采用方法与研究记录", en: "METHODS & RESEARCH LOG", group: "观测与记录", access: "L2", keywords: "保险柜 1951 激光 切片 1994 小鼠 动物 实验 否决 PRP-1677 DNA" },
  { id: "event", num: "06", short: "事件记录", title: "事件记录 · 1963-02-23", en: "EVENT RECORD", group: "观测与记录", access: "L3", keywords: "十一秒 断电 变压器 白柱 病例 黎明方案 监控 190米" },
  { id: "statements", num: "07", short: "访谈与陈述", title: "访谈与人员陈述", en: "INTERVIEWS & STATEMENTS", group: "观测与记录", access: "L3", keywords: "访谈 誊录 柴火 秩序感 被审视 E-7 褶皱 梦境 那句话" },
  { id: "decision", num: "08", short: "局限与决定", title: "当前局限、风险判断与后续决定", en: "LIMITS, RISK & DECISIONS", group: "判断与控制", access: "L2", keywords: "R2 限制 风险 结案 监测 复核 顾问 羽毛 太阳 阴天 文档控制 修订" },
  { id: "glossary", num: "09", short: "术语与说明", title: "术语、引用与文档说明", en: "TERMS & DOCUMENT CONTROL", group: "判断与控制", access: "L2", keywords: "术语 词汇 定义 引用 格式 副本 阅读路径 编制说明 虚构 白质光 暗耗 黎明方案" },
];

export const DOC_META = {
  /** CC-T-NNNN：来源法国 · 物品类 · 登记序号 */
  id: "FR-O-0007",
  idParts: { cc: "FR", t: "O", n: "0007" },
  shortName: "长明",
  formalName: "单体生物样本（羽状物）",
  formalNameEn: "Single biological specimen (plumaceous)",
  type: "O · 物品 / Object",
  tags: ["材料", "光学", "认知影响", "宗教遗产语境"],
  evidence: "已确认",
  evidenceNote: "激活行为、材质构成经独立复核；认知影响部分为「待复核」",
  work: "保管",
  workNote: "主状态保管；同时持续监测（见 §08）",
  risk: { code: "R2", name: "限制", en: "RESTRICTED" },
  access: "L2 / 专项",
  accessNote: "§06、§07 含人员健康资料，标记 L3 / 受限",
  origin: "法国 · 阿登省 · 修道院地下室废墟",
  originCode: "FR",
  facility: "ST-11 · 内华达研究站",
  facilityNote: "内利斯空军基地，第█号地下实验室（协约实施安排托管）",
  ownership: "法兰西共和国保留所有权主张；美国政府保管权依协约移交 IMS",
  returnCond: "接收方具备满足 §01 全部条件的设施（迄今无）",
  lead: { research: "研究部 · 材料与光学组", safety: "设施与保障部 · ST-11 值班安全官", records: "文献与登记部 · ST-11 登记员" },
  version: "3.2",
  date: "2026-04-18",
  legacyIds: ["SM-44-117（美国原子能委员会特殊材料处，1947）", "NAFB/L-0944（内利斯本地登记，1963）"],
  nextReview: "2028-04",
  handbook: "IMS-GD / 001-011 · v1.0",
};
