# tools/ — 可选的画面自检脚本（不属于成品）

这三个脚本是我用来「真的看一眼画面」的截图工具，**影片本身完全不依赖它们**。
`package.json` 里已经没有 puppeteer / sharp / ffmpeg-static，所以 `npm install` 可以直接跑通。

```
tools/capture.cjs   起一个本地静态服务器，按指定秒数 seek 影片并截图到 tools/frames/
tools/sheet.cjs     把 tools/frames/*.png 拼成一张对照图 tools/sheet.jpg
tools/glcheck.cjs   确认无头浏览器里 WebGL2 是否可用
```

需要用时再单独装（都是 devDependencies，不进构建产物）：

```bash
npm i -D puppeteer sharp ffmpeg-static
node tools/capture.cjs 3.2 16.4 27.5 41 53
node tools/sheet.cjs
```

无头浏览器没有 GPU 时加软件光栅化参数（脚本里已带）：
`--use-angle=swiftshader --enable-unsafe-swiftshader --no-sandbox`

---

## Windows 上 `npm install` 报 puppeteer 下载失败怎么办

你遇到的报错：

```
Failed to set up chrome v148.0.7778.97!
The browser folder (C:\Users\X7\.cache\puppeteer\chrome\win64-148.0.7778.97) exists
but the executable (...chrome-win64\chrome.exe) is missing
```

原因是**上一次下载被中断**，缓存目录里留了个空壳；puppeteer 看到目录存在就不再重下，
于是判定失败。另外那条 `EPERM: rmdir ...\puppeteer-core\lib\esm` 说明有进程正占着文件
（常见于 Downloads 目录被 OneDrive 同步、杀毒软件扫描，或还开着的 node / 编辑器）。

按顺序试，任选其一即可：

**A. 清掉坏缓存重装（最省事）**

```bat
rmdir /s /q "%USERPROFILE%\.cache\puppeteer\chrome\win64-148.0.7778.97"
rmdir /s /q node_modules
del package-lock.json
npm install
```

如果 `rmdir` 也报 EPERM：先关掉编辑器 / 终端里跑着的 node，暂停 OneDrive 同步，
或把项目从 `Downloads` 挪到 `C:\dev\` 这类不被同步的目录再装。

**B. 不让 puppeteer 下浏览器，直接用它指向你已装的 Chrome / Edge**

```bat
set PUPPETEER_SKIP_DOWNLOAD=true
npm install
set PUPPETEER_EXECUTABLE_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe
node tools/capture.cjs 27.5
```

Edge 同理：`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`

**C. 干脆不用这些脚本**

想看影片，直接构建后用任意静态服务器打开即可，不需要 puppeteer：

```bat
npm install
npm run build
npx serve dist
```

## 关于成品运行

* `dist/index.html` + `dist/audio/`（35 个音频文件）就是全部产物，路径全是相对的。
* 放到任意静态托管（Netlify / Vercel / GitHub Pages / `npx serve dist`）即可，含声音。
* 直接双击 `dist/index.html`（`file://`）画面照常播放，但浏览器会拦掉本地 `fetch` 的音频，
  所以是**静音**的 —— 要听声音请用上面的静态服务器方式打开。
