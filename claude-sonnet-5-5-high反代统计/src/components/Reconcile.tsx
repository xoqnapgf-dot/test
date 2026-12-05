import { DATA } from "../lib/engine";
import { FAM_BY_KEY } from "../data/prices";
import { fix, int, pct, usd } from "../lib/format";
import { Reveal, useScenario } from "../lib/hooks";
import { Note, Sheet } from "./Sheet";

function Stack({ label, total, parts }: { label: string; total: number; parts: { k: string; v: number; c: string }[] }) {
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="font-bold text-[15px]">{label}</span>
        <span className="disp font-extrabold text-[28px] leading-none num-disp">{usd(total)}</span>
      </div>
      <div className="flex h-12 border border-ink">
        {parts.map((p) => (
          <div key={p.k} title={`${p.k} ${usd(p.v)}`} style={{ width: `${(p.v / total) * 100}%`, background: p.c, transition: "width .6s" }} />
        ))}
      </div>
    </div>
  );
}

export default function Reconcile() {
  const { res } = useScenario();
  const T = DATA.totals;
  const gwBy: Record<string, { cost: number; tokens: number; priced: number }> = {};
  for (const r of DATA.rows) {
    if (!r.fam) continue;
    const g = (gwBy[r.fam] ||= { cost: 0, tokens: 0, priced: 0 });
    g.cost += r.gc;
    g.tokens += r.t;
    if (r.gc > 0) g.priced += r.t;
  }
  const gwOther = T.gwCost - Object.values(gwBy).reduce((s, g) => s + g.cost, 0);
  const famRows = res.fams.map((f) => ({ f, g: gwBy[f.fam.key] }));
  const glm = res.byFam["glm-5.3-flash"];
  const fx = FAM_BY_KEY["glm-5.3-flashx"].rate;
  const glmAsX = (glm.miss * fx.in + glm.hit * fx.hit + glm.out * fx.out) / 1e6;
  const ds = gwBy["ds-flash"];

  const reason = (k: string, g: { cost: number; tokens: number; priced: number }) => {
    if (k === "ds-flash") return `网关只给「原名」通道记价（codearts / workbuddy / loomy），且价格≈闲时价；ds-flash 别名通道（trae、raccoon、workbuddy-intl 等）记 $0。已计价 token 仅 ${pct(g.priced / g.tokens, 1)}。`;
    if (k === "glm-5.3-flash") return `网关记价与 GLM-5.3-FlashX 的价吻合：按 FlashX 价复算为 ${usd(glmAsX)}，网关记 ${usd(g.cost)}。名字是 Flash，价却是 FlashX。`;
    if (g.cost === 0 || g.priced / g.tokens < 0.01) return "网关没有这个模型的价目（免费档），基本记 $0。";
    if (g.priced / g.tokens < 0.9) return `网关只对 ${pct(g.priced / g.tokens, 0)} 的 token 记了价。`;
    if (k === "mimo-v2.6-pro") return "网关对 trae 通道的 38.9M token 按「全未命中」整价记账，没有缓存折扣。";
    return "基本在同一量级，差异来自缓存与输入输出拆分口径。";
  };

  return (
    <Sheet
      id="dui"
      no="捌"
      kicker="RECONCILIATION"
      title={<>网关自己记的 $451.86，<br />为什么不能当答案</>}
      lede={
        <>
          导出里每条记录都带一个「费用」，合计 <b className="num text-ink">{usd(T.gwCost, 4)}</b>。那是网关<b>自带价目表</b>的估价：有的模型没价目（记 $0），有的价目和官方页对不上。它和官方价总额数值上接近，却是两种东西——下面是逐项对账。
        </>
      }
    >
      <Reveal>
        <div className="grid lg:grid-cols-2 gap-x-14 gap-y-8 max-w-[1100px]">
          <Stack
            label="网关自记（导出里的「费用 USD」）"
            total={T.gwCost}
            parts={[
              ...res.fams.filter((f) => gwBy[f.fam.key]?.cost > 0).map((f) => ({ k: f.fam.name, v: gwBy[f.fam.key].cost, c: f.fam.color })),
              ...(gwOther > 0.0005 ? [{ k: "未归并", v: gwOther, c: "#bdb29c" }] : []),
            ]}
          />
          <Stack label="官方标价重算（当前口径）" total={res.total} parts={res.fams.filter((f) => f.cost > 0).map((f) => ({ k: f.fam.name, v: f.cost, c: f.fam.color }))} />
        </div>
        <p className="num text-[12px] text-ink-3 mt-2">两条色带同一色板，色块宽度 = 占该条总额的比例。网关一条里 GLM-5.3-Flash 的蓝占了七成。</p>
      </Reveal>

      <div className="mt-12 border-t-2 border-ink">
        <div className="hidden md:grid grid-cols-[1.25fr_0.8fr_0.8fr_0.8fr_2.6fr] gap-x-4 py-2 zh-label !text-[12px] border-b border-ink/50 [&>*:not(:first-child):not(:last-child)]:text-right">
          <span>模型</span>
          <span>token</span>
          <span>网关自记</span>
          <span>官方价重算</span>
          <span>差异的原因</span>
        </div>
        {famRows.map(({ f, g }, i) => (
          <Reveal key={f.fam.key} delay={Math.min(i, 8) * 30}>
            <div className="py-3.5 border-b border-dashed border-rule md:grid md:grid-cols-[1.25fr_0.8fr_0.8fr_0.8fr_2.6fr] gap-x-4 items-start">
              <div className="flex items-center gap-2.5 font-bold text-[15px]">
                <i className="inline-block w-3 h-3 rotate-45 shrink-0" style={{ background: f.fam.color }} />
                {f.fam.name}
              </div>
              <div className="num text-[13px] md:text-right mt-1 md:mt-0 flex justify-between md:block"><span className="md:hidden text-ink-3">token</span>{fix(f.tokens / 1e6, 1)}M</div>
              <div className="num text-[13px] md:text-right flex justify-between md:block"><span className="md:hidden text-ink-3">网关自记</span>{usd(g?.cost ?? 0)}</div>
              <div className="num text-[13px] md:text-right font-bold flex justify-between md:block"><span className="md:hidden text-ink-3 font-normal">官方价重算</span>{usd(f.cost)}</div>
              <p className="text-[13px] text-ink-2 leading-[1.75] mt-1.5 md:mt-0">{g ? reason(f.fam.key, g) : ""}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-10 grid lg:grid-cols-3 gap-6">
        {[
          { k: "网关标记「未定价」的请求", v: int(T.unpricedDaily), s: `占按天表请求的 ${pct(T.unpricedDaily / DATA.dailyTotals.requests, 1)}` },
          { k: "ds-flash 已被网关计价的 token", v: pct(ds.priced / ds.tokens, 1), s: `${fix(ds.priced / 1e6, 0)}M / ${fix(ds.tokens / 1e6, 0)}M` },
          { k: "GLM-5.3-Flash：网关 ÷ 官方价", v: `${fix(gwBy["glm-5.3-flash"].cost / glm.cost, 2)}×`, s: `${usd(gwBy["glm-5.3-flash"].cost)} vs ${usd(glm.cost)}` },
        ].map((x) => (
          <div key={x.k} className="cell p-5">
            <div className="zh-label !text-[12px]">{x.k}</div>
            <div className="disp font-black text-[40px] leading-tight num-disp">{x.v}</div>
            <div className="num text-[12px] text-ink-3">{x.s}</div>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <Note tone="cinnabar">
          结论：本页「省下」用的是<b>官方标价逐 token 重算</b>的金额，而不是导出里的 $451.86。两者只是碰巧在同一个量级——网关少算了别名通道的 DeepSeek 与全部免费档模型，又把 GLM-5.3-Flash 按 FlashX 价多算了约 1.5 倍。
        </Note>
      </div>
    </Sheet>
  );
}
