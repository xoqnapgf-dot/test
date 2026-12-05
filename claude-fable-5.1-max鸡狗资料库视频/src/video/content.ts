import { asset } from '../assets.gen';

/* 宣传片所用的全部文案与数据（均核对自仓库 README 与站点源码 assets/app.js） */

export const SITE_URL = 'https://xoqnapgf-dot.github.io/bangdream/';
export const REPO_URL = 'https://github.com/xoqnapgf-dot/bangdream';
export const SITE_HOST = 'xoqnapgf-dot.github.io/bangdream';

export type Band = 'mygo' | 'mujica';

export interface Character {
  id: string;
  name: string;
  jp: string;
  stage?: string; // Ave Mujica 艺名
  role: string;
  color: string;
  band: Band;
  img: string;
  folder: string;
}

/* 代表色与分工取自站点源码 assets/app.js 的 COLORS / BAND 表 */
export const CHARACTERS: Character[] = [
  { id: 'tomori', name: '高松灯', jp: '高松 燈', role: '主唱', color: '#77BBDD', band: 'mygo', img: asset('images/chars/tomori.jpg'), folder: '01_高松灯' },
  { id: 'anon', name: '千早爱音', jp: '千早 愛音', role: '节奏吉他', color: '#FF8899', band: 'mygo', img: asset('images/chars/anon.jpg'), folder: '02_千早爱音' },
  { id: 'raana', name: '要乐奈', jp: '要 楽奈', role: '主音吉他', color: '#77DD77', band: 'mygo', img: asset('images/chars/raana.jpg'), folder: '03_要乐奈' },
  { id: 'soyo', name: '长崎素世', jp: '長崎 そよ', role: '贝斯', color: '#FFDD88', band: 'mygo', img: asset('images/chars/soyo.jpg'), folder: '04_长崎素世' },
  { id: 'taki', name: '椎名立希', jp: '椎名 立希', role: '鼓 / 作曲', color: '#7777AA', band: 'mygo', img: asset('images/chars/taki.jpg'), folder: '05_椎名立希' },
  { id: 'sakiko', name: '丰川祥子', jp: '豊川 祥子', stage: 'Oblivionis', role: '键盘 / 作曲', color: '#7799CC', band: 'mujica', img: asset('images/chars/sakiko.jpg'), folder: '10_丰川祥子' },
  { id: 'uika', name: '三角初华', jp: '三角 初華', stage: 'Doloris', role: '主唱兼吉他', color: '#BB9955', band: 'mujica', img: asset('images/chars/uika.jpg'), folder: '06_三角初华' },
  { id: 'mutsumi', name: '若叶睦', jp: '若葉 睦', stage: 'Mortis', role: '节奏吉他', color: '#779977', band: 'mujica', img: asset('images/chars/mutsumi.jpg'), folder: '07_若叶睦' },
  { id: 'umiri', name: '八幡海铃', jp: '八幡 海鈴', stage: 'Timoris', role: '贝斯', color: '#335566', band: 'mujica', img: asset('images/chars/umiri.jpg'), folder: '08_八幡海铃' },
  { id: 'nyamu', name: '祐天寺若麦', jp: '祐天寺 にゃむ', stage: 'Amoris', role: '鼓', color: '#AA4477', band: 'mujica', img: asset('images/chars/nyamu.jpg'), folder: '09_祐天寺若麦' },
];

export const MYGO = CHARACTERS.filter((c) => c.band === 'mygo');
export const MUJICA = CHARACTERS.filter((c) => c.band === 'mujica');

/* 资料库目录结构（README 「资料库内容」） */
export const STORY_DIRS: { name: string; status: 'final' | 'updating'; note: string }[] = [
  { name: '01_MyGO动画', status: 'final', note: '13 集逐集剧情' },
  { name: '02_AveMujica动画', status: 'final', note: '总纲 · 旧视角稿标注废弃' },
  { name: '03_剧场版', status: 'updating', note: 'prima aurora' },
  { name: '04_漫画游戏', status: 'updating', note: '漫画 · 手游对白' },
  { name: '05_官方访谈与设定', status: 'final', note: '确证内容汇总' },
  { name: '06_社区解析_推测', status: 'final', note: '边界清晰' },
  { name: '07_CP线梳理', status: 'updating', note: '持续补充' },
];

export const CHAR_DIRS = [
  '01_高松灯', '02_千早爱音', '03_要乐奈', '04_长崎素世', '05_椎名立希',
  '06_三角初华', '07_若叶睦', '08_八幡海铃', '09_祐天寺若麦', '10_丰川祥子',
];
// 2026-11-01 的 manifest 中，后续补充资料使部分目录超过 1+9 份。
export const CHAR_DIR_COUNTS = [10, 11, 11, 11, 11, 11, 12, 11, 11, 11];

export const STATS = [
  { value: 144, suffix: '', label: '个文件', desc: 'Markdown 与剧本 .txt' },
  { value: 19, suffix: '', label: '个目录', desc: '完整保留原始结构' },
  { value: 2.8, suffix: 'MB', label: '纯文本', desc: '约 2.8 MB 整理文字', decimals: 1 },
  { value: 26, suffix: '话', label: '完整剧情核验', desc: '两部动画 · 各 13 话' },
];

export const FEATURES = [
  { key: 'search', title: '全库搜索', desc: '按 / 或 Ctrl/⌘+K 聚焦侧栏搜索，即时过滤 144 个文件' },
  { key: 'script', title: '剧本按对白排版', desc: '说话人与台词两栏，动作提示 / 旁白 / 笔记各自区分' },
  { key: 'xref', title: '交叉引用跳转', desc: '正文提到「灯x祥子.md」自动变成可点链接' },
  { key: 'toc', title: '本文大纲', desc: '右侧自动生成目录，滚动高亮' },
  { key: 'color', title: '角色代表色', desc: '卡片配色取自各角色人设' },
  { key: 'time', title: '逐文件更新时间', desc: '精确到分钟的北京时间 + 最近改动' },
];

export const TAGLINE_MYGO = '迷子でもいい、迷子でも進め';
export const TAGLINE_MUJICA = 'Ave Mujica';
