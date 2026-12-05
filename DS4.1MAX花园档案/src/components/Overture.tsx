import { useState } from "react";
import { ArrowUpRight, ScanLine } from "lucide-react";
import { hierarchy } from "../data/archive";
import { resolveArchiveImage } from "../data/embedded-images";
import { useArchive } from "../lib/archive-context";

export function Hierarchy() {
  const [active, setActive] = useState(hierarchy.length - 1);
  const current = hierarchy[active];

  return (
    <div className="hierarchy">
      <div className="hierarchy-head">
        <h3>档案层级测绘图</h3>
        <p>
          依据 P.01 粗略总结整理 / NOT TO MATHEMATICAL SCALE
          <br />
          HOVER OR TAP TO INSPECT EACH LAYER
        </p>
      </div>
      <div className="hierarchy-grid">
        <div className="hierarchy-list" aria-label="花园系列层级">
          {hierarchy.map((layer, index) => (
            <button
              key={layer.index}
              className={`layer-row ${active === index ? "is-active" : ""}`}
              onClick={() => setActive(index)}
              aria-expanded={active === index}
            >
              <span className="layer-index">{layer.index}</span>
              <span className="layer-name">
                <b>{layer.name}</b>
                <span>{layer.en}</span>
              </span>
              <span className="layer-teaser layer-spacer">{layer.detail}</span>
              <span className="layer-arrow" aria-hidden="true">
                <ArrowUpRight size={12} strokeWidth={1.4} />
              </span>
            </button>
          ))}
        </div>
        <div className="layer-detail is-mobile-visible" aria-live="polite">
          <span className="big">{current.index}</span>
          <span className="en">{current.en} / 层级标本</span>
          <h4>{current.name}</h4>
          <p>{current.detail}</p>
          <div className="axis">
            {current.index === "∞" ? "无可再上 / 花园即自身" : "向上 / 无法自下而上抵达"}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Overture() {
  const { goSection } = useArchive();

  return (
    <section className="section overture" id="overture" aria-labelledby="overture-title">
      <div className="shell">
        <div className="section-rule">
          <div className="left">
            <span>00</span>
            <span>总说 / OVERTURE</span>
          </div>
          <div className="right">
            <span>SOURCE: “花园”系列</span>
            <span>46 PP. / 2026.08.08</span>
          </div>
        </div>

        <div className="overture-grid">
          <div className="overture-aside">
            <div>
              <span className="eyebrow" style={{ marginBottom: 21 }}>
                READING NOTE / 开卷以前
              </span>
              <h2 className="overture-manifesto" id="overture-title">
                一切可构造的宇宙，
                <br />
                在此拥有
                <em>一份卷宗。</em>
              </h2>
            </div>
            <p className="overture-lede">
              这不是一篇数学论文，也不是一本可以直接进入的世界观手册。它更像一座被反复扩建的档案馆：
              每一层都在宣称自己包含上一层，而每一层的目录又都由下一层重新书写。
              <strong>我们的工作是留下编号、出处与空白。</strong>
            </p>
            <div className="notice-note">
              <div className="label">
                <span>阅读须知 / CAREFUL READING</span>
                <span>GD—00</span>
              </div>
              <p>
                本档案是对用户所提供 PDF《“花园”系列》的二次整理。原文引用保留出处；人物肖像、人物性别推定与版式为档案科再创作。
                部分数学术语借自现实集合论，但书中的“算力层级”与“无限战争”属于虚构设定，不应被当作现实定理。
              </p>
              <p className="notice-register">
                <span>READING KEY</span>
                虚构设定 / 引文可溯源 / 图像为重构 / 数学需区分
              </p>
            </div>
          </div>

          <div>
            <div className="overture-quote">
              <p>
                『花园』/ 莫哲
                <br />
                <span style={{ color: "var(--gold-bright)" }}>Transcendental 也无法理解。</span>
              </p>
              <cite>档案层级摘要 / 依据 P.01—P.02 整理</cite>
            </div>

            <figure className="overture-plate">
              <div className="overture-plate-img">
                <img
                  src={resolveArchiveImage("./images/garden-hero.jpg")}
                  alt="月夜中的概念花园：黑色石径、镜面水池与漂浮的白色山茶。"
                 
                />
                <span className="overture-plate-tape" aria-hidden="true" />
                <span className="overture-plate-mark" aria-hidden="true">∞</span>
              </div>
              <figcaption>
                <span>PLATE 00 / 花园，概念图</span>
                <span>GD—2026 · NOT A SOURCE ILLUSTRATION</span>
              </figcaption>
            </figure>

            <p
              style={{
                margin: "28px 0 0",
                fontSize: "11px",
                lineHeight: 1.95,
                color: "var(--ink-muted)",
                maxWidth: 520,
              }}
            >
              在原典中，层级不是按时间排列，而是按“能否容纳前一层”排列。本档案把这种包含关系重绘为一张可点击的剖面图；
              它只用于理解叙事，不代表严格的数学包含或强度排序。
            </p>

            <div className="section-actions">
              <button className="btn btn--gold" onClick={() => goSection("dossiers")}>
                从人物进入
                <ArrowUpRight size={14} strokeWidth={1.4} aria-hidden="true" />
              </button>
              <button className="btn btn--quiet" onClick={() => goSection("concepts")}>
                <ScanLine size={13} strokeWidth={1.4} aria-hidden="true" />
                查看概念校勘
              </button>
            </div>
          </div>
        </div>

        <Hierarchy />
      </div>
    </section>
  );
}
