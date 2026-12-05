# 四维沙盒 · Parallax

一台可以上手的四维仪器：把正多胞体放进 R⁴，在六个相互独立的旋转平面里转动，再经「四维透视 → 三维透视」两级投影落到屏幕上。所有顶点都在四维里实时计算，截面是精确求交得到的，不是示意图。

## 功能

- **四种正多胞体**：超立方体 {4,3,3}、正十六胞体 {3,3,4}、正二十四胞体 {3,4,3}、正五胞体 {3,3,3}。顶点 / 棱 / 面 / 胞计数、对称群与群阶、对偶、顶点图形均为精确值。
- **SO(4) 六平面旋转**：XY、XZ、YZ 三个三维平面 + XW、YW、ZW 三个"混入第四维"的平面，可单独滑杆控制，也可直接拖拽（拖拽 = XW/YW，Shift+拖拽 = 三维相机，滚轮 / 双指 = 缩放）。
- **双重透视投影**：`p′ = p_xyz · d₄ / (d₄ − w)`，可调四维视点距离，或切换为四维正交投影。W 坐标以大小和冷暖色（远青 → 近琥珀）表达。
- **超平面截面**：对 `w = c` 的三维空间逐面求交，得到真实的三维截面棱。未旋转的超立方体切出立方体；正二十四胞体从胞向中心切去依次经过正八面体 → 截角八面体 → 立方八面体。
- **顶点探针**、四组视角预设、PNG 导出、观测手记、键盘快捷键（空格 / S / R / F / 1–4 / ?）。
- **中英双语**：默认中文，顶栏「中 / EN」切换并记住选择。

## 运行

```bash
npm install
npm run dev      # 开发
npm run build    # 产物在 dist/index.html，单文件，可直接本地打开或任意静态托管
```

## 字体与许可

全部字体随包分发，不引用外链：

| 用途 | 字体 | 许可 |
| --- | --- | --- |
| 拉丁正文 / 界面 | Instrument Sans（可变） | SIL OFL 1.1 |
| 拉丁展示标题 | Instrument Serif | SIL OFL 1.1 |
| 数字 / 标签 | JetBrains Mono（可变） | SIL OFL 1.1 |
| 中文正文 / 界面 | 思源黑体 Noto Sans CJK SC（Regular / Bold 子集） | SIL OFL 1.1 |
| 中文展示标题 | 思源宋体 Noto Serif CJK SC（Regular 子集） | SIL OFL 1.1 |

中文字体按界面实际用到的字形子集化（黑体约 380 字、宋体约 56 字，共 ≈ 260 KB）。修改任何中文文案后重新生成：

```bash
sudo apt-get install fonts-noto-cjk        # 字体源，仅生成时需要
pip install fonttools brotli
python3 tools/subset-cjk.py                # 输出到 src/assets/fonts/，并报告缺字
```

## 验证

```bash
npm i --no-save playwright && npx playwright install chromium
npm run dev -- --host 127.0.0.1 --port 4173
node tools/verify.mjs                      # 语言 / 字体 / 布局 / 拖拽 / 捏合 / 截面 / 预设 / 导出 / 持久化
```

## 结构

```
src/lib/math4d.ts      SO(4) 旋转、两级透视投影
src/lib/geometry.ts    四种正多胞体的构造与超平面求交
src/lib/i18n.tsx       中英文案字典、本地化数据、语言上下文
src/lib/presets.ts     视角预设
src/components/        HyperCanvas（渲染引擎）、Stage、FormPanel、ControlPanel、GuideModal、Header
tools/subset-cjk.py    中文字体子集化
tools/verify.mjs       无头浏览器验证
```
