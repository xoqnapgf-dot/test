import type { ReactNode } from "react";
import { useReveal } from "../hooks/useScroll";
import { sfxBeep } from "../lib/audio";

function Redact({ children, w }: { children: ReactNode; w?: string }) {
  return (
    <span className="redacted px-1" style={{ minWidth: w }} title="权限不足 — 悬停以临时解密">
      {children}
    </span>
  );
}

function Stamp({ text, sub, rotate = -12, color = "#8d1f14" }: { text: string; sub?: string; rotate?: number; color?: string }) {
  return (
    <div
      className="pointer-events-none select-none px-4 py-2 text-center"
      style={{
        transform: `rotate(${rotate}deg)`,
        border: `3px double ${color}`,
        color,
        opacity: 0.78,
        boxShadow: `inset 0 0 22px ${color}22`,
        mixBlendMode: "screen",
      }}
    >
      <div className="font-stamp text-xl leading-none tracking-[0.2em] sm:text-2xl">{text}</div>
      {sub && <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.3em] opacity-80">{sub}</div>}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-l-2 border-ash-600 pl-4">
      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.35em] text-blood-bright">{label}</div>
      <div className="space-y-3 text-[13.5px] leading-[1.95] text-ash-100/90 sm:text-[15px]">{children}</div>
    </div>
  );
}

const RATINGS = [
  { k: "致命性", v: 0.95 },
  { k: "收容难度", v: 0.55 },
  { k: "认知危害", v: 0.2 },
  { k: "移动速度", v: 0.88 },
  { k: "可交涉性", v: 0.02 },
];

function Ratings() {
  const { ref, seen } = useReveal<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className="space-y-3">
      {RATINGS.map((r, i) => (
        <div key={r.k}>
          <div className="mb-1 flex justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-ash-400">
            <span>{r.k}</span>
            <span className="tabular-nums text-ash-200">{Math.round(r.v * 100)}</span>
          </div>
          <div className="h-[6px] w-full bg-ash-800">
            <div
              className="h-full bg-gradient-to-r from-blood to-blood-bright transition-[width] duration-[1400ms] ease-out"
              style={{ width: seen ? `${r.v * 100}%` : "0%", transitionDelay: `${i * 130}ms` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const SPECS = [
  ["材质", "混凝土 · 螺纹钢筋"],
  ["表面", "Krylon 品牌喷漆"],
  ["身高", "2.0 米"],
  ["质量", "468 千克"],
  ["移动速度", "> 6 m / 0.1s"],
  ["收容日期", "1993-██-██"],
];

export default function Dossier() {
  const { ref, seen } = useReveal<HTMLElement>(0.12);

  return (
    <section
      id="file"
      ref={ref}
      className="relative border-y border-ash-700 bg-ash-900 py-24 sm:py-32"
    >
      <div className="hatch pointer-events-none absolute inset-x-0 top-0 h-2 opacity-70" />
      <div
        className={`mx-auto max-w-6xl px-5 transition-all duration-1000 sm:px-8 ${
          seen ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        {/* 页眉 */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-ash-600 pb-6">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.5em] text-ash-400">
              document · scp-173 · rev. 14
            </div>
            <h2 className="mt-2 font-sans text-4xl font-black tracking-tight text-ash-50 sm:text-6xl">
              项目档案
            </h2>
          </div>
          <div className="flex gap-3">
            <Stamp text="EUCLID" sub="object class" />
            <Stamp text="ACCESS 3" sub="clearance" rotate={8} color="#c9a227" />
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          {/* 正文 */}
          <article className="paper space-y-9 border border-ash-700 p-6 sm:p-9">
            <Field label="项目编号 / item #">
              <p className="font-mono text-2xl tracking-[0.2em] text-ash-50">SCP-173</p>
            </Field>

            <Field label="项目等级 / object class">
              <p>
                <span className="mr-3 inline-block border border-amber-term/60 px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.3em] text-amber-term">
                  Euclid
                </span>
                行为不可完全预测，但在既定程序下可被稳定收容。
              </p>
            </Field>

            <Field label="特殊收容程序 / special containment procedures">
              <p>
                项目 SCP-173 应于任何时间被收容于一上锁的收容间内。若人员必须进入 SCP-173 的收容间，
                则必须有<strong className="text-ash-50"> 不少于三名人员 </strong>同时在场，且收容间之门须在其后
                重新锁闭。在任何时刻，必须至少有两人以直接视线与 SCP-173 保持不间断的视觉接触，
                直至全员撤出并重新锁闭收容间为止。
              </p>
              <p>
                收容间内每 <Redact>██</Redact> 日需清理一次。清理期间，人员须注意地面上积聚之
                <span className="text-blood-bright"> 红棕色物质</span>。该物质经化验为血与粪便之混合物，
                来源不明。清理人员须在 <Redact>██</Redact> 分钟内完成作业。
              </p>
            </Field>

            <Field label="描述 / description">
              <p>
                于 1993 年移交本基金会。来源：<Redact>██████████</Redact>。项目由混凝土与螺纹钢筋构成，
                其上残留有 Krylon 品牌喷漆之痕迹。SCP-173 具有生命活性并极端敌对。
              </p>
              <p>
                项目<strong className="text-ash-50">无法在直接视线内移动</strong>。与 SCP-173
                的视线接触必须在任何时刻维持。进入收容间之人员被告知，在眨眼之前须互相提醒。
                据报告，项目以扭断颈部为攻击手段；若攻击失败，则可能对目标施以窒息。
              </p>
              <p>
                项目在无法移动时会发出类似<span className="italic text-ash-200">石材摩擦</span>之声响。
                此现象之成因与意图<Redact>尚不明确</Redact>。
              </p>
            </Field>

            <div className="border border-blood/40 bg-blood/[0.07] p-5">
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.35em] text-blood-bright">
                ⚠ 安全须知 / safety notice
              </div>
              <p className="font-mono text-[12.5px] leading-relaxed text-ash-200">
                自 1993 年至本修订版止，与 SCP-173 相关之人员死亡事件共计{" "}
                <span className="text-blood-bright">██</span> 起。全部死因均为
                <span className="text-blood-bright"> 颅底颈椎断裂</span>。
                所有事件之共同前置条件为：视线中断。
              </p>
            </div>
          </article>

          {/* 侧栏 */}
          <aside className="space-y-8">
            <div className="border border-ash-700 bg-ash-800/60 p-6">
              <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.35em] text-ash-400">
                物理参数
              </div>
              <dl className="space-y-3">
                {SPECS.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-dashed border-ash-700 pb-2">
                    <dt className="font-mono text-[11px] uppercase tracking-widest text-ash-400">{k}</dt>
                    <dd className="text-right font-mono text-[12.5px] text-ash-100">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="border border-ash-700 bg-ash-800/60 p-6">
              <div className="mb-5 font-mono text-[10px] uppercase tracking-[0.35em] text-ash-400">
                威胁评估矩阵
              </div>
              <Ratings />
            </div>

            <button
              onClick={() => {
                sfxBeep(660, 0.06, 0.08);
                document.getElementById("sim")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="hatch group w-full border border-blood/60 px-5 py-5 text-left transition hover:bg-blood/10"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.35em] text-blood-bright">
                training module
              </div>
              <div className="mt-2 font-sans text-xl font-bold text-ash-50">视线维持训练 →</div>
              <div className="mt-1 font-mono text-[11px] text-ash-400">
                D 级人员岗前必修 · 存活率 <span className="text-blood-bright">32%</span>
              </div>
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
