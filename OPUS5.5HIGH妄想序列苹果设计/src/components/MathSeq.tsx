import { useRef } from "react";
import { Glass } from "../glass/Glass";
import { MATH_ITEMS, SHANG_SHU } from "../content";
import { SectionHead, Tag, useReveal } from "./common";
import { IMG } from "../assets";

export function MathSeq() {
  const ref = useReveal<HTMLElement>();
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, x: 0, s: 0, moved: false });

  const scrollBy = (dir: number) => {
    const r = rail.current;
    if (!r) return;
    r.scrollBy({ left: dir * Math.min(r.clientWidth * 0.8, 760), behavior: "smooth" });
  };

  return (
    <section ref={ref} id="math" data-scene="5" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SectionHead
          index="05"
          en="The Sequence of All Things"
          title={<>万物序列 · 数学阶层</>}
          sub={<>“0 到 1 有多大？这一距离在 0 的‘尺度’与‘视角’上是不可名状的。”——《万物序列》从中国古代的上数出发，经大数、序数、大基数，一路走进纯粹的设定。下列条目中，<b className="text-white">真实数学</b>已与维基百科及 Googology Wiki 交叉核对。</>}
        />

        <Glass className="reveal rounded-[34px] p-6 md:p-9" glass={{ radius: 34, bezel: 24, refraction: 42, frost: 3.4, order: 5 }}>
          <div className="grid gap-8 xl:grid-cols-[1.55fr_1fr]">
          <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="t-kicker">1.1 · 上数 · 数穷则变</div>
              <div className="t-serif mt-2 text-[24px] md:text-[30px]">万万曰亿，亿亿曰兆，兆兆曰京</div>
            </div>
            <div className="text-[12px] text-white/45">出自《数术记遗》· 纵轴为指数的对数</div>
          </div>
          <div className="no-scrollbar edge-fade-r mt-8 overflow-x-auto md:overflow-visible md:[-webkit-mask-image:none] md:[mask-image:none]">
            <div className="grid min-w-[540px] grid-cols-10 items-end gap-2 md:min-w-0 md:gap-3" style={{ height: 210 }}>
              {SHANG_SHU.map((s, i) => (
                <div key={s.name} className="group flex h-full flex-col items-center justify-end gap-2">
                  <span className="t-mono whitespace-nowrap text-[10px] text-white/50 transition-colors group-hover:text-white md:text-[11px]">
                    10<sup>{s.exp}</sup>
                  </span>
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-indigo-500/30 via-sky-300/60 to-white/90 transition-all duration-500 group-hover:to-white"
                    style={{ height: `${((i + 1) / SHANG_SHU.length) * 70 + 6}%`, boxShadow: "0 0 24px rgba(140,180,255,.25)" }}
                  />
                  <span className="t-serif text-[17px] md:text-[20px]">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-6 text-[12.5px] leading-relaxed text-white/45">每一级都是前一级的平方：载 = 10⁴⁰⁹。（另有“下数”十进、“中数”万万进等体系，数值完全不同；此处取原文所用的上数。）<span className="md:hidden">图表可左右滑动。</span></p>
          </div>
          <div className="relative hidden overflow-hidden rounded-[24px] xl:block">
            <img src={IMG["math-board"].full} alt="算筹与算盘悬浮于深蓝星云之中，如金色星座" className="img-fade h-full w-full object-cover" onLoad={(e) => e.currentTarget.classList.add("img-in")} />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-4">
              <div className="t-kicker !text-white/60">《数术记遗》</div>
              <div className="t-serif mt-1 text-[15px]">黄帝为法，数有十等</div>
            </div>
          </div>
          </div>
        </Glass>

        <div className="mt-16 flex items-end justify-between gap-4">
          <div>
            <div className="t-kicker">From ω to Σᵀ</div>
            <div className="t-serif mt-2 text-[26px] md:text-[34px]">向右，越过数学的边界</div>
          </div>
          <div className="flex gap-2">
            {[-1, 1].map((d) => (
              <Glass key={d} as="button" interactive onClick={() => scrollBy(d)} aria-label={d < 0 ? "向左" : "向右"} className="flex h-12 w-12 items-center justify-center rounded-full" glass={{ radius: 999, bezel: 18, refraction: 24, frost: 2.6, order: 6 }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ transform: d < 0 ? "scaleX(-1)" : "none" }}>
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Glass>
            ))}
          </div>
        </div>
      </div>

      <div
        ref={rail}
        tabIndex={0}
        role="region"
        aria-label="数学阶层卡片，可左右滚动"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); scrollBy(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); scrollBy(-1); }
        }}
        className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-10 pt-4 md:gap-5 md:px-[max(40px,calc(50vw-600px))]"
        style={{ cursor: "grab", overscrollBehaviorX: "contain" }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { on: true, x: e.clientX, s: rail.current!.scrollLeft, moved: false };
          rail.current!.style.scrollSnapType = "none";
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.on) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) d.moved = true;
          rail.current!.scrollLeft = d.s - dx;
        }}
        onPointerUp={() => {
          drag.current.on = false;
          if (rail.current) rail.current.style.scrollSnapType = "";
        }}
        onPointerLeave={() => {
          drag.current.on = false;
          if (rail.current) rail.current.style.scrollSnapType = "";
        }}
      >
        {MATH_ITEMS.map((m, i) => (
          <Glass
            key={m.name}
            className="flex w-[280px] shrink-0 snap-start flex-col rounded-[30px] p-6 md:w-[320px]"
            glass={{ radius: 30, bezel: 22, refraction: 38, frost: 3.4, order: 8, tint: m.tag === "fiction" ? [0.12, 0.04, 0.16, 0.26] : [0.03, 0.06, 0.1, 0.24] }}
          >
            <div className="flex items-center justify-between">
              <span className="t-mono text-[11px] text-white/40">{String(i + 1).padStart(2, "0")}</span>
              <Tag kind={m.tag} />
            </div>
            <div className="t-display mt-6 min-h-[64px] break-words text-[30px] leading-tight text-white md:text-[34px]">{m.sym}</div>
            <div className="t-serif mt-3 text-[19px]">{m.name}</div>
            <p className="mt-3 flex-1 text-[13.5px] leading-[1.8] text-white/65">{m.body}</p>
            {m.note && <p className="mt-4 rounded-2xl bg-amber-200/10 p-3 text-[12px] leading-relaxed text-amber-100/80">⚠ {m.note}</p>}
          </Glass>
        ))}
        <div className="w-4 shrink-0" />
      </div>
    </section>
  );
}
