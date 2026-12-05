export type FigureId =
  | 'twoDict' | 'jail' | 'dollar' | 'market' | 'ballot' | 'election' | 'ratio'
  | 'bandit' | 'prison' | 'guillotine' | 'levee' | 'timeline' | 'border'
  | 'inscription' | 'stateless' | 'stray';

export interface FigurePlacement { after: number; figure: FigureId; wide?: boolean }

export interface Section {
  id: string;
  num: string;
  /** 小标题（章节名） */
  title: string;
  /** 判词，如 "税收是抢劫"；非判词章节为空 */
  verdict?: { act: string; crime: string };
  raw: string;
  figures: FigurePlacement[];
}

import s00 from './sec00.txt?raw';
import s01 from './sec01.txt?raw';
import s02 from './sec02.txt?raw';
import s03 from './sec03.txt?raw';
import s04 from './sec04.txt?raw';
import s05 from './sec05.txt?raw';
import s06 from './sec06.txt?raw';
import s07 from './sec07.txt?raw';
import s08 from './sec08.txt?raw';
import s09 from './sec09.txt?raw';
import s10 from './sec10.txt?raw';
import s11 from './sec11.txt?raw';

export const TITLE_ITEMS: { act: string; crime: string }[] = [
  { act: '税收', crime: '抢劫' },
  { act: '通胀', crime: '盗窃' },
  { act: '选举', crime: '诈骗' },
  { act: '管制', crime: '勒索' },
  { act: '监禁', crime: '绑架' },
  { act: '死刑', crime: '谋杀' },
  { act: '征兵', crime: '奴役' },
  { act: '国界', crime: '圈养' },
  { act: '国籍', crime: '项圈' },
];

export const SECTIONS: Section[] = [
  { id: 'plate', num: 'I', title: '铜牌上写着什么', raw: s00, figures: [{ after: 6, figure: 'twoDict' }] },
  { id: 'who', num: 'II', title: '这份清单是谁写的', raw: s01, figures: [] },
  { id: 'tax', num: 'III', title: '一块五毛钱', verdict: { act: '税收', crime: '抢劫' }, raw: s02, figures: [{ after: 3, figure: 'jail', wide: true }] },
  { id: 'inflation', num: 'IV', title: '一百美元剩三块零八', verdict: { act: '通胀', crime: '盗窃' }, raw: s03, figures: [{ after: 5, figure: 'dollar', wide: true }, { after: 6, figure: 'market', wide: true }] },
  { id: 'election', num: 'V', title: '漫画里的话', verdict: { act: '选举', crime: '诈骗' }, raw: s04, figures: [{ after: 2, figure: 'ballot', wide: true }, { after: 3, figure: 'election' }, { after: 5, figure: 'ratio' }] },
  { id: 'extortion', num: 'VI', title: '戴上王冠的强盗', verdict: { act: '管制', crime: '勒索' }, raw: s05, figures: [{ after: 2, figure: 'bandit', wide: true }] },
  { id: 'prison', num: 'VII', title: '一张叫逮捕证的纸', verdict: { act: '监禁', crime: '绑架' }, raw: s06, figures: [{ after: 1, figure: 'prison', wide: true }] },
  { id: 'death', num: 'VIII', title: '预谋最久的谋杀', verdict: { act: '死刑', crime: '谋杀' }, raw: s07, figures: [{ after: 1, figure: 'guillotine', wide: true }] },
  { id: 'conscription', num: 'IX', title: '把孩子从父母身边带走', verdict: { act: '征兵', crime: '奴役' }, raw: s08, figures: [{ after: 5, figure: 'levee', wide: true }] },
  { id: 'border', num: 'X', title: '1914 年以前的地球', verdict: { act: '国界', crime: '圈养' }, raw: s09, figures: [{ after: 2, figure: 'timeline' }, { after: 4, figure: 'border', wide: true }] },
  { id: 'collar', num: 'XI', title: '没有项圈的狗', verdict: { act: '国籍', crime: '项圈' }, raw: s10, figures: [{ after: 1, figure: 'inscription' }, { after: 6, figure: 'stateless' }, { after: 8, figure: 'stray', wide: true }] },
  { id: 'end', num: 'XII', title: '把两个字加回去', raw: s11, figures: [] },
];

export interface Ref { id: string; text: string; url: string; }

export const REFS: Ref[] = [
  { id: 'thoreau-log', text: 'Walden.org, The Thoreau Log：1846 年 7 月 23 或 24 日，梭罗因拒交人头税入狱一夜', url: 'https://www.walden.org/log-entry/july-1846-concord-mass-2/' },
  { id: 'thoreau-legend', text: 'This Day in Quotes：爱默生探监对话为传说；人头税 1.5 美元（《美国传统》1975）', url: 'https://www.thisdayinquotes.com/2022/07/why-are-you-not-here-thoreaus-famous-apocryphal-question-to-emerson/' },
  { id: 'civil-disobedience', text: 'Britannica：《Civil Disobedience》文本与 1866 年改名经过', url: 'https://www.britannica.com/topic/Civil-Disobedience-essay-by-Thoreau' },
  { id: 'theft-act', text: 'Theft Act 1968, s.1（英国《1968 年盗贼法》第一条）', url: 'https://en.wikisource.org/wiki/Theft_Act_1968' },
  { id: 'bastiat', text: 'Bastiat, The Law (1850)，FEE 英译全文 PDF', url: 'https://fee.org/wp-content/uploads/articles/thelaw.pdf' },
  { id: 'rothbard-quotes', text: 'Goodreads：罗斯巴德语录页（"War is Mass Murder…" 标注 undated）', url: 'https://www.goodreads.com/author/quotes/46810.Murray_N_Rothbard' },
  { id: 'rothbard-block', text: 'Libertarian Alliance（2025）转引罗斯巴德《战争、和平与国家》1963 原句', url: 'https://libertarianism.uk/2025/06/01/rejoinder-to-kevin-duffy-on-war-israel/' },
  { id: 'nozick', text: 'Internet Encyclopedia of Philosophy：Nozick, Political Philosophy（第 169 页引文）', url: 'https://iep.utm.edu/noz-poli/' },
  { id: 'holmes', text: 'Quote Investigator：霍姆斯 1927 年异议意见原句考据', url: 'https://quoteinvestigator.com/2012/04/13/taxes-civilize/' },
  { id: 'keynes-1919', text: 'Keynes, The Economic Consequences of the Peace (1919) 第六章引文（里士满联储综述 PDF）', url: 'https://www.richmondfed.org/~/media/richmondfedorg/publications/research/economic_review/1981/pdf/er670101.pdf' },
  { id: 'white-schuler', text: 'White & Schuler, "Who Said \'Debauch the Currency\': Keynes or Lenin?", JEP 23(2), 2009', url: 'https://www.researchgate.net/publication/46554169_Retrospectives_Who_Said_Debauch_the_Currency_Keynes_or_Lenin' },
  { id: 'keynes-tract', text: 'Keynes, A Tract on Monetary Reform (1923) 第二章 "Inflation as a Method of Taxation"（Springer 文献引用）', url: 'https://link.springer.com/chapter/10.1007/978-981-99-6058-3_8' },
  { id: 'cpi', text: 'Federal Reserve Bank of Minneapolis：Consumer Price Index, 1913–（BLS 年均值）', url: 'https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1913-' },
  { id: 'hyperinflation', text: 'Hanke–Krus 世界恶性通胀表（经 Planet Banknote 整理）：匈牙利 1946、德国 1923', url: 'https://learn.planetbanknote.com/every-hyperinflation-ranked' },
  { id: 'nast', text: 'Quote Investigator：特威德 "As long as I count the votes" 出自纳斯特 1871 年漫画', url: 'https://quoteinvestigator.com/2021/01/28/count-votes/' },
  { id: 'loc-nast', text: '美国国会图书馆：纳斯特漫画 "That\'s What the Matter"（Harper\'s Weekly, 1871-10-07）', url: 'https://www.loc.gov/item/2018663035/' },
  { id: 'election-1876', text: 'Britannica：United States presidential election of 1876', url: 'https://www.britannica.com/event/United-States-presidential-election-of-1876' },
  { id: 'battlefields-1876', text: 'American Battlefield Trust：The Election of 1876（普选 50.92%，20 张争议票）', url: 'https://www.battlefields.org/learn/articles/election-1876' },
  { id: 'brennan', text: 'Brennan Center：Debunking the Voter Fraud Myth（31 例 / 10 亿张）', url: 'https://www.brennancenter.org/our-work/research-reports/debunking-voter-fraud-myth' },
  { id: 'tilly', text: 'Tilly, "War Making and State Making as Organized Crime" (1985) PDF', url: 'https://www.bmartin.cc/pubs/19sd/refs/Tilly1985.pdf' },
  { id: 'olson', text: 'Olson, "Dictatorship, Democracy, and Development", APSR 87(3), 1993 PDF', url: 'https://joeornstein.github.io/pols-4641/readings/Olson%20-%201993%20-%20Dictatorship,%20Democracy,%20and%20Development.pdf' },
  { id: 'bjs', text: 'BJS, Prisoners in 2022 – Statistical Tables（2023 年 11 月）', url: 'https://bjs.ojp.gov/document/p22st.pdf' },
  { id: 'camus', text: 'Wikiquote：Camus, Reflections on the Guillotine (1957) 引文', url: 'https://en.m.wikiquote.org/wiki/Albert_Camus' },
  { id: 'amnesty', text: 'Amnesty International, Death Sentences and Executions 2023（2024 年 5 月）', url: 'https://www.amnesty.org/en/wp-content/uploads/2024/05/ACT5079522024ENGLISH.pdf' },
  { id: 'webster', text: 'Union Leader：Webster 1814 年 12 月 9 日反征兵演说', url: 'https://www.unionleader.com/voices/looking_back/congressman-daniel-webster-opposes-a-national-draft-in-1814/article_db89f11d-8abb-5ff1-8015-3a929d1f1da6.html' },
  { id: 'levee', text: 'Britannica：French Revolutionary Wars，1793 年 8 月 23 日法令第一条', url: 'https://www.britannica.com/event/French-revolutionary-wars/The-First-Coalition-and-the-Jacobin-regime' },
  { id: 'draft-end', text: '美国征召授权 1973 年 6 月 30 日到期（综述）', url: 'https://thegunzone.com/when-was-the-military-draft-abolished/' },
  { id: 'passport-wiki', text: 'Passport 词条：一战前欧洲旅行与 1914 年英国立法', url: 'https://recoverableries.co.uk/en.wikipedia.org/wiki/official_passport' },
  { id: 'passport-ajil', text: 'Asian Journal of International Law (2023)：People, Paper and Power——国联护照会议、茨威格引文、托佩', url: 'https://www.cambridge.org/core/journals/asian-journal-of-international-law/article/people-paper-and-power-the-birth-of-the-passport-in-international-law/9D47478763A0E03C1EAE1013DE649B84' },
  { id: 'pass-law', text: 'Britannica：Pass law（南非 1952 年第 67 号法）', url: 'https://www.britannica.com/topic/pass-law' },
  { id: 'zoninus', text: 'Wikipedia：Slavery in ancient Rome——佐尼努斯项圈铭文与约 45 只存世', url: 'https://en.wikipedia.org/wiki/Slavery_in_ancient_Rome' },
  { id: 'zoninus-2', text: 'Papyrus Stories：Zoninus collar 铭文与 Trimble 2016 (AJA 120/3)', url: 'https://papyrus-stories.com/2019/03/15/like-hes-somebody-runaway-slaves-in-roman-egypt/' },
  { id: 'arendt', text: 'Just World Educational：Arendt《极权主义的起源》第九章引文', url: 'https://justworldeducational.org/2018/05/gaza-statelessness-denial-right-to-have-rights/' },
  { id: 'arendt-2', text: 'Stewart, "A New Law on Earth"：阿伦特 "right to have rights" 引文（pp. 296–297）', url: 'https://static1.squarespace.com/static/5f0a3654a47d231c00ccd14f/t/654cfbfb3f009e3e77c5a889/1699544069013/Vol_62.1_Stewart.pdf' },
  { id: 'nansen', text: 'NDC Mostar：南森护照一百周年（1922 年首发，约 45 万份）', url: 'https://ndcmostar.org/one-hundred-years-ago-fridtjof-nansen-won-the-nobel-peace-prize/' },
  { id: 'unhcr', text: 'UNHCR, Global Trends Report 2023（2024 年 6 月）', url: 'https://www.unhcr.org/sites/default/files/2024-06/global-trends-report-2023.pdf' },
  { id: 'arendt-loyola', text: 'Loyola 大学学位论文转引阿伦特《起源》pp. 293–294：奴隶与罪犯仍“在世界上的一个位置”与法律身份（转引）', url: 'https://ecommons.luc.edu/cgi/viewcontent.cgi?params=/context/luc_theses/article/4911/&path_info=996679623402506_1992_Th_cartlandJ_hannahArendt.pdf' },
  { id: 'holmes-irs', text: 'Quotepark：霍姆斯一句被刻于美国国税局总部门楣（转引）', url: 'https://quotepark.com/quotes/1945965-oliver-wendell-holmes-jr-taxes-are-the-price-we-pay-for-a-civilized-society/' },
  { id: 'udhr', text: 'OHCHR：《世界人权宣言》第十五条', url: 'https://www.ohchr.org/en/universal-declaration-of-human-rights/illustrated-universal-declaration-human-rights' },
];
