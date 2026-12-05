# 工具脚本（非运行时依赖）

- `extract_docx.py`：从原始 `.docx` 逐字提取段落，`src/content.ts` 中的字符串即由此生成（未做任何改写）。
- `mkfonts.py`：扫描 `src/` 与 `index.html` 中出现的全部字符，用 fontTools 对 Noto Serif SC（SIL OFL 1.1）做子集，
  并以 base64 写入 `src/fonts.css`。运行前需把 `@fontsource/noto-serif-sc` 的 400/700 分片用 `pyftmerge` 合并为
  `work/noto-400-full.woff2`、`work/noto-700-full.woff2`（约 10 MB，不随包附带）。

构建产物已把字体与样式全部内联，`public/images/` 以 `./images/...` 相对路径引用，`dist/index.html` 可直接双击打开。

## Windows 下 `npm run build` 报 “不是内部或外部命令 / Cannot find module …\vite\bin\vite.js”

原因是项目所在路径含有 `&`（cmd 的命令分隔符），npm 生成的 `node_modules\.bin\vite.cmd` 会被切断。
任选其一：

1. 把文件夹改名，去掉 `&`（也建议避免空格、`%`、`!`），然后照常 `npm install` → `npm run build`；
2. 不改名，直接用 Node 启动构建：`node tools/build.mjs`（或 `node node_modules\vite\bin\vite.js build`）。

另：新版 npm 的 `npm warn install-scripts esbuild …` 只是提示 esbuild 的可选 postinstall 被跳过，
esbuild 会通过 `@esbuild/win32-x64` 正常工作，不影响构建。
