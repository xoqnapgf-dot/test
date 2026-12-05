# 核查底稿（_facts_ledger.md）— 仅留项目目录用于事实与数字核对，不进入成品构建

## 一、原始导出包实测数据（来源：https://github.com/xoqnapgf-dot/test/blob/main/%E4%B8%B4%E6%97%B6/%E6%98%8E%E7%BB%86%E5%AF%BC%E5%87%BA-20261201.zip）
- 导出时间：2026-12-01 11:41；数据跨度：2026-11-09 至 2026-11-30（共 22 天有记录）；来源：压缩包内 `00_总览.md`
- 压缩包实含文件：10 个文件（`00_总览.md`、`01_按天汇总.csv`、`02_按账号汇总.csv`、`03_按provider汇总.csv`、`04_按模型汇总.csv`、`05_按客户端汇总.csv`、`06_按状态码汇总.csv`、`08_账号额度快照.json`、`09_日志.csv`、`10_request_daily_原始.json`）；注：`00_总览.md` 清单提到的 `07_原始请求明细.jsonl` 未打包在压缩包内；来源：压缩包目录列表
- 总请求数（全口径，含面板内部请求）：70,850；成功数（HTTP 200）：67,775；总成功率：95.66%；来源：`00_总览.md`、`02_按账号汇总.csv`、`03_按provider汇总.csv`、`04_按模型汇总.csv`、`05_按客户端汇总.csv`、`06_按状态码汇总.csv`
- 总 Token（全口径）：12,410,867,825；总输入 Token：12,369,782,619（99.6690%）；总输出 Token：41,085,206（0.3310%）；总缓存命中 Token：9,208,492,241（占总输入 74.4434%）；总未命中输入 Token：3,161,290,378；来源：`00_总览.md`、`02_按账号汇总.csv`
- 导出库自带费用合计（全口径）：$451.863370 USD（`00_总览.md` 记为 $451.8634 USD）；来源：`00_总览.md`、`04_按模型汇总.csv`
- 按天表口径差异核对：`01_按天汇总.csv` 与 `10_request_daily_原始.json` 仅统计 API 网关外部流量（`deepseek-harness` 29,529 + `other` 40,789 = 70,318 次请求，12,394,674,299 Token，缓存命中 9,195,518,969，库记账费用 $445.482737，未定价请求 35,790 次），与全口径相差正好 532 次面板内部请求（`assistant` 206 + `model_test` 294 + `assistant_title` 4 + `checkin_keepalive` 28，共 16,193,526 Token，库记账费用 $6.380633）；来源：跨表精确对账
- 维度规模：22 天日记录、22 个 Provider（含 1 项`(未知)`）、41 个账号记录（`02_按账号汇总.csv` 共 41 行，含 2 项`(未知)`）、153 条路由明细（`04_按模型汇总.csv` 共 153 行，其中 83 行总 Token > 0、70 行总 Token = 0；归一化为 42 个非零上游模型 ID）、6 类客户端、14 种 HTTP 状态码、20 份账号额度快照、8,801 条网关日志（2026-11-11 01:26:13 至 2026-12-01 11:41:35）；来源：压缩包全量文件解析
- 实际直接付费实证：`08_账号额度快照.json` 中 20 个账号全部显示为免费/体验/签到/裂变/奖励积分（WorkBuddy/WorkBuddy-Intl: Free 免费 + 拉新/裂变权益包；Trae: 免费 + 新用户福利 2000 + 每日签到奖励 + 每月登录赠送；CodeArts: Trial + 按需付费积分 0/0 + 赠送积分；Raccoon: plan=none + 充值积分 0 + 奖励积分；Loomy: 永久积分 0 + 每日赠送积分 5000；AutoClaw/AutoClaw-Intl: 奖励积分 400/94；QwenWork: 个人免费版），实际直接现金支出核定为 $0.00（前端支持用户自定义填入额外代理/会员沉没成本）；来源：`08_账号额度快照.json`
- 自动签到与调度日志：`09_日志.csv` 共 8,801 条，其中 `account` 4,704 条、`model` 1,602 条、`plugin` 1,381 条、`server` 281 条、`maintenance` 267 条、`checkin` 253 条（其中 119 次非零成功领取，每天 00:01 自动执行）、`auth` 215 条、`config` 49 条、`update` 42 条、`upstream` 7 条；含 36 条手动模型映射变更记录、372 条「模型全候选账号限额熔断」与 134 条单账号限额提示（含“限额”字样共 506 条）；来源：`09_日志.csv`
- Trae 零缓存上报异常：`trae` 共消耗 2,258,819,379 Token（输入 2,250,883,221，输出 7,936,158），其中 `deepseek-v4.1-flash-max` 占 2,203,270,076 Token，但 `缓存命中token` 为 0（0.0%）；同期非 Trae 渠道的 DeepSeek-V4.1-Flash 实测缓存命中率为 88.88%（3,142,704,702 / 3,535,899,955）；来源：`02_按账号汇总.csv`、`04_按模型汇总.csv`
- 供应商内输出 Token 拆分说明：`04_按模型汇总.csv` 仅含总 Token 与缓存命中 Token，不含逐行输出 Token；本系统严格依据 `02_按账号汇总.csv` 中每个 Provider 的精确`输入token`与`输出token`实测值，按各行未缓存余量比例在 Provider 内守恒拆分，保证汇总后全量输入=12,369,782,619、输出=41,085,206（0.3310%）精确守恒[方法注记]；来源：`02_按账号汇总.csv`、`04_按模型汇总.csv`

## 二、Agent2API 项目背景与官方汇率
- Agent2API 是开源本地反向代理与 OpenAI 兼容网关，复用桌面客户端（WorkBuddy、Raccoon、AutoClaw、CodeArts、Trae、Loomy、Accio、Qoder、ZCode、Antigravity 等）登录态并支持凭证续期与定时签到；来源：https://github.com/aimod-cc/agent2api/blob/main/README.md
- 2026 年 11 月欧洲央行（ECB）美元兑人民币月均汇率：1 USD = 6.6687 CNY（范围 6.6483–6.6728）；来源：https://fxrates.com/history/usd-to-cny-rate/2026 及 https://www.exchange-rates.org/exchange-rate-history/usd-cny-2026

## 三、各模型官方 API 定价底稿（单位：USD / 百万 Token，核对时间范围 2026 年 9–11 月）
- DeepSeek-V4.1-Flash（含 `deepseek-v4.1-flash-max`/`-1017`/`-sg`/`sn-deepseek-v4-1-flash-1017`/`deepseek-v4-flash-1017`/`deepseek-flash`）：官方高峰价 输入 $0.30、缓存命中 $0.006、输出 $1.20；官方谷时价（5 折）输入 $0.15、缓存命中 $0.003、输出 $0.60（2026-09-10 生效，10-17 更新版沿用）；来源：https://deepseek.ai/pricing ，https://benchlm.ai/deepseek/api-pricing ，https://www.aipricing.guru/deepseek-pricing/
- DeepSeek-V4-Pro（`deepseek-v4-pro`）：官方高峰价 输入 $1.32、缓存命中 $0.044、输出 $3.96；官方谷时价 输入 $0.66、缓存命中 $0.022、输出 $1.98（2026-08-16 生效）；来源：https://deepseek.ai/pricing ，https://benchlm.ai/deepseek/api-pricing
- GLM-5.3-Flash（含 `glm-5.3-flash`/`glm5.3-flash`/`sn-glm-5-3-flash`）：Z.AI 国际官方标准价 输入 $0.15、缓存命中 $0.030、输出 $0.50（2026-08-26 发布，9 月 9 日 5 折首发活动结束）；智谱国内 BigModel 官方价 输入 ¥0.80、缓存命中 ¥0.23、输出 ¥2.80（折 $0.120 / $0.0345 / $0.420 @ 6.6687）；来源：https://x.com/Zai_org/status/2092616209426493766 ，https://nhimg.org/glm-5-3-model-profile ，https://www.aidailyinsights.cn/pricing/glm-5-3-flash/
- GLM-5.3（`glm-5.3`）：Z.AI 国际官方标准价 输入 $1.40、缓存命中 $0.26、输出 $4.40；智谱国内官方价 输入 ¥8、缓存命中 ¥2、输出 ¥28（折 $1.200 / $0.300 / $4.199）；来源：https://api.foo/docs/en/glm-api/ ，https://mofcloud.com/blog/2026-11-19-chinese-llm-api-pricing ，https://yuanshenjian.cn/articles/glm-model-family-notes
- GLM-5.3-FlashX-Legal（`glm-5.3-flashx-legal`）：Z.AI 国际官方标准价 输入 $0.37、缓存命中 $0.075、输出 $1.25；智谱国内 FlashX 价 输入 ¥2、缓存命中 ¥0.57、输出 ¥7；来源：https://nhimg.org/glm-5-3-model-profile ，https://developer.puter.com/tutorials/zai-glm-api-pricing/
- Tencent Hy4 Flash（`hy4flash-free`/`hy4flash`）：2026-11-16 发布，腾讯云 TokenHub 官方标准价 输入 $0.070、缓存命中 $0.003、输出 $0.281；11 月 16–30 日 TokenHub 限时 5 折活动价 $0.035 / $0.0015 / $0.1405（WorkBuddy 同期免费体验）；来源：https://ai-tldr.dev/releases/tencent-hy4-flash/ ，https://www.llm-releases.com/models/hy4-flash ，https://www.kucoin.com/news/flash/tencent-hunyuan-launches-hy4flash-with-224b-parameters-and-1m-context
- Tencent Hy4（`hy4free`/`hy4std`）：2026-11-04 正式版发布，腾讯官方标准价 输入 $0.834、缓存命中 $0.042、输出 $2.501（国内人民币价 ¥6 / ¥0.3 / ¥18）；TokenHub 至 2026-12-31 限时 5 折价 $0.417 / $0.021 / $1.2505；来源：https://hy.tencent.ai/research/hy4 ，https://www.digitalapplied.com/blog/tencent-hy4-release-what-is-confirmed ，https://trendblog.net/tencent-publishes-hy4-a-770b-open-weight-model-with-a-1m-token-context-under-a-custom-licence/
- Tencent Hy3（`hy3` 及 WorkBuddy 内部变体 `hy3-b`/`hy3-c`/`hy3-x`）：2026-07-06 发布，腾讯官方 TokenHub 价 输入 $0.132、缓存命中 $0.033、输出 $0.528（国内人民币价 ¥1 / ¥0.25 / ¥4，折 $0.150 / $0.0375 / $0.600）；注：`hy3-b`/`hy3-c`/`hy3-x` 为 WorkBuddy 平台内 Hy3 变体标识（日志证实 `hy3v` 先映射 `hy3` 后切 `hy3-b`），按 Hy3 官方单价归类核算[归类估算]；来源：https://www.developersdigest.tech/models/provider/tencent ，https://www.activepieces.com/blog/tencent-hunyuan-api-pricing-every-model-tier-2026 ，https://q.futunn.com/feed/116871923302404?lang=en-us
- Qwen3.8-Flash（`qwen3.8-flash`/`qwen3.8-flash-max`）：阿里云 Model Studio 国际站官方价 输入 $0.15、缓存命中 $0.016、输出 $0.47；国内人民币价 ¥0.80 / ¥0.10 / ¥2.70（折 $0.120 / $0.015 / $0.405）；来源：https://www.mercatus-ai.com/blog/qwen-api-pricing ，https://www.developersdigest.tech/models ，https://devtk.ai/en/blog/chinese-ai-models-api-pricing-2026/
- Qwen3.8-Max（`qwen3.8-max`/`qwen3.8-max-max` 及 QwenWork `高级`）：阿里云 Model Studio 国际站官方价 输入 $2.00、缓存命中 $0.25、输出 $6.00；国内人民币价 ¥12 / ¥1.50 / ¥36（折 $1.799 / $0.225 / $5.398）；注：QwenWork 的 `高级`（127,909 Token）按 QwenWork 旗舰档 Qwen3.8-Max 归类核算[归类估算]；来源：https://www.mercatus-ai.com/blog/qwen-api-pricing ，https://felloai.com/qwen-3-8/ ，https://geotoolbox.ai/blog/qwen3-8-max
- MiniMax-M3.1-Flash（`minimax-m3.1-flash`）：2026-10-19 发布，MiniMax 官方全时段统一价 输入 $0.15、缓存命中 $0.015、输出 $0.60；来源：https://www.mercatus-ai.com/blog/minimax-m3-1-flash-api-pricing ，https://devtk.ai/en/models/minimax-m3-1-flash/
- Space Bunny（`space-bunny`，4,548,576 Token）：原为 2026-09-23 上线的匿名免费隐身预览模型（预览期 $0），OpenRouter 页面已明确披露其真实身份为 MiniMax M3.1 Flash（标准价 $0.15 / $0.015 / $0.60，预览活动口径为 $0）[披露归类]；来源：https://openrouter.ai/stealth/space-bunny-alpha
- Kimi K3.1 Pro（`kimi-k3.1-pro`/`kimi-k3-1`/`kimi-k3-max`）：2026-10-23 发布，月之暗面国际官方标准价 输入 $2.00、缓存命中 $0.20、输出 $10.00；国内人民币价 ¥13 / ¥1.30 / ¥68（折 $1.949 / $0.195 / $10.197）；来源：https://llmlearner.com/models/kimi-k3-1/pricing ，https://developer.puter.com/tutorials/kimi-api-pricing/ ，https://www.glbgpt.com/hub/kimi-k3-1-pro/
- Kimi K3（`sn-kimi-k3`）：月之暗面国际官方标准价 输入 $3.00、缓存命中 $0.30、输出 $15.00（注：导出中有 108 次经由 `kimi-k3.1-pro → sn-kimi-k3` 映射路由至商汤小浣熊的 Kimi K3，另 45 次直接请求 `sn-kimi-k3`，本表按实际调用的上游模型 Kimi K3 官方价核算，并在审计明细中标注与 K3.1 Pro 口径的 $11.11 差额）；来源：https://www.mercatus-ai.com/blog/kimi-k3-api-pricing ，https://felloai.com/kimi-k3/
- Kimi K2.8 Preview（`kimi-k2.8-preview`，158 Token）：月之暗面未公布官方 API 标价，第三方网关参考价 $1.00 / $0.25 / $4.00[参考估算，合计 < $0.001]；来源：https://apimaster.ai/blog/kimi-k2-8-vs-kimi-k3 ，https://llmgateway.io/models/kimi-k2.8-preview
- Xiaomi MiMo-V2.6-Pro（`mimo-v2.6-pro`）：2026-09-22 发布，小米官方标准价 输入 $0.435、缓存命中 $0.0036、输出 $0.87（国内人民币价 ¥3 / ¥0.025 / ¥6）；来源：https://www.toolworthy.ai/tool/xiaomi-mimo-v2-6-pro ，https://www.gradually.ai/en/ai-models/mimo-v2.6-pro/
- Google Gemini 3.8 Flash（`gemini-3.8-flash-high`/`gemini-3.8-flash-medium`）：2026-09-02 发布，Google 官方标准价（2026-12-31 前有效）输入 $0.75、缓存命中 $0.075、输出 $3.75（2027-01-01 起将翻倍至 $1.50 / $0.15 / $7.50）；来源：https://www.usagepricing.com/blueprint/google-gemini ，https://justinmckelvey.com/blog/gemini-api-pricing
- Anthropic Claude Opus 4.6（`claude-opus-4-6`/`claude-opus-4-6-thinking`）：2026-02-05 发布，Anthropic 官方标准价 输入 $5.00、缓存命中 $0.50、输出 $25.00；来源：https://aireleasetracker.com/model/anthropic/claude-opus-4.6 ，https://www.glbgpt.com/hub/how-much-is-claude-opus-4-6-full-pricing-guide-2026
- Anthropic Claude Sonnet 4.6（`claude-sonnet-4-6`）：Anthropic 官方标准价 输入 $3.00、缓存命中 $0.30、输出 $15.00；来源：https://devtoollab.com/blog/prompt-caching-guide ，https://commandcode.ai/models
- StepFun Step-5-Preview（`step-5-preview`，387 Token）：阶跃星辰官方标准价 输入 $1.00、缓存命中 $0.10、输出 $2.70；来源：https://www.orcarouter.ai/blog/step-5-launch-what-changed
- Auto / Auto-Fast（`auto` 1,047 Token + `auto-fast` 132 Token = 1,179 Token，占比 0.0000095%）：未指定具体上游模型，标为未定价路由（$0.00）[未定价]

## 四、核算总结果（由脚本精确复核，全部 153 行无省略）
- 无缓存官方标价总算力估值（官方标准/高峰价，若无 Prompt Caching）：$3,264.10 USD（¥21,767.30）
- Prompt Caching 缓存命中（9,208,492,241 Token）单独削减费用：$2,099.51 USD（降幅 64.32%）
- 口径 A · 官方国际标准/高峰 API 等效成本（严格按原始导出缓存字段）：$1,164.59 USD（¥7,766.29）→ 对比 $0 实付现金，反代直接净省 $1,164.59（¥7,766.29）
- 口径 B · 官方谷时/国内/限时活动等效成本（严格按原始导出缓存字段）：$732.38 USD（¥4,883.99）→ 净省 $732.38（¥4,883.99）
- 口径 C · 官方直连自动缓存还原口径（高峰标准价，将 Trae 2.26B 0 缓存字段按同客户端 88.88% 缓存率校正）[场景估算]：$568.52 USD（¥3,791.31）
- 口径 D · 官方直连自动缓存还原口径（谷时/国内/活动价 + Trae 88.88% 缓存校正）[场景估算]：$424.30 USD（¥2,829.50，按 5 位小数折算单价；全精度浮点为 $424.29）
- 原导出数据库内置记账合计：$451.8634 USD（¥3,013.34）—— 存在 35,790+ 次未定价请求漏算（-$907.11 漏计）与 GLM-5.3-Flash 单价偏高（+$194.38 高估）双重偏差
