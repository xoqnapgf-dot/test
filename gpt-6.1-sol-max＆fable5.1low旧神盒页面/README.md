# 旧神盒世界

一份完整保留原文的单页世界观典藏。黑金星海与象牙古铜两套独立主题，配合十张原创概念场景、可交互层级图谱与沉浸式长文阅读。

## 直接打开

打开 [dist/index.html](./dist/index.html) 即可使用。可以直接双击，也可以把整个 `dist` 文件夹上传到静态托管网站。

构建 HTML 已嵌入 React、样式、原文、全部图片与三款本地字体。即使只把这个 HTML 复制到另一个文件夹，在断网状态下也可以运行，不需要 Node.js、服务器、CDN 或在线接口。

项目根目录的 `index.html` 是开发入口。离线使用请打开 `dist/index.html`。

## 阅读功能

- 独立绘制的暗色与亮色封面，不使用反色滤镜。
- 完整原文、29 个章节锚点、194 个便于阅读的文本段落。
- 16-28px 正文字号调节，书卷宋体与清晰黑体选择。
- 本地全文搜索、匹配高亮、搜索结果定位。
- 当前段落书签、阅读位置记忆与继续阅读。
- 专注模式、阅读进度、完整 UTF-8 原文导出。
- 手机目录与导航；长公式自动换行，没有需要横向拖动的表格。
- 可关闭环境动态，并遵循系统的减少动态偏好。
- `Ctrl+K` 或 `Command+K` 搜索，`Esc` 关闭弹窗；支持键盘焦点循环与恢复。

浏览器允许本地存储时，主题、字号和书签会保存在当前设备。隐私策略禁止存储时，页面仍可使用，并提示这些设置仅在本次阅读有效。

## 原文完整性

用户提供的 GitHub 文稿原样保存在 `public/content/original.txt`。原文为 166150 个 UTF-8 字节、55933 个字符。

SHA-256：

`83959963af3635f8848dd61835b2497905048641fdd34ca193a9cd9375b793c6`

正文不作改写、删节、数学格式替换或编号修正。章节分组与段落间距只改变呈现；所有正文文本节点顺序拼接后，与原始文件完全相同。导出文件也已验证为相同哈希。

图谱标题、目录、配图与阅读说明属于额外的界面导览，与正文分开。图片为依据文稿创作的概念视觉，不是官方角色图，也不增加原文设定。

## 本地开发

使用支持 Vite 7 的 Node.js 版本，例如本项目实测的 Node.js 20.20.2。

```sh
npm install
npm run dev
```

生产构建：

```sh
npm run build
```

源代码入口为 `src/App.tsx`。默认构建会生成可直接打开的 `dist/index.html`。构建依赖已包含在项目依赖清单中。

## 素材与字体

- 十张真实 JPG 文件：`public/images/`。
- 页面使用的 WOFF2 子集字体、原始字体和 OFL 许可：`public/fonts/`。
- 供构建使用的内嵌资源清单：`src/data/embedded-assets.json`。
- 完整文稿的构建副本：`src/data/original.txt`。
- 字体子集与资源清单生成脚本：`scripts/prepare-assets.py`。

图片没有被伪装成 WebP，也没有运行时外链。原始图片与字体文件始终保留在 `public`，同时以数据形式嵌入页面。

如果需要重新生成素材清单，Python 环境需安装 `fonttools`、`brotli`、`pillow`。当前工作区的隔离依赖位于 `.tools/packages`：

```sh
PYTHONPATH=.tools/packages python3 scripts/prepare-assets.py
npm run build
```

## 自查

```sh
npx tsc --noEmit
npm run build
```

浏览器测试需要 Playwright 浏览器及系统依赖。`scripts/verify.mjs` 与 `scripts/inspect.mjs` 使用正在运行的 Vite 开发服务；其余两个脚本会自动启动临时静态服务器。

```sh
node scripts/verify.mjs
node scripts/cross-browser.mjs
node scripts/final-pass.mjs
node scripts/inspect.mjs
```

测试报告位于 `artifacts/`，截图位于 `artifacts/screenshots/`。研究与设计取舍见 `docs/RESEARCH.md`，交付自查记录见 `docs/QA.md`。

已经测试桌面与模拟手机视口，不等于已经在所有真实手机和操作系统上测试。真实 iOS/Android 设备、旧版浏览器与第三方托管平台自身的安全策略仍需在实际部署环境中确认。
