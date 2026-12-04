// ============================================================
//  Data layer: six AI families, 54 ability cells, combo rules,
//  worlds, passages and easter-egg hints.
//  AI index == cube face index == world index.
// ============================================================

export type Vec3 = [number, number, number];

export interface AIDef {
  key: string;
  name: string;
  maker: string;
  normal: Vec3; // world direction of this face
  u: Vec3; // face "right"
  v: Vec3; // face "up"
  accent: string; // brand accent (for UI / links)
  ground: string; // world plot ground colour
  rock: string; // island rock colour
  trim: string;
  skyTop: string;
  skyHor: string;
  skyBot: string;
  aurora: string;
  tempo: number; // creature tempo in this world
  why: string; // reason for selection
  background: string;
  persona: string;
  faceMechanism: string;
  peak: string;
  world: string;
  weather: string;
  creature: string;
}

// Face layout: Claude +X, GPT +Z, Gemini +Y, Grok -Z, DeepSeek -Y, Qwen -X
// (GPT and Grok sit on opposite faces: no thread connects them directly.)
export const AIS: AIDef[] = [
  {
    key: "claude",
    name: "Claude",
    maker: "Anthropic",
    normal: [1, 0, 0],
    u: [0, 0, -1],
    v: [0, 1, 0],
    accent: "#d97757",
    ground: "#e2c7a6",
    rock: "#a4583b",
    trim: "#f3e6d4",
    skyTop: "#d9a07c",
    skyHor: "#f2dcc0",
    skyBot: "#5a2c1e",
    aurora: "#ffd9b0",
    tempo: 0.72,
    why: "2026 年多个盲测榜单（LMArena 文本/编程/困难问题）的头部常客；Claude Code 让它成为智能体编程的标杆；以“宪法 AI”与安全研究立身。",
    background:
      "Anthropic 由前 OpenAI 研究者 Dario 与 Daniela Amodei 等人于 2021 年创立，主打可解释性与对齐研究。Claude 以长文写作、细腻语气、长上下文与编程智能体（Claude Code、Computer Use、MCP 协议）著称。品牌色是陶土橙与奶油纸色，标志是一枚手绘感的放射星芒。",
    persona: "温和、审慎、文学气质；像一位会反复推敲措辞的学者。",
    faceMechanism:
      "【宪法之息】整面以缓慢的暖色呼吸从中心向外扩散；落在 Claude 面上的外来格子会被“安抚”——动画节奏放慢约 20%，像在被要求三思而后行。",
    peak: "九格归位后，一枚巨大的奶油色星芒横跨整面缓缓旋转，九格各自的符号退为底纹；对应世界的星芒雕塑升起，天空出现杏色晨光带，学者们围拢在中央静立。",
    world: "陶土台地与奶油色沙地，纸灯笼与橄榄灌木点缀，天空是午后杏色。",
    weather: "暖色浮尘缓缓螺旋上升，像阳光里的书页尘埃。",
    creature: "披陶土兜帽的小学者（人类），步速最慢，遇到别人会频频点头。",
  },
  {
    key: "gpt",
    name: "GPT",
    maker: "OpenAI",
    normal: [0, 0, 1],
    u: [1, 0, 0],
    v: [0, 1, 0],
    accent: "#10a37f",
    ground: "#eef0ec",
    rock: "#b9bdb8",
    trim: "#ffffff",
    skyTop: "#c4d3cf",
    skyHor: "#f1f3f0",
    skyBot: "#6f7774",
    aurora: "#9fe8cf",
    tempo: 1.0,
    why: "ChatGPT 仍是用户规模最大、最出圈的 AI 产品；GPT 系列在综合榜单长期位列第一梯队，o 系列推理、Sora、Codex、语音与图像生成覆盖全模态。",
    background:
      "OpenAI 于 2015 年成立，2022 年底 ChatGPT 引爆生成式 AI 浪潮。GPT 系列是“通才”的代名词：对话、推理（o 系列）、图像生成、Sora 视频、高级语音、Codex 编程、深度研究与 Agent。视觉语言是极简黑白，加上早期 ChatGPT 的标志性青绿色，标志是六瓣交织的“绽放结”。",
    persona: "极简、干净、全能、主流；像一座白色的通用基础设施。",
    faceMechanism:
      "【通用调度】一道柔和的白色扫描光周期性横扫整面，依次“调度”每一格——象征一个模型统一路由所有任务。",
    peak: "九格归位后，一枚横跨整面的六瓣绽放结浮现并缓慢旋转，青绿色细线沿结的轮廓流动；世界中央的白瓷结雕塑升起，天空浮现极淡的薄荷色光带，白色机器人排成整齐的圆阵。",
    world: "白色大理石台面上立着整齐的瓷白方尖碑，每座都嵌有一道青绿光缝。",
    weather: "细小的白色雪絮安静飘落。",
    creature: "瓷白小机器人，青绿色面罩，步态匀速笔直。",
  },
  {
    key: "gemini",
    name: "Gemini",
    maker: "Google DeepMind",
    normal: [0, 1, 0],
    u: [1, 0, 0],
    v: [0, 0, -1],
    accent: "#8ab4ff",
    ground: "#c9cdf4",
    rock: "#4c4f9c",
    trim: "#f4c6dc",
    skyTop: "#4f59bf",
    skyHor: "#e0a3c2",
    skyBot: "#22245a",
    aurora: "#f7b8d6",
    tempo: 1.1,
    why: "Google 的旗舰模型系列，原生多模态与百万级上下文的代表；视觉、WebDev、长上下文榜单领先，并深度接入搜索、Android 与 Workspace，触达规模巨大。",
    background:
      "Gemini 由 Google DeepMind 研发（前身为 Bard），从第一代起就是“原生多模态”，以超长上下文（百万 token 级）、Deep Think、Veo 视频、Imagen / Nano Banana 图像、搜索锚定、Project Astra 实时视觉著称。品牌形象是蓝→紫→粉渐变的四芒星，名字取自“双子”。",
    persona: "灵动、虹彩、多面；双子座式的流动与融合。",
    faceMechanism:
      "【虹彩共享】一层蓝紫粉的虹彩渐变在整面上缓慢漂移，所有格子共享同一片光谱——多模态在同一空间里融合。",
    peak: "九格归位后，一枚巨大的渐变四芒星横跨整面呼吸；世界中的四芒星雕塑升至高处，双子精灵环绕起舞，天空出现粉色极光带。",
    world: "淡紫水晶高原，成对的虹彩晶塔，暮色天空里蓝与粉交汇。",
    weather: "四芒形的小星点在高空闪烁。",
    creature: "双子精灵：一蓝一粉两颗光点相互环绕飞行（奇幻生物）。",
  },
  {
    key: "grok",
    name: "Grok",
    maker: "xAI",
    normal: [0, 0, -1],
    u: [-1, 0, 0],
    v: [0, 1, 0],
    accent: "#9aa7c2",
    ground: "#2a2c32",
    rock: "#121317",
    trim: "#d6dae3",
    skyTop: "#0b0c10",
    skyHor: "#343a48",
    skyBot: "#050507",
    aurora: "#c8d2ea",
    tempo: 1.45,
    why: "xAI 依托 Colossus 超算快速迭代，Grok 长期位列各大榜单前十；与 X 平台实时数据深度绑定，“少过滤、爱吐槽”的个性辨识度极高。",
    background:
      "Grok 由 Elon Musk 创立的 xAI 推出，名字取自海因莱因《异乡异客》，设定上致敬《银河系漫游指南》。特点：接入 X 的实时信息流、DeepSearch、Think 推理、Imagine 图像/视频、语音伴侣，以及号称“最大限度求真”的叛逆幽默人格。视觉是纯黑与金属白，标志是一道斜线贯穿的圆。",
    persona: "黑色、锋利、躁动、反骨；带一点玩世不恭的幽默。",
    faceMechanism:
      "【实时脉冲】整面每隔几秒会有随机一格的边框被一道白色细光“刷新”——像 X 上永不停歇的实时动态。外来格子在这里节奏加快约 15%。",
    peak: "九格归位后，一枚横跨整面的斜线圆环浮现，环外有缓慢旋转的吸积细环；世界中央的黑曜石环雕升起，黑色天幕上出现一道冷白光带，机甲甲虫们围成一圈。",
    world: "黑色玄武岩台地、金属方尖塔与冷白指示灯，天空近乎全黑。",
    weather: "冷白色的风痕快速横掠而过。",
    creature: "黑色机甲甲虫（机械体），白色眼带，动作迅速、略带神经质。",
  },
  {
    key: "deepseek",
    name: "DeepSeek",
    maker: "DeepSeek（深度求索）",
    normal: [0, -1, 0],
    u: [1, 0, 0],
    v: [0, 0, 1],
    accent: "#4d6bfe",
    ground: "#b9c9f5",
    rock: "#1f3170",
    trim: "#9ad8ff",
    skyTop: "#1c3aa6",
    skyHor: "#86a9ff",
    skyBot: "#0a1440",
    aurora: "#9ad8ff",
    tempo: 0.9,
    why: "2025 年初 R1 以极低训练成本逼近顶级闭源模型，引发“斯普特尼克时刻”和英伟达单日大跌；此后 V3.x / V4 持续开源，是数学、性价比与开源权重的标志性力量。",
    background:
      "DeepSeek（深度求索）是来自杭州的研究型公司，以 MoE 混合专家、MLA 多头潜在注意力、FP8 低成本训练、GRPO 强化学习和开源权重闻名。R1 的“aha moment”成为推理模型史上的名场面。品牌是深钴蓝与一头鲸。",
    persona: "深海般安静、极致效率、工程师气质；少说话，多做事。",
    faceMechanism:
      "【稀疏激活】任一时刻只有少数几格被“路由”点亮，其余格子微微暗下，每隔数秒轮换——正是 MoE 只激活部分专家的工作方式。",
    peak: "九格归位后，一头巨大的白鲸剪影游过整面，水纹光斑铺满九格；世界中的鲸雕从水池中跃起并环岛巡游，天空泛起水蓝光带，小鲸群随之盘旋。",
    world: "淡蓝礁台上散布着圆形水池、海草与珊瑚，像被抬到空中的深海。",
    weather: "细小的气泡缓缓上浮。",
    creature: "空中游弋的小蓝鲸（奇幻生物）。",
  },
  {
    key: "qwen",
    name: "Qwen",
    maker: "阿里巴巴 · 通义千问",
    normal: [-1, 0, 0],
    u: [0, 0, 1],
    v: [0, 1, 0],
    accent: "#7b6cf6",
    ground: "#d3caff",
    rock: "#4a3a90",
    trim: "#f0e8ff",
    skyTop: "#4733b0",
    skyHor: "#cbb7ff",
    skyBot: "#1c1250",
    aurora: "#e3c8ff",
    tempo: 1.0,
    why: "全球开源生态的“地基”：据 2026 年公开报道，Qwen 占 Hugging Face 开源模型下载量过半，衍生模型 11 万～15 万以上，远超 Llama；多语言榜单领先。",
    background:
      "Qwen（通义千问）由阿里巴巴通义实验室研发，从 0.5B 到超大 MoE 全尺寸开源，覆盖 Qwen-VL 视觉、Qwen-Omni 全模态、Qwen-Coder、Qwen-Image（擅长中文文字渲染）、QwQ 推理与“混合思考”开关，支持上百种语言。品牌色是紫罗兰。",
    persona: "开放、繁衍、包容；像一棵不停分叉的家族树。",
    faceMechanism:
      "【开源涟漪】一圈圈淡紫涟漪从面中心向外扩散到每一格——开源权重被分发、再被无数人继续衍生。",
    peak: "九格归位后，一枚巨大的六角千问结横跨整面旋转；世界中央的六角塔增高并升起光环，天空泛起淡紫极光，水母灵围绕高塔缓缓盘旋。",
    world: "淡紫色的台地上立着六角小塔与灯笼，花瓣在空中飘落。",
    weather: "紫色花瓣随风摇曳飘落。",
    creature: "紫色水母灵（奇幻生物），其中一只长着 QwQ 表情。",
  },
];

// ---------------- capability tags ----------------
export const TAGS = ["语言", "推理", "视觉", "声音", "代码", "检索", "行动", "规模"];
export const T = { LANG: 0, REASON: 1, VISION: 2, AUDIO: 3, CODE: 4, SEARCH: 5, AGENT: 6, SCALE: 7 };
// perception -> reasoning -> expression -> action (used for relay direction)
export const TAG_RANK = [2, 1, 0, 0, 2, 0, 3, 1];

export interface Ability {
  id: number;
  ai: number;
  idx: number;
  name: string;
  tag: number;
  effect: string; // what it does
  visual: string; // what you see
}

const A = (name: string, tag: number, effect: string, visual: string) => ({ name, tag, effect, visual });

const RAW: { name: string; tag: number; effect: string; visual: string }[][] = [
  // ---------- Claude ----------
  [
    A("文心长卷", T.LANG, "长篇写作与文风控制", "三行衬线墨迹从左至右书写，笔锋有粗细起伏，笔尖墨点随行。"),
    A("Claude Code", T.CODE, "终端里的智能体编程", "终端提示符 “>” 后逐行敲出代码，块状光标闪烁。"),
    A("Artifacts 工件", T.VISION, "把回答渲染成可交互的小应用", "三张卡片层叠滑开，最上层卡片带标题栏与动态内容。"),
    A("Computer Use", T.AGENT, "像人一样操作电脑界面", "窗口框中，指针在目标之间移动并点击，点击处泛起涟漪。"),
    A("星芒内核", T.LANG, "Claude 的人格与表达核心", "十一道长短不一的放射星芒缓慢旋转、呼吸。"),
    A("宪法守护", T.REASON, "依据原则自我批判与对齐", "护环内的天平受扰后摆动，最终回到水平。"),
    A("长卷阅读", T.SEARCH, "超长上下文文档理解", "摊开的书页一页页翻过，底部是厚厚的书脊。"),
    A("扩展思考", T.REASON, "可见的长链深度思考", "阿基米德螺旋由内向外缓缓生长，思考的前端是一枚亮点。"),
    A("MCP 连接", T.AGENT, "模型上下文协议：连接外部工具", "插头与插座靠近、对接，接通时导线上有信号流过。"),
  ],
  // ---------- GPT ----------
  [
    A("对话", T.LANG, "自然对话与指令遵循", "对话气泡里三个点依次跳动——“正在输入”。"),
    A("o 系列推理链", T.REASON, "逐步推理求解难题", "五个节点组成的之字链被逐段点亮。"),
    A("图像生成", T.VISION, "文字生成图像", "像素噪点逐渐收敛成太阳与山的图像（扩散去噪）。"),
    A("高级语音", T.AUDIO, "实时语音对话", "五根声纹条随语调起伏，中间一根是青绿色。"),
    A("绽放结内核", T.SCALE, "规模定律：通用基座", "六个圆角环交织成的绽放结缓慢旋转。"),
    A("Sora 视频", T.VISION, "文字生成视频", "胶片带横向流动，每一帧里的小球位置都不同——连起来就是动画。"),
    A("Codex", T.CODE, "代码生成与修改", "带缩进的代码行逐行生成，新增行左侧出现青绿 diff 标记。"),
    A("深度研究", T.SEARCH, "多步联网检索与综述", "放大镜在资料点间巡游，被扫到的点变色并连线引用。"),
    A("ChatGPT Agent", T.AGENT, "自主完成多步任务", "指针依次移动到三个任务框并打勾。"),
  ],
  // ---------- Gemini ----------
  [
    A("原生多模态", T.VISION, "文本/图像/音频/视频同源理解", "圆、三角、方、波四种形态轮流平滑变形。"),
    A("百万上下文", T.SEARCH, "百万级 token 的超长记忆", "四行 token 方块源源不断流入右侧的上下文窗口，窗口逐渐被填满。"),
    A("Deep Think", T.REASON, "并行假设、择优收敛", "五条思路弧从一点发散再汇聚，其中被选中的一条高亮。"),
    A("Veo 视频", T.AUDIO, "带原生音频的视频生成", "画框中的播放键脉动，下方声波同步流动。"),
    A("四芒星内核", T.LANG, "Gemini 的多模态核心", "渐变底色上的四芒星呼吸，旁边两颗小星闪烁。"),
    A("Nano Banana", T.VISION, "对话式图像编辑", "一根金色香蕉轻摆，轮廓附近的像素被逐块重绘。"),
    A("搜索锚定", T.SEARCH, "用 Google 搜索为回答提供依据", "G 形圆环中，定位针落下、弹起涟漪。"),
    A("Project Astra", T.AGENT, "通过摄像头实时理解世界", "一只眼睛左顾右盼并眨眼，扫描线上下移动。"),
    A("Jules 异步编码", T.CODE, "后台并行处理编码任务", "三条进度条以不同速度推进，完成时打勾。"),
  ],
  // ---------- Grok ----------
  [
    A("X 实时流", T.SEARCH, "接入 X 平台实时信息", "帖子卡片不断向上滚动，偶有一条被高亮。"),
    A("Colossus 超算", T.SCALE, "超大规模 GPU 集群训练", "4×4 的 GPU 方阵上，亮度波斜向扫过，偶有过热单元。"),
    A("DeepSearch", T.SEARCH, "深度联网搜索", "雷达扫描扇面旋转，扫过的目标点亮起后渐隐。"),
    A("Fun 模式", T.LANG, "带吐槽的幽默人格", "歪着头的笑脸，不时眨一只眼，嘴角斜着上扬。"),
    A("斜线内核", T.REASON, "“最大限度求真”的核心", "一道斜线贯穿圆环，环外细微的吸积弧缓缓流转。"),
    A("Imagine", T.VISION, "图像与视频生成", "三层极光帘幕起伏，带竖向光丝纹理。"),
    A("Think", T.REASON, "强化推理模式", "闪电折线从顶端逐段劈下，再渐渐消散。"),
    A("语音伴侣", T.AUDIO, "拟人化语音陪伴", "心形随心跳轻轻搏动，心电线横穿而过。"),
    A("求真罗盘", T.SEARCH, "质疑与事实核查", "罗盘指针受扰后来回摆动，最终稳定指北。"),
  ],
  // ---------- DeepSeek ----------
  [
    A("MoE 混合专家", T.SCALE, "每次只激活少数专家", "环形排列的八个专家中，路由每次点亮两个并连线。"),
    A("MLA 潜在注意力", T.SCALE, "压缩 KV 缓存，降低显存", "六条线汇入中心小方块被压缩，再展开流向另一侧。"),
    A("R1 顿悟", T.REASON, "强化学习涌现的“aha moment”", "游走的散点忽然向中心聚拢，迸出一个小小的光芒。"),
    A("开源权重", T.CODE, "开放模型权重供所有人使用", "箱盖打开，权重小方块一个个向上飘出。"),
    A("深海鲸内核", T.LANG, "DeepSeek 的核心", "一头白鲸轻轻起伏摆尾，喷出水花，下方水波荡漾。"),
    A("极致性价比", T.SCALE, "以极低成本训练与推理", "成本柱一代代变矮，而性能线始终保持在高位。"),
    A("数学证明", T.REASON, "数学推理与形式化证明", "∑ 符号被一笔一画写出，最后亮起 QED 方块。"),
    A("DeepSeek Coder", T.CODE, "代码理解与生成", "一对花括号一开一合，中间代码行伸缩。"),
    A("GRPO 强化学习", T.REASON, "组内相对策略优化", "一组箭头射向靶心，每一轮的散布都比上一轮更小。"),
  ],
  // ---------- Qwen ----------
  [
    A("开源家族树", T.SCALE, "全尺寸开源与海量衍生模型", "一棵二叉树从根部逐层分叉生长，末梢结出果实。"),
    A("百语互通", T.LANG, "支持上百种语言", "多种文字符号环绕中心旋转，内圈小点反向转动。"),
    A("Qwen-VL", T.VISION, "视觉理解与目标定位", "取景框中，定位框逐渐收紧、锁定移动的物体。"),
    A("混合思考", T.REASON, "快思考/慢思考一键切换", "开关在两档间切换：快档是疾行的虚线，慢档是起伏的思考波。"),
    A("千问结内核", T.LANG, "Qwen 的核心", "三条折臂交织成六角结缓慢旋转。"),
    A("Qwen-Omni", T.AUDIO, "听、看、说的全模态", "左侧声波弧与右侧画面框交替脉动。"),
    A("Qwen-Image", T.VISION, "擅长中文文字渲染的图像生成", "一笔一画写出“问”字，最后盖上一枚小印。"),
    A("QwQ 深思", T.REASON, "开源推理模型 QwQ", "QwQ 表情：Q 形眼睛会眨，嘴是一个 w，带两团腮红。"),
    A("工具调用", T.AGENT, "函数调用与智能体工具链", "一大一小两枚齿轮啮合转动。"),
  ],
];


export const ABILITIES: Ability[] = [];
RAW.forEach((list, ai) =>
  list.forEach((a, idx) => {
    ABILITIES.push({ id: ai * 9 + idx, ai, idx, ...a });
  })
);

// ---------------- combo rules ----------------
// type: 1 同源共鸣 2 接力 3 融合 4 增益 5 同频
export const LINK_NAMES = ["", "同源共鸣", "接力", "融合", "增益", "同频"];
export const LINK_DESC = [
  "",
  "相邻两格来自同一 AI：一条稳定的同色细脉连接二者，亮度缓慢向外流动。",
  "互补能力相邻：信息从“感知”端流向“行动”端（检索/视觉/声音 → 推理 → 语言/代码 → 行动），光点沿方向在两格之间穿行。",
  "强协同能力相邻：两种颜色的细线互相缠绕成辫，双方的点缀色也会向对方偏移，融合成新的色调。",
  "“规模”类格子（算力、MoE、规模定律等）为邻居加速：交界处出现流动的人字纹，邻居的动画节奏提升。",
  "不同 AI 的同类能力相邻：交界处出现同心波纹，二者动画相位同步，像在交叉验证。",
];

export interface PairRule {
  type: number;
  name: string;
}
const PAIRS: Record<string, PairRule> = {};
const P = (a: number, b: number, type: number, name: string) => {
  const k = a < b ? `${a}-${b}` : `${b}-${a}`;
  PAIRS[k] = { type, name };
};
P(T.LANG, T.REASON, 3, "论证写作");
P(T.LANG, T.VISION, 2, "看图说话");
P(T.LANG, T.AUDIO, 3, "同声传译");
P(T.LANG, T.CODE, 2, "自然语言编程");
P(T.LANG, T.SEARCH, 2, "引用式回答");
P(T.LANG, T.AGENT, 2, "指令执行");
P(T.REASON, T.VISION, 2, "视觉推理");
P(T.REASON, T.CODE, 3, "自主调试");
P(T.REASON, T.SEARCH, 3, "深度研究");
P(T.REASON, T.AGENT, 3, "规划-执行");
P(T.VISION, T.AUDIO, 3, "视听合成");
P(T.VISION, T.CODE, 2, "截图生码");
P(T.VISION, T.SEARCH, 2, "以图搜图");
P(T.VISION, T.AGENT, 2, "屏幕操控");
P(T.AUDIO, T.SEARCH, 2, "语音搜索");
P(T.AUDIO, T.AGENT, 2, "语音助理");
P(T.CODE, T.SEARCH, 2, "文档检索补全");
P(T.CODE, T.AGENT, 3, "自动化流水线");
P(T.SEARCH, T.AGENT, 2, "联网代理");
// REASON+AUDIO, AUDIO+CODE: intentionally no reaction

export interface LinkResult {
  type: number;
  dir: number; // +1 outward from a to b, -1 inward, 0 both
  name: string;
}

export function linkBetween(a: Ability, b: Ability): LinkResult {
  if (a.ai === b.ai) return { type: 1, dir: 0, name: "同源共鸣" };
  if (a.tag === T.SCALE || b.tag === T.SCALE) {
    if (a.tag === b.tag) return { type: 5, dir: 0, name: "算力同频" };
    return { type: 4, dir: a.tag === T.SCALE ? 1 : -1, name: "规模增益" };
  }
  if (a.tag === b.tag) return { type: 5, dir: 0, name: "交叉验证" };
  const k = a.tag < b.tag ? `${a.tag}-${b.tag}` : `${b.tag}-${a.tag}`;
  const r = PAIRS[k];
  if (!r) return { type: 0, dir: 0, name: "" };
  let dir = 0;
  if (r.type === 2) {
    const ra = TAG_RANK[a.tag];
    const rb = TAG_RANK[b.tag];
    dir = ra < rb ? 1 : ra > rb ? -1 : 0;
  }
  return { type: r.type, dir, name: r.name };
}

export const PAIR_LIST = Object.entries(PAIRS).map(([k, v]) => {
  const [a, b] = k.split("-").map(Number);
  return { a: TAGS[a], b: TAGS[b], ...v };
});

// ---------------- passages & eggs ----------------
export const PASSAGE_NAME = "语脉（Latent Threads）";
export const PASSAGE_DESC =
  "六个世界之间由十二条“语脉”相连——每两个相邻面对应的世界之间一条。它们是极细的光丝，颜色从一端世界渐变到另一端，偶有一粒微光沿丝流过；两端的岛缘各有一枚小小的环门，颜色是对面世界的主色。居民从环门进入语脉，沿弧线走（或游、或飘）到另一个世界。相对的两个面（Claude↔Qwen、GPT↔Grok、Gemini↔DeepSeek）之间没有直连语脉，只能绕行。";

export const HYBRID_DESC =
  "迁移不是同化：居民在异乡停留时，身体颜色会逐渐向所在世界（由该面当前的格子构成混合而成）的色调偏移，头顶出现一枚异乡色的小光环；行为也会染上当地气质——在 Grok 世界走得更快且带点抖动，在 Claude 世界放慢并时常停下，在 DeepSeek 世界走路会左右摇摆如同游泳，在 Gemini 世界飞行者会绕小圈。回到故乡后，这些痕迹会慢慢褪去，但不会立刻消失。影响也是双向的：每位访客都会把一小片故乡的天气带进当地（例如 Qwen 的水母灵来到 Grok 世界，冷白风痕里就会飘起几片紫色花瓣），访客离开，这片天气也随之离开。";

export const EGG_HINTS: { title: string; hint: string }[] = [
  { title: "冤家路窄", hint: "盯住 GPT 世界与 Claude 世界之间的那条语脉。每隔一两分钟，会有一位白色机器人和一位陶土学者同时踏上它，在半路相遇——停顿、对视、一个点头、一个歪头，然后各自侧身让过。（2021 年 Anthropic 创始团队出走 OpenAI；2026 年超级碗广告互呛。）" },
  { title: "蒸馏", hint: "DeepSeek 世界的一角有一台小小的铜色蒸馏器。看看 GPT 与 Claude 通往 DeepSeek 的语脉上，是什么在一滴一滴地往下流。（OpenAI 自 2025 年起、Anthropic 于 2026 年 2 月相继公开指控“蒸馏”。）" },
  { title: "没有广告", hint: "GPT 世界的角落立着一块会换色的小广告牌；Claude 世界同样的位置，只有一个空空的画框。" },
  { title: "你说得完全正确！", hint: "Claude 的小学者遇到任何人靠近，都会忍不住点头。" },
  { title: "Strawberry", hint: "GPT 世界角落的草莓植株上有三颗草莓——其中一颗时隐时现。数一数，到底有几个 r？" },
  { title: "Golden Gate Claude", hint: "Claude 世界的一角藏着一座小小的橙色金门大桥。" },
  { title: "Project Vend", hint: "Claude 世界还有一台小售货机，旁边放着一块沉甸甸的钨立方。" },
  { title: "Claude Plays Pokémon", hint: "Claude 世界的岛缘下方，挂着一颗红白相间的小球。" },
  { title: "Nano Banana", hint: "Gemini 世界的角落躺着一根香蕉。" },
  { title: "胶水披萨与望远镜", hint: "Gemini 世界还有一块披萨、一只小胶水瓶，以及一架对准一颗小行星的望远镜。（AI 概览建议往披萨里加胶水；Bard 首秀答错了 JWST 的问题。）" },
  { title: "Don't Panic / 42", hint: "Grok 世界的角落有一条恰好由 42 颗小石子排成的螺旋，天空中还有一辆红色跑车在绕行。" },
  { title: "斯普特尼克时刻", hint: "DeepSeek 世界的上空，有一颗带四根天线的小卫星在绕行。" },
  { title: "千问", hint: "Qwen 世界的空中悬着一枚问号；水母灵中有一位长着 QwQ 的脸。" },
  { title: "隔面相望", hint: "GPT 与 Grok 位于魔方的相对两面，它们的世界之间没有任何直连语脉。" },
];

export const CONTROLS_DESC = [
  "拖拽魔方以外的空白处：360° 自由旋转观察整个世界；滚轮 / 双指捏合：缩放远近。",
  "直接按住魔方的某一格并拖动：转动该格所在的行或列。中层（含中心格）是各面之“魂”，固定不动，拖动时会轻轻回弹。",
  "长时间不操作，世界会自己运转：周期性随机打乱、停留展示组合效果、再缓慢复原；有时只沿一个轴打乱，让两面保持完满态。",
  "右上角的 ↺：以缓慢到中等的速度逐步还原整个魔方（倒放所有扭动）。i：打开本说明。随时可以伸手扭动，自动过程会立刻让位。",
];
