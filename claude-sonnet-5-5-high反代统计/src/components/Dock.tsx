import { useEffect, useRef, useState } from "react";
import { CHAPTERS, jumpTo, useActiveChapter, useScenario } from "../lib/hooks";
import { usd, pct } from "../lib/format";
import { DEFAULT_SCENARIO } from "../lib/engine";

/* 右缘的账页索引签：桌面端常驻，读到哪一章一眼可见 */
export function IndexTabs() {
  const active = useActiveChapter();
  return (
    <nav aria-label="章节" className="hidden lg:flex fixed right-0 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-[6px] pr-0">
      {CHAPTERS.map((c, i) => {
        const on = i === active;
        return (
          <button
            key={c.id}
            onClick={() => jumpTo(c.id)}
            aria-current={on ? "true" : undefined}
            className="group relative flex items-center justify-end h-[40px] cursor-pointer"
            title={c.label}
          >
            <span
              className={`mr-2 px-3 h-[30px] flex items-center whitespace-nowrap text-[13px] font-semibold bg-ink text-paper rounded-[2px] shadow-md transition-all duration-200 origin-right ${
                on ? "opacity-100 scale-100" : "opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100"
              }`}
              style={{ pointerEvents: "none" }}
            >
              {c.label}
            </span>
            <span
              className={`flex items-center justify-center w-[36px] h-[40px] border-y border-l font-black text-[18px] rounded-l-[4px] transition-all duration-200 ${
                on ? "bg-cinnabar text-paper border-cinnabar-deep w-[44px]" : "bg-paper-2 text-ink-2 border-ink/40 group-hover:bg-paper-3"
              }`}
              style={{ boxShadow: on ? "-4px 3px 10px rgba(60,20,10,.3)" : "-2px 2px 5px rgba(60,40,10,.15)" }}
            >
              {c.n}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button className={`btn flex-1 ${on ? "on" : ""}`} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

export function Dock() {
  const { sc, set, reset, saved, rng, res } = useScenario();
  const active = useActiveChapter();
  const [open, setOpen] = useState(false);
  const [toc, setToc] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const f = () => {
      setOpen(true);
      setToc(false);
    };
    window.addEventListener("open-dock", f);
    return () => window.removeEventListener("open-dock", f);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setToc(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const presets = [
    { k: "默认", p: { peak: 7 / 24, trae: "estimate" as const, promo: false } },
    { k: "下限", p: { peak: 0, trae: "estimate" as const, promo: false } },
    { k: "峰时上限", p: { peak: 1, trae: "estimate" as const, promo: false } },
    { k: "最坏", p: { peak: 1, trae: "reported" as const, promo: false } },
  ];
  const isPreset = (p: (typeof presets)[number]["p"]) =>
    Math.abs(sc.peak - p.peak) < 0.002 && sc.trae === p.trae && sc.promo === p.promo;

  return (
    <>
      {(open || toc) && <div className="fixed inset-0 z-40 bg-ink/25 backdrop-blur-[1px] lg:bg-transparent lg:backdrop-blur-0" onClick={() => { setOpen(false); setToc(false); }} />}

      {/* 口径面板 */}
      <div
        ref={panel}
        role="dialog"
        aria-label="口径设置"
        aria-hidden={!open}
        className={`fixed z-50 left-0 right-0 bottom-[calc(64px+env(safe-area-inset-bottom))] lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:bottom-[84px] lg:w-[460px] mx-auto w-full max-w-[520px] transition-all duration-300 ${
          open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
        style={{ visibility: open ? "visible" : "hidden" }}
      >
        <div className="mx-3 lg:mx-0 bg-paper border-2 border-ink p-5 max-h-[calc(100dvh-180px)] overflow-y-auto scroll-thin" style={{ boxShadow: "0 30px 60px -20px rgba(30,15,5,.55)" }}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-display font-extrabold text-[22px] leading-tight">口径</div>
              <div className="text-[13px] text-ink-3 mt-0.5">导出数据里没有的信息，只能靠假设；全站数字随这里实时重算。</div>
            </div>
            <button className="btn !px-3 !min-h-9" onClick={() => setOpen(false)} aria-label="关闭">
              ✕
            </button>
          </div>

          <div className="mt-4 flex gap-2 flex-wrap">
            {presets.map((p) => (
              <button key={p.k} className={`btn !min-h-9 !px-3 text-[13px] ${isPreset(p.p) ? "on" : ""}`} onClick={() => set(p.p)}>
                {p.k}
              </button>
            ))}
          </div>

          <div className="mt-5">
            <div className="flex justify-between items-baseline">
              <label htmlFor="peak" className="font-semibold text-[14px]">
                DeepSeek 工作日峰时占比
              </label>
              <span className="num text-[14px] font-bold text-cinnabar">{pct(sc.peak, 0)}</span>
            </div>
            <input id="peak" type="range" min={0} max={100} step={1} value={Math.round(sc.peak * 100)} onChange={(e) => set({ peak: +e.target.value / 100 })} />
            <p className="text-[12.5px] text-ink-3 leading-[1.7]">
              峰时 = UTC 01–04、06–10（北京 09–12、14–18），周一至周五；周末恒按闲时（官方规则）。默认 29% = 7/24，即假设 token 在一天内均匀分布。
            </p>
          </div>

          <div className="mt-4">
            <div className="font-semibold text-[14px] mb-1.5">trae 通道缓存</div>
            <div className="flex gap-2">
              <Toggle on={sc.trae === "estimate"} onClick={() => set({ trae: "estimate" })}>
                按同模型命中率估计
              </Toggle>
              <Toggle on={sc.trae === "reported"} onClick={() => set({ trae: "reported" })}>
                按上报（全未命中）
              </Toggle>
            </div>
            <p className="text-[12.5px] text-ink-3 leading-[1.7] mt-1.5">trae 的 22.6 亿 token 缓存命中恒为 0，其余通道 70–98%，判断是该通道不上报而非真没命中。</p>
          </div>

          <div className="mt-4">
            <div className="font-semibold text-[14px] mb-1.5">官方限时折扣（Hy4 / Hy4 Flash 五折）</div>
            <div className="flex gap-2">
              <Toggle on={!sc.promo} onClick={() => set({ promo: false })}>
                按标价
              </Toggle>
              <Toggle on={sc.promo} onClick={() => set({ promo: true })}>
                计入折扣
              </Toggle>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="paid" className="font-semibold text-[14px]">
              我的实际支出（USD）
            </label>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="num text-[16px]">$</span>
              <input
                id="paid"
                type="number"
                min={0}
                step={0.01}
                value={sc.paid}
                onChange={(e) => set({ paid: Math.max(0, +e.target.value || 0) })}
                className="num flex-1 min-h-10 px-3 border border-ink bg-white/60 text-[15px]"
              />
            </div>
            <p className="text-[12.5px] text-ink-3 leading-[1.7] mt-1.5">默认 0：额度快照里 20 个账号全部是 Free / 免费 / Trial / 奖励积分套餐，导出包无任何支付记录。</p>
          </div>

          <div className="mt-5 pt-3 border-t border-dashed border-rule flex items-center justify-between">
            <span className="text-[13px] text-ink-2">
              当前：官方价 <b className="num">{usd(res.total)}</b>　省 <b className="num text-cinnabar">{usd(saved)}</b>
            </span>
            <button className="btn !min-h-9 !px-3 text-[13px]" onClick={reset}>
              恢复默认
            </button>
          </div>
        </div>
      </div>

      {/* 目录面板（手机） */}
      <div
        className={`lg:hidden fixed z-50 left-0 right-0 bottom-[calc(64px+env(safe-area-inset-bottom))] transition-all duration-300 ${toc ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}
        style={{ visibility: toc ? "visible" : "hidden" }}
        role="dialog"
        aria-label="目录"
      >
        <div className="mx-3 bg-paper border-2 border-ink p-2 max-h-[calc(100dvh-160px)] overflow-y-auto" style={{ boxShadow: "0 30px 60px -20px rgba(30,15,5,.55)" }}>
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => {
                setToc(false);
                jumpTo(c.id);
              }}
              className={`w-full flex items-center gap-4 px-3 min-h-[48px] text-left border-b border-dashed border-rule last:border-0 ${i === active ? "bg-cinnabar/10" : ""}`}
            >
              <span className={`inline-flex w-8 h-8 items-center justify-center font-black text-[17px] border-2 rounded-[3px] ${i === active ? "bg-cinnabar border-cinnabar text-paper" : "border-ink/60"}`}>{c.n}</span>
              <span className="font-semibold text-[16px]">{c.label}</span>
              {i === active && <span className="ml-auto label !text-cinnabar">当前</span>}
            </button>
          ))}
        </div>
      </div>

      {/* 常驻底栏 */}
      <div
        className="fixed z-50 left-0 right-0 bottom-0 lg:bottom-5 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:w-auto"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="bg-lacquer text-paper flex items-center h-16 lg:h-[60px] lg:rounded-[4px] px-3 sm:px-5 gap-2 sm:gap-4" style={{ boxShadow: "0 -8px 30px rgba(20,10,4,.25), 0 14px 40px -10px rgba(20,10,4,.6)" }}>
          <div className="flex items-baseline gap-2 min-w-0 flex-1 lg:flex-none lg:pr-3">
            <span className="text-[13px] font-semibold tracking-[0.2em] text-paper/70 whitespace-nowrap">省</span>
            <span className="disp font-extrabold text-[24px] sm:text-[28px] text-[#f08266] leading-none num-disp truncate">{usd(saved)}</span>
            <span className="hidden sm:inline num text-[12px] text-paper/60 whitespace-nowrap">区间 {usd(rng.lo, 0)}–{usd(rng.hi, 0)}</span>
          </div>
          <button
            className={`h-10 px-4 rounded-[2px] border font-semibold text-[14px] whitespace-nowrap transition-colors ${open ? "bg-paper text-ink border-paper" : "border-paper/50 hover:bg-paper/15"}`}
            aria-expanded={open}
            onClick={() => {
              setOpen((o) => !o);
              setToc(false);
            }}
          >
            口径{!(Math.abs(sc.peak - DEFAULT_SCENARIO.peak) < 0.002 && sc.trae === "estimate" && !sc.promo && sc.paid === 0) && <i className="ml-1.5 inline-block w-2 h-2 rounded-full bg-[#f08266] align-middle" />}
          </button>
          <button
            className={`lg:hidden h-10 px-4 rounded-[2px] border font-semibold text-[14px] whitespace-nowrap ${toc ? "bg-paper text-ink border-paper" : "border-paper/50"}`}
            aria-expanded={toc}
            onClick={() => {
              setToc((o) => !o);
              setOpen(false);
            }}
          >
            目录 {CHAPTERS[active].n}
          </button>
        </div>
      </div>
    </>
  );
}
