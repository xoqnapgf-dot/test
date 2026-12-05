import { useMemo, useState } from "react";
import { ArrowRight, Ban, Fingerprint, Hash, ListChecks, ShieldAlert, Users } from "lucide-react";
import {
  CLEARANCE, COUNTRY_CODES, DISPOSAL, GRADES, NUMBERING_RULES, TYPES, UNIT_CODES, VERACITY, WORKFLOW,
} from "../data/ims";
import { Reveal, SectionHead, VeracityBadge, useClearance } from "./ui";

/* ---------------- 编号试算器 ---------------- */
function NumberDecoder() {
  const [country, setCountry] = useState("CL");
  const [seg, setSeg] = useState("SITE");
  const [num, setNum] = useState(3);
  const segInfo = useMemo(
    () => [...TYPES, ...UNIT_CODES].find((t) => t.code === seg),
    [seg]
  );
  const countryInfo = COUNTRY_CODES.find((c) => c.code === country);
  const isUnit = UNIT_CODES.some((u) => u.code === seg);

  const selCls =
    "w-full bg-deep border border-line2 text-ink font-mono text-sm px-3 py-2.5 focus:outline-none focus:border-brass transition-colors cursor-pointer";

  return (
    <div className="border border-line bg-panel">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-line">
        <Hash size={15} className="text-brass" />
        <span className="font-display font-bold text-sm tracking-wider">编号试算器</span>
        <span className="ml-auto font-mono text-[10px] text-faint tracking-[0.2em]">NUMBERING CONSOLE</span>
      </div>
      <div className="p-5 grid sm:grid-cols-3 gap-4">
        <label className="block">
          <span className="font-mono text-[10px] tracking-[0.2em] text-sky block mb-1.5">① 国家／区域段</span>
          <select value={country} onChange={(e) => setCountry(e.target.value)} className={selCls}>
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code}>{c.code} · {c.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-mono text-[10px] tracking-[0.2em] text-brass block mb-1.5">② 类型／部门段</span>
          <select value={seg} onChange={(e) => setSeg(e.target.value)} className={selCls}>
            <optgroup label="类型码（默认）">
              {TYPES.map((t) => (
                <option key={t.code} value={t.code}>{t.code} · {t.name}</option>
              ))}
            </optgroup>
            <optgroup label="部门码（专属管辖）">
              {UNIT_CODES.map((t) => (
                <option key={t.code} value={t.code}>{t.code} · {t.name}</option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="block">
          <span className="font-mono text-[10px] tracking-[0.2em] text-teal block mb-1.5">③ 三位序号</span>
          <input
            type="number" min={1} max={999} value={num}
            onChange={(e) => setNum(Math.max(1, Math.min(999, Number(e.target.value) || 1)))}
            className={selCls}
          />
        </label>
      </div>
      <div className="px-5 pb-5">
        <div className="border border-line2 bg-deep p-4 md:p-5 text-center">
          <div className="font-mono font-semibold text-2xl md:text-4xl tracking-[0.08em] break-all">
            <span className="text-sky">{country}</span>
            <span className="text-faint">-</span>
            <span className="text-brass">{seg}</span>
            <span className="text-faint">-</span>
            <span className="text-teal">{String(num).padStart(3, "0")}</span>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 font-mono text-[10px] text-dim tracking-wider">
            <span><span className="text-sky">■</span> {countryInfo?.name}</span>
            <span><span className="text-brass">■</span> {segInfo?.name}{isUnit ? "（部门专属）" : "（类型）"}</span>
            <span><span className="text-teal">■</span> 该段第 {num} 号登记 · 永不复用</span>
          </div>
        </div>
        <p className="mt-3 font-mono text-[10px] text-faint leading-5 tracking-wider">
          示例即真实索引：CL-SITE-003 = 智利 · 地点 · 第 3 号 → 拉帕努伊摩艾石像群
        </p>
      </div>
    </div>
  );
}

export default function Grading() {
  const { level } = useClearance();
  return (
    <section id="grading" className="pt-20 md:pt-28">
      <SectionHead
        index="02"
        code="CLASSIFICATION SYSTEM"
        title="分级体系"
        en="Grading"
        desc="比同类组织简单得多，因为只有两个问题需要回答：「它是不是异常？」（真实性 A–D/U）与「我们该拿它怎么办？」（响应签级 I–IV）。两者合称双评级。"
      />

      {/* 响应签级 */}
      <Reveal className="flex items-center gap-2.5 mb-5">
        <ShieldAlert size={17} className="text-brass" />
        <h3 className="font-display font-bold text-lg">响应签级 · 白 / 蓝 / 黄 / 红</h3>
        <span className="ml-auto font-mono text-[10px] text-faint tracking-[0.2em] hidden sm:inline">SLIP GRADES I–IV</span>
      </Reveal>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 items-end">
        {GRADES.map((g, i) => (
          <Reveal key={g.grade} delay={(i + 1) as 1 | 2 | 3 | 4}>
            <div
              className="relative border bg-panel hover:bg-panel2 transition-all duration-300 hover:-translate-y-1.5 group"
              style={{ borderColor: `${g.color}44` }}
            >
              <div className="h-1.5 w-full" style={{ background: g.color, opacity: 0.85 }} />
              <div className="p-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-display font-bold text-4xl" style={{ color: g.color }}>{g.grade}</span>
                  <span className="font-display font-semibold text-sm tracking-[0.3em]" style={{ color: g.color }}>
                    {g.slip}
                  </span>
                </div>
                <div className="mt-1 font-display font-bold text-lg text-ink">{g.name}</div>
                <div className="mt-2 inline-block border px-2 py-0.5 font-mono text-[10px] tracking-wider"
                  style={{ color: g.color, borderColor: `${g.color}44` }}>
                  波及：{g.scope}
                </div>
                <p className="mt-3 text-[13px] leading-6 text-dim min-h-[72px]">{g.desc}</p>
                <p className="mt-3 pt-3 border-t border-line font-mono text-[10px] leading-5 text-faint tracking-wide">
                  {g.protocol}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-4 flex items-start gap-2.5 border border-alert/30 bg-alert/[0.05] px-4 py-3">
        <Ban size={15} className="text-alert shrink-0 mt-0.5" />
        <p className="text-[13px] leading-6 text-dim">
          <span className="text-alert font-semibold">不存在 V 级。</span>
          红签即天花板，其量级由 FR-EVT-033（1954 罗讷河雾夜）实证锚定。任何预测超出都市圈级的评估一律视为计算错误——这条规则同时约束档案与创作。
        </p>
      </Reveal>

      {/* 真实性评级 + 编号 */}
      <div className="mt-14 grid lg:grid-cols-2 gap-8 items-start">
        <div>
          <Reveal className="flex items-center gap-2.5 mb-5">
            <Fingerprint size={17} className="text-teal" />
            <h3 className="font-display font-bold text-lg">真实性评级 · A–D / U</h3>
          </Reveal>
          <div className="border border-line bg-panel divide-y divide-line">
            {VERACITY.map((v, i) => (
              <Reveal key={v.code} delay={(Math.min(i, 3) + 1) as 1 | 2 | 3 | 4}>
                <div className="flex gap-4 p-4 hover:bg-panel2/60 transition-colors">
                  <VeracityBadge code={v.code} />
                  <div className="min-w-0">
                    <span className="font-display font-semibold text-sm" style={{ color: v.color }}>{v.name}</span>
                    <p className="text-[13px] leading-6 text-dim mt-0.5">{v.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <div className="p-4">
              <div className="font-mono text-[10px] tracking-[0.2em] text-faint mb-2">全账评级占比（约）</div>
              <div className="flex h-2.5 w-full overflow-hidden border border-line">
                <div className="bg-teal/80" style={{ width: "6%" }} title="A 已证实 6%" />
                <div className="bg-brass/70" style={{ width: "17%" }} title="B 存疑 17%" />
                <div className="bg-sky/70" style={{ width: "44%" }} title="C 自然可释 44%" />
                <div className="bg-dim/50" style={{ width: "27%" }} title="D 已证伪 27%" />
                <div className="bg-violet/60" style={{ width: "6%" }} title="U 调查中 6%" />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-dim">
                <span><span className="text-teal">A</span> 6%</span>
                <span><span className="text-brass">B</span> 17%</span>
                <span><span className="text-sky">C</span> 44%</span>
                <span className="text-dim">D 27%</span>
                <span><span className="text-violet">U</span> 6%</span>
                <span className="text-faint ml-auto">C+D ≈ 71%：证伪即成果</span>
              </div>
            </div>
          </div>
        </div>
        <div>
          <Reveal className="flex items-center gap-2.5 mb-5">
            <Hash size={17} className="text-brass" />
            <h3 className="font-display font-bold text-lg">项目编号规则</h3>
            <span className="ml-auto font-mono text-[10px] text-faint tracking-[0.15em] hidden sm:inline">国家-类型/部门-序号</span>
          </Reveal>
          <Reveal delay={1}><NumberDecoder /></Reveal>
          <Reveal delay={2} className="mt-4 border border-line bg-panel p-5">
            <ul className="space-y-2.5">
              {NUMBERING_RULES.map((r, i) => (
                <li key={i} className="flex gap-3 text-[13px] leading-6 text-dim">
                  <span className="font-mono text-brass text-xs shrink-0 pt-0.5">{String(i + 1).padStart(2, "0")}</span>
                  {r}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>

      {/* 处置状态 + 权限 */}
      <div className="mt-14 grid lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-2">
          <Reveal className="flex items-center gap-2.5 mb-5">
            <ListChecks size={17} className="text-sky" />
            <h3 className="font-display font-bold text-lg">处置状态</h3>
          </Reveal>
          <div className="border border-line bg-panel divide-y divide-line">
            {DISPOSAL.map((d, i) => (
              <Reveal key={d.name} delay={(Math.min(i, 3) + 1) as 1 | 2 | 3 | 4}>
                <div className="p-4 hover:bg-panel2/60 transition-colors">
                  <span className="font-display font-semibold text-sm text-sky">{d.name}</span>
                  <p className="text-[13px] leading-6 text-dim mt-0.5">{d.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="lg:col-span-3">
          <Reveal className="flex items-center gap-2.5 mb-5">
            <Users size={17} className="text-violet" />
            <h3 className="font-display font-bold text-lg">人员权限 L1–L5</h3>
            <span className="ml-auto font-mono text-[10px] text-teal tracking-[0.15em]">
              当前浏览视角：L{level}
            </span>
          </Reveal>
          <div className="border border-line bg-panel divide-y divide-line">
            {CLEARANCE.map((c, i) => {
              const active = c.level === `L${level}`;
              return (
                <Reveal key={c.level} delay={(Math.min(i, 3) + 1) as 1 | 2 | 3 | 4}>
                  <div className={`flex gap-4 p-4 transition-colors ${active ? "bg-teal/[0.07] border-l-2 border-l-teal" : "hover:bg-panel2/60 border-l-2 border-l-transparent"}`}>
                    <span className={`font-display font-bold text-lg w-10 shrink-0 ${active ? "text-teal" : "text-line2"}`}>
                      {c.level}
                    </span>
                    <div>
                      <span className="font-display font-semibold text-sm text-ink">
                        {c.name}
                        {active && <span className="ml-2 font-mono text-[9px] text-teal tracking-[0.2em]">◀ 你在这里</span>}
                      </span>
                      <p className="text-[13px] leading-6 text-dim mt-0.5">{c.scope}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal className="mt-3 font-mono text-[10px] text-faint leading-5 tracking-wider">
            提示：切换页首的「L2 / L4 浏览视角」，可体验权限不足时档案的涂黑效果。
          </Reveal>
        </div>
      </div>

      {/* 响应流程 */}
      <div className="mt-14">
        <Reveal className="flex items-center gap-2.5 mb-6">
          <ArrowRight size={17} className="text-brass" />
          <h3 className="font-display font-bold text-lg">标准响应流程</h3>
          <span className="ml-auto font-mono text-[10px] text-faint tracking-[0.2em] hidden sm:inline">SOP · 7 STEPS</span>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
          {WORKFLOW.map((w, i) => (
            <Reveal key={w.step} delay={(Math.min(i, 3) + 1) as 1 | 2 | 3 | 4}>
              <div className="relative h-full border border-line bg-panel p-4 hover:border-brass/50 hover:-translate-y-1 transition-all duration-300">
                <div className="font-mono text-[10px] text-brass tracking-[0.25em]">{w.step}</div>
                <div className="font-display font-bold text-ink mt-1.5">{w.name}</div>
                <p className="text-[11px] leading-5 text-dim mt-1.5">{w.desc}</p>
                {i < WORKFLOW.length - 1 && (
                  <ArrowRight size={13} className="absolute -right-2.5 top-1/2 -translate-y-1/2 text-line2 hidden xl:block z-10" />
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}