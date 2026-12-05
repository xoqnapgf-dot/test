import { useMemo, useState } from "react";
import { ChevronDown, Database, Filter, RotateCcw, Search } from "lucide-react";
import { GRADES, IMAGES, LEDGER, STATUS_SUMMARY, TYPES, UNIT_CODES, VERACITY } from "../data/ims";
import { Chip, GradeSlip, Reveal, SectionHead, VeracityBadge } from "./ui";

const SEG_OPTIONS = [
  ...TYPES.map((t) => ({ code: t.code, label: `${t.code} ${t.name}` })),
  ...UNIT_CODES.map((u) => ({ code: u.code, label: `${u.code} ${u.name}` })),
];

export default function Ledger() {
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState("ALL");
  const [grade, setGrade] = useState("ALL");
  const [ver, setVer] = useState("ALL");
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(() => {
    return LEDGER.filter((e) => {
      if (seg !== "ALL" && e.seg !== seg) return false;
      if (grade !== "ALL" && e.grade !== grade) return false;
      if (ver !== "ALL" && e.veracity !== ver) return false;
      if (q) {
        const s = (e.id + e.name + e.country + e.note).toLowerCase();
        if (!s.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [q, seg, grade, ver]);

  const filtered = q !== "" || seg !== "ALL" || grade !== "ALL" || ver !== "ALL";
  const reset = () => { setQ(""); setSeg("ALL"); setGrade("ALL"); setVer("ALL"); };

  const selCls =
    "bg-deep border border-line2 text-ink font-mono text-xs px-2.5 py-2 focus:outline-none focus:border-brass transition-colors cursor-pointer";

  return (
    <section id="ledger" className="pt-20 md:pt-28">
      <SectionHead
        index="04"
        code="THE LEDGER · SELECTED INDEX"
        title="案例索引"
        en="Index"
        desc="以下为总账中的 17 条精选索引，用于演示编号与双评级如何落在真实与虚构的项目上——只有索引与一句话摘要，不是完整档案。标注「示例」的条目为本设定的虚构演示项目。"
      />

      {/* 总账状态 + 海图 */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <Reveal className="lg:col-span-2 border border-line bg-panel p-5">
          <div className="flex items-center gap-2 mb-4">
            <Database size={15} className="text-brass" />
            <span className="font-display font-bold text-sm tracking-wider">总账状态 · 全账 1,214 项</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATUS_SUMMARY.map((s) => (
              <div key={s.label} className="border-l-2 border-line pl-3">
                <div className="font-display font-bold text-2xl text-ink">{s.value.toLocaleString()}</div>
                <div className="text-[11px] text-dim mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex h-2 w-full overflow-hidden border border-line">
            <div className="bg-teal/70" style={{ width: "25.7%" }} />
            <div className="bg-sky/70" style={{ width: "12.2%" }} />
            <div className="bg-brass/70" style={{ width: "1.9%" }} />
            <div className="bg-faint/50" style={{ width: "60.2%" }} />
          </div>
          <p className="mt-3 text-[11px] leading-5 text-faint">
            六成项目已归档或解密——对一个以「解释优先」为宗旨的学会而言，这条灰色区段才是成绩单。
          </p>
        </Reveal>
        <Reveal delay={1} className="relative border border-line overflow-hidden group min-h-[160px]">
          <img
            src={IMAGES.sea}
            alt="INT-EVT-021 关联海况档案图"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-55 saturate-[0.6] group-hover:opacity-75 group-hover:scale-[1.04] transition-all duration-700"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/20 to-transparent" />
          <div className="relative h-full flex flex-col justify-end p-4">
            <Chip tone="brass">INT-EVT-021 / IMG</Chip>
            <p className="font-display font-semibold text-sm text-ink mt-2">北大西洋海况 · 教学档案图</p>
            <p className="font-mono text-[10px] text-dim mt-0.5 tracking-wider">「大海不需要鬼，也能让人消失。」</p>
          </div>
        </Reveal>
      </div>

      {/* 过滤台 */}
      <Reveal className="border border-line bg-panel">
        <div className="flex flex-wrap items-center gap-2.5 p-4 border-b border-line">
          <Filter size={14} className="text-brass shrink-0" />
          <div className="relative grow max-w-xs">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="检索编号 / 名称 / 摘要…"
              className="w-full bg-deep border border-line2 text-ink font-mono text-xs pl-8 pr-3 py-2 focus:outline-none focus:border-brass transition-colors placeholder:text-faint"
            />
          </div>
          <select value={seg} onChange={(e) => setSeg(e.target.value)} className={selCls} aria-label="类型筛选">
            <option value="ALL">全部类型</option>
            {SEG_OPTIONS.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
          </select>
          <select value={grade} onChange={(e) => setGrade(e.target.value)} className={selCls} aria-label="签级筛选">
            <option value="ALL">全部签级</option>
            {GRADES.map((g) => <option key={g.grade} value={g.grade}>{g.grade} · {g.slip}{g.name}</option>)}
          </select>
          <select value={ver} onChange={(e) => setVer(e.target.value)} className={selCls} aria-label="真实性筛选">
            <option value="ALL">全部评级</option>
            {VERACITY.map((v) => <option key={v.code} value={v.code}>{v.code} · {v.name}</option>)}
          </select>
          {filtered && (
            <button onClick={reset} className="inline-flex items-center gap-1.5 font-mono text-[11px] text-brass hover:text-paper transition-colors px-2 py-1.5 border border-brass/40 hover:border-brass">
              <RotateCcw size={12} /> 重置
            </button>
          )}
          <span className="ml-auto font-mono text-[11px] text-faint">
            {rows.length} / {LEDGER.length} 条
          </span>
        </div>

        {/* 表头 */}
        <div className="hidden md:grid grid-cols-[150px_1fr_110px_56px_90px_36px] gap-3 px-4 py-2.5 border-b border-line font-mono text-[10px] tracking-[0.2em] text-faint">
          <span>编号</span><span>项目名称</span><span>签级</span><span>真实性</span><span>状态</span><span />
        </div>

        {/* 行 */}
        {rows.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-dim">无匹配条目。</p>
            <p className="mt-1 font-mono text-[11px] text-faint">总账不会因为查不到就编造——换个条件，或提交新报告。</p>
          </div>
        ) : (
          <div className="divide-y divide-line/70">
            {rows.map((e) => {
              const isOpen = open === e.id;
              return (
                <div key={e.id} className="row-in">
                  <button
                    onClick={() => setOpen(isOpen ? null : e.id)}
                    className={`w-full text-left grid md:grid-cols-[150px_1fr_110px_56px_90px_36px] grid-cols-[1fr_36px] gap-x-3 gap-y-2 px-4 py-3.5 items-center transition-colors ${isOpen ? "bg-panel2" : "hover:bg-panel2/60"}`}
                    aria-expanded={isOpen}
                  >
                    <span className="font-mono text-[13px] font-semibold text-brass col-start-1">{e.id}</span>
                    <span className="md:order-none order-3 col-span-2 md:col-span-1 min-w-0">
                      <span className="font-display font-semibold text-sm text-ink">{e.name}</span>
                      {e.fictional && (
                        <span className="ml-2 align-middle font-mono text-[9px] text-violet border border-violet/40 bg-violet/10 px-1.5 py-0.5 tracking-widest">示例</span>
                      )}
                      <span className="block md:inline md:ml-2 text-[11px] text-faint">{e.country} · {e.year}</span>
                    </span>
                    <span className="order-4 md:order-none"><GradeSlip grade={e.grade} small /></span>
                    <span className="order-5 md:order-none"><VeracityBadge code={e.veracity} /></span>
                    <span className="order-6 md:order-none font-mono text-[11px] text-dim">{e.status}</span>
                    <ChevronDown
                      size={15}
                      className={`row-start-1 col-start-2 md:col-start-6 justify-self-end text-faint transition-transform duration-300 ${isOpen ? "rotate-180 text-brass" : ""}`}
                    />
                  </button>
                  <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <div className="px-4 pb-4 pt-1 md:pl-[178px]">
                        <div className="border-l-2 border-brass/50 pl-4 py-1">
                          <p className="text-[13px] leading-7 text-dim max-w-3xl">{e.note}</p>
                          <p className="mt-2 font-mono text-[10px] text-faint tracking-wider">
                            {e.fictional
                              ? "虚构演示项目 · 用于展示分级体系 · 可按创作宪法扩展"
                              : "真实历史锚点 · 日期与数据经多来源核对 · 虚构层仅为 IMS 视角"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Reveal>

      <Reveal className="mt-4 font-mono text-[10px] leading-5 text-faint tracking-wider">
        * 索引仅作体系演示。撰写完整档案时，请遵循 05 节创作宪法与编号规则；新条目须包含触发条件与限度描述。
      </Reveal>
    </section>
  );
}