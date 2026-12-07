import { GAMES_DATA, type GameEntry } from './gamesData';

export const CHAPTERS = [
  { id: 'portrait', number: '01', title: '你的底色', note: '喜欢的背后，是怎样的体验诉求' },
  { id: 'taste', number: '02', title: '喜好地图', note: '把 86 次真实感受放在一起看' },
  { id: 'exceptions', number: '03', title: '值得例外', note: '同一个标签，完全不同的答案' },
  { id: 'openness', number: '04', title: '重新喜欢', note: '那些让你改变主意的游戏' },
  { id: 'afterglow', number: '05', title: '游戏之后', note: '留下来的故事，以及你自己' },
  { id: 'next', number: '06', title: '下一场冒险', note: '从你的偏好出发，而不是热榜' },
];

export type Dimension = 'gameplay' | 'story' | 'visual' | 'opt';
export const DIMENSIONS: { key: Dimension; label: string; short: string }[] = [
  { key: 'gameplay', label: '玩法与操作', short: '玩法' },
  { key: 'story', label: '剧情与叙事', short: '叙事' },
  { key: 'visual', label: '画面与视听', short: '画面' },
  { key: 'opt', label: '优化与稳定性', short: '优化' },
];

export const gameById = (id: number): GameEntry => GAMES_DATA.find((game) => game.id === id)!;
export const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
export const scoreMean = mean(GAMES_DATA.map((game) => game.overall));
export const topCount = GAMES_DATA.filter((game) => game.overall >= 9).length;

export function correlation(key: Dimension) {
  const pairs = GAMES_DATA.filter((game) => game[key] !== null);
  const xMean = mean(pairs.map((game) => game[key] as number));
  const yMean = mean(pairs.map((game) => game.overall));
  let xy = 0;
  let xx = 0;
  let yy = 0;
  for (const game of pairs) {
    const x = (game[key] as number) - xMean;
    const y = game.overall - yMean;
    xy += x * y;
    xx += x * x;
    yy += y * y;
  }
  return { value: xy / Math.sqrt(xx * yy), count: pairs.length };
}

const GENRE_RULES = [
  { name: '战术潜行与沉浸模拟', words: ['即时战术潜行', '沉浸式模拟', '沉浸模拟'] },
  { name: '平台与艺术解谜', words: ['平台解谜', '横版探索', '艺术向平台', '动作平台跳跃', '治愈童话'] },
  { name: '恐怖与悬疑冒险', words: ['恐怖'] },
  { name: '开放世界', words: ['开放世界'] },
  { name: '动作、共斗与格斗', words: ['共斗狩猎', '格斗', '高速动作砍杀', '剑戟弹反', '动作角色扮演'] },
  { name: '互动叙事与视觉小说', words: ['互动电影', '互动叙事', '视觉小说', '步行模拟', '叙事冒险'] },
  { name: '第一、第三人称射击', words: ['FPS', '第一人称射击', '第三人称射击', '战术射击', '潜行狙击', 'TPS'] },
  { name: '模拟经营与生存建造', words: ['模拟经营', '城市建造', '生存建造', '生存管理'] },
];

export const GENRE_PREFERENCES = GENRE_RULES.map((rule) => {
  const games = GAMES_DATA.filter((game) => rule.words.some((word) => game.genre.includes(word)));
  const scores = games.map((game) => game.overall);
  return { ...rule, games, average: mean(scores), minimum: Math.min(...scores), maximum: Math.max(...scores), representative: [...games].sort((a, b) => b.overall - a.overall)[0].id };
});

export const SHORT_NAMES: Record<number, string> = {
  1: '地平线4', 2: '精灵与黑暗森林', 14: '双人成行', 18: '生化危机2 重制版',
  20: '噬神者3', 25: '影子战术', 26: '爱子的选择', 30: '巫师3', 31: '黑神话：悟空', 33: '控制',
  34: '只狼', 35: '西之绝境', 40: '终极角逐', 42: '生化危机3 重制版',
  43: '艾迪芬奇的记忆', 46: '赛博朋克2077', 47: '看门狗', 52: '死亡搁浅',
  56: '最终幻想7 重制版', 62: '荒野大镖客2', 64: '求生之路2', 75: '底特律：化身为人',
  78: '影子诡局', 83: 'GRIS', 84: 'INSIDE', 85: '最终幻想15',
};
export const shortName = (id: number) => SHORT_NAMES[id] || gameById(id).zh;

export const TRAITS = [
  {
    title: '被美打动，但不会只为漂亮买单。',
    body: '你会记住英伦四季、荒原上的音乐，也会认真在意人物建模。但《黑神话：悟空》的视听 9.2 分，并没有抹去空气墙和弱引导带来的失落。你要的是能走进去的风景，不只是供人欣赏的布景。',
    aside: '审美是邀请函，体验才决定你是否留下。',
    evidence: [1, 31, 83],
  },
  {
    title: '愿意接受挑战，不愿接受无效消耗。',
    body: '你愿意在《只狼》里练招，也会在《影子战术》里试出自己的解法。真正让你烦躁的，往往是找不到触发点、反复折返、同一套流程再来一遍。区别不在“难不难”，而在这次付出能不能让你学会什么。',
    aside: '你排斥的不是复杂，而是没有回报的摩擦。',
    evidence: [34, 25, 18, 70],
  },
  {
    title: '没有一种“正确玩游戏”的姿势。',
    body: '倒退、辅助瞄准、现代操作、Mod、攻略，你都用得坦然。你也会从辅助练习转回原版挑战。这更像是主动调节体验，而不是“手残”的证据：娱乐首先应该属于玩家自己。',
    aside: '你在意掌控感，不太在意硬核身份的认证。',
    evidence: [1, 7, 34, 37],
  },
];

export const CONTRASTS = [
  {
    tab: '同一家工作室',
    title: '同一家工作室，\n也可以差七点五分。',
    intro: '在你的评价里，开发商的名字不是免检通行证。',
    left: 46, right: 30,
    leftNote: '有血有肉的人物，让义体与城市不只是科幻装饰。驾驶打滑仍被记下，但没有盖过故事。',
    rightNote: '前期故事没有建立连接，索敌、键位和骑马又不断打断投入。你尝试了十小时，最后还是离开。',
    verdict: '你爱的是具体的体验，不是工作室的名望。这个对照支持你偏爱《2077》，却不足以推出你永远不喜欢奇幻或慢热游戏。',
  },
  {
    tab: '同一个系列',
    title: '恐怖不是问题，\n反复折返才是。',
    intro: '《生化危机》系列里，节奏比编号更能解释你的评分。',
    left: 42, right: 18,
    leftNote: '流程虽然短，故事却完整、推进顺畅。你更在意这一段体验有没有多余的折腾。',
    rightNote: '警局机关已经让你疲惫，克莱尔二周目的高重复感又进一步消耗了耐心。',
    verdict: '你并非不喜欢恐怖，而是更容易被“持续推进的紧张感”吸引。资源焦虑与重复解谜叠加时，氛围也难以挽回体验。',
  },
  {
    tab: '同一种叙事形式',
    title: '不是讨厌“看电影”，\n是不想只在赶路。',
    intro: '两部以叙事为核心的作品，让“互动”这个词变得具体。',
    left: 43, right: 11,
    leftNote: '字幕融入场景，房间里的互动不断变化，引导自然。你不是被告知故事，而是在参与它。',
    rightNote: '你认可画风，却觉得多数时间只是照着地图和指南针跑路，参与感不足。',
    verdict: '操作量少，不等于互动贫乏。你喜欢的是动作本身能承载叙事，而非为了证明“这是一款游戏”而加入无意义操作。',
  },
];

export const CONVERSIONS = [
  { id: 25, before: '原本对潜行游戏完全无感', turn: '关卡像一位耐心的老师。', after: '从摸不着头脑，到学会用五个人的技能组合出自己的路线。让你改变看法的不是“潜行”标签，而是被游戏教会、又被允许自由发挥的过程。', follow: '后来，你继续玩了《爱子的选择》与《影子诡局》。' },
  { id: 62, before: '对西部风格和时代背景兴趣一般', turn: '一个足够可信的世界，越过了题材。', after: '《荒野大镖客2》让你从题材上的冷淡，走到整体品质上的认可。光影、人物与生活感结合起来，比你预先设想的“我喜欢什么题材”更有说服力。', follow: '在原评中，你明确说自己比起《GTA5》更喜欢它。' },
  { id: 52, before: '经常听到“送快递无聊”的说法', turn: '路途有重量，终点有回响。', after: '送货与基建对你并不无聊。终章的伏笔回收，让前面那些熟悉的台词突然有了另一层意义。投入的时间，不只换来了进度，也换来了理解。', follow: '它拿到了你这份评价库中唯一的剧情 10.0 分。' },
  { id: 66, before: '一直对视觉小说类游戏不感冒', turn: '当互动、音乐和情绪落在同一拍。', after: '你记住了“星星”和音乐的配合，也记住了后段线索串联的顿悟。不是突然爱上所有文本游戏，而是这部作品给了你足够精巧的表达。', follow: '华容道依旧让你头疼，喜欢也不妨碍你指出缺点。' },
  { id: 64, before: '平时对丧尸游戏感觉一般', turn: '它逐渐成为电脑里的一个习惯。', after: '你一遍遍安装它，寻找 Mod，把熟悉的游戏重新变成自己的版本。这里的喜欢不只来自一次通关，也来自长时间相处形成的亲切感。', follow: '“可以不玩，但我电脑里必须有这个游戏。”' },
  { id: 13, before: '原本一直玩不进模拟经营', turn: '从乱造一通，到看见自己的秩序。', after: '建造、观察、再调整，给了你可见的成就感。即使经营账面不断亏损，园区一点点成形的快乐仍然真实。你并不只是追求胜利。', follow: '原评记录了周末连续两晚玩到凌晨四点的经历。' },
  { id: 40, before: '初期只觉得是两三星水平', turn: '有些喜欢，要在反复游玩中长出来。', after: '提现与平台模式逐渐显出吸引力，手柄与键鼠也来回尝试。你愿意修正初见评价，但仍然分得清普通匹配的乐趣与排位的压力。', follow: '库中记录的游玩时长是 89.3 小时，综合评分 8.4。' },
];

export const HABITS = [
  { title: '把操作调到舒服，再谈挑战', text: '弹道辅助、手柄震动、现代模式，都是你认真评价的部分。你对手柄死区与强制镜头的抱怨，也在表达同一件事：我想控制自己的体验。', evidence: [7, 37, 71, 86] },
  { title: '有时全情投入，有时边听书边玩', text: '《影子武士2》和《幻兽帕鲁》可以承担解压背景，《死亡搁浅》则让你记住人物和台词。你有不同的游玩状态，不必用同一把尺子要求所有游戏。', evidence: [10, 80, 52] },
  { title: '故事结束了，理解还可以继续', text: '自己走完一遍，再看解析、拼伏笔，是你在《控制》《逃生2》等作品中的习惯。攻略不只是过关工具，解读也是延长作品余味的方式。', evidence: [33, 50, 70] },
];

export const BLIND_SPOTS = [
  { title: '“玩得久”不一定就是“很适合”。', text: '《最终幻想15》的 50.9 小时和 4.8 分并列，提醒你留意沉没成本。可以在一段体验结束后问问自己：我是还在期待新的乐趣，还是只想把已花的时间证明为值得？', evidence: [85] },
  { title: '设备上的感受，需要与技术原因分开。', text: '你对帧率、发热的观察很细，但一次设备表现不能直接定位为引擎或移植问题。《影子诡局》的后补说明，已经体现了你会根据调校结果修正判断。', evidence: [78, 35] },
  { title: '这些评价，不能替你回答现实中的所有问题。', text: '它们支持对游戏偏好和游玩习惯的分析，不足以判断年龄、职业类型、具体设备型号或完整人格。“愿意在游戏里尝试”也不自动等于生活中所有领域都开放。', evidence: [] },
];

export const RECOMMENDATIONS = [
  { id: 'desperados', title: '赏金奇兵3', en: 'Desperados III', mood: '想认真动脑', priority: '最自然的一次延伸', reason: '如果你想找回《影子战术》里那种试探路线、组合技能、再执行的快乐，它比“另一部高分大作”更贴近你已经验证过的喜好。', caution: '依旧需要耐心观察与反复尝试。更适合想专心规划的晚上，而不是只想轻松听书的时候。', evidence: [25, 26, 78], year: '2020', maker: 'Mimimi Games' },
  { id: 'ori', title: '精灵与萤火意志', en: 'Ori and the Will of the Wisps', mood: '想再看一眼风景', priority: '回到喜欢的森林', reason: '你已经喜欢《黑暗森林》的美术、音乐和跑酷，也在原评里期待续作。它是顺着你留下的愿望继续走，而不是替你发明一种新口味。', caution: '美丽的地图仍然需要探索。若一代最困扰你的是迷路，先看看续作的实际地图与引导是否适合自己。', evidence: [2, 83], year: '2020', maker: 'Moon Studios' },
  { id: 'titanfall', title: '泰坦陨落2', en: 'Titanfall 2', mood: '想找回手上的爽快', priority: '从科幻战役出发', reason: '你喜欢《无限战争》的战斗反馈，也认可《量子破碎》的机制新意。可以把这部单人战役当作一次“射击、移动和伙伴关系”能否同时打动你的尝试。', caution: '高速移动与平台跳跃是需要亲自确认的门槛。先调好视角与操作设置，不预设自己一定适应。', evidence: [54, 63], year: '2016', maker: 'Respawn Entertainment' },
  { id: 'split', title: '双影奇境', en: 'Split Fiction', mood: '想和朋友一起', priority: '再找回合作的惊喜', reason: '《双人成行》里让你开心的是不断变化的机制，以及和朋友一起过关的过程。由同一工作室开发的新作，是比单纯追逐画质更直接的推荐理由。', caution: '先约到节奏合拍的搭档。把彼此的失误当成过程的一部分，比追求高效通关更重要。', evidence: [14], year: '2025', maker: 'Hazelight Studios' },
  { id: 'signalis', title: '信号', en: 'SIGNALIS', mood: '想琢磨一个故事', priority: '有保留的跨界推荐', reason: '科幻、心理恐怖与留白叙事，可能接上你喜欢《控制》和《烟火》的那部分感受。但这不是一张无条件的推荐票。', caution: '古典生存恐怖的资源管理与折返探索，很可能碰到你在《生化危机2》中不喜欢的部分。先了解流程结构，再决定是否购买。', evidence: [33, 66, 18], year: '2022', maker: 'rose-engine' },
  { id: 'alan', title: '心灵杀手2', en: 'Alan Wake 2', mood: '想在怪谈里停留', priority: '故事优先时再出发', reason: '你对 Remedy 的超自然世界观有明确兴趣。这是顺着《控制》和《量子破碎》继续探索的一条路，值得关注，但不是“闭眼入”的保证。', caution: '先核对当前版本的配置需求与自己设备上的表现，也确认能否接受其节奏。这里不承诺具体帧率或画质档位。', evidence: [33, 63], year: '2023', maker: 'Remedy Entertainment' },
];