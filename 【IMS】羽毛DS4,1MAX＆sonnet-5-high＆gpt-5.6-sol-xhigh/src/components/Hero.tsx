import { Icon } from "./Icons";
import { Stamp } from "./Primitives";
import featherPlate from "@/assets/img/feather-hero.jpg";
import { meta } from "@/data/dossier";
import { formatLux, type LightReadout } from "@/lib/light";

export function Hero({
  light,
  onNavigate,
}: {
  light: LightReadout;
  onNavigate: (id: string) => void;
}) {
  const litBars = light.lux < 10 ? 1 : Math.max(2, Math.round((light.pct / 100) * 18));
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-orbit" aria-hidden="true">
        <span className="ring" />
        <span className="ring r2" />
        <span className="ring r3" />
        <span className="core" />
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="tick" style={{ transform: `rotate(${i * 30}deg)` }} />
        ))}
      </div>

      <div className="hero-inner">
        <div className="hero-copy">
          <div className="hero-idline">
            <span className="id-chip">
              <i aria-hidden="true" />
              现行收容中
            </span>
            <span>{meta.orgAbbr} / FIXED OBJECT DOSSIER</span>
            <span>NO. 044</span>
          </div>

          <div className="hero-title-row">
            <h1 className="hero-title" id="hero-title" aria-label="昼羽">
              <span className="char">昼</span>
              <span className="char">羽</span>
              <sup>044</sup>
            </h1>
            <div className="hero-title-en">
              <b>
                NOON
                <br />
                FEATHER
              </b>
              <span>
                {meta.codename} · INVERSE DARKROOM
              </span>
            </div>
          </div>

          <p className="hero-tagline">它不发光。它把黑暗点着。</p>
          <p className="hero-intro">
            1944 年 11 月，法国阿登地区的一座修道院地下室里，回收人员找到了一根白色的飞羽。
            它不属于任何已知鸟类。它不发热，也不发光；它只是把周围的黑暗当作燃料。
            本卷宗记录我们如何让它继续睡着。
          </p>

          <div className="hero-actions">
            <button className="btn" type="button" onClick={() => onNavigate("overview")}>
              阅读卷宗
              <Icon name="down" size={13} />
            </button>
            <button className="btn ghost" type="button" onClick={() => onNavigate("containment")}>
              进入收容单元
              <Icon name="right" size={13} />
            </button>
            <div className="hero-meta">
              <b>{meta.dossier} / {meta.revision}</b>
              <span>归档 {meta.archived} · 阅读 {meta.readingTime}</span>
            </div>
          </div>
        </div>

        <div className="hero-plate-wrap">
          <div className="hero-stamp">
            <Stamp small="JCOA · SL-9">
              RESTRICTED
            </Stamp>
          </div>

          <figure className="hero-plate">
            <div className="plate-top">
              <span>PLATE 044-A</span>
              <b>整体照 · 1:1.4</b>
            </div>
            <div className="hero-plate-img">
              <img
                src={featherPlate}
                alt="档案图版：一根长度约 45 厘米的白色飞羽，置于无影灯下，羽枝呈微弱的瓷质光泽。"
                fetchPriority="high"
                decoding="async"
              />
              <span className="crosshair" aria-hidden="true" />
              <span className="plate-label">SPECIMEN · NOON FEATHER</span>
            </div>
            <figcaption className="plate-caption">
              <span>
                <b>拍摄</b>
                <br />
                2024-09-17 / SL-9
              </span>
              <span style={{ textAlign: "right" }}>
                <b>光照</b>
                <br />
                84,200 lx · 无影
              </span>
            </figcaption>
            <div className="scalebar" aria-hidden="true">
              <i />
              <span>0 — 10 cm（原比例 1:1.4）</span>
            </div>
          </figure>

          <div className="hero-lux" role="status" aria-live="polite">
            <div className="hero-lux-top">
              <span>中心照度</span>
              <span className="dot" style={{ background: light.tone === "ok" ? "var(--safe)" : "var(--signal)" }} />
            </div>
            <div className="hero-lux-val">
              {formatLux(light.lux)} <small>lux</small>
            </div>
            <div className="hero-lux-bar" aria-hidden="true">
              {Array.from({ length: 18 }).map((_, i) => (
                <i key={i} className={i < litBars ? "on" : ""} />
              ))}
            </div>
            <p>
              {light.statusEn} · {light.status} / 阈值 10 lx
            </p>
          </div>
        </div>
      </div>

      <div className="hero-epigraph">
        <blockquote>
          <span>“{meta.epigraph}”</span>
          <br />
          内华达州，第 9 地下实验区 · 光锁内墙面 / 1961
        </blockquote>
        <a
          className="hero-scroll"
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("overview");
          }}
        >
          SCROLL TO FILE
          <Icon name="down" size={12} />
        </a>
      </div>
    </section>
  );
}
