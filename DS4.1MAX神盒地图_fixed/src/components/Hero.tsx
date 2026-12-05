import { ArrowDown, ArrowUpRight, Infinity as InfinityIcon, MoveRight } from "lucide-react";
import { entries, images, stages } from "../data/world";

export function Hero({
  onEnterMap,
  onEnterChronicle,
}: {
  onEnterMap: () => void;
  onEnterChronicle: () => void;
}) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-media" aria-hidden="true">
        <img src={images.core} alt="" fetchPriority="high" decoding="async" />
      </div>
      <div className="hero-grid" aria-hidden="true" />
      <div className="container-wide hero-content">
        <div className="hero-topline">
          <span className="brand-seal" aria-hidden="true" style={{ width: 26, height: 26 }}>
            <span className="font-latin text-[9px] tracking-[0.05em]">00</span>
          </span>
          <span className="eyebrow">Archivum Deorum · 神盒档案馆 · 视觉层图</span>
          <span className="hidden h-px w-12 bg-[rgba(200,169,110,0.4)] sm:block" />
          <span className="hidden text-[9px] tracking-[0.18em] text-[rgba(195,190,174,0.4)] md:block">
            FIRST EDITION / 2026
          </span>
        </div>

        <h1 className="hero-title" id="hero-title">
          <span className="ivory-text">神盒</span>
          <span className="line-two">
            <span className="gold-text">世界</span>
            <span
              className="ml-4 hidden align-top font-sans text-[10px] font-light tracking-[0.3em] text-[rgba(200,169,110,0.54)] sm:inline-block"
              style={{ paddingTop: "0.9em" }}
            >
              THE BOX
              <br />
              OF GODS
            </span>
          </span>
        </h1>
        <div className="hero-latin">
          <span aria-hidden="true" />
          AN ATLAS OF THE ENDLESS · 无止境层级视觉档案
        </div>

        <div className="hero-bottom">
          <div>
            <p className="hero-lede">
              一座没有顶点的回廊。十二个阶段，三重要素，一扇又一扇名为「更高」的门。
              <br className="hidden sm:block" />
              在这里，每一个答案都会被下一层世界变成起点。
            </p>
            <div className="hero-cta">
              <button type="button" className="btn btn-primary" onClick={onEnterMap}>
                进入层级地图
                <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
              </button>
              <button type="button" className="btn" onClick={onEnterChronicle}>
                阅读原文脉络
                <MoveRight size={14} strokeWidth={1.4} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div>
            <div className="hero-quote">
              「如果这个世界存在唯一的主题，那就必然是永无止境。你若想在此处开启你的旅程，就必须丢弃所有关于『至高』与『最大』的理念。」
              <cite>—— 引路人，《致全体读者》</cite>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-side" aria-hidden="true">
        <span className="vertical-caption">无止境并不指向终点</span>
        <span className="vline" />
        <span className="font-latin text-[10px] tracking-[0.22em] text-[rgba(200,169,110,0.62)]">Ⅰ — ∞</span>
        <span className="vline" />
        <span className="vertical-caption">向下进入回廊</span>
      </div>

      <div className="hero-footer">
        <div className="container-wide hero-footer-inner">
          <div className="hero-stats">
            <div className="hero-stat">
              <strong>{String(stages.length).padStart(2, "0")}</strong>
              <span>十二阶段</span>
            </div>
            <div className="hero-stat">
              <strong>{String(entries.length).padStart(2, "0")}</strong>
              <span>档案条目</span>
            </div>
            <div className="hero-stat">
              <strong>55,933</strong>
              <span>原文字符</span>
            </div>
            <div className="hero-stat">
              <strong>
                <InfinityIcon size={19} strokeWidth={1.1} aria-label="未完成" />
              </strong>
              <span>未完成</span>
            </div>
          </div>
          <span className="scroll-cue">
            向下滚动
            <span className="track" aria-hidden="true" />
            <ArrowDown size={12} strokeWidth={1.2} aria-hidden="true" />
          </span>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[72px] right-[4.4vw] hidden max-w-[260px] text-right text-[9px] leading-[1.8] tracking-[0.13em] text-[rgba(215,208,192,0.38)] lg:block"
      >
        CONCEPT PLATE 001
        <br />
        永恒之核 · AI 生成图版
      </div>
    </section>
  );
}
