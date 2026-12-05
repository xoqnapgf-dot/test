# 罪恶世界 · 第一卷《第八瓶水》｜重制版创作设定与分章梗概（定稿版）

把原 docx 全文照录成一页可查、可对照、可反复翻的网页。

```bash
npm install
npm run build      # 产物在 dist/，双击 dist/index.html（file://）即可完整运行，也可部署到任意静态托管或子路径
npm run dev        # 本地预览
```

## 结构

- `src/data/content.json` —— 从原 docx 逐段抽取的结构化原文（标题层级、列表、加粗引导词、三张表格）。页面上的原文**只从这里渲染**，组件里不手写原文。
- `src/data/doc.ts` —— 章节模型、锚点、交叉引用（第X章 / 幕间 / 序章 / 尾声 / 第X部）、线索↔章节的反向索引。
- `src/sections/` —— 零至九共十节，各一个文件；`src/components/` —— 封面、顶栏与目录抽屉、通用部件。
- `src/fonts.css` —— 三套字体按本页用到的字做子集后，以 base64 woff2 内联（不依赖字体文件与任何外链）。
- `public/images/` —— 七张图（封面、操场、瓶列、鸭子、课桌、缺角橡皮、车库记号），引用一律为 `./images/…` 相对路径。
- `vite.config.ts` —— `base: './'`，并用 vite-plugin-singlefile 把 JS/CSS 内联进 `index.html`。

## 字体与素材许可

- Noto Serif SC、Noto Sans SC、IBM Plex Mono：SIL Open Font License 1.1（可商用、可内嵌、可子集化）。
- 图标：lucide-react（ISC）。
- `public/images/` 下七张图为本项目生成，画面内无文字、水印。
