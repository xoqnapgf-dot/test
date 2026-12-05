# 神盒世界 | 无尽档案

基于《旧神盒世界》的非官方视觉化设定档案。完整原文随包保存于 `public/source-world.txt`，可离线打开。

## 内容与边界

- 原文是一份抽象世界观的目录与介绍，本身没有既定的角色故事。
- “引路人”取自原文开篇的署名；其视觉形象与档案经历为本站演绎。“余烬”“白昼”“零页”是依据原文对应阶段新创作的人物。
- 十二阶段、领域、概念词条及“0-0—0-4”体系编号取材于原文相应段落，阶段名称和提要为本站概括；所有引文保留原句并标注出处。
- 人物档案、留存物、关系谱、视觉母题与人物关系均为本站编辑，不代表原文唯一解释。十二阶段与无限结合点都不是神盒世界的终点。
- 十张影像打包在 `public/images/`；画面为概念演绎，不是原文附图。
- 四套字体（Noto Serif SC、Noto Sans SC、Cormorant Garamond、IBM Plex Mono）经子集化后以 base64 内嵌在 `src/fonts.css`，构建产物不再依赖独立字体文件；许可文本见 `public/fonts/`，生成脚本见 `scripts/build-fonts.py`。

## 字体

```bash
# 需要 fonttools + brotli，以及 /tmp 下的 Noto Serif SC / Noto Sans SC / Cormorant Garamond / IBM Plex Mono 源文件
PYTHONPATH=<fonttools 所在目录> python3 scripts/build-fonts.py
```

脚本会扫描 `src/` 与 `index.html` 中实际出现的字符，生成最小子集并重写 `src/fonts.css`。修改文案后重新运行一次即可。

## 功能

- 四位人物各自的独立档案版式，含“现场记录”图版（零页的图版为程序化信号面板），支持键盘左右切换与 Esc 关闭。
- 十二阶段刻度：可点选的地层柱、桌面 sticky 阅读视图、移动端紧凑列表。
- 可展开的领域切片与六条概念索引。
- 全档案检索台：`/` 或 `Ctrl/⌘ + K` 打开，覆盖人物、阶段、领域、概念与留存物。
- 人物关系谱（星图 + 节点读数）、留存物展陈、原文摘录、阅读进度与右侧章节刻度。
- 键盘焦点管理、跳过式 reveal 动效和 `prefers-reduced-motion` 支持。

## 运行与部署

```bash
npm install
npm run dev
```

生成可离线打开或任意静态托管的版本：

```bash
npm run build -- --base=./
```

打开 `dist/index.html`。请保留 `dist/images/`、`dist/fonts/`、`dist/source-world.txt` 与 HTML 的相对目录结构。

## 设计注记

站内采用“深色档案库 + 暖金铜 + 纸张/夜玻璃”的统一材质，中文以 Noto Serif SC 作标题、Noto Sans SC 作正文，拉丁字母与数字使用 Cormorant Garamond，编号与档案代码使用 IBM Plex Mono。每个人物拥有不同的档案语言：引路人是压印纸与灯油金，余烬是测绘网格与野外手册，白昼是淡紫水彩纸与柔光源，零页是终端玻璃与叙事扫描线。舞台不是等级榜，页面刻意在数据、摘录、图像和未完成条目之间保持呼吸。

参考了 three.js 官方示例、The Book of Shaders 的噪声章节与 Dark Editorial 设计资料；只借鉴材质光照、多尺度细节和编辑式留白，没有复用模板、组件或提示词。
