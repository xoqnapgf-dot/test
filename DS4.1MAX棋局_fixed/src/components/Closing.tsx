import { ArrowDown, ArrowUpRight, Reveal } from "./ui";

const RULES = [
  {
    index: "01",
    title: "先让局面可谈",
    english: "MAKE IT NEGOTIABLE",
    body: "胜负是旧棋盘的语言。先停止逐个清算，让所有人知道下一次分配如何发生，再谈谁对谁错。",
  },
  {
    index: "02",
    title: "拆决策，不拆人格",
    english: "DIVIDE THE DECISION",
    body: "不要向一个阵营宣战。找到那个承担成本却拿不到收益的人，让纠正比继续执行更便宜。",
  },
  {
    index: "03",
    title: "用承接换时间",
    english: "CONTAIN, THEN MOVE",
    body: "你不需要有能力消灭所有后果，但必须有能力约束前七十二小时的后果。没有承接的一手，不叫逆转。",
  },
  {
    index: "04",
    title: "允许停手",
    english: "KEEP THE EXIT",
    body: "如果你只有“全部引爆”一个方案，你已经被局面拿走了选择权。真正的强，是能引爆、能停手，也能重建。",
  },
];

export function Verdict() {
  return (
    <section id="verdict" className="verdict-section">
      <div className="verdict-watermark" aria-hidden="true">
        逆
      </div>
      <div className="page-width">
        <Reveal className="verdict-topline">
          <span className="label">终章 / VERDICT</span>
          <span>文件 RF-03 · 给仍想翻盘的人</span>
        </Reveal>

        <Reveal className="verdict-statement">
          <div className="verdict-statement__main">
            <p className="verdict-kicker">所以，答案是什么？</p>
            <h2>
              没有一手，
              <br />
              能让过去
              <br />
              没有发生。
            </h2>
          </div>
          <div className="verdict-statement__aside">
            <span className="verdict-brace" aria-hidden="true">
              {"}"}
            </span>
            <p>
              但有一手，能让所有人
              <br />
              <em>停止逐个清算你</em>，
              <br />
              转而重新给你定价。
            </p>
          </div>
        </Reveal>

        <Reveal className="verdict-main">
          <div className="verdict-main__left">
            <span className="label">不是魔法 / THE HONEST PART</span>
            <h3>全盘逆转不成立。</h3>
            <p>
              你面对的未必是同一个对手，甚至未必是同一个阵营。每一笔败笔都有自己的债主、时间表和交换条件。没有任何一手，能让不同的人在同一秒产生同一种损失、同一种恐惧、同一种妥协。
            </p>
            <p>
              如果所有旧账都能被同一手解决，那通常不是因为你找到了妙棋，而是因为过去根本没有真正连接过不同的人。
            </p>
          </div>
          <div className="verdict-main__right">
            <span className="label">但仍然存在 / THE REAL MOVE</span>
            <h3>一次多边重新定价。</h3>
            <p>
              它由一个可核验的事实触发，以一条新的结算规则承接，用一个有限的接口拆开执行联盟。它不要求每个人原谅你，只要求他们在同一个窗口发现：继续和你为敌，比与你重谈更贵。
            </p>
            <p>
              这不是“把地雷全部变成鲜花”。这是把分散的债务，合并成一场你还能参与的谈判。
            </p>
          </div>
        </Reveal>

        <Reveal className="verdict-formula">
          <span className="label">一手的公式 / THE COMPOSITE MOVE</span>
          <p>
            <span>可核验事实</span>
            <i>+</i>
            <span>有限豁免</span>
            <i>+</i>
            <span>新结算规则</span>
            <i>+</i>
            <span>可承受的承接</span>
          </p>
          <small>不是四件事，是同一个时间窗口里的四个信号。少一个，都会退回旧局。</small>
        </Reveal>

        <div className="verdict-rules">
          {RULES.map((rule, index) => (
            <Reveal className="verdict-rule" key={rule.index} delay={index * 65}>
              <span>{rule.index}</span>
              <div>
                <h3>{rule.title}</h3>
                <em>{rule.english}</em>
                <p>{rule.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="final-letter">
          <div className="final-letter__head">
            <span className="label">私信 / A LETTER TO YOU</span>
            <span className="final-letter__stamp">给还在局中的你</span>
          </div>
          <div className="final-letter__body">
            <p className="final-letter__drop">
              有些坑填不平。你不必在同一个棋盘上，赢回所有东西。
            </p>
            <p>
              你提到那些败笔像伏笔，仿佛它们早就等着在某一天一起回收。可现实不是这样运作的。大部分代价不会因为被理解而消失；它们只是从“你被它定义”，慢慢变成“你知道它在那里，但还能继续走”。
            </p>
            <p>
              如果必须落子，不要同时点燃全部。选那一笔最能说明真实问题的账，承认它，给出新的规则，给承受代价的人一条可以走的路。然后活下去，把新规则做成下一个局面。
            </p>
            <p className="final-letter__last">
              最强的棋法，不是让所有错都翻成对。
              <br />
              是让任何人都不再能够，用过去的你，单方面决定你的价格。
            </p>
          </div>
          <div className="final-letter__sign">
            <span>REVERSAL FIELD / 逆势推演室</span>
            <i aria-hidden="true">逆</i>
          </div>
        </Reveal>

        <Reveal className="verdict-close">
          <div>
            <span className="label">下一次落子之前 / BEFORE THE NEXT MOVE</span>
            <p>
              如果这一页只留下一句话：
              <strong>先造条件，再谈一手。</strong>
              条件不成立时，不落子，就是最强的一手。
            </p>
          </div>
          <div className="verdict-close__actions">
            <a className="verdict-button" href="#lab">
              重看引爆实验
              <ArrowDown />
            </a>
            <button className="verdict-button verdict-button--ghost" type="button" onClick={() => window.print()}>
              打印判词
              <ArrowUpRight />
            </button>
          </div>
        </Reveal>

        <div className="safety-note">
          <span className="label">边界 / BOUNDARY</span>
          <p>
            这是一份关于结构与决策的思辨性推演，不构成法律、投资、心理治疗、医疗或人身安全建议。不要用隐私、威胁或未经核验的信息作为筹码。若现实中的局面涉及违法、伤害、暴力或持续操控，请优先联系可信赖的专业人士与当地支持机构。棋盘可以复盘，人需要被当作人。
          </p>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <span className="brand__seal" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <div>
              <strong>逆势</strong>
              <span>THE REVERSAL FIELD</span>
            </div>
            <p>关于败笔、同盟错位与多主体博弈的一份交互式备忘录。</p>
          </div>
          <div className="site-footer__nav">
            <span className="label">目录</span>
            <a href="#thesis">01 / 命题</a>
            <a href="#moves">02 / 棋法</a>
            <a href="#lab">03 / 推演</a>
            <a href="#factions">04 / 阵营</a>
            <a href="#conditions">05 / 引信</a>
            <a href="#protocol">06 / 落子</a>
            <a href="#verdict">07 / 判词</a>
          </div>
          <div className="site-footer__method">
            <span className="label">方法注记</span>
            <p>
              页面用翻转棋的“一着多翻”作为反例起点，借重复博弈中的触发策略、共同知识与焦点理论，以及联盟内部的委托—代理差异，构建一个示意性的多主体推演模型。所有读数均为结构演示，不是胜率或事实预测。
            </p>
            <div className="site-footer__refs">
              <a href="https://en.wikipedia.org/wiki/Reversi" target="_blank" rel="noreferrer">
                Reversi · rules ↗
              </a>
              <a href="https://ocw.mit.edu/courses/6-254-game-theory-with-engineering-applications-spring-2010/" target="_blank" rel="noreferrer">
                MIT OCW · Repeated Games ↗
              </a>
              <a href="https://plato.stanford.edu/entries/game-theory/" target="_blank" rel="noreferrer">
                SEP · Game Theory ↗
              </a>
              <a href="https://en.wikipedia.org/wiki/Focal_point_(game_theory)" target="_blank" rel="noreferrer">
                Schelling · Focal Point ↗
              </a>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>MMXXVI · BUILT AS A SELF-CONTAINED READING ROOM</span>
          <span>所有图形为本地 SVG / CSS 绘制 · 无外链视觉素材</span>
          <a href="#top">
            回到顶部 <ArrowUpRight />
          </a>
        </div>
      </div>
    </footer>
  );
}
