import { DATA, reprice } from "../lib/engine";
import { FAM_BY_KEY, REFERENCE } from "../data/prices";
import { daxie, fix, int, mtok, usd } from "../lib/format";
import { Reveal, useInView, useScenario } from "../lib/hooks";
import { Sheet } from "./Sheet";

const trim = (n: number) => {
  const s = n >= 1 ? n.toFixed(3) : n >= 0.01 ? n.toFixed(4) : n.toFixed(5);
  return s.replace(/0+$/, "").replace(/\.$/, "");
};

function Barcode({ seed }: { seed: string }) {
  const bars: number[] = [];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  for (let i = 0; i < 64; i++) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    bars.push(1 + ((h >>> 7) & 3));
  }
  let x = 0;
  return (
    <svg viewBox="0 0 260 44" width="100%" height="44" preserveAspectRatio="none" aria-hidden>
      {bars.map((b, i) => {
        const el = i % 2 === 0 ? <rect key={i} x={x} y="0" width={b} height="44" fill="#1c1814" /> : null;
        x += b + (i % 2 === 0 ? 0 : 0);
        return el;
      })}
    </svg>
  );
}

export default function Invoice() {
  const { res, sc, saved } = useScenario();
  const [ref, seen] = useInView<HTMLDivElement>("0px 0px -20% 0px");
  const T = DATA.totals;
  let n = 0;
  const li = () => ({ ["--i" as string]: n++ } as React.CSSProperties);
  const fams = res.fams.filter((f) => f.cost > 0.005);
  const dsRate = res.byFam["ds-flash"];
  const perReq = res.total / T.requests;
  const refs = REFERENCE.map((k) => ({ f: FAM_BY_KEY[k], v: reprice(res, FAM_BY_KEY[k]) }));

  return (
    <Sheet
      id="dan"
      no="肆"
      kicker="ITEMIZED BILL"
      title={<>一张打出来的<br className="sm:hidden" />官方价账单</>}
      lede="如果这 124 亿个 token 是直接付给各家官方的，账单会长这样：每个模型三行——未命中的输入、命中缓存的输入、输出——数量乘单价，逐行相加。"
    >
      <div className="grid lg:grid-cols-12 gap-x-12 gap-y-12 items-start">
        <div className="lg:col-span-5 lg:order-1 order-2 space-y-8 lg:sticky lg:top-8">
          <Reveal>
            <div className="label mb-2">怎么读这张单</div>
            <ol className="space-y-4 text-[15px] leading-[1.8]">
              <li className="flex gap-3">
                <b className="chap-no !w-8 !h-8 !text-[16px] shrink-0 mt-0.5">一</b>
                <span>
                  <b>输入 = 未命中 + 命中。</b>命中缓存的部分按「缓存命中价」计，通常只有输入价的 2%–20%。
                </span>
              </li>
              <li className="flex gap-3">
                <b className="chap-no !w-8 !h-8 !text-[16px] shrink-0 mt-0.5">二</b>
                <span>
                  <b>输出单独计价</b>，是输入价的 2–5 倍。它在 token 里只占 {fix((T.out / T.tokens) * 100, 2)}%，在账单里的份量见「伍 · 缓存」。
                </span>
              </li>
              <li className="flex gap-3">
                <b className="chap-no !w-8 !h-8 !text-[16px] shrink-0 mt-0.5">三</b>
                <span>
                  <b>DeepSeek 一行的单价是混合价</b>（峰时、闲时按口径加权），所以出现 ${trim(dsRate.eff.in)} 这类介于两档之间的数。
                </span>
              </li>
            </ol>
          </Reveal>

          <Reveal>
            <div className="cell p-5">
              <div className="label mb-3">折算</div>
              <dl className="grid grid-cols-2 gap-y-4 gap-x-4">
                {[
                  ["每百万 token", usd((res.total / res.pricedTokens) * 1e6, 4)],
                  ["每个请求", usd(perReq, 4)],
                  ["每天", usd(res.total / DATA.meta.activeDays, 2)],
                  ["每亿 token", usd((res.total / res.pricedTokens) * 1e8, 2)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="zh-label !text-[12px]">{k}</dt>
                    <dd className="disp font-extrabold text-[26px] leading-tight num-disp">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal>
            <div>
              <div className="label mb-2">假设性对照 · 同一份 token 结构换别家的官方价</div>
              <div className="border-t-2 border-ink">
                {refs.map((r) => (
                  <div key={r.f.key} className="flex justify-between items-baseline py-2.5 border-b border-dashed border-rule gap-3">
                    <span className="inline-flex items-center gap-2 text-[14px]">
                      <i className="inline-block w-2.5 h-2.5 rotate-45" style={{ background: r.f.color }} />
                      {r.f.name}
                    </span>
                    <span className="num font-semibold text-[15px]">{usd(r.v, 0)}</span>
                  </div>
                ))}
                <div className="flex justify-between items-baseline py-2.5 gap-3">
                  <span className="text-[14px] font-bold">本次实际混合模型</span>
                  <span className="num font-bold text-[15px] text-cinnabar">{usd(res.total, 0)}</span>
                </div>
              </div>
              <p className="text-[12.5px] text-ink-3 leading-[1.75] mt-2">仅是量级参照：同样的命中 / 未命中 / 输出 token 数，套用该模型官方标价（不含其缓存写入费）。不代表那些模型能等效完成这些任务。</p>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7 lg:order-2 order-1">
          <div ref={ref} className="max-w-[560px] mx-auto lg:mx-0 lg:ml-auto relative">
            <div className={`receipt ${seen ? "printing" : ""}`}>
              <div className="text-center print-line" style={li()}>
                <div className="font-extrabold text-[17px] tracking-[0.18em]">AGENT2API</div>
                <div className="font-serif font-bold text-[15px] tracking-[0.3em] mt-0.5">官方价模拟账单</div>
                <div className="text-[12px] opacity-70 mt-1">BILL AT OFFICIAL LIST PRICES</div>
              </div>
              <div className="dash print-line" style={li()} />
              <div className="flex justify-between text-[12px] print-line" style={li()}>
                <span>期间</span>
                <span>{DATA.meta.from_} ~ {DATA.meta.to}</span>
              </div>
              <div className="flex justify-between text-[12px] print-line" style={li()}>
                <span>请求 / token</span>
                <span>{int(T.requests)} / {mtok(T.tokens, 0)}</span>
              </div>
              <div className="dash print-line" style={li()} />

              {fams.map((f) => (
                <div key={f.fam.key} className="mb-3">
                  <div className="flex justify-between gap-3 font-bold print-line" style={li()}>
                    <span className="truncate">◆ {f.fam.name}</span>
                    <span className="shrink-0">{usd(f.cost)}</span>
                  </div>
                  {(
                    [
                      ["未命中输入", f.miss, f.eff.in, f.costMiss],
                      ["缓存命中", f.hit, f.eff.hit, f.costHit],
                      ["输出", f.out, f.eff.out, f.costOut],
                    ] as const
                  ).map(([k, q, p, c]) =>
                    q > 0 ? (
                      <div key={k} className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-2 text-[12px] opacity-85 print-line pl-3" style={li()}>
                        <span className="truncate">
                          {k} <span className="opacity-70">{mtok(q, q < 1e5 ? 3 : 1)}</span>
                        </span>
                        <span className="opacity-70 text-right">×${trim(p)}</span>
                        <span className="text-right min-w-[64px]">{usd(c, c < 1 ? 3 : 2)}</span>
                      </div>
                    ) : null
                  )}
                </div>
              ))}

              <div className="dash print-line" style={li()} />
              <div className="flex justify-between text-[12px] print-line" style={li()}>
                <span>未能归并到官方价的 token</span>
                <span>{int(res.unpricedTokens)}（不计价）</span>
              </div>
              <div className="flex justify-between text-[12px] opacity-70 print-line" style={li()}>
                <span>无缓存应付（对照）</span>
                <span>{usd(res.noCache)}</span>
              </div>
              <div className="dash print-line" style={li()} />
              <div className="flex justify-between items-baseline font-extrabold text-[18px] print-line" style={li()}>
                <span>合计应付</span>
                <span>{usd(res.total)}</span>
              </div>
              <div className="text-[12.5px] mt-1 print-line" style={li()}>
                大写：美元{daxie(res.total)}
              </div>
              <div className="dash print-line" style={li()} />
              <div className="flex justify-between text-[14px] print-line" style={li()}>
                <span>实付</span>
                <span>{usd(sc.paid)}</span>
              </div>
              <div className="flex justify-between items-baseline font-extrabold text-[20px] text-[#b8321d] print-line" style={li()}>
                <span>反代省下</span>
                <span>{usd(saved)}</span>
              </div>
              <div className="mt-5 print-line" style={li()}>
                <Barcode seed={`${DATA.meta.from_}${DATA.meta.to}${res.total.toFixed(2)}`} />
                <div className="text-center text-[12px] tracking-[0.16em] mt-1.5 opacity-70">THANK YOU FOR NOT PAYING</div>
              </div>
            </div>
            <div
              className="absolute right-5 bottom-44 sm:right-8 pointer-events-none"
              style={{ transform: "rotate(-14deg)", opacity: seen ? 0.9 : 0, transition: "opacity .5s 2.2s", mixBlendMode: "multiply" }}
            >
              <div className="border-[3px] border-[#b8321d] text-[#b8321d] px-3 py-1 font-serif font-black text-[28px] tracking-[0.2em] rounded-[3px]" style={{ boxShadow: "inset 0 0 0 2px #fbf8f0, inset 0 0 0 3px rgba(184,50,29,.6)" }}>
                已省
              </div>
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
