export interface Beat {
  t: string
  d: string
}

export interface Chapter {
  id: string
  n: number
  vol: number
  it: string
  zh: string
  /** 一句话主旨 */
  theme: string
  age: string
  pov: string
  /** 开场钩子 */
  hook: string
  /** 梗概 */
  synopsis: string
  beats: Beat[]
  /** 驱动本章的世界设定 id */
  drives: string[]
  chars: string[]
  plant: string[]
  pay: string[]
  origin: string
  fix: string
  /** 叙事张力 1–10，用于全书曲线 */
  tension: number
  interlude?: boolean
}

export interface Volume {
  n: number
  it: string
  zh: string
  span: string
  hue: string
  question: string
  answer: string
  summary: string
}

export const volumes: Volume[] = [
  {
    n: 1,
    it: 'Sette giorni e sette notti',
    zh: '七个昼与夜',
    span: '五岁 · 菌毯街 · 熔融区',
    hue: '#B4657A',
    question: '一个孩子在什么条件下会相信规则是公平的？',
    answer: '当规则恰好帮过他一次。',
    summary:
      '全卷只做一件事：把"影典很聪明"变成一个会出事的事实。他用药瓶刻度学会计算，用一条例保住头发，用一张涂鸦换来两枚呓币——然后他发现自己卖的"神器图纸"让全城黑了五分钟，而那五分钟里死了人。他报复了霸凌者，赢了笔录，输了学籍。原稿的出生、上学、放假三块碎料，在这里被拧成一根从"我是对的"通向"我被赶出去"的绳。',
  },
  {
    n: 2,
    it: 'La rete di tensioni',
    zh: '张力网',
    span: '六岁至七岁 · 维尤巴裂谷',
    hue: '#E8B44A',
    question: '一群没有权力的人，能造出什么样的秩序？',
    answer: '一种每根绳子都在拉、因此谁都掉不下去的秩序。',
    summary:
      '维尤巴不是游乐场，是一张受力网。普赛克把自闭的转学生收进网里，阿勒朵勒是这张网真正的结点。影典第一次不是靠聪明、而是靠被人接住而活下来。与此同时他学会了两件危险的事：把工业废料叙事成神话，以及把神话当成真的。全卷以爷爷摊开兵权勋章收束——甜乡与辣酒同时入口。',
  },
  {
    n: 3,
    it: 'Le ossa oltre il mare',
    zh: '海对面的骨头',
    span: '七岁 · 碎篱港 · 黑城 · 汐昂威海',
    hue: '#4FD8C4',
    question: '当家族的荣光需要一个人去死，谁来决定是谁？',
    answer: '没有人决定。所有人只是各让了半步。',
    summary:
      '这是全书第一次把"血脉"从形容词变成账单。母亲要他见世面，叔公要夺回权杖，舅舅要一船鲸油，表妹要一次功劳，衔尾蛇要一只手臂，而影典只想要一次真正的冒险。五个人的合理愿望叠在一起，就是一个女孩被撕碎、一个孩子被吞进胃里。原稿"乱跑被怪兽吃了"的偶然，在此改写为五重必然。',
  },
  {
    n: 4,
    it: 'I figli del buffer',
    zh: '缓冲区的孩子',
    span: '八岁 · 菌网 · 白庭 · 阿拉巴瑟',
    hue: '#B57BFF',
    question: '如果世界末日是真的，孩子该被告知吗？',
    answer: '他们已经在被告知了，只是没人用他们听得懂的话说。',
    summary:
      '濒死、复活、禁足、遗物、追踪、地门、菌网、焦羽、二维。九个地名串成一条"从被救到被选中"的下坡路。白庭不是外挂，是有代价的坐标系；大洪水不是预言，是别人工程日志上的一个日期。间章三把地表线一次性接通：一个阿根廷摄影师绊了一跤，拉下了红色推杆，冰盖从此有了一条会呼吸的裂缝。',
  },
  {
    n: 5,
    it: 'Fiori di plastica',
    zh: '重瓣易燃',
    span: '八岁末至九岁 · 维尤巴 · 废矿洞',
    hue: '#FF6B4A',
    question: '一个人是从哪一刻开始把朋友当成材料的？',
    answer: '从他第一次发现没有人反驳他的时候。',
    summary:
      '最短的一卷，也是最冷的一卷。阿勒朵勒失踪三十七天，回来时眼睛不能见光；薇西芙抱着蛾子玩偶说它在尖叫；伊卡奇达把硬币还了回来。影典编造了一场"吞噬恶神"的胜利，成立创世神联盟，给每个人画了徽章——然后他发现所有人都点头，而这种一边倒的顺从让他窒息。结尾他接上了另一片海，抓住了一个能解决所有问题的答案，又在说出口的瞬间失去了它。',
  },
]
