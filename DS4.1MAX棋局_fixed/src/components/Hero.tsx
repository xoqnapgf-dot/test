import { ReversalBoard } from "./ReversalBoard";
import { ArrowDown, ArrowUpRight } from "./ui";

const TICKER_ITEMS = [
  "全盘逆转 / 一种幻想",
  "多边重组 / 一种可能",
  "A MOVE IS A PRICE SIGNAL",
  "不炸全部，先改价格",
  "SEVEN DEBTS / ONE WINDOW",
];

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__ambient" aria-hidden="true" />
      <div className="hero__grid" aria-hidden="true" />

      <div className="page-width hero__inner">
        <div className="hero__copy">
          <div className="hero__kicker hero-anim" style={{ animationDelay: "80ms" }}>
            <span className="hero__kicker-dot" />
            <span>一份写给局中人的逆势备忘录</span>
            <span className="hero__kicker-no">NO. 03</span>
          </div>

          <h1 id="hero-title" className="hero-title">
            <span className="hero-title__line">
              <span className="hero-anim hero-title__inner" style={{ animationDelay: "150ms" }}>
                一手，
              </span>
            </span>
            <span className="hero-title__line">
              <span className="hero-anim hero-title__inner" style={{ animationDelay: "240ms" }}>
                能否<span className="hero-title__accent">引爆</span>
              </span>
              <span className="hero-title__margin hero-anim" style={{ animationDelay: "520ms" }}>
                THE
                <br />
                REVERSAL
                <br />
                QUESTION
              </span>
            </span>
            <span className="hero-title__line">
              <span className="hero-anim hero-title__inner" style={{ animationDelay: "330ms" }}>
                所有旧局？
              </span>
            </span>
          </h1>

          <p className="hero__intro hero-anim" style={{ animationDelay: "460ms" }}>
            前期的败笔不是一堆同质的雷。它们连着不同的人、不同的利益与不同的时间。你想用一瞬间清算全部，但真正决定结果的，从来不是爆炸，而是爆炸之后，谁还愿意与你坐下来。
          </p>

          <div className="hero__thesis hero-anim" style={{ animationDelay: "560ms" }}>
            <span className="label">结论先行 / THE SHORT ANSWER</span>
            <p>
              全盘逆转：<strong>不成立</strong>。
              <br />
              把多笔坏账改写成一次多边重组：<em>有可能</em>。
            </p>
          </div>

          <div className="hero__actions hero-anim" style={{ animationDelay: "650ms" }}>
            <a className="button button--primary" href="#lab">
              进入引爆推演
              <ArrowDown />
            </a>
            <a className="button button--text" href="#verdict">
              先读判词
              <ArrowUpRight />
            </a>
          </div>

          <dl className="hero__ledger hero-anim" style={{ animationDelay: "740ms" }}>
            <div>
              <dt>旧账</dt>
              <dd>07</dd>
            </div>
            <div>
              <dt>决策方</dt>
              <dd>04</dd>
            </div>
            <div>
              <dt>共振窗口</dt>
              <dd>01</dd>
            </div>
            <div>
              <dt>无损逆转</dt>
              <dd>00</dd>
            </div>
          </dl>
        </div>

        <div className="hero__board hero-anim" style={{ animationDelay: "380ms" }}>
          <div className="hero__board-note">
            <span>沙盘不是答案，</span>
            <span>它只暴露代价。</span>
          </div>
          <ReversalBoard />
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span>SCROLL TO RECALCULATE</span>
        <i />
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((group) => (
            <div className="ticker__group" key={group}>
              {TICKER_ITEMS.map((item) => (
                <span key={`${group}-${item}`}>
                  {item}
                  <i />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
