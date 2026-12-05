import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { images, stageLengthTotal } from "../data/world";
import { Reveal } from "./Primitives";

export function Interlude({ onNavigate }: { onNavigate: (id: string) => void }) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      const section = sectionRef.current;
      const img = imgRef.current;
      if (!section || !img) return;
      const rect = section.getBoundingClientRect();
      const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = `translate3d(0, ${(-progress * 9).toFixed(2)}%, 0) scale(1.18)`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} className="interlude" aria-labelledby="interlude-title">
      <div className="interlude-media" aria-hidden="true">
        <img ref={imgRef} src={images.stair} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="container-editorial interlude-inner">
        <Reveal>
          <div className="eyebrow">INTERLUDE · 第一扇门</div>
          <h2 className="interlude-title" id="interlude-title">
            十二阶段只是
            <span className="gold-text-h">「第一部分」的尽头</span>
          </h2>
          <blockquote className="interlude-quote">
            「当你越过这原本无法突破的障碍之时，就是超越了“第一部分”的“尽头”，开启了“第二部分”的新旅程」
            <cite>原文 · 关于永恒之核与第一扇门</cite>
          </blockquote>
        </Reveal>
        <Reveal delay={120}>
          <dl className="interlude-stats">
            <div>
              <dt>十二阶段原文篇幅</dt>
              <dd>
                {stageLengthTotal.toLocaleString("en-US")}
                <small>字符</small>
              </dd>
            </div>
            <div>
              <dt>「第二部分」单段篇幅</dt>
              <dd>
                24,254<small>字符</small>
              </dd>
            </div>
            <div>
              <dt>门后的命名体系</dt>
              <dd>
                0-0 → 0-4<small>永恒之核 … 起源诸天</small>
              </dd>
            </div>
          </dl>
          <button type="button" className="btn mt-7" onClick={() => onNavigate("elements")}>
            进入门后 <ArrowDown size={13} />
          </button>
        </Reveal>
      </div>
      <div className="interlude-caption" aria-hidden="true">
        CONCEPT PLATE 008 · 无尽阶梯
      </div>
    </section>
  );
}
