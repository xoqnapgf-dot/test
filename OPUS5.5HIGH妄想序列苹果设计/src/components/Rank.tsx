import { useRef, useState } from "react";
import { Glass } from "../glass/Glass";
import { engine } from "../glass/engine";
import { RANK_LINES } from "../content";
import { SectionHead, useReveal } from "./common";

const BOXES = ["？？？", "二阶基础", "空白之地", "多元盒子", "无限级多元盒子"];

export function Rank() {
  const ref = useReveal<HTMLElement>();
  const [phase, setPhase] = useState<"idle" | "punch" | "broken">("idle");
  const stage = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const punch = () => {
    if (phase !== "idle") return;
    setPhase("punch");
    timers.current.forEach(clearTimeout);
    timers.current = [
      window.setTimeout(() => {
        setPhase("broken");
        const r = stage.current?.querySelector<HTMLElement>("[data-core]")?.getBoundingClientRect();
        if (r) engine.impact = { x: r.left + r.width / 2, y: r.top + r.height / 2, t: performance.now() };
      }, 520),
      window.setTimeout(() => setPhase("idle"), 5200),
    ];
  };

  return (
    <section ref={ref} id="rank" data-scene="4" className="light-zone relative px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHead
          index="04"
          en="System Rank · The Blank Land"
          title={<>体系位格</>}
          sub="当一个世界观可以任意定义自己想要的一切——它就像漫画家的画纸、作家的草稿。可在更高的位格面前，这张纸也不过是一页空白。"
        />

        <div className="grid items-stretch gap-8 lg:grid-cols-[1fr_1.25fr]">
          <Glass className="reveal rounded-[34px] p-7 md:p-9" glass={{ radius: 34, bezel: 24, refraction: 40, frost: 3.2, order: 5, light: true }}>
            <ol className="space-y-5">
              {RANK_LINES.map((l, i) => (
                <li key={l} className="flex gap-4">
                  <span className="t-mono pt-1.5 text-[11px] text-black/40">0{i + 1}</span>
                  <span className="t-serif text-[19px] leading-[1.7] text-black/85 md:text-[21px]">{l}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 h-px bg-black/10" />
            <p className="mt-6 text-[14px] leading-[1.9] text-black/60">
              原文举例：修仙体系的最高等级“鸿蒙至尊无上圣人”（作者自嘲：小白文式命名）定义了一个以多元盒子为基本单元的世界观；多元盒子之上还有一片能任意定义一切的空白之地——而它在高位格体系中只是“二阶基础”。
            </p>
            <p className="mt-4 text-[14px] leading-[1.9] text-black/60">
              按修仙境界折算，刚刚成为超性能娘的 <b className="text-black">N级超性能娘</b> 只相当于筑基期，却可以一拳打爆这样的世界观。
            </p>
          </Glass>

          <div ref={stage} className="reveal relative flex min-h-[460px] flex-col overflow-hidden rounded-[34px] border border-black/10 bg-white/30 p-6 md:p-8">
            <div className="flex items-center justify-between">
              <span className="t-kicker !text-black/45">低位格世界观 · 演示</span>
              <span className="t-mono text-[10px] text-black/35">{phase === "broken" ? "STATUS · 已打爆" : "STATUS · 完整"}</span>
            </div>
            <div className="relative flex flex-1 items-center justify-center py-8">
              <div data-core className="relative flex items-center justify-center" style={{ width: "min(360px, 70vw)", aspectRatio: "1" }}>
                {BOXES.map((b, i) => {
                  const size = 100 - i * 18;
                  const k = BOXES.length - i;
                  const ang = (i * 73) % 360;
                  const broken = phase === "broken";
                  return (
                    <div
                      key={b}
                      className="absolute flex items-start justify-center rounded-[22px] border border-black/25 bg-white/20 pt-2"
                      style={{
                        width: `${size}%`,
                        height: `${size}%`,
                        transform: broken
                          ? `translate(${Math.cos(ang) * 340}px, ${Math.sin(ang) * 260}px) rotate(${(i % 2 ? 1 : -1) * (30 + i * 12)}deg) scale(${0.6 + i * 0.05})`
                          : `rotate(${i * 3 - 6}deg)`,
                        opacity: broken ? 0 : 1,
                        transition: broken ? `transform 1.2s cubic-bezier(.2,.8,.2,1) ${i * 40}ms, opacity 1s ${200 + i * 40}ms` : `transform 1s var(--spring) ${k * 70}ms, opacity .6s ${k * 70}ms`,
                        boxShadow: "0 1px 0 rgba(255,255,255,.7) inset",
                      }}
                    >
                      <span className="t-serif text-[12px] text-black/55 md:text-[13px]">{b}</span>
                    </div>
                  );
                })}
                <div className="t-mono absolute text-[11px] text-black/40" style={{ opacity: phase === "broken" ? 0 : 1, transition: "opacity .4s" }}>
                  ∞ 嵌套
                </div>
              </div>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ opacity: phase === "broken" ? 1 : 0, transition: "opacity .8s .5s" }}>
                <div className="t-serif px-6 text-center text-[24px] leading-snug text-black md:text-[32px]">
                  只有我这套体系
                  <br />
                  才可以对付我这套体系。
                </div>
              </div>
            </div>
            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="relative h-14 w-14 shrink-0"
                  style={{
                    transform: phase === "punch" ? "translate(min(32vw,260px), -190px) scale(.7)" : "none",
                    transition: phase === "punch" ? "transform .5s cubic-bezier(.6,0,.9,.4)" : "transform .9s var(--spring)",
                  }}
                >
                  <Glass className="h-14 w-14 rounded-full" glass={{ radius: 999, bezel: 28, refraction: 30, frost: 0.3, order: 6, light: true, tint: [1, 0.96, 0.98, 0.12], spec: 1.4 }} />
                </div>
                <div>
                  <div className="t-serif text-[16px] text-black">N级超性能娘</div>
                  <div className="text-[12px] text-black/50">高位格体系 · ≈ 筑基期</div>
                </div>
              </div>
              <Glass as="button" interactive onClick={punch} className="h-12 shrink-0 rounded-full px-6 text-[14px] font-medium text-black" glass={{ radius: 999, bezel: 16, refraction: 22, frost: 2.4, order: 7, tint: [1, 0.86, 0.9, 0.5] }}>
                {phase === "idle" ? "一拳" : phase === "punch" ? "……" : "重建中"}
              </Glass>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
