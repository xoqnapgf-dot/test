import { useEffect, useState } from "react";
import { identity } from "@/content/character";
import { useReducedMotion } from "@/hooks/useActive";
import { PoemVertical } from "./Poem";
import { cn } from "@/utils/cn";

export function Hero() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "on" | "done">("idle");

  useEffect(() => {
    if (reduced) {
      setPhase("done");
      return;
    }
    const t1 = window.setTimeout(() => setPhase("on"), 250);
    const t2 = window.setTimeout(() => setPhase("done"), 250 + 3800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reduced]);

  return (
    <section id="shou" data-section="shou" className="relative overflow-hidden">
      <div className="cords" aria-hidden />
      <div className="relative grid min-h-[92svh] grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
        {/* 文字 */}
        <div className="order-2 flex flex-col justify-end px-5 pb-14 pt-10 sm:px-8 md:px-12 lg:order-1 lg:pb-20 lg:pt-28">
          <p className="small-caps-label mb-6">角色设定集 · 白身录</p>

          <h1
            className={cn(
              "scrape-anim hero-name display relative m-0 leading-none",
              phase === "on" && "is-on",
              phase === "done" && "is-done",
              reduced && "no-motion"
            )}
            aria-label="阚予（原籍名阚承祧，已削）"
          >
            <span aria-hidden className="inline-block">
              阚
            </span>
            <span aria-hidden className="relative inline-block">
              <span className="scrape-target inline-block">承祧</span>
              <span className="scrape-blade" />
            </span>
            <span aria-hidden className="scrape-new inline-block text-ink">
              予
            </span>
          </h1>

          <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="display text-[1.1rem] tracking-[0.25em] text-ink-2">{identity.pinyin}</span>
            <span className="text-[0.9rem] tracking-[0.3em] text-ink-3">无籍 · 无冠 · 无借 · 一命</span>
          </div>

          <p className="mt-8 max-w-[32rem] text-[1.15rem] leading-[1.9] md:text-[1.25rem]">{identity.oneLine}</p>

          <p className="mt-10 max-w-[34rem] text-[0.95rem] leading-[1.9] text-ink-2">
            承祧是家里给的名：承先人之祧。他二十八岁那夜把它削了，给自己留了一个字——予，古时只有一个人能这么自称。他把这个字给了每一颗会疼的脑子。
          </p>
        </div>

        {/* 图 + 诗 */}
        <div className="relative order-1 min-h-[52svh] lg:order-2 lg:min-h-0">
          <img
            src="./images/hero.jpg"
            alt="背着一束高过头顶的竹简的人，走在干裂的平原上；天上布满淡金的细线，只有一处空白，那里在下雨"
            className="absolute inset-0 h-full w-full object-cover object-[62%_40%]"
            width={1248}
            height={832}
            fetchPriority="high"
          />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(232,224,205,0.15) 0%, rgba(232,224,205,0) 35%, rgba(232,224,205,0.1) 70%, rgba(232,224,205,1) 100%)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 hidden lg:block"
            style={{
              background: "linear-gradient(90deg, rgba(232,224,205,1) 0%, rgba(232,224,205,0) 22%)",
            }}
          />
          <div className="absolute bottom-6 right-5 sm:right-8 md:right-12 lg:bottom-16">
            <div className="bg-paper/80 px-4 py-5 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-[2px]">
              <PoemVertical />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
