import { DATA } from "../lib/engine";
import { fix, int, pct, usd } from "../lib/format";
import { Reveal, useScenario, useSize } from "../lib/hooks";
import { Note, Sheet } from "./Sheet";

function Waterfall() {
  const { res } = useScenario();
  const [ref, w] = useSize<HTMLDivElement>();
  const H = 320;
  const T = 34;
  const B = 56;
  const top = res.noCache;
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const colW = Math.min(110, (w - 24) / 3.4);
  const gap = (w - colW * 3) / 4;
  const xs = [gap, gap * 2 + colW, gap * 3 + colW * 2];
  const bars = [
    { x: xs[0], y0: 0, y1: top, c: "#1b1713", l1: "不用缓存", l2: "应付", v: top },
    { x: xs[1], y0: res.total, y1: top, c: "#2f7a5a", l1: "缓存折扣", l2: "省掉", v: top - res.total },
    { x: xs[2], y0: 0, y1: res.total, c: "#c2402a", l1: "实际", l2: "应付", v: res.total },
  ];
  return (
    <div ref={ref} className="w-full">
      {w > 0 && (
        <svg width={w} height={H} role="img" aria-label="缓存折扣瀑布图" style={{ display: "block" }}>
          <line x1="0" x2={w} y1={y(0)} y2={y(0)} stroke="#1b1713" />
          {bars.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={y(b.y1)} width={colW} height={y(b.y0) - y(b.y1)} fill={b.c} style={{ transition: "all .6s" }} />
              <text x={b.x + colW / 2} y={y(b.y1) - 9} textAnchor="middle" fontFamily="Fraunces, serif" fontWeight="800" fontSize="20" fill={b.c}>
                {i === 1 ? "−" : ""}{usd(b.v, 0)}
              </text>
              <text x={b.x + colW / 2} y={H - 32} textAnchor="middle" fontFamily="Noto Serif SC, serif" fontWeight="700" fontSize="14" fill="#1b1713">{b.l1}</text>
              <text x={b.x + colW / 2} y={H - 13} textAnchor="middle" fontFamily="Noto Serif SC, serif" fontSize="13" fill="#695f4f">{b.l2}</text>
            </g>
          ))}
          <path d={`M${xs[0] + colW},${y(top)} H${xs[1]}`} stroke="#1b1713" strokeDasharray="3 3" />
          <path d={`M${xs[1] + colW},${y(res.total)} H${xs[2]}`} stroke="#1b1713" strokeDasharray="3 3" />
        </svg>
      )}
    </div>
  );
}

function Pair({ label, parts }: { label: string; parts: { k: string; v: number; c: string }[] }) {
  const tot = parts.reduce((s, p) => s + p.v, 0);
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="font-bold text-[15px]">{label}</span>
      </div>
      <div className="flex h-11 border border-ink overflow-hidden">
        {parts.map((p) => (
          <div key={p.k} style={{ width: `${(p.v / tot) * 100}%`, background: p.c, minWidth: p.v / tot > 0.001 ? 3 : 0, transition: "width .6s" }} title={`${p.k} ${pct(p.v / tot, 2)}`} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-[13px]">
        {parts.map((p) => (
          <span key={p.k} className="inline-flex items-center gap-1.5">
            <i className="inline-block w-2.5 h-2.5" style={{ background: p.c }} />
            {p.k} <b className="num">{pct(p.v / tot, p.v / tot < 0.01 ? 2 : 1)}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Cache() {
  const { res } = useScenario();
  const inp = res.miss + res.hit;
  const cHit = res.fams.reduce((s, f) => s + f.costHit, 0);
  const cMiss = res.fams.reduce((s, f) => s + f.costMiss, 0);
  const cOut = res.fams.reduce((s, f) => s + f.costOut, 0);
  const T = DATA.totals;
  const provs = DATA.providers.filter((p) => p.inp > 0).sort((a, b) => b.tokens - a.tokens);
  const unreported = provs.filter((p) => p.cache === 0 && p.tokens > 1e6);
  const estHit = res.fams.reduce((s, f) => s + f.estimatedHit, 0);

  return (
    <Sheet
      id="cun"
      no="伍"
      kicker="PROMPT CACHE"
      title={<>{Math.round((res.hit / inp) * 100)}% 的输入没花全价，<br />输出只占 {pct(res.out / res.pricedTokens, 1)} 却不便宜</>}
      lede="Agent 一轮轮把整段上下文重新发一遍，前缀基本不变。各家都会把这段前缀缓存起来，下次命中时只收一小笔钱。这批流量的命中率很高，这是官方价账单没有被放大成几千美元的原因。"
    >
      <div className="grid lg:grid-cols-12 gap-x-12 gap-y-12">
        <div className="lg:col-span-6 space-y-9">
          <Reveal>
            <div className="label mb-3">token 的构成 与 金额的构成</div>
            <div className="space-y-7">
              <Pair
                label={`token · ${int(res.pricedTokens)}`}
                parts={[
                  { k: "缓存命中", v: res.hit, c: "#2f7a5a" },
                  { k: "未命中输入", v: res.miss, c: "#c9a14a" },
                  { k: "输出", v: res.out, c: "#c2402a" },
                ]}
              />
              <Pair
                label={`金额 · ${usd(res.total)}`}
                parts={[
                  { k: "缓存命中", v: cHit, c: "#2f7a5a" },
                  { k: "未命中输入", v: cMiss, c: "#c9a14a" },
                  { k: "输出", v: cOut, c: "#c2402a" },
                ]}
              />
            </div>
            <p className="mt-6 text-[15px] leading-[1.85] text-ink-2 max-w-[56ch]">
              <b className="text-jade">{pct(res.hit / res.pricedTokens, 1)}</b> 的 token 来自缓存命中，却只占金额的 <b className="num text-jade">{pct(cHit / res.total, 1)}</b>；
              输出只有 <b className="num text-cinnabar">{pct(res.out / res.pricedTokens, 2)}</b> 的 token，却吃掉 <b className="num text-cinnabar">{pct(cOut / res.total, 1)}</b> 的金额。
              未命中输入占 token 的 {pct(res.miss / res.pricedTokens, 1)}、金额的 {pct(cMiss / res.total, 1)}。
            </p>
          </Reveal>

          <Reveal>
            <Note tone="cinnabar">
              <b>trae</b>（{unreported.map((u) => `${fix(u.tokens / 1e8, 2)} 亿`).join("、")} token）命中恒为 0，条纹示意。同模型在其它通道的命中率是 70%–98%，更像是 trae 不上报缓存字段。默认口径按同模型其它通道的命中率补估 {int(estHit)} token 的命中；改成「按上报」，总额会明显抬高。
            </Note>
          </Reveal>
        </div>

        <div className="lg:col-span-6 space-y-9">
        <Reveal>
          <div className="cell p-5 sm:p-7">
            <div className="label">缓存替这批流量省的钱（官方价口径）</div>
            <div className="mt-2 mb-1">
              <Waterfall />
            </div>
            <p className="text-[13.5px] leading-[1.85] text-ink-2 mt-3">
              如果这 {int(inp)} 个输入 token 一个都没命中缓存，官方价应付 <b className="num">{usd(res.noCache)}</b>；缓存折扣替官方账单抹掉 <b className="num text-jade">{usd(res.noCache - res.total)}</b>（{pct((res.noCache - res.total) / res.noCache, 0)}）。
              总命中率 {pct(T.cache / T.inp, 2)} 是导出文件里的原始数字（命中 {int(T.cache)} ÷ 输入 {int(T.inp)}），其中含 trae 的 0。
            </p>
          </div>
        </Reveal>
          <Reveal>
            <div className="label mb-3">各渠道的缓存命中率（命中 ÷ 输入）</div>
            <div className="space-y-1.5">
              {provs.map((p) => {
                const r = p.cache / p.inp;
                const un = p.cache === 0 && p.tokens > 1e6;
                return (
                  <div key={p.provider} className="grid grid-cols-[112px_minmax(0,1fr)_56px] items-center gap-3 min-h-[26px]">
                    <span className="num text-[12px] truncate">{p.provider}</span>
                    <div className="h-[14px] bg-paper-3/70 relative">
                      <div className="absolute inset-y-0 left-0" style={{ width: un ? "100%" : `${r * 100}%`, background: un ? "repeating-linear-gradient(45deg,rgba(194,64,42,.55),rgba(194,64,42,.55) 3px,rgba(224,131,111,.25) 3px,rgba(224,131,111,.25) 6px)" : "#2f7a5a", transition: "width .8s" }} />
                    </div>
                    <span className="num text-[12px] text-right">{un ? "未报" : pct(r, 1)}</span>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </Sheet>
  );
}
