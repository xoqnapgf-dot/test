import manuscript from '../source/manuscript.json';
import originalMarkdown from '../public/source/first-two-parts.md?raw';
import heroImage from '../public/assets/vending-night.jpg?inline';
import schoolImage from '../public/assets/camphor-school.jpg?inline';
import stillImage from '../public/assets/water-still-life.jpg?inline';
import serifLicense from '../public/fonts/OFL-NotoSerifSC.txt?raw';
import sansLicense from '../public/fonts/OFL-NotoSansSC.txt?raw';
import displayLicense from '../public/fonts/OFL-CormorantGaramond.txt?raw';
import iconLicense from '../node_modules/lucide-react/LICENSE?raw';

export const licenses = `Noto Serif SC\n${serifLicense}\n\nNoto Sans SC\n${sansLicense}\n\nCormorant Garamond\n${displayLicense}\n\nLucide\n${iconLicense}`;

export { originalMarkdown };
export const source = manuscript;
export const paragraphs = manuscript.paragraphs;
export const text = (index: number): string => {
  const paragraph = paragraphs[index];
  if (!paragraph) throw new Error(`Original paragraph ${index} is missing`);
  return paragraph.text;
};
export const sections = [
  { id: 'overview', number: '卷首', title: '档案概览', english: 'THE PROLOGUE' },
  { id: 'preface', number: '零', title: '写在前面', english: 'BEFORE THE STORY' },
  { id: 'tone', number: '一', title: '定位与基调', english: 'TONE & INTENTION' },
  { id: 'setting', number: '二', title: '舞台与时间', english: 'PLACE & TIME' },
];
export const settingLinks = [
  { id: 'city', title: '城市与学校' },
  { id: 'machine', title: '二〇一六年的售货机' },
  { id: 'time', title: '时间' },
  { id: 'background', title: '法律与医学背景' },
];
export const paragraphSection = (index: number) => index < 18 ? 'preface' : index < 24 ? 'tone' : 'setting';
export const images = {
  hero: { src: heroImage, alt: '雨夜的校园操场旁，两台旧售货机立在香樟树下，暖光照着散落的矿泉水瓶。', title: '操场东北角', caption: text(27), index: '01' },
  school: { src: schoolImage, alt: '江城老城区中的中学校园，旧教学楼围绕着塑胶跑道，两棵高大的香樟树守在操场一角。', title: '渡州市 · 蕴德中学', caption: text(26), index: '02' },
  still: { src: stillImage, alt: '夕光落在旧课桌上的矿泉水瓶、白色橡皮和一张戴草帽的鸭子素描旁。', title: '一瓶水的余响', caption: text(6), index: '03' },
};
