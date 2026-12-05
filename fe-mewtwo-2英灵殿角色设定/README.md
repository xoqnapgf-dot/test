# 归墟 · 无冕之主

原创暗黑幻想角色档案。以“矛盾共生”为核心，将天赋、自由、统治、反叛、浪漫与绝望整合为一个有代价的角色系统，不引用或复述任何现成理论。

## 运行

- `npm install`
- `npm run dev`
- `npm run build`
- `npm run preview`

构建使用相对路径与单文件打包。dist/index.html 可直接双击打开，也可部署到任意静态子路径。图片位于 public/images，字体以base64内联在 src/fonts.css，无外链与运行时网络依赖。

## 内容与交互

- 七重形态：独立立绘、完整外观、能力、代价、当前形态保存。
- 十二项神通：类型筛选、详情、联动、意志消耗与冷却演算。
- 六件神兵道具：三件装备栏、装备/卸下、本地保存。
- 六条原创哲学、三方阵营、四段命途纪年。
- 命途演算：三次选择、四种结局、实时命格倾向、历史与本地保存。
- 全局搜索（Ctrl/Cmd + K）、收藏、Markdown导出、阅读字号与减弱动效设置。

## 项目结构

- src/App.tsx：入口与全局状态
- src/components：各章节与可复用组件
- src/data：角色、技能、道具、世界与分支数据
- src/hooks：本地持久化
- src/utils：设定导出
- src/fonts.css：按用字子集的base64可变字体
- public/images：九张原创角色与神兵插画
- scripts：字体子集与浏览器验证
- research-notes.md：内部核验底稿，不进入界面

## 设计与许可

黑曜石底色、古铜金线与宋体标题，借用档案编目与星轨图形，突出角色的秩序感与超越性。正文用 Noto Sans SC，标题用 Noto Serif SC，均为 SIL OFL 1.1，可变字重200–900。字体通过npm本地获取，子集脚本为 scripts/subset-fonts.py。图标使用 Lucide（ISC）。九张插画为本项目原创生成，无第三方素材引用。

## 验证

`node scripts/verify.mjs` 在本地服务与file://下检查多尺寸、横向滚动、图片、字体、搜索、形态、技能、装备、命途、设置及构建产物。验证截图保存在 .verification 临时目录，已加入忽略规则并在交付前清理，不随交付包附带。
