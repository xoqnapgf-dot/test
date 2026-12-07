# 《光速アンコール》MV 项目核验底稿（仅留项目核对，不进成品）

## 1. 音频文件核验
- 原始压缩包 1：`术曲.zip` -> `9998203395751634-18af0df3-565a-4172-9aa5-1faba990c75b-510385a6ec3843d08e51a17448e51a17448e51a.mp3`（已复制到 `public/audio/kousoku-encore.mp3`）
- 文件大小：4,666,617 字节（4.45 MB）
- 编码格式：MPEG-1 Layer 3，48,000 Hz，80 kbps，共 8,442 帧
- 精确时长：**202.608 秒**（3:22.608）

## 2. MIDI 五声部与节奏网格核验（来自 `光速アンコール_MIDI.json`）
- 轨道 0：`Bright Acoustic Piano` — 3,146 音符（0.14s–201.90s，音高 36–101）
- 轨道 1：`Synth Choir`（人声主旋律）— 638 音符（0.79s–189.00s，音高 59–74）
- 轨道 2：`Electric Bass (finger)` — 777 音符（6.58s–201.90s，音高 24–53）
- 轨道 3：`drums` — 927 打击（1.11s–201.59s；Kick36=641、Snare38=147、Clap39=117、Crash49=21、China52=1）
- 轨道 4：`Distortion Guitar` — 1,912 音符（**80.26s** 首次炸入至 201.90s，音高 41–89）
- 主拍间隔（由 641 个 Kick IOI 精密统计）：`0.317277 s` => **BPM = 189.11**（4拍一小节 ≈ `1.2691 s`）
- 22 个 Crash 段落切换地标（秒）：
  `1.438, 6.578, 11.708, 34.719, 57.365, 57.682, 67.865, 80.578, 90.745, 113.615, 123.771, 133.911, 136.443, 146.557, 156.656, 166.729, 167.984, 170.505, 171.760, 175.531, 176.792, 189.359`

## 3. Suno 对齐数据纠偏核验（来自 `光速アンコール_对齐.json` 与 Synth Choir 交叉比对）
- 原始 alignment 共 391 tokens，waveform_data 共 512 点。
- 纠偏点 1：`Ready, ready, start!` 末尾 `'t'` 被误拖到 24.252s；交叉比对 Choir 轨（11.708s 停住）和 Crash（11.708s），修正为 `10.395s–11.708s`，留出 `11.708s–24.450s` 纯器乐 Title 序列。
- 纠偏点 2：Chorus 1 结尾 `そばに` 结束于 `78.473s`（Choir 延音至 80.10s），`80.578s–90.745s` 为电吉他首秀间奏（非 Verse 2）。
- 纠偏点 3：Chorus 2 结尾 `ばに` 粘连到 Bridge `136.090s`；修正 `ばに` 结束于 `135.400s`，Bridge 首句 `画面が暗くなっても` 起于 `136.443s`（吻合 Crash）。
- 纠偏点 4：Build `Ready, go!` 被挤压在 `166.502s–166.722s` 且 `', go'` 0 秒宽；结合 Final Chorus Crash `166.729s` 与 2 拍呼吸，修正为 `165.450s–166.722s`。

## 4. 字体与素材许可核验
- `Dela Gothic One` (Regular 400): SIL Open Font License 1.1 (OFL)，来源 `@fontsource/dela-gothic-one`
- `Zen Kaku Gothic New` (500/700/900): SIL OFL 1.1，来源 `@fontsource/zen-kaku-gothic-new`
- `Shippori Mincho` (600/800): SIL OFL 1.1，来源 `@fontsource/shippori-mincho`
- `Noto Sans SC` (实例化静态 500/700/900): SIL OFL 1.1，来源 `google/fonts`
- `Unbounded` (700/900): SIL OFL 1.1，来源 `@fontsource/unbounded`
- `JetBrains Mono` (600/800): SIL OFL 1.1，来源 `@fontsource/jetbrains-mono`
- 视觉插画 5 张：本项目 `generate_image` 定制生成，全部人工检视确认无文字、无字母、无水印。

## 5. V3 视觉重构记录（歌词主角化）
- 彻底移除上一版的四轨判定线/谱面音符/连击计数/五轨均衡柱等音游式背景，改为"每句歌词一个电影镜头"：44 行歌词各自映射专属全屏插画（交叉淡入 + 缓慢推镜 + 光尘粒子 + 按幕调色）。
- 新增 5 张定制场景图（共 10 张）：judge-dance（光之线共舞）、perfect-ring（完美金环）、thousand-notes（千音星座）、power-off（断电黑屏）、retry-pixel（像素重试）。
- 副歌主句"光速アンコール"采用图片填充巨字 + 卡拉OK擦除显现；关键音节触发确定性粒子爆发；未唱字以轻盈描边预影保持构图平衡。
- 判定线仅作为"判定ラインの上で きみと踊る"一句歌词内的光之线意象出现，不再是常驻游戏轨道。

## 6. V4 彻底重构记录（打破 PPT 模板化与节奏停滞）
- 引入 `src/engine/shotDirector.ts`：为全部 44 行歌词生成严格无重叠镜头窗口 `[shotStart, shotEnd]`（彻底消除旧版 0.40s 歌词重影碰撞），并配置连贯摄影机运镜交接（`pan-left/right`、`whip-up/down`、`zoom-in/out`、`rot-cw/ccw`）。
- 新建 `src/engine/graphicPrimitives.ts` 与 `src/engine/stageRenderer.ts`：彻底废除“全屏贴图+居中两行字+居中字幕胶囊”的单一 PPT 骨架，实装 25 种差异化日系 2DMV 图形排印架构：
  - 正宗竖排日文（`縦書き`，含长音符 `ー` 90° 自动旋转）+ 斜切玻璃分镜；
  - 逐字垂直坠落光轨、14° 斜角滚动弹幕丝带、四象限瑞士波普反色敲击矩阵、全屏 03/02/01 极性频闪；
  - **副歌三段完全不同的视觉世界**：Chorus 1 高明度瓷白海报+图内蒙版巨字+漫画双联共舞+暗金圆环+Bar-2 黑白瞬切波形；Chorus 2 深邃曜石赛博蓝图+右侧巨幅竖排片假名+3D 旋转线框棱镜+3×3 节拍频闪格+三联漫画切镜；Final Chorus 极光苍穹升华+双重人声描边回声+记忆三联回闪；
  - Verse 2 将像素画装入独立复古 `[ RETRY.EXE ]` 弹窗画框，彻底解决画面与字形打架；
  - Bridge 切入正宗 2.39:1 电影宽银幕黑边，左右竖排 Shippori Mincho 留出中央指尖触碰完整无遮挡，中文译注融入底部黑边；
  - 播放时控制条自动隐退为底部 3px 渐变光带，回归纯粹影院 MV 观影体验，并新增 `2.39:1` 电影宽幅预览与导出支持。
