# 万象天账 · 世界观影像志

基于 [zhishixuebao2026/wxtz](https://github.com/zhishixuebao2026/wxtz)（万象天账 · 墨序司异闻籍）的设定数据，
重新编写旁白、实时渲染的世界观介绍片（约 5 分 50 秒，十三章，含旁白 / 生成式配乐 / 音效 / 字幕）。

## 运行

- `npm install && npm run build` → `dist/index.html`
- **单文件、零外链**：字体、十张插图、47 句旁白全部以 base64 文本模块内联进 `index.html`，
  可直接双击打开（file://），也可放到任意静态托管。
- 快捷键：空格 播放/暂停 · ← → 快退快进 · N / P 切章 · C 字幕 · V 旁白 · M 配乐 · F 全屏

## 结构

```
src/
  App.tsx              播放器外壳：舞台缩放(1920×1080 contain)、字幕、进度条、章节跳转、启卷页
  engine/timeline.ts   由 narration.json(逐词时间点) 生成全片时间轴（章节/句/词）
  engine/player.ts     时基驱动：rAF 推进 t，旁白同步、音效提示点(CUES)、拖动/跳章
  engine/audio.ts      WebAudio 生成式配乐（D 小调五声拨弦 + 低频持续音 + 钟/印章/翻页音效）
  gl/InkSky.tsx        WebGL 片元着色器背景：水墨 fbm、账簿朱线、熔金装订线、金尘、墨潮转场
  fx/Particles.tsx     Canvas 粒子层：印章朱滴、纸屑(失页)、余烬(年结)、灰烬(异兆)
  scenes/              十三章场景（S1 序/墨序，S2 三律/四柱，S3Map 账图/十三京，S4 众生/九阶/五问，S5 七账期/岁令/异兆/年结）
  data/world.json      从原仓库 data/*.js 抽取的设定数据（十三京坐标/道路/三桥/界桩、三律、四柱、九阶、五问、七账期、岁令…）
  data/narration.json  旁白 47 句 + 逐词时间点（edge-tts WordBoundary）
  assets/pack/*.json   图片/音频 base64 文本分块（<480KB/块）；assets/img/*.jpg 为插图原件
  fonts/*.css          霞鹜文楷 / 马善政 子集化 woff2（base64）
tools/
  script.json  旁白文稿        tts.py  合成旁白(edge-tts, zh-CN-YunjianNeural)
  pack.py      图片/音频/字体 → 文本模块    shots.mjs / audiocheck.mjs  截图与音频电平自检
```

## 重新生成资源

```
python3 tools/tts.py            # 旁白 → /tmp/audio + src/data/narration.json
python3 tools/pack.py audio     # → src/assets/pack/aud-*.json
python3 tools/pack.py images    # src/assets/img/*.jpg → src/assets/pack/img-*.json
python3 tools/pack.py fonts     # 需要 /tmp/fonts/{mashan,wenkai}.ttf，按源码用字子集化
```

## 已验证 / 未验证

- 已验证：file:// 直开零控制台报错；全片每 6 秒抽帧 + 重点帧 1600×900 逐一目视；844×390 横屏与 390×844 竖屏；
  配乐离线渲染电平（峰值 0.41，无削波；压低态 RMS ≈ −29 dBFS）与旁白电平（峰值 ≈ 0.55，RMS ≈ −21 dBFS），人声高于配乐约 8 dB。
- 未验证：未以 1 倍速完整观看/收听成片；iOS Safari 真机的音频解锁仅按通用做法实现，未实测。
- 旁白由 edge-tts 合成（GPL-3.0 工具，成品只含生成的音频）；字体：霞鹜文楷 Lite（OFL）、Ma Shan Zheng（OFL）。
