import type { ComponentType } from 'react';
import type { FigureId } from '../content/sections';
import ErrorBoundary from './ErrorBoundary';
import TwoDictionaries from './figures/TwoDictionaries';
import DollarSlider from './figures/DollarSlider';
import Inscription from './figures/Inscription';
import { Election1876, FigureImage, PassportTimeline, Ratio31, StatelessCard } from './figures/Figures';

const IMAGES: Partial<Record<FigureId, { src: string; alt: string; label: string; caption: string }>> = {
  jail: { src: './images/jail.jpg', alt: '铜版画：一间石墙牢房，包铁木门，铁栅栏窗把光照成条状，床上有一顶草帽和一本书', label: '图 1', caption: '1840 年代新英格兰小镇监狱的一间牢房。梭罗在里面过了一夜，说那墙“好像是石头和石灰堆出来的浪费”。' },
  market: { src: './images/market.jpg', alt: '铜版画：一个戴头巾的女人提着装满空白纸币的大篮子，在几乎空了的摊位前买一个面包', label: '图 2', caption: '物价每 15 小时翻一番的时候，一篮子纸币只够换一个面包。（据 1946 年匈牙利的情形示意）' },
  ballot: { src: './images/ballot.jpg', alt: '仿 1870 年代政治漫画：一个矮胖的政客倚着票箱冷笑，身后三只戴礼帽的秃鹫', label: '图 3', caption: '纳斯特 1871 年的漫画，让特威德倚着票箱说出了一句没有人记录他说过的话。（仿纳斯特风格示意）' },
  bandit: { src: './images/bandit.jpg', alt: '铜版画：山顶上匪首由手下加冕，山下骑兵向村民征收粮食，远处一座村子在燃烧', label: '图 4', caption: '匪首定居下来，戴上王冠——奥尔森的“坐寇”。山下的人在交粮食，远处烧着的，是不肯交的村子。（示意）' },
  prison: { src: './images/prison.jpg', alt: '铜版画：一条石砌监狱走廊，两排包铁的牢门，其中一扇的小窗开着，漏出光', label: '图 5', caption: '一条走廊，两排门。绑架和监禁的差别，在门后那几张纸：逮捕证、判决书、释放日。' },
  guillotine: { src: './images/guillotine.jpg', alt: '铜版画：黎明空旷广场上的断头台，几名士兵和一位神父站在广场边上', label: '图 6', caption: '黎明，空旷广场上的断头台。加缪：死刑是“所有谋杀中预谋最深的一种”。' },
  levee: { src: './images/levee.jpg', alt: '铜版画：1793 年的法国村广场，一人在木台上宣读法令，农民把火枪递给年轻人，妇女在缝帐篷，儿童拆旧布', label: '图 7', caption: '1793 年 8 月 23 日之后：青年去打仗，已婚者铸武器，妇女缝帐篷，儿童拆旧布。法令第一条把每个人都写了进去。' },
  border: { src: './images/border.jpg', alt: '铜版画：雪原上一道木栅栏伸向地平线，一座小瞭望塔，一个提着行李的旅人站在关闭的栏木前', label: '图 8', caption: '雪原上的栏杆，一直伸到地平线。“圈养”这个词，在这里不需要解释。' },
  stray: { src: './images/stray.jpg', alt: '铜版画：雨夜街头，一只没有项圈的瘦狗坐在煤气灯下，隔着铁门看着门内台阶上戴着项圈安睡的胖狗', label: '图 9', caption: '没有项圈的狗，坐在有项圈的狗的门外。' },
};

const MAP: Partial<Record<FigureId, ComponentType>> = {
  twoDict: TwoDictionaries,
  dollar: DollarSlider,
  election: Election1876,
  ratio: Ratio31,
  timeline: PassportTimeline,
  inscription: Inscription,
  stateless: StatelessCard,
};

export default function FigureSwitch({ id, wide }: { id: FigureId; wide?: boolean }) {
  const img = IMAGES[id];
  const Comp = MAP[id];
  return (
    <ErrorBoundary label="这个图">
      {Comp ? <Comp /> : img ? <FigureImage {...img} wide={wide} /> : null}
    </ErrorBoundary>
  );
}
