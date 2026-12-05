(() => {
  'use strict';

  const projects = [
    { id: 'ai-constellation-cube', title: '六面星图', category: 'interactive', categoryName: '交互装置', cover: 'ai-constellation-cube/preview.jpg', art: 'cube', mark: '✳', description: '把一组六面立方体变成能力星图：拖动、旋转，让六个 AI 世界在同一件作品里相遇。', tags: ['Three.js', '立方体', '离线网页'] },
    { id: 'ai-orbit-cube', title: 'AI Orbit Cube', category: 'interactive', categoryName: '交互装置', cover: 'ai-orbit-cube/preview.jpg', art: 'orbit', mark: '◌', description: '一座会转动的数字星球。移动贴片、混合世界，探索一份不断演化的能力目录。', tags: ['Three.js', 'WebGL', '可交互'] },
    { id: 'bandori-review-vol1', title: '邦多利角色个人向点评 · 上', category: 'moving-image', categoryName: '实时影像', cover: 'bandori-review-vol1/preview.jpg', mark: '01', description: '竖屏角色短评，以语音、卡面与逐句动效构成一场轻快的影像展映。', tags: ['角色短评', '动画排版', '音频'] },
    { id: 'bandori-review-vol2', title: '邦多利角色个人向点评 · 下', category: 'moving-image', categoryName: '实时影像', cover: 'bandori-review-vol2/preview.jpg', coverPos: 'center 42%', mark: '02', description: '第二场角色短评：剪辑、手绘圈注与弹出式字幕，保留视频创作者的现场感。', tags: ['角色短评', '剪辑风格', '音频'] },
    { id: 'destruction-energy-explainer', title: '破坏的账本', category: 'moving-image', categoryName: '实时影像', cover: 'destruction-energy-explainer/preview.jpg', mark: '∿', description: '从强度、碎裂到相变，把材料破坏背后的能量账本变成一段实时讲述。', tags: ['Three.js', '科学可视化', '旁白'] },
    { id: 'infinite-monkey-lab', title: '无限猴子 · 纯随机像素实验', category: 'interactive', categoryName: '交互装置', cover: 'infinite-monkey-lab/preview.jpg', coverPos: 'center top', art: 'lab', mark: '320×180', description: '手动抽取可复现的随机像素图；记录、复现、导出都留在你的设备本地。', tags: ['PWA', '本地保存', '像素实验'] },
    { id: 'kaminare-pv', title: 'カミナレ', category: 'moving-image', categoryName: '实时影像', cover: 'kaminare-pv/preview.jpg', mark: '雷', description: '水墨、彩窗与雷光交织的实时音乐影像，画面随声音在浏览器里生长。', tags: ['WebGL', '实时 MV', '声音驱动'] },
    { id: 'power-scale-general-rules', title: '判定通则', category: 'moving-image', categoryName: '实时影像', cover: 'power-scale-general-rules/preview.jpg', mark: '∞', description: '把规则讲解、档案美学与实时 3D 影像编织成一场长篇数字放映。', tags: ['Three.js', '长篇讲解', '影像设计'] },
    { id: 'ruguo-mingtian-mv', title: '如果明天我会离开 · 副歌 MV', category: 'moving-image', categoryName: '实时影像', cover: 'ruguo-mingtian-mv/preview.jpg', art: 'video', mark: '2.5D', description: '一段由深度、雾气、景深与逐字字幕驱动的 2.5D 实时副歌影像。', tags: ['实时合成', '视差', '音乐影像'] },
    { id: 'shader-seascape-render', title: '从一条射线到一片海', category: 'experiments', categoryName: '视觉实验', cover: 'shader-seascape-render/preview.jpg', art: 'sea', mark: '96 SEC', description: '从像素射线出发，现场计算天空、海面、云层与远方的光。', tags: ['WebGL Shader', '实时渲染', '无贴图'] },
    { id: 'suno-v6-remaster', title: 'Suno v6 Remaster', category: 'tools', categoryName: '创作工具', cover: 'suno-v6-remaster/preview.jpg', coverPos: 'center top', art: 'audio', mark: 'PROMPT', description: '直接浏览与复制的提示词展柜。', tags: ['提示词工具', '双语浏览'] },
    { id: 'parallax-4d-ds41', title: '四维沙盒 · Parallax', category: 'interactive', categoryName: '交互装置', cover: 'parallax-4d-ds41/preview.jpg', mark: '4D', description: '四维空间投影交互仪器，支持在六个独立旋转平面中旋转四种正多胞体并实时计算超平面截面。', tags: ['WebGL', '四维投影', 'DS 4.1 Max'] },
    { id: 'iam-that-iam-dossier-ds41', title: '不可名者档案 · I AM THAT I AM', category: 'archives', categoryName: '档案设定', cover: 'iam-that-iam-dossier-ds41/preview.jpg', mark: 'TIER 0', description: '《黑暗世界》至高存在本质神性研究档案，梳理名讳、创世、202 项权能、诸界谱系与逐项校勘。', tags: ['世界观档案', '考据', 'DS 4.1 Max'] },
    { id: 'tideline-archviz-ds41', title: '潮汐之间 · Tideline 3D 建筑短片', category: 'moving-image', categoryName: '实时影像', cover: 'tideline-archviz-ds41/preview.jpg', mark: 'ARCH', description: '实时渲染的滨海建筑生长动画与材质构造研究，呈现光影随时间推移的建筑影像。', tags: ['Three.js', '建筑影像', 'DS 4.1 Max'] },
    { id: 'counterplay-game-theory-ds41', title: '逆势 · 多局博弈推演室', category: 'archives', categoryName: '档案设定', cover: 'counterplay-game-theory-ds41/preview.jpg', mark: 'GAME', description: '聚焦“能否以一手同时引爆并逆转既有败局”的交互式战略备忘录，拆解多主体博弈与局面重组。', tags: ['博弈推演', '交互分析', 'DS 4.1 Max'] },
    { id: 'tidal-institute-archviz-ds41', title: '潮汐学社 · Atelier Vela 实时建筑影像', category: 'moving-image', categoryName: '实时影像', cover: 'tidal-institute-archviz-ds41/preview.jpg', mark: 'VELA', description: '滨海研究亭的实时三维建筑漫游短片，展现结构生长、材料质感与蓝调时刻的光影巡航。', tags: ['WebGL', '建筑漫游', 'DS 4.1 Max'] },
    { id: 'old-gods-box-reader-ds41', title: '旧神盒世界 · 中文阅读档案', category: 'archives', categoryName: '档案设定', cover: 'old-gods-box-reader-ds41/preview.jpg', mark: 'BOX', description: '《旧神盒世界》全本阅读档案，整理十二阶段索引、概念谱系与双语摘要，探析无限嵌套体系。', tags: ['设定阅读', '概念谱系', 'DS 4.1 Max'] },
    { id: 'box-of-gods-corridor-ds41', title: '神盒世界 · 无尽回廊视觉馆', category: 'interactive', categoryName: '交互装置', cover: 'box-of-gods-corridor-ds41/preview.jpg', mark: 'CORRIDOR', description: '以《旧神盒世界》为蓝本的交互式视觉档案馆，串联十二重阶段、三重要素与越过第一扇门后的层级结构。', tags: ['视觉档案', '交互导航', 'DS 4.1 Max'] },
    { id: 'vladivostok-sandbox-ds41', title: '符拉迪沃斯托克 · 3D 微缩城市沙盘', category: 'interactive', categoryName: '交互装置', cover: 'vladivostok-sandbox-ds41/preview.jpg', mark: '3D', description: '实时 WebGL 微缩城市漫游沙盘，沿金角湾、鹰巢山缆车、火车站、灯塔与俄罗斯岛大桥巡航并查阅地标档案。', tags: ['WebGL', '城市沙盘', 'DS 4.1 Max'] },
    { id: 'sin-world-dossier-reader-ds41', title: '罪恶世界 · 第八瓶水（渡州卷宗阅读版）', category: 'archives', categoryName: '档案设定', cover: 'sin-world-dossier-reader-ds41/preview.jpg', mark: 'VOL.1', description: '长篇悬疑推理《罪恶世界·第八瓶水》电子案卷阅读版，完整收录正文并配套物证、人物与时间线档案。', tags: ['电子案卷', '推理阅读', 'DS 4.1 Max'] },
    { id: 'sin-world-detective-ds41', title: '第八瓶水 · 渡州卷宗推理游戏', category: 'games', categoryName: '游戏原型', cover: 'sin-world-detective-ds41/preview.jpg', mark: 'CASE', description: '卷宗式推理交互叙事：从 2016 年蕴德中学操场售货机吐出的八瓶水出发，调阅物证、连结线索并结案。', tags: ['卷宗推理', '交互叙事', 'DS 4.1 Max'] },
    { id: 'garden-dossier-ds41', title: '花园档案 · THE GARDEN DOSSIER', category: 'archives', categoryName: '档案设定', cover: 'garden-dossier-ds41/preview.jpg', mark: 'GARDEN', description: '《花园》系列设定档案站，汇总人物卷宗、超验层级测绘图、概念校勘与可交互的无穷证明工具。', tags: ['设定档案', '层级测绘', 'DS 4.1 Max'] },
    { id: 'american-ghost-pitch-ds41', title: '留美怪谈 · 2 季 16 集影视化企划书', category: 'archives', categoryName: '档案设定', cover: 'american-ghost-pitch-ds41/preview.jpg', mark: 'PITCH', description: '基于《留美怪谈之驱魔人手记Ⅰ》改编的影视制片企划书，涵盖全口径成本模型、9240 个视效分解与分集排期。', tags: ['影视企划', '成本模型', 'DS 4.1 Max'] },
    { id: 'dragon-seal-codex-ds41', title: '龙符 · 天宪考世界观与战力库', category: 'archives', categoryName: '档案设定', cover: 'dragon-seal-codex-ds41/preview.jpg', mark: 'CODEX', description: '梦入神机《龙符》独立考据数据库，系统检索三十六变、不朽层级与法宝体系，并逐条标注证据可信度。', tags: ['战力考据', '数据库', 'DS 4.1 Max'] },
    { id: 'babylon-drawn-live-fable51', title: '巴比伦 · 纸上实时绘制重建', category: 'moving-image', categoryName: '实时影像', cover: 'babylon-drawn-live-fable51/preview.jpg', mark: 'INK', description: '浏览器现场作画短片：从铅笔起稿、水彩铺色到线条刻画实时重建巴比伦古城，配乐由代码同步合成。', tags: ['Canvas 绘画', '实时音频', 'Fable 5.1'] },
    { id: 'clawd-voxel-adventure-fable51', title: 'Clawd · 体素四界穿越动画', category: 'moving-image', categoryName: '实时影像', cover: 'clawd-voxel-adventure-fable51/preview.jpg', mark: 'VOXEL', description: '体素风格的实时 3D 动画短片，跟随像素角色 Clawd 从终端世界出发，穿越自然林地、深海与云端苍穹。', tags: ['3D 动画', '体素风格', 'Fable 5.1'] },
    { id: 'twin-towers-particles-fable51', title: '双子塔 · 粒子插画昼夜沙盒', category: 'interactive', categoryName: '交互装置', cover: 'twin-towers-particles-fable51/preview.jpg', mark: 'DAY/NIGHT', description: '粒子点阵构成的立体双子塔昼夜沙盒，支持在黎明、正午、黄昏与星夜光影之间自由切换与视角巡航。', tags: ['粒子着色器', '昼夜沙盒', 'Fable 5.1'] },
    { id: 'aquifer-lung-fable51', title: '息泉 · THE AQUIFER LUNG 实时造物', category: 'interactive', categoryName: '交互装置', cover: 'aquifer-lung-fable51/preview.jpg', mark: '3D', description: '盐沼荒漠中一座由陶瓷与青铜构筑的冷凝呼吸引擎，全程序化实时 3D 场景与物理光影可自由探索。', tags: ['Three.js', '程序化世界', 'Fable 5.1'] },
    { id: 'sin-world-ebook-fable51', title: '罪恶世界 · 第八瓶水卷宗书', category: 'archives', categoryName: '档案设定', cover: 'sin-world-ebook-fable51/preview.jpg', mark: 'BOOK', description: '《罪恶世界·第一卷·第八瓶水》卷宗式电子读本，以档案阅览界面呈现全本长篇悬疑推理文本。', tags: ['电子书', '悬疑推理', 'Fable 5.1'] },
    { id: 'summoner-memo-fable51', title: '召唤者备忘录 · 现实召唤约束推演', category: 'archives', categoryName: '档案设定', cover: 'summoner-memo-fable51/preview.jpg', mark: 'MEMO', description: '基于《诡秘地海》高维存在特征抽取的策略推演备忘录：探讨现实世界主动召唤的边界与博弈方案。', tags: ['推演备忘录', '设定分析', 'Fable 5.1'] },
    { id: 'ink-pagoda-brush-fable51', title: '墨塔 · 水墨塔标一笔一画运笔演示', category: 'experiments', categoryName: '视觉实验', cover: 'ink-pagoda-brush-fable51/preview.jpg', mark: '墨', description: '程序化毛笔实时运笔实验：逐笔重现双环圆相、五层重檐宝塔、松石云浪、飞鸟泼墨与朱文钤印。', tags: ['水墨笔刷', 'Canvas', 'Fable 5.1'] },
    { id: 'copper-coffin-vs-futan-fable51', title: '三世铜棺之主 × 弗坦 · 跨作品战力推演', category: 'archives', categoryName: '档案设定', cover: 'copper-coffin-vs-futan-fable51/preview.jpg', mark: 'VS', description: '基于衡天多维战力量级体系第五版，对三世铜棺之主与《诡秘地海》弗坦展开逐字引文核对的跨作品推演。', tags: ['战力推演', '逐字校勘', 'Fable 5.1'] },
    { id: 'seasonal-mood-report-fable51', title: '四月与十月下旬 · 季节低落与脑雾研究报告', category: 'archives', categoryName: '档案设定', cover: 'seasonal-mood-report-fable51/preview.jpg', mark: 'REPORT', description: '关于季节锁定情绪波动、嗅觉记忆、过敏性鼻炎与脑雾机制的结构化研究报告与检索笔记。', tags: ['研究报告', '长文排版', 'Fable 5.1'] },
    { id: 'pelican-bicycle-3d-fable51', title: '3D 鹈鹕骑自行车 · 海岸线实时场景', category: 'moving-image', categoryName: '实时影像', cover: 'pelican-bicycle-3d-fable51/preview.jpg', mark: '3D', description: '用实时 3D 重建经典的“鹈鹕骑自行车”测试题：程序化鹈鹕、逆向动力学蹬踏与金色海岸线漫游。', tags: ['Three.js', 'IK 动画', 'Fable 5.1'] },
    { id: 'white-light-atlas-gemini4', title: '白光 · 超限宇宙三维视觉地图', category: 'interactive', categoryName: '交互装置', cover: 'white-light-atlas-gemini4/preview.jpg', mark: '∞', description: '基于鲁迪·拉克科幻名作《白光》打造的 Cimön 超限宇宙 3D 交互图谱，串联章节漫游与地标层级。', tags: ['3D 星图', '科幻设定', 'Gemini 4'] },
    { id: 'fortstrike-royale-gemini4', title: 'FORTSTRIKE · 3D 战术大逃杀原型', category: 'games', categoryName: '游戏原型', cover: 'fortstrike-royale-gemini4/preview.jpg', mark: 'BR', description: '浏览器可玩的 3D 第三人称战术大逃杀原型，包含缩圈风暴、建筑掩体地形、拾取装备与 AI 对战。', tags: ['3D 射击', '大逃杀', 'Gemini 4'] },
    { id: 'ims-handbook-gpt6', title: 'IMS 机构基础手册 · 组织规范总览', category: 'archives', categoryName: '档案设定', cover: 'ims-handbook-gpt6/preview.jpg', mark: 'IMS', description: '虚构研究机构 IMS 的通用内部基础手册，涵盖 11 章职责权限、编号规则、总部设施与单文件离线导出。', tags: ['机构档案', '全文检索', 'GPT-6'] },
    { id: 'ai-cube-symbiosis-gpt6', title: '六面共生 · 3D AI 魔方微世界', category: 'interactive', categoryName: '交互装置', cover: 'ai-cube-symbiosis-gpt6/preview.jpg', mark: 'CUBE', description: '六大 AI 家族各据一方的实时 3D 魔方，转动任意一层即可令能力重新耦合、六座小世界同步演化。', tags: ['WebGL', '3D 魔方', 'GPT-6'] },
    { id: 'gods-box-archive-gpt6', title: '神盒世界 · 无尽视觉设定档案', category: 'archives', categoryName: '档案设定', cover: 'gods-box-archive-gpt6/preview.jpg', mark: 'ARCHIVE', description: '基于《旧神盒世界》文本演绎的视觉化设定馆，收录引路人、余烬、白昼、零页等角色与原典全文。', tags: ['视觉档案', '世界观', 'GPT-6'] },
    { id: 'aetherium-wallpapers-grok46', title: '澄境 AETHERIUM · 实时互动活壁长廊', category: 'interactive', categoryName: '交互装置', cover: 'aetherium-wallpapers-grok46/preview.jpg', mark: 'WALL', description: '多主题实时着色器动态壁纸长廊，支持自由切换时空场景、虚拟摇杆交互与全屏沉浸展示。', tags: ['WebGL', '动态壁纸', 'Grok 4.6'] },
    { id: 'pip-multi-style-film-grok47', title: 'Pip · 小机器人跨画风程序动画', category: 'moving-image', categoryName: '实时影像', cover: 'pip-multi-style-film-grok47/preview.jpg', mark: 'PIP', description: '原创小机器人 Pip 的程序化短片，跟随长椅旅途依次穿行于手绘动画、黏土、中世纪、积木与水彩等画风世界。', tags: ['混合画风', '程序短片', 'Grok 4.7'] },
    { id: 'thirty-six-heavens-kalmia', title: '三十六重天 · 道教诸天垂直朝礼', category: 'interactive', categoryName: '交互装置', cover: 'thirty-six-heavens-kalmia/preview.jpg', mark: '36天', description: '沿道教宇宙观自下而上攀登三十六重天：历欲界六天、色界十八天、无色界四天、四梵天至三清大罗天。', tags: ['道教宇宙观', '纵向交互', 'Kalmia'] },
    { id: 'neon-requiem-2077-gemini', title: '霓虹安魂曲 · 夜之城战术射击', category: 'games', categoryName: '游戏原型', cover: 'neon-requiem-2077-gemini/preview.jpg', mark: '2077', description: '赛博朋克题材俯视角/战术射击游戏原型，集成斯安威斯坦时空减速、快速破解与义体改装玩法。', tags: ['动作射击', '赛博朋克', 'Gemini 3.8'] },
    { id: 'ims-supernatural-kalmia', title: 'IMS 超自然监测学会 · 终端档案', category: 'archives', categoryName: '档案设定', cover: 'ims-supernatural-kalmia/preview.jpg', mark: 'IMS', description: '监测终端风格的超自然监测学会通用设定档案，包含章程沿革、分级体系、编号规则与一键打包导出。', tags: ['监测终端', '设定档案', 'Kalmia'] },
    { id: 'ps5-pro-3d-spot-opus55', title: 'PS5 Pro · 实时 3D 产品发布影片', category: 'moving-image', categoryName: '实时影像', cover: 'ps5-pro-3d-spot-opus55/preview.jpg', mark: '3D', description: '全程由浏览器实时渲染的 3D 产品展示短片：主机部件精密组装、DualSense 手柄滑入与光影开机。', tags: ['Three.js', '产品影片', 'Opus 5.5'] },
    { id: 'delusion-sequence-liquid-glass', title: '妄想序列 · 液态玻璃观测档案', category: 'experiments', categoryName: '视觉实验', cover: 'delusion-sequence-liquid-glass/preview.jpg', mark: 'GLASS', description: '采用 Apple Liquid Glass 质感打造的高维设定观测站，呈现折射、色散与动态光源交互。', tags: ['Liquid Glass', '光学折射', 'Opus 5.5'] },
    { id: 'heatwave-outlaw-moto-opus55', title: 'HEATWAVE · 单指摩托警匪追逐', category: 'games', categoryName: '游戏原型', cover: 'heatwave-outlaw-moto-opus55/preview.jpg', mark: 'MOTO', description: '竖屏街机摩托逃亡游戏：无法直接攻击，只能灵巧走位诱导追兵撞上岩石、爆炸桶与彼此。', tags: ['街机追逐', '竖屏游戏', 'Opus 5.5'] },
    { id: 'endless-traveler-sandbox-opus55', title: '神盒 · 无尽旅者 2.5D 探索沙盘', category: 'games', categoryName: '游戏原型', cover: 'endless-traveler-sandbox-opus55/preview.jpg', mark: '2.5D', description: '改编自《神盒世界》的 2.5D 多重沙盒半开放探索游戏，在层层相嵌的异界之间漫游交互。', tags: ['2.5D 探索', '沙盒游戏', 'Opus 5.5'] },
    { id: 'vesper-twilight-basin-opus55', title: 'VESPER · 暮光之种异星粒子盆地', category: 'experiments', categoryName: '视觉实验', cover: 'vesper-twilight-basin-opus55/preview.jpg', mark: 'PARTICLE', description: '纯代码生成的双星落日异星生态盆地，由程序化晶树、发光菌丝、天鳐与实时孢子粒子流构成。', tags: ['粒子系统', '异星生态', 'Opus 5.5'] },
    { id: 'zizaitian-horned-beast-opus55', title: '自在天 · 犄角生物衡天定级条目', category: 'archives', categoryName: '档案设定', cover: 'zizaitian-horned-beast-opus55/preview.jpg', mark: '定级', description: '《自在天》全员战力与犄角生物衡天⊙定级档案，梳理层级依据、保底评定与完整 Markdown 报告下载。', tags: ['衡天定级', '战力条目', 'Opus 5.5'] },
    { id: 'pelican-history-opus55', title: '鹈鹕测试 · 二十时代画风穿越短片', category: 'moving-image', categoryName: '实时影像', cover: 'pelican-history-opus55/preview.jpg', mark: '2:17', description: '2 分 17 秒代码实时动画：一只骑车鹈鹕沿着贯穿全片的道路穿过 20 个时代与画风画框，配乐全实时合成。', tags: ['20 种画风', '代码动画', 'Opus 5.5'] },
    { id: 'ai-cube-worlds-opus55', title: '六面 · 五十四格 AI 魔方（Opus 版）', category: 'interactive', categoryName: '交互装置', cover: 'ai-cube-worlds-opus55/preview.jpg', mark: 'CUBE', description: '由六大 AI 家族构成的面体魔方生态，54 个动态能力格驱动外侧六座小世界的居民迁徙与混血演化。', tags: ['3D 魔方', '生态演化', 'Opus 5.5'] },
    { id: 'little-wheels-evolution-opus55', title: 'Little Wheels · 汽车百年演进动画', category: 'moving-image', categoryName: '实时影像', cover: 'little-wheels-evolution-opus55/preview.jpg', mark: '1769', description: '从 1769 年蒸汽三轮车驶向未来流线车型的程序化实时动画短片，带时间轴交互与自编配乐。', tags: ['程序动画', '历史演进', 'Opus 5.5'] },
    { id: 'gods-box-alchemy-opus55', title: '神盒世界 · 无尽概念连结合成沙盘', category: 'games', categoryName: '游戏原型', cover: 'gods-box-alchemy-opus55/preview.jpg', mark: 'ALCHEMY', description: '围绕《神盒世界》概念打造的合成推演沙盘：拖拽组合基础元素，解锁跨纪元概念图谱与星图连线。', tags: ['概念合成', '星图收集', 'Opus 5.5'] },
    { id: 'ai-cube-worlds-qwen38', title: '六面 · 五十四格 AI 魔方（Opus × Qwen 版）', category: 'interactive', categoryName: '交互装置', cover: 'ai-cube-worlds-qwen38/preview.jpg', mark: 'CUBE', description: '同主题魔方生态的联合实验版本，展示六大 AI 模型家族能力矩阵与外围微观世界的联动状态。', tags: ['3D 魔方', '协同实验', 'Qwen 3.8'] },
    { id: 'citrus-jelly-webgpu-opus55', title: 'Citrus / Jelly · 软体橘瓣 WebGPU 实验', category: 'experiments', categoryName: '视觉实验', cover: 'citrus-jelly-webgpu-opus55/preview.jpg', mark: 'WebGPU', description: '实时软体物理材质研究：可抓取、拉扯与弹跳的半月形半透明果冻橘瓣（需浏览器支持 WebGPU）。', tags: ['WebGPU', '软体物理', 'Opus 5.5'] },
    { id: 'gta-neon-nights-spot-opus5', title: 'GTA Online · NEON NIGHTS 25 秒动效宣传片', category: 'moving-image', categoryName: '实时影像', cover: 'gta-neon-nights-spot-opus5/preview.jpg', mark: '25s', description: '25 秒动态设计概念短片，以霓虹城市夜色、节奏转场与矢量动效模拟游戏版本更新预告。', tags: ['Motion Design', '霓虹视觉', 'Opus 5'] },
    { id: 'scp-173-incident-opus', title: 'SCP-173 · 事故 173-B 影像重建', category: 'moving-image', categoryName: '实时影像', cover: 'scp-173-incident-opus/preview.jpg', mark: '173-B', description: 'SCP 基金会经典条目与 173-B 收容事故的浏览器实时动画重建，结合监控视角与档案叙事。', tags: ['档案动画', 'SCP', '实时重建'] },
    { id: 'sin-world-character-bible-sonnet55', title: '罪恶世界 · 人物与世界观设定全书', category: 'archives', categoryName: '档案设定', cover: 'sin-world-character-bible-sonnet55/preview.jpg', mark: 'BIBLE', description: '《罪恶世界》系列核心人设与续写基线设定集，覆盖第一卷梗概、龙环巷 107 号与全部主要人物档案。', tags: ['人物设定', '世界观', 'Sonnet 5.5'] },
    { id: 'arcana-mujica-tarot-fable51', title: 'Arcana Mujica · 五人塔罗对应推理', category: 'archives', categoryName: '档案设定', cover: 'arcana-mujica-tarot-fable51/preview.jpg', mark: 'TAROT', description: '从舞台光柱、骑士册封与曲目线索出发，推演 Ave Mujica 成员与大阿卡纳牌阵对应的交互推理站。', tags: ['塔罗推理', '音乐考据', 'Fable 5.1'] },
    { id: 'morningstar-feather-dossier-fable51', title: 'USA-DOD-X-7419 · 晨星残片绝密档案', category: 'archives', categoryName: '档案设定', cover: 'morningstar-feather-dossier-fable51/preview.jpg', mark: 'X-7419', description: '围绕一根“燃烧黑暗的羽毛”展开的交互式绝密收容档案，支持阅览异常性质、收容协议与解密片段。', tags: ['收容档案', '交互文档', 'Fable 5.1'] },
    { id: 'futan-power-scale-gemini4', title: '弗坦（003）量级评定完整报告', category: 'archives', categoryName: '档案设定', cover: 'futan-power-scale-gemini4/preview.jpg', mark: '003', description: '基于衡天多维战力体系第二版，从七大维度对《诡秘地海》弗坦展开拓扑可视化、矛盾审计与证伪检验。', tags: ['战力评定', '多维可视化', 'Gemini 4'] },
    { id: 'pelican-history-gpt6', title: '鹈鹕测试 · 二十风格公路动画（GPT-6 版）', category: 'moving-image', categoryName: '实时影像', cover: 'pelican-history-gpt6/preview.jpg', mark: '137s', description: '137 秒原创程序动画短片：一只鹈鹕骑车沿连续公路穿过二十种艺术流派，展现不同时代视觉语言。', tags: ['20 种画风', '程序短片', 'GPT-6'] },
    { id: 'ave-mujica-staging-tarot-gpt61', title: 'Ave Mujica · 舞台站位与塔罗序数考', category: 'archives', categoryName: '档案设定', cover: 'ave-mujica-staging-tarot-gpt61/preview.jpg', mark: 'STAGE', description: '以五人舞台灯光站位与数字序列为线索，检验塔罗牌假说、区分原作实证与数学外推的考据站点。', tags: ['舞台考据', '塔罗分析', 'GPT-6.1'] },
    { id: 'patriotism-cognition-paper', title: '政治归属偏差与认知压缩 · 理论论文页', category: 'archives', categoryName: '档案设定', cover: 'patriotism-cognition-paper/preview.jpg', mark: 'PAPER', description: '按国际期刊体例排版的学术论证交互页，含中英摘要、三幅交互图表、三线表及纸本/夜读双主题。', tags: ['论文排版', '交互图表', 'Grok × Sonnet'] },
    { id: 'storm-royale-muse', title: 'Storm Royale · 低多边形战术吃鸡', category: 'games', categoryName: '游戏原型', cover: 'storm-royale-muse/preview.jpg', mark: 'ROYALE', description: '含地形高度场、掩体建造、稀有度武器掉落与动态音效的浏览器实时 3D 大逃杀游戏原型。', tags: ['3D 射击', '建造战斗', 'Muse Spark'] },
    { id: 'zizaitian-island-beast-muse', title: '四足踏岛生物（《自在天》）衡天定级', category: 'archives', categoryName: '档案设定', cover: 'zizaitian-island-beast-muse/preview.jpg', mark: '定级', description: '逐一结算《自在天》全篇登场对象并给出主档定级结论的考据条目页，支持导出 Markdown 报告。', tags: ['衡天定级', '报告导出', 'Muse Wonder'] },
    { id: 'zangtianshang-atlas-opus55', title: '葬天殇 · 十一重界域泥金舆图（Opus 5.5 版）', category: 'interactive', categoryName: '交互装置', cover: 'zangtianshang-atlas-opus55/preview.jpg', mark: '舆图', description: '泥金磁青风格的嵌套界域交互舆图，从诸天到远安村十一重界域层层相嵌，点选即可逐级深入探索。', tags: ['交互舆图', '东方美学', 'Opus 5.5'] },
    { id: 'wandao-guixu-opus55', title: '万道归墟 · 修真世界观设定集', category: 'archives', categoryName: '档案设定', cover: 'wandao-guixu-opus55/preview.jpg', mark: '设定集', description: '《万道归墟》静态设定全库，收录修炼系统法则、人物境界、世界层界、终焉纪势力与全书大纲。', tags: ['世界观设定', 'Three.js', 'Opus 5.5'] },
    { id: 'lan-arc01-handheld-film', title: 'LÁN ARC-01 · 掌上游戏控制概念短片', category: 'moving-image', categoryName: '实时影像', cover: 'lan-arc01-handheld-film/preview.jpg', mark: '1 MIN', description: '一分钟三渲二单镜头概念影片，以掌机控制系统视角演绎科幻装置与镜头调度。', tags: ['三渲二', '单镜头', '概念短片'] },
    { id: 'pit-stop-f1-film-sonnet55', title: 'PIT STOP · 30 秒 F1 进站换胎实时影片', category: 'moving-image', categoryName: '实时影像', cover: 'pit-stop-f1-film-sonnet55/preview.jpg', mark: '30s', description: '程序化生成音频与多机位镜头切换的 30 秒 F1 进站实时动画短片，精准刻画高速换胎流程。', tags: ['F1 赛车', '程序短片', 'Sonnet 5.5'] },
    { id: 'hatch-human-origins-sonnet55', title: 'Hatch · 从初火到人类的演化诗篇', category: 'moving-image', categoryName: '实时影像', cover: 'hatch-human-origins-sonnet55/preview.jpg', mark: 'HATCH', description: '手绘质感与实时配乐交融的演化动画短片，讲述从最初火花到人类诞生的漫长旅途。', tags: ['手绘动画', '演化叙事', 'Sonnet 5.5'] },
    { id: 'albedo-jcoa044-dossier', title: '昼羽 ALBEDO · JCOA-044 光学异常卷宗', category: 'archives', categoryName: '档案设定', cover: 'albedo-jcoa044-dossier/preview.jpg', mark: 'JCOA', description: '联合光学异常委员会内部卷宗：记录反向暗室、黑暗燃料与一根白色飞羽的异常观测记录。', tags: ['光学异常', '档案卷宗', '联合协作'] },
    { id: 'longming-fr0007-ims-fable5', title: 'FR-O-0007 长明 · 单体生物样本记录', category: 'archives', categoryName: '档案设定', cover: 'longming-fr0007-ims-fable5/preview.jpg', mark: 'R2/L2', description: 'IMS 项目档案 FR-O-0007，以保密分级界面记录「长明」羽状单体生物样本的收容与观测细节。', tags: ['IMS 档案', '异常样本', 'Fable 5'] },
    { id: 'ping-pong-apex-55', title: '乒乓巅峰 · 第一人称旋转物理乒乓球', category: 'games', categoryName: '游戏原型', cover: 'ping-pong-apex-55/preview.jpg', mark: 'APEX', description: '配备真实球旋物理引擎的第一人称桌面乒乓球对战游戏，支持搓球、拉弧圈与节奏对抗。', tags: ['体育竞技', '物理引擎', '3D 游戏'] },
    { id: 'aeria-sky-farm-sandbox', title: '云垦 AERIA · 云海浮岛四季农场', category: 'interactive', categoryName: '交互装置', cover: 'aeria-sky-farm-sandbox/preview.jpg', mark: 'AERIA', description: '悬于云海之上的自循环农业浮岛 3D 沙盒，可自由漫游梯田、果园、温室、风车与云瀑并观察四季更迭。', tags: ['Three.js', '浮岛生态', '四季流转'] },
    { id: 'terra-satellite-globe', title: '地球仪 TERRA · 实时日照卫星与古典球仪', category: 'interactive', categoryName: '交互装置', cover: 'terra-satellite-globe/preview.jpg', mark: 'TERRA', description: '高精度三维地球仪，可在实时日照 NASA 卫星影像、物理大气层与黄铜胡桃木古典图书馆地球仪间切换。', tags: ['WebGL', '卫星影像', '双模式'] },
    { id: 'the-bund-particle-shader', title: '外滩微粒浮光 · 粒子光影三维沙盒', category: 'experiments', categoryName: '视觉实验', cover: 'the-bund-particle-shader/preview.jpg', mark: 'BUND', description: '由数十万发光微粒构建的上海外滩与陆家嘴天际线 3D 沙盒，随昼夜时段流转呈现流动光影。', tags: ['粒子着色器', '上海外滩', 'WebGL'] },
    { id: 'tadpoles-cel-shaded-film', title: '小蝌蚪找妈妈 · 一镜到底三渲二动画', category: 'moving-image', categoryName: '实时影像', cover: 'tadpoles-cel-shaded-film/preview.jpg', mark: '水墨', description: '致敬经典水墨童话的一分钟实时三渲二短片，以流畅的一镜到底镜头在浏览器中即时演出。', tags: ['三渲二', '水墨动画', '一镜到底'] },
    { id: 'sin-world-ch1-exhibit', title: '第八瓶水 · 第一章现场物证展陈', category: 'archives', categoryName: '档案设定', cover: 'sin-world-ch1-exhibit/preview.jpg', mark: 'EXHIBIT', description: '移动优先的小说档案展陈站，聚焦蕴德中学操场现场、时间线、人物关系与关键物证索引。', tags: ['展陈设计', '物证索引', '移动优先'] },
    { id: 'infinite-zoom-vintage-collage', title: 'Infinite Zoom · 复古拼贴无限穿越短片', category: 'moving-image', categoryName: '实时影像', cover: 'infinite-zoom-vintage-collage/preview.jpg', mark: '20s', description: '20 秒循环的复古黑白剪纸与褪色旅行照片无限缩放穿越动画，再现 After Effects 式空间叠化。', tags: ['视觉拼贴', '无限缩放', '循环动画'] },
    { id: 'longhuan-lane-107-restoration', title: '龙环巷 107 号 · 手稿平面与 3D 复原', category: 'interactive', categoryName: '交互装置', cover: 'longhuan-lane-107-restoration/preview.jpg', mark: '107号', description: '将两页手绘笔记本户型草图逐线复原为可交互的精确二维施工平面图与实时三维空间模型。', tags: ['建筑复原', '2D/3D 联动', '交互模型'] },
  ];

  // Single-file works are kept together in standalone/.
  const standaloneExhibits = [
    { file: 'gpt-6-sol-max鹈鹕自行车我就是.html', title: 'The Pelican & the Infinite', category: 'moving-image', categoryName: '实时影像', cover: 'standalone/previews/pelican-infinite.jpg', art: 'video', mark: 'FABLE', description: '一只鹈鹕与无穷的动画寓言。', tags: ['动画', '寓言', '单文件'] },
    { file: 'match_p5brush.html', title: '火柴 · p5.brush 三秒测试', category: 'experiments', categoryName: '视觉实验', cover: 'standalone/previews/match-p5brush.jpg', art: 'type', mark: 'p5', description: '用 p5.brush 画一根火柴的三秒实验。', tags: ['p5.js', '笔刷', '三秒'] },
    { file: 'opus5.5high一纸为证.html', title: '一纸为证？', category: 'experiments', categoryName: '视觉实验', cover: 'standalone/previews/yizhi-weizheng.jpg', art: 'type', mark: '证', description: '以一份文书为主题的视觉实验。', tags: ['视觉', '文书', '单文件'] },
    { file: 'opus5.5午前二時の留守電_手書きPV.html', title: '午前二時の留守電 — 手書きPV', category: 'moving-image', categoryName: '实时影像', cover: 'standalone/previews/gozen-niji-pv.jpg', art: 'video', mark: 'PV', description: '凌晨两点的留言电话：手绘风格 PV。', tags: ['手绘', 'PV', '音乐影像'] },
    { file: 'opus5.5天尊无名.html', title: '天尊无名', category: 'experiments', categoryName: '视觉实验', cover: 'standalone/previews/tianzun-wuming.jpg', art: 'type', mark: '無', description: '无名天尊主题的视觉作品。', tags: ['视觉', '东方', '单文件'] },
    { file: 'opus55_intro.html', title: 'Opus 5.5 · 一笔', category: 'moving-image', categoryName: '实时影像', cover: 'standalone/previews/opus55-intro.jpg', art: 'video', mark: '一笔', description: '一笔写成的 Opus 5.5 介绍动画。', tags: ['介绍', '动画', '单文件'] },
    { file: 'pelican-bike.html', title: '顺风骑行 · 鹈鹕的海岸线', category: 'moving-image', categoryName: '实时影像', cover: 'standalone/previews/pelican-bike.jpg', art: 'video', mark: '海岸', description: '鹈鹕沿着海岸线顺风骑行的轻快动画。', tags: ['动画', '海岸', '单文件'] },
    { file: 'sonnect5.5甲骨文视频会卡死.html', title: '甲骨文 · 刻在骨头上的文字', category: 'moving-image', categoryName: '实时影像', cover: 'standalone/previews/jiaguwen.jpg', art: 'video', mark: '甲骨', description: '把甲骨文刻进骨头里的影像短片。', tags: ['甲骨文', '影像', '文字'] },
    { file: 'sonnet5high做的Claude-Opus-5.5-intro.html', title: 'Claude Opus 5.5 · 50 秒介绍', category: 'moving-image', categoryName: '实时影像', cover: 'standalone/previews/claude-opus-50s.jpg', art: 'video', mark: '50s', description: '五十秒讲完的 Opus 5.5 介绍。', tags: ['介绍', '50 秒', '动画'] },
    { file: '葬天殇·界域全图.html', title: '葬天殇 · 界域全图', category: 'experiments', categoryName: '视觉实验', cover: 'standalone/previews/zangtianshang-map.jpg', art: 'type', mark: '界域', description: '葬天殇世界观的界域全图。', tags: ['世界观', '地图', '单文件'] },
    { file: '道家三十六天-v5.html', title: '道家三十六天 · 大罗天', category: 'experiments', categoryName: '视觉实验', cover: 'standalone/previews/daojia-36-heavens.jpg', art: 'type', mark: '三十六天', description: '道家三十六天的宇宙图景。', tags: ['道家', '宇宙观', '单文件'] },
  ].map(item => ({ ...item, standalone: true }));

  const exhibits = [...projects, ...standaloneExhibits];

  const categories = [
    { id: 'all', label: '全部展品' },
    { id: 'interactive', label: '交互装置' },
    { id: 'moving-image', label: '实时影像' },
    { id: 'experiments', label: '视觉实验' },
    { id: 'games', label: '游戏原型' },
    { id: 'archives', label: '档案设定' },
    { id: 'tools', label: '创作工具' },
  ];
  const grid = document.getElementById('collection-grid');
  const filtersEl = document.getElementById('filters');
  const resultCount = document.getElementById('result-count');
  const search = document.getElementById('search');
  const empty = document.getElementById('empty-state');
  const filter = { category: 'all', query: '' };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function exhibitUrl(exhibit) {
    return exhibit.standalone ? `./standalone/${encodeURIComponent(exhibit.file)}` : `./${exhibit.id}/index.html`;
  }

  function makeCard(exhibit, index) {
    const card = element('article', 'exhibit-card');
    card.style.setProperty('--i', index);
    const cover = element('a', 'cover');
    const url = exhibitUrl(exhibit);
    cover.href = url;
    cover.setAttribute('aria-label', `打开：${exhibit.title}`);
    const indexMark = element('span', 'cover-index', `EXHIBIT ${String(index + 1).padStart(2, '0')}`);
    cover.append(indexMark);
    if (exhibit.cover) {
      const img = element('img');
      img.src = `./${exhibit.cover}`;
      img.alt = `${exhibit.title} 预览图`;
      img.loading = index < 6 ? 'eager' : 'lazy';
      img.decoding = 'async';
      if (exhibit.coverPos) img.style.objectPosition = exhibit.coverPos;
      cover.append(img);
    } else {
      const art = element('div', 'cover-placeholder');
      art.dataset.art = exhibit.art || 'video';
      art.append(element('span', 'shape-label', exhibit.categoryName.toUpperCase()));
      cover.append(art);
    }
    cover.append(element('span', 'cover-mark', exhibit.mark));

    const body = element('div', 'card-body');
    const meta = element('div', 'card-meta');
    const badges = element('div', 'meta-badges');
    badges.append(element('span', 'category-label', exhibit.categoryName));
    badges.append(element('span', 'kind-label', exhibit.standalone ? '单文件' : '独立项目'));
    meta.append(badges, element('span', '', `NO. ${String(index + 1).padStart(2, '0')}`));

    const heading = element('h3', 'card-title');
    const headingLink = element('a', '', exhibit.title);
    headingLink.href = url;
    heading.append(headingLink);
    const desc = element('p', 'card-desc', exhibit.description);
    const tags = element('div', 'tag-row');
    exhibit.tags.forEach(tag => tags.append(element('span', 'tech-tag', tag)));

    const actions = element('div', 'card-actions');
    const open = element('a', 'full-link', '进入作品 ↗');
    open.href = url;
    const hint = element('span', 'card-format-hint', exhibit.standalone ? 'HTML' : 'APP');
    actions.append(open, hint);

    body.append(meta, heading, desc, tags, actions);
    card.append(cover, body);
    card.dataset.category = exhibit.category;
    card.dataset.search = `${exhibit.title} ${exhibit.description} ${exhibit.categoryName} ${exhibit.tags.join(' ')}`.toLowerCase();
    return card;
  }

  const cards = exhibits.map(makeCard);
  cards.forEach(card => grid.append(card));

  function renderFilters() {
    filtersEl.replaceChildren();
    categories.forEach(category => {
      const button = element('button', 'filter-btn', category.label);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(filter.category === category.id));
      button.addEventListener('click', () => {
        filter.category = category.id;
        renderFilters();
        applyFilter();
      });
      filtersEl.append(button);
    });
  }

  function applyFilter() {
    const query = filter.query.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matchesCategory = filter.category === 'all' || card.dataset.category === filter.category;
      const matchesQuery = !query || card.dataset.search.includes(query);
      card.hidden = !(matchesCategory && matchesQuery);
      if (!card.hidden) visible++;
    });
    if (resultCount) resultCount.textContent = `${visible} / ${cards.length}`;
    empty.hidden = visible !== 0;
  }

  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      search.focus();
    }
  });
  search.addEventListener('input', () => {
    filter.query = search.value;
    applyFilter();
  });
  renderFilters();
  applyFilter();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js', { scope: './' }).catch(() => {}));
  }
})();
