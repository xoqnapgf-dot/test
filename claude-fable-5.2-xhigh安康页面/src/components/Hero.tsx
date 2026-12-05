import { Fragment } from "react";
import { front, sections } from "../lib/data";
import { RouteMap } from "./RouteMap";
import { Index } from "./Toc";

export function Hero() {
  const [ch, chTitle] = front.chapter.split("：");
  return (
    <header className="hero" id="top">
      <div className="hero-in">
        <div className="hero-title">
          <h1>{front.title}</h1>
          <i aria-hidden="true" />
          <p className="hero-sub">{front.subtitle}</p>
        </div>
        <div className="hero-warn">
          {front.warn.map((w, k) => (
            <p key={k} className={k === 0 ? "w1" : undefined}>
              {w}
            </p>
          ))}
          <p className="motto">{front.motto}</p>
        </div>
      </div>
      <nav className="hero-chain" aria-label="第一章的三条原则">
        <a className="hc-ch" href="#chap" data-to="chap">
          {ch} · {chTitle}
        </a>
        {sections.map((s, k) => (
          <Fragment key={s.id}>
            {k > 0 && <span className="hc-arrow" aria-hidden="true" />}
            <a className="hc-a" href={"#" + s.id} data-to={s.id}>
              <em>{s.no}</em>
              <b>{s.title}</b>
            </a>
          </Fragment>
        ))}
        <span className="hc-down" aria-hidden="true">
          向下开卷
        </span>
      </nav>
    </header>
  );
}

export function ChapterOpen() {
  const [ch, chTitle] = front.chapter.split("：");
  return (
    <section className="chap" id="chap">
      <div className="chap-in">
        <h2 className="chap-h">
          <span>{ch}：</span>
          <b>{chTitle}</b>
        </h2>
        <RouteMap />
        <Index />
        <div className="key" aria-label="读法">
          <span className="key-h">读法</span>
          <div className="k-song">
            <b>论</b>
            <span>宋体 · 推演的正文</span>
          </div>
          <div className="k-hei">
            <b>名</b>
            <span>黑体 · 编号、名目与行首标签</span>
          </div>
          <div className="k-kai">
            <b>例</b>
            <span>楷体 · 案例、实例与思想实验</span>
          </div>
          <div className="k-fang">
            <b>引</b>
            <span>仿宋 · 卷首语、被批判的主张与诘问</span>
          </div>
        </div>
      </div>
    </section>
  );
}
