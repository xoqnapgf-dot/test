import { Section, Wrap, JuanHead, Row, Yuan, Tip, Figure, STATIONS } from "../ui";
import Diagonal from "../components/Diagonal";
import { LadderFigure } from "../components/Figures";

const GIST: Record<string, string> = {
  j1: "数得完的，与数不完、却每一个都有号的。",
  j2: "第一次发现：有的无穷，排不上号。",
  j3: "高，不等于够不着。",
  j4: "两样工具都造不出来的大小；城里自成天下。",
  j5: "城脚下还有城，名字越叠越长。",
  j6: "不再问有多少，改问躲不躲得开。",
  j7: "马洛级的世界之间，是什么关系。",
  j8: "不用数学，怎样写出这种量级。",
  j9: "一篇照着这些律写成的小说。",
  ba: "马洛之上，以及学名对照。",
};

export function Hero() {
  return (
    <Section id="top" theme="paper" className="grain overflow-hidden">
      <Wrap className="pt-14 sm:pt-20 lg:pt-24">
        <div className="flex gap-6 sm:gap-10 items-start">
          <h1
            className="vert head shrink-0 border-[1.5px] px-2.5 sm:px-3.5 py-5 text-[2.6rem] sm:text-[3.6rem] lg:text-[4.4rem] leading-none tracking-[0.18em]"
            style={{ borderColor: "var(--acc)", color: "var(--ink)" }}
          >
            必经之城
          </h1>
          <div className="min-w-0 pt-1 max-w-[38rem]">
            <p className="text-[0.9375rem] sm:text-[1rem] tracking-[0.12em]" style={{ color: "var(--acc)" }}>
              一部无穷地理志
            </p>
            <p className="mt-2 text-[0.9375rem] sm:text-[1rem]" style={{ color: "var(--mute)" }}>
              写给看不懂数学、只大概理解“强不可达”的人
            </p>
            <div className="prose-zh mt-6 sm:mt-8">
              <p className="lead">
                这是一份地图，画的不是山川，而是“大”本身的地形。不用公式，不用符号，只用村、长街、楼、城与路。
              </p>
              <p>
                从数得完的村子出发，一直走到一种叫“马洛”的地方。在那里，城有多少已经不要紧；要紧的是：<span className="dot">无论你怎么走，都躲不开城</span>。
              </p>
            </div>
            <p className="mt-6 text-[0.9375rem] leading-[1.8]" style={{ color: "var(--mute)" }}>
              往下读，便是往上走。<span className="hidden lg:inline">左侧</span><span className="lg:hidden">屏幕底部</span>是登程图，读到哪里都能一步跳到任何一卷。
            </p>
          </div>
        </div>
      </Wrap>
      <div className="relative mt-10 sm:mt-14">
        <img
          src="./images/hero.jpg"
          alt="水墨长卷：一座山上层层叠叠布满城池，小城在大城之下，一条小路向雾中的山顶蜿蜒"
          width={1568}
          height={523}
          className="block w-full h-auto max-h-[78vh] object-cover"
          style={{ WebkitMaskImage: "linear-gradient(transparent 0, #000 12%, #000 80%, transparent 100%)", maskImage: "linear-gradient(transparent 0, #000 12%, #000 80%, transparent 100%)" }}
        />
      </div>
    </Section>
  );
}

export function Prelude() {
  return (
    <Section id="xu" theme="paper" className="grain pb-16">
      <Wrap>
        <JuanHead num="序" title="读法" sub="怎样用脚，走一条数学家用符号走的路" />
        <Row note={<>页面右侧的红字是“批”（手机上落在段后），用大白话把正文再说一遍。每卷末尾的“原名”，是给你日后查书用的学名。只读正文，也读得通。</>}>
          <p>
            数学家走这条路，用的是符号。我们换一种走法：每遇到一种“大”，就给它一个看得见的样子——一个村子，一条长街，一座楼，一座城，一条夜路。
          </p>
          <p>
            每个比喻都对得上一条真正的定义。比喻不够严密、只能示意的地方，批里会直说。
          </p>
        </Row>
        <Row note={<>前五卷都在问“有多少”，第六卷改问“躲不躲得开”。整份地图的转折点只有这一个。</>}>
          <p>
            如果你只想带走一句话，就带走这一句：<span className="dot">马洛的大，不在更多，而在更躲不开。</span>
          </p>
        </Row>

        <Figure title="全程一览" caption="山上的七卷自下而上排列，最后三卷是下山后回到案头的事。点任何一行即可前往。">
          <ol className="grid gap-0">
            {STATIONS.filter((s) => s.id !== "xu").map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="group grid grid-cols-[3.2rem_1fr] sm:grid-cols-[3.6rem_minmax(0,12rem)_1fr] gap-x-3 gap-y-0.5 py-3 border-b items-baseline"
                  style={{ borderColor: "var(--line)" }}
                >
                  <span className="head text-[0.9375rem]" style={{ color: "var(--acc)" }}>{s.num}</span>
                  <span className="head text-[1.0625rem] sm:text-[1.125rem] group-hover:underline underline-offset-4" style={{ color: "var(--ink)" }}>{s.name}</span>
                  <span className="col-start-2 sm:col-start-auto text-[0.9375rem] sm:text-[1rem] leading-[1.7]" style={{ color: "var(--mute)" }}>{GIST[s.id]}</span>
                </a>
              </li>
            ))}
          </ol>
        </Figure>
      </Wrap>
    </Section>
  );
}

export function Juan1() {
  return (
    <Section id="j1" theme="paper" className="grain pb-12">
      <Wrap>
        <JuanHead num="卷一" title="村与长街" sub="数得完的，与数不完、却每一个都有号的" />
        <Row note={<>有穷，就是数得完。哪怕数目大到写满一座图书馆，只要有最后一个，它就还在村里。</>}>
          <p className="lead">先从村子说起。</p>
          <p>
            村子再大，也有最后一户人家。你可以挨家挨户地数，数到某一户，就数完了。这就是“有穷”：无论多大，总有尽头。一亿户的村子和三户的村子，在这份地图上是同一种地形。
          </p>
        </Row>
        <Row note={<>可数无穷：能排成第一、第二、第三……永远排不完，但每一个都排得上号。</>}>
          <p>
            出了村，是一条长街。街边人家挂着门牌：一号，二号，三号……这条街没有最后一户。
          </p>
          <p>
            但它有一个了不起的性质：<span className="dot">每一户都有门牌</span>。随便你指着哪一户，它的门牌都是某个确定的号码；你走上足够久，总能走到它门前。
          </p>
        </Row>
        <Row note={<>这是无穷第一个反直觉的地方：加倍、再加倍，只要还能一一挂上门牌，就仍是“长街那么多”。后面所有更高的地方，都不能靠“翻倍”到达。</>}>
          <p>
            长街永远住不满。半夜来了一位客人，只要请每户人家都搬到下一个门牌，一号就空出来了。来了一整条长街那么多的客人，也住得下：请原来的住户都搬到双号，单号全给新客人。
          </p>
          <p>在长街上，“多一倍”并不会让它变大。</p>
        </Row>
        <Tip>
          写长街，别写“无数的房子”，写“没有最后一户，却户户有门牌”。前者只是形容词，后者是一个能想象的画面，而且准确。
        </Tip>
        <Yuan>有限；可数无穷（记作 ℵ<sub>0</sub>，读作“阿列夫零”）</Yuan>
      </Wrap>
    </Section>
  );
}

export function Juan2() {
  return (
    <Section id="j2" theme="paper" className="grain pb-12">
      <Wrap>
        <JuanHead num="卷二" title="无号之人" sub="第一次发现：有的无穷，排不上号" />
        <Row>
          <p className="lead">长街之外，有一片住着记录者的土地。</p>
          <p>
            这里每个人都有一本日记，从初一开始，每天只记一个字：晴，或者雨。日记永远记下去，没有最后一天。两本日记只要有哪怕一天不同，就是两个人。
          </p>
        </Row>
        <Row>
          <p>
            户籍官来了。他想把这里的每一个人都安顿到长街上，一人一个门牌。他排好一份名单：一号是谁，二号是谁……然后，一个人从队伍外面走了进来。
          </p>
        </Row>
        <Row note={<>要紧的不是户籍官不够勤快，而是：任何一份名单，都必然漏人。这片土地上的人，比长街的门牌多。这就叫“不可数”。</>}>
          <p>
            这个人的日记是这样记的：初一，和一号相反；初二，和二号相反；初三，和三号相反……与第几号，就在第几天不同。于是他和名单上的每一个人都至少有一天对不上。他不在名单上。
          </p>
          <p>
            户籍官把他补进去，重排一遍。可同样的办法，立刻又能造出一个名单外的人。
          </p>
        </Row>
        <Figure
          title="试一试：名单外的人"
          caption={<>图里只画了前七个人的前七天。真实的名单和日记都没有尽头，但造“名单外之人”的办法不变：沿着那条红色的斜线，逐日反着记。</>}
        >
          <Diagonal />
        </Figure>
        <Row>
          <p>
            这个办法由康托尔在 1891 年发表，今天叫作“对角线论证”。它第一次让人确信：无穷与无穷，并不一样大。从这里开始，“大”有了台阶。
          </p>
        </Row>
        <Tip>
          写“多到不可数”，不要写“多得数不清”——长街也数不清。要写“无论怎么编册，总有人站在名单外”。<span className="dot">漏</span>，才是这一层的标志。
        </Tip>
        <Yuan>不可数集；康托尔对角线论证</Yuan>
      </Wrap>
    </Section>
  );
}

export function Juan3() {
  return (
    <Section id="j3" theme="paper" className="grain pb-16">
      <Wrap>
        <JuanHead num="卷三" title="楼梯与短梯" sub="高，不等于够不着" />
        <Row note={<>记录者的土地究竟在第几层，数学至今判不了：常规公理允许它落在许多不同的层上。这是另一个著名的故事（连续统假设），这里不展开。</>}>
          <p>
            在记录者的土地之上，还有楼。楼的每一层都恰好比下面一层大一号，中间没有别的大小。第一层是最小的一种不可数；第二层又比第一层大一号……楼层本身，也像长街一样编号：第一层、第二层、第三层，没有最后一层。
          </p>
        </Row>
        <Row>
          <p>
            在所有这些楼层之上，立着一座峰。它比任何一层都高。站在第一万层往上望，它依然高不可及。你会忍不住说：这总该是不可抵达了吧？
          </p>
        </Row>
        <Row note={<>能被一根比自己“短”的梯子够到，数学里叫“奇异”。这座峰就是如此：它看似极高，可只用长街那么多级，就到了。</>}>
          <p>
            一个樵夫扛着一根梯子走过来。梯子不长——梯级只有长街那么多。他把第一级踩在第一层，第二级踩在第二层，第三级踩在第三层……梯子走完，他已站在峰顶。
          </p>
        </Row>
        <Figure title="高，不等于够不着" caption="楼层越往上画得越密，只是为了画得下。峰在一切楼层之上，而短梯的每一级各踩一层——梯级不过长街那么多。">
          <LadderFigure />
        </Figure>
        <Row note={<>大到能给自己编号，仍然“可攀”。所以，判断真正的不可抵达，看的不是有多高，而是：有没有比它短的梯子能够着它。</>}>
          <p>
            还有更狡猾的峰。有一座峰，它所在的层数恰好等于它自己的大小——它高到可以给自己编号。可是樵夫依旧只需要一根长街级数的梯子：先踩长街，再踩“第长街层”，再踩“第（第长街层）层”……一级比一级跨得远，梯子走完，也就到了。
          </p>
        </Row>
        <Tip>
          写“假高”，最好的办法是让一个小人物轻轻松松登上去。读者会记住那根短梯。下一卷的城之所以震撼，正是因为这根梯子在那里失效了。
        </Tip>
        <Yuan>阿列夫数列与后继基数；ℵ<sub>ω</sub>（奇异基数）；阿列夫不动点；正则与奇异</Yuan>
      </Wrap>
    </Section>
  );
}
