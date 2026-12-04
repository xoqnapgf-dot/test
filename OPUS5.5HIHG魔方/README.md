# 六面 · 五十四格 · 六个世界 — AI 魔方

真 3D 的 AI 魔方生态：六个面 = GPT / Claude / Gemini / Grok / DeepSeek / Qwen；54 格 = 54 种会动的能力；每面外侧悬浮一个由该面九格决定的小世界，居民沿“语脉”迁徙、混血。

- 运行：`npm install && npm run build`，部署 `dist/` 目录（构建产物为单个 `dist/index.html`，无外部依赖，可直接双击本地打开）。
- 完整说明文档：[`public/GUIDE.md`](public/GUIDE.md)（构建后同样位于 `dist/GUIDE.md`），包含操作、六面背景与机制、54 格能力表、组合规则、世界与通道设定、彩蛋答案、技术与验证说明。
- 主画面零 UI：仅右上角两个极小图标（↺ 缓慢还原、i 说明）。

源码结构：

| 文件 | 内容 |
|---|---|
| `src/engine/data.ts` | 六个 AI、54 格能力、组合规则、彩蛋文本 |
| `src/engine/stickerShader.ts` | 54 个 SDF 动态符号 + 组合细线 + 整面机制 + 完满态（每个 AI 一个着色器程序） |
| `src/engine/cube.ts` | 魔方结构、扭层动画、拖拽扭动、历史与还原、构成/组合分析 |
| `src/engine/worlds.ts` | 六个浮岛世界：地块、地标、天空气泡、天气、地脉、彩蛋 |
| `src/engine/creatures.ts` | 语脉通道、六种居民的寻路/飞行/迁徙/混血、蒸馏液滴、相遇脚本 |
| `src/engine/engine.ts` | 渲染器、后期、视角/扭动交互分离、无人值守导演、主循环 |
| `src/components/InfoPanel.tsx` | 角落说明面板 |
