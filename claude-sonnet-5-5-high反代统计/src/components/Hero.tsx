import { useEffect, useMemo, useState } from "react";
import { DATA } from "../lib/engine";
import { daxie, fix, int, pct, usd } from "../lib/format";
import { useCountUp, useScenario, useSize } from "../lib/hooks";

/* ───────────── 算盘：六档 千 百 十 元 角 分 ───────────── */
const RODS = ["千", "百", "十", "元", "角", "分"];
const VW = 560;
const VH = 300;
const BEAM_Y = 108;
const BH = 28;

function Abacus({ value, run }: { value: number; run: boolean }) {
  const [ref, w] = useSize<HTMLDivElement>();
  const cents = Math.min(999999, Math.max(0, Math.round(value * 100)));
  const target = useMemo(() => String(cents).padStart(6, "0").split("").map(Number), [cents]);
  const [live, setLive] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  useEffect(() => {
    if (!run) return;
    const t = window.setTimeout(() => setLive(target), 60);
    return () => window.clearTimeout(t);
  }, [target, run]);

  const s = w ? w / VW : 1;
  const fs = Math.max(12, 12.5 / s);
  const rodX = (i: number) => 28 + (504 * (i + 0.5)) / 6;

  return (
    <div ref={ref} className="relative w-full select-none" style={{ filter: "drop-shadow(0 26px 22px rgba(40,20,8,.38)) drop-shadow(0 4px 5px rgba(40,20,8,.35))" }}>
      <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" role="img" aria-label={`算盘显示 ${usd(value)}`} style={{ display: "block" }}>
        <defs>
          <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7a4029" />
            <stop offset=".45" stopColor="#53291a" />
            <stop offset="1" stopColor="#35190f" />
          </linearGradient>
          <linearGradient id="board" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d0f09" />
            <stop offset="1" stopColor="#2b1710" />
          </linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a56a40" />
            <stop offset=".5" stopColor="#7c4a2b" />
            <stop offset="1" stopColor="#5c351f" />
          </linearGradient>
          <linearGradient id="rod" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8d6a25" />
            <stop offset=".5" stopColor="#f0d58a" />
            <stop offset="1" stopColor="#8d6a25" />
          </linearGradient>
          <radialGradient id="on" cx=".38" cy=".3" r=".85">
            <stop offset="0" stopColor="#f08266" />
            <stop offset=".35" stopColor="#c2402a" />
            <stop offset="1" stopColor="#6d1a0e" />
          </radialGradient>
          <radialGradient id="off" cx=".38" cy=".3" r=".85">
            <stop offset="0" stopColor="#8b6248" />
            <stop offset=".4" stopColor="#5a3826" />
            <stop offset="1" stopColor="#2c170d" />
          </radialGradient>
          <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".5" />
            <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="552" height="292" rx="16" fill="url(#wood)" />
        <rect x="4.5" y="4.5" width="551" height="291" rx="15.5" fill="none" stroke="#a8683f" strokeOpacity=".55" />
        <rect x="22" y="22" width="516" height="256" rx="5" fill="url(#board)" stroke="#120804" strokeWidth="2" />
        {/* 横梁 */}
        <rect x="22" y={BEAM_Y} width="516" height="11" fill="url(#beam)" />
        <rect x="22" y={BEAM_Y} width="516" height="1.5" fill="#d79a6a" opacity=".7" />
        {/* 档 */}
        {RODS.map((_, i) => (
          <g key={i}>
            <rect x={rodX(i) - 2} y="22" width="4" height="256" fill="url(#rod)" />
          </g>
        ))}
        {/* 小数点（梁上的铜钉） */}
        <circle cx={(rodX(3) + rodX(4)) / 2} cy={BEAM_Y + 5.5} r="4.2" fill="#f0d58a" stroke="#8d6a25" />
        {/* 珠 */}
        {RODS.map((_, i) => {
          const d = live[i];
          const up = d >= 5 ? 1 : 0;
          const k = d % 5;
          const x = rodX(i);
          const beads: { y: number; on: boolean; key: string; delay: number }[] = [];
          beads.push({ key: "u0", y: 22 + 3 + BH / 2, on: false, delay: 0 });
          beads.push({ key: "u1", y: up ? BEAM_Y - BH / 2 - 1 : 22 + 3 + BH / 2 + BH + 1, on: !!up, delay: i * 70 });
          for (let j = 0; j < 5; j++) {
            const active = j < k;
            beads.push({
              key: "l" + j,
              y: active ? BEAM_Y + 11 + 1 + BH / 2 + j * BH : 278 - 3 - BH / 2 - (4 - j) * BH,
              on: active,
              delay: i * 70 + (active ? j * 55 : (4 - j) * 30),
            });
          }
          return (
            <g key={i}>
              {beads.map((b) => (
                <g
                  key={b.key}
                  style={{
                    transform: `translate(${x}px, ${b.y}px)`,
                    transition: "transform .85s cubic-bezier(.3,1.45,.5,1)",
                    transitionDelay: `${b.delay}ms`,
                  }}
                >
                  <path d="M-27 0 C-20 -15 20 -15 27 0 C20 15 -20 15 -27 0 Z" fill={b.on ? "url(#on)" : "url(#off)"} stroke="#0e0603" strokeOpacity=".7" strokeWidth="1" />
                  <path d="M-19 -3 C-12 -11 12 -11 19 -3 C10 -7 -10 -7 -19 -3 Z" fill="url(#sheen)" opacity={b.on ? 0.85 : 0.45} />
                </g>
              ))}
            </g>
          );
        })}
        {/* 档名 */}
        {RODS.map((r, i) => (
          <text key={r} x={rodX(i)} y={290.5} textAnchor="middle" fontFamily="'Noto Serif SC', serif" fontWeight="700" fontSize={fs} fill="#f0d58a">
            {r}
          </text>
        ))}
      </svg>
    </div>
  );
}

/* ───────────── 印章 ───────────── */
function Seal({ size = 132 }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden style={{ mixBlendMode: "multiply" }}>
      <defs>
        <filter id="rough" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" />
        </filter>
        <filter id="mottle" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05 0.9" numOctaves="3" seed="2" result="t" />
          <feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.55" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="out" />
        </filter>
      </defs>
      <g filter="url(#mottle)">
        <g filter="url(#rough)" fill="none" stroke="#b8321d" strokeWidth="5">
          <rect x="6" y="6" width="108" height="108" rx="5" />
          <rect x="15" y="15" width="90" height="90" rx="2" strokeWidth="1.5" />
        </g>
        <g filter="url(#rough)" fill="#b8321d" fontFamily="'Noto Serif SC', serif" fontWeight="900" fontSize="38" textAnchor="middle">
          <text x="60" y="55">反代</text>
          <text x="60" y="95">已省</text>
        </g>
      </g>
    </svg>
  );
}

/* ───────────── 数据带 ───────────── */
function Tape() {
  const { res } = useScenario();
  const items = res.fams.slice(0, 12).map((f) => ({ n: f.fam.name, t: f.tokens, c: f.fam.color }));
  const row = (suffix: string) =>
    items.map((it, i) => (
      <span key={suffix + i} className="inline-flex items-center gap-2 px-5">
        <i className="inline-block w-2 h-2 rotate-45" style={{ background: it.c }} />
        <span className="font-semibold">{it.n}</span>
        <span className="num text-ink-3">{fix(it.t / 1e6, 1)}M token</span>
      </span>
    ));
  return (
    <div className="relative overflow-hidden border-y border-ink/80 bg-paper-2/70" aria-label="各模型 token 用量带">
      <div className="absolute inset-x-0 top-[3px] border-t border-ink/50" />
      <div className="absolute inset-x-0 bottom-[3px] border-t border-ink/50" />
      <div className="flex w-max py-3.5 text-[14px] whitespace-nowrap animate-[tape_70s_linear_infinite]">
        <div className="flex">{row("a")}</div>
        <div className="flex" aria-hidden>
          {row("b")}
        </div>
      </div>
      <style>{`@keyframes tape{to{transform:translateX(-50%)}}`}</style>
    </div>
  );
}

export default function Hero() {
  const { res, rng, saved, sc } = useScenario();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 120);
    return () => window.clearTimeout(t);
  }, []);
  const v = useCountUp(saved, mounted, 1500);
  const total = useCountUp(res.total, mounted, 1500);
  const tk = useCountUp(DATA.totals.tokens, mounted, 2200);
  const T = DATA.totals;
  const providersUsed = DATA.providers.filter((p) => p.tokens > 0).length;
  const accountsUsed = DATA.accounts.filter((a) => a.tokens > 0).length;
  const yi = (T.tokens / 1e8).toFixed(1);
  const [intPart, decPart] = fix(Math.max(0, v), 2).split(".");

  return (
    <header id="zong" className="relative scroll-mt-0">
      {/* 刊头 */}
      <div className="max-w-[1240px] mx-auto px-5 sm:px-9 lg:pl-16 lg:pr-[88px] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pb-3">
          <div className="flex items-center gap-3">
            <span className="font-display font-black text-[20px] tracking-tight">Agent2API</span>
            <span className="zh-label">反代用量对账单</span>
          </div>
          <div className="label flex flex-wrap gap-x-5 gap-y-0.5">
            <span>数据 {DATA.meta.from_} → {DATA.meta.to} · {DATA.meta.activeDays} 天</span>
            <span>导出 {DATA.meta.exportedAt}</span>
          </div>
        </div>
        <div className="hr-double" />
      </div>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-9 lg:pl-16 lg:pr-[88px] pt-10 pb-12 grid lg:grid-cols-12 gap-x-10 gap-y-12 items-center">
        <div className="lg:col-span-7 relative">
          <p className="text-[clamp(17px,2vw,22px)] leading-[1.6] text-ink-2 max-w-[34ch]">
            同样的 <b className="text-ink font-bold num">{yi}</b> 亿个 token，按各家<b className="text-ink">官方 API 标价</b>算，一分不少。经反代走下来——
          </p>

          <div className="mt-5 relative">
            <div className="label mb-1 flex items-center gap-3">
              <span className="inline-block w-8 h-px bg-cinnabar" />
              省下
            </div>
            <div
              className="disp font-black leading-[0.86] tracking-[-0.035em] text-cinnabar flex items-baseline flex-wrap"
              style={{ fontSize: "clamp(76px, 15.5vw, 218px)", fontVariationSettings: '"opsz" 144, "SOFT" 0, "WONK" 1' }}
              aria-label={`省下 ${usd(saved)}`}
            >
              <span className="text-[0.46em] mr-[0.04em] -translate-y-[0.04em] font-extrabold">$</span>
              <span>{intPart}</span>
              <span className="text-[0.46em] opacity-90 ml-[0.01em]">.{decPart}</span>
            </div>
            <div className="absolute -right-1 sm:right-2 lg:-right-4 -top-5 sm:-top-8 stamp-in pointer-events-none" style={{ opacity: mounted ? undefined : 0 }}>
              <Seal size={116} />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 border-y-2 border-ink max-w-[640px]">
            {[
              { k: "官方标价应付", v: usd(total), tone: "text-ink" },
              { k: "实付", v: usd(sc.paid), tone: "text-jade" },
              { k: "反代省下", v: usd(v), tone: "text-cinnabar" },
            ].map((x, i) => (
              <div key={x.k} className={`py-3 px-3 sm:px-4 ${i ? "border-l border-rule" : ""}`}>
                <div className="zh-label !text-[12px] !tracking-[0.1em]">{x.k}</div>
                <div className={`disp font-bold text-[clamp(21px,3.2vw,34px)] leading-tight num-disp ${x.tone}`}>{x.v}</div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[14px] text-ink-2 max-w-[60ch] leading-[1.8]">
            大写：<b className="text-ink tracking-[0.08em]">美元{daxie(saved)}</b>。
            口径区间 <b className="num text-ink">{usd(rng.lo)} – {usd(rng.hi)}</b>：DeepSeek 峰/闲时价按小时才能还原，导出里没有小时级数据；
            trae 通道不上报缓存，若全按未命中算，最坏口径 <b className="num text-ink">{usd(rng.worst)}</b>。
            <button className="ml-2 underline underline-offset-4 decoration-cinnabar decoration-2 font-semibold hover:text-cinnabar" onClick={() => window.dispatchEvent(new CustomEvent("open-dock"))}>
              调整口径
            </button>
          </p>
        </div>

        <div className="lg:col-span-5 relative">
          <div className="label mb-3 flex justify-between">
            <span>算盘 · 省下的金额</span>
            <span>珠红＝已入账</span>
          </div>
          <Abacus value={saved} run={mounted} />
          <p className="mt-5 text-[13px] text-ink-3 leading-[1.8]">
            每档 2 颗上珠、5 颗下珠；上珠 = 5，下珠 = 1。读数：{" "}
            <span className="num text-ink font-semibold">{usd(saved)}</span>
          </p>
        </div>
      </div>

      {/* 总览数字 */}
      <div className="max-w-[1240px] mx-auto px-5 sm:px-9 lg:pl-16 lg:pr-[88px] pb-14">
        <div className="grid grid-cols-2 md:grid-cols-3 border-t-2 border-ink">
          {[
            { k: "总请求", v: int(T.requests), sub: `成功 ${int(T.ok)}` },
            { k: "成功率", v: pct(T.ok / T.requests, 2), sub: `${int(T.requests - T.ok)} 次失败` },
            { k: "总 token", v: int(tk), sub: `输入 ${int(T.inp)}` },
            { k: "缓存命中率", v: pct(T.cache / T.inp, 2), sub: `命中 ${int(T.cache)}` },
            { k: "输出 token", v: int(T.out), sub: `占总量 ${pct(T.out / T.tokens, 2)}` },
            { k: "渠道 / 账号", v: `${providersUsed} / ${accountsUsed}`, sub: "有 token 产出的" },
          ].map((x, i) => (
            <div key={x.k} className={`py-4 pr-3 border-b border-rule/70 ${i % 2 ? "pl-4 border-l border-rule md:border-l-0 md:pl-0" : ""} ${i % 3 ? "md:pl-5 md:border-l md:border-rule" : ""}`}>
              <div className="zh-label !text-[12px]">{x.k}</div>
              <div className="disp font-extrabold text-[clamp(22px,2.6vw,36px)] leading-tight whitespace-nowrap">{x.v}</div>
              <div className="num text-[12px] text-ink-3">{x.sub}</div>
            </div>
          ))}
        </div>
      </div>
      <Tape />
    </header>
  );
}
