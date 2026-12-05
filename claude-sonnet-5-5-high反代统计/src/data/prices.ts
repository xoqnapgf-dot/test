/**
 * 官方 API 价目表（USD / 百万 token）。
 * 每一条都对应 docs/pricing-ledger.md 里的一行；status 与底稿一致：
 *   verified = 官方页面原文直接读到；relayed = 官方渠道转引、多源一致；pending = 未取到官方原文。
 */
export type Status = "verified" | "relayed" | "pending";
export type Rate = { in: number; hit: number; out: number };
export type Fam = {
  key: string;
  name: string;
  vendor: string;
  color: string;
  rate: Rate;
  /** 闲时价（仅 DeepSeek：峰时价的 50%） */
  off?: Rate;
  /** 官方限时折扣系数（可开关） */
  promo?: { factor: number; text: string };
  status: Status;
  sources: { label: string; url: string }[];
  note?: string;
  aliases: string[];
};

export const FAMS: Fam[] = [
  {
    key: "ds-flash",
    name: "DeepSeek V4.1 Flash",
    vendor: "DeepSeek",
    color: "#C2402A",
    rate: { in: 0.3, hit: 0.006, out: 1.2 },
    off: { in: 0.15, hit: 0.003, out: 0.6 },
    status: "verified",
    sources: [{ label: "api-docs.deepseek.com / pricing", url: "https://api-docs.deepseek.com/quick_start/pricing" }],
    note: "峰时 UTC 01–04、06–10（周一至周五，法定节假日除外），其余时间为闲时，闲时价为峰时价的 50%。",
    aliases: [
      "ds-flash",
      "deepseek-v4.1-flash",
      "deepseek-v4.1-flash-1017",
      "deepseek-v4.1-flash-max",
      "deepseek-v4.1-flash-sg",
      "deepseek-v4-flash-1017",
      "sn-deepseek-v4-1-flash-1017",
    ],
  },
  {
    key: "glm-5.3-flash",
    name: "GLM-5.3-Flash",
    vendor: "Z.ai 智谱",
    color: "#2F5D8A",
    rate: { in: 0.15, hit: 0.03, out: 0.5 },
    status: "verified",
    sources: [{ label: "docs.z.ai / pricing", url: "https://docs.z.ai/guides/overview/pricing" }],
    note: "缓存存储费标注 Limited-time Free，未计。",
    aliases: ["glm-5.3-flash", "GLM-5.3-Flash", "glm5.3-flash", "sn-glm-5-3-flash"],
  },
  {
    key: "hy4-flash",
    name: "Hy4 Flash",
    vendor: "腾讯混元",
    color: "#D8A31E",
    rate: { in: 0.07, hit: 0.003, out: 0.281 },
    promo: { factor: 0.5, text: "TokenHub 上线折扣 50%，至 11-30 12:00（北京时间）" },
    status: "relayed",
    sources: [
      { label: "tencentcloud.com / TokenHub", url: "https://www.tencentcloud.com/act/pro/tokenhub" },
      { label: "techjacksolutions 转引", url: "https://techjacksolutions.com/ai-tools/tencent/hy4-flash-pricing-and-api/" },
    ],
    note: "发布于 2026-11-16，与数据中 hy4flash-free 首次出现的日期吻合；WorkBuddy 内同期免费。",
    aliases: ["hy4flash-free", "hy4flash"],
  },
  {
    key: "hy3",
    name: "Hy3",
    vendor: "腾讯混元",
    color: "#A8642B",
    rate: { in: 0.132, hit: 0.033, out: 0.528 },
    status: "pending",
    sources: [{ label: "stork.ai 转引 TokenHub", url: "https://www.stork.ai/en/tencent-hunyuan" }],
    note: "官方页未能直接读取，三个第三方站点一致转引 TokenHub 价目；hy3-b / hy3-c / hy3-x 按同族变体计（推断）。",
    aliases: ["hy3v", "hy3-b", "hy3-c", "hy3-x", "hy3"],
  },
  {
    key: "hy4",
    name: "Hy4",
    vendor: "腾讯混元",
    color: "#9B2C4F",
    rate: { in: 0.834, hit: 0.042, out: 2.501 },
    promo: { factor: 0.5, text: "TokenHub 折扣 50%，至 12-31（北京时间）" },
    status: "relayed",
    sources: [
      { label: "tencentcloud.com / TokenHub", url: "https://www.tencentcloud.com/act/pro/tokenhub" },
      { label: "tokencost.app 转引", url: "https://tokencost.app/blog/tencent-hy4-pricing" },
    ],
    note: "hy4free / hy4std 按 Hy4 计（推断：free 为 WorkBuddy 内的免费档名）。",
    aliases: ["hy4free", "hy4std"],
  },
  {
    key: "qwen3.8-flash",
    name: "Qwen3.8-Flash",
    vendor: "阿里云百炼",
    color: "#3E8E6B",
    rate: { in: 0.15, hit: 0.03, out: 0.47 },
    status: "verified",
    sources: [
      { label: "alibabacloud.com / model-pricing", url: "https://www.alibabacloud.com/help/en/model-studio/model-pricing" },
      { label: "context-cache 规则", url: "https://www.alibabacloud.com/help/en/model-studio/context-cache" },
    ],
    note: "International（新加坡）价，≤1M 输入。命中价按隐式缓存 = 输入价 20% 计（显式缓存为 10%，日志无法区分，取保守值）。",
    aliases: ["qwen3.8-flash", "Qwen3.8-Flash"],
  },
  {
    key: "kimi-k3",
    name: "Kimi K3",
    vendor: "Moonshot",
    color: "#4A4A8F",
    rate: { in: 3, hit: 0.3, out: 15 },
    status: "verified",
    sources: [{ label: "platform.moonshot.ai / pricing", url: "https://platform.moonshot.ai/docs/pricing/chat" }],
    note: "请求名 kimi-k3.1-pro 经 raccoon 实际由 sn-kimi-k3 承接，按承接模型计价。缓存写入费无数据，未计。",
    aliases: ["sn-kimi-k3", "kimi-k3-max"],
  },
  {
    key: "kimi-k3.1-pro",
    name: "Kimi K3.1 Pro",
    vendor: "Moonshot",
    color: "#7A5C9E",
    rate: { in: 2, hit: 0.2, out: 10 },
    status: "verified",
    sources: [{ label: "platform.moonshot.ai / pricing", url: "https://platform.moonshot.ai/docs/pricing/chat" }],
    note: "kimi-k3-1 按 K3.1 Pro 计（推断）。缓存写入费无数据，未计。",
    aliases: ["kimi-k3.1-pro", "kimi-k3-1"],
  },
  {
    key: "glm-5.3",
    name: "GLM-5.3",
    vendor: "Z.ai 智谱",
    color: "#6FA3C7",
    rate: { in: 1.4, hit: 0.26, out: 4.4 },
    status: "verified",
    sources: [{ label: "docs.z.ai / pricing", url: "https://docs.z.ai/guides/overview/pricing" }],
    aliases: ["glm-5.3"],
  },
  {
    key: "minimax-m3.1-flash",
    name: "MiniMax M3.1 Flash",
    vendor: "MiniMax",
    color: "#C4A94A",
    rate: { in: 0.15, hit: 0.015, out: 0.6 },
    status: "verified",
    sources: [{ label: "platform.minimax.io / pricing", url: "https://platform.minimax.io/docs/guides/pricing-paygo" }],
    note: "space-bunny 为 M3.1 Flash 的隐名预览版（第三方转引，官方原文待核）。",
    aliases: ["minimax-m3.1-flash", "space-bunny"],
  },
  {
    key: "mimo-v2.6-pro",
    name: "MiMo-V2.6-Pro",
    vendor: "小米 MiMo",
    color: "#5E7F5B",
    rate: { in: 0.435, hit: 0.0036, out: 0.87 },
    status: "verified",
    sources: [{ label: "mimo.mi.com / mimo-v2.6-pro", url: "https://mimo.mi.com/models/en-US/mimo-v2.6-pro" }],
    aliases: ["mimo-v2.6-pro"],
  },
  {
    key: "qwen3.8-max",
    name: "Qwen3.8-Max",
    vendor: "阿里云百炼",
    color: "#2A7F86",
    rate: { in: 2, hit: 0.4, out: 6 },
    status: "verified",
    sources: [{ label: "alibabacloud.com / model-pricing", url: "https://www.alibabacloud.com/help/en/model-studio/model-pricing" }],
    note: "命中价按隐式缓存 20% 计。",
    aliases: ["Qwen3.8-Max", "qwen3.8-max-max"],
  },
  {
    key: "gemini-3.8-flash",
    name: "Gemini 3.8 Flash",
    vendor: "Google",
    color: "#7C8FA6",
    rate: { in: 0.75, hit: 0.075, out: 3.75 },
    status: "verified",
    sources: [{ label: "ai.google.dev / pricing", url: "https://ai.google.dev/gemini-api/docs/pricing" }],
    note: "introductory 价，至 2026-12-31；2027-01-01 起翻倍。输出价含思考 token。high / medium 思考档同价。",
    aliases: ["gemini-3.8-flash-high", "gemini-3.8-flash-medium"],
  },
  {
    key: "claude-opus-4.6",
    name: "Claude Opus 4.6",
    vendor: "Anthropic",
    color: "#2B2622",
    rate: { in: 5, hit: 0.5, out: 25 },
    status: "verified",
    sources: [{ label: "platform.claude.com / pricing", url: "https://platform.claude.com/docs/en/about-claude/pricing" }],
    note: "缓存写入费无数据，未计。",
    aliases: ["claude-opus-4-6", "claude-opus-4-6-thinking"],
  },
  {
    key: "claude-sonnet-4.6",
    name: "Claude Sonnet 4.6",
    vendor: "Anthropic",
    color: "#8B7F6E",
    rate: { in: 3, hit: 0.3, out: 15 },
    status: "verified",
    sources: [{ label: "platform.claude.com / pricing", url: "https://platform.claude.com/docs/en/about-claude/pricing" }],
    aliases: ["claude-sonnet-4-6", "claude-sonnet-4-6-thinking"],
  },
  {
    key: "glm-5.3-flashx",
    name: "GLM-5.3-FlashX",
    vendor: "Z.ai 智谱",
    color: "#9DB7CC",
    rate: { in: 0.37, hit: 0.075, out: 1.25 },
    status: "verified",
    sources: [{ label: "docs.z.ai / pricing", url: "https://docs.z.ai/guides/overview/pricing" }],
    aliases: ["glm-5.3-flashx-legal"],
  },
  {
    key: "ds-pro",
    name: "DeepSeek V4 Pro",
    vendor: "DeepSeek",
    color: "#E08A6E",
    rate: { in: 1.32, hit: 0.044, out: 3.96 },
    off: { in: 0.66, hit: 0.022, out: 1.98 },
    status: "verified",
    sources: [{ label: "api-docs.deepseek.com / pricing", url: "https://api-docs.deepseek.com/quick_start/pricing" }],
    aliases: ["deepseek-v4-pro"],
  },
];

export const FAM_BY_KEY: Record<string, Fam> = Object.fromEntries(FAMS.map((f) => [f.key, f]));

export const UNPRICED_COLOR = "#BDB29C";

export const STATUS_LABEL: Record<Status, string> = {
  verified: "官方页已核",
  relayed: "官方渠道转引",
  pending: "待核",
};

/** 参照系（假设性对照，非等效替代）：同一份 token 结构按其它官方价会是多少 */
export const REFERENCE = ["claude-sonnet-4.6", "claude-opus-4.6", "gemini-3.8-flash", "kimi-k3.1-pro"];
