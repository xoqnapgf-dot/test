import { useState } from "react";
import { Reveal, Tag } from "./ui";
import { cn } from "@/utils/cn";

type Entry = {
  id: string;
  img: string;
  alt: string;
  glyph: string; // e.g. 鬼圣
  name: string;
  role: string;
  proto: string;
  quote: string;
  quoteSrc: string;
};

const ENTRIES: Entry[] = [
  {
    id: "r-jingling",
    img: "./images/p-jingling.jpg",
    alt: "衣衫褴褛的瘦削道人，背着未出鞘的剑，手里拿着一个馒头，眼神刻薄",
    glyph: "鬼圣",
    name: "净灵道人",
    role: "全篇的严师，也是世间为数不多的真圣人。动不动杀人，但杀的都是恶人；走净化灵魂、洗涤罪孽之路。",
    proto: "活佛 / 济公式的“疯癫圣人”+ 剑圣。背剑不出剑——「背着剑，是为了告诉别人鞘里有剑」：威慑即教育，道法留在人身上比剑更利。",
    quote: "多哭点，我蘸点味。",
    quoteSrc: "卷一 · 他蘸着小七的眼泪鼻涕吃馒头",
  },
  {
    id: "r-shituo",
    img: "./images/p-shituo.jpg",
    alt: "山一般巨大的坐佛形躯体，表面由无数人脸叠成，心口一点暗红，脚下站着渺小的人",
    glyph: "鬼佛",
    name: "尸陀",
    role: "慈悲的恐怖载体：无条件吸收尸体与血灵，皮肤上全是扭曲蠕动的人脸，体型如山，却大慈大悲、压制血厄。",
    proto: "地藏王菩萨（“地狱不空，誓不成佛”）的黑暗版——把地狱搬进自己身体里。结尾用岩浆神火把自己与体内亡灵一起炼化，是献祭式净化。",
    quote: "说书人醒木，拍不醒众生妒。",
    quoteSrc: "卷三 · 说书人口中尸陀的结局",
  },
  {
    id: "r-guixian",
    img: "./images/p-guixian.jpg",
    alt: "山洞口两个白须老人对坐下棋，地上横着一截朽烂的斧柄",
    glyph: "鬼仙",
    name: "下棋二老",
    role: "看透规则、却不改规则的人——与帝君形成全篇最重要的对照：仙人看章程，帝君打章程。",
    proto: "烂柯山王质观棋的仙人（任昉《述异记》所载）＋ 庄子式禅机。",
    quote: "你是想死，还是不想活？—— 区别可大了。 / 善恶有报或许才是不符合天道。",
    quoteSrc: "卷一 · 与穆小七的对话",
  },
  {
    id: "r-guidi",
    img: "./images/p-guidi.jpg",
    alt: "雷光漫天的山巅，一个人影站在最高处，身后人马沿山脊攀登",
    glyph: "鬼帝",
    name: "帝君",
    role: "全篇唯一把矛头指向“章程本身”的人。详见第三节“帝君：打章程的人”。",
    proto: "大闹天宫者（孙悟空）＋ 霸王（项羽，力战而亡）＋ 大一统帝王的混合；西方对应盗火的普罗米修斯——改命，然后被钉在山上。（是否自觉化用这些原型「存疑」，原稿未明说）",
    quote: "认账，但不认罪。",
    quoteSrc: "卷二 · 血灵残响中的对话",
  },
  {
    id: "r-wuxiang",
    img: "./images/p-wuxiang.jpg",
    alt: "年轻美丽的女子垂眼而立，长发被风吹起，眼神沧桑冷漠",
    glyph: "鬼尊",
    name: "无相",
    role: "冷眼旁观的神：法力通天，只看着人间更迭、一个个纪元；进入血灵看众生一生，度的是自己的岁月。碍事的顺手抹除。",
    proto: "佛陀之眼 / 冷漠神明式的观者——年轻漂亮的外表配一双沧桑的眼睛，暗扣那个聚鬼成界却冷眼旁观的天尊。",
    quote: "遇到碍事的就会顺手抹除。",
    quoteSrc: "原文 · 无相的行事；她并不是在跟着小七，只是恰好顺路",
  },
  {
    id: "r-heier",
    img: "./images/p-heier.jpg",
    alt: "一头耳朵被烧黑的灰驴，眼神狡黠，像是正要说句风凉话",
    glyph: "鬼妖",
    name: "黑耳（驴）",
    role: "比人更像人的「畜牲」：智慧如哲学家，嘴贱蹄也贱。他的死是全篇最痛的结构性死亡——最像人的人，死在最像鬼的人群里。",
    proto: "会说话的动物智者传统：阿普列乌斯《金驴记》（人变驴）的反向——驴拥有人的智慧；+ 西游白龙马（神堕畜胎）。",
    quote: "他们都说我是畜牲，可我倒觉得自己挺像人。 / 死的好啊……现在造孽的人死了，也算结了帐。",
    quoteSrc: "卷一 · 黑耳",
  },
  {
    id: "r-nvyao",
    img: "./images/p-nvyao.jpg",
    alt: "半人形的女妖剑客，前臂隐有鳞纹，正从鞘中拔剑",
    glyph: "女妖",
    name: "无名女剑客",
    role: "亦师亦友亦侣。「来，拔剑，我教你。」她的「无名」与黑耳的命名论互文：名字只是拿别人的镜子照自己，还不如没有。",
    proto: "唐传奇女剑侠聂隐娘（裴铏《传奇》）＋ 越女论剑式的女剑师。",
    quote: "世上有几个的名是自己取的？就算自己取了，也无非是拿其他人的镜子照自己，还不如没名字来的好。",
    quoteSrc: "卷二 · 黑耳替她起名时的对话",
  },
  {
    id: "r-muxiaoqi",
    img: "./images/p-muxiaoqi.jpg",
    alt: "背着包袱的少年背影，独自站在通往崩塌群山的荒路上",
    glyph: "灰",
    name: "穆小七",
    role: "灰色的每一个人：灰色的天穹下活了十五年，心也在灰里浸了十五年。家乡被山崩毁灭，从此在路上。",
    proto: "余华《活着》里的福贵（时代洪流中幸存的小人物）＋ 《金刚狼3》里的罗根（家园尽毁、迟暮之年仍在赶路）——正是你自己定的融合。",
    quote: "穆小七在这灰色的天穹下活了十五年。",
    quoteSrc: "卷一 · 第一章「灰」",
  },
];

function Portrait({ e }: { e: Entry }) {
  const [ghost, setGhost] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setGhost((g) => !g)}
      aria-pressed={ghost}
      aria-label={`鬼面幻视：${e.name}`}
      className={cn(
        "ghost block w-full cursor-pointer rounded-sm border border-line bg-panel-2 text-left outline-none transition-colors duration-300 focus-visible:border-blood",
        ghost && "is-ghost",
      )}
    >
      <img src={e.img} alt={e.alt} loading="lazy" decoding="async" className="block aspect-[2/3] w-full object-cover" />
      <span className="ghost-veil" aria-hidden />
      <span className="ghost-label absolute bottom-2 left-2 z-[3] rounded-sm bg-bg/70 px-1.5 py-0.5 font-brush text-[15px] text-blood" aria-hidden>
        鬼面
      </span>
    </button>
  );
}

const RANKS = [
  { c: "圣", id: "r-jingling", n: "净灵" },
  { c: "佛", id: "r-shituo", n: "尸陀" },
  { c: "仙", id: "r-guixian", n: "二老" },
  { c: "帝", id: "r-guidi", n: "帝君" },
  { c: "尊", id: "r-wuxiang", n: "无相" },
  { c: "妖", id: "r-heier", n: "黑耳" },
];

function RankBoard() {
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <Reveal className="mb-10">
      <figure className="rounded-md border border-line bg-panel/70 p-5 md:p-7">
        <figcaption className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <span className="font-brush text-[22px] text-ink">图六 · 鬼字号神谱</span>
          <span className="font-mono text-[12px] tracking-wider text-ink-faint sm:text-right">六阶 · 一个“鬼”字</span>
        </figcaption>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {RANKS.map((r) => (
            <button
              key={r.c}
              type="button"
              onClick={() => jump(r.id)}
              className="group relative flex flex-col items-center rounded-sm border border-line bg-panel-2/60 px-2 pb-3 pt-2 transition-colors duration-300 hover:border-blood/50"
            >
              <span className="font-brush text-[17px] leading-none text-blood/90 transition-transform duration-300 group-hover:-translate-y-0.5">鬼</span>
              <span className="mt-1 font-brush text-[38px] leading-none text-ink">{r.c}</span>
              <span className="mt-2 text-[12px] text-ink-dim">{r.n}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            { c: "女妖", id: "r-nvyao", n: "无名 · 不在鬼字号里" },
            { c: "灰", id: "r-muxiaoqi", n: "穆小七 · 不是人也不是鬼" },
          ].map((r) => (
            <button
              key={r.c}
              type="button"
              onClick={() => jump(r.id)}
              className="flex items-center gap-3 rounded-sm border border-dashed border-ink-faint/40 px-3 py-2.5 text-left transition-colors duration-300 hover:border-blood/50"
            >
              <span className="font-brush text-[24px] leading-none text-ink">{r.c}</span>
              <span className="text-[12.5px] leading-snug text-ink-dim">{r.n}</span>
            </button>
          ))}
        </div>
        <p className="mt-5 text-[14px] leading-[1.9] text-ink-dim">
          圣·佛·仙·帝·尊·妖，正好是一整套神仙位阶；每一阶前面扣一个「鬼」字。头衔是行为挣来的，本质洗不掉。
          下面每张画像都可以点一下 —— 那是穆小七偶尔看见的<span className="text-blood">鬼面幻视</span>。
        </p>
      </figure>
    </Reveal>
  );
}

export default function Roster() {
  return (
    <div className="mt-2">
      <RankBoard />
      {ENTRIES.map((e, i) => (
        <Reveal key={e.id} delay={i % 2 ? 40 : 0}>
          <article id={e.id} className="scroll-mt-24 border-t border-line py-8">
            <div className="grid grid-cols-[92px_1fr] gap-x-5 gap-y-4 md:grid-cols-[168px_1fr] md:gap-x-7">
              <div className="md:row-span-2">
                <Portrait e={e} />
              </div>
              <div className="self-end md:self-start">
                <p className="font-brush text-[40px] leading-none text-ink md:text-[46px]">
                  <span className="text-blood">{e.glyph[0]}</span>
                  {e.glyph.slice(1)}
                </p>
                <p className="mt-2 text-[15px] font-semibold text-ink-dim">{e.name}</p>
              </div>
              <div className="col-span-2 md:col-span-1">
                <p className="text-[15px] leading-[1.95] text-ink/90">{e.role}</p>
                <p className="mt-2.5 text-[14px] leading-[1.9] text-ink-dim">
                  <span className="font-mono text-[12px] tracking-wider text-blood">原型 </span>
                  {e.proto}
                  <Tag>我的解读</Tag>
                </p>
                <blockquote className="mt-3 border-l border-line pl-4 text-[14px] leading-[1.85] text-ink-dim">
                  <span className="text-blood/80">「</span>
                  {e.quote}
                  <span className="text-blood/80">」</span>
                  <span className="ml-2 font-mono text-[12px] tracking-wide text-ink-faint">—— {e.quoteSrc}</span>
                </blockquote>
              </div>
            </div>
          </article>
        </Reveal>
      ))}
      <Reveal>
        <p className="border-t border-line pt-6 text-[15px] leading-[1.95] text-ink-dim">
          整套「鬼字号」谱系的高明处在于：每一种美德在原罪世界里都变成悖论——
          <span className="text-ink">圣人杀人，佛陀食尸，仙人冷笑，帝君战天，尊者旁观，妖怪比人更像人。</span>
          读者熟悉的每一尊「神」，在这里都戴上了鬼面。而穆小七——古人说他「不是人也不是鬼」——是谱系之外唯一的变数。
        </p>
      </Reveal>
    </div>
  );
}
