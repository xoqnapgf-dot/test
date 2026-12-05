import { useState } from "react";
import Infog, { ArrowDown } from "./Infog";

const LAYERS = [
  {
    id: 0,
    tag: "抽象 · 虚",
    name: "法律 · 道德 · 伦理观念",
    note: "后天抽象构念",
    quote:
      "法律、道德和伦理观念，本质上并非物理世界天然存在的实体，而是基于统治阶级的需要、特定群体的偏好以及人类整体在理性互动中妥协产出的后天抽象构念。",
  },
  {
    id: 1,
    tag: "中介 · 实体化",
    name: "警察 · 法院 · 监狱",
    note: "切实的物理执行实体",
    quote: "为了让这些非切实的抽象概念干预真实的物理世界，人类不得不创造出警察、法院、监狱等切实的物理执行实体。",
  },
  {
    id: 2,
    tag: "现实 · 实",
    name: "真实的物理事件 · 人类整体",
    note: "被嫁接的一方",
    quote:
      "这相当于人类用一套抽象的、主观的规则，强行嫁接在真实的物理事件与人类整体之上，直接否定了作为客观规律存在的人类最初的绝对自由。",
  },
];

export default function Layers() {
  const [open, setOpen] = useState(0);

  return (
    <Infog tag="贰" title="抽象之物，如何压在真实之上" lead="三层结构，自上而下。点按每一层，读取对应的原文。">
      <div className="mx-auto max-w-[34rem]">
        {LAYERS.map((l, i) => {
          const on = open === l.id;
          const style =
            i === 0
              ? { borderStyle: "dashed" as const, background: "transparent" }
              : i === 1
                ? { borderStyle: "solid" as const, background: "var(--accent-soft)" }
                : { borderStyle: "solid" as const, background: "var(--ink)", color: "var(--paper)" };
          return (
            <div key={l.id}>
              <div
                className={"border-2 transition-all duration-500 " + (on ? "border-accent" : "border-rule")}
                style={{ ...style, boxShadow: on ? "0 0 0 4px var(--accent-soft)" : "none" }}
              >
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setOpen(l.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left"
                  style={{ color: "inherit" }}
                >
                  <span className="min-w-0">
                    <span className="block text-[0.68rem] font-semibold tracking-[0.25em] opacity-70">{l.tag}</span>
                    <span className="mt-0.5 block text-[1.12rem] font-semibold leading-snug">{l.name}</span>
                    <span className="block text-[0.82rem] opacity-70">{l.note}</span>
                  </span>
                  <span
                    className="flex-none text-[1.2rem] transition-transform duration-500"
                    style={{ transform: on ? "rotate(45deg)" : "none" }}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                <div
                  className="grid transition-[grid-template-rows] duration-500 ease-out"
                  style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <p className="m-0 border-t border-current/20 px-4 pb-4 pt-3 text-[0.94rem] leading-[1.85] opacity-90">{l.quote}</p>
                  </div>
                </div>
              </div>
              {i < LAYERS.length - 1 && (
                <div className="flex items-center justify-center gap-3 py-2 text-accent">
                  <ArrowDown size={20} />
                  <span className="text-[0.74rem] font-semibold tracking-[0.3em]">{i === 0 ? "需要实体来执行" : "强行嫁接"}</span>
                  <ArrowDown size={20} />
                </div>
              )}
            </div>
          );
        })}
        <p className="m-0 mt-5 text-center text-[0.84rem] tracking-[0.12em] text-muted">结果：直接否定了人类最初的绝对自由</p>
      </div>
    </Infog>
  );
}
