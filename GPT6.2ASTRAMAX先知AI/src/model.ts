export type Page = 'overview' | 'cost' | 'data' | 'architecture' | 'iteration' | 'sources';
export type Config = { params: number; active: number; tokens: number; gpus: number; mfu: number };
export const DEFAULT: Config = { params: 100, active: 10, tokens: 100, gpus: 100, mfu: 35 };
export const presets: { name: string; code: string; config: Config }[] = [
  { name: '前沿基线', code: 'FRONTIER', config: { params: 10, active: 8, tokens: 30, gpus: 10, mfu: 40 } },
  { name: '极限规模', code: 'GENESIS', config: { ...DEFAULT } },
  { name: '超限探索', code: 'BEYOND', config: { params: 300, active: 10, tokens: 200, gpus: 200, mfu: 30 } },
];
export const bounds: Record<keyof Config, [number, number]> = { params: [1, 300], active: [1, 30], tokens: [1, 500], gpus: [1, 200], mfu: [10, 60] };
export function validConfig(v: unknown): v is Config {
  if (!v || typeof v !== 'object') return false;
  return Object.entries(bounds).every(([k, [lo, hi]]) => { const n = (v as Config)[k as keyof Config]; return typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi; });
}
export function readConfig(): Config {
  try { const v = JSON.parse(localStorage.getItem('nexus-genesis-config-v1') || 'null'); return validConfig(v) ? v : { ...DEFAULT }; } catch { return { ...DEFAULT }; }
}
export function scenarioName(c: Config) { return presets.find(p => Object.keys(DEFAULT).every(k => p.config[k as keyof Config] === c[k as keyof Config]))?.name || '自定义情景'; }
export function fmt(n: number, digits = 1) { return Number(n.toFixed(digits)).toLocaleString('en-US', { maximumFractionDigits: digits }); }
export function calculate(c: Config) {
  const activeT = c.params * c.active / 100;
  const flop = 6 * activeT * 1e12 * c.tokens * 1e12;
  const count = c.gpus * 10000;
  const gpuHours = flop / (989e12 * c.mfu / 100 * 3600);
  const days = gpuHours / count / 24;
  const weightTB = c.params * 2;
  const powerGW = count * 1.2 / 1e6;
  const energyTWh = powerGW * days * 24 / 1000;
  // First-generation cash envelope, not an industry quotation. All items in USD billions.
  const budget = [
    { label: '算力与互联', value: count * 39000 / 1e9, color: '#8760ee', rule: '每卡 3.9 万美元，含主机与集群互联' },
    { label: '基础设施', value: count * 13000 / 1e9, color: '#80a5f6', rule: '每卡 1.3 万美元，含机房、供电与冷却' },
    { label: '数据工程', value: c.tokens * 0.078, color: '#65caba', rule: '每万亿等效 tokens 预留 0.78 亿美元' },
    { label: '研发与运营', value: 5.2 * (0.5 + 0.5 * gpuHours / (6e27 / (989e12 * 0.35 * 3600))), color: '#f2b571', rule: '固定研发 26 亿美元，另加 26 亿美元 × 当前卡时 / 基线 48.15 亿卡时' },
  ];
  const totalB = budget.reduce((n, b) => n + b.value, 0);
  const months = days / 30.4375;
  const years = [+(Math.round((30 + months) / 12 * 2) / 2).toFixed(1), +(Math.round((54 + months) / 12 * 2) / 2).toFixed(1)];
  return { activeT, flop, count, gpuHours, days, weightTB, powerGW, energyTWh, budget, totalB, months, years, daysLow: days * c.mfu / 45, daysHigh: days * c.mfu / 20 };
}
export const navPages: { id: Page; name: string; en: string; description: string; keywords: string }[] = [
  { id: 'overview', name: '研究总览', en: 'RESEARCH OVERVIEW', description: '第一代全模态智能体的全景推演', keywords: '总览 首页 核心指标 概览' },
  { id: 'cost', name: '规模与成本', en: 'SCALE & ECONOMICS', description: '拆解集群投入、训练计算量与研发周期。', keywords: '预算 成本 钱 多久 训练 时间 电力 GPU 美元 硬件 设备' },
  { id: 'data', name: '数据与知识', en: 'DATA & KNOWLEDGE', description: '把海量原始素材，转化为可验证的训练信号。', keywords: '教材 语言 名著 文学 网文 图像 视频 影视 动漫 动画 去重 数据 语料' },
  { id: 'architecture', name: '模型架构', en: 'MODEL ARCHITECTURE', description: '分开核算模型权重、原生工作窗与外部记忆。', keywords: 'MoE 参数 上下文 100M 速度 输出 RAG 检索 向量 KV 性能 存储 量化' },
  { id: 'iteration', name: '自迭代系统', en: 'ITERATION SYSTEM', description: '用独立的验证器区分“提出候选”与“真正变好”。', keywords: '实验 多代理 自我改进 人格 指令 自训练 闭环 测试 自迭代' },
  { id: 'sources', name: '参考资料', en: 'EVIDENCE LIBRARY', description: '关键论据、适用范围与本地原文，一一对应。', keywords: '文献 论文 来源 参考 事实 证据 原文 研究' },
];
export const corpus = [
 { name: '语言与学科教材', en: 'TEXTBOOKS', type: '文本', share: 25, color: '#875fee', detail: '多语言语法、课后习题和学科教材。保留章节、图表与推导的关联，按版本去重；以未见过的题目检查迁移能力。' },
 { name: '文学与叙事作品', en: 'LITERATURE', type: '文本', share: 15, color: '#a887ed', detail: '经典文学与优质网文用于叙事、风格与长程指代学习。去除转载与重复章节，并标注虚构属性，避免把情节当作史实。' },
 { name: '图像与视觉知识', en: 'VISION', type: '图像', share: 15, color: '#7b9fef', detail: '照片、图表、艺术图像与带坐标的说明一起入库。以视觉相似度聚类，保留罕见视角，用跨图问答检查是否真的看懂。' },
 { name: '影视与音视频', en: 'AUDIOVISUAL', type: '音视频', share: 25, color: '#68c5c0', detail: '保存镜头边界、动作前后顺序、音轨与时间戳。关键帧承担静态识别，短片段承担运动理解；逐帧拆图不能替代时序学习。' },
 { name: '数学与可执行程序', en: 'FORMAL DATA', type: '文本', share: 10, color: '#e4b16d', detail: '证明步骤、可运行程序与单元测试提供可计算反馈。训练集与评测集按题目族隔离，保留反例和失败轨迹。' },
 { name: '可复核的实验记录', en: 'EXPERIMENTS', type: '实验', share: 10, color: '#90b794', detail: '记录物理模拟的条件、测量、对照与误差。仿真数据明确标记，不把模拟成功等同于真实世界验证。实体实验需设备校准与人工复核。' },
];
export function kvTB(contextTokens: number) { return 2 * 126 * 8 * 128 * 2 * contextTokens / 1e12; }
