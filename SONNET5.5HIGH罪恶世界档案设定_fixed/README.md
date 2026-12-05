# 罪恶世界 · 人设与基础设定档案

《罪恶世界》系列的设定集网站,以及配套的 **DOCX 人设档案**(续写小说用的底稿)。

## 文件区

| 路径 | 内容 |
|---|---|
| `public/罪恶世界_人设与基础设定档案_v1.docx` | **人设档案 DOCX**(世界、时间线、第一卷梗概、全部人物含刘庆舒、龙环巷107号、续写基线、速查与核对记录) |
| `public/images/` | 生成的原图(JPG,全分辨率) |
| `src/data/characters.ts` | 人物库(唯一数据源之一) |
| `src/data/world.ts` | 世界、时间线、梗概、107号、关系、续写、速查、核对记录(唯一数据源之二) |
| `src/data/hand.ts` | 页面里所有“手写体”文字(字体子集只收录这些字) |
| `src/components/` | 网站各区块 |
| `scripts/build-docx.ts` | 由 `src/data/*` 生成 DOCX |
| `scripts/build-fonts.py` | 生成中文字体子集到 `src/fonts/` 与 `src/fonts.css` |

网站与 DOCX 读取**同一份数据**,改一处两边同步。

## 常用命令

```bash
npm run build                      # 构建 → dist/index.html(单文件,图片/字体/DOCX 全部内联)
npx tsx scripts/build-docx.ts      # 改了 src/data 之后,重新生成 DOCX(同时更新站内下载包)
python3 scripts/build-fonts.py     # 改了页面文字之后,重新生成字体子集(需 pip install fonttools brotli)
```

建议顺序:改数据 → `build-docx.ts` → `build-fonts.py` → `npm run build`。

## 标记约定

条目开头的 `[原]` `[新]` `[待]`:

- **原**:《第一卷 设定与梗概(定稿版)》已有的设定,视为正史。
- **新**:本档案补充的设定(刘庆舒、龙环巷107号、各人的生年等),可按需修改。
- **待**:尚未决定,续写时拍板。

## 说明

- 构建由 `vite-plugin-singlefile` 内联,`dist/index.html` 单文件即可离线打开;`dist/` 中同时带有 `images/` 与 DOCX 副本。
- 剧透遮蔽:页面右上角开关;打开后,真相类条目涂黑,点击揭开。
