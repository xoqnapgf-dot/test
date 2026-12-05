import { Archive, Building2, ChevronDown, Compass, Network, Warehouse } from "lucide-react";
import { BOARD, DEPARTMENTS, OUTPOSTS, REGIONS, VAULTS } from "../data/ims";
import { Chip, Redacted, Reveal, SectionHead } from "./ui";

export default function Structure() {
  return (
    <section id="structure" className="pt-20 md:pt-28">
      <SectionHead
        index="03"
        code="ORGANIZATION"
        title="组织架构"
        en="Structure"
        desc="一个学会，而不是一支军队。指挥链尽量短，部门码同时用于项目编号中段；设施分为总部、大区部、前哨观测站与保管库四类。"
      />

      {/* 指挥链 */}
      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <Reveal className="lg:col-span-1">
          <div className="border border-brass/40 bg-panel">
            <div className="px-5 py-3 border-b border-line flex items-center gap-2">
              <Network size={15} className="text-brass" />
              <span className="font-display font-bold text-sm tracking-wider">{BOARD.name} · L5</span>
            </div>
            <p className="p-5 text-sm leading-7 text-dim">
              {BOARD.detail}
            </p>
            <p className="px-5 pb-5 font-mono text-[10px] leading-5 text-faint tracking-wider">
              现任总干事：<Redacted>艾莲娜·维斯孔蒂（第二任期）</Redacted>
              <br />理事席位名单：<Redacted>见密约附件 B · L5 限定</Redacted>
            </p>
          </div>
          <div className="flex justify-center py-2 text-line2"><ChevronDown size={20} /></div>
          <div className="border border-line bg-panel2 px-5 py-3 text-center">
            <span className="font-display font-semibold text-sm text-ink">总干事办公室</span>
            <span className="block font-mono text-[10px] text-faint mt-0.5 tracking-[0.2em]">DIRECTOR-GENERAL</span>
          </div>
          <div className="flex justify-center py-2 text-line2"><ChevronDown size={20} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="border border-line bg-panel px-3 py-2.5 text-center">
              <span className="font-display font-semibold text-xs text-teal">五部门（职能线）</span>
            </div>
            <div className="border border-line bg-panel px-3 py-2.5 text-center">
              <span className="font-display font-semibold text-xs text-sky">六大区（地域线）</span>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-faint">
            矩阵式管理：外勤队行政上隶属大区，业务上接受部门规程约束——由此产生的公文摩擦是学会日常的一部分。
          </p>
        </Reveal>

        {/* 部门 */}
        <div className="lg:col-span-2">
          <Reveal className="flex items-center gap-2.5 mb-4">
            <Building2 size={17} className="text-teal" />
            <h3 className="font-display font-bold text-lg">五部门</h3>
            <span className="ml-auto font-mono text-[10px] text-faint tracking-[0.2em] hidden sm:inline">部门码可用于编号中段</span>
          </Reveal>
          <div className="space-y-3">
            {DEPARTMENTS.map((d, i) => (
              <Reveal key={d.code} delay={(Math.min(i, 3) + 1) as 1 | 2 | 3 | 4}>
                <div className="group flex flex-col sm:flex-row sm:items-center gap-3 border border-line bg-panel p-4 hover:border-teal/50 hover:bg-panel2 transition-colors">
                  <span className="font-mono font-semibold text-lg text-teal w-16 shrink-0">{d.code}</span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-ink">
                      {d.name}
                      <span className="ml-2 hidden md:inline font-mono text-[10px] font-normal text-faint tracking-wider">{d.en}</span>
                    </div>
                    <p className="text-[13px] leading-6 text-dim mt-1">{d.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* 设施 */}
      <div className="mt-14 grid lg:grid-cols-2 gap-8 items-start">
        <div>
          <Reveal className="flex items-center gap-2.5 mb-4">
            <Compass size={17} className="text-sky" />
            <h3 className="font-display font-bold text-lg">总部与大区部</h3>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-3">
            {REGIONS.map((r, i) => (
              <Reveal key={r.code} delay={(Math.min(i, 3) + 1) as 1 | 2 | 3 | 4}>
                <div className={`border p-4 hover:-translate-y-0.5 transition-all duration-300 ${r.code === "HQ" ? "border-brass/50 bg-brass/[0.06]" : "border-line bg-panel hover:border-sky/40"}`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-mono font-semibold ${r.code === "HQ" ? "text-brass" : "text-sky"}`}>{r.code}</span>
                    <Chip tone={r.code === "HQ" ? "brass" : "dim"}>{r.kind}</Chip>
                  </div>
                  <div className="font-display font-bold text-ink mt-2">{r.city}</div>
                  <div className="text-[11px] text-dim mt-0.5">{r.country}</div>
                  <div className="font-mono text-[10px] text-faint mt-2 tracking-wider">
                    {Math.abs(r.lat).toFixed(1)}°{r.lat >= 0 ? "N" : "S"} / {Math.abs(r.lon).toFixed(1)}°{r.lon >= 0 ? "E" : "W"}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-4 border border-line bg-panel p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <Archive size={14} className="text-dim" />
              <span className="font-display font-semibold text-sm text-dim">前哨观测站（示例 4 / 27）</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
              {OUTPOSTS.map((o) => (
                <span key={o.code} className="font-mono text-[11px] text-faint">
                  <span className="text-teal">{o.code}</span> · {o.name}
                </span>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] leading-5 text-faint">
              前哨站通常只有 2–5 名常驻员，对外多以气象站、地质监测点或文物保护站名义运行。
            </p>
          </Reveal>
        </div>

        <div>
          <Reveal className="flex items-center gap-2.5 mb-4">
            <Warehouse size={17} className="text-brass" />
            <h3 className="font-display font-bold text-lg">三洲保管库</h3>
          </Reveal>
          <div className="space-y-3">
            {VAULTS.map((v, i) => (
              <Reveal key={v.code} delay={(i + 1) as 1 | 2 | 3}>
                <div className="border border-line bg-panel p-5 hover:border-brass/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold text-brass">{v.code}</span>
                    <span className="font-display font-bold text-ink">{v.place}</span>
                  </div>
                  <p className="text-[13px] leading-6 text-dim mt-2">{v.note}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={3} className="mt-4 border border-line bg-deep p-5">
            <div className="font-mono text-[10px] tracking-[0.25em] text-faint mb-3">保管铁律 / RETENTION RULES</div>
            <ul className="space-y-2 text-[13px] leading-6 text-dim">
              <li className="flex gap-2.5"><span className="text-brass">▸</span>入库即换 ORD 保管号，原编号挂关联，两号同账。</li>
              <li className="flex gap-2.5"><span className="text-brass">▸</span>任何器物出库须双人双钥，季度盘点账实差异必须为零。</li>
              <li className="flex gap-2.5"><span className="text-brass">▸</span>保管库不做实验——想研究，去 AER 的申请队列排队。</li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}