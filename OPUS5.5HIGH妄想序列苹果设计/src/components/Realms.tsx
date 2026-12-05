import { useEffect, useRef, useState } from "react";
import { Glass, Spring, useFrame } from "../glass/Glass";
import { engine } from "../glass/engine";
import { BRANCHES, ETERNAL_SYSTEM, LUO_SYSTEM, SELF_CONTROL, TIME_THIEF, type RealmSystem } from "../content";
import { SectionHead, cnum, useReveal } from "./common";

const TABS = ["洛晨曦专用", "永恒者", "十大分支", "洛晨曦所创"];

export function Realms() {
  const ref = useReveal<HTMLElement>();
  const [tab, setTab] = useState(0);
  const [sel, setSel] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const lens = useRef<HTMLDivElement>(null);
  const lx = useRef(new Spring(0, 220, 24));
  const lw = useRef(new Spring(80, 220, 24));
  const inView = useRef(false);

  useFrame((f) => {
    const b = btns.current[tab];
    const l = lens.current;
    if (b && l) {
      lx.current.target = b.offsetLeft;
      lw.current.target = b.offsetWidth;
      const x = lx.current.step(f.dt);
      const w = lw.current.step(f.dt);
      const st = Math.min(24, Math.abs(lx.current.v) * 0.03);
      l.style.transform = `translateX(${x - st / 2}px) scaleY(${1 - st / 140})`;
      l.style.width = `${w + st}px`;
    }
    const near = Math.abs(f.scene - 2) < 0.6;
    if (near !== inView.current) inView.current = near;
    engine.focus = near && tab < 2 ? sel : -1;
  });

  useEffect(() => setSel(0), [tab]);

  return (
    <section ref={ref} id="realms" data-scene="2" className="relative mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
      <SectionHead
        index="02"
        en="Realms · Six Levels Each"
        title={<>境界 · 六级一境</>}
        sub="从“短命种”到“第一存在”。每个境界六级；十大分支体系的一至六级，皆对应超凡者一到六级，最终殊途同归。"
      />

      <div className="reveal mb-8 flex justify-start overflow-x-auto no-scrollbar">
        <Glass className="relative flex shrink-0 items-center rounded-full p-1.5" glass={{ radius: 999, bezel: 14, refraction: 22, frost: 3, order: 6 }}>
          <div ref={lens} className="absolute left-0 top-1.5 bottom-1.5 rounded-full bg-white/[0.9] shadow-[0_6px_20px_rgba(0,0,0,.25)]" style={{ width: 80 }} />
          {TABS.map((t, i) => (
            <button
              key={t}
              ref={(el) => {
                btns.current[i] = el;
              }}
              onClick={() => setTab(i)}
              className={`relative z-10 h-10 whitespace-nowrap rounded-full px-4 text-[13.5px] font-medium transition-colors duration-500 md:px-5 ${tab === i ? "text-black" : "text-white/70 hover:text-white"}`}
            >
              {t}
            </button>
          ))}
        </Glass>
      </div>

      <div key={tab} className="animate-[panelin_.8s_cubic-bezier(.22,1,.36,1)]">
        {tab === 0 && <SystemView sys={LUO_SYSTEM} sel={sel} setSel={setSel} />}
        {tab === 1 && <SystemView sys={ETERNAL_SYSTEM} sel={sel} setSel={setSel} />}
        {tab === 2 && <BranchMatrix />}
        {tab === 3 && <Created />}
      </div>
    </section>
  );
}

function SystemView({ sys, sel, setSel }: { sys: RealmSystem; sel: number; setSel: (n: number) => void }) {
  const r = sys.realms[sel];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <Glass className="rounded-[32px] p-3" glass={{ radius: 32, bezel: 22, refraction: 40, frost: 3.4, order: 7 }}>
        <div className="flex items-center justify-between px-3 pb-2 pt-2">
          <div className="t-serif text-[18px]">{sys.name}</div>
          <div className="t-mono text-[10px] text-white/40">8 × 6 = 48 LV</div>
        </div>
        <ol className="flex flex-col-reverse">
          {sys.realms.map((x, i) => (
            <li key={x.name}>
              <button
                onClick={() => setSel(i)}
                onMouseEnter={() => setSel(i)}
                className={`group flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left transition-all duration-500 ${sel === i ? "bg-white/[0.12]" : "hover:bg-white/[0.05]"}`}
              >
                <span className="t-mono w-7 text-[11px] text-white/40">{String(i + 1).padStart(2, "0")}</span>
                <span className={`t-serif flex-1 text-[18px] transition-colors md:text-[20px] ${sel === i ? "text-white" : "text-white/70"}`}>{x.name}</span>
                <span className="flex gap-1">
                  {Array.from({ length: 6 }).map((_, k) => (
                    <span
                      key={k}
                      className="h-1.5 w-1.5 rounded-full transition-all duration-500"
                      style={{
                        background: sel === i ? `hsl(${210 + k * 12} 100% ${70 + k * 3}%)` : "rgba(255,255,255,.18)",
                        boxShadow: sel === i ? `0 0 8px hsl(${210 + k * 12} 100% 70%)` : "none",
                        transitionDelay: `${k * 40}ms`,
                      }}
                    />
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </Glass>

      <div className="flex flex-col justify-between gap-6 lg:py-4 lg:pl-4">
        <div key={r.name} className="animate-[panelin_.7s_cubic-bezier(.22,1,.36,1)]">
          <div className="t-kicker">第{cnum[sel + 1]}境 · 第 {sel * 6 + 1}–{sel * 6 + 6} 级</div>
          <div className="t-serif mt-4 text-[56px] font-semibold leading-none md:text-[88px]">{r.name}</div>
          <div className="mt-8 grid grid-cols-6 gap-2">
            {Array.from({ length: 6 }).map((_, k) => (
              <div key={k} className="rounded-2xl border border-white/10 px-2 py-3 text-center">
                <div className="t-serif text-[15px]">{cnum[k + 1]}级</div>
                <div className="t-mono mt-1 text-[10px] text-white/40">LV {sel * 6 + k + 1}</div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[15px] leading-[1.9] text-white/70">{r.note ?? "原文仅给出境界之名与“每个境界六级”的结构，未作进一步描述。"}</p>
        </div>
        <p className="border-t border-white/10 pt-5 text-[13px] leading-relaxed text-white/45">{sys.note} 背景中被点亮的轨道，即当前所选境界。</p>
      </div>
    </div>
  );
}

function BranchMatrix() {
  const [col, setCol] = useState<number | null>(null);
  const pick = (k: number) => setCol((c) => (c === k ? null : k));
  const stickyBg = { background: "rgba(10,11,26,0.92)", backdropFilter: "blur(8px)" } as const;
  return (
    <Glass className="rounded-[32px] p-2 md:p-4" glass={{ radius: 32, bezel: 22, refraction: 38, frost: 3.6, order: 7 }}>
      <div className="flex items-center justify-between px-3 pt-2 md:hidden">
        <span className="text-[11.5px] text-white/45">左右滑动查看六级对应</span>
        <svg width="26" height="12" viewBox="0 0 26 12" fill="none" aria-hidden className="text-white/40">
          <path d="M1 6h24M21 2l4 4-4 4M5 2L1 6l4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="overflow-x-auto no-scrollbar" data-lenis-prevent-wheel="false">
        <table className="w-full min-w-[820px] border-separate border-spacing-0 text-left" onMouseLeave={() => setCol(null)}>
          <thead>
            <tr>
              <th className="sticky left-0 z-10 px-4 py-4 text-[12px] font-normal text-white/45" style={stickyBg}>体系 \ 对应</th>
              {Array.from({ length: 6 }).map((_, k) => (
                <th
                  key={k}
                  onMouseEnter={() => setCol(k)}
                  onClick={() => pick(k)}
                  className={`cursor-pointer px-3 py-4 text-[12px] font-normal transition-colors ${col === k ? "text-white" : "text-white/50"}`}
                >
                  <div className="t-serif text-[15px]">超凡者{cnum[k + 1]}级</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BRANCHES.map((b) => (
              <tr key={b.name} className="group">
                <td className="t-serif sticky left-0 z-10 whitespace-nowrap border-t border-white/[0.07] px-4 py-3.5 text-[15px] text-white/90" style={stickyBg}>{b.name}</td>
                {b.tiers.map((t, k) => (
                  <td
                    key={t}
                    onMouseEnter={() => setCol(k)}
                    onClick={() => pick(k)}
                    className={`cursor-pointer whitespace-nowrap border-t border-white/[0.07] px-3 py-3.5 text-[14px] transition-all duration-300 ${col === k ? "bg-white/[0.10] text-white" : "text-white/60 group-hover:text-white/80"}`}
                  >
                    {t}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-4 pb-2 pt-4 text-[12.5px] text-white/45">
        <span className="hidden md:inline">悬停任一格查看跨体系的等价层级</span>
        <span className="md:hidden">点按任一列查看跨体系的等价层级</span>
        ——例如：修仙者“筑基”≈ 骑士“黑铁十字骑士”≈ 异能者“C级”≈ 超凡者二级。
      </p>
    </Glass>
  );
}

function Created() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <Glass className="rounded-[32px] p-6 md:p-8" glass={{ radius: 32, bezel: 22, refraction: 38, frost: 3.6, order: 7 }}>
        <div className="flex items-baseline justify-between">
          <div className="t-serif text-[26px]">自我掌控者</div>
          <div className="t-kicker">Self-Dominion</div>
        </div>
        <ol className="mt-6 space-y-1">
          {SELF_CONTROL.map((s, i) => (
            <li key={s.name} className="grid grid-cols-[28px_1fr_auto] items-baseline gap-3 rounded-2xl px-2 py-2.5 hover:bg-white/[0.05]">
              <span className="t-mono text-[11px] text-white/35">{i + 1}</span>
              <div>
                <div className="t-serif text-[16.5px]">{s.name}</div>
                <div className="mt-0.5 text-[12.5px] leading-relaxed text-white/55">{s.detail}</div>
              </div>
              <span className="whitespace-nowrap rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] text-white/75">{s.level}</span>
            </li>
          ))}
        </ol>
      </Glass>
      <Glass className="rounded-[32px] p-6 md:p-8" glass={{ radius: 32, bezel: 22, refraction: 38, frost: 3.6, order: 8 }}>
        <div className="flex items-baseline justify-between">
          <div className="t-serif text-[26px]">时间窃取者</div>
          <div className="t-kicker">Time Thief</div>
        </div>
        <div className="relative mt-8 pl-6">
          <div className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-white/50 via-white/20 to-transparent" />
          {TIME_THIEF.map((s, i) => (
            <div key={s.name} className="relative pb-6">
              <span className="absolute -left-6 top-1.5 h-[15px] w-[15px] rounded-full border border-white/40 bg-[#0b0c1d]" style={{ boxShadow: `0 0 ${6 + i * 3}px rgba(160,170,255,${0.2 + i * 0.12})` }} />
              <div className="t-serif text-[18px]">{s.name}</div>
              <div className="text-[12.5px] text-white/50">{s.level}</div>
            </div>
          ))}
          <div className="relative">
            <span className="absolute -left-6 top-1 h-[15px] w-[15px] rounded-full bg-white shadow-[0_0_20px_white]" />
            <div className="text-[13px] text-white/75">后接 · 洛晨曦专用体系</div>
          </div>
        </div>
      </Glass>
    </div>
  );
}
