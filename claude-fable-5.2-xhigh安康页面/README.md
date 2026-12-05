# 安康 · 最终答案 — 第一章：核心原则

《安康——最终答案（终极版）》第一章全文（1.1 个体主权 / 1.2 互不侵犯原则 / 1.3 契约互助）的阅读页。
文字悉依原稿，未作增删；第二至第四章不在本页。

## 构建

```bash
npm install
npm run build      # 产物：dist/index.html（单文件，可双击 file:// 打开，也可放到任意静态托管的任意子路径）
```

`vite-plugin-singlefile` 会把脚本、样式、字体全部内联进 `dist/index.html`，并把 `base` 设为 `./`。
页面不请求任何外部资源，也不使用 fetch / XHR / Worker。

## 结构

```
index.html
src/
  main.tsx  App.tsx  index.css
  fonts.css            按本页用字取子集的字体，base64 内嵌（自动生成）
  content/ch1.json     由原稿 docx 逐段转换的结构化正文（节 / 部分 / 命题 / 区块 / 交叉引用）
  lib/data.ts          数据类型、路线图站点、引用目标信息
  lib/nav.ts           跳转与“返回原处”、当前位置侦测、字号
  components/
    Hero.tsx           卷首与章首
    RouteMap.tsx       推导路线图（弧线 = 文中明确写出的引用）
    Toc.tsx            三栏索引 / 侧栏 / 窄屏目录页
    TopBar.tsx         顶栏：位置、三段进度、字号
    Section.tsx        节 / 部分 / 命题
    Blocks.tsx         正文区块：推导步骤、三关判定、定义牌、成对比较、案例等
    Figures.tsx        从正文结构里画出的图示
    bits.tsx           命题类型记号与小图
```

## 字体（均为 SIL Open Font License 1.1）

| 用途 | 字体 |
| --- | --- |
| 正文与标题（宋） | 思源宋体 Noto Serif SC — Regular / Bold / Black |
| 编号、名目、标签（黑） | IBM Plex Sans SC — Medium / SemiBold |
| 案例、实例、思想实验（楷） | 霞鹜文楷 LXGW WenKai — Medium |
| 卷首语、被批判的主张、诘问（仿宋） | 朱雀仿宋 Zhuque Fangsong |
| 大号数字 | Bodoni Moda |
| 命题编号 | IBM Plex Mono |

## 对原稿的处理

- 文字、标点、错别字与不成对的引号一律照录（如“可有可可无”“侥-幸”“火災”）。
- 仅做空白归一：删去全角标点前后的多余空格。
- 原稿中的 `->` 以箭头字形显示、一处游离的反引号不显形，二者的原字符都保留在 DOM 中。
- Word 自动编号：数字列表照原样显示；不连贯的罗马 / 字母标题编号不显示。
