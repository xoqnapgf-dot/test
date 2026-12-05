import { useMemo, useState, type ReactNode } from "react";
import { DATA } from "../lib/engine";
import { FAMS, STATUS_LABEL } from "../data/prices";
import { fix, int, pct, usd, usdAuto } from "../lib/format";
import { Reveal, useScenario } from "../lib/hooks";
import { Note, Sheet } from "./Sheet";

/* ───────────── 通用数据表：宽屏表格，窄屏卡片（不横滑） ───────────── */
type Col<T> = { k: string; label: string; r: (x: T, i: number) => ReactNode; w?: string };
function DataTable<T>({ cols, rows, page = 25, keyOf }: { cols: Col<T>[]; rows: T[]; page?: number; keyOf: (x: T, i: number) => string }) {
  const [n, setN] = useState(page);
  const shown = rows.slice(0, n);
  return (
    <div>
      <div className="hidden md:block">
        <table className="tbl">
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c.k}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((x, i) => (
              <tr key={keyOf(x, i)}>
                {cols.map((c) => (
                  <td key={c.k} className={c.w}>
                    {c.r(x, i)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="md:hidden border-t-2 border-ink">
        {shown.map((x, i) => (
          <div key={keyOf(x, i)} className="py-3 border-b border-dashed border-rule">
            <div className="font-bold text-[14px] break-all num">{cols[0].r(x, i)}</div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
              {cols.slice(1).map((c) => (
                <div key={c.k} className="min-w-0">
                  <dt className="zh-label !text-[12px] !tracking-[0.04em] !font-medium">{c.label}</dt>
                  <dd className="num text-[13px] break-all">{c.r(x, i)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      {n < rows.length && (
        <div className="mt-3 flex gap-3 items-center">
          <button className="btn" onClick={() => setN((v) => v + 40)}>
            再显示 40 行
          </button>
          <button className="btn" onClick={() => setN(rows.length)}>
            全部 {rows.length} 行
          </button>
          <span className="label">
            {shown.length} / {rows.length}
          </span>
        </div>
      )}
    </div>
  );
}

function Check({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="flex gap-2.5 items-start text-[13.5px] leading-[1.7]">
      <span className={`mt-[3px] inline-flex w-[18px] h-[18px] shrink-0 items-center justify-center border-2 font-black text-[12px] ${ok ? "border-jade text-jade" : "border-cinnabar text-cinnabar"}`}>{ok ? "✓" : "✕"}</span>
      <span>{children}</span>
    </li>
  );
}

const ASSUME: { tag: string; tone: string; t: ReactNode }[] = [
  { tag: "已核", tone: "text-jade", t: <>价格取各家<b>官方标价</b>（见「叁」），不含税、批量折扣；Hy4 / Hy4 Flash 的限时五折默认不计，可在口径里打开。</> },
  { tag: "推断", tone: "text-gold", t: <>「实付 $0」来自额度快照：20 个账号的套餐全是 Free / 免费 / Trial / 奖励积分。导出包没有任何支付记录；若你有付费，请在口径里填入实际支出。</> },
  { tag: "估算", tone: "text-cinnabar", t: <>输入 / 输出拆分：总览文件列出了「07_原始请求明细.jsonl」，但压缩包里<b>没有这个文件</b>。模型维度因此只有「总 token」与「缓存命中」。每个渠道的真实输出总量来自账号汇总，我把它按 token 占比分摊给该渠道下各模型（最大余数法，总和与导出逐 token 相等；单行输出不超过 总 token − 缓存命中）。</> },
  { tag: "假设", tone: "text-cinnabar", t: <>DeepSeek 峰 / 闲时按 UTC 小时划分，导出只到「天」。周末恒按闲时（官方规则）；工作日用「峰时占比」滑杆，默认 7/24。区间两端分别是全闲时 / 全峰时。</> },
  { tag: "推断", tone: "text-gold", t: <>trae 通道缓存命中恒为 0，判断为不上报。默认按同模型其它通道的命中率补估，也可改成按上报（全未命中）。</> },
  { tag: "推断", tone: "text-gold", t: <>模型归并：hy3-b / hy3-c / hy3-x / hy3v → Hy3；hy4free / hy4std → Hy4；kimi-k3-1 → Kimi K3.1 Pro；space-bunny → MiniMax M3.1 Flash（隐名预览版）；deepseek-v4-flash-1017 / -max / -sg → DeepSeek V4.1 Flash；请求名 kimi-k3.1-pro 经 raccoon 实际由 sn-kimi-k3 承接，按 Kimi K3 计价。</> },
  { tag: "已核", tone: "text-jade", t: <>按天表里的模型名是<b>上游真实模型名</b>（已与按模型表逐项对过）。按天表只含 API 密钥流量，缺 {int(DATA.internalTotals.requests)} 个内部流量请求（{int(DATA.internalTotals.tokens)} token），总额含它们、按天图不含。</> },
  { tag: "未计", tone: "text-ink-3", t: <>缓存写入费（Kimi、Claude）、缓存存储费（Z.ai、Gemini）、各家免费额度、税费——导出里没有对应数据，均未计入，因此总额偏保守。未能归并到官方价的 129,633 个 token（高级、auto、Step-5-Preview 等）不计价。</> },
];

export default function Method() {
  const { res } = useScenario();
  const T = DATA.totals;
  const [tab, setTab] = useState<"day" | "model" | "prov" | "client">("day");
  const [q, setQ] = useState("");
  const [hideZero, setHideZero] = useState(true);

  const checks = useMemo(() => {
    const sum = (f: (r: (typeof DATA.rows)[number]) => number) => DATA.rows.reduce((s, r) => s + f(r), 0);
    const dayTok = DATA.days.reduce((s, d) => s + d.tokens, 0);
    const gw = DATA.providers.reduce((s, p) => s + p.gwCost, 0);
    return [
      { ok: sum((r) => r.t) === T.tokens, t: `按模型表 token 之和 ${int(sum((r) => r.t))} = 总览 ${int(T.tokens)}` },
      { ok: sum((r) => r.c) === T.cache, t: `缓存命中之和 ${int(sum((r) => r.c))} = 总览 ${int(T.cache)}` },
      { ok: sum((r) => r.o) === T.out, t: `分摊后的输出之和 ${int(sum((r) => r.o))} = 账号表输出之和 ${int(T.out)}` },
      { ok: T.inp + T.out === T.tokens, t: `输入 + 输出 = ${int(T.inp + T.out)} = 总 token` },
      { ok: dayTok + DATA.internalTotals.tokens === T.tokens, t: `按天 token ${int(dayTok)} + 内部流量 ${int(DATA.internalTotals.tokens)} = 总览` },
      { ok: Math.abs(gw - 451.8634) < 0.001, t: `渠道网关自记费用之和 ${usd(gw, 4)} ≈ 总览 $451.8634` },
      { ok: Math.abs(res.daily.reduce((a, b) => a + b, 0) - res.total) < 1e-6, t: `22 天官方价之和 ${usd(res.daily.reduce((a, b) => a + b, 0), 4)} = 总额 ${usd(res.total, 4)}` },
      { ok: Math.abs(Object.values(res.provCost).reduce((a, b) => a + b, 0) - res.total) < 1e-6, t: `各渠道官方价之和 = 总额` },
    ];
  }, [res, T]);

  const modelRows = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return DATA.rows
      .map((r, i) => ({ r, cost: res.rowCost[i], i }))
      .filter((x) => (!hideZero || x.r.t > 0) && (!ql || `${x.r.req} ${x.r.up} ${x.r.p}`.toLowerCase().includes(ql)))
      .sort((a, b) => b.r.t - a.r.t);
  }, [q, hideZero, res]);

  const tabs: [typeof tab, string][] = [
    ["day", "按天"],
    ["model", "按模型"],
    ["prov", "按渠道"],
    ["client", "按客户端"],
  ];

  return (
    <Sheet id="fa" no="玖" kicker="METHOD & RAW DATA" title={<>口径、来源，<br className="sm:hidden" />和全部原始数据</>} lede="哪些数是读出来的，哪些是算出来的，哪些只是假设——全部摊开。下面的表格是导出包里的原始数字加上当前口径下的官方价。">
      <div className="grid xl:grid-cols-12 gap-x-14 gap-y-12">
        <div className="xl:col-span-7">
          <div className="label mb-3">口径清单</div>
          <ol className="border-t-2 border-ink">
            {ASSUME.map((a, i) => (
              <Reveal key={i} as="li" className="py-3.5 border-b border-dashed border-rule flex gap-4">
                <span className="num text-ink-3 text-[13px] w-5 shrink-0 pt-0.5">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0">
                  <span className={`tag ${a.tone} mb-1.5`}>{a.tag}</span>
                  <p className="text-[14.5px] leading-[1.85] text-ink-2">{a.t}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <div className="xl:col-span-5 space-y-10">
          <Reveal>
            <div className="label mb-3">自检 · 页面里的数与导出文件对得上吗</div>
            <ul className="space-y-2.5">
              {checks.map((c, i) => (
                <Check key={i} ok={c.ok}>
                  {c.t}
                </Check>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <div className="label mb-3">官方价来源（{FAMS.length} 个计价族）</div>
            <ul className="space-y-2 text-[13px]">
              {Array.from(new Map(FAMS.flatMap((f) => f.sources.map((s) => [s.url, { ...s, st: f.status }] as const))).values()).map((s) => (
                <li key={s.url} className="flex gap-2 items-start">
                  <span className={`tag shrink-0 ${s.st === "verified" ? "text-jade" : s.st === "relayed" ? "text-gold" : "text-cinnabar"}`}>{STATUS_LABEL[s.st]}</span>
                  <a className="src min-w-0" href={s.url} target="_blank" rel="noreferrer">
                    {s.url.replace("https://", "")}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-[12.5px] text-ink-3 leading-[1.75] mt-3">价格检索于 2026 年 12 月初。Gemini 3.8 Flash 为 introductory 价（至 2026-12-31 有效，2027-01-01 起翻倍）。官方价随时会调整。</p>
          </Reveal>
        </div>
      </div>

      <div className="mt-16">
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {tabs.map(([k, l]) => (
            <button key={k} className={`btn ${tab === k ? "on" : ""}`} aria-pressed={tab === k} onClick={() => setTab(k)}>
              {l}
            </button>
          ))}
          <span className="label ml-2">原始数据 · 官方价列随口径变化</span>
        </div>

        {tab === "day" && (
          <DataTable
            keyOf={(x) => x.d.date}
            rows={DATA.days.map((d, i) => ({ d, cost: res.daily[i] }))}
            page={30}
            cols={[
              { k: "date", label: "日期", r: (x) => x.d.date },
              { k: "rq", label: "请求", r: (x) => int(x.d.requests) },
              { k: "ok", label: "成功", r: (x) => int(x.d.ok) },
              { k: "tk", label: "总 token", r: (x) => int(x.d.tokens) },
              { k: "c", label: "缓存命中", r: (x) => int(x.d.cache) },
              { k: "h", label: "命中率", r: (x) => pct(x.d.cache / x.d.cacheInput, 1) },
              { k: "$", label: "官方价 $", r: (x) => <b>{usd(x.cost)}</b> },
              { k: "g", label: "网关自记 $", r: (x) => usd(x.d.gwCost, 4) },
              { k: "u", label: "未定价请求", r: (x) => int(x.d.unpriced) },
            ]}
          />
        )}
        {tab === "model" && (
          <>
            <div className="flex flex-wrap gap-3 items-center mb-4">
              <input aria-label="筛选模型" placeholder="筛选：模型名 / 渠道，如 glm、trae、hy4" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 min-w-[200px] min-h-10 px-3 border border-ink bg-white/60 text-[14px]" />
              <button className={`btn ${hideZero ? "on" : ""}`} aria-pressed={hideZero} onClick={() => setHideZero((x) => !x)}>
                隐藏 0 token 的行
              </button>
              <span className="label">{modelRows.length} 行</span>
            </div>
            <DataTable
              keyOf={(x) => String(x.i)}
              rows={modelRows}
              page={30}
              cols={[
                { k: "req", label: "请求模型 → 上游", r: (x) => (<><span>{x.r.req || "（空）"}</span><span className="text-ink-3"> → {x.r.up || "（空）"}</span></>) },
                { k: "p", label: "渠道", r: (x) => x.r.p || "（空）" },
                { k: "rq", label: "请求", r: (x) => int(x.r.rq) },
                { k: "ok", label: "成功", r: (x) => int(x.r.ok) },
                { k: "t", label: "总 token", r: (x) => int(x.r.t) },
                { k: "c", label: "缓存命中", r: (x) => int(x.r.c) },
                { k: "o", label: "输出（分摊）", r: (x) => int(x.r.o) },
                { k: "f", label: "计价族", r: (x) => (x.r.fam ? FAMS.find((f) => f.key === x.r.fam)!.name : "未计价") },
                { k: "$", label: "官方价 $", r: (x) => <b>{x.cost ? usdAuto(x.cost) : "—"}</b> },
                { k: "g", label: "网关 $", r: (x) => (x.r.gc ? usdAuto(x.r.gc) : "—") },
              ]}
            />
          </>
        )}
        {tab === "prov" && (
          <DataTable
            keyOf={(p) => p.provider}
            rows={DATA.providers.slice().sort((a, b) => b.tokens - a.tokens)}
            page={30}
            cols={[
              { k: "p", label: "渠道", r: (p) => p.provider },
              { k: "rq", label: "请求", r: (p) => int(p.requests) },
              { k: "ok", label: "成功率", r: (p) => pct(p.ok / p.requests, 1) },
              { k: "in", label: "输入 token", r: (p) => int(p.inp) },
              { k: "out", label: "输出 token", r: (p) => int(p.out) },
              { k: "c", label: "缓存命中", r: (p) => int(p.cache) },
              { k: "ms", label: "平均耗时", r: (p) => `${fix(p.avgMs / 1000, 1)}s` },
              { k: "$", label: "官方价 $", r: (p) => <b>{res.provCost[p.provider] ? usd(res.provCost[p.provider]) : "—"}</b> },
              { k: "g", label: "网关 $", r: (p) => usdAuto(p.gwCost) },
            ]}
          />
        )}
        {tab === "client" && (
          <DataTable
            keyOf={(c) => c.client}
            rows={DATA.clients}
            cols={[
              { k: "c", label: "客户端", r: (c) => c.client },
              { k: "rq", label: "请求", r: (c) => int(c.requests) },
              { k: "ok", label: "成功", r: (c) => int(c.ok) },
              { k: "t", label: "总 token", r: (c) => int(c.tokens) },
              { k: "p", label: "prompt（来自按天原始文件）", r: (c) => int(c.prompt) },
              { k: "co", label: "completion", r: (c) => int(c.completion) },
              { k: "c2", label: "缓存命中", r: (c) => int(c.cache) },
              { k: "g", label: "网关 $", r: (c) => usdAuto(c.gwCost) },
              { k: "d", label: "首次 → 最后", r: (c) => `${c.first.slice(5)} → ${c.last.slice(5)}` },
            ]}
          />
        )}
      </div>

      <div className="mt-14">
        <Note>
          数据：Agent2API 本地库（agent2api.db，只读导出）于 {DATA.meta.exportedAt} 导出，覆盖 {DATA.meta.from_} 至 {DATA.meta.to}，共 {DATA.meta.activeDays} 天。整页纯静态，数据与计算均在浏览器内完成，不联网、不上传。
        </Note>
      </div>
      <footer className="mt-16 pt-6 border-t-2 border-ink flex flex-wrap items-baseline justify-between gap-3 pb-24">
        <div className="font-display font-black text-[22px]">Agent2API <span className="zh-label">用量对账单</span></div>
        <div className="label">官方价合计 {usd(res.total)} · 总 token {int(T.tokens)}</div>
      </footer>
    </Sheet>
  );
}
