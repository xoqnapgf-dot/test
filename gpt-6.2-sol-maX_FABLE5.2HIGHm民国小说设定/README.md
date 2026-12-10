# 地下声档 / BPS-019

民国架空设定档案。年表把史实、架空条目与卷内传闻分开印；人物、据点、物证、对拍词稿各有独立页码并可互见。不是小说连载。

## 运行

需要 Node.js 20.19+ 或 22.12+。在项目根目录执行 `npm install`、`npm run build`；开发预览用 `npm run dev`。

把 `dist` 原样放到静态托管的根目录或任意子目录即可；本机可直接双击 `dist/index.html`（旁边保留 `images`、`fonts`）。构建启用 `vite-plugin-singlefile` 的推荐配置：Vite `base` 为 `./`，JS、CSS 与 Base64 字体全部内联进 `index.html`。成品没有外网请求、外置模块、数据抓取或 Worker；插图用 `./images/` 相对路径。

## 卷内操作

- 顶部常驻七卷导航；窄屏在右上角打开目录。按 `/` 或 `Ctrl/⌘+K` 检索，`Esc` 关闭；卷页之间用「互见」交叉翻阅。
- **时代编年**：按史实／架空／传闻筛选；「十年刻度」上的圆点按日期排布，点按即可调卷。
- **人物名册**：按声社、京城旁卷、海外联络分组；每人有一句「口头」和可点的「关系」。**地下据点**：切换五道口剖面层或通信线路。
- **物证卷**：五件物证；E-01 空槽母盘可试听、暂停、拖动、静音、回到起点。
- **编纂规则**：六条编例，内含「器物对照」（卷内器物 ↔ 今天的叫法）和「谁管哪一栏」权限表。
- **对拍录**：四场对拍的词稿按「四行十六拍」排在稿纸格里，着重点标韵脚，第三行末格是空拍。按「跟拍」会放同一段节拍并逐格点亮；没有音频时仍会无声走格。
- 音频都不自动播放，是原创合成的节拍摹本，不是史料，也不模仿任何人的声音。
- 每一卷、每一张案页都有 URL 片段（如 `#person-pu`、`#bout-wall`），静态托管无需路由重写。系统开启「减少动态效果」时关闭非必要动画。

## 文件与许可

- `src/archive.ts`：编年、人物、据点、物证、对拍词稿、规则与器物对照；`src/App.tsx`：阅读与检索交互；`src/Art.tsx`：原创矢量插图；`src/score.ts`、`src/useBeat.ts`、`src/RecordPlayer.tsx`：合成节拍与播放。
- `research/fact-ledger.md`：史实与回查底稿，只在源码里，不进构建成品。
- `public/images`：为本项目生成的 10 张图（两张卷首版画、四张人物拟像、听声室、对拍擂台、城墙夜涂、「飞」酒吧）和自绘印记 `seal.svg`。人物照片风格的图均为拟像，并非史照。
- `public/fonts` 与 `src/fonts.css`：改名并按用字子集化的 Noto Serif SC 可变字重与 IBM Plex Mono，均为 SIL Open Font License 1.1，版权与许可全文见 `public/fonts/*-OFL.txt`。上游：[Noto CJK](https://github.com/notofonts/noto-cjk)、[IBM Plex](https://github.com/IBM/plex)。只有扩充正文用字时才需要运行 `tools/subset-fonts.py <NotoSerifSC[wght].ttf> <IBMPlexMono-Regular.ttf>`（依赖 `fonttools[woff]`）；常规构建不需要 Python，也不访问任何字体服务。
