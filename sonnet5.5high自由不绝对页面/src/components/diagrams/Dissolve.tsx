import { useState } from "react";
import Infog, { ArrowDown, ArrowUp } from "./Infog";

export default function Dissolve() {
  const [a, setA] = useState(false); // 构念 → 否定 → 物理
  const [b, setB] = useState(false); // 物理 → 否定 → 构念
  const both = a && b;

  const msg = both
    ? "这种逻辑的双向瓦解如果得不到解决，整个“社会”的存在基础就会彻底消失。"
    : a
      ? "一件在物理上切实发生的行为，被凭空构建的“权利观念”或“法定规则”所全盘否定。——那么反过来……"
      : b
        ? "一切契约、权利与法律，被直接暴力的物理行为所无情否定。——那么反过来……"
        : "点按左右两个方向，让两种“否定”各自成立。";

  const arrowBtn = (on: boolean) =>
    "flex min-h-[3.4rem] min-w-0 flex-col items-center justify-center gap-0.5 border-2 px-2 py-2 text-center transition-all duration-300 " +
    (on ? "border-accent bg-accent text-[var(--accent-ink)]" : "border-rule hover:border-accent");

  return (
    <Infog
      tag="肆"
      title="逻辑的双向瓦解"
      lead="如果“构念”可以否定“物理”，那么“物理”也同样可以否定“构念”。"
      src="如果一件在物理上切实发生的行为，可以在社会运行中直接被某种凭空构建的“权利观念”或“法定规则”所全盘否定，那么反过来，一切契约、权利与法律也同样可以在物理上被直接暴力的物理行为所无情否定。"
    >
      <div className="mx-auto max-w-[34rem]">
        <div className="border-2 border-dashed border-steel px-4 py-3 text-center">
          <p className="m-0 text-[0.68rem] font-semibold tracking-[0.3em] text-steel">抽象 · 构念</p>
          <p className="m-0 text-[1.02rem] font-semibold leading-snug">“权利观念” · “法定规则”</p>
        </div>

        <div className="my-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
          <button type="button" aria-pressed={a} onClick={() => setA(!a)} className={arrowBtn(a)}>
            <ArrowDown size={20} />
            <span className="text-[0.9rem] font-semibold">全盘否定</span>
          </button>

          {/* 社会 */}
          <div className="relative grid h-[5.2rem] w-[5.2rem] place-items-center" style={{ animation: both ? "shake .5s ease 2" : "none" }}>
            <span
              className="absolute inset-0 rounded-full border-2 transition-all duration-700"
              style={{
                borderColor: both ? "var(--faint)" : "var(--ink)",
                borderStyle: both ? "dashed" : "solid",
                opacity: both ? 0.4 : 1,
                transform: both ? "scale(1.15)" : "scale(1)",
              }}
            />
            <span
              className="text-[1.5rem] transition-all duration-700"
              style={{ fontFamily: "var(--font-brush)", opacity: both ? 0.25 : 1, letterSpacing: "0.04em" }}
            >
              社会
            </span>
            <svg viewBox="0 0 80 80" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <path
                d="M40 2 36 18 46 28 33 40 44 52 36 64 42 78"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="130"
                strokeDashoffset={both ? 0 : 130}
                style={{ transition: "stroke-dashoffset .9s ease" }}
              />
            </svg>
          </div>

          <button type="button" aria-pressed={b} onClick={() => setB(!b)} className={arrowBtn(b)}>
            <ArrowUp size={20} />
            <span className="text-[0.9rem] font-semibold">无情否定</span>
          </button>
        </div>

        <div className="border-2 border-ink bg-ink px-4 py-3 text-center text-paper">
          <p className="m-0 text-[0.68rem] font-semibold tracking-[0.3em] opacity-70">实 · 物理</p>
          <p className="m-0 text-[1.02rem] font-semibold leading-snug">切实发生的物理行为</p>
        </div>

        <p
          className={"mb-0 mt-5 min-h-[4.6rem] border-l-2 pl-4 text-[0.98rem] leading-[1.85] transition-colors " + (both ? "border-accent text-ink" : "border-rule text-muted")}
          aria-live="polite"
        >
          {msg}
        </p>
      </div>
    </Infog>
  );
}
