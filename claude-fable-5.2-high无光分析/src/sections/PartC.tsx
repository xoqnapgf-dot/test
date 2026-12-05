import type { ReactNode } from "react";
import { Q, Seal, Section, Row, H3 } from "../components/ui";
import { SECS, skyCss } from "../meta";

/* ───────────────────────── 陆 · 剑与卷名 ───────────────────────── */

const SWORDS: { vol: string; who: string; q: ReactNode; verb: string; cls: string; say: string }[] = [
  {
    vol: "卷一",
    who: "净灵 → 小七",
    q: <Q>背着剑，是为了告诉别人鞘里有剑。</Q>,
    verb: "不出",
    cls: "s-in",
    say: "用不出剑来教。",
  },
  {
    vol: "卷二",
    who: "女妖 → 小七",
    q: <Q>来，拔剑，我教你。</Q>,
    verb: "拔",
    cls: "s-out",
    say: "用拔剑来教。",
  },
  {
    vol: "卷二",
    who: "小七 → 徒弟",
    q: <Q>出剑吧，我教过你的。</Q>,
    verb: "求",
    cls: "s-in s-flip",
    say: "剑尖朝着自己，求徒弟动手。",
  },
];

export function Jian() {
  return (
    <Section index={6}>
      <H3 n="一">一把剑传了三手</H3>
      <Row>
        <p className="lead">同一个“教”字，在大纲里出现了三次，每次换一个人拿剑。</p>
      </Row>

      <div className="swords">
        {SWORDS.map((s, i) => (
          <div className={"sw-row " + s.cls} key={i}>
            <div className="sw-meta">
              <b>{s.verb}</b>
              <span>
                {s.vol}
                <br />
                {s.who}
              </span>
            </div>
            <div className="sw-body">
              <div className="sw-art" aria-hidden="true">
                <span className="a-hilt" />
                <span className="a-blade" />
                <span className="a-scab" />
              </div>
              <p className="sw-q">{s.q}</p>
              <p className="sw-say">{s.say}</p>
            </div>
          </div>
        ))}
      </div>

      <Row>
        <p>
          净灵用不出剑来教，女妖用拔剑来教；到第三次，小七成了被剑指着的那个，求徒弟动手。而
          <Q>欲求死不能</Q>
          这五个字说明，徒弟没有出剑——第三次又回到了第一次：鞘里有剑。
          <Seal k="猜" />
        </p>
        <p>
          净灵说那把剑是<Q>世间最锋利的东西</Q>
          ，一直没有解释。读到这里才有了一个：最锋利的，是不肯落下来的那一下。
        </p>
        <p>
          如果你认这条线，净灵那把剑最后可以在小七背上，一次也不出鞘，直到全书结束。（这一页左边那把剑，就是照这个意思做的：你读完，它才出鞘。）
        </p>
      </Row>

      <H3 n="二">三个卷名，各有来路</H3>
      <div className="juan">
        <article>
          <p className="juan-n">卷一</p>
          <h4>苦海无涯</h4>
          <p>
            俗语是“苦海无边，回头是岸”。你只取了前半句；后半句的位置上，放的是那首童谣——
            <Q>翻过了北岭就到家</Q>。岸是假的，这一卷的名字已经说了。
          </p>
        </article>
        <article>
          <p className="juan-n">卷二</p>
          <h4>病入膏肓</h4>
          <p>
            出自《左传·成公十年》。晋景公先梦见一个厉鬼，披发及地，说“杀余孙，不义。余得请于帝矣”；后来又梦见病变成两个小孩，躲到“肓之上，膏之下”，良医也够不着。
            <Seal k="确" />
          </p>
          <p>
            一个为人命来讨账的鬼；一种藏在最深处、化身为孩子的病。这个典故几乎就是你卷二的提纲：帝君手里的人命，
            <Q>刻在它们骨头里</Q>的恶，机器第二版杀掉的婴孩。
          </p>
        </article>
        <article>
          <p className="juan-n">卷三</p>
          <h4>日暮穷途</h4>
          <p>
            你说这是自造的成语，其实不是：“日暮途穷”本来就有“日暮穷途”这个异体。更要紧的是它的源头，《史记·伍子胥列传》——“吾日莫途远，吾故倒行而逆施之。”
            <Seal k="确" />
          </p>
          <p>
            日暮，和倒行逆施，出自同一句话。天要黑了，路还远，所以逆着来。这是帝君的句子，落在了卷三的名字上。
          </p>
        </article>
      </div>

      <Row>
        <p>
          所以我不赞成把卷二改成“奋天一搏”。三个卷名现在是三种治不好的状态——海、病、暮——整齐，而且都带典。“奋天一搏”把动作和结局都提前说了（一搏，就是没成）。这四个字更适合做卷二最后一章的章名。当然，这只是一票。
        </p>
        <p>
          书名可以两读：无光的明昼；或者，没有“光明”的昼。两读都成立。别改。
        </p>
      </Row>
    </Section>
  );
}

/* ───────────────────────── 柒 · 待补的账 ───────────────────────── */

const TODO: { t: string; b: ReactNode }[] = [
  {
    t: "给偶遇一个机制",
    b: (
      <>
        这个世界没有巧合，那十次相遇就不能是巧合。现成的机制就在你手里：小七每天都在吃死者，而死者有记忆、有执念、有没走完的路。让他的脚被吃下去的人带着走——想见净灵的不是他，是他肚子里某个被净灵超度过的人。这样，设定的漏洞反过来成了设定里最阴森的一条。
      </>
    ),
  },
  {
    t: "把容貌窃取用上",
    b: (
      <>
        大纲里一次也没有出现。最省事的用法：家乡灭了多年以后，小七在一张陌生人的脸上，认出自己兄长的眉眼。
      </>
    ),
  },
  {
    t: "交代兄长",
    b: (
      <>
        开篇是<Q>穆小七和兄长外出</Q>
        ，之后兄长再没有出现。黑耳死的时候，小七喊的是“兄弟”。真兄长的下落如果写在前面，这一声才是回声。
      </>
    ),
  },
  {
    t: "给女妖一个退场，给徒弟一个来历",
    b: <>前者教过他拔剑，后者要对他拔剑。两个人现在都只有一句台词的厚度。</>,
  },
  {
    t: "酒楼那笔账",
    b: (
      <>
        <Q>旁白却揭示酒楼内已是一地尸体</Q>
        ——这一场留白是对的，但它需要后账。卷二小七造机器的时候，这一地尸体记在谁名下？第二版扫到他自己，读出来的是什么？这是现成的戏。
      </>
    ),
  },
  {
    t: "卷三要有一件大事",
    b: <>按题词，应当是天重新压下来，北地的人忘了天曾经亮过。可以让小七是最后一个还记得的人。</>,
  },
  {
    t: "北岭",
    b: (
      <>
        童谣是全书的动机；卷二他人已经在北边了，却没有谁翻过那道岭。岭那边是什么，至少要让一个人去看一眼——哪怕什么也没有。
      </>
    ),
  },
  {
    t: "换一组参照",
    b: (
      <>
        你举的是《金刚狼3》和《活着》。这两部的痛，都靠“有人不该受这个罪”——劳拉；有庆、凤霞。你的世界里没有这样的人，所以更近的亲戚其实是鲁迅：《狂人日记》的吃人，《药》的馒头，还有《野草·希望》里那句“绝望之为虚妄，正与希望相同”。帝君那句
        <Q>没人看的东西，改起来省事</Q>，和它是一个调子。
      </>
    ),
  },
];

export function Bu() {
  return (
    <Section index={7}>
      <Row>
        <p className="lead">右栏的“过”，逐条给个办法。能用你已有的设定解决的，尽量不加新设定。</p>
      </Row>
      <ol className="todo">
        {TODO.map((x, i) => (
          <li key={x.t}>
            <span className="todo-n" aria-hidden="true">
              {["壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌"][i]}
            </span>
            <div>
              <h4>{x.t}</h4>
              <p>{x.b}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ───────────────────────── 入夜（不入目录）───────────────────────── */

export function Dusk() {
  const a = skyCss(SECS[7].sky.lum);
  const b = skyCss(SECS[8].sky.lum);
  return (
    <div
      className="dusk"
      data-lum={SECS[8].sky.lum}
      data-lift={0.05}
      data-glow={0}
      data-ramp="1"
      style={{ background: `linear-gradient(to bottom, ${a} 0%, ${b} 50%, ${b} 100%)` }}
    >
      <div className="wrap">
        <p className="dusk-k">卷三 · 题词</p>
        <p className="dusk-q">
          <Q>他们不再会看见太阳，也不会记得曾有光照耀过</Q>
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── 捌 · 结 ───────────────────────── */

const SRC: { t: string; d: string; u: string }[] = [
  { t: "窑洞对（1945）", d: "cndca.org.cn", u: "http://www.cndca.org.cn/mjzy/ztzl/hdlzt/_1007539/_1007551/_1007563/1030385/index.html" },
  { t: "“与天奋斗”考辨", d: "theory.people.com.cn", u: "http://theory.people.com.cn/n1/2024/0129/c40764-40168551.html" },
  { t: "十大军事原则（1947）", d: "zh.wikipedia.org", u: "https://zh.wikipedia.org/wiki/目前形势和我们的任务" },
  { t: "“阎王殿”谈话（1966.3）", d: "wyzxwk.com", u: "https://www.wyzxwk.com/Article/lishi/2024/12/502026.html" },
  { t: "“造反有理”（1939）", d: "wyzxwk.com", u: "https://www.wyzxwk.com/Article/lishi/2016/07/367744.html" },
  { t: "七千人大会讲话（1962）", d: "zhuanlan.zhihu.com", u: "https://zhuanlan.zhihu.com/p/549987085" },
  { t: "九大党章 · 九一三 · 571 纪要", d: "baike.baidu.com", u: "https://baike.baidu.com/item/九·一三事件/2875458" },
  { t: "“和尚打伞”（1970）", d: "piyao.org.cn", u: "https://www.piyao.org.cn/2021-05/07/c_1211144389.htm" },
  { t: "给江青的信（1966.7.8）", d: "speechfree.github.io", u: "https://speechfree.github.io/cultural-revolution-database/post/1097/" },
  { t: "“斗私，批修”", d: "chinadigitaltimes.net", u: "https://chinadigitaltimes.net/chinese/437810.html" },
  { t: "《周总理，你在哪里》", d: "fx361.com", u: "https://m.fx361.com/news/2020/0323/6474602.html" },
  { t: "《历史决议》（1981）", d: "reformdata.org", u: "http://www.reformdata.org/1981/0627/3627.shtml" },
  { t: "《七律·和郭沫若同志》", d: "news.sina.cn", u: "https://news.sina.cn/sa/2003-12-12/detail-ikkntiak8834923.d.html" },
  { t: "《搜神记》南斗北斗", d: "sohu.com", u: "https://www.sohu.com/a/444683991_120974622" },
  { t: "“日暮途穷”与《伍子胥列传》", d: "guoxuedashi.com", u: "https://www.guoxuedashi.com/diangu/22156mscv/" },
  { t: "《左传·成公十年》", d: "guoxuemeng.com", u: "https://www.guoxuemeng.com/guoxue/243.html" },
  { t: "《狂人日记》", d: "163.com", u: "https://www.163.com/dy/article/D909NLFV0521SQG6.html" },
  { t: "《西游记》第三回", d: "yunqi.qq.com", u: "https://m.yunqi.qq.com/read/50895102/8" },
  { t: "酆都大帝与五方鬼帝", d: "taoist.org.cn", u: "http://www.taoist.org.cn/getDjzsById.do?id=147" },
  { t: "钟馗传说", d: "zhuanlan.zhihu.com", u: "https://zhuanlan.zhihu.com/p/163600476" },
  { t: "净明道", d: "yongzhentang.com", u: "https://yongzhentang.com/SchoolDetails/514.html" },
  { t: "《太微仙君功过格》（1171）", d: "zh.daoinfo.org", u: "https://zh.daoinfo.org/index.php?title=又玄子" },
  { t: "《了凡四训》功过格", d: "lfsx.cn", u: "https://www.lfsx.cn/xiangjieban/288.html" },
  { t: "纳垢 / Nurgle", d: "baike.baidu.com", u: "https://baike.baidu.com/item/纳垢/23282587" },
  { t: "尸陀林", d: "cidian.jingtumen.com", u: "https://cidian.jingtumen.com/post/82256.html" },
  { t: "《法华经·药王菩萨本事品》", d: "bookgb.bfnn.org", u: "https://bookgb.bfnn.org/books/0139.htm" },
  { t: "《动物农场》本杰明", d: "animalfarm.fandom.com", u: "https://animalfarm.fandom.com/wiki/Benjamin" },
  { t: "《金驴记》", d: "zh.wikipedia.org", u: "https://zh.wikipedia.org/zh-hans/金驴记" },
  { t: "《野草·希望》", d: "icesmall.cn", u: "http://t.icesmall.cn/book/1/193/20.html" },
  { t: "《金刚经》", d: "lingyinsi.com", u: "https://www.lingyinsi.com/detail_6716.html" },
];

export function Jie() {
  return (
    <Section index={8} className="dark sec-jie">
      <ol className="final">
        <li>
          <p className="ask">
            <b>问一</b>如何评价
          </p>
          <p>
            值得写完。世界观已经自洽到可以推演，最好的几句台词已经是成品。欠的全在故事这一层：主角的主动，卷三的事件，几个掉线的人。
          </p>
          <p>先后顺序：先定旁白站哪一边；再把机器那条线写过帝君线；最后补卷三。</p>
        </li>
        <li>
          <p className="ask">
            <b>问二</b>如何理解帝君
          </p>
          <p>
            他是这个只有罪、没有账的世界里，唯一坚持要一本账的人。先跟人算，再跟鬼算，最后去找那个只定罪、不记账的东西算。
          </p>
          <p>他不是答案。他是书里唯一把问题问到头的人。</p>
        </li>
        <li>
          <p className="ask">
            <b>问三</b>原型怎么看
          </p>
          <p>借得对。留逻辑，减口吻；账摆全，不判。</p>
        </li>
      </ol>

      <div className="final-end">
        <p className="final-q">
          <Q>我这个人，就是——</Q>
        </p>
        <p className="final-title" aria-label="无　明昼">
          <span>无</span>
          <span className="gone" aria-hidden="true">
            光
          </span>
          <span>明</span>
          <span>昼</span>
        </p>
      </div>

      <div className="digao">
        <H3>底稿</H3>
        <p>
          本页用到的史料与典籍，写之前都记进了一份底稿（在源码的 notes 目录里），成品里的引语和年份只从那里取。底稿共 38
          条：本轮检索并读到原文或转录的 35 条，其中给江青的信成文经过有争议，已在正文注明；另有 3
          条没有检索到、按通行说法处理——“认账，但不认罪”有无出处，《药》《金刚狼3》《活着》里的人物细节，以及“晓得”的方言归属（最后这条没有写进正文的判断）。
        </p>
        <p>
          凡带
          <Seal k="猜" />
          的，是我的解读，不是事实，共六处：未说完的半句，抬高的云，地府那场反造的是自己的反，没出鞘的第三剑，第七个空位，以及旁白的身份。对原文的计数（十次偶遇、三句旁白判词、七步生平）是我手数的。
        </p>
        <ul className="src">
          {SRC.map((s) => (
            <li key={s.u}>
              <a href={s.u} target="_blank" rel="noreferrer noopener">
                {s.t}
              </a>
              <span>{s.d}</span>
            </li>
          ))}
        </ul>
        <p className="colophon">
          字：正文思源宋体（Noto Serif SC），原文朱雀仿宋，均为 SIL OFL 开源字体。图：六幅水墨为本页生成，没有使用任何外部图片。
          <a href="#ti">回到开头</a>
        </p>
      </div>
    </Section>
  );
}
