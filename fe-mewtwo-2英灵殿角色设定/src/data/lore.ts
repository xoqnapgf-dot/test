export const profile = {
  name: "归墟",
  title: "无冕之主",
  english: "THE UNBOUND",
  age: "年龄未定",
  origin: "天外 · 无名之境",
  alignment: "自定秩序",
  rank: "超越者",
  nature: "天赋 / 意志 / 创造",
  description: "他不是被选中的人。\n他是拒绝被选择的人。",
  bio: "天赋为刃，意志为界。他将自由与统治、理性与疯狂、温柔与毁灭，熔为同一种力量。不臣服于天命，也不将自己的尺度强加于星空。唯有选择，才是他承认的命运。",
};

export const world = {
  title: "万象界",
  subtitle: "一个由未完成的规则构成的世界",
  description:
    "万象界没有创世神，只有一层层被后人误认为永恒的规则。星辰是旧世界留下的残片，城邦在规则的裂缝里生长。归墟诞生于一处尚未被命名的边界，因此没有人能用出身定义他。",
  factions: [
    {
      name: "衡律院",
      role: "秩序的守门人",
      icon: "scale",
      stance: "宿敌",
      description:
        "相信规则一旦确立便不可更改。视归墟为世界稳定性的威胁，却不得不承认，他能看见他们看不见的裂缝。",
      relation: "他尊重他们的严谨，憎恶他们将严谨变成枷锁。",
    },
    {
      name: "自由港",
      role: "无主的交换之地",
      icon: "compass",
      stance: "不稳定的盟友",
      description:
        "一座没有城主的港口，所有交易与秩序都由参与者自行形成。归墟在这里学会了等待，也第一次理解了自发的秩序。",
      relation: "他保护这里的自由，却拒绝成为港口的主人。",
    },
    {
      name: "灰烬议会",
      role: "旧世界的残余",
      icon: "flame",
      stance: "可利用的对手",
      description:
        "由被旧秩序抛弃者组成，渴望推翻一切。他们敬畏归墟的力量，却误以为毁灭本身就是答案。",
      relation: "他可以与他们同行，但不会替他们决定新世界。",
    },
  ],
  timeline: [
    {
      era: "序章",
      title: "无名之境",
      text: "他在一处没有规则的边界醒来，手中只有一本空白的书。第一件事不是寻找父母，而是给自己命名。",
    },
    {
      era: "裂隙",
      title: "第一次拒绝",
      text: "衡律院试图将他的天赋纳入神谕。他拒绝了，斩断契约，剑柄由最后一笔神谕凝成。",
    },
    {
      era: "逆行",
      title: "七重共鸣",
      text: "在自由港与灰烬议会之间，他没有选择阵营，而是让七种互相冲突的意志在身体里共存。",
    },
    {
      era: "终章",
      title: "尚未写下的结局",
      text: "世界的最后一道规则已被他看清。他没有立刻出手。因为真正的选择，应该发生在理解之后。",
    },
  ],
};

export type Choice = {
  label: string;
  text: string;
  effect: { order: number; freedom: number; fire: number; warmth: number };
  insight: string;
};
export type Scenario = {
  id: string;
  title: string;
  context: string;
  choices: Choice[];
};

export const scenarios: Scenario[] = [
  {
    id: "gate",
    title: "旧神要求你低头",
    context:
      "城门前，衡律院献上象征权威的金印。只要接受，你将获得进入世界核心的许可。拒绝，则必须独自穿过无人归来的裂隙。",
    choices: [
      {
        label: "接受，再拆解它",
        text: "戴上金印，进入核心，寻找规则的漏洞。",
        effect: { order: 2, freedom: -1, fire: 0, warmth: 0 },
        insight: "你选择了耐心。权威的通行证，也可以成为它的解剖刀。",
      },
      {
        label: "拒绝，另辟一条路",
        text: "把金印留在地上，从裂隙走向未知。",
        effect: { order: -1, freedom: 3, fire: 1, warmth: 0 },
        insight: "你没有向门索取许可。自由的代价，是你必须亲自找到路。",
      },
      {
        label: "让城门自己选择",
        text: "公开规则，令守门人与城民决定是否放行。",
        effect: { order: 1, freedom: 1, fire: -1, warmth: 2 },
        insight: "你把选择还给了世界。秩序开始从个体的决定中生长。",
      },
    ],
  },
  {
    id: "city",
    title: "一座城自愿臣服",
    context:
      "经历了漫长的混乱后，城民请求你成为他们的主人。他们愿意交出选择权，只求一个不再动荡的明天。",
    choices: [
      {
        label: "成为无冕之王",
        text: "接受统治，公开规则，并承担每一项代价。",
        effect: { order: 3, freedom: -1, fire: 0, warmth: 1 },
        insight: "你坐上了王座，却没有接受王权。规则的重量落回你身上。",
      },
      {
        label: "拒绝臣服，留下工具",
        text: "不接受王位，只留下知识与可被挑战的制度。",
        effect: { order: 0, freedom: 3, fire: 0, warmth: 1 },
        insight: "你拒绝成为答案。你留下的是人们自己寻找答案的方法。",
      },
      {
        label: "摧毁旧城的契约",
        text: "切断旧制度，让所有人重新选择自己的位置。",
        effect: { order: -2, freedom: 1, fire: 3, warmth: -1 },
        insight: "旧契约碎裂了。自由与混乱同时从裂缝中涌出。",
      },
    ],
  },
  {
    id: "end",
    title: "世界的终点，只差一刀",
    context:
      "你终于理解了最后一道规则。此刻可以归零一切，也可以保留这个不完美的世界。没有神谕，没有观众，只有你的选择。",
    choices: [
      {
        label: "归零，保留可能",
        text: "撤去旧规则，放弃身份，允许未知重新生长。",
        effect: { order: -1, freedom: 2, fire: 3, warmth: 0 },
        insight: "你没有指定新世界的模样。你只是把可能性还给了它。",
      },
      {
        label: "留下，继续承担",
        text: "不毁灭世界，在不完美中继续创造与修正。",
        effect: { order: 2, freedom: 0, fire: -1, warmth: 3 },
        insight: "你选择了漫长的坚持。没有终点，也没有放弃的理由。",
      },
      {
        label: "离开，成为旁观者",
        text: "收起无终剑，让世界自行走向它的结局。",
        effect: { order: 0, freedom: 3, fire: -1, warmth: 1 },
        insight: "你从世界的中心退开。自由有时意味着，不再替他人决定。",
      },
    ],
  },
];

export const endings = {
  sovereign: {
    name: "无冕之王",
    english: "THE UNBOUND SOVEREIGN",
    form: "无冕 · 第五形态",
    text: "你选择了秩序，也选择了承担。你的王座没有神权，没有血统，只有不断被检验的规则。世界不必爱你，但你必须对自己的选择负责。",
    image: "./images/form-sovereign.jpg",
  },
  wanderer: {
    name: "星野游者",
    english: "THE STELLAR WANDERER",
    form: "无涯 · 第三形态",
    text: "你拒绝成为世界的答案。你让每一条道路保留岔口，让每一个选择保留代价。你的自由不是逃避，而是对未知的尊重。",
    image: "./images/form-poet.jpg",
  },
  ember: {
    name: "余烬守望者",
    english: "KEEPER OF THE EMBER",
    form: "觉照 · 第四形态",
    text: "你没有把世界变成理想中的样子。你选择留下，修补裂缝，保护那些微小而真实的热爱。你的力量来自不放弃，也来自不强求。",
    image: "./images/form-awakened.jpg",
  },
  void: {
    name: "归虚者",
    english: "THE ONE WHO RETURNS",
    form: "归虚 · 第七形态",
    text: "你看清了旧世界，也看清了自己。你选择撤去全部规则，把身份与记忆交还空白。没有新的神谕，只有尚未命名的可能。",
    image: "./images/form-void.jpg",
  },
};

export type Fate = {
  order: number;
  freedom: number;
  fire: number;
  warmth: number;
};
export function determineEnding(fate: Fate): keyof typeof endings {
  if (fate.fire >= 4) return "void";
  if (fate.warmth >= 4) return "ember";
  if (fate.freedom >= 4) return "wanderer";
  return "sovereign";
}
