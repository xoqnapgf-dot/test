import { useEffect, useRef } from "react";
import { ArrowIcon, MetaLine, Sigil } from "./ui";
import { editorialLine, profile, readings, referencesForHero, site } from "../data/archive";

type Theme = "dark" | "light";

function MotesCanvas({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let running = false;
    let time = 0;

    type Mote = { x: number; y: number; r: number; vy: number; vx: number; a: number; phase: number; warm: boolean };
    let motes: Mote[] = [];

    const seed = () => {
      const count = Math.min(90, Math.max(28, Math.floor((width * height) / 26000)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.3 + 0.25,
        vy: Math.random() * 0.19 + 0.035,
        vx: (Math.random() - 0.5) * 0.08,
        a: Math.random() * 0.4 + 0.08,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.28,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      time += 0.006;
      for (const mote of motes) {
        if (!reduce) {
          mote.y -= mote.vy;
          mote.x += mote.vx;
          if (mote.y < -8) {
            mote.y = height + 8;
            mote.x = Math.random() * width;
          }
          if (mote.x < -8) mote.x = width + 8;
          if (mote.x > width + 8) mote.x = -8;
        }
        const twinkle = reduce ? mote.a : mote.a * (0.55 + 0.45 * Math.sin(time * 2.1 + mote.phase));
        if (theme === "dark") {
          context.fillStyle = mote.warm
            ? `rgba(211, 179, 122, ${twinkle})`
            : `rgba(238, 229, 208, ${twinkle * 0.8})`;
        } else {
          context.fillStyle = mote.warm
            ? `rgba(126, 92, 40, ${twinkle * 0.7})`
            : `rgba(86, 68, 46, ${twinkle * 0.5})`;
        }
        context.beginPath();
        context.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
        context.fill();
      }
      if (running) raf = window.requestAnimationFrame(draw);
    };

    const start = () => {
      running = true;
      if (!raf) raf = window.requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    start();
    window.addEventListener("resize", resize);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) start();
        else stop();
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}

export function Hero({ theme }: { theme: Theme }) {
  return (
    <div id="prologue">
      <section className="hero" aria-labelledby="hero-title">
        <MotesCanvas theme={theme} />
        <div className="hero-watermark" aria-hidden="true">
          IAM
        </div>

        <div className="container-editorial relative z-10">
          <div className="grid items-center gap-x-10 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-6 flex flex-wrap items-center gap-3" data-reveal>
                <span className="h-px w-9 bg-gold/60" aria-hidden="true" />
                <span className="eyebrow">The Unnameable Archive</span>
                <span className="tag tag-gold">卷宗 000</span>
              </div>

              <h1 id="hero-title" className="hero-title" aria-label="我是自有永有的">
                <span className="line">
                  <span>我是</span>
                </span>
                <span className="line">
                  <span>自有</span>
                </span>
                <span className="line">
                  <span className="accent">永有的</span>
                </span>
              </h1>

              <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
                <div className="hero-latin">I am that I am.</div>
                <span className="mb-1 h-4 w-px bg-gold/40" aria-hidden="true" />
                <span className="mb-1 font-sans text-[0.66rem] tracking-[0.18em] text-faint">
                  ESSENTIAL DIVINITY · TIER 0
                </span>
              </div>

              <p className="hero-lead mt-7">
                一个不能被命名的名称。一段不能被定义的“定义”。
                <br className="hidden sm:block" />
                它并不只是诸神之中最强的那一位——按条目的说法，它是诸神之所以为神的源头。
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#dossier" className="btn btn-gold">
                  展开档案 <ArrowIcon className="h-3.5 w-3.5" />
                </a>
                <a href="#powers" className="btn">
                  检索 202 项权能 <span className="text-gold">↗</span>
                </a>
                <span className="hidden items-center gap-2 pl-3 font-sans text-[0.6rem] tracking-[0.12em] text-faint sm:inline-flex">
                  <span className="diamond-fill" /> 已校读 PDF 与线上原文
                </span>
              </div>

              <div className="hero-meta mt-10">
                <div>
                  <div className="k">起源</div>
                  <div className="v">{profile.origin}</div>
                </div>
                <div>
                  <div className="k">分级</div>
                  <div className="v">Tier 0 · 元升维</div>
                </div>
                <div>
                  <div className="k">阵营</div>
                  <div className="v">守序中立</div>
                </div>
                <div>
                  <div className="k">状态</div>
                  <div className="v inline-flex items-center gap-2">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold" /> 活跃
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="hero-plate">
                <div className="sigil-wrap">
                  <Sigil />
                </div>
                <div className="hero-orb">
                  <img
                    src="images/source-jehovah.webp"
                    alt="档案主图：一扇被双翼与光环绕的金色门"
                    decoding="async"
                  />
                </div>
                <span className="hero-plate-tag">FIG. 01 — THE GATE</span>
                <span className="hero-plate-note">
                  图像 / AFB Wiki · Jehovah.jpg
                  <br />
                  编辑处理 / 本站
                </span>
              </div>
              <div className="mx-auto mt-3 flex max-w-[27rem] items-start justify-between gap-5 border-t border-linesoft pt-3">
                <p className="copy-sm max-w-[16rem] !text-[0.7rem] !leading-6">
                  “它不以英语、拉丁语、希伯来语或希腊语言说。它的逻各斯至高无上。”
                </p>
                <span className="shrink-0 text-right font-mono text-[0.54rem] leading-5 tracking-[0.08em] text-faint">
                  RETRIEVED
                  <br />
                  AFB / PAGE 14464
                </span>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-linesoft py-4">
            <MetaLine
              items={[
                { k: "原文", v: referencesForHero[0] },
                { k: "校读", v: referencesForHero[1] },
                { k: "条目", v: referencesForHero[2] },
                { k: "参考", v: referencesForHero[3] },
              ]}
            />
            <p className="font-sans text-[0.58rem] tracking-[0.12em] text-faint">
              编者按 · {editorialLine}
            </p>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((set) => (
            <div key={set} className="flex">
              {[
                "I AM THAT I AM",
                "ESSENTIAL DIVINITY",
                "THE GREAT SPIRIT",
                "THE ABSOLUTE",
                "THE ONE",
                "THE ALL",
                "GOD",
                "WORLD OF DARKNESS",
                "TIER 0 · META-ASCENDENT",
              ].map((word) => (
                <span className="marquee-item" key={`${set}-${word}`}>
                  {word}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="container-editorial">
        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex flex-wrap items-center gap-5">
            {readings.map((reading) => (
              <span key={reading.label} className="font-sans text-[0.6rem] tracking-[0.1em] text-faint">
                <span className="mr-2 text-gold">{reading.label}</span>
                {reading.value}
              </span>
            ))}
          </div>
          <span className="font-mono text-[0.56rem] tracking-[0.08em] text-faint">
            {site.subject} / {site.edition}
          </span>
        </div>
      </div>
    </div>
  );
}
