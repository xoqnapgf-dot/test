# 底稿：价格与口径核实（仅留项目内，不进成品页面）

> 规则：成品页面里的每个价格 / 日期 / 规则只从本表取。"已核"= 在官方页面原文里直接读到；"转引"= 官方页没能直取，多个第三方一致转引；"待核"= 未能取到官方原文，页面里已标注。
> 检索时间：2026-12 初（导出时间 2026-12-01 11:41）。单位均为 USD / 百万 token（MTok）。

## A. 价目（官方 API 标价）

| # | 计价族 | 输入(未命中) | 缓存命中 | 输出 | 状态 | 来源 |
|---|---|---|---|---|---|---|
| 1 | DeepSeek V4.1 Flash（API 名 deepseek-flash，版本 DeepSeek-V4.1-Flash-1017）峰时 | 0.30 | 0.006 | 1.20 | 已核 | https://api-docs.deepseek.com/quick_start/pricing |
| 1b | 同上 闲时（峰时的一半） | 0.15 | 0.003 | 0.60 | 已核 | 同上 脚注(2) |
| 2 | DeepSeek V4 Pro（0813）峰时 | 1.32 | 0.044 | 3.96 | 已核 | 同上 |
| 2b | 同上 闲时 | 0.66 | 0.022 | 1.98 | 已核 | 同上 |
| 3 | GLM-5.3-Flash | 0.15 | 0.03 | 0.50 | 已核 | https://docs.z.ai/guides/overview/pricing |
| 4 | GLM-5.3 | 1.40 | 0.26 | 4.40 | 已核 | 同上 |
| 5 | GLM-5.3-FlashX（含 -Legal） | 0.37 | 0.075 | 1.25 | 已核 | 同上 |
| 6 | Tencent Hy4 Flash（hy4-flash）list | 0.070 | 0.003 | 0.281 | 转引（TokenHub 国际站；活动页摘要一致） | https://www.tencentcloud.com/act/pro/tokenhub ；https://techjacksolutions.com/ai-tools/tencent/hy4-flash-pricing-and-api/ |
| 7 | Tencent Hy4 list | 0.834 | 0.042 | 2.501 | 转引 | 同上 ；https://tokencost.app/blog/tencent-hy4-pricing |
| 8 | Tencent Hy3 list | 0.132 | 0.033 | 0.528 | 待核（官方页未直取；stork.ai / secondtalent / techjacksolutions 一致） | https://www.stork.ai/en/tencent-hunyuan |
| 9 | Qwen3.8-Flash（新加坡/International，≤1M） | 0.15 | 0.03（隐式缓存=输入价 20%） | 0.47 | 已核 | https://www.alibabacloud.com/help/en/model-studio/model-pricing ；缓存规则 https://www.alibabacloud.com/help/en/model-studio/context-cache |
| 10 | Qwen3.8-Max（International，≤1M） | 2.00 | 0.40（20%） | 6.00 | 已核 | 同上 |
| 11 | Kimi K3.1 Pro | 2.00 | 0.20 | 10.00 | 已核 | https://platform.moonshot.ai/docs/pricing/chat |
| 12 | Kimi K3 | 3.00 | 0.30 | 15.00 | 已核 | 同上 |
| 13 | MiMo-V2.6-Pro | 0.435 | 0.0036 | 0.87 | 已核 | https://mimo.mi.com/models/en-US/mimo-v2.6-pro |
| 14 | MiniMax-M3.1-Flash | 0.15 | 0.015 | 0.60 | 已核 | https://platform.minimax.io/docs/guides/pricing-paygo |
| 15 | Gemini 3.8 Flash（introductory，至 2026-12-31；2027-01-01 起 1.50/0.15/7.50） | 0.75 | 0.075 | 3.75（含思考） | 已核 | https://ai.google.dev/gemini-api/docs/pricing |
| 16 | Claude Opus 4.6 | 5.00 | 0.50 | 25.00 | 已核 | https://platform.claude.com/docs/en/about-claude/pricing |
| 17 | Claude Sonnet 4.6 | 3.00 | 0.30 | 15.00 | 已核 | 同上 |

## B. 规则与限时优惠

- DeepSeek 峰时 = UTC 01:00–04:00 与 06:00–10:00，周一至周五，中国法定节假日除外；其余时间（含周末、节假日全天）为闲时，闲时价 = 峰时价 × 50%。来源同 A1。2026-11 无中国法定节假日（待核：按常识，国庆在 10 月；11 月无）。
- DeepSeek 旧名 deepseek-v4-flash 已退役，请求由 V4.1-Flash-1017 承接并按 Flash 价计费（A1 脚注 1）→ 数据里 deepseek-v4-flash-1017 / deepseek-v4.1-flash-max / …-sg 全部按 Flash 计。"-max" 视为推理强度档位，价同 Flash（推断）。
- Hy4 Flash：TokenHub 上线折扣 50%，至 2026-11-30 12:00（北京时间）；WorkBuddy 内同期免费。（转引：techjacksolutions / tokencost.app）。页面默认按 list，提供"计入限时折扣"开关。
- Hy4：TokenHub 折扣 50% 至 2026-12-31 23:59:59（北京时间）。（转引：secondtalent / tokencost.app）。同上开关。
- Hy4 Flash 发布日 2026-11-16（转引）。与数据吻合：hy4flash-free 在数据里首次出现于 2026-11-16。
- Qwen：缓存命中价按"隐式缓存 = 输入价 20%"计（官方文档：implicit cache hit typically billed at 20%）；若使用显式缓存则为 10%，日志无法区分，取较保守的 20%。
- Kimi K3 系列另有缓存写入费（5 分钟 $2/MTok、1 小时 $4/MTok，K3.1 Pro），导出数据没有写入量，未计入。Anthropic 缓存写入同理未计入。
- Z.ai 缓存存储费："Limited-time Free"，未计。

## C. 模型别名归并（数据里的名字 → 计价族）

- 数据里 按天表 的 model 字段是"上游真实模型名"（已核：与 04 表上游模型逐项吻合，见 scripts/build-data.py 的 coverage 输出）。
- DeepSeek V4.1 Flash：deepseek-v4.1-flash、deepseek-v4.1-flash-1017、deepseek-v4.1-flash-max、deepseek-v4.1-flash-sg、deepseek-v4-flash-1017、sn-deepseek-v4-1-flash-1017、DeepSeek-V4.1-Flash、DeepSeek-Flash。
- GLM-5.3-Flash：glm-5.3-flash、GLM-5.3-Flash、glm5.3-flash、sn-glm-5-3-flash。
- Hy4 Flash：hy4flash-free、hy4flash。Hy4：hy4free、hy4std、hy4（推断："free"为 WorkBuddy 内免费档名）。Hy3：hy3、hy3-b、hy3-c、hy3-x（推断：同族变体，按 Hy3 价）。
- Kimi K3.1 Pro：kimi-k3.1-pro、kimi-k3-1（推断）。Kimi K3：sn-kimi-k3（实际承接上游）、kimi-k3-max（推断，403 token）。**注意**：请求名 kimi-k3.1-pro 经 raccoon 实际由 sn-kimi-k3 承接 26.9M token，按承接模型 K3 计价。
- MiniMax M3.1 Flash：minimax-m3.1-flash、MiniMax-M3.1-Flash、space-bunny（space-bunny 为 M3.1 Flash 的隐名预览版：https://shattered.io/minimax-m3-1-flash-space-bunny-reveal-2026/ 转引，MiniMax 官方推文原文待核）。
- 未能归并（共 129,633 token，占 0.001%）：高级(127,909)、auto、auto-fast、Step-5-Preview、kimi-k2.8-preview——不计价，页面如实列出。

## D. 数据口径事实（来自导出包，逐项核对）

- 总请求 70,850；成功 67,775；总 token 12,410,867,825；输入 12,369,782,619；输出 41,085,206；缓存命中 9,208,492,241；命中率 74.44%（= 命中 / 输入）。
- **按天表只覆盖 API 密钥流量：70,318 请求 / 12,394,674,299 token / 网关费用 $445.4827。缺的 532 请求 / 16,193,526 token / $6.3806 是 assistant、model_test、assistant_title、checkin_keepalive 四类内部流量**（与 05 客户端汇总逐项相等）。页面里"按天"图只含前者；总额含全部。
- 网关自记费用合计 $451.8634；其中大量请求"未定价"（按天表合计 35,790 个未定价请求）。
- 网关自记价与官方价的差异（用于"对账"章节）：
  - ds-flash（trae / raccoon / workbuddy-intl 等别名通道）网关记 $0；codearts 的 deepseek-v4.1-flash* 记价 ≈ 闲时价（codearts 805.9M token 记 $20.71，按闲时价复算 ≈ $20.3）。
  - glm-5.3-flash 网关记价 ≈ GLM-5.3-FlashX 价（workbuddy 211.5M 命中 token 记 $19.85 ≈ 211.5×0.075 + 少量未命中/输出）。
- trae provider 缓存命中恒为 0（2.26B token），其余有缓存的 provider 命中率 70–98% → 判断为 trae 通道不上报缓存字段（推断）。页面提供两种口径：按上报（全按未命中）/ 按同模型其它通道的命中率估计（默认）。
- 所有 20 个额度快照账号的套餐均为 Free / 免费 / 个人免费版 / Trial / 奖励积分 → 支撑"实付 $0"的口径（推断；导出包无支付记录）。
- 输入/输出拆分：导出只在 账号 / 客户端 维度给了输入输出；provider×模型 维度只有总量与缓存命中。页面里模型维度的输出量 = 该 provider 真实输出总量按 token 占比分摊（最大余数法，总和与导出逐 token 相等；单行输出不超过 总 token − 缓存命中）。——估算。
- 日期归属：按天表以导出方本地日界（推测为 UTC+8）；DeepSeek 峰时按 UTC 划分，无小时级数据，无法精确分摊 → 页面提供"工作日峰时占比"滑杆，默认 7/24（时钟均匀分布假设）；周末恒按闲时（官方规则）。
- 2026-11-14/15/21/22/28/29 为周末（2026-11-30 为周一，推算）。

## E. 回查记录

- 交叉校验：scripts/reference_calc.py（Python 独立实现）与前端引擎在同一口径下一致：默认 $477.52、全闲时 $451.98、全峰时 $551.xx、最坏（全峰时 + trae 全未命中）$1,051.27（页面最坏预设读数 $1,051.27 ✓）。
- 回查修正：① 导出总览与按天表不一致（按天表缺 532 个内部流量请求）→ 已在页面说明并分开统计；② 按天表模型名实为上游名 → 日权重改按上游名归族；③ 最初文案误称"11 月 14–16 日单日均 ≥14 亿"，实际 11-15 为 9.7 亿，已改为 14、16、17 日；④ 渠道接力叙述按 usage.json 逐日核对后重写；⑤ 网关 glm-5.3-flash 记价 ≈ FlashX 价、ds-flash 别名通道记 $0，为复算结论，写入"捌 · 对账"。
- 仍为待核/推断：Hy3 官方页价（转引）；hy4free→Hy4、hy3-b/c/x→Hy3、kimi-k3-1→K3.1 Pro、space-bunny→M3.1 Flash 的归并；实付 $0；DeepSeek 工作日峰时占比；trae 缓存。
