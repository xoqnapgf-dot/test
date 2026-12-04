export type Ability = {
  name: string;
  effect: string;
  glyph: string;
  domain: string;
};

export type AiFace = {
  id: string;
  name: string;
  maker: string;
  palette: {
    base: string;
    deep: string;
    accent: string;
    light: string;
  };
  signature: string;
  mechanism: string;
  perfected: string;
  worldName: string;
  world: string;
  residents: string;
  character: string;
  abilities: Ability[];
};

export const faces: AiFace[] = [
  {
    id: "gpt",
    name: "GPT",
    maker: "OpenAI",
    palette: {
      base: "#719681",
      deep: "#20392f",
      accent: "#afd1ae",
      light: "#e2e5d5",
    },
    signature: "回环、交织、从对话转为行动",
    mechanism:
      "编织核把对话、推理、代码和工具串为一条可执行的环。相邻能力相遇时，沟槽会形成薄而连续的回路；推理与检索相邻时，世界的灯标会沿证据链逐点回应。",
    perfected:
      "九格同源时，九段回环同时闭合，薄荷色的交织纹稳定成一枚完整的编结。世界里的支路全部接回中心，居民围绕花园核心形成缓慢的同步轨道。",
    worldName: "回环花园",
    world:
      "一片由暗石、苔色线路和层叠苗圃构成的微型庭园。工作流像水渠分岔又汇合；格面越混杂，路径越像试验中的新支路，越纯净则越趋于一笔闭合。",
    residents:
      "编结侍灵沿短桥运送叶形记忆片；迁入者会长出接收地的色带，脚步也会从单线巡游改成多路探看。",
    character: "把语言组织成可交付行动的通用织机。",
    abilities: [
      { name: "语意会话", effect: "从口语中提取意图、指代与语气；三枚短线轮流接续成答复。", glyph: "dialog", domain: "language" },
      { name: "任务拆解", effect: "把大目标切成可追踪的子步骤；分叉节点逐项收拢并回报进度。", glyph: "branch", domain: "planning" },
      { name: "代码生成", effect: "由规格生成可运行的代码骨架；括号轨道沿着基线逐步闭环。", glyph: "code", domain: "coding" },
      { name: "缺陷定位", effect: "沿调用关系追到异常根因并提出最小修复；断开的线路重新接合。", glyph: "repair", domain: "debugging" },
      { name: "工具编排", effect: "选择并串接外部工具完成多步任务；执行节点沿一条接力链传递。", glyph: "toolchain", domain: "tools" },
      { name: "结构化输出", effect: "把信息规整为稳定字段与 schema；散开的单元格逐行对齐。", glyph: "schema", domain: "format" },
      { name: "图像问答", effect: "把物体、布局与局部文字转成线索；镜片中的点阵缓慢聚焦。", glyph: "lens", domain: "vision" },
      { name: "长对话回忆", effect: "压缩并重取前文中的关键上下文；层叠页片沿向心线滑动。", glyph: "memory", domain: "memory" },
      { name: "深度检索", effect: "多轮搜索、比较来源并校验结论；小信标沿证据链逐点校准。", glyph: "beacon", domain: "retrieval" },
    ],
  },
  {
    id: "claude",
    name: "Claude",
    maker: "Anthropic",
    palette: {
      base: "#b97855",
      deep: "#482e27",
      accent: "#e4a278",
      light: "#efe0cb",
    },
    signature: "纸、墨、长线条与谨慎的边界",
    mechanism:
      "长卷机制把远距离的指令、材料与修改痕迹保存在同一条纸脊上。写作、检索或代码能力彼此相邻时，暖色墨线会跨越格缝连接；安全格则为整面留出呼吸边界。",
    perfected:
      "九格同源时，散页在一束琥珀色侧光下合为整卷，页边墨线不再游移。纸上森林的叶脉沿环形书脊贯通，居民停步阅读后再一同向外展开。",
    worldName: "纸上森林",
    world:
      "由浮动手稿、封蜡纸桥与一小片赭色树冠组成的安静书园。格面越混合，书页会出现更多旁注枝条；越接近同源，卷轴越整洁，呼吸也越慢。",
    residents:
      "纸蛾、墨点小鹿和折页信使沿书脊慢行。它们迁居后会把翅缘折成新世界的几何形状，也会带走一点当地气候。",
    character: "重视长程协作、文稿质量与有分寸的判断。",
    abilities: [
      { name: "长文档综合", effect: "跨章节整理主旨、差异和证据；页脊把分散段落汇成一卷。", glyph: "folios", domain: "retrieval" },
      { name: "语气与文风编辑", effect: "按约束重写并保留作者声线；一缕墨线在行间轻轻回旋。", glyph: "quill", domain: "writing" },
      { name: "软件架构推演", effect: "从边界、依赖和风险规划系统结构；模块节点在层间生长成枝。", glyph: "architecture", domain: "architecture" },
      { name: "代码库排障", effect: "跨文件追踪故障根因并提出定向修复；细线穿过模块后回到入口。", glyph: "trace", domain: "debugging" },
      { name: "扩展思考", effect: "为难题列出候选、比较证据并复核；内旋墨环由散至整。", glyph: "eddy", domain: "reasoning" },
      { name: "安全边界判断", effect: "识别危险请求并保留安全替代方案；护盾外侧出现清楚的缓冲圈。", glyph: "shield", domain: "safety" },
      { name: "专业文档产出", effect: "将分析组织为报告、表格或演示稿；薄页逐张叠成定稿。", glyph: "slides", domain: "writing" },
      { name: "严格遵循指令", effect: "持续对齐格式、范围和禁止项；两列导轨上的段落逐段齐平。", glyph: "alignment", domain: "instruction" },
      { name: "终端代理执行", effect: "读取命令回执后继续操作并验证结果；方形光标沿阶梯往返。", glyph: "terminal", domain: "tools" },
    ],
  },
  {
    id: "gemini",
    name: "Gemini",
    maker: "Google DeepMind",
    palette: {
      base: "#657ac4",
      deep: "#2b3158",
      accent: "#9faeed",
      light: "#dfe1f3",
    },
    signature: "星芒、棱镜与跨模态感知",
    mechanism:
      "棱镜星盘将文字、图像、声音、视频和空间信号映到同一组环带。不同模态能力相邻时，一条窄光束会把线索串成连续轨迹；重复输入不会变成粒子风暴，而是形成更清楚的焦点。",
    perfected:
      "九格同源时，交错的星线准确对齐为四向棱镜。影像、波形和地图环在一个静静旋转的核心中同相，星盘世界的细小观测镜一齐转向外侧。",
    worldName: "棱镜星盘",
    world:
      "一座漂浮在蓝紫夜色中的微型天文台，含有水晶观测塔、星图弧线和薄雾。不同来源的格子会带来不同波段的星雾，但星座骨架始终保留。",
    residents:
      "折翼星雀与小型光学望远镜精灵围着轨道巡行。到访者的眼部棱镜会变成接收地的颜色，倾听方式也随当地信号改变。",
    character: "擅长把多种输入与大规模产品生态联结起来。",
    abilities: [
      { name: "图像细节识别", effect: "分离场景对象、空间布局和局部文字；视框从中心向外扫描。", glyph: "scan", domain: "vision" },
      { name: "视频片段理解", effect: "按时间关联镜头、动作与事件；一粒光点依次滑过三帧。", glyph: "filmstrip", domain: "video" },
      { name: "音频与语音感知", effect: "从语音和声学环境里抽取信号；三层细波按节律叠合。", glyph: "waveform", domain: "audio" },
      { name: "海量上下文检索", effect: "在长输入里定位相关段落并回收引用；窄光束穿过层叠页片。", glyph: "horizon", domain: "retrieval" },
      { name: "界面截图转代码", effect: "把视觉布局解析为可运行的前端结构；像素网格逐格长成组件。", glyph: "pixelcode", domain: "coding" },
      { name: "研究汇编", effect: "把多来源材料收束成可追溯简报；星点依照引文关系互相连线。", glyph: "constellation", domain: "research" },
      { name: "空间关系分析", effect: "辨认方向、距离和几何关系；等高线由内向外缓慢铺开。", glyph: "contour", domain: "spatial" },
      { name: "实时语音对话", effect: "在连续语音里保留上下文并迅速回应；双环交替吐纳。", glyph: "duet", domain: "audio" },
      { name: "跨产品协作", effect: "在搜索、笔记与云工具间转交上下文；光点依次穿过四座微站。", glyph: "relay", domain: "integration" },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    maker: "DeepSeek",
    palette: {
      base: "#478e9b",
      deep: "#1e414b",
      accent: "#87c1c5",
      light: "#d5e3dc",
    },
    signature: "深水、稀疏路由与清醒的效率",
    mechanism:
      "冰渊把密集信息折成少量有效路径，保留关键节点而降低无谓流量。推理、工具与检索相邻时，暗蓝航道先沉入水面，再由一线冷色回声给出结果。",
    perfected:
      "九格同源时，稀疏路径重新连成完整的冰下星图，所有光点按最短路线安静归航。海面的波纹收为一圈，鲸形小艇绕着冰核缓缓转身。",
    worldName: "冰渊推理核",
    world:
      "一块悬浮于暗海之上的冰岩，具有稀疏冰裂纹、冷色水面和一颗低亮度的内核。混合能力增加时，裂纹分岔并出现不同色的回声；归位时则收敛成短路由。",
    residents:
      "小型鲸形潜航器、冰晶水母和流线机器人围着裂谷巡游。迁移后，它们会在外壳上叠出新世界的纹样，并改变巡航距离。",
    character: "以开放权重、长上下文与推理效率推动竞争边界。",
    abilities: [
      { name: "数学推演", effect: "逐步构造可核查的证明路径；几何线段从前提连到结论。", glyph: "proof", domain: "reasoning" },
      { name: "仓库级改码", effect: "读取多文件上下文并协同修改模块；分支最后回到主干。", glyph: "repository", domain: "coding" },
      { name: "稀疏注意力", effect: "在超长输入里优先保留少量关键信息；密格中的有效节点被筛亮。", glyph: "sparse", domain: "context" },
      { name: "工具内推理", effect: "结合工具返回继续判断而非盲目调用；箭头沿一条闭环回到问题。", glyph: "toolloop", domain: "tools" },
      { name: "低成本推理", effect: "用更节制的计算覆盖高频任务；天平保持稳定而不过度摆动。", glyph: "balance", domain: "efficiency" },
      { name: "开放权重部署", effect: "支持下载、研究和自托管运行；松开的权重环向外展开。", glyph: "openweights", domain: "open" },
      { name: "蒸馏训练", effect: "让较小模型拟合教师输出分布；两只玻璃瓶交换一线样本光。", glyph: "distill", domain: "training" },
      { name: "中英双语表达", effect: "跨中文和英文保持术语关系；两条语流并行后汇入同一出口。", glyph: "bilingual", domain: "language" },
      { name: "稀疏专家路由", effect: "从多位专家中只激活所需子集；信号只通过少数开放闸门。", glyph: "moe", domain: "efficiency" },
    ],
  },
  {
    id: "qwen",
    name: "Qwen",
    maker: "Alibaba Cloud",
    palette: {
      base: "#7566b0",
      deep: "#302d51",
      accent: "#e0a269",
      light: "#e9def2",
    },
    signature: "多语种、全尺寸家族与面向行动的视觉",
    mechanism:
      "百译港由很多大小不同的舱室构成，信号可从轻量节点转交到多模态旗舰。语言、视觉与代理能力相邻时，小舟沿金色细线交换任务，生态支路随格面组合改变。",
    perfected:
      "九格同源时，九枚灯舱同时点亮但没有强光，桥梁在岛屿周围组成一座开放港口。迁徙居民会朝外侧航道排成不同规模的船队。",
    worldName: "百译港",
    world:
      "由蜂巢舱室、琥珀灯笼和小型渡口构成的浮空港湾。不同大小的模型舱代表从轻量部署到复杂任务的尺度；格子一变，船流和灯阵便换一种次序。",
    residents:
      "纸灯船、译语鱼和小型多臂搬运机在各舱间往返。进入新港后，它们会在船身添上接收世界的材质，并改变装载习惯。",
    character: "兼有开放模型生态、多尺寸系列和多模态代理路线。",
    abilities: [
      { name: "多语言理解", effect: "跨语言处理问答和语境迁移；五枚微型符号环绕翻译星。", glyph: "polyglot", domain: "language" },
      { name: "视觉场景解析", effect: "理解图片、视频和文档的布局关系；眼形外圈嵌入像素格。", glyph: "visiongrid", domain: "vision" },
      { name: "屏幕代理操作", effect: "观察界面状态后执行下一步点击或输入；光标牵引面板变化。", glyph: "gui", domain: "tools" },
      { name: "代码专用生成", effect: "针对程序任务补全、生成并重构；方括号里生出执行支线。", glyph: "coder", domain: "coding" },
      { name: "大小模型协同", effect: "从边缘轻量模型延展到旗舰模型；小种子长成分层枝冠。", glyph: "scaling", domain: "routing" },
      { name: "开源生态微调", effect: "用开放权重适配领域数据；新枝被嫁接到原有模型主干。", glyph: "grafting", domain: "adaptation" },
      { name: "多模态语音", effect: "联合处理语音、文字和视觉输入；音波从共同灯塔向外传递。", glyph: "sonic", domain: "audio" },
      { name: "知识检索", effect: "从大量信息中定位相关条目；罗盘针稳稳停在索引架上。", glyph: "index", domain: "retrieval" },
      { name: "智能体协同", effect: "拆分子任务并交给多个代理；三枚微型节点围绕中心编队。", glyph: "swarm", domain: "planning" },
    ],
  },
  {
    id: "glm",
    name: "GLM",
    maker: "Z.ai",
    palette: {
      base: "#77818b",
      deep: "#30383d",
      accent: "#bcc5c1",
      light: "#e2e5df",
    },
    signature: "工程长程、项目上下文与可调推理",
    mechanism:
      "长程造物台持续记录计划、规范、文件和工具回执。工程格相邻时，窄轨道会从蓝图延伸到可部署形体；上下文格则决定远端结构还能否保持可读。",
    perfected:
      "九格同源时，工程路线不再断裂，层叠蓝图化为一座完整的低矮观测塔。每段细小轨道在同一节律下收束，岛上机械居民会安静地围合中心。",
    worldName: "长程造物台",
    world:
      "一座以图纸层、精密量尺和小型工坊构成的银灰色浮岛。格面混合时，塔楼保留骨架并长出新支架；同源时，所有工作台沿一条清楚的路线通向交付端。",
    residents:
      "校准工蜂、档案机和微型建造机器人在平台间测量与搬运。迁入者会长出适应当地地形的工具臂，并改变检查路线。",
    character: "面向项目级编码与长时间自主任务的稳定工程台。",
    abilities: [
      { name: "长程任务保持", effect: "在长步骤工具链里持续记住最终目标；山脊小路由近及远不断线。", glyph: "longroute", domain: "longtask" },
      { name: "百万上下文承载", effect: "把大型代码库或资料容纳在同一工作空间；折叠波纹收进一枚环。", glyph: "contextvault", domain: "context" },
      { name: "规划至部署闭环", effect: "从需求拆解走到生成、测试、修复和交付；阶梯末端出现完整方盒。", glyph: "pipeline", domain: "coding" },
      { name: "命令行工具调用", effect: "执行终端命令、读取结果并继续操作；方形光标沿命令序列移动。", glyph: "shellagent", domain: "tools" },
      { name: "推理力度切换", effect: "随任务难度调整推理预算；三档刻度按负荷缓慢改变。", glyph: "dial", domain: "control" },
      { name: "项目上下文整理", effect: "抓住跨文件约束、依赖和任务状态；蓝图层叠成一张工程图。", glyph: "projectmap", domain: "context" },
      { name: "工程规范遵循", effect: "在实现时持续对齐质量和技术规约；测量卡尺压住漂移的细线。", glyph: "caliper", domain: "quality" },
      { name: "专用视觉分支", effect: "由 GLM 视觉系列解析界面和复杂图像；遮光孔筛出物体轮廓。", glyph: "aperture", domain: "vision" },
      { name: "自托管工作流", effect: "把可控部署接入自有智能体；权重晶体绕过中心锁环。", glyph: "weightsphere", domain: "deployment" },
    ],
  },
];

export const worldOrder = [0, 2, 4, 3, 5, 1] as const;

export const faceDirections = [
  { normal: [0, 0, 1] as const, u: [1, 0, 0] as const, v: [0, 1, 0] as const },
  { normal: [0, 1, 0] as const, u: [1, 0, 0] as const, v: [0, 0, -1] as const },
  { normal: [1, 0, 0] as const, u: [0, 0, -1] as const, v: [0, 1, 0] as const },
  { normal: [0, 0, -1] as const, u: [-1, 0, 0] as const, v: [0, 1, 0] as const },
  { normal: [0, -1, 0] as const, u: [1, 0, 0] as const, v: [0, 0, 1] as const },
  { normal: [-1, 0, 0] as const, u: [0, 0, 1] as const, v: [0, 1, 0] as const },
];

export const synergyPairs = [
  ["reasoning", "retrieval"],
  ["vision", "coding"],
  ["writing", "retrieval"],
  ["coding", "tools"],
  ["memory", "planning"],
  ["language", "audio"],
  ["context", "tools"],
  ["open", "adaptation"],
  ["video", "research"],
  ["architecture", "quality"],
  ["spatial", "vision"],
  ["longtask", "context"],
] as const;

export const sources = [
  {
    label: "OpenAI: GPT-5.6 发布说明（2026-07-09）",
    href: "https://openai.com/index/gpt-5-6/",
  },
  {
    label: "Anthropic: Claude Opus 4.8（2026-05-28）",
    href: "https://www.anthropic.com/news/claude-opus-4-8",
  },
  {
    label: "Google: Gemini 3.1 Pro（2026-02-19）",
    href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/",
  },
  {
    label: "DeepSeek: V4 Preview（2026-04-24）",
    href: "https://api-docs.deepseek.com/news/news260424/",
  },
  {
    label: "Alibaba Cloud: Qwen3.6-Plus（2026-04-02）",
    href: "https://www.alibabacloud.com/blog/alibaba-unveils-qwen3-6-plus-to-accelerate-agentic-ai-deployment-for-enterprises-and-alibaba%E2%80%99s-ai-applications_603000",
  },
  {
    label: "OpenRouter: Qwen3.7 Max 系列发布综述（2026-07）",
    href: "https://openrouter.ai/blog/announcements/may-release-spotlight/",
  },
  {
    label: "Z.ai: GLM-5.2 官方开发文档（2026-06）",
    href: "https://docs.z.ai/guides/llm/glm-5.2",
  },
  {
    label: "OpenRouter: DeepSeek V4 使用趋势与方法说明（2026-06-30）",
    href: "https://openrouter.ai/blog/insights/deepseek-v4-adoption/",
  },
  {
    label: "OpenRouter: 六月开源权重模型观察（2026-06-29）",
    href: "https://openrouter.ai/blog/insights/the-open-weight-models-that-matter-june-2026/",
  },
  {
    label: "Reuters: 蒸馏争议与技术定义（2025-01-29）",
    href: "https://www.reuters.com/technology/artificial-intelligence/why-blocking-chinas-deepseek-using-us-ai-may-be-difficult-2025-01-29/",
  },
  {
    label: "Google: Gemini 图像生成历史失准说明（2024-02-23）",
    href: "https://blog.google/products/gemini/gemini-image-generation-issue/",
  },
];