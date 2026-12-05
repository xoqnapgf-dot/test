import type { ReactNode } from "react";
import { Section, Wrap, JuanHead, Row, Figure } from "../ui";

const RULES = [
  { n: "一", t: "以“不能”写大", b: "大，最好用做不到的事来写。不可达的本义就是“用下面的办法上不来”。", bad: "这座城大得无法想象。", good: "他把带来的一切堆在一起，又把每一种结伴的方式都列出来，仍够不着墙头。", from: "卷四" },
  { n: "二", t: "以“漏”写多", b: "要写一种无穷比另一种多，就写：无论怎么编排，总有人被漏掉。", bad: "城里的人多得数不清。", good: "户籍官每重排一次名册，就有一个人从队伍外面走进来。", from: "卷二" },
  { n: "三", t: "以短梯试高", b: "要分辨真高与假高，派一根短梯去试。能被短梯够到的，再高也只是峰。", bad: "这座峰高到了极点。", good: "樵夫扛着一根并不长的梯子，一级一级，站上了峰顶。", from: "卷三" },
  { n: "四", t: "以内外之差写完整", b: "一个真正的“天下”，里面的人不觉得有外面。", bad: "城里的人被困在城中。", good: "城门一直开着，可没有人问城外。他们说：天下就这么大。", from: "卷四 · 卷七" },
  { n: "五", t: "以命名的疲倦写阶梯", b: "层级可以叠，但叠到某处，要让叙述者自己累了，然后转身。", bad: "第一万重天之上，还有第一万零一重天。", good: "他给城起名，起到名字排成了一条长街，又排成一条比长街更长的街。", from: "卷五" },
  { n: "六", t: "以“必经”写马洛", b: "马洛的质感是必然，不是数量。写人物如何想躲、如何躲不开。", bad: "这里有无穷无尽的不可达世界。", good: "他改走密林，改走河床，只在缝隙里歇脚——某一夜推开雾，仍是城门。", from: "卷六" },
  { n: "七", t: "以“映照”写关系", b: "世界之间最高级的关系，不是谁打得过谁，而是谁映照谁。", bad: "马洛级的存在一念之间就能抹去所有不可达世界。", good: "大城里任何一件说得出口的事，都已在某座小城里原样发生过。", from: "卷七" },
];

const MISTAKES = [
  { w: "马洛级，就是有无穷多个不可达世界。", r: "城上之城脚下就已经有无穷多座城，最小的那一座仍然不是马洛。马洛说的是“躲不开”，不是“很多”。" },
  { w: "马洛世界比不可达世界大好几倍，或者大几个次方。", r: "加倍、平方、乘方，从下面都造不出一座城；一座城“繁”一次得到的，也不是更高级的城。层级只能用“够不够得着”“躲不躲得开”来比。" },
  { w: "不可达就是无限大。", r: "长街就已经是无限。不可达说的是：比长街大，并且“聚”与“繁”两样工具都造不出来。" },
  { w: "马洛世界包含一切，是终点。", r: "它上面还有更高的城。例如弱紧致之城：它本身是马洛之城，而且在它脚下，马洛之城也躲不开。没有终点。" },
  { w: "马洛级角色可以随手“创造”不可达世界。", r: "定义里没有“力量”，只有世界的结构。可以写一片大地的律让城成为必然，而不必写某人一拳打出一座城。" },
];

export function Juan8() {
  return (
    <Section id="j8" theme="paper" className="grain pb-16">
      <Wrap>
        <JuanHead num="卷八" title="写法七则" sub="不用数学，怎样写出这种量级" />
        <Row>
          <p className="lead">下山，回到案头。</p>
          <p>
            前面每卷末尾的“写法”，在这里收拢成七则，外加五种常见的误写。七则有一个共同点：<span className="dot">都不靠数字和形容词，而靠一个能看见的动作或关系</span>。
          </p>
        </Row>

        <ol className="mt-8 border-t" style={{ borderColor: "var(--ink)" }}>
          {RULES.map((r) => (
            <li key={r.n} className="grid lg:grid-cols-[minmax(0,16rem)_1fr] gap-x-10 gap-y-3 py-7 sm:py-9 border-b" style={{ borderColor: "var(--line)" }}>
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="head text-[2.25rem] leading-none" style={{ color: "var(--acc)" }}>{r.n}</span>
                  <span className="head text-[1.375rem] sm:text-[1.5rem] leading-snug">{r.t}</span>
                </div>
                <div className="mt-2 text-[0.875rem]" style={{ color: "var(--mute)" }}>出自 {r.from}</div>
              </div>
              <div className="min-w-0">
                <p className="text-[1.0625rem] sm:text-[1.125rem] leading-[1.9]">{r.b}</p>
                <div className="mt-4 grid sm:grid-cols-2 gap-3">
                  <div className="rounded-[3px] px-4 py-3 border border-dashed" style={{ borderColor: "var(--line)" }}>
                    <div className="head text-[0.8125rem] tracking-[0.2em]" style={{ color: "var(--mute)" }}>不如</div>
                    <p className="mt-1 text-[1rem] sm:text-[1.0625rem] leading-[1.8]" style={{ color: "var(--mute)" }}>{r.bad}</p>
                  </div>
                  <div className="rounded-[3px] px-4 py-3 border" style={{ borderColor: "var(--acc)", background: "color-mix(in srgb, var(--acc) 5%, transparent)" }}>
                    <div className="head text-[0.8125rem] tracking-[0.2em]" style={{ color: "var(--acc)" }}>可写</div>
                    <p className="mt-1 text-[1rem] sm:text-[1.0625rem] leading-[1.8]">{r.good}</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <h3 className="head text-[1.5rem] sm:text-[1.75rem] mt-16 mb-6">五种常见的误写</h3>
        <div className="grid gap-4">
          {MISTAKES.map((m, i) => (
            <div key={i} className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] rounded-[3px] border overflow-hidden" style={{ borderColor: "var(--line)" }}>
              <div className="px-5 py-4 flex gap-3" style={{ background: "var(--card)" }}>
                <span className="head shrink-0 text-[0.875rem] w-6 h-6 grid place-items-center border rounded-[2px] mt-1" style={{ color: "var(--mute)", borderColor: "var(--mute)" }}>误</span>
                <p className="text-[1.0625rem] leading-[1.8] line-through decoration-1" style={{ color: "var(--mute)", textDecorationColor: "color-mix(in srgb, var(--acc) 60%, transparent)" }}>{m.w}</p>
              </div>
              <div className="px-5 py-4 flex gap-3">
                <span className="head shrink-0 text-[0.875rem] w-6 h-6 grid place-items-center rounded-[2px] mt-1" style={{ color: "var(--bg)", background: "var(--acc)" }}>正</span>
                <p className="text-[1.0625rem] leading-[1.8]">{m.r}</p>
              </div>
            </div>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

const STORY: string[] = [
  "他从山脚出发的那天，师父只交给他一盏灯，和一句话：“别想绕开城。”",
  "他起初不明白。山脚的路是土路，路边是村，村是数得完的；走过一个村，就把一个村记进簿子。后来是长街，门牌一号、二号、三号，他走了很多年，长街没有尽头，可每一户都有门牌，他知道自己没有漏掉谁。",
  "再往上，是那些记着晴雨的人。他想替他们一一编号，可无论编到哪里，总有一个人从队伍外面走进来，说：你漏了我。",
  "然后是楼。一层，又一层。他在一座看似极高的峰前歇脚，抬头不见顶。一个樵夫扛着梯子从他身边走过。梯子不长，只有长街那么多级。樵夫一级一级爬上去，站在峰顶朝他招手。他这才知道，高不等于远。",
  "他第一次见到城，是在一个起雾的傍晚。城墙并不比别处更高，可他试遍了法子：把带来的东西堆在一起，堆不到墙头；把每一种结伴的方式都列出来，列出来的仍在墙下。城门开着，他走进去。城里有集市，有书院，有人在推演天地的来历。他们说：天下就这么大。没有人问城外。",
  "他在城里住了很久，才继续上路。",
  "后来的城越来越多。城的脚下有城，城的城的脚下也有城。他给它们起名，起到名字本身排成了一条长街，又排成一条比长街更长的街。他终于厌倦了起名，决定换一种走法：不进城。",
  "他只在城与城之间的缝隙里歇脚——在那些城群越来越密、密到化成一点的地方。那里没有城墙，只有雾。他用这个办法走了很远，一座城也没进。他想：师父错了。",
  "直到他来到一片新的大地。",
  "在这里，他依旧只在缝隙里歇脚。头两夜，推开雾，还是雾。第三夜，雾后是城墙。他改走密林，改走河床，改成时快时慢，改成随手撒下路标、只在路标汇聚之处停留——只要他不停下，只要他不肯假装没路过那些越来越近的地方，某一夜，他总会站在一座城的门前。",
  "城门总是开着。城里的人依旧说：天下就这么大。",
  "他终于明白师父那句话。这片大地上的城并不比别处更挤；只是，每一条路，都会在某处经过城。",
  "他提着灯，进了城。山顶还在很远的地方，雾很淡，像一张没有写完的纸。",
];

const KEYS = [
  ["走过一个村，就把一个村记进簿子", "有穷", "卷一"],
  ["每一户都有门牌，他知道自己没有漏掉谁", "可数无穷", "卷一"],
  ["总有一个人从队伍外面走进来", "对角线论证；不可数", "卷二"],
  ["梯子不长，只有长街那么多级", "奇异：可攀之峰", "卷三"],
  ["堆不到墙头……列出来的仍在墙下", "“聚”与“繁”都失效：不可达", "卷四"],
  ["天下就这么大。没有人问城外", "城即天下；包容律、不见律", "卷四 · 卷七"],
  ["名字本身排成了一条长街", "命名之塔：1-不可达、超不可达……", "卷五"],
  ["只在缝隙里歇脚……一座城也没进", "甲地：最小的城上之城可以绕开", "卷六"],
  ["只要他不停下，只要他不肯假装没路过", "守规矩的路：闭无界集", "卷六"],
  ["每一条路，都会在某处经过城", "马洛：驻集", "卷六"],
  ["山顶还在很远的地方", "马洛之上还有更高的城", "跋"],
];

export function Juan9() {
  return (
    <Section id="j9" theme="paper" className="grain pb-16">
      <Wrap>
        <JuanHead num="卷九" title="范文《必经》" sub="一篇照着这些律写成的小说" />
      </Wrap>
      <div className="relative">
        <img
          src="./images/traveler.jpg"
          alt="水墨：暮色中一位提灯的旅人，沿小路走向雾里一座城门"
          width={1568}
          height={523}
          loading="lazy"
          className="block w-full h-auto max-h-[70vh] object-cover"
          style={{ WebkitMaskImage: "linear-gradient(transparent 0, #000 10%, #000 85%, transparent 100%)", maskImage: "linear-gradient(transparent 0, #000 10%, #000 85%, transparent 100%)" }}
        />
      </div>
      <Wrap>
        <article className="mx-auto max-w-[36rem] mt-10 sm:mt-14">
          <h3 className="head text-center text-[2rem] sm:text-[2.5rem] tracking-[0.4em] pl-[0.4em]">必经</h3>
          <div className="mx-auto mt-4 mb-10 w-10 h-px" style={{ background: "var(--acc)" }} />
          <div className="prose-zh">
            {STORY.map((p, i) => (
              <p key={i} style={{ textIndent: "2em", ...(p.length < 16 ? { textAlign: "left" as const } : {}) }}>{p}</p>
            ))}
          </div>
        </article>

        <Figure title="拆解：哪一句对应哪一卷" caption="一个量级只要一个动作就能写出来。整篇没有出现一个数字、一个“无限”。">
          <ul className="grid">
            {KEYS.map(([q, c, j], i) => (
              <li key={i} className="grid sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_4.5rem] gap-x-6 gap-y-1 py-3 border-b" style={{ borderColor: "var(--line)" }}>
                <span className="text-[1rem] sm:text-[1.0625rem] leading-[1.75]">“{q}”</span>
                <span className="text-[0.9375rem] sm:text-[1rem] leading-[1.75]" style={{ color: "var(--acc)" }}>{c}</span>
                <span className="text-[0.875rem] sm:text-[0.9375rem] sm:text-right" style={{ color: "var(--mute)" }}>{j}</span>
              </li>
            ))}
          </ul>
        </Figure>
      </Wrap>
    </Section>
  );
}

const GLOSS: [string, ReactNode, string][] = [
  ["村", "有限", "数得完，有最后一个。"],
  ["长街", <>可数无穷（ℵ<sub>0</sub>）</>, "排不完，但个个有号。"],
  ["记录者 · 无号之人", "不可数（长街的幂集）", "任何名单都漏人。"],
  ["楼层", "阿列夫数列；后继基数", "每层比下一层恰好大一号。"],
  ["可攀之峰", <>奇异基数（如 ℵ<sub>ω</sub>）</>, "比它短的梯子就够得着。"],
  ["聚", "并；正则性", "合若干件为一件。"],
  ["繁", "幂集；强极限", "列出一切结伴方式。"],
  ["不可达之城", "强不可达基数", "聚与繁都造不出，且比长街大。"],
  ["城里的天下", <>V<sub>κ</sub>；格罗滕迪克宇宙</>, "常规公理全部成立的完整世界。"],
  ["城上之城", "1-不可达", "脚下的城一直排到墙根。"],
  ["自指之城", "κ-不可达（超不可达之一义）", "所处的重数等于自己。"],
  ["守规矩的路", "闭无界集（club）", "不停，且不装作没路过。"],
  ["躲不开", "驻集（stationary）", "与每一条守规矩的路相交。"],
  ["马洛之城 · 大衍", "马洛基数", "不可达，且其下的不可达躲不开。"],
  ["映照", "反射；初等子结构", "大的每件可说之事，小的里都有。"],
  ["弱紧致之城", "弱紧致基数", "马洛之城在它脚下也躲不开。"],
];

export function Ba() {
  return (
    <Section id="ba" theme="paper" className="grain pb-40 lg:pb-28">
      <Wrap>
        <JuanHead num="跋" title="山外，与名目" sub="马洛之上，以及给日后查书用的学名对照" />
        <Row note={<>“弱紧致基数”是马洛基数，并且在它之下，马洛基数构成驻集——也就是“躲不开”。</>}>
          <p>
            马洛之城也不是山顶。如果在一座马洛之城的脚下，马洛之城本身也躲不开，那它便又高了一层；这样的叠法，又能叠成一座新的塔（各书对这些层级的叫法不一）。
          </p>
          <p>
            再往上，有弱紧致之城：它本身是马洛之城，而且在它脚下，马洛之城同样躲不开。更高处还有许多城，每一种都需要新的比喻。这份地图画到这里，留白。
          </p>
        </Row>
        <Row>
          <p>
            还有一件事要说清：这些城是否真的存在，数学自己证明不了。从不可达开始，每一座城都是一条新的信条。数学家研究的是：<span className="dot">如果相信它们，世界会是什么样子</span>。
          </p>
          <p>这和写小说的人在做的事，其实很像。</p>
        </Row>

        <Figure title="名目对照" caption="左列是本页的叫法，中列是数学书里的学名，右列是一句话的白话。">
          <dl className="grid">
            {GLOSS.map(([a, b, c], i) => (
              <div key={i} className="grid grid-cols-[minmax(0,7.5rem)_1fr] sm:grid-cols-[minmax(0,10rem)_minmax(0,13rem)_1fr] gap-x-5 gap-y-0.5 py-3 border-b items-baseline" style={{ borderColor: "var(--line)" }}>
                <dt className="head text-[1rem] sm:text-[1.0625rem]">{a}</dt>
                <dd className="text-[0.9375rem] sm:text-[1rem]" style={{ color: "var(--acc)" }}>{b}</dd>
                <dd className="col-start-2 sm:col-start-auto text-[0.9375rem] sm:text-[1rem] leading-[1.7]" style={{ color: "var(--mute)" }}>{c}</dd>
              </div>
            ))}
          </dl>
        </Figure>

        <div className="max-w-[44rem] mt-12 text-[0.9375rem] sm:text-[1rem] leading-[1.9] border-t pt-6" style={{ color: "var(--mute)", borderColor: "var(--line)" }}>
          <p className="head text-[1rem] mb-2" style={{ color: "var(--ink)" }}>诚实说明</p>
          <p>
            本页的“不可达”“马洛”指数学上的强版本（强不可达、强马洛）。三处互动都只是示意：名单只画了七人七天；墙下的“堆”越画越挤只为画得下；提灯夜行的大地只画了有限的一段，甲乙两地照着两种城的性质画出，为的是让你看见区别，不是证明。比喻里凡是与定义对不上的地方，都已在批中说明。
          </p>
        </div>

        <div className="mt-16 flex items-center gap-4" style={{ color: "var(--mute)" }}>
          <span className="vert head border px-1.5 py-2 text-[0.875rem] tracking-[0.3em]" style={{ borderColor: "var(--acc)", color: "var(--acc)" }}>必经之城</span>
          <span className="text-[0.9375rem]">一部无穷地理志 · 终</span>
          <a href="#top" className="ml-auto text-[0.9375rem] underline underline-offset-4">回到山脚</a>
        </div>
      </Wrap>
    </Section>
  );
}
