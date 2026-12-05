import { useMemo, useState } from "react";
import { DATA } from "../lib/engine";
import { UNPRICED_COLOR } from "../data/prices";
import { dowCn, fix, int, mtok, pct, shortDate, usd } from "../lib/format";
import { Reveal, useScenario, useSize } from "../lib/hooks";
import { Note, Sheet } from "./Sheet";

const niceMax = (v: number) => {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  const n = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
  return n * p;
};

export default function Flow() {
  const { res } = useScenario();
  const [ref, w] = useSize<HTMLDivElement>();
  const [metric, setMetric] = useState<"cost" | "tok">("cost");
  const days = DATA.days;
  const peakIdx = useMemo(() => res.daily.indexOf(Math.max(...res.daily)), [res.daily]);
  const [sel, setSel] = useState<number | null>(null);
  const cur = sel ?? peakIdx;
  const [hf, setHf] = useState<string | null>(null);

  const keys = res.fams.map((f) => f.fam.key);
  const color = (k: string) => (k === "_none" ? UNPRICED_COLOR : res.byFam[k]?.fam.color ?? UNPRICED_COLOR);
  const nameOf = (k: string) => (k === "_none" ? "未归类（未计价）" : res.byFam[k]?.fam.name ?? k);
  const stackKeys = metric === "tok" ? [...keys, "_none"] : keys;
  const val = (di: number, k: string) => (metric === "cost" ? res.dailyFam[di][k] || 0 : days[di].fam[k] || 0);
  const totals = days.map((_, di) => stackKeys.reduce((s, k) => s + val(di, k), 0));
  const yMax = niceMax(Math.max(...totals) * 1.04);

  const H = 330;
  const L = metric === "cost" ? 50 : 56;
  const R = 6;
  const T = 12;
  const B = 36;
  const iw = Math.max(10, w - L - R);
  const step = iw / days.length;
  const bw = Math.max(5, step * 0.7);
  const y = (v: number) => T + (H - T - B) * (1 - v / yMax);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * yMax);
  const fmtTick = (v: number) => (metric === "cost" ? `$${fix(v, v < 10 ? 1 : 0)}` : v >= 1e9 ? `${fix(v / 1e9, 1)}B` : `${fix(v / 1e6, 0)}M`);

  // 命中率 / 成功率 迷你线
  const H2 = 108;
  const y2 = (p: number) => 10 + (H2 - 30) * (1 - p);
  const lineHit = days.map((d, i) => `${i ? "L" : "M"}${L + i * step + step / 2},${y2(d.cache / d.cacheInput)}`).join("");
  const lineOk = days.map((d, i) => `${i ? "L" : "M"}${L + i * step + step / 2},${y2(d.ok / d.requests)}`).join("");

  const pick = (e: React.PointerEvent<SVGRectElement>) => {
    const r = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * days.length);
    setSel(Math.max(0, Math.min(days.length - 1, i)));
  };

  const d = days[cur];
  const dayFam = stackKeys.map((k) => ({ k, v: val(cur, k) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
  const dayTotal = totals[cur];
  const labelEvery = step < 20 ? 2 : 1;

  return (
    <Sheet
      id="liu"
      no="贰"
      kicker="DAILY LEDGER · 22 DAYS"
      title={<>每天的流水，<br className="sm:hidden" />一天一栏</>}
      lede={
        <>
          柱高是当天的{metric === "cost" ? "官方价应付金额" : "token 用量"}，颜色是模型。11 月 14、16、17 日是三个大日子：单日 token 都在 14 亿以上（16 日 17.6 亿最高）；周六周日（斜线底）DeepSeek 全天按闲时价，柱子明显矮一截。点柱子或拖动查看某一天。
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="inline-flex" role="group" aria-label="指标">
          <button className={`btn !rounded-r-none ${metric === "cost" ? "on" : ""}`} aria-pressed={metric === "cost"} onClick={() => setMetric("cost")}>
            官方价 $
          </button>
          <button className={`btn !rounded-l-none -ml-px ${metric === "tok" ? "on" : ""}`} aria-pressed={metric === "tok"} onClick={() => setMetric("tok")}>
            token 用量
          </button>
        </div>
        <span className="label">按天图只含 API 密钥流量（{int(DATA.dailyTotals.tokens)} token）</span>
      </div>

      <div className="grid xl:grid-cols-12 gap-x-10 gap-y-8">
        <div className="xl:col-span-8">
          <div ref={ref} className="relative w-full select-none">
            {w > 0 && (
              <>
                <svg width={w} height={H} role="img" aria-label="每日堆叠柱图" style={{ display: "block", overflow: "visible" }}>
                  <defs>
                    <pattern id="wk" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <line x1="0" y1="0" x2="0" y2="7" stroke="#b4a78c" strokeWidth="2" opacity=".35" />
                    </pattern>
                  </defs>
                  {days.map((dd, i) =>
                    dd.weekend ? <rect key={i} x={L + i * step} y={T} width={step} height={H - T - B} fill="url(#wk)" /> : null
                  )}
                  {ticks.map((t, i) => (
                    <g key={i}>
                      <line x1={L} x2={L + iw} y1={y(t)} y2={y(t)} stroke="#1b1713" strokeOpacity={i === 0 ? 0.9 : 0.14} strokeDasharray={i === 0 ? undefined : "2 4"} />
                      <text x={L - 8} y={y(t) + 4} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#695f4f">
                        {fmtTick(t)}
                      </text>
                    </g>
                  ))}
                  {days.map((dd, i) => {
                    let acc = 0;
                    const x = L + i * step + (step - bw) / 2;
                    return (
                      <g key={dd.date} opacity={cur === i ? 1 : 0.92}>
                        {stackKeys.map((k) => {
                          const v = val(i, k);
                          if (!v) return null;
                          const y0 = y(acc);
                          acc += v;
                          const y1 = y(acc);
                          return (
                            <rect
                              key={k}
                              x={x}
                              y={y1}
                              width={bw}
                              height={Math.max(0, y0 - y1 - 0.6)}
                              fill={color(k)}
                              opacity={hf && hf !== k ? 0.18 : 1}
                              style={{ transition: "opacity .2s, y .5s, height .5s" }}
                            />
                          );
                        })}
                      </g>
                    );
                  })}
                  {/* 选中针 */}
                  <g style={{ transform: `translateX(${L + cur * step + step / 2}px)`, transition: "transform .25s cubic-bezier(.3,1.3,.5,1)" }}>
                    <line x1="0" x2="0" y1={T - 4} y2={H - B + 6} stroke="#c2402a" strokeWidth="1.5" />
                    <path d={`M-6 ${T - 10} L6 ${T - 10} L0 ${T - 2} Z`} fill="#c2402a" />
                  </g>
                  {days.map((dd, i) =>
                    i % labelEvery === 0 ? (
                      <text key={dd.date} x={L + i * step + step / 2} y={H - 16} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="12" fill={cur === i ? "#c2402a" : "#4a4237"} fontWeight={cur === i ? 700 : 400}>
                        {dd.date.slice(8)}
                      </text>
                    ) : null
                  )}
                  <text x={L} y={H - 1} fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#695f4f">
                    2026-11
                  </text>
                  <rect x={L} y={0} width={iw} height={H - B + 8} fill="transparent" style={{ cursor: "crosshair", touchAction: "pan-y" }} onPointerDown={pick} onPointerMove={(e) => e.buttons || e.pointerType === "mouse" ? pick(e) : undefined} />
                </svg>

                <svg width={w} height={H2} style={{ display: "block", marginTop: 6 }} role="img" aria-label="每日缓存命中率与成功率">
                  <text x={L - 8} y={y2(1) + 4} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#695f4f">100%</text>
                  <text x={L - 8} y={y2(0.5) + 4} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#695f4f">50%</text>
                  <line x1={L} x2={L + iw} y1={y2(1)} y2={y2(1)} stroke="#1b1713" strokeOpacity=".14" strokeDasharray="2 4" />
                  <line x1={L} x2={L + iw} y1={y2(0.5)} y2={y2(0.5)} stroke="#1b1713" strokeOpacity=".14" strokeDasharray="2 4" />
                  <line x1={L} x2={L + iw} y1={y2(0)} y2={y2(0)} stroke="#1b1713" strokeOpacity=".5" />
                  <path d={lineOk} fill="none" stroke="#2f5d8a" strokeWidth="2" strokeDasharray="5 3" />
                  <path d={lineHit} fill="none" stroke="#2f7a5a" strokeWidth="2.5" />
                  {days.map((dd, i) => (
                    <circle key={i} cx={L + i * step + step / 2} cy={y2(dd.cache / dd.cacheInput)} r={cur === i ? 5 : 2.4} fill="#2f7a5a" />
                  ))}
                  <g style={{ transform: `translateX(${L + cur * step + step / 2}px)`, transition: "transform .25s cubic-bezier(.3,1.3,.5,1)" }}>
                    <line x1="0" x2="0" y1="4" y2={H2 - 20} stroke="#c2402a" strokeWidth="1.5" />
                  </g>
                  <g fontFamily="Noto Serif SC, serif" fontSize="12" fontWeight="600">
                    <line x1={L} x2={L + 22} y1={H2 - 8} y2={H2 - 8} stroke="#2f7a5a" strokeWidth="2.5" />
                    <text x={L + 28} y={H2 - 4} fill="#2f7a5a">缓存命中率</text>
                    <line x1={L + 118} x2={L + 140} y1={H2 - 8} y2={H2 - 8} stroke="#2f5d8a" strokeWidth="2" strokeDasharray="5 3" />
                    <text x={L + 146} y={H2 - 4} fill="#2f5d8a">请求成功率</text>
                  </g>
                </svg>
              </>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2" role="list">
            {stackKeys.map((k) => (
              <button
                key={k}
                role="listitem"
                onMouseEnter={() => setHf(k)}
                onMouseLeave={() => setHf(null)}
                onFocus={() => setHf(k)}
                onBlur={() => setHf(null)}
                onClick={() => setHf((h) => (h === k ? null : k))}
                className={`inline-flex items-center gap-2 text-[13px] min-h-[28px] ${hf && hf !== k ? "opacity-40" : ""}`}
              >
                <i className="inline-block w-3 h-3 rounded-[1px]" style={{ background: color(k) }} />
                {nameOf(k)}
              </button>
            ))}
          </div>
        </div>

        {/* 当日账页 */}
        <Reveal className="xl:col-span-4">
          <div className="cell p-5 xl:sticky xl:top-8">
            <div className="flex items-baseline justify-between gap-3">
              <div className="disp font-extrabold text-[34px] leading-none">{shortDate(d.date)}</div>
            </div>
            <div className="flex gap-2 flex-wrap mt-2.5">
                <span className="tag text-ink-2">{dowCn[d.dow]}</span>
                {d.weekend ? <span className="tag text-jade">DeepSeek 全日闲时</span> : null}
                {cur === peakIdx && <span className="tag text-cinnabar">金额最高日</span>}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[13px]">
              {[
                ["官方价", usd(res.daily[cur])],
                ["网关自记", usd(d.gwCost)],
                ["token", mtok(d.tokens, 1)],
                ["请求", int(d.requests)],
                ["成功率", pct(d.ok / d.requests, 1)],
                ["缓存命中", pct(d.cache / d.cacheInput, 1)],
                ["网关未定价请求", int(d.unpriced)],
                ["当日 / 22 日均", `${fix(res.daily[cur] / (res.total / 22), 2)}×`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="zh-label !text-[12px] !tracking-[0.06em]">{k}</dt>
                  <dd className="num text-[15px] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 pt-4 border-t border-dashed border-rule space-y-2">
              {dayFam.slice(0, 6).map((x) => (
                <div key={x.k} className="text-[13px]">
                  <div className="flex justify-between gap-2">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <i className="inline-block w-2.5 h-2.5 shrink-0" style={{ background: color(x.k) }} />
                      <span className="truncate">{nameOf(x.k)}</span>
                    </span>
                    <span className="num shrink-0">{metric === "cost" ? usd(x.v) : mtok(x.v, 1)}</span>
                  </div>
                  <div className="h-[5px] mt-1 bg-paper-3/70">
                    <div className="h-full" style={{ width: `${(x.v / dayTotal) * 100}%`, background: color(x.k), transition: "width .4s" }} />
                  </div>
                </div>
              ))}
              {dayFam.length > 6 && <div className="label">另有 {dayFam.length - 6} 个模型</div>}
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-8">
        <Note>
          按天图只含 API 密钥流量。导出包里还有 <b>{int(DATA.internalTotals.requests)}</b> 个请求（assistant / model_test / assistant_title / checkin_keepalive 四类内部流量，共 <b>{int(DATA.internalTotals.tokens)}</b> token）没有日期维度，它们计入总额，但不在这张图里；各模型当日金额 = 该模型总额 × 当日 token 占比。
        </Note>
      </div>
    </Sheet>
  );
}
