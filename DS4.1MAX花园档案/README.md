# 花园档案 / THE GARDEN DOSSIER

一份基于用户所提供 PDF《“花园”系列》（46 页）的虚构设定档案网站。它把原文中的人物、坐标与概念整理成可阅读、可检索、可操作的档案界面。

## 内容结构

- **总说 / Overture**：阅读须知、层级测绘图（V → 超级集合论宇宙 → 万有公理宇宙 → 超视界拓扑网络 → 超巨结构网络 → 链界 → 花园）
- **在册者 / Dossiers**：8 份人物卷宗，分别为莫哲、花园、算法、弗雷敏、非树、梁学超、安德瑞思、奥兹玛迪亚斯。每份卷宗有独立版式、字体、配色与阅读交互。
- **坐标 / Atlas**：5 处场所。旅馆使用生成概念图，其余四处为运行时 SVG 场景（拓扑网络、陈列馆、玛瑙平台、银之网）。
- **概念 / Concepts**：6 件概念标本，附“原典用法”与“现实数学校勘”两层注释。
- **拓扑 / Relations**：8 个节点的证据关系图，实线为原文明确关联，虚线为档案推演。
- **纪年 / Chronology**：10 则事件，可按原典卷宗筛选。
- **实验室 / The Lab**：无穷旅馆入住模拟；康托尔对角线构造器。

## 技术栈

- React 19 + Vite 7 + Tailwind CSS 4（页面样式以手写 CSS 系统为主）
- 本地拉丁字体：Cormorant Garamond、Manrope、IBM Plex Mono、Cinzel、Bebas Neue、Courier Prime（`@fontsource`）
- 中文：系统中文字体栈（宋体 / 苹方 / 思源 / 微软雅黑）
- 人物与旅馆场景：生成模型概念图，位于 `public/images/`
- 坐标场景、纹样、图表与动画：React + SVG + CSS
- 单文件构建：`vite-plugin-singlefile`

## 开发与构建

```bash
npm install
npm run dev       # 本地开发
npm run build     # 输出 dist/
npm run preview   # 预览构建
```

`dist/` 可直接部署到任意静态托管服务，包含 `index.html`、`images/`、`IMAGE_CREDITS.md` 与 `favicon.svg`。所有路径均为相对路径。

## 交互与无障碍

- `⌘K` / `Ctrl+K`：全档案检索；支持方向键选择与回车打开
- `ESC`：关闭卷宗 / 检索
- 侧栏章节索引、封面快速索引、卷宗底部上一篇 / 下一篇
- 支持 `prefers-reduced-motion`；图像含替代文本；装饰性图形对辅助技术隐藏
- 封存（书签）与梁学超卷宗批注保存在浏览器 `localStorage`

## 图像与文本说明

所有图像都是本档案的概念重构，并非原典插图，也不代表原作者的视觉设定。详见 `public/IMAGE_CREDITS.md`。原文著作权归原作者；页内引文均标注出处，涉及现实数学的设定附有校勘注记。
