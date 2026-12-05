# 《鹈鹕测试》The Pelican Test

> 人类自古以来就痴迷于画鹈鹕骑自行车。——早在自行车被发明之前。

一支约 **2:17** 的代码动画短片：一只鹈鹕骑着自行车，沿一条贯穿全片的路，依次“穿过画框”进入 20 个时代/地域/画风。
全部画面与声音由代码实时生成。

## 直接观看
- 打开 `dist/index.html`（单文件，所有字体/图片/代码已内嵌，**可双击本地打开**，也可部署到任意静态托管）。
- 加载时会离线合成整片配乐（约 10–30 秒），然后点击“开始放映”。
- 快捷键：空格 播放/暂停 · ←/→ 一小节 · Shift+←/→ 一个版块 · , / . 逐帧 · F 全屏 · M 静音；可“截帧”(1920×1080 PNG) 与“导出 WAV”。
- URL 参数：`?t=60` 从第 60 秒开始；`?render=1` 渲染模式（供工具调用 `window.__pelican`）。

## 结构
| 路径 | 内容 |
|---|---|
| `src/beat/timeline.ts` | 120 BPM 时间轴：Intro 2.5 小节、每版块 3 小节、Outro 6 小节，共 137 s |
| `src/kit/` | 共用绘图工具包：确定性噪声、程序纹理（宣纸/绢/岩/灰泥/拓片/树皮纸…）、墨线与飞白笔触、标题卡 |
| `src/rig/pelican.ts` | 参数化鹈鹕+自行车骨骼木偶（IK 腿、曲柄一圈两拍、喉囊摆动），同一姿势交给各风格绘制 |
| `src/scenes/s01…s20` | 每版块一个文件，`render(g, u, t)` 是纯函数 |
| `src/main/director.ts` | 调度、“穿过画框”转场、过框推镜、14→15“通电”圆形扩屏 |
| `src/main/intro.ts`、`outro.ts` | 片头书页、片尾 7×3 展墙与空着的发布会席位 |
| `src/audio/` | 乐器合成库、配乐编排（同一主旋律换乐器）、蒸汽波磁带处理、离线混音与 WAV |
| `briefs/` | 每版块美术简报 + STYLE.md |
| `tools/` | `shot.mjs` 截图/接触表、`render.mjs` 逐帧+ffmpeg 成片、`audio-check.mjs` 配乐数据检查、`ui-check.mjs`、`build-fonts.mjs`、`key-bust.mjs` |

## 重新构建 / 导出成片
```bash
npm install
npm run build                       # → dist/index.html
node tools/shot.mjs shots/x.jpg 8 30 90 130   # 任意时间点截图接触表
node tools/audio-check.mjs          # 配乐 RMS/峰值/削波检查 + out/soundtrack.wav
node tools/render.mjs --fps 60      # 逐帧 PNG + WAV → out/pelican-test.mp4（需 ffmpeg）
```
帧率：成片默认 60 fps。依据：全片主镜头平移约 200–300 单位/秒 ≈ 216–324 px/s（1080p），30 fps 每帧位移 7–11 px、有明显顿挫；60 fps 为 3.6–5.4 px。皮影、8-bit、聊天 GIF 三格内部另行量化为 8–10 次/秒，镜头平移不受影响。

许可证与第三方声明见 `THIRD_PARTY_NOTICES.md`。
