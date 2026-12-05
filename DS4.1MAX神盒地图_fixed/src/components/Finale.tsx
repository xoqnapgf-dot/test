import { useMemo, useState } from "react";
import { ArrowUpRight, Minus, Plus, RotateCcw } from "lucide-react";
import {
  entries,
  images,
  interactiveSteps,
  type WorldEntry,
} from "../data/world";
import { Reveal } from "./Primitives";

const TICKS = 14;

export function Finale({
  onOpenEntry,
  onNavigate,
}: {
  onOpenEntry: (entry: WorldEntry) => void;
  onNavigate: (id: string) => void;
}) {
  const [step, setStep] = useState(0);
  const ending = entries.find((entry) => entry.id === "m02")!;
  const guide = entries.find((entry) => entry.id === "m01")!;
  const question = entries.find((entry) => entry.id === "q01")!;

  const current = useMemo(() => {
    const cycle = Math.floor(step / interactiveSteps.length);
    const base = interactiveSteps[step % interactiveSteps.length];
    if (cycle === 0) return base;
    return {
      kicker: `第 ${cycle + 1} 次重写`,
      title: base.title,
      detail: `${base.detail}（在交互演绎中，这已经是第 ${cycle + 1} 轮重写。）`,
    };
  }, [step]);

  const displayedNumber = String(step + 1).padStart(2, "0");
  const filled = ((step % TICKS) + 1) / TICKS;

  return (
    <section className="finale" id="final" aria-labelledby="finale-title">
      <div className="finale-media" aria-hidden="true">
        <img src={images.throne} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="container-editorial finale-inner">
        <div className="finale-layout">
          <Reveal>
            <div className="eyebrow">THE END THAT REFUSES TO END · 终末之问</div>
            <h2 className="finale-title" id="finale-title">
              <span className="finale-line">你称它为终点，</span>
              <span className="finale-line gold-text-h">它称你为下一层。</span>
            </h2>
            <p className="finale-copy">
              原文最后没有交出一个最高存在，也没有给出一个可以停下的位置。引路人承认自己无法看清全部，甚至承认这趟旅程可能只是一场骗局。
              然而告别并不是结束：下一位引路人、下一条道路、下一次「向上」，都只是换了一个起点。
            </p>
            <div className="finale-quote">
              「{ending.quote}」
              <cite>原文 · 「第二部分」之后 / 关于『神盒世界』的自指</cite>
            </div>
            <div className="finale-actions">
              <button type="button" className="btn" onClick={() => onOpenEntry(guide)}>
                读引路人的告别 <ArrowUpRight size={13} />
              </button>
              <button type="button" className="btn btn-ghost !px-0" onClick={() => onNavigate("atlas")}>
                回到层级地图
              </button>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="depth-machine">
              <span className="depth-glow" aria-hidden="true" />
              <div className="depth-head">
                <h3>无止境推进器</h3>
                <span className="font-latin text-[9px] tracking-[0.18em] text-[rgba(200,169,110,0.55)]">
                  INTERACTIVE FICTION
                </span>
              </div>
              <div className="depth-readout" aria-live="polite">
                <span className="number">{displayedNumber}</span>
                <span className="unit">
                  已推开的门
                  <br />
                  DOORS OPENED
                </span>
              </div>
              <div className="depth-ticks" aria-hidden="true">
                {Array.from({ length: TICKS }, (_, index) => (
                  <span
                    key={index}
                    className="depth-tick"
                    style={{
                      opacity: (index + 0.5) / TICKS <= filled ? 1 : 0.35,
                      background:
                        (index + 0.5) / TICKS <= filled
                          ? "rgba(200,169,110,0.78)"
                          : "rgba(200,169,110,0.18)",
                    }}
                  />
                ))}
              </div>
              <div
                className="depth-state"
                style={{ animation: "fade-in 0.35s ease both" }}
                key={step}
              >
                <div className="mb-2 text-[9px] tracking-[0.18em] text-[rgba(134,194,179,0.65)]">
                  {current.kicker}
                </div>
                <h4>{current.title}</h4>
                <p>{current.detail}</p>
              </div>
              <button type="button" className="depth-btn" onClick={() => setStep((value) => value + 1)}>
                <span>推开下一道门</span>
                <Plus size={14} />
              </button>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="depth-note">
                  结构演绎，非原文数值。
                  <br />
                  它刻意没有「最终一步」。
                </span>
                <button
                  type="button"
                  className="btn btn-ghost !min-h-8 !px-1.5"
                  onClick={() => setStep(0)}
                  aria-label="重置推进器"
                >
                  <RotateCcw size={12} />
                  <Minus size={10} />
                </button>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap justify-between gap-2 text-[9px] leading-[1.8] tracking-[0.06em] text-[rgba(202,195,178,0.45)]">
              <span>按一次，新的底层出现一次。</span>
              <button
                type="button"
                className="border-b border-[rgba(200,169,110,0.25)] pb-0.5 text-[rgba(200,169,110,0.65)] transition hover:text-[#ecdcb4]"
                onClick={() => onOpenEntry(question)}
              >
                读「？」的档案
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
