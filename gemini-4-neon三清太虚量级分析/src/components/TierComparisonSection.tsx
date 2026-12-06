import { useState } from "react";
import { CHARACTER_RATINGS, TIER_SYSTEMS } from "../data/cosmologyData";
import { Formula, RichText } from "./MathExpr";

export function TierComparisonSection() {
  const [sysId, setSysId] = useState<"zfc" | "cn-box" | "vsbw" | "csap">("zfc");
  const [realmFilter, setRealmFilter] = useState<"全部" | "自在天" | "禹余天" | "清微天">("全部");

  const activeSys = TIER_SYSTEMS.find((s) => s.id === sysId) ?? TIER_SYSTEMS[0];
  const filteredChars =
    realmFilter === "全部"
      ? CHARACTER_RATINGS
      : CHARACTER_RATINGS.filter((c) => c.realm === realmFilter);

  return (
    <section
      id="sec-tiers"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 bg-[var(--paper-warm)] border-y border-[var(--rule)]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="chapter-rule mb-3">
          <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--zizai)]">
            卷五 · 跨体系尺衡对照
          </span>
        </div>

        <div className="max-w-3xl mb-8">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
            换算到不同圈子，这算什么级别？
          </h2>
          <p className="mt-2.5 text-[15px] sm:text-base text-[var(--ink-secondary)] leading-relaxed">
            不同社群对「大基数」的评级规则截然不同（尤其 <strong>VSBW 2024 年改版</strong>前后相差数个大档）。切勿把不同尺子的数字混在一起比——下方可按需切换四套主流标尺：
          </p>
        </div>

        {/* 体系切换标签 */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-6"
          role="tablist"
          aria-label="评级体系切换"
        >
          {TIER_SYSTEMS.map((sys) => {
            const active = sys.id === sysId;
            return (
              <button
                key={sys.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSysId(sys.id)}
                className={`text-left px-3.5 py-3 border transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--ink)] text-[#faf7f0] border-[var(--ink)]"
                    : "bg-[var(--paper-soft)] text-[var(--ink)] border-[var(--rule-strong)] hover:border-[var(--ink)]"
                }`}
              >
                <div className="font-ui text-sm font-bold">{sys.shortName}</div>
                <div
                  className={`font-ui text-xs mt-0.5 leading-snug ${
                    active ? "text-[#d4cfc3]" : "text-[var(--ink-muted)]"
                  }`}
                >
                  {sys.tagline}
                </div>
              </button>
            );
          })}
        </div>

        {/* 当前体系详情面板（不用宽表格横滑，采用清晰响应式行卡片） */}
        <div className="song-frame p-5 sm:p-6">
          <div className="pb-4 border-b border-[var(--rule)] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold">{activeSys.name}</h3>
              <p className="font-ui text-xs text-[var(--ink-muted)] mt-1">
                依据来源：{activeSys.authority}
              </p>
            </div>
            <span className="font-ui text-xs px-2.5 py-1 bg-[var(--paper)] border border-[var(--rule-strong)] text-[var(--ink-secondary)] self-start shrink-0">
              {activeSys.id === "zfc" ? "推荐主标尺" : "跨界参考标尺"}
            </span>
          </div>

          <div className="mt-4 p-3.5 bg-[var(--qingwei-soft)] border-l-[3px] border-[var(--qingwei)] font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
            <strong className="text-[var(--qingwei)]">判级前提提示：</strong>
            <RichText text={activeSys.caveat} />
          </div>

          <div className="mt-5 divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--paper)]">
            {activeSys.rows.map((row, idx) => (
              <div
                key={idx}
                className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
              >
                <div className="md:col-span-3 flex items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 shrink-0"
                    style={{ backgroundColor: row.color }}
                  />
                  <span className="font-editorial font-bold text-[15px] text-[var(--ink)]">
                    {row.realm}
                  </span>
                </div>
                <div className="md:col-span-4 space-y-1">
                  <div
                    className="font-ui text-sm font-bold leading-snug"
                    style={{ color: row.color }}
                  >
                    <Formula code={row.grade} className="font-ui" />
                  </div>
                  {row.legacyGrade && (
                    <div className="inline-block font-ui text-xs px-2 py-0.5 bg-[var(--paper-soft)] border border-[var(--rule-strong)] text-[var(--ink-muted)]">
                      {row.legacyGrade}
                    </div>
                  )}
                </div>
                <div className="md:col-span-5 font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                  <RichText text={row.basis} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 人物：道场量级 vs 实证表现（Feats） */}
        <div className="mt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold">
                全人物 / 实体清单：道场位格 vs 实证表现（Feats）
              </h3>
              <p className="font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] mt-1">
                严格区分「住得多高（Cosmology）」与「实际打出过什么（Feats）」，避免把零出手角色脑补成全能破坏者。
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["全部", "自在天", "禹余天", "清微天"] as const).map((rf) => (
                <button
                  key={rf}
                  type="button"
                  onClick={() => setRealmFilter(rf)}
                  className={`px-3 py-1.5 font-ui text-xs border cursor-pointer transition-colors ${
                    realmFilter === rf
                      ? "bg-[var(--ink)] text-[#faf7f0] border-[var(--ink)] font-semibold"
                      : "bg-[var(--paper-soft)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:border-[var(--ink)]"
                  }`}
                >
                  {rf}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredChars.map((ch) => (
              <article
                key={ch.name}
                className="stele-notch-card p-4 flex flex-col justify-between"
                style={{ ["--notch-color" as string]: ch.roleColor }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="font-ui text-xs font-semibold px-2 py-0.5 text-[#faf7f0]"
                      style={{ backgroundColor: ch.roleColor }}
                    >
                      {ch.realm}
                    </span>
                    <span
                      className={`font-ui text-xs px-2 py-0.5 border ${
                        ch.featStatus === "有明确表现"
                          ? "border-[var(--yuyu-border)] text-[var(--yuyu)] bg-[var(--yuyu-soft)]"
                          : ch.featStatus === "仅传闻/未证"
                          ? "border-[var(--cinnabar-border)] text-[var(--cinnabar)] bg-[var(--cinnabar-soft)]"
                          : "border-[var(--rule-strong)] text-[var(--ink-muted)] bg-[var(--paper)]"
                      }`}
                    >
                      {ch.featStatus}
                    </span>
                  </div>

                  <h4 className="font-editorial text-base font-bold mt-2">{ch.name}</h4>
                  <p className="font-ui text-xs text-[var(--ink-muted)]">{ch.title}</p>

                  <div className="mt-3 space-y-1.5 font-ui text-xs bg-[var(--paper)] p-2.5 border border-[var(--rule)]">
                    <div>
                      <span className="text-[var(--ink-muted)]">量级锚点：</span>
                      <span className="font-semibold text-[var(--ink)]">
                        <Formula code={ch.scaleAnchor} className="font-ui" />
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--ink-muted)]">实证表现：</span>
                      <span className="text-[var(--ink-secondary)]">{ch.featLevel}</span>
                    </div>
                  </div>
                </div>

                <p className="mt-3 font-ui text-xs text-[var(--ink-secondary)] leading-relaxed">
                  <RichText text={ch.detail} />
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
