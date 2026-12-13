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
    { id: 'cangwu-stock-exchange-ds41', title: '苍梧 · 模拟股票交易台', category: 'games', categoryName: '游戏原型', cover: 'cangwu-stock-exchange-ds41/preview.jpg', mark: 'A股', description: '完整还原 A 股交易规则的模拟股票交易游戏：支持 T+1、涨跌停、真实费率、限价委托与每日结算。', tags: ['模拟交易', '策略游戏', 'DS 4.1'] },
    { id: 'villa-sereno-3d-blueprint-gemini4', title: 'VILLA SERENO · 澄境现代悬挑别墅 3D 演进', category: 'moving-image', categoryName: '实时影像', cover: 'villa-sereno-3d-blueprint-gemini4/preview.jpg', mark: 'CAD→3D', description: '从 2D 施工蓝图实时演进至高精度 3D 室内外建筑空间，涵盖分幕时间轴与多层构造拆解。', tags: ['建筑动画', 'CAD/3D', 'Gemini 4'] },
    { id: 'mutsumi-birthday-feasibility-gemini4', title: '若叶睦 2027 全球生贺企划 · 可行性精算报告', category: 'archives', categoryName: '档案设定', cover: 'mutsumi-birthday-feasibility-gemini4/preview.jpg', mark: '0114', description: '针对 2027 年若叶睦全球全域 72 小时生贺企划的现实可行性与预算精算尽调卷宗。', tags: ['企划尽调', '精算报告', 'Gemini 4'] },
    { id: 'ancap-nine-theses-trial-glm53', title: '换一个人做 · 九条罪名逐条过堂', category: 'archives', categoryName: '档案设定', cover: 'ancap-nine-theses-trial-glm53/preview.jpg', mark: 'IX', description: '围绕税收、通胀、选举等九条政治命题展开的交互思辨：把国家行为替换为个体行为后逐条过堂检验。', tags: ['逻辑思辨', '长文交互', 'GLM 5.3'] },
    { id: 'ancap-nine-verdicts-audit-glm53', title: '九句判词 · 一份清单的核验报告', category: 'archives', categoryName: '档案设定', cover: 'ancap-nine-verdicts-audit-glm53/preview.jpg', mark: 'AUDIT', description: '对九句政治判词的出处、语境与现实事实进行逐项溯源核验的专题档案报告。', tags: ['事实核查', '政治哲学', 'GLM 5.3'] },
    { id: 'nexus-lab-genesis-ai-gpt62', title: 'Nexus Lab · 创世计划极端规模 AI 研究台', category: 'interactive', categoryName: '交互装置', cover: 'nexus-lab-genesis-ai-gpt62/preview.jpg', mark: 'NEXUS', description: '离线优先的中文 AI 工程研究工作台，基于公开资料交互推演极限规模多模态 AI 的参数、成本与周期。', tags: ['AI 研究', '参数推演', 'GPT-6.2'] },
    { id: 'sin-world-ch1-kimik3-fable52', title: '罪恶世界 · 第一卷《第八瓶水》定稿卷宗', category: 'archives', categoryName: '档案设定', cover: 'sin-world-ch1-kimik3-fable52/preview.jpg', mark: 'VOL.1', description: '《罪恶世界》第一卷「第八瓶水」重制版创作设定与分章梗概定稿版，全文照录的卷宗式网页。', tags: ['世界观档案', '全文照录', 'Kimi K3 / Fable 5.2'] },
    { id: 'wxtz-jingshou-novel-opus55', title: '经手 · 万象天账外篇小说', category: 'archives', categoryName: '档案设定', cover: 'wxtz-jingshou-novel-opus55/preview.jpg', mark: '外篇', description: '约 9,500 字《万象天账》世界观原创短篇小说：冲销使许留白回到澜京水尺埠，追写一个被亲手抹去的名字。', tags: ['原创小说', '万象天账', 'Opus 5.5'] },
    { id: 'delusion-sequence-outline-opus55', title: '妄想序列 · 重述大纲与伏笔账本', category: 'archives', categoryName: '档案设定', cover: 'delusion-sequence-outline-opus55/preview.jpg', mark: 'OUTLINE', description: '《妄想序列》重述版全书架构档案，完整整理总纲、分章细纲、人物关系、世界规则与伏笔账本。', tags: ['小说大纲', '伏笔账本', 'Opus 5.5'] },
    { id: 'liberty-shizhi-opus55-a', title: '自由不绝对，即绝对不自由 · 适之选集（典藏版）', category: 'archives', categoryName: '档案设定', cover: 'liberty-shizhi-opus55-a/preview.jpg', mark: '适之', description: '适之选集《自由不绝对，即绝对不自由》全文阅读与图解版本，配六幅主题插画呈现社会建构与秩序论证。', tags: ['论说全文', '图解阅读', 'Opus 5.5'] },
    { id: 'blockstrike-voxel-fps-qwen4', title: 'BLOCKSTRIKE · 体素移动射击原型', category: 'games', categoryName: '游戏原型', cover: 'blockstrike-voxel-fps-qwen4/preview.jpg', mark: 'FPS', description: '全程序化生成的浏览器体素第一人称射击原型，支持触控与键鼠作战及动态热负载调度。', tags: ['3D 射击', '体素 FPS', 'Qwen 4'] },
    { id: 'baizhiben-1945-worldline-fable51', title: '白紙本 · 1945 延安世界线小说', category: 'archives', categoryName: '档案设定', cover: 'baizhiben-1945-worldline-fable51/preview.jpg', mark: '1945', description: '架空世界线长篇小说阅读站：1945 年 8 月 15 日延安枣园桌案上出现来历不明的《语录集》之后。', tags: ['架空历史', '世界线小说', 'Fable 5.1'] },
    { id: 'ankang-ch1-fable51-gemini4', title: '安康 · 最终答案（第一章：核心原则）', category: 'archives', categoryName: '档案设定', cover: 'ankang-ch1-fable51-gemini4/preview.jpg', mark: 'CH.1', description: '《安康——最终答案》第一章全文阅读页，围绕个体主权、互不侵犯与契约互助展开公理推演。', tags: ['社会哲学', '全文阅读', 'Fable 5.1 / Gemini 4'] },
    { id: 'kanyu-baishenlu-character-fable51', title: '阚予 · 白身录（原创角色设定集）', category: 'archives', categoryName: '档案设定', cover: 'kanyu-baishenlu-character-fable51/preview.jpg', mark: '白身', description: '原创角色「阚予」完整设定档案，收录名籍、籍天、脉络、六不、七种形态、器物、律八式与人物关系。', tags: ['角色设定', '能力体系', 'Fable 5.1'] },
    { id: 'bangdream-archive-promo-fable51', title: 'MyGO!!!!! × Ave Mujica 资料库 · 78 秒实时宣传片', category: 'moving-image', categoryName: '实时影像', cover: 'bangdream-archive-promo-fable51/preview.jpg', mark: '78s', description: '为邦多利资料库打造的 78 秒浏览器实时宣传片：Canvas/WebGL 视觉演出搭配原创程序化器乐配乐。', tags: ['实时宣传片', 'WebGL', 'Fable 5.1'] },
    { id: 'wuguang-notes-fable52', title: '认账，但不认罪 · 《无光明昼》读稿札记', category: 'archives', categoryName: '档案设定', cover: 'wuguang-notes-fable52/preview.jpg', mark: '札记', description: '《无光明昼》长文读稿札记，涵盖功过格总评、六个鬼字号人物、帝君分析、人物原型对照与待补清单。', tags: ['读稿札记', '文本分析', 'Fable 5.2'] },
    { id: 'oracle-ai-scaling-memo-fable52', title: '力大砖飞能飞多远 · 全量语料大模型研究备忘', category: 'archives', categoryName: '档案设定', cover: 'oracle-ai-scaling-memo-fable52/preview.jpg', mark: 'MEMO', description: '围绕全量语料投喂、1 亿上下文与自迭代闭环的算力成本与参数规模测算，附三档估算公式与 92 条来源。', tags: ['技术备忘', '算力测算', 'Fable 5.2'] },
    { id: 'ankang-ch1-fable52', title: '安康 · 最终答案（第一章全文典藏页）', category: 'archives', categoryName: '档案设定', cover: 'ankang-ch1-fable52/preview.jpg', mark: '原稿', description: '依原稿一字未改呈现《安康——最终答案》第一章三大节全文，聚焦公理、推论与完整论证脉络。', tags: ['全文照录', '公理推演', 'Fable 5.2'] },
    { id: 'dongzhihe-pierteia-novel-fable52', title: '东至河 · 意拟小站世界观短篇', category: 'archives', categoryName: '档案设定', cover: 'dongzhihe-pierteia-novel-fable52/preview.jpg', mark: '短篇', description: '「意拟小站」Pierteia 世界观短篇小说：霁川公国河湾乡社，一张四十八年前的承种契与一条改道的河。', tags: ['同人短篇', '意拟小站', 'Fable 5.2'] },
    { id: 'liberty-shizhi-claude-opus55', title: '自由不绝对，即绝对不自由 · 适之（图解交叉引用版）', category: 'archives', categoryName: '档案设定', cover: 'liberty-shizhi-claude-opus55/preview.jpg', mark: 'INDEX', description: '适之《自由不绝对，即绝对不自由》全文排印版，内嵌概念论证图解、交叉引用索引与主题画板。', tags: ['排印阅读', '交叉引用', 'Opus 5.5'] },
    { id: 'topless-box-duzhou-trilogy-opus55', title: '无顶之盒 · 渡州三部曲创作档案', category: 'archives', categoryName: '档案设定', cover: 'topless-box-duzhou-trilogy-opus55/preview.jpg', mark: '三部曲', description: '将《旧神盒世界》无限嵌套世界观改写为横跨 2016—2028 年的三卷犯罪悬疑小说，含细纲与试写。', tags: ['悬疑重构', '分卷细纲', 'Opus 5.5'] },
    { id: 'coffees-for-two-uikasakiko-opus55', title: '两人份 · 初祥（Ave Mujica 同人短篇）', category: 'archives', categoryName: '档案设定', cover: 'coffees-for-two-uikasakiko-opus55/preview.jpg', mark: '初祥', description: 'Ave Mujica TV 完结后至剧场版前的初祥同人短篇小说网页，以每日冲泡两人份咖啡的细节串联叙事。', tags: ['同人小说', 'Ave Mujica', 'Opus 5.5'] },
    { id: 'mahlo-cardinal-chronicle-opus55', title: '必经之城 · 用文字走到马洛基数', category: 'archives', categoryName: '档案设定', cover: 'mahlo-cardinal-chronicle-opus55/preview.jpg', mark: 'MAHLO', description: '一部不借数学公式的无穷地理志：借由村落、长街、高楼与城邦意象，用文字一步步走到马洛基数。', tags: ['无穷地理', '文学化设定', 'Opus 5.5'] },
    { id: 'agent2api-ledger-sonnet55', title: 'Agent2API 用量对账单 · 官方价重算审计', category: 'archives', categoryName: '档案设定', cover: 'agent2api-ledger-sonnet55/preview.jpg', mark: 'LEDGER', description: '交互式 AI 网关用量对账单，按官方定价重算真实 Token 消耗并逐项统计反代调度节省成本。', tags: ['用量审计', '数据看板', 'Sonnet 5.5'] },
    { id: 'closure-error-gods-box-sonnet55', title: '闭合差 · 《旧神盒世界》长篇叙事大纲', category: 'archives', categoryName: '档案设定', cover: 'closure-error-gods-box-sonnet55/preview.jpg', mark: '大纲', description: '《旧神盒世界》长篇叙事大纲与分章细纲，梳理测量闭合差隐喻、人物弧光与嵌套宇宙结构。', tags: ['叙事大纲', '旧神盒', 'Sonnet 5.5'] },
    { id: 'prism-flux-gateway-telemetry', title: '星轨棱镜 · PRISM FLUX AI 网关遥测总览', category: 'interactive', categoryName: '交互装置', cover: 'prism-flux-gateway-telemetry/preview.jpg', mark: 'FLUX', description: '完整本地快照支持的 AI 网关观测台，从真实请求记录中观测模型分布、渠道延迟与 Token 吞吐。', tags: ['网关遥测', '数据可视化', '离线快照'] },
    { id: 'izumo-gravekeeper-dossier-fable51', title: '守暮人 · 出云神话考据与故事设计', category: 'archives', categoryName: '档案设定', cover: 'izumo-gravekeeper-dossier-fable51/preview.jpg', mark: '出云', description: '逐条核实出云四则神话地标与海滨矿石墓地资料，结合科学性检验构建「守暮人」故事设定集。', tags: ['神话考据', '故事设计', 'Fable 5.1 / Haiku 5.5'] },
    { id: 'guixu-uncrowned-lord-mewtwo', title: '归墟 · 无冕之主（暗黑幻想角色档案）', category: 'archives', categoryName: '档案设定', cover: 'guixu-uncrowned-lord-mewtwo/preview.jpg', mark: '归墟', description: '以「矛盾共生」为核心的原创暗黑幻想角色档案，包含七重形态、十二项神通、六件神兵与分支命途。', tags: ['暗黑幻想', '角色档案', 'Mewtwo'] },
    { id: 'credentialism-critique-gemini4-sonnet55', title: '《“学历论”批判》· 逻辑与事实交互检验', category: 'archives', categoryName: '档案设定', cover: 'credentialism-critique-gemini4-sonnet55/preview.jpg', mark: '批判', description: '一字未改呈现《“学历论”批判》全文，配合逻辑拆解与实证数据交互图表对核心论点逐一检验。', tags: ['图文交互', '逻辑检验', 'Gemini 4 / Sonnet 5.5'] },
    { id: 'nine-palaces-immortals-gemini4', title: '四极擎天 · 五行混元图志（九宫救世总典）', category: 'archives', categoryName: '档案设定', cover: 'nine-palaces-immortals-gemini4/preview.jpg', mark: '九宫', description: '地球九宫救世大阵推演与六卷设定总典，汇集方位阵图、五行相生脉络与诸仙协同体系。', tags: ['群仙图志', '阵法推演', 'Gemini 4'] },
    { id: 'liberty-shizhi-gemini4', title: '适之选集 · 《自由不绝对，即绝对不自由》（石碑版）', category: 'archives', categoryName: '档案设定', cover: 'liberty-shizhi-gemini4/preview.jpg', mark: '石碑', description: '以裂隙修复、嫁接牢笼与地层石碑三幅主题插画伴读《自由不绝对，即绝对不自由》全文。', tags: ['主题插画', '阅读站', 'Gemini 4'] },
    { id: 'wall-and-brick-1945-gemini4', title: '墙与砖 · 丙戌柳树店秘本纪事（1945—1984）', category: 'archives', categoryName: '档案设定', cover: 'wall-and-brick-1945-gemini4/preview.jpg', mark: '1945', description: '跨度 1945—1984 年的长篇架空纪事小说阅读站，以章节档案编排柳树店秘本历史推演。', tags: ['历史架空', '长篇小说', 'Gemini 4'] },
    { id: 'agent2api-clearinghouse-gemini4', title: '百亿 Token 反代清算所 · Agent2API 审计终端', category: 'interactive', categoryName: '交互装置', cover: 'agent2api-clearinghouse-gemini4/preview.jpg', mark: '10B', description: '百亿级 Token 反代清算审计交互终端，可视化比对官方 API 计价与多通道路由节省明细。', tags: ['审计终端', '交互图表', 'Gemini 4'] },
    { id: 'snow-over-three-provinces-gemini4', title: '《雪落鸡鸣三省》· 原创完本小说', category: 'archives', categoryName: '档案设定', cover: 'snow-over-three-provinces-gemini4/preview.jpg', mark: '小说', description: '原创长篇完本小说《雪落鸡鸣三省》沉浸阅读站，记录长征路上历史交汇点的虚构故事。', tags: ['完本小说', '历史叙事', 'Gemini 4'] },
    { id: 'gods-box-manuscript-gpt6', title: '神盒世界 · 旧稿原文典藏', category: 'archives', categoryName: '档案设定', cover: 'gods-box-manuscript-gpt6/preview.jpg', mark: '典藏', description: '完整保留《神盒世界》旧稿原文并辅以考据注记，沿着十二阶段与嵌套宇宙阅读引路人旅程。', tags: ['原文典藏', '考据注记', 'GPT-6'] },
    { id: 'aftermind-resurrection-gpt61', title: '余识 AFTERMIND · 神经重启与自我同一性推演', category: 'archives', categoryName: '档案设定', cover: 'aftermind-resurrection-gpt61/preview.jpg', mark: 'MIND', description: '基于 BrainEx、记忆印迹与个人同一性哲学的研究型阅读实验：当大脑再度亮起，归来者是否还是你。', tags: ['思想实验', '神经科学', 'GPT-6.1'] },
    { id: 'old-gods-box-codex-gpt61-fable51', title: '旧神盒世界 · 双主题交互典藏版', category: 'archives', categoryName: '档案设定', cover: 'old-gods-box-codex-gpt61-fable51/preview.jpg', mark: 'CODEX', description: '黑金星海与象牙古铜双主题世界观典藏，配合十张原创概念场景图谱与层级漫游。', tags: ['双主题', '概念图谱', 'GPT-6.1 / Fable 5.1'] },
    { id: 'frontier-ai-boundaries-gpt62', title: '前沿 AI 的工程边界 · 2026-11 研究报告', category: 'archives', categoryName: '档案设定', cover: 'frontier-ai-boundaries-gpt62/preview.jpg', mark: '2026', description: '结合公开实证资料、三档预算模型与可复算公式，系统拆解前沿 AI 数据、算力与自迭代边界并支持导出。', tags: ['工程报告', '交互计算器', 'GPT-6.2'] },
    { id: 'seventh-step-tide-shiomi-gpt62', title: '潮到第七阶 · 汐见町（意拟小站同人短篇）', category: 'archives', categoryName: '档案设定', cover: 'seventh-step-tide-shiomi-gpt62/preview.jpg', mark: '汐见町', description: '意拟小站世界观六章约万字同人短篇：新历 540 年示安汐见町，支持网页阅读与全本 TXT 导出。', tags: ['万字短篇', '意拟小站', 'GPT-6.2'] },
    { id: 'credentialism-critique-inkling-fable51', title: '《“学历论”批判》· 原文阅读检验版', category: 'archives', categoryName: '档案设定', cover: 'credentialism-critique-inkling-fable51/preview.jpg', mark: '六论', description: '原汁原味全文阅读版：将「学历高于一切」归纳为六点核心主张，逐条展开逻辑与事实检验。', tags: ['长文排版', '逻辑辨析', 'Inkling 2 / Fable 5.1'] },
    { id: 'ankang-final-answer-kalmia-ds41', title: '安康 · 最终答案（昼夜双景社会工程蓝图）', category: 'archives', categoryName: '档案设定', cover: 'ankang-final-answer-kalmia-ds41/preview.jpg', mark: '蓝图', description: '从个体主权、互不侵犯与契约互助三大公理出发推演自愿联合体社会蓝图，提供昼夜双景全文阅读。', tags: ['昼夜双景', '社会蓝图', 'Kalmia / DS 4.1 / Sonnet 5.5'] },
    { id: 'sin-world-ch1-kerria', title: '罪恶世界 · 第一卷《第八瓶水》雨夜纸本卷宗', category: 'archives', categoryName: '档案设定', cover: 'sin-world-ch1-kerria/preview.jpg', mark: '档案', description: '完整保留《第八瓶水》定稿卷首、定位基调与舞台时间 46 段原文，支持雨夜与纸本双主题检索。', tags: ['雨夜主题', '设定原稿', 'Kerria'] },
    { id: 'bangdream-archive-promo-minimax-gemini4', title: 'MyGO!!!!! × Ave Mujica 资料库 · 联合宣传片', category: 'moving-image', categoryName: '实时影像', cover: 'bangdream-archive-promo-minimax-gemini4/preview.jpg', mark: 'PV', description: '为 144 份资料库文档打造的多模型协作实时网页宣传片，浓缩两季 26 话剧情线、人物关系与访谈解析。', tags: ['实时影像', '资料库 PV', 'MiniMax / Gemini 4 / Haiku 5.5'] },
    { id: 'wuguang-analysis-mistral4-opus55', title: '无光明昼 · 设定评价、帝君解读与人物原型', category: 'archives', categoryName: '档案设定', cover: 'wuguang-analysis-mistral4-opus55/preview.jpg', mark: '原型', description: '围绕《无光明昼》设定与剧情展开的深度读者解读：总评、帝君文本分析与鬼字号人物原型谱系考。', tags: ['文学解读', '原型谱系', 'Mistral 4 / Opus 5.5'] },
    { id: 'bottle-voxel-galleon-muse-hy4', title: '瓶中沧海 · 暴风号体素帆船玻璃瓶沙盒', category: 'interactive', categoryName: '交互装置', cover: 'bottle-voxel-galleon-muse-hy4/preview.jpg', mark: 'VOXEL', description: '单文件离线运行的 3D 玻璃瓶微缩沙盒：8,262 枚体素构筑的暴风号帆船、活海波浪、昼夜与火炮交互。', tags: ['Three.js', '体素微缩', 'Muse / HY4'] },
    { id: 'cantor-misdelivered-infinity-muse', title: '绝对无限的误投 · 1900 年康托尔世界线中篇', category: 'archives', categoryName: '档案设定', cover: 'cantor-misdelivered-infinity-muse/preview.jpg', mark: '1900', description: '世界线模拟中篇小说：1900 年康托尔收到 2026 年《衡天量级体系》英译本，附量级长廊与史实考据。', tags: ['科幻中篇', '集合论史', 'Muse Wonder'] },
    { id: 'sin-world-ch1-muse-gemini4', title: '罪恶世界 · 第一卷《第八瓶水》完整定稿全文', category: 'archives', categoryName: '档案设定', cover: 'sin-world-ch1-muse-gemini4/preview.jpg', mark: '定稿', description: '完整呈现《第八瓶水》定位、舞台、人物、三层解答、线索总表与十七章分章梗概的定稿全文阅读站。', tags: ['完整定稿', '线索总表', 'Muse / Gemini 4'] },
    { id: 'liberty-shizhi-opus55-b', title: '自由不绝对，即绝对不自由 · 适之选集（夜火纸墨版）', category: 'archives', categoryName: '档案设定', cover: 'liberty-shizhi-opus55-b/preview.jpg', mark: '夜火', description: '适之选集原文照录版，配备哲学图解、精细注释与「夜·火 / 纸·墨」双版式自由切换。', tags: ['双版式', '注释图解', 'Opus 5.5'] },
    { id: 'wxtz-opening-film-opus55-gpt6', title: '万象天账 · 开册（世界观设定影片）', category: 'moving-image', categoryName: '实时影像', cover: 'wxtz-opening-film-opus55-gpt6/preview.jpg', mark: '05:49', description: '约 5 分 49 秒实时网页设定片：从墨序五层天地走进十三京、三律四柱九阶与「第七账期·未结」。', tags: ['实时长片', '万象天账', 'Opus 5.5 / GPT-6 / GPT-6.1'] },
    { id: 'wxtz-chronicle-film-opus55-fable51', title: '万象天账 · 十三章世界观实时影像志', category: 'moving-image', categoryName: '实时影像', cover: 'wxtz-chronicle-film-opus55-fable51/preview.jpg', mark: '十三章', description: '5 分 50 秒十三章实时渲染世界观影像志，基于《万象天账》设定重写旁白并集成生成式配乐与音效。', tags: ['十三章影像', '生成配乐', 'Opus 5.5 / Fable 5.1 / HY3'] },
    { id: 'antarctica-recast-outline-qwen4', title: '南极洲 · 重铸本（五十章大纲细纲）', category: 'archives', categoryName: '档案设定', cover: 'antarctica-recast-outline-qwen4/preview.jpg', mark: '50章', description: '基于十三篇原稿重构的五十章长篇大纲与细纲站，梳理因果链、世界规约、人物卷宗与改稿对照。', tags: ['五十章细纲', '世界规约', 'Qwen 4'] },
    { id: 'battle-tier-aleph-archive', title: '论战圈战力体系档案 · ℵ₀ → ℵ₁ → ℵ₂…ℶ_n', category: 'archives', categoryName: '档案设定', cover: 'battle-tier-aleph-archive/preview.jpg', mark: 'ℵ₀', description: '拆解论战圈「无限」体系的 56 页纯静态百科：覆盖 ℵ₀ 至莱因哈特·伯克利基数十二大区与 122 篇原文索引。', tags: ['百科全书', '大基数', '56 页静态站'] },
    { id: 'liberty-shizhi-sonnet55', title: '自由不绝对，即绝对不自由 · 适之选集（沉浸阅读版）', category: 'archives', categoryName: '档案设定', cover: 'liberty-shizhi-sonnet55/preview.jpg', mark: '阅读', description: '适之《自由不绝对，即绝对不自由》沉浸阅读版，支持亮暗双主题、字号调节与配图伴读。', tags: ['沉浸阅读', '字号缩放', 'Sonnet 5.5'] },
    { id: 'dixia-wushimei-rap-fable52', title: '地下五十米 · 北平说唱外史', category: 'archives', categoryName: '档案设定', cover: 'dixia-wushimei-rap-fable52/preview.jpg', mark: '-1.1m', description: '一部关于押韵、防空洞与民国的地下说唱传奇电子读本，上下两卷九章，配雪夜电话亭与地下酒吧插画。', tags: ['长篇小说', '说唱外史', 'Fable 5.1 / Fable 5.2'] },
    { id: 'sanqing-large-cardinal-gemini4', title: '三清境 · 大基数鉴评录', category: 'archives', categoryName: '档案设定', cover: 'sanqing-large-cardinal-gemini4/preview.jpg', mark: 'ℵ', description: '以道教三清造像考辨集合论大基数：逐句核对「自在天·禹余天·清微天」的原型、定理等价、逻辑张力与跨体系量级标定。', tags: ['大基数', '跨体系量级', 'Gemini 4 Neon'] },
    { id: 'fengli-de-shui-rap-gemini4', title: '锋利的水：北平地下说唱志 · 五章重制全本', category: 'archives', categoryName: '档案设定', cover: 'fengli-de-shui-rap-gemini4/preview.jpg', mark: 'SHARP', description: '晚清末至民国八年（1910–1919）跨时空地下说唱重制中篇，附五道口防空洞密档、人物档案、跨洲年表与离线黑胶伴奏机。', tags: ['长篇小说', '黑胶伴奏', 'Gemini 4 Neon'] },
    { id: 'zhangsanfeng-divination-qwen4', title: '爻问 · 张三丰真的成仙了吗｜姤之蹇卦读', category: 'archives', categoryName: '档案设定', cover: 'zhangsanfeng-divination-qwen4/preview.jpg', mark: '姤→蹇', description: '天风姤二、四、上三爻动之水山蹇：先校卦，再依朱熹三爻变占法解卦，并以《明史》史料对读信仰尊奉与可核史实。', tags: ['易经解卦', '史料对读', 'Qwen 4 Max'] },
    { id: 'bangdream-archive-promo-gemini4-neon', title: 'MyGO!!!!! × Ave Mujica 资料库 · 宣传短片', category: 'moving-image', categoryName: '实时影像', cover: 'bangdream-archive-promo-gemini4-neon/preview.jpg', mark: '01:26', description: '1 分 26 秒 1920×1080 实时宣传短片：三实例 iframe 驱动真实档案站界面，全程水平正投影、零硬切连续镜头与 84 事件合成音效轨。', tags: ['实时短片', 'MyGO / Ave Mujica', 'Gemini 4 Neon'] },
    { id: 'gemini-4-neon鸡狗资料库视频2', entry: 'dist/index.html', title: 'MyGO!!!!! × Ave Mujica 资料库 · 宣传短片', category: 'moving-image', categoryName: '实时影像', cover: 'gemini-4-neon鸡狗资料库视频2/preview.jpg', mark: '01:16', description: '76 秒 1920×1080 实时交互宣传片，以资料库界面与角色影像编排连续镜头；可离线播放，并支持导出含合成音效的 MP4。', tags: ['实时短片', '离线可播', 'Gemini 4 Neon'] },
    { id: 'GEMINI4三清量级分析', entry: 'dist/index.html', title: '三清道场设定 · 公理集合论大基数疏证', category: 'archives', categoryName: '档案设定', cover: 'GEMINI4三清量级分析/preview.jpg', coverPos: 'center top', mark: 'ℵ', description: '把《三清道场》自在天·禹余天·清微天的段落逐句疏证到大基数谱系：强不可达、马洛、弱紧、微妙与不可言说，每条论断附核实出处。', tags: ['大基数疏证', '设定考据', 'Gemini 4'] },
    { id: 'gemini-4-carbon-high_gpt-6-astra-max游戏口味分析', entry: 'dist/index.html', title: '好玩之外 · 写给你的游戏品味肖像', category: 'archives', categoryName: '档案设定', cover: 'gemini-4-carbon-high_gpt-6-astra-max游戏口味分析/preview.jpg', mark: '86', description: '读完 86 篇真实游戏评价生成的交互式品味肖像：四维散点、八组类型偏好、原评全文检索、可收藏推荐与本地待玩清单。', tags: ['游戏品味', '交互分析', 'Gemini 4 Carbon / GPT-6 Astra Max'] },
    { id: 'gemini-4-neon-xhigh音游MV', entry: 'dist/index.html', title: '光速アンコール // LIGHT-SPEED ENCORE · 实时剧场版 MV', category: 'moving-image', categoryName: '实时影像', cover: 'gemini-4-neon-xhigh音游MV/preview.jpg', mark: '3:22', description: '3 分 22 秒实时剧场版 MV：五声部 MIDI 与纠偏后的词级对齐驱动逐句演出，BPM 189 的音游式判定视觉全程在浏览器里实时合成。', tags: ['实时 MV', '音游视觉', 'Gemini 4 Neon'] },
    { id: 'gemini-4-neon铸魂MV', entry: 'dist/index.html', title: '铸魂者 · THE SOULFORGER — 实时交互歌曲 MV', category: 'moving-image', categoryName: '实时影像', cover: 'gemini-4-neon铸魂MV/preview.jpg', mark: '4:13', description: '德/俄/英三语实时交互电影级歌曲 MV：4,761 个 MIDI 音符与 867 条词级歌词对齐驱动逐句构图，支持在线放映与 1080p MP4/WebM 离线导出。', tags: ['实时 MV', 'MIDI 驱动', 'Gemini 4 Neon'] },
    { id: 'gemini-4-neon铸魂音游', entry: 'dist/index.html', title: '铸魂者 · SOULFORGER — PJSK 单曲专属音游', category: 'games', categoryName: '游戏原型', cover: 'gemini-4-neon铸魂音游/preview.jpg', mark: 'LV.29', description: '为《铸魂者》单曲定制的浏览器音游：PJSK 判定窗口、六张校验谱面、TRACE 轻触与滑条，键盘/触控双操作随 88 BPM 十二段曲式推进。', tags: ['音游', 'PJSK 判定', 'Gemini 4 Neon'] },
    { id: 'gemini-4-neongemini-4-carbon-high音游音游_', entry: 'dist/index.html', title: '光速アンコール · APPEND Lv.31 单曲音游', category: 'games', categoryName: '游戏原型', cover: 'gemini-4-neongemini-4-carbon-high音游音游_/preview.jpg', mark: 'LV.31', description: '为《光速アンコール》打造的 12 轨高难度节奏游戏：完整曲目、逐段练习与循环、六指谱面、双判定体系，以及可调的音频、判定与视觉设置。', tags: ['音游', 'APPEND Lv.31', 'PJSK / Our Notes'] },
    { id: 'gemini-4-carbon-high无名之雾序数小说', entry: 'dist/index.html', title: '无名之雾 · 刻碑记事', category: 'archives', categoryName: '档案设定', cover: 'gemini-4-carbon-high无名之雾序数小说/dist/images/hero-monolith.jpg', mark: '拓', description: '以刻碑人的旅程讲述维布伦层级、序数折叠与可计算序数，收录六折正文、尾声和数学附录。', tags: ['序数小说', '数学寓言'] },
    { id: 'gemini-4-neon-xhigh后期序数小说', entry: 'dist/index.html', title: '回阶 · 一册长阶寻人记', category: 'archives', categoryName: '档案设定', cover: 'gemini-4-neon-xhigh后期序数小说/dist/images/hero-stair.jpg', mark: '长阶', description: '周渠踏上无尽长阶寻找妹妹。正文与数学附录逐段互见，配有序数折叠图解和退阶实验。', tags: ['序数小说', '交互图解'] },
    { id: 'gemini-4-neon民国小说设定', entry: 'dist/index.html', title: '京师地下声浪案卷 · 1910—1919', category: 'archives', categoryName: '档案设定', cover: 'gemini-4-neon民国小说设定/dist/images/hero-dossier.jpg', mark: '京师', description: '把民初地下嘻哈写成七卷架空案卷，收录史实与异史双轨年表、22 份人物档案、据点测绘与可试听的声浪台。', tags: ['民国架空', '地下说唱'] },
    { id: 'gpt-6.2-sol-maX_FABLE5.2HIGHm民国小说设定', entry: 'dist/index.html', title: '地下声档 · 民国异闻卷', category: 'archives', categoryName: '档案设定', cover: 'gpt-6.2-sol-maX_FABLE5.2HIGHm民国小说设定/dist/images/beiping-wide.jpg', mark: 'BPS-019', description: '从声音与物证拼出另一条民国时间线，区分史实、架空和传闻，支持跨卷检索、母盘试听与四场对拍跟拍。', tags: ['民国架空', '交互声档'] },
    { id: 'gemini-4-neon_claude-opus-5.5-max_gemini-4-carbon衡天游戏自走棋', entry: 'dist/index.html', title: '衡天棋局 · 卡牌自走棋', category: 'games', categoryName: '游戏原型', cover: 'gemini-4-neon_claude-opus-5.5-max_gemini-4-carbon衡天游戏自走棋/preview.jpg', mark: '棋', description: '在十格战场上布阵，观察孙悟空、至高王座、伊邪那岐和御兔实时交锋，也可翻阅 41 枚卡牌档案。', tags: ['卡牌策略', '自走棋'] },
    { id: 'gemini-4-neon衡天自走棋游戏2', entry: 'dist/index.html', title: '衡天 · 弈册', category: 'games', categoryName: '游戏原型', cover: 'gemini-4-neon衡天自走棋游戏2/preview.jpg', mark: '弈', description: '在无格十阶天盘上排兵布阵，试用盘古、天师与四位一费棋子，查看 41 位角色的卡牌档案。', tags: ['自走棋', '横屏游戏'] },
    { id: 'car-neon-后期序数小说', entry: 'dist/index.html', title: '底页 · 南廊账局退档抄手记事', category: 'archives', categoryName: '档案设定', cover: 'car-neon-后期序数小说/preview.jpg', mark: '底', description: '跟着退档抄手走进南廊账局，从旧格、借签一路追到尽头的底页。七节正文后附序数解读。', tags: ['序数小说', '数学寓言'] },
    { id: 'claude-opus-55-neon后期序数小说', entry: 'dist/index.html', title: '往前寄', category: 'archives', categoryName: '档案设定', cover: 'claude-opus-55-neon后期序数小说/preview.jpg', mark: '信', description: '汀在驿站写了十二年门牌，却找不到能把信寄给岚的地址。沿一条只往前去的路读十二章小说与数学附录。', tags: ['序数小说', '书信'] },
    { id: 'gemini-4-neon开源字体展示', entry: 'dist/index.html', title: '开源字帖 · 525 谱', category: 'tools', categoryName: '创作工具', cover: 'gemini-4-neon开源字体展示/preview.jpg', mark: '字', description: '用原创诗句比较中、英、日及多种文字的字体，支持筛选、收藏和自定义试排。475 款样张已内嵌，其余按需联网。', tags: ['字体鉴赏', '排印试样'] },
    { id: 'gemini-4-carbor序数大全', entry: 'dist/index.html', title: '第二数类星图 · 从 ω 到 ω₁', category: 'archives', categoryName: '档案设定', cover: 'gemini-4-carbor序数大全/preview.jpg', mark: 'ω', description: '沿 67 个阶位浏览超限序数，翻阅八章核心定义，逐项对照数学公式、概念与注记。', tags: ['序数大全', '数学图谱'] },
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
  const searchClear = document.getElementById('search-clear');
  const masthead = document.querySelector('.masthead');
  const scrollProgress = document.getElementById('scroll-progress');
  const floatTop = document.getElementById('float-top');
  const liveCount = document.getElementById('live-count');
  const filter = { category: 'all', query: '' };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function exhibitUrl(exhibit) {
    if (exhibit.standalone) return `./standalone/${encodeURIComponent(exhibit.file)}`;
    // Vite projects ship their static site in dist/; their root index.html is
    // only the dev entry, so those cards link to the built page.
    return exhibit.entry ? `./${exhibit.id}/${exhibit.entry}` : `./${exhibit.id}/index.html`;
  }

  function makeCard(exhibit, index) {
    const card = element('article', 'exhibit-card');
    card.style.setProperty('--i', index);
    card.dataset.title = exhibit.title;
    card.dataset.order = String(index);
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
      const showPlaceholder = () => {
        const art = element('div', 'cover-placeholder');
        art.dataset.art = exhibit.art || 'video';
        art.append(element('span', 'shape-label', exhibit.categoryName.toUpperCase()));
        img.replaceWith(art);
      };
      img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
      img.addEventListener('error', showPlaceholder, { once: true });
      cover.append(img);
      if (img.complete) {
        if (img.naturalWidth > 0) img.classList.add('is-loaded');
        else showPlaceholder();
      }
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

  // Hall statistics — fill the hero counters and masthead badge from live data.
  const stats = {
    total: exhibits.length,
    projects: projects.length,
    standalone: standaloneExhibits.length,
    categories: categories.filter(category => category.id !== 'all').length,
  };
  document.querySelectorAll('[data-stat]').forEach(node => {
    const value = stats[node.dataset.stat];
    if (value !== undefined) node.textContent = String(value);
  });
  if (liveCount) liveCount.textContent = `${exhibits.length} EXHIBITS`;

  const categoryCounts = { all: exhibits.length };
  exhibits.forEach(item => {
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
  });

  function renderFilters() {
    filtersEl.replaceChildren();
    categories.forEach(category => {
      const button = element('button', 'filter-btn');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(filter.category === category.id));
      button.append(element('span', 'filter-label', category.label));
      const count = element('span', 'filter-count', String(categoryCounts[category.id] || 0));
      count.setAttribute('aria-hidden', 'true');
      button.append(count);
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
    if (resultCount) resultCount.textContent = `显示 ${visible} / ${cards.length}`;
    if (searchClear) searchClear.hidden = !search.value;
    empty.hidden = visible !== 0;
  }

  // Sorting reorders the grid; accession numbers (NO. / EXHIBIT) stay fixed
  // to each work, like museum catalogue numbers. The menu is fully custom —
  // the native <select> popup cannot be styled to match the gallery.
  const categoryRank = new Map(categories.map((category, index) => [category.id, index]));
  const sortTrigger = document.getElementById('sort-trigger');
  const sortPop = document.getElementById('sort-pop');
  const sortValue = document.getElementById('sort-value');
  const sortSelect = document.getElementById('sort');
  const sortOptions = sortPop ? Array.from(sortPop.querySelectorAll('.sort-option')) : [];
  let sortMode = 'default';

  function applySort() {
    const ordered = cards.slice();
    if (sortMode === 'title') {
      ordered.sort((a, b) => a.dataset.title.localeCompare(b.dataset.title, 'zh-Hans-CN', { numeric: true }));
    } else if (sortMode === 'category') {
      ordered.sort((a, b) => (categoryRank.get(a.dataset.category) || 99) - (categoryRank.get(b.dataset.category) || 99)
        || Number(a.dataset.order) - Number(b.dataset.order));
    } else {
      ordered.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
    }
    const fragment = document.createDocumentFragment();
    ordered.forEach(card => fragment.append(card));
    grid.append(fragment);
  }

  function closeSortMenu() {
    if (!sortTrigger || !sortPop) return;
    sortPop.hidden = true;
    sortTrigger.setAttribute('aria-expanded', 'false');
  }

  function openSortMenu() {
    if (!sortTrigger || !sortPop) return;
    sortPop.hidden = false;
    sortTrigger.setAttribute('aria-expanded', 'true');
    const checked = sortOptions.find(option => option.getAttribute('aria-checked') === 'true');
    (checked || sortOptions[0]).focus();
  }

  function chooseSort(option) {
    sortMode = option.dataset.value;
    if (sortValue) sortValue.textContent = option.textContent.trim();
    sortOptions.forEach(item => item.setAttribute('aria-checked', String(item === option)));
    if (sortSelect && sortSelect.value !== sortMode) {
      sortSelect.value = sortMode;
      sortSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }
    applySort();
  }

  if (sortTrigger && sortPop) {
    sortTrigger.addEventListener('click', () => {
      if (sortPop.hidden) openSortMenu();
      else closeSortMenu();
    });
    sortTrigger.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (sortPop.hidden) openSortMenu();
      }
    });
    sortOptions.forEach((option, index) => {
      option.addEventListener('click', () => {
        chooseSort(option);
        closeSortMenu();
        sortTrigger.focus();
      });
      option.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          sortOptions[(index + 1) % sortOptions.length].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          sortOptions[(index - 1 + sortOptions.length) % sortOptions.length].focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          sortOptions[0].focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          sortOptions[sortOptions.length - 1].focus();
        }
      });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !sortPop.hidden) {
        closeSortMenu();
        sortTrigger.focus();
      }
    });
    document.addEventListener('pointerdown', event => {
      if (!sortPop.hidden && !event.target.closest('.sort-menu')) closeSortMenu();
    });
  }

  // A stale cached index.html may still ship the native <select id="sort">
  // markup. Wire it as a fallback so sorting keeps working (and the shell
  // refreshes on the next network-first load) instead of going dead.
  if (!sortTrigger && sortSelect) {
    sortSelect.addEventListener('change', () => {
      sortMode = sortSelect.value;
      applySort();
    });
  }

  // Staggered reveal as cards enter the viewport.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      let batch = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const card = entry.target;
        card.style.setProperty('--r', String(batch++));
        card.classList.remove('pre-reveal');
        card.classList.add('is-in');
        observer.unobserve(card);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    cards.forEach(card => {
      card.classList.add('pre-reveal');
      observer.observe(card);
    });
  }

  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      search.focus();
      search.select();
    }
  });
  search.addEventListener('input', () => {
    filter.query = search.value;
    applyFilter();
  });
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      search.value = '';
      filter.query = '';
      applyFilter();
    }
  });
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      search.value = '';
      filter.query = '';
      applyFilter();
      search.focus();
    });
  }

  // Scroll chrome: masthead state, reading-progress line, floating back-to-top.
  let scrollTicking = false;

  function updateScrollChrome() {
    scrollTicking = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
    if (scrollProgress) scrollProgress.style.width = `${(progress * 100).toFixed(2)}%`;
    if (masthead) masthead.classList.toggle('is-scrolled', doc.scrollTop > 6);
    if (floatTop) {
      floatTop.classList.toggle('is-visible', doc.scrollTop > 520);
      floatTop.style.setProperty('--p', (progress * 100).toFixed(1));
    }
  }

  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollChrome);
  }, { passive: true });
  updateScrollChrome();

  if (floatTop) {
    floatTop.addEventListener('click', () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  renderFilters();
  applyFilter();
})();
