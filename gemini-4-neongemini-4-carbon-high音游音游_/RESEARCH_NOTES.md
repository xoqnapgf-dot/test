# 《光速アンコール》原始资料核实底稿（仅留项目核对，不打入成品 dist）

## 1. 原始文件来源
- 链接 1：`https://github.com/xoqnapgf-dot/test/blob/main/%E4%B8%B4%E6%97%B6/%E5%85%89%E9%80%9F%E3%82%A2%E3%83%B3%E3%82%B3%E3%83%BC%E3%83%AB_Suno%E6%95%B0%E6%8D%AE.zip`（大小 62KB）
  - 内含 `光速アンコール_对齐.json`（57,140 bytes，status=complete，hoot_cer=0.686848，alignment=391 条，waveform_data=512 点）
  - 内含 `光速アンコール_MIDI.json`（1,139,991 bytes，state=complete，instruments=5 轨）
- 链接 2：`https://github.com/xoqnapgf-dot/test/blob/main/%E4%B8%B4%E6%97%B6/%E6%9C%AF%E6%9B%B2.zip`（大小 4.5MB）
  - 内含 `未命名文件夹/9998203395751634-18af0df3-565a-4172-9aa5-1faba990c75b-510385a6ec3843d08e51a17448e3556a.mp3`（4,666,617 bytes）

## 2. 音频元数据（MPEG 帧头实测解析）
- 采样率：48,000 Hz（MPEG1 Layer III，VBR 64–320 kbps）
- 总帧数：8,442 帧（每帧 1,152 samples）
- 精确时长：202.6080 s（3:22.6）
- ID3v2.4 标签：`made with suno; created=2026-12-07T00:38:26Z; id=da128cb1-644e-42a0-a2dc-d4c9d97bdd84; Lavf60.16.100`

## 3. MIDI 五轨音符统计（实测）
- `[0]` Bright Acoustic Piano（program 1）：3,146 notes，时间 0.141–201.901 s，音域 36–101
- `[1]` Synth Choir（program 54）：638 notes，时间 0.792–189.000 s，音域 59–74
- `[2]` Electric Bass (finger)（program 33）：777 notes，时间 6.578–201.901 s，音域 24–53
- `[3]` drums（is_drum=True）：927 notes，时间 1.115–201.590 s，音高分布：Kick(36)=641, Snare(38)=147, Clap(39)=117, Crash(49)=21, Chinese Crash(52)=1
- `[4]` Distortion Guitar（program 30）：1,912 notes，时间 80.260–201.901 s，音域 41–89
- 五轨总计：7,400 个 MIDI 音符事件

## 4. 动态 BPM 与 Crash 锚点（实测计算，主调 F Major / D Minor）
- Crash 锚点与小节差值（4/4 拍，1 bar = 4 beats）：
  - `1.4375 s` → `6.5781 s`：4 bars (16 beats)，186.75 BPM
  - `6.5781 s` → `11.7083 s`：4 bars (16 beats)，187.13 BPM
  - `11.7083 s` → `34.7188 s`：18 bars (72 beats)，187.74 BPM
  - `34.7188 s` → `57.6823 s`：18 bars (72 beats)，188.12 BPM
  - `57.6823 s` → `67.8646 s`：8 bars (32 beats)，188.56 BPM
  - `67.8646 s` → `80.5781 s`：10 bars (40 beats)，188.78 BPM
  - `80.5781 s` → `90.7448 s`：8 bars (32 beats)，188.85 BPM
  - `90.7448 s` → `113.6146 s`：18 bars (72 beats)，188.90 BPM
  - `113.6146 s` → `123.7708 s`：8 bars (32 beats)，189.05 BPM
  - `123.7708 s` → `133.9115 s`：8 bars (32 beats)，189.34 BPM
  - `133.9115 s` → `136.4427 s`：2 bars (8 beats)，189.63 BPM
  - `136.4427 s` → `146.5573 s`：8 bars (32 beats)，189.83 BPM
  - `146.5573 s` → `156.6563 s`：8 bars (32 beats)，190.12 BPM
  - `156.6563 s` → `166.7292 s`：8 bars (32 beats)，190.61 BPM
  - `166.7292 s` → `176.7917 s`：8 bars (32 beats)，190.81 BPM
  - `176.7917 s` → `189.3594 s`：10 bars (40 beats)，190.97 BPM
  - `189.3594 s` → `201.5885 s`：9.75 bars (39 beats，收尾强音在 201.589 s)，~191.35 BPM
- 整体范围：186.8 – 191.4 BPM（标注显示 `187–191 BPM`，均值约 189.2 BPM）

## 5. 歌曲段落结构（核对 `光速アンコール_对齐.json`）
1. Intro (`0.00 - 24.49 s`): Ready, ready, start!
2. Verse 1 (`24.49 - 44.81 s`): 画面の向こうで / 落ちてくる光 / ノーツの雨に / タップのたびに
3. Pre-Chorus 1 (`44.81 - 57.68 s`): スリー、ツー、ワンで / もっと速く もっと高く / ついてきてね
4. Chorus 1 (`57.68 - 80.58 s`): 光速アンコール（8行）
5. Instrumental Break (`80.58 - 90.74 s`): 失真吉他切入 8 小节间奏
6. Verse 2 (`90.74 - 100.97 s`): ミスしたって / リトライの音で / スコアじゃなくて / ふたりで鳴らした
7. Pre-Chorus 2 (`100.97 - 113.61 s`): スリー、ツー、ワンで / もっと速く もっと高く / ついてきてね
8. Chorus 2 (`113.61 - 136.44 s`): 光速アンコール（8行）
9. Bridge (`136.44 - 156.66 s`): 画面が暗くなっても / 指先の温度は / もしも明日 / きみが押したら
10. Build (`156.66 - 166.73 s`): 鼓点滚奏攀升 / Ready, go!
11. Final Chorus (`166.73 - 189.36 s`): 光速アンコール（最终高潮 8 行）
12. Outro (`189.36 - 202.61 s`): 8+2 小节终极高速冲刺，单声重音结束于 201.589 s

## 6. 字体与外部素材许可（已核实）
- **Outfit**（Variable 300–900）：SIL Open Font License 1.1（来源：`github.com/google/fonts/ofl/outfit`），子集化 WOFF2 41.7KB 内联 base64
- **Cormorant Garamond**（Upright & Italic Variable 400–700）：SIL Open Font License 1.1（来源：`github.com/google/fonts/ofl/cormorantgaramond`），子集化 WOFF2 45.1KB + 47.6KB 内联 base64
- **JetBrains Mono**（Variable 400–800）：SIL Open Font License 1.1（来源：`github.com/google/fonts/ofl/jetbrainsmono`），子集化 WOFF2 23.3KB 内联 base64
- **Zen Kaku Gothic New**（400 / 700 / 900 真实字重）：SIL Open Font License 1.1（来源：`github.com/google/fonts/ofl/zenkakugothicnew`），子集化 WOFF2 27.0KB + 26.6KB + 26.6KB 内联 base64
- **Noto Sans SC**（Variable 400–900）：SIL Open Font License 1.1（来源：`github.com/google/fonts/ofl/notosanssc`），子集化 WOFF2 296.6KB 内联 base64
- 全部 4 张配图（`jacket.jpg`, `stage_bg.jpg`, `bridge_bg.jpg`, `result_bg.jpg`）由项目内 AI 生图工具原创生成，总体积 1.0MB（无水印、无文字）。
- 原曲音频（`kousoku_encore.mp3`）、MIDI 与歌词对齐数据来源于用户本次任务提供的 GitHub 仓库压缩包。
- 全部 6 套打击音效均由 `src/audio/soundEngine.ts` 通过 Web Audio API 实时预渲染合成，零外部音频依赖。

## 7. 音游体系深度调研核实记录（PJSK APPEND & BanG Dream! Our Notes）
- **Project SEKAI APPEND 31 官方物量与设计基准**（来源：`appmedia.jp/pjsekai/77230298`、`media.colorfulpalette.co.jp/n/nf36e1946d71b`、`4gamer.net/games/476/G047609/20241218048`、`note.com/prsk_tips/n/nc2b2d8264b91`）：
  - 官方 APPEND Lv.31 代表曲密度：`ステラ` 1,553 notes / 2:11 (11.85 NPS)、`ジェヘナ` 1,633 notes / 2:34 (10.60 NPS)、`バグ` 1,490 notes / 2:08 (11.64 NPS)、`フェレス` 1,744 notes / 2:17 (12.73 NPS)。
  - APPEND 核心特征：3–6 指前提、多点同时押混种音符引导指法、终点常设 `Trace`（免除严苛松手尾判）、6 指段落前用半透明 `Guide` 预引导落指、数字歌词（如 3-2-1）对应同时押数或键宽、「全部/全て」歌词对应全轨 12 宽黄金音符。
  - CHUNITHM 等级换算参考（来源：`chartview.unipjsk.com/changelog`）：PJSK Lv.31–33 对应 CHUNITHM `14 / 14+`。
- **BanG Dream! Our Notes（アワーノーツ）系统核实**（来源：`appmedia.jp/bang-dream-on/80432059`、`spica.wiki/ournotes/en/settings`、`dic.pixiv.net/a/BanG_Dream!_Our_Notes`）：
  - 4 种基础音符：Tap、Slide（终点按住即判，无需松手）、Flick（上/左/右三向外观，任意方向滑动均判 PERFECT）、Trace（掠过即判）。
  - 判定与辅助：5 级判定（PERFECT ±50ms / GREAT / GOOD / BAD / MISS）及精准 `JUST`；FAST（蓝）/ SLOW（红）可开启 PERFECT 内详细毫秒显示；支持 `Auto-Retry`（断 FC / 掉 AP 即刻重开）、`Assist Mode`（轻触代滑，分数下调）及 `Our Notes / Cyber / Honeycomb` 三类音符设计。

## 8. 终版 APPEND Lv.31 谱面体检实测指标（`src/data/chartData.ts`）
- 总物量（TOTAL COMBO）：**2,189**（Single 1,681 + Hold 95 条 [头 95 + Tick 318 + 尾 95] + 预引导/演出 Guide 69 条）
- 音符构成：TAP 989 / CRITICAL 506 / FLICK 66 / C-FLICK 67 / TRACE 53（含 C-TRACE 2）
- 音符宽度分布：`width=1` (6) / `width=2` (764) / `width=3` (868，主力舒适键宽) / `width=4` (36) / `width=6` (4) / `width=12` (3，三段副歌「全部」全轨金键)
- 全曲平均密度：**10.86 NPS** · 峰值 2s 窗口密度：**19.2 NPS**
- 12 段落真实密度递进：
  - `01 INTRO`: 249 notes (10.2 NPS, 6K) · `02 VERSE 1`: 171 notes (8.4 NPS, 5K) · `03 PRE-CHORUS 1`: 117 notes (9.2 NPS, 4K)
  - `04 CHORUS 1`: 266 notes (11.6 NPS, 6K) · `05 INST BREAK`: 135 notes (13.3 NPS, 6K) · `06 VERSE 2`: 91 notes (9.0 NPS, 4K)
  - `07 PRE-CHORUS 2`: 118 notes (9.3 NPS, 6K) · `08 CHORUS 2`: 285 notes (12.5 NPS, 6K) · `09 BRIDGE`: 163 notes (8.1 NPS, 5K)
  - `10 BUILD`: 131 notes (13.0 NPS, 6K) · `11 FINAL CHORUS`: 298 notes (13.2 NPS, 6K) · `12 OUTRO`: 165 notes (12.5 NPS, 6K)
- 空白断档（>1.25s）：**0 处**（全曲 158 小节 100% 完整覆盖）
- 真实 MIDI/人声音头 38ms 内贴合率：**93.2%**（**中位误差 2.1ms，P90 误差 12.1ms**）
- 同指十六分纵连（<95ms）：**0 处** · 单手跨度超限（>6.6 轨）：**0 处** · Flick 后同轨紧接 Tap 吞判陷阱：**0 处**
- 多指分布：5 指同时事件 **7 处**，6 指同时事件 **17 处**（加上双长条拘束段合计覆盖全部核心高潮点）
