import { useMemo, useState } from "react";
import { DATA } from "../lib/engine";
import { fix, int, mtok, pct, shortDate, usd } from "../lib/format";
import { Reveal, useScenario, useSize } from "../lib/hooks";
import { Note, Sheet } from "./Sheet";

/* ───────────── 桑基：渠道 → 模型，流量粗细 = 官方价金额 ───────────── */
function Sankey() {
  const { res } = useScenario();
  const [ref, w] = useSize<HTMLDivElement>();
  const [hov, setHov] = useState<{ side: "l" | "r"; key: string } | null>(null);

  const model = useMemo(() => {
    const provs = Object.entries(res.provCost)
      .filter(([, v]) => v > 0.005)
      .sort((a, b) => b[1] - a[1]);
    const famTot: Record<string, number> = {};
    for (const [p] of provs) for (const [f, v] of Object.entries(res.provFam[p])) famTot[f] = (famTot[f] || 0) + v;
    const fams = Object.entries(famTot)
      .filter(([, v]) => v > 0.005)
      .sort((a, b) => b[1] - a[1]);
    return { provs, fams };
  }, [res]);

  const narrow = w < 640;
  const LW = narrow ? 112 : 150;
  const RW = narrow ? 138 : 196;
  const NW = 10;
  const rowH = 25;
  const nMax = Math.max(model.provs.length, model.fams.length);
  const H = Math.max(440, nMax * rowH + 40);
  const total = res.total;
  const gapL = 7;
  const gapR = 7;
  const scale = Math.min((H - gapL * (model.provs.length - 1)) / total, (H - gapR * (model.fams.length - 1)) / total);
  const x0 = LW + NW;
  const x1 = w - RW - NW;

  type N = { key: string; v: number; y: number; h: number; off: number };
  const lay = (arr: [string, number][], gap: number): Record<string, N> => {
    const out: Record<string, N> = {};
    let y = 0;
    for (const [k, v] of arr) {
      const h = Math.max(3, v * scale);
      out[k] = { key: k, v, y, h, off: 0 };
      y += h + gap;
    }
    return out;
  };
  const Lm = lay(model.provs, gapL);
  const Rm = lay(model.fams, gapR);
  const lEnd = Object.values(Lm).reduce((m, n) => Math.max(m, n.y + n.h), 0);
  const rEnd = Object.values(Rm).reduce((m, n) => Math.max(m, n.y + n.h), 0);
  const oyL = (H - lEnd) / 2;
  const oyR = (H - rEnd) / 2;

  const links: { p: string; f: string; v: number; y0: number; y1: number; h: number }[] = [];
  const famOrder = model.fams.map(([k]) => k);
  for (const [p] of model.provs) {
    const fs = Object.entries(res.provFam[p])
      .filter(([f]) => Rm[f])
      .sort((a, b) => famOrder.indexOf(a[0]) - famOrder.indexOf(b[0]));
    for (const [f, v] of fs) {
      const h = Math.max(1, v * scale);
      links.push({ p, f, v, y0: oyL + Lm[p].y + Lm[p].off, y1: 0, h });
      Lm[p].off += h;
    }
  }
  // 右侧按左侧顺序堆叠，减少交叉
  const pOrder = model.provs.map(([k]) => k);
  const byF: Record<string, typeof links> = {};
  links.forEach((l) => (byF[l.f] ||= []).push(l));
  for (const f of famOrder) {
    const ls = (byF[f] || []).sort((a, b) => pOrder.indexOf(a.p) - pOrder.indexOf(b.p));
    for (const l of ls) {
      l.y1 = oyR + Rm[f].y + Rm[f].off;
      Rm[f].off += l.h;
    }
  }

  const spread = (ys: number[], gap: number, lo: number, hi: number) => {
    const r = [...ys];
    for (let i = 0; i < r.length; i++) r[i] = i === 0 ? Math.max(r[i], lo) : Math.max(r[i], r[i - 1] + gap);
    if (r.length && r[r.length - 1] > hi) {
      r[r.length - 1] = hi;
      for (let i = r.length - 2; i >= 0; i--) r[i] = Math.min(r[i], r[i + 1] - gap);
    }
    return r;
  };
  const labL = spread(model.provs.map(([k]) => oyL + Lm[k].y + Lm[k].h / 2), 16, 8, H - 8);
  const labR = spread(model.fams.map(([k]) => oyR + Rm[k].y + Rm[k].h / 2), 16, 8, H - 8);
  const colorF = (k: string) => res.byFam[k].fam.color;
  const on = (l: { p: string; f: string }) => !hov || (hov.side === "l" ? hov.key === l.p : hov.key === l.f);
  const info = hov
    ? hov.side === "l"
      ? { name: hov.key, v: res.provCost[hov.key] }
      : { name: res.byFam[hov.key].fam.name, v: res.byFam[hov.key].cost }
    : null;

  return (
    <div ref={ref} className="w-full">
      <div className="h-7 text-[14px] mb-1 flex items-center gap-2">
        {info ? (
          <>
            <b>{info.name}</b>
            <span className="num">{usd(info.v)}</span>
            <span className="text-ink-3">· 占 {pct(info.v / total, 1)}</span>
          </>
        ) : (
          <span className="text-ink-3">划过或点按任一渠道 / 模型，高亮它的全部流向</span>
        )}
      </div>
      {w > 0 && (
        <svg width={w} height={H} role="img" aria-label="渠道到模型的金额流向图" style={{ display: "block" }} onPointerLeave={() => setHov(null)}>
          {links.map((l, i) => {
            const xm = (x0 + x1) / 2;
            const d = `M${x0},${l.y0} C${xm},${l.y0} ${xm},${l.y1} ${x1},${l.y1} L${x1},${l.y1 + l.h} C${xm},${l.y1 + l.h} ${xm},${l.y0 + l.h} ${x0},${l.y0 + l.h} Z`;
            const dc = `M${x0},${l.y0 + l.h / 2} C${xm},${l.y0 + l.h / 2} ${xm},${l.y1 + l.h / 2} ${x1},${l.y1 + l.h / 2}`;
            const o = on(l);
            return (
              <g key={i} opacity={o ? 1 : 0.1} style={{ transition: "opacity .25s" }}>
                <path d={d} fill={colorF(l.f)} fillOpacity=".5" />
                {l.h > 3.5 && <path d={dc} className="flow-anim" fill="none" stroke="#fffaf0" strokeOpacity=".75" strokeWidth={Math.min(2.2, l.h * 0.4)} strokeLinecap="round" style={{ animationDelay: `${(i % 7) * -0.3}s` }} />}
              </g>
            );
          })}
          {model.provs.map(([k], idx) => {
            const n = Lm[k];
            const ly = labL[idx];
            const my = oyL + n.y + n.h / 2;
            return (
              <g key={k} onPointerEnter={() => setHov({ side: "l", key: k })} onPointerDown={() => setHov({ side: "l", key: k })} style={{ cursor: "pointer" }}>
                <rect x={LW} y={oyL + n.y} width={NW} height={n.h} fill="#1b1713" />
                <rect x={0} y={oyL + n.y - 3} width={LW + NW} height={Math.max(n.h + 6, 20)} fill="transparent" />
                {Math.abs(ly - my) > 2 && <path d={`M${LW},${my} L${LW - 4},${ly}`} stroke="#695f4f" strokeWidth="1" fill="none" />}
                <text x={LW - 8} y={ly + 4} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#1b1713" fontWeight={hov?.key === k ? 700 : 400}>
                  {k.length > (narrow ? 13 : 18) ? k.slice(0, narrow ? 12 : 17) + "…" : k}
                </text>
              </g>
            );
          })}
          {model.fams.map(([k, v], idx) => {
            const n = Rm[k];
            const ly = labR[idx];
            const my = oyR + n.y + n.h / 2;
            const f = res.byFam[k].fam;
            return (
              <g key={k} onPointerEnter={() => setHov({ side: "r", key: k })} onPointerDown={() => setHov({ side: "r", key: k })} style={{ cursor: "pointer" }}>
                <rect x={x1} y={oyR + n.y} width={NW} height={n.h} fill={f.color} />
                <rect x={x1} y={oyR + n.y - 3} width={RW + NW} height={Math.max(n.h + 6, 20)} fill="transparent" />
                {Math.abs(ly - my) > 2 && <path d={`M${x1 + NW},${my} L${x1 + NW + 5},${ly}`} stroke="#695f4f" strokeWidth="1" fill="none" />}
                <text x={x1 + NW + 8} y={ly + 4} fontFamily="Noto Serif SC, serif" fontSize="12.5" fontWeight={hov?.key === k ? 800 : 600} fill="#1b1713">
                  {f.name}
                  {!narrow && <tspan fontFamily="JetBrains Mono, monospace" fontWeight="400" fill="#695f4f"> {usd(v, 0)}</tspan>}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

/* ───────────── 热力：渠道 × 日期 ───────────── */
function Heat() {
  const [ref, w] = useSize<HTMLDivElement>();
  const days = DATA.days;
  const provs = DATA.providers.filter((p) => p.tokens > 0).sort((a, b) => b.tokens - a.tokens);
  const LW = 118;
  const cw = Math.max(9, (w - LW) / days.length);
  const ch = 20;
  const [pick, setPick] = useState<{ p: string; i: number } | null>(null);
  const max = Math.max(...days.flatMap((d) => Object.values(d.prov)));
  const col = (v: number) => {
    if (!v) return "rgba(205,191,163,.28)";
    const t = Math.pow(Math.log10(v + 1) / Math.log10(max + 1), 1.6);
    // paper-3 → 朱砂 → 深红
    const a = [221, 208, 181];
    const b = t < 0.6 ? [226, 120, 84] : [150, 41, 26];
    const k = t < 0.6 ? t / 0.6 : (t - 0.6) / 0.4;
    const base = t < 0.6 ? a : [226, 120, 84];
    return `rgb(${Math.round(base[0] + (b[0] - base[0]) * k)},${Math.round(base[1] + (b[1] - base[1]) * k)},${Math.round(base[2] + (b[2] - base[2]) * k)})`;
  };
  return (
    <div ref={ref} className="w-full">
      <div className="h-7 text-[14px] mb-1">
        {pick ? (
          <>
            <b className="num">{pick.p}</b> · {shortDate(days[pick.i].date)} · <b className="num">{mtok(days[pick.i].prov[pick.p] || 0, 1)}</b> token
          </>
        ) : (
          <span className="text-ink-3">颜色深浅 = 当日 token（对数色阶）。点按格子读数</span>
        )}
      </div>
      {w > 0 && (
        <svg width={w} height={provs.length * ch + 30} role="img" aria-label="渠道乘日期的 token 热力图" style={{ display: "block" }}>
          {days.map((d, i) =>
            d.weekend ? <rect key={i} x={LW + i * cw} y={0} width={cw} height={provs.length * ch} fill="#1b1713" opacity=".06" /> : null
          )}
          {provs.map((p, r) => (
            <g key={p.provider}>
              <text x={LW - 8} y={r * ch + ch / 2 + 4} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#1b1713">
                {p.provider.length > 15 ? p.provider.slice(0, 14) + "…" : p.provider}
              </text>
              {days.map((d, i) => (
                <rect
                  key={i}
                  x={LW + i * cw + 1}
                  y={r * ch + 1.5}
                  width={cw - 2}
                  height={ch - 3}
                  rx="1.5"
                  fill={col(d.prov[p.provider] || 0)}
                  stroke={pick && pick.p === p.provider && pick.i === i ? "#1b1713" : "none"}
                  strokeWidth="2"
                  onPointerEnter={() => setPick({ p: p.provider, i })}
                  onPointerDown={() => setPick({ p: p.provider, i })}
                />
              ))}
            </g>
          ))}
          {days.map((d, i) =>
            i % (cw < 16 ? 3 : 1) === 0 ? (
              <text key={d.date} x={LW + i * cw + cw / 2} y={provs.length * ch + 18} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#4a4237">
                {d.date.slice(8)}
              </text>
            ) : null
          )}
        </svg>
      )}
    </div>
  );
}

/* ───────────── 账号名册 ───────────── */
function Roster() {
  const { res } = useScenario();
  const [key, setKey] = useState<"tokens" | "requests" | "cost" | "avgMs">("tokens");
  const provTok = useMemo(() => Object.fromEntries(DATA.providers.map((p) => [p.provider, p.tokens])), []);
  const list = useMemo(
    () =>
      DATA.accounts
        .filter((a) => a.requests > 0)
        .map((a) => ({ ...a, cost: provTok[a.provider] ? ((res.provCost[a.provider] || 0) * a.tokens) / provTok[a.provider] : 0 }))
        .sort((a, b) => (b[key] as number) - (a[key] as number)),
    [key, res, provTok]
  );
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, 12);
  const keys: [typeof key, string][] = [
    ["tokens", "token"],
    ["cost", "官方价"],
    ["requests", "请求"],
    ["avgMs", "耗时"],
  ];
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="zh-label mr-1">排序</span>
        {keys.map(([k, l]) => (
          <button key={k} className={`btn !min-h-9 !px-3 text-[13px] ${key === k ? "on" : ""}`} aria-pressed={key === k} onClick={() => setKey(k)}>
            {l}
          </button>
        ))}
        <span className="label ml-auto">{list.length} 个有请求的账号 · 邮箱已打码</span>
      </div>
      <div className="border-t-2 border-ink">
        <div className="hidden md:grid grid-cols-[1.1fr_1.5fr_0.7fr_0.6fr_0.9fr_0.7fr_0.7fr_0.8fr] gap-x-3 py-2 zh-label !text-[12px] border-b border-ink/60 text-right [&>*:nth-child(-n+2)]:text-left">
          <span>渠道</span>
          <span>账号</span>
          <span>请求</span>
          <span>成功率</span>
          <span>token</span>
          <span>缓存命中</span>
          <span>耗时</span>
          <span>官方价*</span>
        </div>
        {shown.map((a, i) => (
          <div key={a.provider + a.name} className="border-b border-dashed border-rule py-2.5 md:grid md:grid-cols-[1.1fr_1.5fr_0.7fr_0.6fr_0.9fr_0.7fr_0.7fr_0.8fr] gap-x-3 items-center text-[13px] md:text-right [&>*:nth-child(-n+2)]:md:text-left">
            <span className="num font-semibold">
              <span className="text-ink-3 mr-2">{String(i + 1).padStart(2, "0")}</span>
              {a.provider}
            </span>
            <span className="num truncate text-ink-2 block md:inline">{a.name}</span>
            <span className="num hidden md:block">{int(a.requests)}</span>
            <span className="num hidden md:block">{pct(a.ok / a.requests, 1)}</span>
            <span className="num hidden md:block">{mtok(a.tokens, 1)}</span>
            <span className="num hidden md:block">{a.inp ? pct(a.cache / a.inp, 1) : "—"}</span>
            <span className="num hidden md:block">{fix(a.avgMs / 1000, 1)}s</span>
            <span className="num hidden md:block font-semibold">{usd(a.cost)}</span>
            <div className="md:hidden grid grid-cols-3 gap-2 mt-1.5 num text-[12px]">
              <span>请求 <b>{int(a.requests)}</b></span>
              <span>成功 <b>{pct(a.ok / a.requests, 0)}</b></span>
              <span>token <b>{mtok(a.tokens, 0)}</b></span>
              <span>命中 <b>{a.inp ? pct(a.cache / a.inp, 0) : "—"}</b></span>
              <span>耗时 <b>{fix(a.avgMs / 1000, 1)}s</b></span>
              <span className="text-cinnabar">≈ <b>{usd(a.cost)}</b></span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-4">
        <button className="btn" onClick={() => setAll((x) => !x)}>
          {all ? "收起" : `展开全部 ${list.length} 个账号`}
        </button>
        <span className="text-[12.5px] text-ink-3">* 账号的官方价 = 所属渠道的官方价总额 × 该账号的 token 占比（估算；导出没有账号 × 模型的交叉数据）。</span>
      </div>
    </div>
  );
}

export default function Channels() {
  const { res } = useScenario();
  const provs = DATA.providers.filter((p) => p.tokens > 0).sort((a, b) => (res.provCost[b.provider] || 0) - (res.provCost[a.provider] || 0));
  const topCost = Math.max(...provs.map((p) => res.provCost[p.provider] || 0));
  const free = DATA.quota;
  return (
    <Sheet
      id="qu"
      no="陆"
      kicker="CHANNELS & ACCOUNTS"
      title={<>钱从哪些渠道省下来，<br />又落在哪些模型上</>}
      lede={`反代把 ${DATA.providers.filter((p) => p.tokens > 0).length} 个渠道、${DATA.accounts.filter((a) => a.tokens > 0).length} 个账号的免费额度并成了一个入口。左边是渠道，右边是官方价计价的模型，带的粗细就是这条路径上的官方价金额。`}
    >
      <Reveal>
        <Sankey />
      </Reveal>

      <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 mt-16">
        <Reveal>
          <div className="label mb-3">渠道账单 · 官方价 / 网关自记</div>
          <div className="border-t-2 border-ink">
            {provs.map((p) => {
              const c = res.provCost[p.provider] || 0;
              return (
                <div key={p.provider} className="py-2 border-b border-dashed border-rule">
                  <div className="flex justify-between gap-3 items-baseline text-[13px]">
                    <b className="num">{p.provider}</b>
                    <span className="num text-ink-3">{mtok(p.tokens, 0)} · 网关自记 {usd(p.gwCost)}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex-1 h-[10px] bg-paper-3/60">
                      <div className="h-full bg-cinnabar" style={{ width: `${(c / topCost) * 100}%`, transition: "width .6s" }} />
                    </div>
                    <span className="num font-bold text-[14px] w-[84px] text-right">{c > 0 ? usd(c) : "不计价"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
        <Reveal>
          <div className="label mb-3">渠道 × 日期 · token 热力</div>
          <Heat />
          <div className="mt-8">
            <Note>
              渠道是接力上场的：11 月 9 日 workbuddy 一家占了当天 99% 的 token；11 月 14 日 trae 首次出场，同一天 loomy 单日 6.5 亿 token 冲顶；16 日 autoclaw-intl 达到 6.0 亿的峰值；17 日 trae 单日 6.7 亿；到 30 日，workbuddy-intl 以 3.0 亿成了当天的主力。
            </Note>
          </div>
        </Reveal>
      </div>

      <div className="mt-16">
        <Reveal>
          <div className="label mb-3">账号名册</div>
          <Roster />
        </Reveal>
      </div>

      <div className="mt-16">
        <Reveal>
          <div className="label mb-1">额度快照 · 为什么实付是 $0</div>
          <p className="text-[14px] text-ink-2 max-w-[70ch] leading-[1.85] mb-4">
            导出时对 {free.length} 个账号拉取了额度：套餐名清一色是 Free / 免费 / 个人免费版 / Trial，或「奖励积分」「签到」。没有一个付费套餐，这就是「实付 $0」的依据（导出包本身没有支付记录，所以它是推断，不是账单）。
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {free.map((q, i) => (
              <div key={i} className="cell px-3.5 py-3">
                <div className="flex justify-between items-baseline gap-2">
                  <b className="num text-[13px] truncate">{q.provider}</b>
                  <span className="num text-[12px] text-ink-3">#{q.id}</span>
                </div>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="disp font-extrabold text-[24px] leading-none num-disp">{fix(q.remaining, q.remaining % 1 ? 1 : 0)}</span>
                  <span className="text-[12px] text-ink-3">{q.unit || "额度"}剩余</span>
                </div>
                <div className="mt-1.5 flex gap-1.5 flex-wrap">
                  <span className="tag text-jade">{q.plan || q.status || "奖励积分"}</span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </Sheet>
  );
}
