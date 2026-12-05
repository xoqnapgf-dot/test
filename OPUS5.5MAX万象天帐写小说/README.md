# 经手 · 万象天账外篇

原创短篇小说（正文含故事内文书约 9,500 字），以「万象天账 · 墨序司异闻籍」
（github.com/zhishixuebao2026/wxtz）的人物志与地志为世界观，并为这一篇单独做的阅读网页。

## 构建

    npm install
    npm run build

产物是 `dist/index.html`（JS、CSS、字体全部内联）加上 `dist/images/`、`dist/fonts-license/`。
双击即可用 file:// 打开，也能放到任意静态托管或子路径下（vite-plugin-singlefile 把 base 设为 `./`，
图片一律用 `./images/…` 相对路径）。页面运行时不请求任何外部资源。

## 目录

- `src/story.ts`：正文与文书数据（〔空〕＝被冲销的空位，〔一〕＝白面亲笔的一横）
- `src/App.tsx`：卷首、名录、凡例、四章、账末
- `src/components/Doc.tsx`：故事里的原件（水位簿、冲销簿、坊簿、闸簿、核单、更正、账纸）；放得下就竖排，放不下改横排「誊本」
- `src/components/Figure.tsx`：「尺 · 路 · 时」三格图
- `src/components/Nav.tsx`：水尺导航（宽屏在右侧，窄屏是顶栏）和「簿目」面板（跳章、字号、纸/夜）
- `src/index.css`：样式；`src/fonts.css`：内嵌的 woff2 字形子集（自动生成，不要手改）
- `public/images/`：页面用到的 8 张 jpg；`public/fonts-license/`：三种字体的 OFL 许可全文
- `art/generated/`：各轮生成的场景图原稿（不进入构建）
- `scripts/`：`count.mjs` 统计字数；`dump.mjs` + `fonts.py` 改了文字之后重做字形子集

## 改了正文以后

    node scripts/count.mjs
    node scripts/dump.mjs && FONT_DIR=/path/to/fonts python3 scripts/fonts.py   # 需要 fonttools、brotli

## 出处与许可

- 世界观、人物与地点：万象天账 · 墨序司异闻籍。许留白、戚措娘、白问津的画像和澜京城景取自该仓库；仓库没有写明图片许可，只在这篇同人作品里使用，并注明出处。
- 场景图四幅（水尺埠雾夜、五月十七夜、三更一点、新账清晨）由 AI 生成，原稿在 `art/generated/`。
- 字体：朱雀仿宋（TrionesType）、马善政楷书、思源宋体 Noto Serif SC，都依 SIL Open Font License 1.1，按本篇用字做了子集。
