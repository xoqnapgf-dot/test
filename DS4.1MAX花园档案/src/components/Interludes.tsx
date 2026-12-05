import { ArrowUpRight } from "lucide-react";
import { resolveArchiveImage } from "../data/embedded-images";
import { useArchive } from "../lib/archive-context";

export function GardenInterlude() {
  const { goSection } = useArchive();

  return (
    <aside className="interlude interlude--garden" aria-label="档案插页：花园">
      <div className="interlude-media" aria-hidden="true">
        <img src={resolveArchiveImage("./images/garden-hero.jpg")} alt="" decoding="async" />
      </div>
      <div className="interlude-shade" aria-hidden="true" />
      <div className="interlude-rule" aria-hidden="true">
        <span>PLATE 00 / 插页</span>
        <span>THE GARDEN IS NOT A PLACE</span>
      </div>
      <div className="interlude-body" data-reveal>
        <span className="interlude-index">00</span>
        <p className="interlude-quote">
          它并不是真正的花园。
          <br />
          说“花园”，只是为了让人们
          <br />
          <em>更能形象地理解</em>
          <br />
          这种无法用有限语法描述的超级状态。
        </p>
        <div className="interlude-cite">
          <span>《核冬元年》- part.3 我们 - 3</span>
          <button onClick={() => goSection("overture")}>
            回看层级图
            <ArrowUpRight size={12} strokeWidth={1.4} aria-hidden="true" />
          </button>
        </div>
      </div>
      <span className="interlude-seal" aria-hidden="true">GARDEN</span>
      <div className="interlude-fieldtag" aria-hidden="true">
        <span>SPECIMEN TAG / GD—∞</span>
        <strong>花园 / 莫哲</strong>
        <em>不是地点。是所有地方。<br />采集日期：不可考 · 状态：丰饶</em>
        <i>封</i>
      </div>
    </aside>
  );
}

export function CubeInterlude() {
  const { openConcept } = useArchive();

  return (
    <aside className="interlude interlude--cube" aria-label="档案插页：超验矩">
      <div className="cube-figure" aria-hidden="true">
        <img src={resolveArchiveImage("./images/instrument.jpg")} alt="" decoding="async" />
        <span className="cube-figure-frame" />
        <span className="cube-figure-caption">FIG. 05 / 白色立方 · 概念重构</span>
      </div>
      <div className="cube-copy" data-reveal>
        <div className="cube-kicker">
          <span>INTERDICTION 05</span>
          <span>FOURTH CRISIS</span>
        </div>
        <p className="cube-watermark" aria-hidden="true">0=1</p>
        <h2>
          一个无法被定义的
          <br />
          <em>白色立方</em>
        </h2>
        <p>
          它不毁灭某个宇宙，而是让“宇宙”这个尺度失效。档案把它放在概念陈列的尽头，
          因为继续向后翻，已经没有可用的度量。
        </p>
        <div className="cube-meta">
          <div><span>别名</span><strong>白盒子 / 超验矩</strong></div>
          <div><span>威胁</span><strong>所有可构想宇宙</strong></div>
          <div><span>状态</span><strong>已制造 · 待鉴定</strong></div>
        </div>
        <button className="btn btn--gold" onClick={() => openConcept("transcendental-matrix")}>
          检视这件标本
          <ArrowUpRight size={14} strokeWidth={1.4} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
