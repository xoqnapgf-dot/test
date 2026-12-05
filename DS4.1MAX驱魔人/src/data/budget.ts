export type BudgetRow = {
  id: string;
  name: string;
  en: string;
  s1: number;
  s2: number;
  note: string;
};

export const budgetRows: BudgetRow[] = [
  { id: "ip", name: "版权与开发", en: "Rights & development", s1: 6, s2: 6, note: "影视改编权、18个月编剧室、16集剧本、神学/民俗/语言顾问" },
  { id: "direct", name: "导演与剧集统筹", en: "Directing & showrunning", s1: 22, s2: 24, note: "Denis Villeneuve 导演组、单元导演、DGA 薪酬、前期勘景" },
  { id: "cast", name: "演员", en: "Principal cast", s1: 58, s2: 72, note: "13位主要演员、群像与客串、方言/俄语/印地语/拉丁语训练" },
  { id: "write", name: "编剧与制片", en: "Writing & producing", s1: 16, s2: 18, note: "剧集统筹、制片人、文学策划、剧本医生、后期制片" },
  { id: "crew", name: "制作班底", en: "Crew & payroll", s1: 43, s2: 51, note: "摄影、美术、服装、化妆、场务等约620人峰值团队及工会附加费" },
  { id: "stage", name: "棚拍与取景", en: "Stages & locations", s1: 34, s2: 43, note: "亚特兰大7座摄影棚、佛州实景、纽约、路易斯安那、水下棚" },
  { id: "build", name: "实景搭建与陈设", en: "Physical builds & set dressing", s1: 49, s2: 63, note: "3座完整教堂、2层豪宅、学校/港口/地铁/天堂祭坛等62堂实景" },
  { id: "wardrobe", name: "服装 / 妆造 / 特效化妆", en: "Costume, HMU & prosthetics", s1: 14, s2: 16, note: "4,200套服装、天使羽翼假体、烧伤/尸变/蜕皮妆、替身假体" },
  { id: "practical", name: "特技 / 实体特效 / 生物", en: "Stunts, practical FX & creatures", s1: 32, s2: 42, note: "14套实体生物/镜手装置、火烧、坍塌、水下、时间停滞机械平台" },
  { id: "virtual", name: "虚拟制片与特殊拍摄", en: "Virtual production & specialty capture", s1: 16, s2: 18, note: "LED Volume、天使飞行风洞、微缩模型、摄影测量、体积捕捉" },
  { id: "camera", name: "摄影 / 灯光 / 器材", en: "Camera, lighting & grip", s1: 16, s2: 18, note: "Alexa 35 + 65mm 大画幅、球面/变形镜头组、第二组与水下摄影" },
  { id: "post", name: "剪辑 / 调色 / 母版", en: "Editorial, color & mastering", s1: 13, s2: 15, note: "双季剪辑、HDR 杜比视界、Dolby Atmos 母版、IMAX 特别版" },
  { id: "vfx", name: "视觉特效", en: "Visual effects", s1: 128, s2: 152, note: "9,240个镜头、7家主力公司、资产库、Houdini 解算与虚拟人" },
  { id: "sound", name: "声音 / 配乐 / 终混", en: "Sound & music", s1: 14, s2: 18, note: "128人乐团、Sichuan 民歌采风、Dolby Atmos 混录、ADR 多语版" },
  { id: "logistics", name: "物流 / 安保 / 差旅", en: "Logistics, security & travel", s1: 14, s2: 17, note: "A-list 安保、跨国器材运输、4个拍摄单元转场、演员专机" },
  { id: "insurance", name: "保险与法务", en: "Insurance & legal", s1: 9, s2: 9, note: "制作保险、E&O、片场安全、宗教/文化审查法律意见、音乐版权" },
  { id: "finance", name: "完片担保 / 财务 / 融资", en: "Bond, finance & accounting", s1: 16, s2: 18, note: "完片担保约2.5%、审计、资金成本、税务申报与返税折价" },
];

export const BUDGET_TOTAL_DIRECT = budgetRows.reduce((sum, row) => sum + row.s1 + row.s2, 0);
export const CONTINGENCY_RATE = 0.1;
export const BUDGET_CONTINGENCY = BUDGET_TOTAL_DIRECT * CONTINGENCY_RATE;
export const BUDGET_PRODUCTION = BUDGET_TOTAL_DIRECT + BUDGET_CONTINGENCY;
export const MARKETING = 185;
export const ALL_IN_GROSS = BUDGET_PRODUCTION + MARKETING;
export const INCENTIVE_BASE = 162;
export const INCENTIVE_LOW = 120;
export const INCENTIVE_HIGH = 205;
export const ALL_IN_NET = ALL_IN_GROSS - INCENTIVE_BASE;
export const EPISODES = 16;
export const RUNTIME_MINUTES = 1020;
export const VFX_SHOTS = 9240;

export const headline = {
  runtime: "17 小时 00 分",
  runtimeMinutes: RUNTIME_MINUTES,
  episodes: EPISODES,
  seasons: 2,
  direct: BUDGET_TOTAL_DIRECT,
  contingency: BUDGET_CONTINGENCY,
  production: BUDGET_PRODUCTION,
  marketing: MARKETING,
  gross: ALL_IN_GROSS,
  net: ALL_IN_NET,
  vfx: 280,
  vfxShots: VFX_SHOTS,
  months: 38,
  perEpisodeDirect: BUDGET_TOTAL_DIRECT / EPISODES,
  perEpisodeAllIn: ALL_IN_GROSS / EPISODES,
  perMinuteDirect: BUDGET_TOTAL_DIRECT / RUNTIME_MINUTES,
  perMinuteAllIn: ALL_IN_GROSS / RUNTIME_MINUTES,
};

export type Tier = {
  id: string;
  name: string;
  en: string;
  direct: number;
  marketing: number;
  incentives: number;
  vfxShots: number;
  months: number;
  profile: string;
  tradeoff: string;
  recommended?: boolean;
};

export const tiers: Tier[] = [
  {
    id: "premium",
    name: "精品旗舰",
    en: "Premium prestige",
    direct: 420,
    marketing: 82,
    incentives: 60,
    vfxShots: 3200,
    months: 46,
    profile: "两位国际A-list + 亚洲一线，3,200个视效镜头，实景占主导，保留全部案件与主线。",
    tradeoff: "仍能完整讲完两季；但天使战争、天堂与东河对决必须采用更克制的表达，奇观密度明显下降。",
  },
  {
    id: "tentpole",
    name: "电影级旗舰",
    en: "Cinematic tentpole",
    direct: 720,
    marketing: 130,
    incentives: 100,
    vfxShots: 6100,
    months: 42,
    profile: "全明星群像、6,100个镜头、两座核心教堂实景、天堂与港口大场面完整保留。",
    tradeoff: "是本项目最稳的融资方案；但双生天使的顶级羽翼、时间停滞与东河光壁仍需要更长的镜头复用设计。",
  },
  {
    id: "ceiling",
    name: "人类天花板",
    en: "Human ceiling",
    direct: 1100,
    marketing: 185,
    incentives: 162,
    vfxShots: 9240,
    months: 38,
    profile: "本企划推荐方案。全球顶级演员与导演、9,240个视效镜头、实景+实体生物特效优先、双季连拍加速。",
    tradeoff: "成本不是线性买来质量：超过约$1.5B后，新增预算对银幕的边际提升快速下降，因此不建议继续加码。",
    recommended: true,
  },
];

export function tierTotals(tier: Tier) {
  const contingency = tier.direct * CONTINGENCY_RATE;
  const production = tier.direct + contingency;
  const gross = production + tier.marketing;
  return { contingency, production, gross, net: gross - tier.incentives };
}

export type VfxRow = {
  name: string;
  count: number;
  unit: number;
  note: string;
};

export const vfxRows: VfxRow[] = [
  { name: "英雄级镜头", count: 1180, unit: 125000, note: "六翼天使、路西法、天堂天座、东河光壁、灵魂之焰、全CG数字人" },
  { name: "高复杂度镜头", count: 2050, unit: 42000, note: "镜中尸手、爬山虎宅邸、青苔怪、猫形魔宠、学校火光、港口龙卷风" },
  { name: "中等复杂度镜头", count: 3410, unit: 11000, note: "环境延伸、天空替换、修复擦除、超自然光效、人群与城市扩展" },
  { name: "隐形视效 / 清理", count: 2600, unit: 2600, note: "威亚、穿帮、雨雪、血迹、道具延伸等不可见工艺" },
];

export const vfxTotalFromRows = vfxRows.reduce((sum, row) => sum + row.count * row.unit, 0) / 1_000_000;
export const vfxOversight = 280 - vfxTotalFromRows;

export const vendorSplit = [
  { name: "Wētā FX", share: 28, work: "天使羽翼、路西法、实体生物与天堂生物设计", color: "#c7a76e" },
  { name: "DNEG", share: 24, work: "天堂、九重天、数字环境与大规模建筑", color: "#c44b33" },
  { name: "ILM", share: 16, work: "数字人、水下、东河对决与体积捕捉", color: "#a7b7a4" },
  { name: "Framestore", share: 10, work: "镜面空间、藤蔓、时间停滞与光效", color: "#8f9b85" },
  { name: "Rodeo FX", share: 8, work: "纽约、港口与key art级环境延伸", color: "#706b5d" },
  { name: "Important Looking Pirates", share: 6, work: "火、烟、灵魂之焰与破坏解算", color: "#96523e" },
  { name: "MORE VFX 墨境天合", share: 5, work: "中国场景、傩面木剑与中方实拍整合", color: "#7c806d" },
  { name: "其他合作方", share: 3, work: "预演、资产、转制与备用产能", color: "#4b4c43" },
];

export const benchmarks = [
  {
    title: "《指环王：力量之戒》S1",
    figure: "约 $58.1M / 集",
    detail: "8集，报告制作费约$465M，是当前公开剧集单集成本纪录。",
    relevance: "本项目单集直接制作$68.75M，但包含更高密度主演与9,240个视效镜头。",
  },
  {
    title: "《怪奇物语》S4",
    figure: "约 $30M / 集",
    detail: "9集，约$270M；视效与疫情延期是主要成本驱动。",
    relevance: "证明流媒体头部剧集可以承受分钟级电影成本，但本项目跨度更长、世界观更集中。",
  },
  {
    title: "《沙丘2》",
    figure: "$190M / 166min",
    detail: "2,156个视效镜头，约$1.14M/分钟制作成本。",
    relevance: "本项目直接制作约$1.08M/分钟，视觉密度与《沙丘2》同量级，但总时长多出854分钟。",
  },
  {
    title: "《阿凡达：水之道》",
    figure: "$250M 视效 / 4,000+镜头",
    detail: "公开估算约$62.5k/镜头。",
    relevance: "本项目平均$30.3k/镜头；更高比例的钱花在演员、实体搭建和多线拍摄，而非单镜头平均成本。",
  },
  {
    title: "《龙之家族》S1",
    figure: "约 $20M / 集",
    detail: "10集约$200M；首季全球营销据Deadline报道价值超过$100M。",
    relevance: "本项目的宣发$185M只覆盖两季，且以全球同步+限定影院事件发行摊薄。",
  },
];

export const assumptions = [
  "所有金额为 2026 年美元、未计通货膨胀与汇率波动；中国演员费用按国际市场报价与项目周期折算，非公开合同。",
  "制作直接成本为 $1,100M；10% 应急预备金为行业与完片担保常见底线，合计制作成本 $1,210M。",
  "全口径 = 制作成本 $1,210M + 全球发行与宣发 $185M = $1,395M；未计入长期资金利息与潜在补拍。",
  "税费返还为独立现金流：基准 $162M，区间 $120M–$205M；未从制作预算中预先抵扣。净额基准 $1,233M。",
  "单集预算为制作直接成本，不含全球宣发；加10%预备金后单集平均约 $75.6M，全口径单集平均约 $87.2M。",
  "视效镜头按加权单镜头成本估算，不等于供应商正式报价；正式预算需以分镜、预演和投标为准。",
  "38个月为“资金+并行机组+预留供应商产能”下的压缩排期，不代表可以无限缩短；9,240个镜头的合格迭代仍需约18–22个月。",
  "不含中国大陆院线/流媒体发行所需的内容修改、补拍、审查与再版本费用；该部分应另设 $8M–$20M 合规预算。",
  "不含续集《第一册》之后的原著内容、衍生剧、游戏或主题乐园授权。",
  "所有演员、导演与供应商均为“理想阵容/询价目标”，未接触、未报价、未签约；实际以档期、语言、年龄适配与合同为准。",
];

export const risks = [
  {
    name: "头部演员档期冲突",
    level: "高",
    kind: "high",
    mitigation: "双季连拍锁定18个月窗口；先签“窗口协议”再开发；为米拉/费列罗双生角色预留12周补拍；主演保险与替代条款。预留$18M。",
  },
  {
    name: "视效产能与镜头膨胀",
    level: "高",
    kind: "high",
    mitigation: "7家公司分单、预演锁定镜头、资产先行18个月、每周镜头上限；用实体搭建替代40%的数字环境；预留$26M镜头增长池。",
  },
  {
    name: "飓风季 / 海上与水域拍摄",
    level: "中",
    kind: "mid",
    mitigation: "佛州与路易斯安那外景安排在11月–4月；水下与港口戏在亚特兰大/伦敦棚内完成；天气保险与6个备用拍摄日。",
  },
  {
    name: "宗教与文化敏感",
    level: "高",
    kind: "high",
    mitigation: "神学顾问、活态伏都教社群顾问、拉美与印度文化顾问前置；区分“信仰”与“剥削者”；成片前做多轮敏感度测试。",
  },
  {
    name: "成人向内容与年龄呈现",
    level: "中",
    kind: "mid",
    mitigation: "年轻角色由成年演员出演；亲密场面使用亲密协调员、非剥削镜头语言；目标TV-MA/L16；学校虐待议题与专业机构合作。",
  },
  {
    name: "版权与商标",
    level: "高",
    kind: "high",
    mitigation: "影视改编权须由作者、出版社、数字发行方书面厘清；木剑“霜之哀伤”为游戏商标，成片改为原创傩纹木剑；真实品牌全部替换。",
  },
  {
    name: "返税兑现与汇率",
    level: "中",
    kind: "mid",
    mitigation: "不把返税计入制作现金流；Georgia/NY返税按85–92折计入；聘请当地CPA；设置$10M汇率缓冲。",
  },
  {
    name: "双季叙事失焦",
    level: "中",
    kind: "mid",
    mitigation: "8+8结构、每季独立案件闭环、主线节点表；主编剧室与导演组同一份视觉圣经；S2不更换核心导演与DP。",
  },
];

export const sources = [
  {
    title: "原著全文：《留美怪谈之驱魔人手记Ⅰ》宸彬",
    note: "本次企划的实际文本来源。下载正文3,525行；官方标注152,653字、15章，实际正文解析为13章（另有版权页与书名页）。全书逐章读完，并制作情节/人物/案件节点表。",
    url: "https://github.com/zhishixuebao2026/testonly/blob/main/%E7%95%99%E7%BE%8E%E6%80%AA%E8%B0%88%E4%B9%8B%E9%A9%B1%E9%AD%94%E4%BA%BA%E6%89%8B%E8%AE%B0%E2%85%A0.txt",
  },
  {
    title: "Wikipedia — List of most expensive television series",
    note: "核对《力量之戒》S1约$58M/集、$465M制作费、S2 $57.275M，以及《怪奇物语》《龙之堡》等公开估算。",
    url: "https://en.wikipedia.org/wiki/List_of_most_expensive_television_series",
  },
  {
    title: "Wikipedia — Dune: Part Two",
    note: "核对$190M制作预算、2,156个视效镜头、165分钟片长；用于分钟成本与镜头密度对标。",
    url: "https://en.wikipedia.org/wiki/Dune:_Part_Two",
  },
  {
    title: "Forbes — The Highest-Paid Actors of 2025 (2026-03)",
    note: "核对一线演员顶级预付薪酬区间（约$20M–$25M/项目）与明星参与后端分成的市场结构。",
    url: "https://www.forbes.com/sites/mattcraig/2026/03/13/the-highest-paid-actors-of-2025/",
  },
  {
    title: "Forbes — How Christopher Nolan Became ... (2026-07)",
    note: "核对顶级导演$20M预付+毛票房分成的最新市场锚点，用于导演组报价的合理性校验。",
    url: "https://www.forbes.com/sites/mattcraig/2026/07/15/how-christopher-nolan-became-the-biggest-movie-star-in-hollywood/",
  },
  {
    title: "Deadline — House of the Dragon marketing valued at $100M+",
    note: "核对旗舰剧集宣发可达到“院线大片级”P&A规模；本项目两季全球宣发$185M为中等偏上估算。",
    url: "https://deadline.com/2022/08/house-of-the-dragon-hbo-biggest-marketing-campaign-1235096571/",
  },
  {
    title: "Splinde — Film budget contingency guide",
    note: "核对10%应急预备金为完片担保常见硬底线；担保费通常为预算2%–3%。",
    url: "https://www.splinde.io/learn/what-is-film-budget-contingency-how-much-should-it-be",
  },
  {
    title: "Vitrina — VFX cost guide 2026",
    note: "核对视效分层报价：数字人为$40k–$120k/镜头、英雄级CG生物/全CG环境可到$60k–$500k+/镜头；用于加权估算。",
    url: "https://vitrina.ai/blog/vfx-cost-guide/",
  },
  {
    title: "Georgia.org — Film & TV production incentives",
    note: "核对Georgia 20%基础+10%宣传标记、可转让、无年度上限；作为主要拍摄基地的返税依据。",
    url: "https://www.georgia.org/industries/film-entertainment/georgia-film-tv-production/production-incentives/",
  },
  {
    title: "Empire State Development — NY Film Production Tax Credit",
    note: "核对纽约30%基础制作抵免与额外后期奖励；用于纽约单元的返税估算。",
    url: "https://esd.ny.gov/ny-film-production-tax-credit-program",
  },
  {
    title: "Wrapbook — Film industry tax incentives, state-by-state",
    note: "核对Florida当前无州级电影激励，仅有Miami-Dade/北迈阿密等地方基金；因此佛州戏份按“真实性优先、返税为零”建模。",
    url: "https://www.wrapbook.com/blog/film-industry-tax-incentives",
  },
  {
    title: "StudioBinder — DGA director rates",
    note: "核对高预算剧情片的DGA最低薪酬/周与导演雇佣期，作为导演组底价校验。",
    url: "https://www.studiobinder.com/blog/how-much-do-directors-make/",
  },
];
