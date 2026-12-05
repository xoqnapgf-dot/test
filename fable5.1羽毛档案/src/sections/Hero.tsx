import { useEffect, useState } from "react";
import { Stamp } from "../components/ui";
import { META } from "../data/archive";
import { dockProgress, heroRect } from "../gl/FeatherScene";
import { useLux } from "../store/lux";

function useCellFrame() {
  const [f, setF] = useState({ x: 0, y: 0, w: 0, h: 0, p: 0 });
  useEffect(() => {
    const upd = () => {
      const r = heroRect(window.innerWidth, window.innerHeight);
      setF({ ...r, p: dockProgress() });
    };
    upd();
    window.addEventListener("resize", upd);
    window.addEventListener("scroll", upd, { passive: true });
    return () => {
      window.removeEventListener("resize", upd);
      window.removeEventListener("scroll", upd);
    };
  }, []);
  return f;
}

export default function Hero() {
  const f = useCellFrame();
  const s = useLux();
  const frameOpacity = Math.max(0, 1 - f.p * 2.2);

  return (
    <section id="hero" className="relative min-h-[100svh] md:min-h-screen">
      {/* containment cell frame (DOM) — the WebGL layer renders the specimen inside */}
      <div
        className="fixed pointer-events-none z-[47]"
        style={{ left: f.x, top: f.y, width: f.w, height: f.h, opacity: frameOpacity, transition: "opacity .1s linear" }}
        aria-hidden="true"
      >
        <div className="absolute -inset-[6px] border border-white/20" />
        <div className="absolute -inset-[6px] corner" />
        <div className="absolute -top-8 left-0 eyebrow !text-[10px] whitespace-nowrap">收容单元 09-C · 反向暗室</div>
        <div className="absolute -top-8 right-0 mono num text-[10px] tracking-[.2em] text-ink-dim whitespace-nowrap">
          {s.phase === "nominal" ? (s.warn > 0 ? "照度不足" : "惰性状态") : "激活态"}
        </div>
        <div className="absolute -bottom-9 left-0 flex items-center gap-3">
          <span className="block w-[64px] h-px bg-white/60 relative">
            <span className="absolute left-0 -top-1 w-px h-2 bg-white/60" />
            <span className="absolute right-0 -top-1 w-px h-2 bg-white/60" />
          </span>
          <span className="mono text-[10px] tracking-[.2em] text-ink-dim">10 cm</span>
        </div>
        <div className="absolute -bottom-9 right-0 mono text-[10px] tracking-[.2em] text-ink-dim hidden sm:block">样本 · 羽状物 · ≈45 cm</div>
        {/* lamp indicators */}
        <div className="absolute -left-5 inset-y-0 flex flex-col justify-around">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="block w-[3px] h-5 bg-white transition-opacity" style={{ opacity: 0.15 + s.lit * 0.85 }} />
          ))}
        </div>
        <div className="absolute -right-5 inset-y-0 flex flex-col justify-around">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="block w-[3px] h-5 bg-white transition-opacity" style={{ opacity: 0.15 + s.lit * 0.85 }} />
          ))}
        </div>
      </div>

      <div className="relative z-[48] mx-auto max-w-[1500px] px-6 md:px-14 xl:px-24 pt-[62svh] md:pt-0 md:min-h-screen md:flex md:items-center">
        <div className="md:w-[50%] pb-24 md:pb-0">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="mono text-[11px] tracking-[.25em] text-white">{META.id}</span>
            <span className="text-ink-faint">/</span>
            <span className="eyebrow">{META.dept}</span>
          </div>
          <h1 className="doc-title whitespace-nowrap text-[clamp(3rem,7vw,7.4rem)] leading-[1.02] text-white">
            晨星<span className="text-ink-dim">残片</span>
          </h1>
          <div className="mono text-[clamp(11px,1.2vw,14px)] tracking-[.42em] text-ink-dim mt-3">{META.codenameEn}</div>

          <p className="serif mt-8 md:mt-10 max-w-[34rem] text-[15px] md:text-[17px] leading-[1.9] text-ink">
            单体生物样本（羽状物）。1944 年 11 月自法国阿登地区回收，现封存于内华达州内利斯空军基地地下实验室。项目本身不发光、不产热——它燃烧的是<span className="text-white">黑暗</span>本身。
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Stamp big>Top Secret</Stamp>
            <Stamp>阅后即焚</Stamp>
            <span className="mono text-[11px] tracking-[.2em] text-ink-dim border hairline px-3 py-2">状态 · {META.status}</span>
          </div>

          <div className="mt-12 md:mt-16 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 max-w-[34rem]">
            <span className="mono text-[11px] tracking-[.2em] text-amber pt-[3px]">操作</span>
            <p className="text-[13px] leading-relaxed text-ink-dim">
              <span className="hidden md:inline">屏幕右侧</span>
              <span className="md:hidden">屏幕底部</span>
              的照度调节器直接控制收容单元照明。协议要求维持 <span className="text-white num">≥ 80,000 lx</span>。
              <span className="text-seal"> 严禁低于 10 lx。</span>
              若违反——你将亲眼看到“逆向燃烧”。
            </p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 md:left-14 xl:left-[246px] z-[48] hidden md:flex flex-col items-center gap-2 scroll-cue">
        <span className="eyebrow !text-[9px]">阅读档案</span>
        <span className="block w-px h-8 bg-gradient-to-b from-white/60 to-transparent" />
      </div>
    </section>
  );
}
