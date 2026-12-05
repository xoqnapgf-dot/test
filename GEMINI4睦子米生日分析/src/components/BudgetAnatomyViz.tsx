import React, { useState } from 'react';
import { Filter, Layers, FileSpreadsheet } from 'lucide-react';
import { CurrencyCode, PersonaMode } from '../types/project';
import { MASTER_BUDGET_MODULES } from '../data/auditData';
import { formatMillionUSD } from '../utils/format';

interface BudgetAnatomyVizProps {
  currency: CurrencyCode;
  persona: PersonaMode;
}

const CONSTRAINT_TAGS = [
  '全部',
  '溢价清场',
  '产能极限',
  '公益破局',
  '直通买断',
  '法定硬税',
] as const;

export const BudgetAnatomyViz: React.FC<BudgetAnatomyVizProps> = ({
  currency,
  persona,
}) => {
  const [selectedModId, setSelectedModId] = useState<string>('ALL');
  const [selectedTag, setSelectedTag] = useState<string>('全部');

  const grandTotalM = MASTER_BUDGET_MODULES.reduce(
    (acc, m) => acc + m.totalMillionUSD,
    0
  );
  const grandBaselineM = MASTER_BUDGET_MODULES.reduce(
    (acc, m) => acc + m.naturalBaselineMillionUSD,
    0
  );

  const visibleModules = MASTER_BUDGET_MODULES.filter(
    (m) => selectedModId === 'ALL' || m.id === selectedModId
  );

  const tagStyleMap: Record<string, { bg: string; fg: string }> = {
    溢价清场: {
      bg: 'var(--accent-gold-soft)',
      fg: 'var(--accent-gold)',
    },
    公益破局: {
      bg: 'var(--accent-emerald-soft)',
      fg: 'var(--accent-emerald)',
    },
    产能极限: {
      bg: 'var(--accent-crimson-soft)',
      fg: 'var(--accent-crimson)',
    },
    直通买断: {
      bg: 'var(--bg-subtle)',
      fg: 'var(--ink-secondary)',
    },
    法定硬税: {
      bg: 'var(--accent-crimson-soft)',
      fg: 'var(--accent-crimson)',
    },
  };

  return (
    <section
      id="sec-budget"
      className="scroll-mt-16 border-t py-14 sm:py-20"
      style={{ borderColor: 'var(--border-strong)' }}
    >
      {/* 章节抬头 */}
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div
            className="font-mono-ledger text-xs font-bold uppercase tracking-widest"
            style={{ color: 'var(--accent-gold)' }}
          >
            第六弦 E2 (82.41 Hz) · SOVEREIGN ACTUARIAL LEDGER
          </div>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
            百亿美元总账解剖：为什么买空地球 72 小时需要{' '}
            <span style={{ color: 'var(--accent-emerald)' }}>
              {formatMillionUSD(grandTotalM, currency, { compact: true })}
            </span>
            ？
          </h2>
        </div>
        <div
          className="font-mono-ledger text-xs"
          style={{ color: 'var(--ink-muted)' }}
        >
          锁汇精算基准：1 USD = 7.25 CNY = 150.0 JPY
        </div>
      </div>

      {/* 三档方案宏观对照：精锐案 vs 现实可达全域基准案 vs 理论违约强推极限 */}
      <div className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="dossier-panel rounded-lg p-5">
          <div
            className="font-mono-ledger text-xs font-bold uppercase"
            style={{ color: 'var(--ink-muted)' }}
          >
            TIER I · 核心都会高密度案（对照）
          </div>
          <div className="font-mono-ledger mt-2 text-2xl font-bold">
            {formatMillionUSD(2850, currency, { compact: true })}
          </div>
          <p
            className="mt-2 text-xs sm:text-sm leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            仅买断全球前 50 座国际都会核心地标、中日全量商圈、主流社交 App 开屏与 2,000 万单免单券。虽已震动世界，但未覆盖全球三四线街巷与 195 国全境。
          </p>
        </div>

        <div
          className="dossier-panel-framed rounded-lg p-5"
          style={{ backgroundColor: 'var(--accent-emerald-soft)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="font-mono-ledger text-xs font-bold uppercase"
              style={{ color: 'var(--accent-emerald)' }}
            >
              TIER II · 现实可达全域拉满基准案（本报告主口径）
            </span>
          </div>
          <div
            className="font-mono-ledger mt-2 text-2xl font-bold"
            style={{ color: 'var(--accent-emerald)' }}
          >
            {formatMillionUSD(grandTotalM, currency, { compact: true })}
          </div>
          <div
            className="font-mono-ledger mt-0.5 text-xs font-semibold"
            style={{ color: 'var(--ink-secondary)' }}
          >
            核定全称：{formatMillionUSD(grandTotalM, currency)}
          </div>
          <p
            className="mt-2 text-xs sm:text-sm leading-relaxed"
            style={{ color: 'var(--ink-primary)' }}
          >
            在现行法律与人类物理产能极限内<strong>不省一分钱全方位拉满</strong>：195 国 530 万块屏 100% 排他买断、25 万辆核心公交车衣、60 大 App 换肤、7,500 万单免单与 6 首官方新歌 MV。
          </p>
        </div>

        <div className="dossier-panel rounded-lg p-5">
          <div
            className="font-mono-ledger text-xs font-bold uppercase"
            style={{ color: 'var(--accent-crimson)' }}
          >
            TIER III · 无视产能死锁纸面理论极值
          </div>
          <div
            className="font-mono-ledger mt-2 text-2xl font-bold"
            style={{ color: 'var(--accent-crimson)' }}
          >
            {formatMillionUSD(24600, currency, { compact: true })}
          </div>
          <p
            className="mt-2 text-xs sm:text-sm leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            假定强行包断全球全部 320 万辆公交、为全部 195 国提供无上限免单、并以百亿级主权捐赠游说边缘地标——因全球贴膜工时与膜材产能不足，在 2027.01 前物理上无法完工。
          </p>
        </div>
      </div>

      {/* 核心结构图解：常规市场3天基线 ($1.32B) vs 100%排他霸屏真实膨胀账单 ($10.32B) */}
      <div className="dossier-panel rounded-lg p-5 sm:p-7">
        <div className="mb-5 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
              <Layers className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
              7.82 倍溢价乘数解构：钱究竟烧在了哪里？
            </h3>
            <p
              className="mt-1 text-xs sm:text-sm"
              style={{ color: 'var(--ink-secondary)' }}
            >
              外行常误用「全年市场规模 ÷ 365 × 3」估算成本（仅{' '}
              {formatMillionUSD(grandBaselineM, currency, { compact: true })}
              ）。但<strong>「只允许出现若叶睦一人」</strong>触发了年框违约赔偿、非联网屏人工扫街、百亿路人免单补贴及自然人全额流转税四大乘数。点击任一模块可定位下方明细。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold shrink-0">
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-3 w-3 rounded-sm"
                style={{
                  backgroundColor:
                    persona === 'nocturne'
                      ? 'rgba(255,255,255,0.28)'
                      : 'rgba(20,32,25,0.28)',
                }}
              />
              常规轮播3日市场基线（{formatMillionUSD(grandBaselineM, currency, { compact: true })}）
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-3 w-3 rounded-sm"
                style={{ backgroundColor: 'var(--accent-emerald)' }}
              />
              72h 独占清场审计实价（{formatMillionUSD(grandTotalM, currency, { compact: true })}）
            </span>
          </div>
        </div>

        {/* 响应式双层对比条形矩阵（任何屏幕宽度字号均 >= 12px，清晰易读） */}
        <div className="space-y-4">
          {MASTER_BUDGET_MODULES.map((mod) => {
            const maxRef = 4000; // 以 $4,000M 为 100% 标尺上限
            const totalWidthPct = Math.min(100, (mod.totalMillionUSD / maxRef) * 100);
            const baseWidthPct = Math.min(
              100,
              (mod.naturalBaselineMillionUSD / maxRef) * 100
            );
            const multiplier = (
              mod.totalMillionUSD / mod.naturalBaselineMillionUSD
            ).toFixed(1);
            const isSelected = selectedModId === mod.id;

            return (
              <div
                key={mod.id}
                onClick={() =>
                  setSelectedModId(isSelected ? 'ALL' : mod.id)
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedModId(isSelected ? 'ALL' : mod.id);
                  }
                }}
                className="rounded-md p-3.5 sm:p-4 transition-all cursor-pointer"
                style={{
                  backgroundColor: isSelected
                    ? 'var(--accent-emerald-soft)'
                    : 'var(--bg-elevated)',
                  border: isSelected
                    ? '1px solid var(--accent-emerald)'
                    : '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start sm:items-center gap-2">
                    <span
                      className="font-mono-ledger shrink-0 whitespace-nowrap rounded px-2 py-0.5 text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--bg-paper)',
                        color: 'var(--accent-gold)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      {mod.code}
                    </span>
                    <span className="text-sm font-bold sm:text-base">
                      {mod.name}
                    </span>
                  </div>
                  <div className="font-mono-ledger flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                    <span style={{ color: 'var(--ink-muted)' }}>
                      常规基线 {formatMillionUSD(mod.naturalBaselineMillionUSD, currency, { compact: true })}
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--accent-gold-soft)',
                        color: 'var(--accent-gold)',
                      }}
                    >
                      ×{multiplier} 倍膨胀
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: 'var(--accent-emerald)' }}
                    >
                      {formatMillionUSD(mod.totalMillionUSD, currency, { compact: true })}（{mod.sharePercent}%）
                    </span>
                  </div>
                </div>

                {/* 比例尺轨道 */}
                <div
                  className="relative mt-2.5 h-5 w-full overflow-hidden rounded"
                  style={{ backgroundColor: 'var(--bg-paper)' }}
                >
                  {/* 独占清场总长条 */}
                  <div
                    className="absolute left-0 top-0 h-full rounded transition-all duration-500"
                    style={{
                      width: `${totalWidthPct}%`,
                      backgroundColor: mod.colorHex,
                      opacity: 0.88,
                    }}
                  />
                  {/* 常规市场基线内嵌暗条 */}
                  <div
                    className="absolute left-0 top-1 h-3 rounded-r border-r-2"
                    style={{
                      width: `${baseWidthPct}%`,
                      backgroundColor:
                        persona === 'nocturne'
                          ? 'rgba(10, 16, 13, 0.72)'
                          : 'rgba(250, 249, 244, 0.78)',
                      borderColor: 'var(--ink-primary)',
                    }}
                    title="常规非独占3日市场基线"
                  />
                </div>

                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {mod.summary}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 23 项逐笔精算明细总表（支持模块与约束属性双重过滤） */}
      <div className="dossier-panel mt-8 rounded-lg p-5 sm:p-7">
        <div className="flex flex-col gap-4 border-b pb-4 lg:flex-row lg:items-center lg:justify-between" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
              <FileSpreadsheet className="h-5 w-5" style={{ color: 'var(--accent-gold)' }} />
              23 项底层科目逐笔核定明细表（100% 勾稽汇总 ={' '}
              {formatMillionUSD(grandTotalM, currency, { compact: true })}）
            </h3>
          </div>

          {/* 过滤器组 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="mr-1 flex items-center gap-1 text-xs font-semibold"
              style={{ color: 'var(--ink-muted)' }}
            >
              <Filter className="h-3.5 w-3.5" />
              科目属性：
            </span>
            {CONSTRAINT_TAGS.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className="rounded px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--accent-emerald)'
                      : 'var(--bg-elevated)',
                    color: active
                      ? persona === 'nocturne'
                        ? '#0a100d'
                        : '#faf9f4'
                      : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {tag}
                </button>
              );
            })}
            {selectedModId !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSelectedModId('ALL')}
                className="rounded px-2.5 py-1 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-gold-soft)',
                  color: 'var(--accent-gold)',
                }}
              >
                重置模块筛选 (显示全部)
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-6">
          {visibleModules.map((mod) => {
            const filteredItems = mod.items.filter(
              (it) => selectedTag === '全部' || it.constraintTag === selectedTag
            );
            if (filteredItems.length === 0) return null;

            return (
              <div key={mod.id}>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-bold">
                    <span
                      className="font-mono-ledger mr-2"
                      style={{ color: 'var(--accent-gold)' }}
                    >
                      [{mod.code}]
                    </span>
                    {mod.name}
                  </h4>
                  <span
                    className="font-mono-ledger text-sm font-bold"
                    style={{ color: 'var(--accent-emerald)' }}
                  >
                    模块小计：{formatMillionUSD(mod.totalMillionUSD, currency)}
                  </span>
                </div>

                {/* 桌面端宽屏精算网格（无横向溢出） */}
                <div className="hidden lg:block">
                  <table className="w-full border-collapse text-left text-xs xl:text-sm">
                    <thead>
                      <tr
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderBottom: '1.5px solid var(--border-strong)',
                        }}
                      >
                        <th className="py-2.5 px-3 font-bold w-[8%]">编码</th>
                        <th className="py-2.5 px-3 font-bold w-[24%]">采购科目与区域范围</th>
                        <th className="py-2.5 px-3 font-bold w-[23%]">数量规模与排他规格</th>
                        <th className="py-2.5 px-3 font-bold w-[25%]">真实刊例依据与边界说明</th>
                        <th className="py-2.5 px-3 font-bold w-[8%]">属性</th>
                        <th className="py-2.5 px-3 font-bold text-right w-[12%]">72h 核定金额</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredItems.map((item) => {
                        const badge = tagStyleMap[item.constraintTag];
                        return (
                          <tr
                            key={item.code}
                            style={{ borderBottom: '1px solid var(--border-hairline)' }}
                          >
                            <td className="font-mono-ledger py-3 px-3 align-top font-semibold" style={{ color: 'var(--ink-muted)' }}>
                              {item.code}
                            </td>
                            <td className="py-3 px-3 align-top">
                              <div className="font-bold">{item.name}</div>
                              <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                                {item.scope}
                              </div>
                            </td>
                            <td className="py-3 px-3 align-top">
                              <div>{item.quantitySpec}</div>
                              <div className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                                单价：{item.unitRateUSD}
                              </div>
                            </td>
                            <td className="py-3 px-3 align-top" style={{ color: 'var(--ink-secondary)' }}>
                              <div>{item.multiplierNote}</div>
                              <div className="mt-0.5 text-xs italic" style={{ color: 'var(--ink-muted)' }}>
                                依据：{item.sourceBenchmark}
                              </div>
                            </td>
                            <td className="py-3 px-3 align-top">
                              <span
                                className="inline-block rounded px-2 py-0.5 text-xs font-bold whitespace-nowrap"
                                style={{
                                  backgroundColor: badge.bg,
                                  color: badge.fg,
                                }}
                              >
                                {item.constraintTag}
                              </span>
                            </td>
                            <td className="font-mono-ledger py-3 px-3 align-top text-right font-bold" style={{ color: 'var(--accent-emerald)' }}>
                              {formatMillionUSD(item.subtotalMillionUSD, currency, { compact: true })}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* 移动端/平板端自适应精算凭证卡（< lg 显示，零横滑） */}
                <div className="space-y-2.5 lg:hidden">
                  {filteredItems.map((item) => {
                    const badge = tagStyleMap[item.constraintTag];
                    return (
                      <div
                        key={item.code}
                        className="rounded-md p-3.5"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span
                              className="font-mono-ledger mr-1.5 text-xs font-bold"
                              style={{ color: 'var(--accent-gold)' }}
                            >
                              {item.code}
                            </span>
                            <span className="text-sm font-bold">{item.name}</span>
                          </div>
                          <span
                            className="font-mono-ledger shrink-0 text-sm font-bold"
                            style={{ color: 'var(--accent-emerald)' }}
                          >
                            {formatMillionUSD(item.subtotalMillionUSD, currency, { compact: true })}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className="rounded px-2 py-0.5 text-xs font-bold"
                            style={{ backgroundColor: badge.bg, color: badge.fg }}
                          >
                            {item.constraintTag}
                          </span>
                          <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                            {item.scope}
                          </span>
                        </div>
                        <div className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                          <div>
                            <strong>规格与单价：</strong>
                            {item.quantitySpec}（{item.unitRateUSD}）
                          </div>
                          <div className="mt-1">
                            <strong>现实说明：</strong>
                            {item.multiplierNote}
                          </div>
                          <div className="mt-1" style={{ color: 'var(--ink-muted)' }}>
                            核价来源：{item.sourceBenchmark}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
