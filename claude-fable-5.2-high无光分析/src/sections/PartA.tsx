import { useState } from "react";
import type { ReactNode } from "react";
import { Q, Seal, Section, Row, H3 } from "../components/ui";

/* ───────────────────────── 零 · 题 ───────────────────────── */

export function Hero() {
  return (
    <Section index={0} className="hero">
      <p className="hero-kicker">
        <span>读稿札记</span>
        <span>答《无光明昼》作者三问</span>
      </p>
      <h1 className="hero-title" aria-label="无光明昼">
        <span>无</span>
        <span className="guang">光</span>
        <span>明</span>
        <span>昼</span>
      </h1>
      <p className="hero-sub">一本账，不是一份判决</p>

      <ol className="hero-qa">
        <li>
          <p className="ask">
            <b>问一</b>如何评价
          </p>
          <p className="ans">
            设定已经是成品，故事还是提纲。把“吃人”写成物理规律，是全书最硬的东西；“活该”两个字，是全书最大的风险。
          </p>
        </li>
        <li>
          <p className="ask">
            <b>问二</b>如何理解帝君
          </p>
          <p className="ans">
            这个世界只有罪、没有账。帝君是唯一坚持要一本账的人——<Q>认账，但不认罪</Q>
            这六个字，把整套世界观倒了过来。
          </p>
        </li>
        <li>
          <p className="ask">
            <b>问三</b>人物原型怎么看
          </p>
          <p className="ans">
            骨架取自毛泽东，把握很大，有几处近乎引语；皮相上叠着孙悟空与钟馗。借得对的是逻辑，借得险的是口吻。
          </p>
        </li>
      </ol>

      <div className="hero-key">
        <p>
          <b>读法</b>
          凡是这种仿宋字、带「」的，都是你的原文，一字未改；宋体是我的话。
        </p>
        <p className="seals">
          <span>
            <Seal k="确" />
            史料可查
          </span>
          <span>
            <Seal k="近" />
            对得上，但不是唯一解
          </span>
          <span>
            <Seal k="猜" />
            我的推测
          </span>
          <span>
            <Seal k="反" />
            与原型或设定相抵
          </span>
        </p>
      </div>
    </Section>
  );
}

/* ───────────────────────── 壹 · 功过格 ───────────────────────── */

type Entry = { w: number; t: string; b: ReactNode };

const GONG: Entry[] = [
  {
    w: 30,
    t: "把“吃人”写成了物理",
    b: (
      <>
        <Q>食死</Q>
        这一条，让“活着本身是罪”不靠说教就成立：呼吸、饮水、进食，都是在吃死者。鲁迅在《狂人日记》末尾还留着一个问号——“没有吃过人的孩子，或者还有？”你的世界把问号拿掉了，答案是没有；三岁孩子举镰刀那一场，就是这个答案的戏。
      </>
    ),
  },
  {
    w: 30,
    t: "净明：越干净，越不是自己",
    b: (
      <>
        <Q>他越是「净化」，离最初的「自我」就越远。</Q>
        修炼的代价正好是主角本人。这是全部设定里最值钱的一条：升级本身就是人物弧，不需要外加剧情去推。
      </>
    ),
  },
  {
    w: 10,
    t: "容貌窃取",
    b: (
      <>
        <Q>村庄里人们的相貌可能随时间推移而趋同，因为他们在「吃」同一片土地下的祖先</Q>
        。全设定里画面感最强的一条。（它同时记在右栏：大纲里一次也没用上。）
      </>
    ),
  },
  {
    w: 10,
    t: "台词有骨头",
    b: (
      <>
        <Q>背着剑，是为了告诉别人鞘里有剑。</Q>
        <Q>多哭点，我蘸点味。</Q>
        <Q>你是想死，还是不想活？</Q>
        <Q>认账，但不认罪</Q>
        <Q>世界上哪来的人</Q>
        ——这五句满足同一个条件：离开上下文立得住，放回上下文又多一层意思。
      </>
    ),
  },
  {
    w: 10,
    t: "六个“鬼某”",
    b: (
      <>
        一个无仙无神的世界，却把圣、仙、佛、妖、帝、尊六个位置一一坐满，而且每一位是对同一个世界的一种答法。（见第叁页）
      </>
    ),
  },
  {
    w: 10,
    t: "一把剑传了三手",
    b: <>大纲里藏得最好的一条线，你自己可能都没强调。（见第陆页）</>,
  },
  {
    w: 10,
    t: "黑耳之死",
    b: (
      <>
        全书里明确为救人而死的，只有一头驴。路人在笑，
        <Q>穆小七却哭喊这是他的兄弟</Q>
        。在一个定了“人人是鬼”的世界里，这一场是对设定最有力的反驳，也因此最动人。
      </>
    ),
  },
];

const GUO: Entry[] = [
  {
    w: 30,
    t: "“活该”抽掉了悲剧的地基",
    b: (
      <>
        <Q>受害者也并非无辜，而是活该遭受这样的报应</Q>
        。如果每个人都活该，读者就没有理由为任何人难过；苦难写得越狠，越像在看行刑。出路不在收回设定，而在别让叙述替它盖章。（见第贰页）
      </>
    ),
  },
  {
    w: 20,
    t: "旁白说漏了嘴",
    b: (
      <>
        你说“人人都是鬼”是<Q>隐藏的客观设定</Q>，<Q>只有作者我知道就行了</Q>
        。可大纲里旁白已经三次明说：<Q>一群鬼，谈什么仁义道德。</Q>
        <Q>恶却是始终刻在它们骨头里的。</Q>
        <Q>它们根本不配得到救赎</Q>
      </>
    ),
  },
  {
    w: 20,
    t: "帝君的账被提前擦过",
    b: (
      <>
        最重的两笔，一笔是<Q>帝君不得不开始杀好人和普通人</Q>，推给了“不得不”；一笔是
        <Q>很多人间诡异的事情都是地府在搞鬼</Q>
        ，推给了地府。账面先擦干净，“认账”就不值钱了。（见第肆页）
      </>
    ),
  },
  {
    w: 15,
    t: "没有巧合的世界，十次偶遇",
    b: (
      <>
        设定写明<Q>这个世界也没有现实世界中的种种巧合与几率</Q>
        。我数了大纲：“偶遇”5 次，“恰好”2 次，“碰到”2 次，“遇到”1 次。主线几乎每一步都是撞上的。
      </>
    ),
  },
  {
    w: 15,
    t: "卷三还撑不起它的题词",
    b: (
      <>
        题词是<Q>他们不再会看见太阳，也不会记得曾有光照耀过</Q>
        。大纲里卷三只有三件事：尸陀自焚，与无相同看一个少年强盗的一生，遇见古人。没有一件事让天重新压下来。
      </>
    ),
  },
  {
    w: 10,
    t: "掉线的人",
    b: (
      <>
        兄长——开篇同行，之后再没出现。女妖——卷二后半不知去向。徒弟——没有名字和来历，却要承担全书最重的一次背叛。
      </>
    ),
  },
  {
    w: 10,
    t: "卷一是“参访”",
    b: (
      <>
        净灵、弈者、尸陀、黑耳依次登场，小七主要在听。他自己真正做出来的事只有两件：酒楼那一地尸体（还不确定是不是他），和卷二的系统。
      </>
    ),
  },
  {
    w: 5,
    t: "词撞了车",
    b: (
      <>
        “纳垢”在中文读者里几乎专指《战锤》的瘟疫之神 Nurgle；“净明”是道教实有的宗派（净明忠孝道，祖师许逊）；“日暮穷途”也不是自造的。（见第陆页）
      </>
    ),
  },
];

const CHEAP = ["书名四个字，念着顺口", "驴有名字", "设定文档分了小标题"];

const sum = (a: Entry[]) => a.reduce((s, e) => s + e.w, 0);

// 账簿上的写法
function cn(n: number): string {
  const d = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  if (n < 10) return d[n];
  if (n < 20) return "十" + (n % 10 ? d[n % 10] : "");
  if (n < 100) return d[Math.floor(n / 10)] + "十" + (n % 10 ? d[n % 10] : "");
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (r === 0) return d[h] + "百";
  if (r < 10) return d[h] + "百零" + d[r];
  return d[h] + "百" + (r < 20 ? "一" : "") + cn(r);
}

function Ledger() {
  const [mode, setMode] = useState<"none" | "v1" | "v2">("none");
  const [extra, setExtra] = useState(0);
  const g = sum(GONG) + extra * 10;
  const p = sum(GUO);
  const pass = g > p;

  return (
    <div className={"gg gg-" + mode}>
      <div className="gg-cols">
        <div className="gg-col gg-gong">
          <p className="gg-head">
            <b>功</b>
            <span>立得住的</span>
          </p>
          <ul>
            {GONG.map((e) => (
              <li key={e.t}>
                <span className="gg-w">{cn(e.w)}功</span>
                <div>
                  <h4>{e.t}</h4>
                  <p>{e.b}</p>
                </div>
              </li>
            ))}
            {CHEAP.slice(0, extra).map((t) => (
              <li key={t} className="gg-cheap">
                <span className="gg-w">十功</span>
                <div>
                  <h4>{t}</h4>
                  <p>（顺手添的，不疼不痒。）</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="gg-col gg-guo">
          <p className="gg-head">
            <b>过</b>
            <span>会漏的</span>
          </p>
          <ul>
            {GUO.map((e) => (
              <li key={e.t}>
                <span className="gg-w">{cn(e.w)}过</span>
                <div>
                  <h4>{e.t}</h4>
                  <p>{e.b}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {mode === "v2" && (
          <div className="gg-stamp" aria-hidden="true">
            格杀
          </div>
        )}
      </div>

      <div className="gg-settle">
        <p className="gg-settle-h">要不要结算？用你书里那台机器的两版规矩各算一次——</p>
        <div className="gg-btns" role="group" aria-label="结算方式">
          <button className={mode === "none" ? "on" : ""} onClick={() => setMode("none")} aria-pressed={mode === "none"}>
            不结算
          </button>
          <button className={mode === "v1" ? "on" : ""} onClick={() => setMode("v1")} aria-pressed={mode === "v1"}>
            第一版：记账
          </button>
          <button className={mode === "v2" ? "on" : ""} onClick={() => setMode("v2")} aria-pressed={mode === "v2"}>
            第二版：定罪
          </button>
        </div>

        <div className="gg-result" aria-live="polite">
          {mode === "none" && (
            <p>
              不结算。上面两栏请当账看，别当判决看。分值只是我对轻重的主观排序，不是测量。
            </p>
          )}
          {mode === "v1" && (
            <>
              <p className="gg-total">
                <span>
                  功 <b>{cn(g)}</b>
                </span>
                <span>
                  过 <b>{cn(p)}</b>
                </span>
                <strong className={pass ? "ok" : "no"}>{pass ? "功大于过：过关" : "过大于功：不过关"}</strong>
              </p>
              {!pass && (
                <p>
                  不过关。不过别急——
                  <button className="gg-add" onClick={() => setExtra(Math.min(CHEAP.length, extra + 1))}>
                    ＋ 顺手添一功
                  </button>
                </p>
              )}
              {pass && (
                <p>
                  看：我只添了{["零", "一", "两", "三"][extra]}条不疼不痒的，判决就翻了。这正是你写的第一版的毛病——
                  <Q>只要功劳大于犯错就行了，而这很容易实现</Q>。
                  <button className="gg-add ghost" onClick={() => setExtra(0)}>
                    撤掉添的
                  </button>
                </p>
              )}
            </>
          )}
          {mode === "v2" && (
            <p>
              第二版不看条目，<Q>直接识别人的本质和思想</Q>
              。一份大纲的本质是“还没写成”，于是它判得又快又准：格杀。它最先杀的，永远是还没长大的东西——在你书里，它杀的是婴孩。所以这页不结算。
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function Zong() {
  return (
    <Section index={1}>
      <Row
        note={
          <>
            功过格是真有的东西。现存最早的一种是金大定十一年（1171）又玄子的《太微仙君功过格》；明代袁了凡在《了凡四训》里记云谷禅师教他“所行之事，逐日登记；善则记数，恶则退除”。
          </>
        }
      >
        <p className="lead">
          你的主角在卷二造过一台记功记过的机器。评一本写了这台机器的书，最顺手的格式就是它——所以先记账，左功右过。
        </p>
      </Row>
      <Ledger />
    </Section>
  );
}

/* ───────────────────────── 贰 · 只有罪，没有账 ───────────────────────── */

type Cell = { who: string; s: "full" | "say" | "half" | "none" | "no" | "blank"; l: string };
const WHO = ["凡人", "修炼者", "穆小七", "帝君", "旁白", "作者"];
const FACTS: { k: string; t: string; hidden: boolean; cells: Cell["s"][]; labels: string[] }[] = [
  {
    k: "甲",
    t: "血灵存在，人人都在食死",
    hidden: false,
    cells: ["none", "full", "full", "full", "say", "full"],
    labels: ["不知", "知", "知", "知", "明说", "知"],
  },
  {
    k: "乙",
    t: "人人本质上是鬼",
    hidden: false,
    cells: ["none", "blank", "full", "no", "say", "full"],
    labels: ["不知", "未写", "亲眼见", "仍分善恶", "明说", "知"],
  },
  {
    k: "丙",
    t: "有一位天尊，把鬼关在这里",
    hidden: true,
    cells: ["half", "half", "no", "half", "none", "full"],
    labels: ["当传说", "当传说", "当谣言", "猜到一半", "没说", "知"],
  },
  {
    k: "丁",
    t: "外面是理想乡；这里死了就没了，赎不出去",
    hidden: true,
    cells: ["none", "none", "none", "none", "none", "full"],
    labels: ["不知", "不知", "不知", "不知", "没说", "知"],
  },
];

function KnowTable() {
  return (
    <figure className="know">
      <figcaption>
        <b>知情表</b>按大纲排的：四件事，谁知道
      </figcaption>
      <div className="know-grid" role="table" aria-label="谁知道什么">
        <div className="know-row know-hd" role="row">
          <span role="columnheader" />
          {WHO.map((w) => (
            <span key={w} role="columnheader">
              {w}
            </span>
          ))}
        </div>
        {FACTS.map((f) => (
          <div key={f.k} className={"know-row" + (f.hidden ? " is-hidden" : "")} role="row">
            <p role="rowheader">
              <b>{f.k}</b>
              {f.t}
            </p>
            {f.cells.map((c, i) => (
              <span key={i} role="cell" className={"kc kc-" + c}>
                <i aria-hidden="true" />
                <em>
                  <small>{WHO[i]}</small>
                  {f.labels[i]}
                </em>
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="know-foot">下面两行（丙、丁）才是真正“只有作者知道”的；上面两行，旁白都已经说出口了。</p>
    </figure>
  );
}

export function Shijie() {
  return (
    <Section index={2}>
      <Row>
        <p className="lead">
          这个世界的全部规则可以压成一句：<strong>只有罪，没有账。</strong>
        </p>
        <p>
          罪是先天的，人人一份，与做过什么无关——<Q>他们不是作恶的人，他们就是恶本身。</Q>
          账却是没有的——<Q>善无善报，恶无恶报</Q>，做了什么，没有任何地方记下来。
        </p>
        <p>
          这句话后面会反复用到。净灵道人只<Q>看人行为</Q>
          ，是在一个不记账的世界里私自记账；小七的机器第一版是记账，第二版是定罪；帝君先立律法（记账），后去
          <Q>监视众生心思</Q>
          （定罪）。凡是停在记账的，还像个人；凡是往前一步去定罪的，都杀到了孩子头上。全书最重的那句台词，不过是把这条线说破。
        </p>
      </Row>

      <H3 n="一">两种地狱写得准，还差一刀</H3>
      <Row>
        <p>
          <Q>受其害，不知其理</Q>与<Q>知其理，受其罪</Q>
          这一对是准的。尤其“麻木不是性格，是防御”这一条，给了凡人一点尊严。
        </p>
        <p>
          可以再想的一处：修炼者看见血灵的那一刻，<Q>过往所有美好的回忆</Q>
          都被污染——这是全设定最狠的一刀。但大纲里小七初学修炼那一场，写的是饿、困、哭，没有写这一刀落在哪一段回忆上。他十五年的灰日子里，总该有一顿饭是他舍不得的。
        </p>
      </Row>

      <H3 n="二">“隐藏设定”其实只藏住了一半</H3>
      <Row>
        <p>你说隐藏设定只有你自己知道。我把大纲里谁知道什么排了一遍，结果和你说的不太一样。</p>
      </Row>
      <KnowTable />
      <Row
        note={
          <>
            传说原话：<Q>让他们生生世世在这里轮回受苦</Q>；<Q>只有洗清自己的罪孽才能重新回到外面的世界</Q>
            。你的补充：<Q>无轮回意思是死了就是死了，鬼死了就啥也没了</Q>。
          </>
        }
      >
        <p>
          <b className="pt">其一</b>“人人是鬼”这一行，旁白、古人、鬼面幻视都已经明说，谈不上隐藏。真正藏住的只有天尊和外界。
        </p>
        <p>
          <b className="pt">其二</b>小七“发现”的恰好是错的。他听过天尊的传说，
          <Q>但很久后来发现这只是他们自我安慰的说辞</Q>
          。按你的隐藏设定，传说的骨架是真的（有天尊，鬼是被关进来的），只有安慰人的那一半是假的（轮回，以及洗清了就能出去）。也就是说，读者会跟着主角一起，把真相当谣言扔掉。这是很漂亮的一手，建议保住。
        </p>
        <p>
          <b className="pt">其三</b>全书唯一猜对方向的人是帝君。<Q>也许是一尊什么神，也许是一套什么理</Q>
          ——他不知道，但他是朝着真有东西的那个方向去的。
        </p>
      </Row>

      <H3 n="三">旁白站在哪一边</H3>
      <Row>
        <p>
          所以问题不在藏不藏，而在旁白站在哪一边。<Q>它们根本不配得到救赎</Q>
          这种话，只有站在外面、站在关押者那一侧才说得出口——连代词都已经是“它们”。
        </p>
        <p>
          两条路。要么把这些判词从旁白挪到人物嘴里（古人、净灵、黑耳，谁说都行），让它只是一种看法。要么干脆认下来：全书的旁白就是那一侧的声音，冷，用“它们”，从不心软。后一种更险，也更好——那样的话，帝君最后要去打的那个“定章程的”，读者其实一直在听它说话。
          <Seal k="猜" />
        </p>
      </Row>

      <H3 n="四">“活该”之后，还剩什么可悲</H3>
      <Row>
        <p>
          悲剧需要有东西被辜负。在人人有罪的世界里，被辜负的不可能是无辜，只能是“明知不算数、还是去做了的那件事”：净灵杀恶人，尸陀吞尽血厄，黑耳替小七去死——哪一件都记不进任何账。
        </p>
        <p>
          你在补充里写：<Q>虽然这里的人可以赎罪，做好事，但本质上都是恶鬼</Q>
          。这句话就是全书的悲剧公式：赎，但赎不出去。只要叙述不抢先宣布“活该”，读者自己会为这些白做的好事难过。
        </p>
      </Row>

      <H3 n="五">一处要分层的概念</H3>
      <Row>
        <p>
          <Q>此世没有至高无上的天道</Q>，与<Q>章程是天定的</Q>
          、与天尊的存在，字面上相抵。实际意思应当是“里面没人管”，而不是“外面没人”——神弃之地，弃和无是两回事。
        </p>
        <p>
          还有一问你不必在书里答，但自己要有答案：帝君说的那套章程（成住坏空），是天尊定的，还是连天尊也在它底下？这决定帝君那一去，是越狱，还是送死。
        </p>
      </Row>
    </Section>
  );
}

/* ───────────────────────── 叁 · 六种活法 ───────────────────────── */

type Gui = {
  hao: string;
  name: string;
  verb: string;
  img: string;
  alt: string;
  ans: string;
  q: ReactNode;
  end: ReactNode;
  shadow: ReactNode;
  ping: ReactNode;
};

const GUI: Gui[] = [
  {
    hao: "鬼圣",
    name: "净灵道人",
    verb: "净",
    img: "./images/guisheng.jpg",
    alt: "水墨：背剑的道人背影，手里拎着一个馒头",
    ans: "一个一个地杀，一个一个地超度。只看行为。",
    q: <Q>背着剑，是为了告诉别人鞘里有剑。</Q>,
    end: (
      <>
        不告而别。<Q>他的道法还在，还有馒头渣。</Q>
      </>
    ),
    shadow: (
      <>
        <Seal k="近" />
        鲁迅《药》里蘸人血的馒头——这里蘸的是眼泪和鼻涕，吃的人换成了圣人。
      </>
    ),
    ping: "全书最好的出场，也是最好的退场。别补他去了哪。",
  },
  {
    hao: "鬼仙",
    name: "两个下棋的老头",
    verb: "顺",
    img: "./images/guixian.jpg",
    alt: "水墨：枯树下对弈的两个老人",
    ans: "善恶无报才是天理；随心所欲，就是顺天。",
    q: <Q>你是想死，还是不想活？</Q>,
    end: "大纲未写。",
    shadow: (
      <>
        <Seal k="近" />
        《搜神记》里管辂指给颜超的那两位下棋人——“南斗注生，北斗注死”。两个老头问的，正是生死两头。
      </>
    ),
    ping: (
      <>
        全书唯一不痛苦的活法，所以最可疑。卷二小七<Q>欲求死不能</Q>时，其实是在答这道题。
      </>
    ),
  },
  {
    hao: "鬼佛",
    name: "尸陀",
    verb: "纳",
    img: "./images/guifo.jpg",
    alt: "水墨：身上布满人脸、小山一样的坐像，脚下一个极小的行人",
    ans: "来者不拒，全吞下去，替世间压着。",
    q: <Q>皮肤上全是扭曲蠕动的人脸，体型堪比小山，但却大慈大悲</Q>,
    end: "撑不住了，用岩浆和神火，把自己连同体内的一切炼化。",
    shadow: (
      <>
        <Seal k="近" />
        名字应是从“尸陀林”来的：梵语 Śītavana，寒林，弃尸之所。下场像《法华经》里燃身千二百岁的一切众生喜见菩萨（药王菩萨前身）。
      </>
    ),
    ping: (
      <>
        纳垢那条路上居然也出圣人，“两条歧路”就不再是正邪之分——很好。可惜他的死是小七
        <Q>从说书人的口中听到</Q>的：全书第二重的一次死，用了转述。
      </>
    ),
  },
  {
    hao: "鬼妖",
    name: "黑耳",
    verb: "嘲",
    img: "./images/heier.jpg",
    alt: "水墨：一只耳朵焦黑的驴，回头看人",
    ans: "看透，然后嘴贱。",
    q: <Q>他们都说我是畜牲，可我倒觉得自己挺像人。</Q>,
    end: "为救小七身负重伤，死在山脚村庄。",
    shadow: (
      <>
        <Seal k="近" />
        《动物农场》的驴子本杰明：年长，刻薄，只在朋友出事时破例——“Donkeys live a long time.”
        更远一点是阿普列尤斯的《金驴记》：变成驴的人，把人间看了个遍。
      </>
    ),
    ping: "他的两段长台词（论出生、论名字）太完整，像作者借驴说话。留一段；另一段拆成几句贱话，更像他。",
  },
  {
    hao: "鬼帝",
    name: "帝君",
    verb: "改",
    img: "./images/dijun.jpg",
    alt: "水墨：山脊上背手而立的老人背影，头顶云层正在变薄",
    ans: "不认这套章程，打上去改。",
    q: <Q>认账，但不认罪</Q>,
    end: "话没说完，消失在天际。",
    shadow: <>下两页专讲。</>,
    ping: "六个人里只有他有一件想做的事。",
  },
  {
    hao: "鬼尊",
    name: "无相",
    verb: "观",
    img: "./images/wuxiang.jpg",
    alt: "水墨：人群如烟掠过，一个长发女子的背影站着不动",
    ans: "一个人一个人地看过去，看了一个又一个纪元。",
    q: <Q>默默的在红尘中渡自己</Q>,
    end: "分别。",
    shadow: (
      <>
        <Seal k="近" />
        名字是《金刚经》的路数：“无我相、无人相、无众生相、无寿者相。”
      </>
    ),
    ping: "她和女妖是一对：一个无相，一个无名。两位女性都靠“缺一样东西”来定义，又都在要紧处退场——留意别让她们只做路标。",
  },
];

export function Liu() {
  return (
    <Section index={3}>
      <Row>
        <p className="lead">
          六位带“鬼”字头衔的人物，是面对同一个世界的六种答法。
        </p>
        <p>
          你说这些名号是因为<Q>那些人配得上后缀</Q>
          。后缀是挣来的，前缀是生来带的——又是账和罪。
        </p>
      </Row>

      <div className="pairs" aria-label="六种活法两两相对">
        <p>
          <span>对死者</span>
          <b>净</b>
          <i />
          <b>纳</b>
        </p>
        <p>
          <span>对章程</span>
          <b>顺</b>
          <i />
          <b>改</b>
        </p>
        <p>
          <span>对活人</span>
          <b>嘲</b>
          <i />
          <b>观</b>
        </p>
      </div>

      <div className="gui">
        {GUI.map((g) => (
          <article key={g.hao} className="gui-card">
            <div className="gui-pic">
              <img src={g.img} alt={g.alt} loading="lazy" width={640} height={800} />
              <span className="gui-verb" aria-hidden="true">
                {g.verb}
              </span>
            </div>
            <h3>
              <b>{g.hao}</b>
              <span>{g.name}</span>
            </h3>
            <dl>
              <div>
                <dt>答法</dt>
                <dd>{g.ans}</dd>
              </div>
              <div>
                <dt>原话</dt>
                <dd>{g.q}</dd>
              </div>
              <div>
                <dt>下场</dt>
                <dd>{g.end}</dd>
              </div>
              <div>
                <dt>影子</dt>
                <dd>{g.shadow}</dd>
              </div>
              <div>
                <dt>评</dt>
                <dd>{g.ping}</dd>
              </div>
            </dl>
          </article>
        ))}

        <article className="gui-card gui-seven">
          <div className="seven-mark" aria-hidden="true">
            <span>柒</span>
          </div>
          <div>
            <h3>
              <b>
                鬼<u>　</u>
              </b>
              <span>穆小七</span>
            </h3>
            <p>
              六个头衔坐满，主角排第七，名字里正好带个“七”。也许只是巧合。但如果不是，第七个位置现在是空的：圣仙佛妖帝尊都顶着“鬼”字，他没有——
              <Q>古人却说穆小七不是人也不是鬼</Q>
              。净，他跟净灵学过；改，他造过那台机器；剩下的四种他都见过。这个空位最后填什么，是卷三欠的最大一笔。
              <Seal k="猜" />
            </p>
          </div>
        </article>
      </div>
    </Section>
  );
}
