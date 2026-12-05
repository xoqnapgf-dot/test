# 罪恶世界 · 第八瓶水｜创作设定档案

依据用户提供的 DOCX 定稿制作的单页阅读网站。完整保留**卷首、一「定位与基调」、二「舞台与时间」**，共 46 个原文段落、2,827 字；不展示后续人物、真相、三层解答与分章梗概。

## 直接运行

构建完成后，直接用现代浏览器打开 `dist/index.html`。脚本、样式、字体、插画均已内嵌，**无需联网、无需服务器、无需安装依赖**。也可将整个 `dist/` 上传到任意静态托管。

- 暗色：雨夜档案；亮色：纸本阅读室，独立配色而非反色。
- 正文字号 85%—140%，环境动态可关闭，尊重系统减少动态偏好。
- 原文检索：`Ctrl / Cmd + K`，方向键选择，`Enter` 定位。
- 书签、主题、字号、上次阅读位置保存在本机；存储被禁用时自动降级。
- 校园空间示意、售货机叙事图解、二十天主线日历均可交互。
- 页脚与“关于”弹窗可下载原文 Markdown。

## 开发

```bash
npm install
npm run dev
npm run build
```

入口：`src/App.tsx`。构建使用现有 Vite single-file 配置，输出 `dist/index.html`。

## 文件

- `public/assets/`：三张本地 JPG 场景插画，构建时以相对导入内嵌。
- `public/fonts/`：Noto Serif SC、Noto Sans SC、Cormorant Garamond 子集与 OFL 许可。
- `public/source/first-two-parts.md`：卷首与前两部分原文 Markdown。
- `source/original.docx`、`source/original.md`：完整原稿与转换文本，仅作为来源存档。
- `scripts/prepare-content.mjs`：从 DOCX 提取并校验原文。
- `scripts/prepare-fonts.py`：生成离线字体子集。
- `scripts/check-page.py`：浏览器交互、响应式、离线与截图检查。
- `screenshots/`：实际浏览器截图。

## 验证

- `npm run build` 成功；`dist/index.html` 约 2.37 MB，字体、图片、脚本、样式内嵌。
- Chromium 自动检查 **34/34 通过**：原文逐字完整、离线启动、主题、字号、搜索、书签、续读、地图、售货机、日历、弹窗、下载、响应式、减少动态、亮暗 WCAG A/AA。
- 已查看多尺寸亮暗截图并修复：地图编号重叠、懒加载检查误报、亮色辅助文字对比度不足。
- 未做真实手机全机型手工测试；本项目无音频。

## 内容原则

原文逐字保留，只添加排版、导航与辅助图示。插画为生成式场景意象，校园图为非等比空间示意；法律、医学背景沿用定稿表述，不作为现实案件判断或医疗操作依据。
