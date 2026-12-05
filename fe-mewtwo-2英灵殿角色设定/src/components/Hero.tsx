import { Icon, Sigil } from "./Icon";

export function Hero({ onNavigate }: { onNavigate: (id: string) => void }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <img
        className="hero-art"
        src="./images/guixu-hero.jpg"
        alt="归墟：银发黑金法袍，碎金冕悬于头顶，手持无终剑"
        fetchPriority="high"
      />
      <div className="hero-shade" />
      <div className="hero-grain" />
      <div className="hero-topline">
        <span className="eyebrow">
          <i /> ORIGINAL CHARACTER
        </span>
        <span className="hero-number">NO. 001</span>
      </div>
      <div className="hero-copy">
        <div className="hero-overline">天赋为刃 · 意志为界</div>
        <h1 id="hero-title">
          归墟<span>GUI XU</span>
        </h1>
        <div className="hero-title">
          <span />
          无冕之主
          <span />
        </div>
        <p className="hero-description">
          他不是被选中的人。
          <br />
          他是拒绝被选择的人。
        </p>
        <p className="hero-subtext">
          将自由与统治、理性与疯狂、温柔与毁灭，
          <br className="desktop-break" />
          熔为同一种力量。
        </p>
        <div className="hero-tags">
          <span>超越者</span>
          <span>自定秩序</span>
          <span>绝对意志</span>
        </div>
        <div className="hero-actions">
          <button
            className="button button-gold"
            onClick={() => onNavigate("overview")}
          >
            探索角色档案
            <Icon name="arrowUpRight" size={17} />
          </button>
          <button
            className="button button-ghost"
            onClick={() => onNavigate("forms")}
          >
            <Icon name="layers" size={17} />
            七重形态
          </button>
        </div>
      </div>
      <div className="hero-inscription">
        <span>天地无主</span>
        <i />
        <span>我自为命</span>
      </div>
      <div className="hero-art-label">
        <Sigil size={24} />
        <span>
          THE SOVEREIGN OF NOTHING
          <br />
          <small>形态 V · 无冕</small>
        </span>
      </div>
      <div className="hero-stats">
        <div>
          <span>命格</span>
          <strong>天外独一</strong>
        </div>
        <div>
          <span>阵营</span>
          <strong>自定秩序</strong>
        </div>
        <div>
          <span>境界</span>
          <strong>第七境 · 归虚</strong>
        </div>
        <div>
          <span>威胁等级</span>
          <strong className="gold-text">
            无法量化 <Icon name="eclipse" size={15} />
          </strong>
        </div>
      </div>
    </section>
  );
}
