# 内部核验底稿（不进入成品）

本任务为原创虚构角色设定，不涉及需要外部核实的历史、人物或科学事实。所有能力数值、境界、世界与角色均为原创设定，不代表现实事实。

- 角色名“归墟”、七重形态、十二项神通、六件道具、四种结局：原创设定。来源：本项目 src/data/character.ts、src/data/lore.ts。
- 六维命格：98、100、96、94、97、99；合计584，均值97.333…，界面取整97。来源：src/data/character.ts；已核算。
- 技能分类：主动6、被动4、终极2；合计12。来源：src/data/character.ts；已核算。
- 七重形态：凡尘、逆焰、无涯、觉照、无冕、寂照、归虚。来源：src/data/character.ts；已核算。
- 命途演算：3次选择，4种结局，数值由选择累加；结局优先级为烈焰≥4、温度≥4、自由≥4，否则秩序。来源：src/data/lore.ts；已核算。
- 视觉：9张原创AI生成图片，全部用于成品。来源：本项目 public/images；不使用第三方照片或外链。
- 字体：Noto Serif SC / Noto Sans SC，可变字重200–900；SIL OFL 1.1。来源：https://github.com/google/fonts/tree/main/ofl/notoserifsc 与 https://github.com/google/fonts/tree/main/ofl/notosanssc；通过npm包本地获取，按实际字符子集并base64内联。
- 图标：Lucide，ISC许可。来源：https://github.com/lucide-icons/lucide；通过npm打包。
- 外部事实已核实：0（不适用）；原创设定与资源条目已核对：8条；估算或待核事实：0。
- 回查修正：主视觉按钮遮挡、字体重复Unicode范围、锚点双重偏移、320px雷达卡片溢出、下载文件名兼容性。
- 实测：390/768/1440/1920px、320px窄屏、iframe、锚点刷新、静态子路径与file://；构建与TypeScript检查通过，无控制台错误。
