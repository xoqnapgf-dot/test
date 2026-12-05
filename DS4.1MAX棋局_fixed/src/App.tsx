import { Header } from "./components/Chrome";
import { Hero } from "./components/Hero";
import { Thesis } from "./components/Thesis";
import { Moves } from "./components/Moves";
import { MineLab } from "./components/MineLab";
import { FactionMap } from "./components/FactionMap";
import { Conditions } from "./components/Conditions";
import { Protocol } from "./components/Protocol";
import { Footer, Verdict } from "./components/Closing";

function Interlude() {
  return (
    <section className="interlude" aria-label="中场判读">
      <div className="page-width interlude__inner">
        <div className="interlude__rail">
          <span className="label">中场判读 / MIDPOINT</span>
          <span>04.5</span>
        </div>
        <div className="interlude__body">
          <p>
            一着棋能同时改变多笔旧账，
            <br />
            前提是它们共享<span>同一群债主</span>。
          </p>
          <div className="interlude__foot">
            <span>
              共同阵营 ≠ 共同意志
              <i />
            </span>
            <span>
              共同损失 ≠ 共同行动
              <i />
            </span>
            <span>
              共同敌人 ≠ 共同未来
            </span>
          </div>
        </div>
        <span className="interlude__glyph" aria-hidden="true">
          逆
        </span>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <Header />
      <main id="main">
        <Hero />
        <Thesis />
        <Moves />
        <MineLab />
        <FactionMap />
        <Interlude />
        <Conditions />
        <Protocol />
        <Verdict />
      </main>
      <Footer />
    </div>
  );
}
