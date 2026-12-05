export type Form = {
  id: string;
  roman: string;
  name: string;
  title: string;
  image: string;
  color: string;
  essence: string;
  appearance: string;
  ability: string;
  cost: string;
  quote: string;
  stats: [number, number, number];
};

export const forms: Form[] = [
  {
    id: "mortal",
    roman: "I",
    name: "凡尘",
    title: "尚未被命名的天赋",
    image: "./images/form-mortal.jpg",
    color: "#a2b1b4",
    essence: "潜藏的锋芒",
    appearance:
      "银发松松束起，黑色旧袍上只剩几道磨损的金线。左手总握着一本没有封面的书，瞳孔深灰，唯有在夜里透出微弱的琥珀色。他刻意收敛身形，走在人群里，像一个刚刚失去故乡的年轻旅人。",
    ability:
      "「余光」：看见事物尚未发生的裂缝。可预读对手下一次动作的意图，并在三息内找到环境中的破绽。并非预言未来，而是极端敏锐的观察。",
    cost: "无法主动关闭对细节的感知。人群中的谎言、恐惧与虚伪会同时涌入，长时间停留会令他陷入深度疲惫。",
    quote: "我还没有名字，所以世界暂时不能定义我。",
    stats: [32, 78, 96],
  },
  {
    id: "rebel",
    roman: "II",
    name: "逆焰",
    title: "不肯低头的反叛",
    image: "./images/form-rebel.jpg",
    color: "#d06a62",
    essence: "对旧秩序的拒绝",
    appearance:
      "黑袍撕开，内衬化为暗红。左眼燃起赤金裂纹，银发在无风处逆向飞扬。肩上横着黑铁长剑，碎裂的红色光环悬于身后。每一次拒绝一道命令，光环便多断开一节。",
    ability:
      "「断誓」：斩断施加于自身的强制契约、心灵支配与奴役印记。对同伴生效时，必须由对方亲自选择接受；他不把解放变成另一种命令。",
    cost: "愤怒越盛，辨别敌人与异议者的能力越弱。若连续使用三次断誓，下一次攻击将不再区分盟友与敌人。",
    quote: "你可以命令我的身体，前提是它还听我的。",
    stats: [82, 94, 62],
  },
  {
    id: "poet",
    roman: "III",
    name: "无涯",
    title: "星空下的游离者",
    image: "./images/form-poet.jpg",
    color: "#89aab9",
    essence: "自由与敏感的共生",
    appearance:
      "宽大的墨蓝长袍随水汽飘动，衣边绣着只有月光下才显现的星图。双瞳变为银白，发间缠一支枯枝。没有盔甲，也没有王冠。身边漂浮着一卷空白的墨书，写下的字会化作飞鸟。",
    ability:
      "「万物自流」：暂时放弃控制，让环境中的风、水、光与因果自行组织，形成一条安全的通路。可穿过封锁、避开必然命中的攻击，并在战场中创造片刻宁静。",
    cost: "进入此态时，无法强行改变他人的意志。过度沉溺于自由会失去行动的边界，让敌人获得整整一息的准备时间。",
    quote: "我爱这片星空，也允许它与我无关。",
    stats: [48, 86, 100],
  },
  {
    id: "awakened",
    roman: "IV",
    name: "觉照",
    title: "看见命运裂缝的人",
    image: "./images/form-awakened.jpg",
    color: "#d2ad6c",
    essence: "将知识化为力量",
    appearance:
      "金色裂纹沿左颊向胸口延展，像正在生长的星图。黑袍表面浮现流动的几何纹路，一轮残缺的金环悬在脑后。右手周围有缓慢旋转的命线，触碰时会发出极轻的琴弦声。",
    ability:
      "「拆界」：将一个局部规则拆解为可观察的条件。可暂停法阵、逆转重力、看穿伪装；每次只能拆解一条规则，且必须先理解它的运行方式。",
    cost: "理解即承担。每次拆界都会留下相应的记忆负担，过度使用后，他会开始混淆自己的经历与他人被抹去的过去。",
    quote: "所谓不可违逆，只是还没有被理解。",
    stats: [78, 98, 87],
  },
  {
    id: "sovereign",
    roman: "V",
    name: "无冕",
    title: "以自身为王座",
    image: "./images/form-sovereign.jpg",
    color: "#d6b477",
    essence: "统治与创造的双刃",
    appearance:
      "银发垂至腰际，黑金法袍如凝固的夜空。肩甲刻着自创的星轨，冠冕悬空而不落于头顶，象征他不接受任何授予的王权。琥珀双瞳中，能看见细小的日蚀。周身七环缓转，形成无声的王座。",
    ability:
      "「自定域」：以自身意志建立局部秩序。在领域内，他可重定敌我、速度与重力的优先级；但每一条规则都必须公开宣示，且他本人不能例外。",
    cost: "领域越大，承受的因果越重。若规则出现矛盾，领域会从内部崩塌；他必须亲手收回每一条承诺。",
    quote: "王座不是给我的。我坐下，便是王座。",
    stats: [98, 100, 82],
  },
  {
    id: "judge",
    roman: "VI",
    name: "寂照",
    title: "冷静的终极审判",
    image: "./images/form-judge.jpg",
    color: "#c2bda4",
    essence: "理性与疯狂的平衡",
    appearance:
      "黑袍变为层叠的祭仪长衣，金线从胸口向四肢展开，构成严整的几何图形。双目一金一黑，表情近乎静止。冠冕不再完整，只余七根悬空的金刺。手中细链连接着所有尚未兑现的承诺。",
    ability:
      "「审度」：将目标的行为、选择与代价投射为一座可见的天平。可剥夺基于谎言的权力，并让违背自身誓言者承受反噬。审度不判断善恶，只判断一致性。",
    cost: "天平同时审视他自己。任何未偿还的代价都会立即转化为伤害；在此态下，他无法说谎，也无法逃避自己的决定。",
    quote: "我不问你是否无辜。我问你是否承认自己的选择。",
    stats: [94, 96, 90],
  },
  {
    id: "void",
    roman: "VII",
    name: "归虚",
    title: "万象终处的自由",
    image: "./images/form-void.jpg",
    color: "#b8c6d5",
    essence: "毁灭与再生的同一面",
    appearance:
      "身体边缘逐渐散为星尘，银发如液态月光，黑袍中流动着极细的金色裂隙。头顶是一轮黑日，日蚀光环不断碎裂又重聚。站立时没有阴影，脚下的空间像被轻轻揭开的纸。",
    ability:
      "「归零」：将一个已被完全理解的封闭世界还原为未定义状态。不是随意抹消，而是撤去所有旧规则，保留重新选择的可能。需要七次自愿的代价确认。",
    cost: "归零会永久抹去他在该世界的身份与记忆。若中途犹豫，崩塌会反向吞噬自身。归虚不是胜利形态，而是他最昂贵的选择。",
    quote: "若终点只剩我一人，我也愿把自己还给空白。",
    stats: [100, 100, 100],
  },
];

export type Skill = {
  id: string;
  name: string;
  english: string;
  type: "主动" | "被动" | "终极";
  icon: string;
  description: string;
  detail: string;
  cost: string;
  cooldown: string;
  range: string;
  synergy: string;
  tags: string[];
};

export const skills: Skill[] = [
  {
    id: "rift",
    name: "命隙",
    english: "FATE RIFT",
    type: "主动",
    icon: "scan",
    description: "看见必然之中的一线裂缝，切开命运的既定轨迹。",
    detail:
      "在视野内标记一处因果裂隙。三息内，下一次攻击可穿过目标的防御，直接作用于其规则核心。裂隙只对已观察过的规则有效。",
    cost: "18 意志",
    cooldown: "8 秒",
    range: "30 米",
    synergy: "与「断誓」联动，可同时破除一层强制契约。",
    tags: ["单体", "破防", "觉照"],
  },
  {
    id: "oath",
    name: "断誓",
    english: "OATHBREAKER",
    type: "主动",
    icon: "flame",
    description: "斩断不自愿的契约，让束缚回到施加者身上。",
    detail:
      "以黑剑划开一道赤金裂痕，解除自身或自愿盟友的控制效果。对施加者造成等量的规则反噬；不对自愿签订且未被欺骗的契约生效。",
    cost: "24 意志",
    cooldown: "12 秒",
    range: "15 米",
    synergy: "连续使用三次会进入逆焰状态，并增加误伤风险。",
    tags: ["解控", "反噬", "逆焰"],
  },
  {
    id: "flow",
    name: "万物自流",
    english: "LET IT FLOW",
    type: "主动",
    icon: "wind",
    description: "放弃强行控制，让风、水与因果自行开出一条路。",
    detail:
      "在六息内化作可穿过障碍的墨蓝残影。期间移动不受地形限制，受到的首次攻击转化为一次位移。主动攻击会提前结束此状态。",
    cost: "22 意志",
    cooldown: "16 秒",
    range: "自身",
    synergy: "与「无界袍」联动时，位移可携带一名自愿同伴。",
    tags: ["位移", "闪避", "无涯"],
  },
  {
    id: "domain",
    name: "自定域",
    english: "SOVEREIGN DOMAIN",
    type: "主动",
    icon: "orbit",
    description: "宣示规则，以自己的意志重排局部世界。",
    detail:
      "展开半径二十米的七环领域。最多宣示三条局部规则，如重力反转、速度减半或禁用远程攻击。规则对归墟自身同样生效，持续十二息。",
    cost: "40 意志",
    cooldown: "30 秒",
    range: "20 米",
    synergy: "与「审度」联动，违背宣示的目标将受到双倍反噬。",
    tags: ["领域", "控制", "无冕"],
  },
  {
    id: "judgement",
    name: "审度",
    english: "THE MEASURE",
    type: "主动",
    icon: "scale",
    description: "将选择与代价置于天平，令虚假的权威失衡。",
    detail:
      "锁定一名目标，揭示其最近一次承诺与实际行动。若二者冲突，目标的增益被清除并获得三息沉默；若一致，归墟自身承受一次等量反噬。",
    cost: "28 意志",
    cooldown: "18 秒",
    range: "25 米",
    synergy: "与「缺位冕」联动，可同时审视最多三名目标。",
    tags: ["审判", "净化", "寂照"],
  },
  {
    id: "sword",
    name: "无终一斩",
    english: "ENDLESS EDGE",
    type: "主动",
    icon: "sword",
    description: "一剑斩开概念的边界，而非仅仅斩开肉身。",
    detail:
      "以无终剑划出一道黑金弧线，对路径上的目标造成高额伤害，并切断一个持续效果。剑光会沿目标的自我矛盾延伸，最多连接三个目标。",
    cost: "32 意志",
    cooldown: "14 秒",
    range: "直线 18 米",
    synergy: "命隙标记的目标会受到额外的真实伤害。",
    tags: ["伤害", "连锁", "无冕"],
  },
  {
    id: "insight",
    name: "余光",
    english: "AFTERIMAGE",
    type: "被动",
    icon: "eye",
    description: "在所有人尚未察觉之前，看见变化的最初征兆。",
    detail:
      "每当敌人准备一次高威胁动作时，归墟获得三息预警。首次闪避成功后，下一次主动技能消耗降低百分之二十。此能力不提供确定的未来。",
    cost: "无",
    cooldown: "常驻",
    range: "视野内",
    synergy: "与「回声石」联动，可保留最近一次预警的影像。",
    tags: ["感知", "闪避", "凡尘"],
  },
  {
    id: "resolve",
    name: "不息",
    english: "UNYIELDING",
    type: "被动",
    icon: "mountain",
    description: "明知代价，仍把下一步走完。绝望不再中断行动。",
    detail:
      "生命低于三分之一时，意志恢复速度提升百分之五十。首次致命伤害会被转化为一次短暂的静止；静止结束后，必须主动选择继续或撤退。",
    cost: "无",
    cooldown: "每场一次",
    range: "自身",
    synergy: "与「逆时砂」联动，可延长静止时间。",
    tags: ["生存", "意志", "凡尘"],
  },
  {
    id: "crown",
    name: "孤高",
    english: "THE LONELY HEIGHT",
    type: "被动",
    icon: "crown",
    description: "越接近顶点，越难被外界定义，也越难被理解。",
    detail:
      "免疫基于身份、血统与神权的强制判定。对来自群体的增益与减益各降低百分之三十。独立行动时，技能威力提升百分之十。",
    cost: "无",
    cooldown: "常驻",
    range: "自身",
    synergy: "与「缺位冕」联动，可将孤高的增益共享给一名同伴。",
    tags: ["抗性", "独行", "无冕"],
  },
  {
    id: "echo",
    name: "万灵共鸣",
    english: "RESONANCE",
    type: "被动",
    icon: "sparkles",
    description: "矛盾不会抵消。它们在同一具身体里彼此共鸣。",
    detail:
      "每次切换形态，保留上一形态百分之十的核心属性，最多叠加三层。切换后两息内获得一次短暂的免控，但不能连续切换同一形态。",
    cost: "无",
    cooldown: "切换间隔 6 秒",
    range: "自身",
    synergy: "七种形态均可作为起点，不存在唯一正确的成长路线。",
    tags: ["形态", "共鸣", "全形态"],
  },
  {
    id: "zero",
    name: "归零",
    english: "RETURN TO ZERO",
    type: "终极",
    icon: "eclipse",
    description: "撤去旧世界的全部规则，留下重新选择的可能。",
    detail:
      "对一个完全理解的封闭领域施放。七次自愿确认后，领域内所有规则、身份与因果被还原为空白。归墟永久失去在该领域的记忆；他不能指定新世界的结果。",
    cost: "全部意志与一段记忆",
    cooldown: "每个世界一次",
    range: "封闭领域",
    synergy: "需要「未成书」记录完整规则，且至少一名同伴见证。",
    tags: ["终极", "归虚", "不可逆"],
  },
  {
    id: "rebirth",
    name: "余烬重生",
    english: "EMBER REBIRTH",
    type: "终极",
    icon: "sunrise",
    description: "不复活旧的自己，而让新的可能从残余中生长。",
    detail:
      "将当前形态的全部力量注入一处自愿选择的余烬。三息后，归墟以凡尘形态重生，保留一项由自己选定的能力。重生不抹去代价，只改变承载它的方式。",
    cost: "当前形态",
    cooldown: "每个世界一次",
    range: "自身",
    synergy: "若携带「回声石」，可保留一段重要记忆。",
    tags: ["终极", "重生", "全形态"],
  },
];

export type Relic = {
  id: string;
  name: string;
  type: string;
  icon: string;
  rarity: string;
  description: string;
  effect: string;
  cost: string;
  origin: string;
  image?: string;
};

export const relics: Relic[] = [
  {
    id: "endless",
    name: "无终",
    type: "主武器 · 长剑",
    icon: "sword",
    rarity: "唯一",
    description: "一柄从未完整的剑。剑身的裂纹，是被它斩开的规则。",
    effect: "无终一斩可额外切断一个持续效果。对已被理解的规则造成真实伤害。",
    cost: "每次斩断规则，剑身便多一道裂纹；裂纹贯穿剑身时，必须重新理解它。",
    origin:
      "归墟第一次拒绝神谕时，神谕的最后一笔凝成了剑柄。剑刃始终指向尚未被定义的方向。",
    image: "./images/relic-sword.jpg",
  },
  {
    id: "crown",
    name: "缺位冕",
    type: "冠饰 · 权柄",
    icon: "crown",
    rarity: "唯一",
    description: "没有王能戴上的冠冕。它只悬在不接受王权者的头顶。",
    effect: "审度可同时作用于三名目标；免疫来自神权与血统的强制判定。",
    cost: "佩戴者必须公开宣示自己的规则。任何隐瞒都会使冠冕暂时失效。",
    origin:
      "旧王朝崩塌后，七位继承人争夺王冠。归墟将它熔成七根金刺，再也没有人能完整戴上。",
  },
  {
    id: "book",
    name: "未成书",
    type: "道具 · 规则记录",
    icon: "book",
    rarity: "传说",
    description: "每一页都在等待被理解。写满之日，就是世界被重写之时。",
    effect:
      "记录已观察的规则，施放拆界时可减少百分之二十五意志消耗。归零需要完整记录。",
    cost: "书页记录越多，归墟越容易混淆自己的记忆与书中的记忆。",
    origin:
      "凡尘时期，他把观察到的世界写进一本无名书。后来，书开始自行记录他不愿承认的选择。",
  },
  {
    id: "echo",
    name: "回声石",
    type: "道具 · 记忆容器",
    icon: "gem",
    rarity: "传说",
    description: "一颗不反射光、只反射记忆的黑色晶石。",
    effect: "保留最近一次预警影像；余烬重生时可携带一段重要记忆。",
    cost: "每次提取记忆，石中都会永久失去另一段等量的记忆。",
    origin:
      "他在一座被遗忘的城中拾到。石内有一段陌生人的笑声，直到今天仍无法辨认是谁。",
  },
  {
    id: "robe",
    name: "无界袍",
    type: "法袍 · 自由之衣",
    icon: "wind",
    rarity: "史诗",
    description: "衣角没有终点，穿上它的人也不必被世界框住。",
    effect: "万物自流可携带一名自愿同伴；位移后的首次攻击获得短暂无敌。",
    cost: "无法在任何封闭契约中生效。穿戴者必须始终保留离开的可能。",
    origin:
      "一位不愿留下姓名的织者，用七种不同世界的夜色织成。归墟以一段真实的记忆交换。",
  },
  {
    id: "sand",
    name: "逆时砂",
    type: "道具 · 时间残片",
    icon: "hourglass",
    rarity: "史诗",
    description: "沙漏里的沙向上流动，却从不回到昨日。",
    effect: "不息触发时延长静止时间三息；可在静止中观察一次行动的后果。",
    cost: "每次观察，现实中的一段时间会永久消失，无法被任何能力找回。",
    origin:
      "从一颗停止转动的星辰中取出。它只能让人看见代价，不能替人承担代价。",
  },
];

export const principles = [
  {
    id: "gift",
    number: "01",
    title: "天赋不是资格，是负债",
    keyword: "天生的高贵",
    text: "归墟相信天赋确实不平等：有人生来便能看见更远的裂缝。但这种敏锐不是免于承担的特权，而是一笔必须偿还的债。他的高贵来自创造尺度与承受代价的能力，不来自血统、称号或多数人的认可。",
  },
  {
    id: "order",
    number: "02",
    title: "秩序由选择生长",
    keyword: "自发的秩序",
    text: "他不相信一张完美的蓝图能替所有人决定生活。真正的秩序来自无数个体的交换、冲突与试错。他可以统治，却不能替世界预先写好结局；当自己的规则开始窒息创造，他必须亲手拆掉它。",
  },
  {
    id: "rebellion",
    number: "03",
    title: "反叛不是破坏的许可证",
    keyword: "不妥协的意志",
    text: "世俗法律、神权与群体的赞许，都不自动成为他的约束。他会主动寻找旧秩序的裂缝，在理解与准备之后拆毁它。反叛本身也不神圣：他必须知道谁在承受代价，以及拆掉之后留下什么。忍耐是他最锋利的武器之一。",
  },
  {
    id: "freedom",
    number: "04",
    title: "自由与统治，同在一体",
    keyword: "矛盾的共生",
    text: "他渴望绝对自由，也渴望成为最高的秩序。他相信天赋、道德强度与疯狂的意志决定高贵；创造规则者有权统治放弃判断者。在他的自定秩序中，自愿臣服者可被支配乃至奴役，成为秩序的零件。但贵贱不由血统决定，任何真正超越他的存在，都有资格取代他。",
  },
  {
    id: "romance",
    number: "05",
    title: "宇宙可计算，热爱不可计算",
    keyword: "理性中的浪漫",
    text: "他用精确的观察拆解星轨，也会为一片落叶停留。知识不是冰冷的铠甲，而是抵达更深感受的道路。他不鄙视敏感与忧伤：正是这些无法量化的东西，让他不愿随意毁灭世界。",
  },
  {
    id: "end",
    number: "06",
    title: "意义不必等到终点",
    keyword: "绝望中的坚持",
    text: "他知道自己可能永远无法抵达终极，也知道选择可能没有回报。绝望不是停止的理由。他在重复中寻找新的细节，在失败中保留尊严；即使最终归于空白，也要让每一步都属于自己。",
  },
];

export const stats = [
  { label: "力量", value: 98 },
  { label: "意志", value: 100 },
  { label: "智识", value: 96 },
  { label: "感知", value: 94 },
  { label: "创造", value: 97 },
  { label: "统御", value: 99 },
];

export const navItems = [
  { id: "overview", label: "角色总览", icon: "user", number: "01" },
  { id: "philosophy", label: "命格与哲学", icon: "compass", number: "02" },
  { id: "forms", label: "七重形态", icon: "layers", number: "03" },
  { id: "abilities", label: "神通与技能", icon: "sparkles", number: "04" },
  { id: "relics", label: "神兵与道具", icon: "sword", number: "05" },
  { id: "world", label: "世界与敌我", icon: "globe", number: "06" },
  { id: "simulation", label: "命途演算", icon: "gitbranch", number: "07" },
];
