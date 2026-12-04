# 第八瓶水 · 卷宗展陈

移动优先的小说档案展示页。页面围绕现场、时间、人物、物证与卷内结构呈现内容，不包含全文阅读器。

## 本地预览

- 直接打开 `dist/index.html`，并保留同级 `dist/images/yangde-schoolyard.jpg`。
- 部署到任意静态托管时，将整个 `dist/` 目录上传，保持 `index.html` 与 `images/` 的相对位置。
- 从源码运行开发服务器：`npm run dev`。
- 生成静态文件：`npm run build`。

生产版由 Vite 单文件插件内联脚本与样式；封面图为随包提供的本地文件。除页尾原始 DOCX 来源链接外，页面不依赖运行时网络服务。