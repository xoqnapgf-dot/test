# 第三方声明 / Third-Party Notices

## 运行时依赖
- **p5.js** 1.11.3 — LGPL-2.1 — https://p5js.org（只用作画布宿主与主循环；全部绘制用 Canvas2D 自写工具包完成）
- **React / React-DOM** 19 — MIT
- **Tailwind CSS** 4 — MIT（界面样式）

## 字体（子集化后 base64 内嵌于 src/fonts/fontData.ts，生成脚本 tools/build-fonts.mjs）
全部为 SIL Open Font License 1.1：Noto Serif SC、Noto Sans SC、Ma Shan Zheng、Cormorant Garamond、Cinzel、Press Start 2P、VT323、JetBrains Mono、UnifrakturMaguntia。

## 图像
- `src/assets/bust.png`：AI 生成的原创大理石胸像（绿幕生成后用 tools/key-bust.mjs 抠像），原图保存在 assets-src/。
- 其余所有画面均为代码实时绘制，无外部图片/视频素材。

## 音频
- 全部程序合成（Karplus-Strong、加性合成、FM、Web Audio 节点），无任何外部采样、无第三方音乐。金币、1UP、消息提示音、车铃均为原创。

## 开发工具（不随成品分发）
- puppeteer — Apache-2.0；sharp — Apache-2.0；ffmpeg — LGPL/GPL（仅用于合成 MP4，未打包）。

## 参考与致敬
- 灵感：《Superman in Flight》；参考仓库 Tunai-0511/meme67-art-history（MIT 代码 / 媒体保留所有权利）。
  **本项目未复制该仓库任何代码、媒体、简报文字、构图或笑点**，仅借鉴“共用工具包 + 节拍模块 + 每版块一个场景文件 + 纯函数 renderAt(t) + Puppeteer 逐帧”的工程思路；呈现方式改为连续的路与“穿过画框”转场。
- p5.brush（MIT）经评估：其依赖 WEBGL 画布、实时成本高，未采用；改为自写笔触工具包（src/kit/brush.ts）。
- 各版块是对公有领域艺术风格的原创致敬（塔西里岩画、埃及壁画、汉画像石、吴道子、范宽、张择端、玛雅抄本、莫卧儿细密画、八大山人、皮影戏、广重、梵高、蒙克、《诺斯费拉图》、Ben Laposky 示波器艺术等）。游戏、聊天软件、短视频 App、编辑器界面均为虚构戏仿，不含任何真实商标。
