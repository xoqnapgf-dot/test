# 地下五十米 · 北平说唱外史

一部按给定设定重制并续写的中篇：上卷五章（下行，0 → 50 m），下卷四章（上行，50 → 0 m），正文约 1.48 万字符；以及只为它做的阅读页。

## 构建

```bash
npm install
npm run build      # 产物在 dist/：单文件 index.html + images/，可双击（file://）打开，也可放在任意子路径
```

## 结构

- `src/content/story.ts` — 上卷正文、歌词、戏单、考据；并把上下卷拼成全书
- `src/content/part2.ts` — 下卷四章（第六—九章）及其人物、考据条目
- `src/components/` — 封面、戏单、章节、下卷扉页（PartTwo，“井底仰望”为代码生成的 SVG）、区块（battle / 歌词 / 不插电唱词 / 短信 / 纸条与电报 / 眉批 / 木刻局部 / 老照片 / 作战板 / 拨号表 / 竹板图解 / 空椅图）、U 形深度标尺、U 形电梯目录、考据
- `src/lib/depth.ts` — 阅读深度（下行 0 → 50 m，上行 50 → 0 m）与导航；`src/lib/beat.ts` — Web Audio 合成的两套节拍（鼓机 / 竹板）
- `src/styles/fonts.css` — 三款开源字体按用字子集后的 base64 内联（由 `scripts/build-fonts.py` 生成；改了文字要重跑）
- `scripts/count.mjs` — 正文字数统计（分章、分卷）
- `notes/` — 底稿（事实与来源）与自查脚本，不进成品

## 字体、图片与许可

- 字体：朱雀仿宋（璇玑造字，SIL OFL 1.1）、得意黑（atelierAnchor，SIL OFL 1.1，子集后以内部别名 DX-Hei 引用）、思源宋体 / Noto Serif SC（SIL OFL 1.1）。
- 木刻插图 10 张（封面 + 九章）为生成图，画中无字；`v6—v9.jpg` 是从其中裁出的局部。
- `photo-0604.jpg`：Sidney D. Gamble 摄，1919 年 6 月 4 日，载 *Peking: A Social Survey*（1921），公有领域，取自 Wikimedia Commons（File:Arrested Students Going to Jail.jpg），原件藏 Duke University Libraries。
