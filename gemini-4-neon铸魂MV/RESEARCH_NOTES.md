# 《铸魂者》项目核实底稿 (Project Data Notes — Not bundled into dist)

- 来源仓库压缩包 1：`https://github.com/xoqnapgf-dot/test/blob/main/%E4%B8%B4%E6%97%B6/%E9%93%B8%E9%AD%82%E8%80%85_Suno%E6%95%B0%E6%8D%AE.zip` (50 KB, HTTP 200)
- 来源仓库压缩包 2：`https://github.com/xoqnapgf-dot/test/blob/main/%E4%B8%B4%E6%97%B6/%E6%AD%8C%E6%9B%B2.zip` (5.7 MB, HTTP 200)
- 音频文件原名：`歌曲/9998203409995911-2fb42a48-136b-482b-9afb-fe03dbc09e39-d6e62fe706db4f419b57d8c4130c8a75.mp3`
- 音频字节大小：`5,887,353` bytes (约 5.61 MiB)，ID3v2.4 标签（Suno 生成，`id=699ac624-354f-4c84-af53-3e1d8206ad80`，Lavf60.16.100）
- 音频编码参数：MPEG-1 Layer 3 VBR (64–320 kbps)，采样率 `48,000 Hz`，共 `10,552` 帧，精确时长 `253.248 s` (4:13.25)
- 歌词对齐文件：`歌词对齐.json` (`117,327` bytes)，`status: "complete"`，`hoot_cer: 0.812346`
- 歌词对齐条目：共 `867` 个词/音节切片，时间范围 `9.002 s` – `231.573 s`；重组清洗后共 `70` 行歌词（德语 / 英语 / 俄语三语）
- 波形采样数组：`waveform_data` 共 `512` 点，最小值 `0.02823`，最大值 `0.7756`
- MIDI 文件：`音轨MIDI.json` (`738,816` bytes)，`state: "complete"`，共 `5` 个音轨、`4,761` 个音符：
  - `[0]` `Acoustic Grand Piano` (program 0): `1,854` notes, pitch `29..84`, time `0.11..253.00 s`
  - `[1]` `Electric Bass (finger)` (program 33): `117` notes, pitch `29..42`, time `5.45..253.00 s`
  - `[2]` `Synth Choir` (program 54): `802` notes, pitch `34..66`, time `9.06..231.31 s`
  - `[3]` `String Ensemble 1` (program 48): `1,188` notes, pitch `39..82`, time `14.91..253.00 s`
  - `[4]` `drums` (is_drum true): `800` notes, pitch `36(127), 38(234), 41(21), 42(400), 49(5), 50(13)`, time `4.77..242.57 s`
- 外部开源字体来源（均采用 SIL Open Font License 1.1，已下载并做子集化内联，无任何外链）：
  - `Cormorant Garamond` (`google/fonts/ofl/cormorantgaramond`) — Regular 400 / Bold 700 / Italic 400（覆盖拉丁、德语变音/ß、俄语西里尔字母）
  - `IBM Plex Mono` (`google/fonts/ofl/ibmplexmono`) — Regular 400 / SemiBold 600（覆盖等宽数字、拉丁与西里尔标号）
  - `Noto Serif SC` (`google/fonts/ofl/notoserifsc`) — Regular 400 / Bold 700（按实际字符子集化，真字重无假粗体）
- 定制生成图像：`public/images/scene_01_intro_fog.jpg` 至 `scene_10_contract_blade.jpg`，共 10 张 1280×720 专属油画/铜版画质感底图，全部经人工读图核查无文字/字母/水印，全部使用。
- 中文歌词译文说明：原 Suno 数据仅含德/俄/英三语原文；中文译文为配合中文观众欣赏所作的逐行文学信译，可在播放器和导出设置中一键切换为“仅原文”或“无字纯净版”。

- 逐句「词句动作分镜」为创作者依据歌词语义逐行编排（70 条，见 `src/data/choreography.ts`），并非来自 Suno JSON；JSON 只提供时间轴与音频事实。中文译文为文学信译，非 Suno 原文。
- 复验记录：2026-12-06 完成第三轮全面重构（16 种全画幅动态字体构图 + 88 BPM / 真实定音鼓滚奏节奏对齐 + 词级融合 token 拆分 + 纯净满屏无播放器壳影院界面 + 7 项视觉缺陷闭环修复）后，`file://` 直接打开 `dist/index.html`，8/8 真字重 WOFF2（1,094 字符 / 875 CJK 子集）全部加载、0 控制台报错、0 外部 HTTP 请求、375/768/1440/1920 及 iframe 四档视口零溢出、离线 MP4（564 KB 含 `avc1` + `soun`）与 1080p PNG（3.78 MB）导出均实测通过。
- 原曲真实节拍与结构核实（从 `音轨MIDI.json` 与 `歌词对齐.json` 计算得出）：基准速度约 `88 BPM`（1 小节 ≈ `2.727s`，1 拍 ≈ `0.682s`）；5 处吊镲 `crash` 位于 `62.56s / 73.47s / 117.10s / 209.84s / 220.74s`；34 处定音鼓 `timpani` 滚奏集中于 `4.77–5.42s`、`13.54–13.88s`、`20.35–21.54s`、`26.45–26.96s`、`31.20s`、`155.29s`、`166.20–174.38s`、`175.75–177.10s`（7 连击）。
- 已移除所有未在歌词原文中出现的历史年份（如 `1847/1848/1872/1878`），确保成品文本 100% 忠实于歌曲本身。
