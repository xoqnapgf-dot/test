import { chapterTitle, preface, principles, subtitle, title } from "../content/model";
import { Html } from "./Blocks";
import { jump } from "./Section";

const DERIV: Record<string, string> = {
  "1.1": "<b>公理化起点</b>：从物理实在、意识结构与伦理学的基本前提推导出的、唯一具备逻辑完备性的社会哲学起点。",
  "1.2": "是个体主权公理在社会互动领域中的<b>唯一、必然、直接的逻辑推论</b>；主权者之间和平共存的语法本身。",
  "1.3": "继“个体主权”和“互不侵犯”之后的、<b>逻辑上必然的第三核心原则</b>：对抗宇宙性风险的最优生存与繁荣策略。",
};

import { memo } from "react";

export const Hero = memo(function Hero() {
  const lines = preface.slice(0, -1);
  const last = preface[preface.length - 1];
  const [ch, chName] = chapterTitle.split(/[：:]/);
  return (
    <header className="hero dark" id="chapter">
      <div className="hero-art" aria-hidden>
        <img src="./images/hero-expedition.jpg" alt="" />
        <div className="hero-veil" />
      </div>
      <div className="grain" aria-hidden />
      <div className="col col-wide" style={{ position: "relative" }}>
        <div className="hero-grid">
          <div>
            <div className="kicker">Axiomatic Treatise · 公理化推演</div>
            <h1 className="title">
              {Array.from(title).map((c, i) => <span key={i} className="ch">{c}</span>)}
            </h1>
            <div className="sub">{subtitle}</div>
            <div className="chapter"><span>{ch}</span><span>{chName}</span></div>
            <div className="note">本页收录第一章全文：三条核心原则及其全部公理、推论、论证与批判。</div>
          </div>
          <div className="epi">
            {lines.map((l, i) => <Html key={i} as="p" html={l.html} />)}
            {last && <Html as="p" className="last" html={last.html} />}
          </div>
        </div>

        <div className="chain">
          <div className="chain-row">
            {principles.map((p, i) => (
              <a key={p.id} href={"#" + p.id} onClick={jump(p.id)}>
                {i < principles.length - 1 && <span className="link" aria-hidden />}
                <div className="cd">{p.code}</div>
                <div className="nm"><Html html={p.restHtml} /></div>
                <div className="ds" dangerouslySetInnerHTML={{ __html: DERIV[p.code!] }} />
              </a>
            ))}
          </div>
          <div className="cap">三条原则依次推出；后一条以前一条为前提。本章全部内容都挂在这条链上。</div>
        </div>
      </div>
    </header>
  );
});
