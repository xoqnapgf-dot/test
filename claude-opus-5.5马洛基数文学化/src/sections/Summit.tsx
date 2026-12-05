import { Section, Wrap, JuanHead, Row, Yuan, Tip, Figure } from "../ui";
import RoadGame from "../components/RoadGame";
import { LawGlyph } from "../components/Figures";

export function Juan6() {
  return (
    <Section id="j6" theme="night" className="pb-16">
      <div className="relative">
        <img
          src="./images/night.jpg"
          alt="夜色中的群山，每一道山脊与山谷间都散落着点灯的城池，蜿蜒的道路无一不穿过亮着灯的城"
          width={1568}
          height={672}
          loading="lazy"
          className="block w-full h-auto max-h-[80vh] object-cover"
          style={{ WebkitMaskImage: "linear-gradient(transparent 0, #000 10%, #000 78%, transparent 100%)", maskImage: "linear-gradient(transparent 0, #000 10%, #000 78%, transparent 100%)" }}
        />
      </div>
      <Wrap>
        <JuanHead num="卷六" title="马洛：无处可避" sub="不再问有多少，改问躲不躲得开" />
        <Row>
          <p className="lead">马洛之城，不是塔的更高一层。它换了一个问题。</p>
          <p>
            前面所有的卷，都在问“有多少”：有多少户，有多少层，有多少座城。马洛之城问的是：<span className="dot">城，躲得开吗？</span>
          </p>
        </Row>
        <Row note={<>守这两条规矩的路，数学里叫“闭无界集”（club）：“无界”就是不停，“闭”就是不装作没路过。</>}>
          <p>为了问清楚，先立两条行路的规矩。</p>
          <p>
            第一条，<span className="key">不停</span>：路要一直通往山顶，不能半途而止。
          </p>
          <p>
            第二条，<span className="key">不装作没路过</span>：如果你的脚步越来越碎，越来越逼近某一处，那么那一处也必须算作你歇脚的一站。你不能无限地逼近一扇门，却声称自己从未到过门前。
          </p>
        </Row>
        <Row note={<>马洛基数：本身强不可达，并且它脚下的不可达基数构成一个“驻集”——驻集，就是与每一条守规矩的路都相交的地方。</>}>
          <p>马洛之城的定义只有一句：</p>
          <p className="lead">
            它本身是一座不可达之城；并且在它脚下的大地上，任何一条守这两条规矩的路，都必定会在某一夜，宿进一座不可达之城。
          </p>
        </Row>
        <Row note={<>三种说法是同一个意思。第二种是参考书里的等价表述；第三种是“每个正规函数都有不可达的不动点”的白话——“一步步往上造、造到无穷处就合为一体”，正是“正规”的意思。</>}>
          <p>同一件事，还有两种说法。</p>
          <p>
            <span className="key">路标的说法</span>：你随手往山上撒一串路标，撒法任意，只要一路撒到山顶，那么总有一座不可达之城，恰好坐落在你某一段路标的汇聚之处。
          </p>
          <p>
            <span className="key">建造的说法</span>：任何一套有条理的建造法则——一步一步往上造，每造到无穷处，就把此前造的合为一体——总会在某一步，恰好造到一座不可达之城的大小。
          </p>
        </Row>

        <Figure
          title="试一试：提灯夜行"
          caption={<>这是一则寓言式的示意，不是证明：真实的大地无穷无尽，图里只画了有限的一段。甲地照着“最小的城上之城”的性质画：那里城有无数座，可城群汇聚之处全是雾。乙地照着马洛之城的性质画：缝隙里也会长出城。</>}
        >
          <RoadGame />
        </Figure>

        <Row note={<>所以“城很多”和“城躲不开”是两回事。数量再大，只要存在一条绕开所有城的路，它就不是马洛。</>}>
          <p>
            甲地值得多看一眼。那里的城一直排到山顶，数也数不完——按卷五的说法，它已经是一座城上之城。可是那条缝隙之路，只在城群越聚越密之处歇脚，偏偏一座城也不遇。
          </p>
          <p>
            为什么？如果某道缝隙恰好是一座城，那它就是一座更小的城上之城——而甲地是最小的那一座，它脚下没有这样的城。
          </p>
        </Row>
        <Row note={<>数学上：马洛基数一定是超不可达、超超不可达……；而且它脚下这样的城同样躲不开。反过来，最小的超不可达远远不是马洛。</>}>
          <p>
            反过来看乙地。既然缝隙之路也躲不开城，那么在马洛之城脚下，必有一座城恰好坐落在城群汇聚之处——那就是一座城上之城。
          </p>
          <p>
            把同样的办法用在“城上之城的汇聚处”“自指之城的汇聚处”……你在卷五里叠出来的每一种塔，都会在马洛之城脚下一再出现，而且同样躲不开。那座叠不完的命名之塔，在这里只是山脚的丘陵。
          </p>
        </Row>
        <Row>
          <p className="lead">
            这就是马洛之城的大：不是更多，而是更必然。在它脚下，城不是稀罕的奇迹，而是每一条路都绕不开的命运。
          </p>
          <p>
            这种城最早由德国数学家保罗·马洛在 1911 年写下（他当时考虑的是稍弱的一种版本），后来便以他的名字命名。和不可达之城一样，它的存在也无法由常规公理证明。
          </p>
        </Row>
        <Tip>
          写马洛，最忌写“无数个不可达世界”——卷五的城上之城就已经有无数座城了。要写的是“躲不开”：让人物换路、绕行、专挑缝隙走，最后依然站在城门前。必然，才是这一层的质感。
        </Tip>
        <Yuan>马洛基数（Mahlo cardinal）；驻集（stationary set）；闭无界集（club set）；正规函数的不动点</Yuan>
      </Wrap>
    </Section>
  );
}

const LAWS = [
  {
    k: "bao" as const,
    n: "一",
    name: "包容律",
    line: "大城之中，小城各自是完整的天下。",
    body: "马洛之城脚下的每一座不可达之城，在大城看来只是一处地方；在它自己的居民看来，却是全部。一个世界可以同时是“一切”和“一隅”，取决于从哪里看。",
  },
  {
    k: "jian" as const,
    n: "二",
    name: "不见律",
    line: "城中之人，所见止于城墙。",
    body: "城里的一切推演都在城里完成，墙外的东西不在他们的天地里。最小的那座城里，甚至找不到任何别的城。上界对下界不是藏起来的秘密，而是从下界原理上就够不着的东西。",
  },
  {
    k: "zhao" as const,
    n: "三",
    name: "映照律",
    line: "凡大城中说得出口的事，必在某个更小的完整天地里原样发生。",
    body: "对任何一座不可达之城都成立：随便指定它的哪一种可以说清的特征，城下总有更小的一层，就说得出口的事而言，与它一模一样。到了马洛之城，替它照镜子的，还必定是一座不可达之城。",
  },
  {
    k: "jing" as const,
    n: "四",
    name: "必经律",
    line: "凡不停、不讳所近之路，必宿一城。",
    body: "这是马洛之城的本义。它让“城”从奇迹变成命运：没有一条守规矩的路，能绕开所有的城。",
  },
  {
    k: "jin" as const,
    n: "五",
    name: "无尽律",
    line: "城上之城以上，城中之人看城，城无尽头。",
    body: "在城上之城（马洛之城也在其中）里，居民会发现不可达之城一座接一座，永无止境——在他们的天下里，城没有最后一座。可他们看不见自己所在的这座大城。",
  },
];

export function Juan7() {
  return (
    <Section id="j7" theme="night" className="pb-24">
      <Wrap>
        <JuanHead num="卷七" title="众城之律" sub="马洛级的世界之间，是什么关系" />
        <Row note={<>五条律都由前几卷的定义直接推出。第三条的前半句是不可达之城的一个已知性质（数学上叫“反射”）；后半句由它与马洛的定义合起来推出。</>}>
          <p>
            如果你要写一个马洛级的世界设定，世界与世界之间是什么关系？下面五条律，都来自前面的定义。每一条都可以原样当作设定里的“天律”。
          </p>
        </Row>

        <ol className="mt-10 grid gap-px rounded-[3px] overflow-hidden border" style={{ borderColor: "var(--line)", background: "var(--line)" }}>
          {LAWS.map((l) => (
            <li key={l.k} className="grid grid-cols-[auto_1fr] md:grid-cols-[5.5rem_minmax(0,15rem)_1fr] gap-x-5 md:gap-x-8 gap-y-3 p-5 sm:p-7 items-start" style={{ background: "var(--card)" }}>
              <div className="row-span-2 md:row-span-1 pt-1"><LawGlyph kind={l.k} /></div>
              <div>
                <div className="head text-[0.875rem] tracking-[0.2em]" style={{ color: "var(--acc)" }}>第{l.n}律</div>
                <div className="head text-[1.375rem] sm:text-[1.5rem] mt-0.5">{l.name}</div>
              </div>
              <div className="col-start-2 md:col-start-auto min-w-0">
                <p className="text-[1.125rem] sm:text-[1.25rem] leading-[1.75]" style={{ color: "var(--amber)" }}>{l.line}</p>
                <p className="mt-2 text-[1rem] sm:text-[1.0625rem] leading-[1.9]" style={{ color: "var(--ink)" }}>{l.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <Figure title="把律写进设定：一页“天律”样稿" caption="仿古体的写法只是一种选择。“大衍”是为马洛之城随手起的名字；每一句都可以对回上面的某一条律。">
          <div className="grid md:grid-cols-[1fr_auto] gap-8 items-start">
            <div className="text-[1.125rem] sm:text-[1.25rem] leading-[2.1] space-y-1.5 max-w-[34rem]">
              <p><span className="head" style={{ color: "var(--acc)" }}>【城】</span>凡自足之天地，谓之城。城中之人，以城为天下。</p>
              <p><span className="head" style={{ color: "var(--acc)" }}>【梯】</span>以较小之物，或聚或繁，不得至城。</p>
              <p><span className="head" style={{ color: "var(--acc)" }}>【缝】</span>城群渐密，聚于一点，谓之缝。</p>
              <p><span className="head" style={{ color: "var(--acc)" }}>【必经】</span>大衍之下，行者不止，不讳所近，必宿一城。</p>
              <p><span className="head" style={{ color: "var(--acc)" }}>【映】</span>大衍之中，凡可言之事，必有一城为之镜。</p>
              <p><span className="head" style={{ color: "var(--acc)" }}>【无尽】</span>城中观城，城无尽处；唯不见己所居之大城。</p>
            </div>
            <div className="hidden md:flex vert head text-[1.25rem] tracking-[0.4em] border px-2 py-4 self-stretch items-center" style={{ color: "var(--acc)", borderColor: "var(--acc)" }}>
              大衍天律
            </div>
          </div>
        </Figure>
      </Wrap>
    </Section>
  );
}
