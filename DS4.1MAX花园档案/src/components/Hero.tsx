import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, CornerRightDown } from "lucide-react";
import { resolveArchiveImage } from "../data/embedded-images";
import { useArchive } from "../lib/archive-context";
import { useReducedMotion } from "../lib/hooks";

const petals = [
  { left: "12%", size: 8, dur: 23, delay: 2, drift: 60 },
  { left: "20%", size: 5, dur: 30, delay: 9, drift: -40 },
  { left: "31%", size: 11, dur: 26, delay: 14, drift: 80 },
  { left: "43%", size: 6, dur: 20, delay: 5, drift: -70 },
  { left: "56%", size: 9, dur: 29, delay: 17, drift: 35 },
  { left: "64%", size: 4, dur: 24, delay: 11, drift: 90 },
  { left: "73%", size: 10, dur: 32, delay: 3, drift: -55 },
  { left: "82%", size: 6, dur: 21, delay: 21, drift: 50 },
  { left: "89%", size: 8, dur: 27, delay: 7, drift: -25 },
  { left: "50%", size: 5, dur: 35, delay: 25, drift: 45 },
  { left: "95%", size: 4, dur: 19, delay: 16, drift: -60 },
  { left: "38%", size: 7, dur: 28, delay: 29, drift: 65 },
];

const tickerItems = [
  "「花园」不是地点，是所有地方",
  "ℵ₀ · ℵ₁ · ℵ₂ · …",
  "THE GARDEN IS THE GARDENER",
  "原文 46 页 / 二次整理档案",
  "ACCESS 0 — 不可归档",
  "莫哲 = 花园",
  "ALL CONSTRUCTIBLE UNIVERSES FILED HERE",
  "“以上只是一个极其微不足道的开始。”",
];

export function Hero() {
  const { goSection } = useArchive();
  const heroRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const value = Math.min(window.scrollY, window.innerHeight);
        heroRef.current?.style.setProperty("--hero-parallax", `${value * 0.16}px`);
        frame = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <section className="hero" id="hero" ref={heroRef} aria-labelledby="hero-title">
      <div className="hero-media" aria-hidden="false">
        <img
          src={resolveArchiveImage("./images/garden-hero.jpg")}
          alt="月光下的概念花园：黑色石材小径、镜面水池、悬浮的白色山茶与金色集合论微光。此为档案科制作的概念图。"
          loading="eager"
          fetchPriority="high"
        />
      </div>
      <div className="hero-shade" aria-hidden="true" />

      <div className="petals" aria-hidden="true">
        {petals.map((petal, index) => (
          <i
            key={index}
            className="petal"
            style={
              {
                left: petal.left,
                "--size": `${petal.size}px`,
                "--dur": `${petal.dur}s`,
                "--delay": `${petal.delay}s`,
                "--drift": `${petal.drift}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="hero-inner">
        <div className="hero-kicker">
          <span>THE GARDEN ARCHIVE</span>
          <i className="sep" aria-hidden="true" />
          <span>PRIVATE COLLECTION · 001—046</span>
          <span className="hero-access">ACCESS ∞ / RESTRICTED</span>
        </div>

        <h1 className="hero-title" id="hero-title">
          <span className="ht-solid">花园</span>
          <span className="ht-gold">档案</span>
          <span className="title-en">THE GARDEN DOSSIER · 虚构设定档案</span>
        </h1>

        <div className="hero-body">
          <div className="hero-desc">
            <p className="hero-verse">“花园不是某一个地方，而是所有地方。”</p>
            <p className="hero-lede">
              这里封存它的在册者、坐标与概念：八份人物卷宗，五处不可靠坐标，
              以及一份关于无限如何被叙述的勘误表。
            </p>
            <div className="hero-actions">
              <button className="btn btn--gold" onClick={() => goSection("dossiers")}>
                翻阅人物卷宗
                <ArrowUpRight size={15} strokeWidth={1.4} aria-hidden="true" />
              </button>
              <button className="btn btn--outline" onClick={() => goSection("overture")}>
                进入档案总说
                <CornerRightDown size={14} strokeWidth={1.4} aria-hidden="true" />
              </button>
            </div>
            <span className="source">
              引文节选 /《杀死全人类》3 · 档案编辑：THE GARDEN DOSSIER
            </span>
          </div>

          <nav className="hero-index" aria-label="封面快速入口">
            <span className="hero-index-label">QUICK INDEX / 快速索引</span>
            <button onClick={() => goSection("dossiers")}>
              <em>01</em>
              <span>在册者<small>FIGURES</small></span>
              <i aria-hidden="true">↗</i>
            </button>
            <button onClick={() => goSection("atlas")}>
              <em>02</em>
              <span>坐标<small>PLACES</small></span>
              <i aria-hidden="true">↗</i>
            </button>
            <button onClick={() => goSection("concepts")}>
              <em>03</em>
              <span>概念<small>AXIOMS</small></span>
              <i aria-hidden="true">↗</i>
            </button>
            <button onClick={() => goSection("lab")}>
              <em>04</em>
              <span>实验室<small>THE LAB</small></span>
              <i aria-hidden="true">↗</i>
            </button>
            <button className="hero-cue" onClick={() => goSection("overture")}>
              <em aria-hidden="true">
                <ArrowDown size={11} strokeWidth={1.5} />
              </em>
              <span>向下阅读<small>SCROLL TO OVERTURE</small></span>
              <i aria-hidden="true">↓</i>
            </button>
          </nav>
        </div>

      </div>

      <div className="hero-strip" aria-hidden="true">
        <div className="hero-ticker">
          {[0, 1].map((loop) => (
            <div key={loop} style={{ display: "flex", flexShrink: 0 }}>
              {tickerItems.map((item, index) => (
                <span key={`${loop}-${index}`}>
                  <em>{String(index + 1).padStart(2, "0")}</em>
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
