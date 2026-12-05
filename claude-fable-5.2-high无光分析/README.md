# 认账，但不认罪 ——《无光明昼》读稿札记

一页长文：总评（功过格）、世界观、六个“鬼某”、帝君、人物原型对照、剑与卷名、待补清单。

## 构建

```
npm install
npm run build      # 产物：dist/index.html（单文件，脚本、样式、字体全部内联）+ dist/images/*.jpg
```

- `base` 为 `./`（由 vite-plugin-singlefile 设定），dist 可以双击用 file:// 打开，也可以放到任意静态托管的子路径。
- 不引用任何外链资源；字体以 base64 写在 `src/fonts.css` 里。

## 目录

```
index.html
src/
  App.tsx              入口
  meta.ts              章节表（导航、目录、天色共用）
  components/Sky.tsx   阴天着色器（WebGL；不可用时退回各节 CSS 底色）
  components/Nav.tsx   剑形进度导航 + 目录
  components/ui.tsx    原文引语 Q、把握印 Seal、节头、正文/边注
  sections/PartA.tsx   零 题 / 壹 功过格 / 贰 世界 / 叁 六种活法
  sections/PartB.tsx   肆 帝君 / 伍 原型
  sections/PartC.tsx   陆 剑与卷名 / 柒 待补 / 入夜 / 捌 结
  index.css            全部样式
  fonts.css            生成文件：两款字体的子集（base64）
public/images/         7 张 jpg（6 幅水墨 + 帝君宽幅），由 art-src 处理而来
art-src/               生成图原件（第 1 轮，共 6 张，全部采用）
notes/底稿.md          事实底稿：史料、典籍、对原文的计数、推测、回查记录
tools/                 自查与生成脚本（不参与构建）
```

## 改了文字之后

页面用字变了，字体子集要重做：

```
npm i --no-save playwright sharp && npx playwright install chromium
pip install fonttools brotli
mkdir -p .work/fonts
curl -L -o .work/fonts/NotoSerifSC.ttf "https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf"
curl -L -o .work/z.zip "https://github.com/TrionesType/zhuque/releases/download/v0.212/ZhuqueFangsong-v0.212.zip" && unzip -o .work/z.zip -d .work/fonts
npm run build && node tools/build-fonts.mjs && npm run build
node tools/check.mjs        # 横向滚动、报错、图片、字体、最小字号；导出全部原文引语
```

## 许可

- Noto Serif SC（思源宋体）：SIL OFL 1.1，google/fonts
- 朱雀仿宋 Zhuque Fangsong v0.212：SIL OFL 1.1，TrionesType/zhuque
- 图片：为本页生成，无外部素材
