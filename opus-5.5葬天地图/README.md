# 葬天殇 · 界域全图

泥金磁青风格的嵌套界域舆图。自「诸天」至「远安村」，十一重界域层层相嵌，点选即深入。

## 直接打开

`dist/index.html` 是已构建好的完整网站：所有脚本、样式、字体（子集化的 Noto Serif SC / Ma Shan Zheng，OFL）、图片均已内联，
不依赖任何外链或服务器——可双击本地打开，也可原样上传到任意静态托管（GitHub Pages、Netlify、Vercel、OSS 等）。

## 本地开发 / 重新构建

在项目目录（包含 package.json 的目录）打开终端：

```bash
npm install      # 已附带 node_modules 时可跳过
npm run dev      # 开发预览
npm run build    # 产物输出到 dist/index.html
node scripts/verify-build.mjs   # 检查本地引用、六项内嵌资源和构建产物
```

### 资源完整性

优化后的三张图片和三份字体保存在 **`src/assets/media.ts`** 中，以 data URI 内嵌。
这是源码的一部分，请务必保留；普通构建不需要另外寻找 JPG、WebP 或 WOFF2 文件，也不需要联网加载资源。
原始图片在 `src/assets/raw/`，字体原文件及 OFL 许可在 `assets/font-sources/`。

仅在需要更换原始素材、重新生成资源模块时运行：

```bash
node scripts/prepare-assets.mjs
```

该脚本使用项目内的 sharp / subset-font，支持 Windows、macOS、Linux；不需要 Python。
它会读取原始图片与字体原文件，重新生成 `src/assets/media.ts`。日常构建不必运行它。

## 结构

- `src/data/world.ts` 设定文本（界域层级、境界、法度、沿革、行迹）——仅据原设定整理，原纲未详处如实标注
- `src/plates/` 每一重界域的独立 SVG 舆图（outer：诸天及其直属；inner：世界海 → 远安村）
- `src/components/Atlas.tsx` 嵌套缩放引擎（van Wijk 平滑缩放 + 墨晕揭幕转场 + 拖曳/滚轮/双指；滚轮推到尽头可穿入下一层）
- `src/components/Panel.tsx` 卷宗：地志 / 界谱 / 境界 / 法度 / 沿革
- `src/assets/raw/` 原始纸纹、卷首图、混沌莲
- `src/assets/media.ts` 优化图片与子集字体的内嵌源码模块（构建所需，请保留）
- `scripts/verify-build.mjs` 资源引用与产物完整性检查

## 操作

点选界域深入 · 滚轮缩放（推到尽头穿层）· 拖曳观览 · Esc 上溯 · H 归图 · +/- 缩放 · 「通行符」显现福地 · 「行迹」随孟古一生巡览
