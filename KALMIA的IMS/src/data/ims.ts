/* ============================================================
 * IMS · 超自然监测学会 —— 通用基础设定数据层
 * 文档编号 IMS-BASE-000 · 修订 7.2 · 内部公开层（L1 可读）
 * 本文件是世界观的"唯一事实源"，页面各区块由此渲染。
 * ============================================================ */

export const META = {
  abbr: "IMS",
  nameZh: "超自然监测学会",
  nameEn: "Institute for Monitoring the Supernatural",
  mottoLatin: "OBSERVAMUS · VERIFICAMUS · CUSTODIMUS",
  mottoZh: "我们观察，我们求证，我们守望。",
  docCode: "IMS-BASE-000",
  revision: "REV 7.2",
  founded: 1947,
  hq: "瑞士 · 日内瓦",
  publicShell: "国际民俗与历史现象研究会",
  publicShellEn: "Intl. Folklore & Historical Phenomena Society",
  journal: "《民俗与历史现象评论》",
  positioning:
    "IMS 是一个全球性的异常现象监测与研究机构。我们研究历史与当下的传说、遗迹、异象与怪谈——其中绝大多数最终获得自然解释或被证伪。学会存在的意义，恰恰是为了那极少数解释不了的余数：记录它们、理解它们、在必要时把它们安静地看管起来。",
};

export const CEILING = {
  title: "威胁上限声明",
  code: "CEILING ASSESSMENT · 基线案例 FR-EVT-033",
  line: "本世界观不存在灭绝级威胁。",
  detail:
    "IMS 从未确认任何能够威胁人类文明、物种存续或生物圈的异常。已确认异常的最大波及范围不超过都市圈／小区域级。任何预测超出该量级的评估报告，一律视为计算错误并强制复核。这是设定的硬边界，不是剧情的悬念。",
};

export const STATS = [
  { label: "缔约国", value: 63, suffix: "国", note: "《日内瓦附加议定书》缔约方" },
  { label: "在册人员", value: 9400, suffix: "人", note: "含公开壳层学术人员" },
  { label: "前哨观测站", value: 27, suffix: "座", note: "OP-01 至 OP-27" },
  { label: "登记项目", value: 1214, suffix: "项", note: "其中 71% 已证伪或获自然解释" },
];

export const STATUS_SUMMARY = [
  { label: "监测中", value: 312 },
  { label: "研究中", value: 148 },
  { label: "收容中", value: 23 },
  { label: "已归档／已解密", value: 731 },
];

/* ---------------- 宗旨 ---------------- */
export const PRINCIPLES = [
  {
    no: "壹",
    title: "解释优先",
    text: "接到任何报告，先穷尽自然与人为的解释。证伪不是失败，是学会产出的主要成果。",
  },
  {
    no: "贰",
    title: "记录一切",
    text: "无论真伪，一切报告与调查过程永久留档。被证伪的传说本身，也是一手的民俗史料。",
  },
  {
    no: "叁",
    title: "最小干预",
    text: "收容是最后手段。能观察就不接触，能围界就不搬移，能围界一年就不围界十年。",
  },
  {
    no: "肆",
    title: "有限权力",
    text: "超国家权限只在异常现场生效、有时限、可复核、可撤销。学会不做政府，只做守夜人。",
  },
  {
    no: "伍",
    title: "有限世界",
    text: "异常是历史的注脚，不是历史的主宰。它们有边界、有代价、有静默期——没有神。",
  },
];

/* ---------------- 历史沿革 ---------------- */
export const HISTORY = [
  {
    year: "1893",
    title: "前身：异常现象通信会",
    text: "一群民俗学者、测绘员与业余博物学家在伦敦结社，以书信网络交换各地的怪谈与实地核查记录。学会会训的雏形即来自其信笺抬头。",
  },
  {
    year: "1919",
    title: "大战后的转向",
    text: "一战后灵媒骗局泛滥，通信会改组，把「系统性证伪」写入章程——学会怀疑主义的底色由此奠定。",
  },
  {
    year: "1947",
    title: "IMS 于日内瓦成立",
    text: "12 个创始缔约国签署章程，超自然监测学会正式注册。公开壳层「国际民俗与历史现象研究会」同步设立。",
  },
  {
    year: "1954",
    title: "罗讷河雾夜事件",
    text: "里昂地区 72 小时浓雾伴「位移效应」，波及约三万人、无人死亡。迄今唯一的 IV 级案例，也是「威胁上限评估」的实证基线。",
  },
  {
    year: "1959",
    title: "首次多国联合外勤",
    text: "佳特洛夫山口事件后，IMS 协调三国调查队进入乌拉尔山区——现代外勤规程 FSD-9 由此成形。",
  },
  {
    year: "1968",
    title: "《日内瓦附加议定书》生效",
    text: "缔约国让渡异常现场的最高处置权：必要时，学会现场指挥权高于当地政府——但受时限、复核与赔偿条款严格约束。",
  },
  {
    year: "1972",
    title: "「菲利普」进入教材",
    text: "多伦多实验表明集体期待可以「造鬼」。AER 将其复核后列为方法论必修案例：先排除人心，再谈异常。",
  },
  {
    year: "1983",
    title: "三洲保管库体系建成",
    text: "V-01 日内瓦、V-02 新加坡、V-03 波士顿相继落成，已确认器物按大洲就近封存。",
  },
  {
    year: "1991",
    title: "档案大合并",
    text: "冷战结束，东西阵营各自积累的观测档案并入总账，编号体系完成第一次全球统一。",
  },
  {
    year: "2004",
    title: "「总账」数字档案上线",
    text: "全部纸质档案完成数字化。编号永不复用、双评级留痕、50 年解密窗口自动排队。",
  },
  {
    year: "今",
    title: "修订 7.2",
    text: "63 个缔约国、27 座前哨站、1,214 个登记项目。本文档即当前有效的通用基础设定。",
  },
];

/* ---------------- 权力协议 ---------------- */
export const AUTHORITY = {
  name: "《日内瓦附加议定书》",
  year: 1968,
  intro:
    "学会的超国家权力不是无限的「凌驾」，而是一份条款清晰的让渡协议。以下为核心条款摘要——它们既是权力，也是枷锁。",
  clauses: [
    { no: "第 3 条", name: "围界优先", text: "已确认异常事件的围界之内，IMS 现场指挥官的处置权优先于当地行政与警务权力。" },
    { no: "第 5 条", name: "时限约束", text: "超国家权限初始时限 72 小时；延期须理事会批准，单次不超过 30 天。" },
    { no: "第 7 条", name: "事后复核", text: "每次权限行使均须接受独立复核庭审查，缔约国与受影响者有权获得赔偿。" },
    { no: "第 9 条", name: "不涉常政", text: "权限仅限异常事件本身，不得延伸至当事国正常的政治、经济与司法事务。" },
    { no: "第 12 条", name: "申诉与撤销", text: "缔约国可向理事会申诉；三分之二多数可终止对特定事件的授权。" },
  ],
  funding: [
    { label: "缔约国会费", pct: 55 },
    { label: "公开学术基金与出版", pct: 25 },
    { label: "研究衍生专利授权", pct: 20 },
  ],
};

export const SECRECY = [
  {
    title: "双层结构",
    text: "对公众，学会以「国际民俗与历史现象研究会」的身份活动：开学术年会、发期刊、资助考古与民俗田野。异常档案只存在于内层。",
  },
  {
    title: "信息协调，而非记忆抹除",
    text: "本世界不存在洗脑或记忆删除技术。保密依靠学术辟谣、媒体关系、口径管理与噪音稀释——和现实世界的公关没有本质区别，因此也总会泄漏。",
  },
  {
    title: "50 年解密窗口",
    text: "档案自登记起满 50 年自动进入解密评审；仍在收容中的 A 级项目除外。今天读到的许多「都市传说」，就是上个时代的解密档案。",
  },
];

/* ---------------- 响应分级（签级） ---------------- */
export type Grade = "I" | "II" | "III" | "IV";
export const GRADES: {
  grade: Grade;
  slip: string;
  name: string;
  color: string;
  scope: string;
  desc: string;
  protocol: string;
}[] = [
  {
    grade: "I",
    slip: "白签",
    name: "无害",
    color: "#E8E4D6",
    scope: "无主动风险",
    desc: "不具主动危害的器物、遗迹与已稳定现象。绝大多数登记项目属于此级。",
    protocol: "例行监测 · 常规研究 · 无需围界",
  },
  {
    grade: "II",
    slip: "蓝签",
    name: "低危",
    color: "#64AEDC",
    scope: "个体／单体建筑",
    desc: "风险限于接触者个体或单一建筑，可通过规避条件完全控制。",
    protocol: "接触规程 · 条件公示 · 年度复核",
  },
  {
    grade: "III",
    slip: "黄签",
    name: "中危",
    color: "#D9A441",
    scope: "街区／城镇",
    desc: "潜在波及可至街区或城镇，需专门收容方案与常备响应队。",
    protocol: "专属围界 · 响应队驻勤 · 半年复核",
  },
  {
    grade: "IV",
    slip: "红签",
    name: "高危",
    color: "#E25B52",
    scope: "都市圈／小区域（上限）",
    desc: "本体系的最高级。波及范围的物理上限即都市圈级——不存在更高的 V 级。",
    protocol: "理事会直辖 · 常备响应队 · 季度复核",
  },
];

/* ---------------- 真实性评级 ---------------- */
export const VERACITY = [
  { code: "A", name: "已证实异常", color: "#4CC5A9", desc: "经排除法检验后仍稳定可录、无法以现有科学解释。全账占比不足 6%。" },
  { code: "B", name: "存疑", color: "#D9A441", desc: "证据不足以证实或排除，或因历史条件无法复核。保持观察，不预设立场。" },
  { code: "C", name: "自然可释", color: "#64AEDC", desc: "现象为真，但已有充分的自然或人为解释。转入公开学术层继续研究。" },
  { code: "D", name: "已证伪", color: "#8CA1B3", desc: "确认为误传、骗局或观测错误。归档保留——谣言本身也是研究对象。" },
  { code: "U", name: "调查中", color: "#B48CD9", desc: "初核通过、尚未完成双评级的临时状态，最长不超过 24 个月。" },
];

/* ---------------- 编号规则 ---------------- */
export const TYPES = [
  { code: "OBJ", name: "器物", desc: "可移动的物品、文书、器械", icon: "box" },
  { code: "SITE", name: "地点", desc: "遗迹、建筑、地貌与固定场所", icon: "map" },
  { code: "PHE", name: "现象", desc: "可重复观测的自然／异常现象", icon: "waves" },
  { code: "ENT", name: "实体", desc: "生物或类生物存在", icon: "bug" },
  { code: "EVT", name: "事件", desc: "一次性历史事件与悬案", icon: "zap" },
];

export const UNIT_CODES = [
  { code: "AER", name: "异常实验研究部", desc: "由实验部专属管辖的研究项目" },
  { code: "ORD", name: "器物保管部", desc: "入库封存器物的保管编号" },
  { code: "DAD", name: "文献档案部", desc: "纯文献考证类项目" },
];

export const COUNTRY_CODES = [
  { code: "CN", name: "中国" }, { code: "EG", name: "埃及" }, { code: "GB", name: "英国" },
  { code: "US", name: "美国" }, { code: "CA", name: "加拿大" }, { code: "RU", name: "俄罗斯" },
  { code: "PE", name: "秘鲁" }, { code: "CL", name: "智利" }, { code: "MX", name: "墨西哥" },
  { code: "FR", name: "法国" }, { code: "IS", name: "冰岛" }, { code: "NO", name: "挪威" },
  { code: "VN", name: "越南" }, { code: "JP", name: "日本" }, { code: "INT", name: "公海／国际共有" },
];

export const NUMBERING_RULES = [
  "国家段采用 ISO 3166-1 二字母代码；公海或国际共有项目使用 INT；跨国项目以主要所在国立账，其余国家挂关联号。",
  "中段默认使用类型码（OBJ／SITE／PHE／ENT／EVT）；由某一部专属管辖的项目，可以部门码替代类型码。",
  "序号为三位数字，按该国该段内登记顺序递增；编号永不复用——项目被证伪或消亡后，编号连同结论一起永久保留。",
  "编号一经登记即为项目的唯一身份，改名、迁移、并卷均不改号。",
];

/* ---------------- 处置状态 ---------------- */
export const DISPOSAL = [
  { name: "监测中", desc: "保持观测，不干预。前哨站或远程仪表负责。" },
  { name: "研究中", desc: "主动开展实验、考证或田野工作，以期完成双评级。" },
  { name: "收容中", desc: "已确认异常且需要围界或封存，执行对应签级规程。" },
  { name: "已归档", desc: "调查终结（证伪／自然可释／现象消亡），档案永久保留。" },
  { name: "已解密", desc: "通过解密评审，档案向公众开放，成为公开的学术史料。" },
];

/* ---------------- 人员权限 ---------------- */
export const CLEARANCE = [
  { level: "L1", name: "辅助人员", scope: "公开壳层事务；不可接触异常档案。" },
  { level: "L2", name: "研究员", scope: "本人参与的项目档案，及全部已解密档案。" },
  { level: "L3", name: "高级研究员／外勤队长", scope: "本大区档案，及 B/A 级评级的原始数据。" },
  { level: "L4", name: "部门主管／大区总监", scope: "全球总账、收容方案与围界部署。" },
  { level: "L5", name: "理事会／总干事", scope: "全部档案，含上限评估原始数据与缔约国密约。" },
];

/* ---------------- 响应流程 ---------------- */
export const WORKFLOW = [
  { step: "01", name: "接报", desc: "热线、前哨站、缔约国通报或公开文献线索。" },
  { step: "02", name: "初核", desc: "72 小时内完成可信度筛查，排除明显骗局。" },
  { step: "03", name: "立案编号", desc: "DAD 依编号规则立账，项目获得唯一身份。" },
  { step: "04", name: "双评级", desc: "真实性（A–D/U）× 响应签级（I–IV）联合评定。" },
  { step: "05", name: "处置", desc: "按评级执行：观察、研究或收容。" },
  { step: "06", name: "复核", desc: "按签级周期复核，评级可升可降。" },
  { step: "07", name: "归档／解密", desc: "结论留档；满 50 年进入解密窗口。" },
];

/* ---------------- 组织架构 ---------------- */
export const BOARD = {
  name: "理事会",
  detail:
    "九席：五个常任学术席 + 四个缔约国轮值席。总干事由理事会推选，任期六年，可连任一次。理事会是唯一有权批准 IV 级响应与超国家权限延期的机构。",
};

export const DEPARTMENTS = [
  { code: "FSD", name: "外勤调查部", en: "Field Survey Division", desc: "现场勘查、前哨站运维、围界执行与联合外勤。学会人数最多的部门。" },
  { code: "DAD", name: "文献档案部", en: "Documents & Archives Division", desc: "总账管理、编号与双评级、历史文献考证、解密窗口评审。" },
  { code: "AER", name: "异常实验研究部", en: "Anomalous Experiments Research", desc: "复现实验、机理研究与方法论教学。「菲利普实验」是其入门必修。" },
  { code: "ORD", name: "器物保管部", en: "Object Retention Division", desc: "三洲保管库运维、异常器物的运输、封存与定期盘点。" },
  { code: "EIA", name: "对外事务与信息协调办公室", en: "External & Information Affairs", desc: "缔约国联络、公开壳层运营、媒体口径与阶段性解密。" },
];

export const REGIONS = [
  { code: "HQ", city: "日内瓦", country: "瑞士", lat: 46.2, lon: 6.14, kind: "总部" },
  { code: "EU", city: "爱丁堡", country: "英国", lat: 55.95, lon: -3.19, kind: "大区部" },
  { code: "AP", city: "新加坡", country: "新加坡", lat: 1.35, lon: 103.82, kind: "大区部" },
  { code: "AM", city: "波士顿", country: "美国", lat: 42.36, lon: -71.06, kind: "大区部" },
  { code: "AF", city: "内罗毕", country: "肯尼亚", lat: -1.29, lon: 36.82, kind: "大区部" },
  { code: "ME", city: "安曼", country: "约旦", lat: 31.95, lon: 35.93, kind: "大区部" },
];

export const OUTPOSTS = [
  { code: "OP-03", name: "吉萨高原观测站", lat: 29.98, lon: 31.13 },
  { code: "OP-07", name: "拉帕努伊观测站", lat: -27.11, lon: -109.35 },
  { code: "OP-12", name: "索尔兹伯里平原观测站", lat: 51.18, lon: -1.83 },
  { code: "OP-19", name: "北乌拉尔观测站", lat: 61.75, lon: 59.46 },
];

export const VAULTS = [
  { code: "V-01", place: "日内瓦 · 总部地下", note: "最大保管库，FR-EVT-033 残余锚定物封存于此。" },
  { code: "V-02", place: "新加坡 · 大区部附属", note: "亚太区器物封存，热带环境控制组。" },
  { code: "V-03", place: "波士顿 · 大区部附属", note: "美洲区器物封存，与 AER 实验区相邻。" },
];

/* ---------------- 案例索引（精选示例，非完整档案） ---------------- */
export type LedgerEntry = {
  id: string;
  name: string;
  country: string;
  seg: string; // 中段（类型或部门码）
  grade: Grade;
  veracity: "A" | "B" | "C" | "D" | "U";
  status: string;
  year: string;
  fictional?: boolean;
  note: string;
};

export const LEDGER: LedgerEntry[] = [
  {
    id: "EG-SITE-001", name: "吉萨金字塔群", country: "埃及", seg: "SITE",
    grade: "I", veracity: "C", status: "监测中", year: "前 26 世纪",
    note: "主塔约 230 万块石料的建造与运输工艺仍存学术争论，但无异常介入证据。IMS 保留三个声学与地振子项（B 级）长期观测，OP-03 负责例行监测。",
  },
  {
    id: "CL-SITE-003", name: "拉帕努伊摩艾石像群", country: "智利", seg: "SITE",
    grade: "I", veracity: "C", status: "监测中", year: "约 1250–1500",
    note: "已登记 887 尊，约 95% 石料出自拉诺拉拉库采石场；「行走搬运法」已被实验复现。OP-07 长期监测风化与地振，传说层转入公开学术档案。",
  },
  {
    id: "PE-SITE-002", name: "纳斯卡线条", country: "秘鲁", seg: "SITE",
    grade: "I", veracity: "C", status: "已归档", year: "前 500–公元 500",
    note: "移除地表深色砾石即成浅色线条，极干旱气候使其保存至今。IMS 完成全谱航拍复核：无异常信号。仪式用途考证移交公开学术层。",
  },
  {
    id: "GB-SITE-001", name: "巨石阵", country: "英国", seg: "SITE",
    grade: "I", veracity: "C", status: "监测中", year: "前 3000–前 2000",
    note: "至日朝向与声学特性均在自然与工程解释范围内。OP-12 每年冬夏至各执行一次观测窗口，兼作外勤训练场。",
  },
  {
    id: "CN-SITE-005", name: "秦始皇陵兵马俑", country: "中国", seg: "SITE",
    grade: "I", veracity: "C", status: "监测中", year: "前 3 世纪",
    note: "封土汞含量异常与《史记》「以水银为百川江河大海」记载吻合，属陵墓工程而非异常。未发掘核心区列入长期无损监测清单。",
  },
  {
    id: "GB-SITE-011", name: "博尔利教区长馆旧址", country: "英国", seg: "SITE",
    grade: "I", veracity: "D", status: "已归档", year: "1862–1939",
    note: "1929 年哈里·普莱斯等高调调查的「英格兰最凶鬼屋」。建筑 1939 年毁于火灾、1944 年拆除；复核认定多数现象为人为制造与暗示效应。现为《证伪方法论》教材案例。",
  },
  {
    id: "CA-AER-004", name: "菲利普实验", country: "加拿大", seg: "AER",
    grade: "I", veracity: "B", status: "研究中", year: "1972–1974",
    note: "多伦多八人小组尝试与完全虚构的「菲利普·艾尔斯福德」通灵，记录到敲击与桌动；受控条件下未能稳定复现。IMS 将其列为「集体期待效应」的头号研究样本——先排除人心，再谈异常。",
  },
  {
    id: "INT-EVT-021", name: "玛丽·塞莱斯特号", country: "公海 · 大西洋", seg: "EVT",
    grade: "I", veracity: "B", status: "已归档", year: "1872",
    note: "1872 年 12 月 4 日被德·格瑞第亚号发现无人漂航，船长一家与船员共 10 人失踪。酒精蒸气假说最具说服力但无法定谳；因不可复核性保留 B 级教学档案。",
  },
  {
    id: "RU-EVT-001", name: "通古斯大爆炸", country: "俄罗斯", seg: "EVT",
    grade: "I", veracity: "C", status: "已解密", year: "1908",
    note: "1908 年 6 月 30 日天体空爆，约 2,000 平方公里森林倒伏。IMS 前身通信会的早期核查记录已于解密窗口公开，是「大动静≠超自然」的标准案例。",
  },
  {
    id: "RU-SITE-009", name: "佳特洛夫山口", country: "俄罗斯", seg: "SITE",
    grade: "II", veracity: "B", status: "监测中", year: "1959",
    note: "九名登山者死亡。「板状雪崩＋失温」模型已能解释大部分现场特征，个别细节存疑。OP-19 维持山地环境观测——蓝签针对的是环境风险，不是「山里有东西」。",
  },
  {
    id: "INT-PHE-007", name: "百慕大三角统计复核", country: "公海 · 大西洋", seg: "PHE",
    grade: "I", veracity: "D", status: "已解密", year: "1950s–1970s",
    note: "保险市场与海岸警卫队数据显示该海域事故率不高于同等流量航区。IMS 自 1975 年起协调公开辟谣，本案是信息协调办公室的成名作。",
  },
  {
    id: "US-OBJ-044", name: "伏尼契手稿", country: "美国", seg: "OBJ",
    grade: "I", veracity: "C", status: "研究中", year: "1404–1438（碳测年）",
    note: "藏于耶鲁贝内克图书馆，IMS 登记为协作研究方。文字与植物图谱至今未破译——但未破译不构成异常证据。列为语言学长期课题，而非收容对象。",
  },
  {
    id: "IS-PHE-003", name: "利达伦迪回声", country: "冰岛", seg: "PHE",
    grade: "II", veracity: "A", status: "收容中", year: "1951 立案", fictional: true,
    note: "南部某山谷每日固定时刻重播 1783 年拉基火山喷发夜的教堂钟声与赞美诗片段。典型「回声」：不回应观测者，声压随距离衰减、不出谷口。处置：围界＋录音窗口。",
  },
  {
    id: "NO-OBJ-019", name: "卑尔根黄铜罗盘", country: "挪威", seg: "OBJ",
    grade: "I", veracity: "A", status: "收容中", year: "1911 打捞", fictional: true,
    note: "指针恒指向最近的沉船残骸而非磁北，除此之外无任何效应，也不响应任何干预。封存于 V-01，是新研究员认识「已证实异常也可以很无聊」的第一课。",
  },
  {
    id: "VN-ENT-006", name: "湄公河灯群", country: "越南", seg: "ENT",
    grade: "II", veracity: "A", status: "监测中", year: "1968 立案", fictional: true,
    note: "三角洲红树林中的发光群落，疑为单一分布式生物；光信号会回应人声节奏，无进一步交互。唯一危害是被误认作航标。与当地渔业部门共管观测。",
  },
  {
    id: "MX-SITE-014", name: "静默铁塔", country: "墨西哥", seg: "SITE",
    grade: "III", veracity: "A", status: "收容中", year: "1979 立案", fictional: true,
    note: "北部荒漠的废弃中继塔，夜间半径约 400 米内无线电与生物定向受扰。强度随太阳活动周期起伏，静默期约 11 年。围界 800 米，以气象设施名义掩护。",
  },
  {
    id: "FR-EVT-033", name: "罗讷河雾夜", country: "法国", seg: "EVT",
    grade: "IV", veracity: "A", status: "已归档", year: "1954", fictional: true,
    note: "迄今唯一 IV 级案例：里昂地区 72 小时浓雾伴「位移效应」，波及约三万人、无人死亡，现象自行熄灭。残余锚定物封存 V-01。本案是威胁上限评估的实证基线——天花板长这样。",
  },
];

/* ---------------- 创作宪法 ---------------- */
export const CANON_RULES = [
  {
    no: "01", title: "威胁天花板（硬规则）",
    text: "任何异常的影响上限是都市圈／小区域级。不写灭绝危机、全球灾变、文明重启。冲突张力来自「怎么理解与看管」，不来自「世界要不要完」。",
  },
  {
    no: "02", title: "现实锚定",
    text: "真实的历史、地理与考古结论不可推翻，只可在其缝隙处叠加虚构层。引用真实事件时须核对日期与数字；虚构项目须能与现实背景无缝共存。",
  },
  {
    no: "03", title: "稀有性原则",
    text: "已证实异常（A 级）在全账占比不足 6%。写十个新点子，默认七个是 C/D。一个「被漂亮地证伪的传说」比一个「又一个超能力」更符合本世界观。",
  },
  {
    no: "04", title: "代价与限度",
    text: "每个异常必须有触发条件、衰减规律或静默期；没有全知全能的物件，没有随取随用的力量。「它做不到什么」比「它能做什么」更重要。",
  },
  {
    no: "05", title: "学会不是神",
    text: "IMS 有预算、官僚、误判与政治摩擦；超国家权限受时限与复核约束。写学会的失败与妥协，和写它的专业一样重要。",
  },
  {
    no: "06", title: "格式即身份",
    text: "新项目一律走「国家码-类型/部门码-序号」编号与双评级。示例：JP-PHE-021、EG-ORD-006。编号永不复用，结论永远留档。",
  },
];

export const FORBIDDEN = [
  "末日预言、灭绝级灾难、文明清算",
  "外星舰队入侵、神明降世、位面战争",
  "全球性模因感染／集体意识操控",
  "记忆删除、时间旅行改写历史",
  "推翻已证实的现实历史与考古结论",
  "无代价、无条件、无限制的异常能力",
];

/* ---------------- 术语表 ---------------- */
export const GLOSSARY = [
  { term: "异常", en: "Anomaly", def: "经排除法检验后仍稳定可录、无法以现有科学解释的现象。定义本身要求「稳定可录」——一次性的孤证不算。" },
  { term: "回声", en: "Echo", def: "按固定条件重播的历史影音片段，不与观测者交互。最常见的已证实异常类型，也最无害。" },
  { term: "锚定物", en: "Anchor", def: "其存续是异常持续之必要条件的物件或地点。收容工作的一半，是搞清楚锚在哪里。" },
  { term: "静默期", en: "Quiet Period", def: "异常活动自行中止的规律性间歇。利用静默期作业，是外勤的第一生存法则。" },
  { term: "签级", en: "Slip Grade", def: "响应分级的色签俗称：白、蓝、黄、红。源自纸质档案时代夹在卷宗上的色纸签。" },
  { term: "双评级", en: "Dual Rating", def: "真实性（A–D/U）与响应签级（I–IV）的联合评定。前者回答「是不是」，后者回答「怎么办」。" },
  { term: "围界", en: "Perimeter", def: "已确认异常事件的现场管制边界。围界之内，《日内瓦附加议定书》第 3 条生效。" },
  { term: "总账", en: "The Ledger", def: "全球项目登记总账，2004 年数字化。编号永不复用是总账的第一铁律。" },
  { term: "解密窗口", en: "Declassification Window", def: "档案登记满 50 年自动进入解密评审的制度。今天的一些都市传说，是昨天的解密档案。" },
  { term: "上限评估", en: "Ceiling Assessment", def: "对异常影响范围上限的官方认定，以 FR-EVT-033 为实证基线：最高都市圈级，没有例外。" },
];

/* ---------------- 监测面板 ---------------- */
export const FEED = [
  "OP-07 · 拉帕努伊｜地振读数正常，风化季度采样完成",
  "V-01 · 日内瓦｜季度盘点结束，账实差异 0",
  "CA-AER-004｜第 41 次受控复现：无信号，继续排除",
  "MX-SITE-014｜太阳活动进入低年，围界维持 800m",
  "DAD｜新增接报 12 件，初核队列 3 件",
  "IS-PHE-003｜下一录音窗口按计划开启",
  "EIA｜缔约国年会议程已归档，赔偿复核 0 起",
  "OP-19 · 北乌拉尔｜山口风速 17m/s，观测照常",
  "INT-PHE-007｜本季度辟谣专栏阅读量 +12%",
  "VN-ENT-006｜灯群回应节律实验：第 3 组阳性",
];

export const IMAGES = {
  moai: "https://images.pexels.com/photos/33111964/pexels-photo-33111964.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  pyramid: "https://images.pexels.com/photos/15127135/pexels-photo-15127135.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  fog: "https://images.pexels.com/photos/15222306/pexels-photo-15222306.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  archive: "https://images.pexels.com/photos/16514852/pexels-photo-16514852.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  sea: "https://images.pexels.com/photos/30412425/pexels-photo-30412425.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
};