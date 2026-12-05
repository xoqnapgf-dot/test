import { FAMS, STATUS_LABEL } from "../data/prices";
import { fix, usd } from "../lib/format";
import { compute } from "../lib/engine";
import { Reveal, useScenario } from "../lib/hooks";
import { Note, Sheet } from "./Sheet";

const polar = (cx: number, cy: number, r: number, h: number) => {
  const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};
const arc = (cx: number, cy: number, r: number, h0: number, h1: number) => {
  const [x0, y0] = polar(cx, cy, r, h0);
  const [x1, y1] = polar(cx, cy, r, h1);
  const large = h1 - h0 > 12 ? 1 : 0;
  return `M${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1}`;
};

function Clock() {
  const S = 340;
  const c = S / 2;
  const r = 112;
  const hours = Array.from({ length: 24 }, (_, i) => i);
  return (
    <svg viewBox={`0 0 ${S} ${S}`} width="100%" style={{ maxWidth: 380, display: "block", margin: "0 auto" }} role="img" aria-label="DeepSeek 峰时钟：UTC 01–04 与 06–10 为峰时">
      <circle cx={c} cy={c} r={r} fill="none" stroke="#cdbfa3" strokeWidth="30" />
      <path d={arc(c, c, r, 1, 4)} fill="none" stroke="#c2402a" strokeWidth="30" />
      <path d={arc(c, c, r, 6, 10)} fill="none" stroke="#c2402a" strokeWidth="30" />
      {hours.map((h) => {
        const [x0, y0] = polar(c, c, r + 15, h);
        const [x1, y1] = polar(c, c, r + (h % 3 === 0 ? 24 : 19), h);
        return <line key={h} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#1b1713" strokeWidth={h % 3 === 0 ? 1.8 : 1} />;
      })}
      {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => {
        const [x, y] = polar(c, c, r - 31, h);
        const [xb, yb] = polar(c, c, r + 38, h);
        return (
          <g key={h} fontFamily="JetBrains Mono, monospace" fontSize="14">
            <text x={x} y={y + 4} textAnchor="middle" fill="#1b1713" fontWeight="600">
              {String(h).padStart(2, "0")}
            </text>
            <text x={xb} y={yb + 4} textAnchor="middle" fill="#695f4f">
              {String((h + 8) % 24).padStart(2, "0")}
            </text>
          </g>
        );
      })}
      <g textAnchor="middle" fontFamily="Noto Serif SC, serif">
        <text x={c} y={c - 14} fontSize="14" fontWeight="700" fill="#4a4237">UTC 内圈</text>
        <text x={c} y={c + 6} fontSize="14" fontWeight="700" fill="#695f4f">北京时间 外圈</text>
        <text x={c} y={c + 30} fontSize="16" fontWeight="900" fill="#c2402a">峰时 7 小时</text>
      </g>
    </svg>
  );
}

export default function Prices() {
  const { res, sc } = useScenario();
  const dsLo = compute({ ...sc, peak: 0 }).byFam["ds-flash"].cost;
  const dsHi = compute({ ...sc, peak: 1 }).byFam["ds-flash"].cost;
  return (
    <Sheet
      id="jia"
      no="叁"
      kicker="OFFICIAL PRICE SHEET"
      title={<>用谁家的价，<br className="sm:hidden" />照官方页抄</>}
      lede={
        <>
          下面 {FAMS.length} 张价签，每一张都能点到来源。「官方页已核」是我读到了官方文档原文；「官方渠道转引」是官方活动页给了摘要、多个站点一致，但没能整页读取；「待核」是只有第三方转引。价签顺序按本次账单金额从大到小。
        </>
      }
    >
      <div className="grid xl:grid-cols-12 gap-x-12 gap-y-12">
        <div className="xl:col-span-8">
          <div className="hidden md:grid grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,0.7fr))_minmax(0,1.5fr)] gap-x-4 pb-2 border-b-2 border-ink zh-label !text-[12px]">
            <span>模型</span>
            <span className="text-right">输入 / M</span>
            <span className="text-right">缓存命中 / M</span>
            <span className="text-right">输出 / M</span>
            <span className="text-right">状态 · 来源</span>
          </div>
          {[...FAMS]
            .sort((a, b) => (res.byFam[b.key]?.cost ?? -1) - (res.byFam[a.key]?.cost ?? -1))
            .map((f, i) => {
              const fr = res.byFam[f.key];
              return (
                <Reveal key={f.key} delay={Math.min(i, 8) * 40}>
                  <div className="py-4 border-b border-dashed border-rule grid md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,0.7fr))_minmax(0,1.5fr)] gap-x-4 gap-y-2 items-start">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <i className="inline-block w-3.5 h-3.5 shrink-0 rotate-45" style={{ background: f.color }} />
                        <b className="text-[16px] leading-tight">{f.name}</b>
                      </div>
                      <div className="text-[12.5px] text-ink-3 mt-1 pl-6">
                        {f.vendor} · {fr ? <span className="num">{fix(fr.tokens / 1e6, 1)}M token → <b className="text-ink">{usd(fr.cost)}</b></span> : "无用量"}
                      </div>
                    </div>
                    {([
                      ["输入", f.rate.in, f.off?.in],
                      ["缓存命中", f.rate.hit, f.off?.hit],
                      ["输出", f.rate.out, f.off?.out],
                    ] as const).map(([k, v, o]) => (
                      <div key={k} className="flex md:block justify-between md:text-right pl-6 md:pl-0">
                        <span className="md:hidden text-[13px] text-ink-3">{k}</span>
                        <div className="num font-semibold text-[15px]">
                          ${v}
                          {o !== undefined && <div className="text-[12px] text-jade font-medium">闲时 ${o}</div>}
                        </div>
                      </div>
                    ))}
                    <div className="md:text-right pl-6 md:pl-0">
                      <span className={`tag ${f.status === "verified" ? "text-jade" : f.status === "relayed" ? "text-gold" : "text-cinnabar"}`}>{STATUS_LABEL[f.status]}</span>
                      <div className="mt-1.5 space-y-0.5">
                        {f.sources.map((s) => (
                          <div key={s.url}>
                            <a className="src text-[12px]" href={s.url} target="_blank" rel="noreferrer">
                              {s.label}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                    {(f.note || f.promo) && (
                      <p className="md:col-span-5 text-[12.5px] text-ink-3 leading-[1.75] pl-6 -mt-0.5">
                        {f.note}
                        {f.promo && <span className="text-gold font-semibold"> 另：{f.promo.text}（口径面板可计入）。</span>}
                      </p>
                    )}
                  </div>
                </Reveal>
              );
            })}
        </div>

        <Reveal className="xl:col-span-4">
          <div className="cell p-5 xl:sticky xl:top-8">
            <div className="label">DeepSeek 的两种价</div>
            <h3 className="font-display font-extrabold text-[26px] leading-tight mt-1">峰时钟</h3>
            <p className="text-[13.5px] text-ink-2 leading-[1.8] mt-2">
              DeepSeek 把一天切成峰时与闲时，闲时价正好是峰时的一半。峰时只出现在<b>工作日</b>的 UTC 01–04 与 06–10，也就是北京时间 09–12 与 14–18。
            </p>
            <div className="mt-4">
              <Clock />
            </div>
            <p className="text-[13px] text-ink-3 leading-[1.8] mt-3">
              导出数据只到「天」，没有小时。所以：周末 6 天确定按闲时；工作日用「口径」里的占比滑杆估算，默认当 token 全天均匀分布（7/24）。这是本页最大的不确定项：DeepSeek V4.1 Flash 一项，全按闲时是 <b className="num text-ink">{usd(dsLo)}</b>，全按峰时是 <b className="num text-ink">{usd(dsHi)}</b>。
            </p>
          </div>
        </Reveal>
      </div>
      <div className="mt-10">
        <Note>
          所有价格均为标价（list price），不含税，不含批量折扣；Qwen 与 Z.ai 的缓存存储费、Kimi / Claude 的缓存写入费在导出数据里没有对应量，均未计入，因此本页金额是<b>偏保守的</b>。
        </Note>
      </div>
    </Sheet>
  );
}
