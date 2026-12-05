import React, { useMemo, useState } from 'react';
import { DATASET, formatMoney, formatTokensShort, formatTokensZh } from '../data/calculator';
import type {
  AuditComputation,
  ComputedFamily,
  CurrencyCode,
  CustomPriceOverride,
} from '../data/types';
import { ChevronIcon, SearchLensIcon, SlidersIcon, SparkResetIcon } from './Icons';

interface ActSankeyAndLedgerProps {
  audit: AuditComputation;
  currency: CurrencyCode;
  overrides: Record<string, CustomPriceOverride>;
  onUpdateOverride: (familyId: string, ov: CustomPriceOverride | null) => void;
  onResetAllOverrides: () => void;
}

const TOP_SANKEY_PROVIDERS = [
  'autoclaw-intl',
  'trae',
  'workbuddy',
  'raccoon',
  'workbuddy-intl',
  'codearts',
  'autoclaw',
  'loomy',
];

const TOP_SANKEY_FAMILIES = [
  'deepseek-v4.1-flash',
  'glm-5.3-flash',
  'hy4-flash',
  'hy3-variant',
  'hy4',
  'qwen3.8-flash',
  'hy3',
  'minimax-m3.1-flash',
];

const STATUS_STYLE: Record<string, string> = {
  verified: 'border-mint-400/35 bg-mint-400/12 text-mint-200',
  mapped: 'border-amber-400/35 bg-amber-400/12 text-amber-200',
  revealed: 'border-sky-400/35 bg-sky-400/12 text-sky-200',
  reference: 'border-violet-400/35 bg-violet-400/12 text-violet-200',
  unpriced: 'border-slate-500/35 bg-slate-500/15 text-slate-300',
};

export const ActSankeyAndLedger: React.FC<ActSankeyAndLedgerProps> = ({
  audit,
  currency,
  overrides,
  onUpdateOverride,
  onResetAllOverrides,
}) => {
  // Sankey hover/selection state
  const [hoveredNode, setHoveredNode] = useState<{ side: 'left' | 'right'; id: string } | null>(null);
  const [hoveredLinkKey, setHoveredLinkKey] = useState<string | null>(null);
  const [mobileSankeyProv, setMobileSankeyProv] = useState<string>('trae');

  // Family pricing cards expand/edit state
  const [expandedFamId, setExpandedFamId] = useState<string | null>('deepseek-v4.1-flash');
  const [showAllFamilies, setShowAllFamilies] = useState<boolean>(false);

  // Full 153-row ledger controls
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterProvider, setFilterProvider] = useState<string>('ALL');
  const [filterFamily, setFilterFamily] = useState<string>('ALL');
  const [includeZeroRows, setIncludeZeroRows] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'official' | 'tokens' | 'requests' | 'dbCost' | 'cacheRate'>('official');
  const [visibleRowLimit, setVisibleRowLimit] = useState<number>(25);

  // Build proportional Sankey geometry (Providers -> Model Families)
  const sankeyData = useMemo(() => {
    const provBucket = (p: string) => (TOP_SANKEY_PROVIDERS.includes(p) ? p : 'other-providers');
    const famBucket = (f: string) => (TOP_SANKEY_FAMILIES.includes(f) ? f : 'other-families');

    const famLabelMap = new Map<string, { name: string; color: string }>();
    for (const f of audit.families) {
      famLabelMap.set(f.catalog.id, { name: f.catalog.name, color: f.catalog.color });
    }
    famLabelMap.set('other-families', { name: 'Kimi / MiMo / GLM-5.3 / Claude 等 15 类', color: '#C084FC' });

    const leftTotals = new Map<string, { tokens: number; cost: number; requests: number }>();
    const rightTotals = new Map<string, { tokens: number; cost: number; requests: number }>();
    const linkMap = new Map<
      string,
      { source: string; target: string; tokens: number; cost: number; cacheTokens: number; requests: number }
    >();

    for (const r of audit.routes) {
      if (r.totalTokens <= 0) continue;
      const s = provBucket(r.provider);
      const t = famBucket(r.familyId);
      const lt = leftTotals.get(s) ?? { tokens: 0, cost: 0, requests: 0 };
      lt.tokens += r.totalTokens;
      lt.cost += r.officialCostUsd;
      lt.requests += r.requests;
      leftTotals.set(s, lt);

      const rt = rightTotals.get(t) ?? { tokens: 0, cost: 0, requests: 0 };
      rt.tokens += r.totalTokens;
      rt.cost += r.officialCostUsd;
      rt.requests += r.requests;
      rightTotals.set(t, rt);

      const key = `${s}__${t}`;
      const lk = linkMap.get(key) ?? { source: s, target: t, tokens: 0, cost: 0, cacheTokens: 0, requests: 0 };
      lk.tokens += r.totalTokens;
      lk.cost += r.officialCostUsd;
      lk.cacheTokens += r.cacheHitTokens;
      lk.requests += r.requests;
      linkMap.set(key, lk);
    }

    const leftOrder = [...TOP_SANKEY_PROVIDERS, 'other-providers'].filter((id) => leftTotals.has(id));
    const rightOrder = [...TOP_SANKEY_FAMILIES, 'other-families'].filter((id) => rightTotals.has(id));

    const svgH = 516;
    const padY = 40;
    const gap = 11;
    const totalTok = Array.from(leftTotals.values()).reduce((a, b) => a + b.tokens, 0);

    const layoutSide = (order: string[], totals: Map<string, { tokens: number; cost: number; requests: number }>) => {
      const usableH = svgH - padY * 2 - gap * (order.length - 1);
      // Reserve minimum node height 12px so tiny buckets stay clickable and readable
      const rawHeights = order.map((id) => Math.max(14, (totals.get(id)!.tokens / totalTok) * usableH));
      const sumRaw = rawHeights.reduce((a, b) => a + b, 0);
      const scale = usableH / sumRaw;
      let y = padY;
      const nodes: {
        id: string;
        label: string;
        color: string;
        y: number;
        h: number;
        tokens: number;
        cost: number;
        requests: number;
      }[] = [];

      order.forEach((id, i) => {
        const h = rawHeights[i] * scale;
        const meta = totals.get(id)!;
        const info = famLabelMap.get(id);
        nodes.push({
          id,
          label: id === 'other-providers' ? '其余 14 家反代通道' : info ? info.name : id,
          color: info ? info.color : id === 'trae' ? '#F45D48' : '#E8C56E',
          y,
          h,
          tokens: meta.tokens,
          cost: meta.cost,
          requests: meta.requests,
        });
        y += h + gap;
      });
      return nodes;
    };

    const leftNodes = layoutSide(leftOrder, leftTotals);
    const rightNodes = layoutSide(rightOrder, rightTotals);
    const leftMap = new Map(leftNodes.map((n) => [n.id, n]));
    const rightMap = new Map(rightNodes.map((n) => [n.id, n]));

    const leftOffset = new Map<string, number>(leftNodes.map((n) => [n.id, n.y]));
    const rightOffset = new Map<string, number>(rightNodes.map((n) => [n.id, n.y]));

    const links = Array.from(linkMap.values())
      .sort((a, b) => {
        const ai = leftOrder.indexOf(a.source) * 100 + rightOrder.indexOf(a.target);
        const bi = leftOrder.indexOf(b.source) * 100 + rightOrder.indexOf(b.target);
        return ai - bi;
      })
      .map((lk) => {
        const ln = leftMap.get(lk.source)!;
        const rn = rightMap.get(lk.target)!;
        const lh = Math.max(1.8, (lk.tokens / ln.tokens) * ln.h);
        const rh = Math.max(1.8, (lk.tokens / rn.tokens) * rn.h);
        const y0 = leftOffset.get(lk.source)!;
        const y1 = rightOffset.get(lk.target)!;
        leftOffset.set(lk.source, y0 + lh);
        rightOffset.set(lk.target, y1 + rh);
        return {
          key: `${lk.source}__${lk.target}`,
          ...lk,
          sourceLabel: ln.label,
          targetLabel: rn.label,
          color: rn.color,
          y0,
          lh,
          y1,
          rh,
        };
      });

    return { svgH, leftNodes, rightNodes, links };
  }, [audit]);

  // Active inspection readout for Sankey
  const activeSankeySummary = useMemo(() => {
    if (hoveredLinkKey) {
      const lk = sankeyData.links.find((l) => l.key === hoveredLinkKey);
      if (lk) {
        return {
          title: `${lk.sourceLabel} → ${lk.targetLabel}`,
          tokens: lk.tokens,
          cost: lk.cost,
          requests: lk.requests,
          cachePct: lk.tokens > 0 ? (lk.cacheTokens / lk.tokens) * 100 : 0,
        };
      }
    }
    if (hoveredNode) {
      const node =
        hoveredNode.side === 'left'
          ? sankeyData.leftNodes.find((n) => n.id === hoveredNode.id)
          : sankeyData.rightNodes.find((n) => n.id === hoveredNode.id);
      if (node) {
        return {
          title: `${hoveredNode.side === 'left' ? '反代通道' : '模型家族'}：${node.label}`,
          tokens: node.tokens,
          cost: node.cost,
          requests: node.requests,
          cachePct: null as number | null,
        };
      }
    }
    return null;
  }, [hoveredLinkKey, hoveredNode, sankeyData]);

  // Filter & sort all 153 routes
  const filteredRoutes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return audit.routes
      .filter((r) => {
        if (!includeZeroRows && r.totalTokens === 0) return false;
        if (filterProvider !== 'ALL' && r.provider !== filterProvider) return false;
        if (filterFamily !== 'ALL' && r.familyId !== filterFamily) return false;
        if (q) {
          const hay = `${r.reqModel} ${r.upstreamModel} ${r.provider} ${r.familyName} ${r.vendor}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'official') return b.officialCostUsd - a.officialCostUsd || b.totalTokens - a.totalTokens;
        if (sortBy === 'tokens') return b.totalTokens - a.totalTokens || b.requests - a.requests;
        if (sortBy === 'requests') return b.requests - a.requests;
        if (sortBy === 'dbCost') return b.dbCostUsd - a.dbCostUsd;
        return b.effectiveCacheRate - a.effectiveCacheRate;
      });
  }, [audit.routes, includeZeroRows, filterProvider, filterFamily, searchQuery, sortBy]);

  const displayedRoutes = filteredRoutes.slice(0, visibleRowLimit);

  const displayedFamilies = showAllFamilies
    ? audit.families
    : audit.families.filter((f) => f.totalTokens > 10000);

  const mobileLinksForProv = useMemo(
    () =>
      sankeyData.links
        .filter((l) => l.source === mobileSankeyProv)
        .sort((a, b) => b.tokens - a.tokens),
    [sankeyData.links, mobileSankeyProv]
  );

  const handleRateInput = (fam: ComputedFamily, field: 'inRate' | 'cacheRate' | 'outRate', raw: string) => {
    const num = Math.max(0, Number(raw));
    if (Number.isNaN(num)) return;
    const current: CustomPriceOverride = overrides[fam.catalog.id] ?? {
      inRate: fam.appliedInRate,
      cacheRate: fam.appliedCacheRate,
      outRate: fam.appliedOutRate,
    };
    onUpdateOverride(fam.catalog.id, { ...current, [field]: num });
  };

  return (
    <section
      id="act-sankey-ledger"
      className="scroll-mt-16 border-b border-gold-500/15 bg-[#080B12] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-xs tracking-[0.18em] text-gold-300 uppercase">
              ACT 02 // ROUTING TOPOLOGY &amp; OFFICIAL PRICING AUDIT
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-ivory-50 sm:text-4xl">
              百亿算力路由桑基流 &amp; 全模型官方定价账簿
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              从 22 家反代通道流向 23 组模型家族的全量 Token 拓扑；点击任意模型可展开官方出处、四口径对照，
              并支持直接修改三档单价做实时 What-If 压力测试。
            </p>
          </div>

          {Object.keys(overrides).length > 0 && (
            <button
              type="button"
              onClick={onResetAllOverrides}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25"
            >
              <SparkResetIcon className="h-3.5 w-3.5" />
              重置全部自定义单价（{Object.keys(overrides).length} 项）
            </button>
          )}
        </div>

        {/* PART A: Interactive Sankey Topology */}
        <div className="mt-8 rounded-xl border border-gold-400/20 bg-[#0B0F17] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h3 className="text-base font-semibold text-ivory-50">
                上游反代通道 → 模型家族 · Token 算力流向图
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                悬停任意通道、模型或光束可高亮对应链路；线宽严格按真实总 Token 占比绘制
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#07090E] px-3 py-1.5 font-mono text-xs text-slate-200">
              {activeSankeySummary ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold text-gold-200">{activeSankeySummary.title}</span>
                  <span>{formatTokensZh(activeSankeySummary.tokens)}</span>
                  <span className="text-mint-300">{formatMoney(activeSankeySummary.cost, currency)}</span>
                  <span className="text-slate-400">{activeSankeySummary.requests.toLocaleString()} 次</span>
                  {activeSankeySummary.cachePct !== null && (
                    <span className="text-sky-300">缓存 {activeSankeySummary.cachePct.toFixed(1)}%</span>
                  )}
                </div>
              ) : (
                <span className="text-slate-400">将指针移至图内任意节点或连线查看精确分流明细</span>
              )}
            </div>
          </div>

          {/* Desktop True Proportional SVG Sankey (lg+ only so rendered SVG text is always >= 12px!) */}
          <div className="mt-5 hidden lg:block">
            <svg
              viewBox={`0 0 1160 ${sankeyData.svgH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label="上游反代通道到模型家族的 Token 流量桑基图"
            >
              {/* Column Titles */}
              <text x="6" y="20" fill="#94A3B8" fontSize="15.5" fontWeight="600">
                22 家上游反代通道（按总 Token）
              </text>
              <text x="1154" y="20" fill="#94A3B8" fontSize="15.5" fontWeight="600" textAnchor="end">
                模型家族（官方定价归组）
              </text>

              {/* Connecting Bezier Ribbons */}
              {sankeyData.links.map((lk) => {
                const xL = 278;
                const xR = 776;
                const cx = (xL + xR) / 2;
                const topPath = `M ${xL} ${lk.y0} C ${cx} ${lk.y0}, ${cx} ${lk.y1}, ${xR} ${lk.y1}`;
                const botPath = `L ${xR} ${lk.y1 + lk.rh} C ${cx} ${lk.y1 + lk.rh}, ${cx} ${lk.y0 + lk.lh}, ${xL} ${lk.y0 + lk.lh} Z`;

                const isHighlighted =
                  hoveredLinkKey === lk.key ||
                  (hoveredNode?.side === 'left' && hoveredNode.id === lk.source) ||
                  (hoveredNode?.side === 'right' && hoveredNode.id === lk.target);
                const anyActive = Boolean(hoveredLinkKey || hoveredNode);
                const fillOpacity = isHighlighted ? 0.62 : anyActive ? 0.08 : 0.28;

                return (
                  <path
                    key={lk.key}
                    d={`${topPath} ${botPath}`}
                    fill={lk.color}
                    fillOpacity={fillOpacity}
                    stroke={isHighlighted ? lk.color : 'none'}
                    strokeWidth={isHighlighted ? 1 : 0}
                    className="cursor-pointer transition-opacity duration-150"
                    onMouseEnter={() => setHoveredLinkKey(lk.key)}
                    onMouseLeave={() => setHoveredLinkKey(null)}
                  />
                );
              })}

              {/* Left Nodes (Providers) */}
              {sankeyData.leftNodes.map((n) => {
                const active = hoveredNode?.side === 'left' && hoveredNode.id === n.id;
                return (
                  <g
                    key={n.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredNode({ side: 'left', id: n.id })}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <rect
                      x={264}
                      y={n.y}
                      width={14}
                      height={n.h}
                      rx={2}
                      fill={n.id === 'trae' ? '#F45D48' : '#E8C56E'}
                      fillOpacity={active ? 1 : 0.85}
                    />
                    <text
                      x={252}
                      y={n.y + n.h / 2 + 5}
                      textAnchor="end"
                      fill={active ? '#FFFDF5' : '#E2E8F0'}
                      fontSize="15.5"
                      fontWeight={active ? '700' : '500'}
                    >
                      {n.label} · {formatTokensShort(n.tokens)}
                    </text>
                  </g>
                );
              })}

              {/* Right Nodes (Model Families) */}
              {sankeyData.rightNodes.map((n) => {
                const active = hoveredNode?.side === 'right' && hoveredNode.id === n.id;
                return (
                  <g
                    key={n.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredNode({ side: 'right', id: n.id })}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <rect
                      x={776}
                      y={n.y}
                      width={14}
                      height={n.h}
                      rx={2}
                      fill={n.color}
                      fillOpacity={active ? 1 : 0.88}
                    />
                    <text
                      x={802}
                      y={n.y + n.h / 2 + 5}
                      textAnchor="start"
                      fill={active ? '#FFFDF5' : '#E2E8F0'}
                      fontSize="15.5"
                      fontWeight={active ? '700' : '500'}
                    >
                      {n.label} ({formatTokensShort(n.tokens)})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Mobile & Tablet Touch-Interactive Route Explorer (Always >= 12px text, zero microscopic squishing!) */}
          <div className="mt-4 lg:hidden">
            <div className="text-xs font-medium text-slate-300">点选反代通道，查看其流向各模型家族的精确配比：</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {sankeyData.leftNodes.map((n) => {
                const active = mobileSankeyProv === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setMobileSankeyProv(n.id)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-gold-400/60 bg-gold-400/18 text-gold-200'
                        : 'border-white/10 bg-white/[0.03] text-slate-300'
                    }`}
                  >
                    {n.label} ({formatTokensShort(n.tokens)})
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-2.5 rounded-lg border border-white/10 bg-[#07090E] p-3.5">
              {mobileLinksForProv.map((lk) => {
                const provNode = sankeyData.leftNodes.find((n) => n.id === mobileSankeyProv);
                const pct = provNode ? (lk.tokens / provNode.tokens) * 100 : 0;
                return (
                  <div key={lk.key}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-ivory-100">{lk.targetLabel}</span>
                      <span className="font-mono text-mint-300">
                        {formatTokensZh(lk.tokens)} · {formatMoney(lk.cost, currency)}
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.max(3, pct)}%`, backgroundColor: lk.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* PART B: 23 Model Family Official Pricing Audit Cards with What-If Editor */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-xl font-bold text-ivory-50">
                全模型官方 API 消耗核算表（点击任意行展开出处与 What-If 调价）
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                价格单位：美元 / 百万 Token（输入未命中 · 缓存命中 · 输出）；支持一键微调任意模型单价并全局重算
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllFamilies((v) => !v)}
              className="rounded-lg border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-ivory-100 transition hover:border-gold-400/50 hover:text-gold-200"
            >
              {showAllFamilies
                ? `折叠微用量测试模型（当前显示全部 ${audit.families.length} 组）`
                : `展开全部 ${audit.families.length} 组（含 <1 万 Token 测试模型）`}
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {displayedFamilies.map((fam) => {
              const isOpen = expandedFamId === fam.catalog.id;
              const costShare =
                audit.totals.activeOfficialCostUsd > 0
                  ? (fam.officialCostUsd / audit.totals.activeOfficialCostUsd) * 100
                  : 0;
              return (
                <div
                  key={fam.catalog.id}
                  className={`rounded-xl border transition ${
                    isOpen
                      ? 'border-gold-400/45 bg-[#0D131F]'
                      : 'border-white/10 bg-[#0B0F17] hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFamId(isOpen ? null : fam.catalog.id)}
                    aria-expanded={isOpen}
                    className="w-full p-4 text-left"
                  >
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
                      {/* Model Name & Badges */}
                      <div className="flex items-start gap-3 md:col-span-4">
                        <span
                          className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: fam.catalog.color }}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-ivory-50">{fam.catalog.name}</span>
                            <span
                              className={`rounded border px-1.5 py-0.5 text-xs font-medium ${
                                STATUS_STYLE[fam.catalog.status]
                              }`}
                            >
                              {fam.catalog.statusLabel}
                            </span>
                            {fam.isOverridden && (
                              <span className="rounded border border-amber-400/45 bg-amber-400/20 px-1.5 py-0.5 font-mono text-xs text-amber-200">
                                已自定义
                              </span>
                            )}
                          </div>
                          <div className="mt-1 font-mono text-xs text-slate-400">
                            {fam.catalog.vendor} · {fam.requests.toLocaleString()} 次 · 缓存{' '}
                            <span className="text-sky-300">{fam.cacheHitRate.toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>

                      {/* Official 3-Tier Unit Price */}
                      <div className="font-mono text-xs md:col-span-3">
                        <div className="text-xs text-slate-400">官方单价 ($/1M · 输/缓/出)</div>
                        <div className="mt-0.5 text-ivory-100">
                          ${fam.appliedInRate.toFixed(3).replace(/0$/, '')}
                          <span className="mx-1 text-slate-600">/</span>
                          <span className="text-sky-300">
                            ${fam.appliedCacheRate.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}
                          </span>
                          <span className="mx-1 text-slate-600">/</span>
                          <span className="text-violet-300">${fam.appliedOutRate.toFixed(3).replace(/0$/, '')}</span>
                        </div>
                      </div>

                      {/* Tokens */}
                      <div className="font-mono text-xs md:col-span-2 md:text-right">
                        <div className="text-xs text-slate-400">总 Token</div>
                        <div className="mt-0.5 font-semibold text-ivory-100">
                          {formatTokensZh(fam.totalTokens)}
                        </div>
                      </div>

                      {/* Official Cost + DB Cost + Expand Chevron */}
                      <div className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end">
                        <div className="font-mono md:text-right">
                          <div className="text-base font-bold text-gold-200">
                            {formatMoney(fam.officialCostUsd, currency)}
                            <span className="ml-1.5 text-xs font-normal text-slate-400">
                              ({costShare.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="text-xs text-slate-400">
                            原库 {formatMoney(fam.dbCostUsd, currency)} · 差{' '}
                            <span className={fam.dbDeltaUsd >= 0 ? 'text-mint-300' : 'text-rose-300'}>
                              {formatMoney(fam.dbDeltaUsd, currency, { signed: true })}
                            </span>
                          </div>
                        </div>
                        <ChevronIcon open={isOpen} className="h-4 w-4 shrink-0 text-slate-400" />
                      </div>
                    </div>

                    {/* Micro Share Bar */}
                    <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.05]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(0.6, costShare)}%`,
                          backgroundColor: fam.catalog.color,
                        }}
                      />
                    </div>
                  </button>

                  {/* Expanded Audit Source & Live What-If Unit Price Editor */}
                  {isOpen && (
                    <div className="border-t border-white/10 bg-[#070A11] px-4 py-4 sm:px-5">
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                        {/* Left: Exact Token Split + Source Note */}
                        <div className="space-y-3 lg:col-span-7">
                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                            <div className="rounded border border-white/10 bg-white/[0.02] p-2.5 font-mono text-xs">
                              <div className="text-slate-400">未命中输入</div>
                              <div className="mt-0.5 font-semibold text-ivory-100">
                                {fam.uncachedInput.toLocaleString()}
                              </div>
                            </div>
                            <div className="rounded border border-white/10 bg-white/[0.02] p-2.5 font-mono text-xs">
                              <div className="text-slate-400">缓存命中输入</div>
                              <div className="mt-0.5 font-semibold text-sky-300">
                                {fam.cacheHitTokens.toLocaleString()}
                              </div>
                            </div>
                            <div className="rounded border border-white/10 bg-white/[0.02] p-2.5 font-mono text-xs">
                              <div className="text-slate-400">估算输出 Token</div>
                              <div className="mt-0.5 font-semibold text-violet-300">
                                {fam.outputTokens.toLocaleString()}
                              </div>
                            </div>
                            <div className="rounded border border-white/10 bg-white/[0.02] p-2.5 font-mono text-xs">
                              <div className="text-slate-400">无缓存全价</div>
                              <div className="mt-0.5 font-semibold text-gold-200">
                                {formatMoney(fam.noCacheCostUsd, currency)}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-xs leading-relaxed text-slate-300">
                            <div>
                              <strong className="text-gold-200">核查依据：</strong>
                              {fam.catalog.sourceNote}
                            </div>
                            <div className="mt-1 text-slate-400">
                              <strong className="text-slate-300">优惠/国内档：</strong>
                              {fam.catalog.altNote}
                            </div>
                            {fam.providers.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                <span className="text-slate-400">承接反代通道：</span>
                                {fam.providers.map((p) => (
                                  <span
                                    key={p}
                                    className="rounded border border-white/10 bg-[#0B0F17] px-2 py-0.5 font-mono text-xs text-slate-200"
                                  >
                                    {p}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right: Interactive What-If Unit Price Editor */}
                        <div className="rounded-lg border border-gold-400/25 bg-gold-400/[0.04] p-3.5 lg:col-span-5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-200">
                              <SlidersIcon className="h-3.5 w-3.5" />
                              What-If 单价压力测试 ($ / 1M Tokens)
                            </div>
                            {fam.isOverridden && (
                              <button
                                type="button"
                                onClick={() => onUpdateOverride(fam.catalog.id, null)}
                                className="inline-flex items-center gap-1 rounded border border-gold-400/35 px-2 py-0.5 text-xs text-gold-200 hover:bg-gold-400/15"
                              >
                                <SparkResetIcon className="h-3 w-3" />
                                恢复官价
                              </button>
                            )}
                          </div>
                          <div className="mt-3 grid grid-cols-3 gap-2">
                            <label className="block text-xs">
                              <span className="text-slate-400">未命中输入</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={fam.appliedInRate}
                                onChange={(e) => handleRateInput(fam, 'inRate', e.target.value)}
                                className="mt-1 w-full rounded border border-white/15 bg-[#07090E] px-2 py-1.5 font-mono text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
                              />
                            </label>
                            <label className="block text-xs">
                              <span className="text-sky-300">缓存命中</span>
                              <input
                                type="number"
                                step="0.001"
                                min="0"
                                value={fam.appliedCacheRate}
                                onChange={(e) => handleRateInput(fam, 'cacheRate', e.target.value)}
                                className="mt-1 w-full rounded border border-white/15 bg-[#07090E] px-2 py-1.5 font-mono text-xs text-sky-200 focus:border-sky-400 focus:outline-none"
                              />
                            </label>
                            <label className="block text-xs">
                              <span className="text-violet-300">模型输出</span>
                              <input
                                type="number"
                                step="0.05"
                                min="0"
                                value={fam.appliedOutRate}
                                onChange={(e) => handleRateInput(fam, 'outRate', e.target.value)}
                                className="mt-1 w-full rounded border border-white/15 bg-[#07090E] px-2 py-1.5 font-mono text-xs text-violet-200 focus:border-violet-400 focus:outline-none"
                              />
                            </label>
                          </div>
                          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5 font-mono text-xs text-slate-300">
                            <div>标准原值：{formatMoney(fam.stdRawCostUsd, currency)}</div>
                            <div>谷时/国内：{formatMoney(fam.altRawCostUsd, currency)}</div>
                            <div>还原(峰)：{formatMoney(fam.stdNormCostUsd, currency)}</div>
                            <div>还原(谷)：{formatMoney(fam.altNormCostUsd, currency)}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* PART C: Zero-Omission 153-Row Route Ledger */}
        <div className="mt-12 rounded-xl border border-white/12 bg-[#0B0F17] p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="font-display text-xs tracking-[0.14em] text-sky-300 uppercase">
                COMPLETE ROUTE LEDGER · 04_按模型汇总.csv
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold text-ivory-50">
                全量 153 条路由原始明细台账（零省略）
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                其中 {DATASET.meta.nonZeroModelRoutes} 条有 Token 消耗，{DATASET.meta.zeroModelRoutes} 条为 0 Token 探测/失败路由；当前匹配{' '}
                <strong className="font-mono text-ivory-100">{filteredRoutes.length}</strong> 条
              </p>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/12 bg-[#07090E] px-3 py-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={includeZeroRows}
                onChange={(e) => setIncludeZeroRows(e.target.checked)}
                className="accent-gold-400"
              />
              包含 70 条 0 Token 失败/探测路由（共 153 条）
            </label>
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <SearchLensIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索请求模型 / 上游模型 / 通道..."
                aria-label="搜索路由明细"
                className="w-full rounded-lg border border-white/12 bg-[#07090E] py-2 pr-3 pl-9 text-xs text-ivory-50 placeholder:text-slate-500 focus:border-gold-400/60 focus:outline-none"
              />
            </div>

            <select
              value={filterProvider}
              onChange={(e) => setFilterProvider(e.target.value)}
              aria-label="按反代通道筛选"
              className="rounded-lg border border-white/12 bg-[#07090E] px-3 py-2 text-xs text-ivory-100 focus:border-gold-400/60 focus:outline-none"
            >
              <option value="ALL">全部 22 家反代通道</option>
              {DATASET.providers.map((p) => (
                <option key={p.provider} value={p.provider}>
                  {p.provider} ({p.requests.toLocaleString()} 次)
                </option>
              ))}
            </select>

            <select
              value={filterFamily}
              onChange={(e) => setFilterFamily(e.target.value)}
              aria-label="按模型家族筛选"
              className="rounded-lg border border-white/12 bg-[#07090E] px-3 py-2 text-xs text-ivory-100 focus:border-gold-400/60 focus:outline-none"
            >
              <option value="ALL">全部 23 组模型家族</option>
              {audit.families.map((f) => (
                <option key={f.catalog.id} value={f.catalog.id}>
                  {f.catalog.name}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="排序方式"
              className="rounded-lg border border-white/12 bg-[#07090E] px-3 py-2 text-xs text-ivory-100 focus:border-gold-400/60 focus:outline-none"
            >
              <option value="official">排序：按官方 API 费用（降序）</option>
              <option value="tokens">排序：按总 Token（降序）</option>
              <option value="requests">排序：按请求数（降序）</option>
              <option value="dbCost">排序：按原库记账费用（降序）</option>
              <option value="cacheRate">排序：按缓存命中率（降序）</option>
            </select>
          </div>

          {/* Desktop Precision Table (lg+) */}
          <div className="mt-4 hidden lg:block">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/12 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  <th className="py-2.5 pr-3">请求模型 → 上游模型</th>
                  <th className="px-2 py-2.5">通道</th>
                  <th className="px-2 py-2.5">计费归组</th>
                  <th className="px-2 py-2.5 text-right">请求 / 成功</th>
                  <th className="px-2 py-2.5 text-right">总 Token</th>
                  <th className="px-2 py-2.5 text-right">缓存命中率</th>
                  <th className="px-2 py-2.5 text-right">原库费用</th>
                  <th className="py-2.5 pl-2 text-right">官方 API 费用</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {displayedRoutes.map((r) => (
                  <tr key={r.id} className="transition hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-3 font-mono">
                      <div className="font-medium text-ivory-100">{r.reqModel}</div>
                      {r.upstreamModel !== r.reqModel && (
                        <div className="text-xs text-slate-400">↳ {r.upstreamModel}</div>
                      )}
                    </td>
                    <td className="px-2 py-2.5 font-mono text-slate-300">{r.provider}</td>
                    <td className="px-2 py-2.5">
                      <span className="inline-flex items-center gap-1.5 text-slate-200">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: r.familyColor }}
                        />
                        <span>{r.familyName}</span>
                      </span>
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono text-slate-300">
                      {r.requests.toLocaleString()} /{' '}
                      <span className="text-mint-300">{r.successful.toLocaleString()}</span>
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono text-ivory-100">
                      {r.totalTokens.toLocaleString()}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono">
                      <span
                        className={
                          r.effectiveCacheRate === 0 && r.totalTokens > 0
                            ? 'text-rose-300'
                            : 'text-sky-300'
                        }
                      >
                        {r.totalTokens > 0 ? `${r.effectiveCacheRate.toFixed(1)}%` : '—'}
                      </span>
                      {r.isTraeSimulated && (
                        <span className="ml-1 text-xs text-sky-400">(还原)</span>
                      )}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono text-slate-400">
                      {formatMoney(r.dbCostUsd, currency)}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono font-semibold text-gold-200">
                      {formatMoney(r.officialCostUsd, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Structured Cards (< lg, zero horizontal scroll!) */}
          <div className="mt-4 space-y-2.5 lg:hidden">
            {displayedRoutes.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-white/10 bg-[#07090E] p-3.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="break-all font-mono font-semibold text-ivory-100">
                      {r.reqModel}
                    </div>
                    {r.upstreamModel !== r.reqModel && (
                      <div className="mt-0.5 break-all font-mono text-xs text-slate-400">
                        上游：{r.upstreamModel}
                      </div>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold text-gold-200">
                    {formatMoney(r.officialCostUsd, currency)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-300">
                  <span className="rounded bg-white/[0.06] px-1.5 py-0.5">{r.provider}</span>
                  <span>{r.familyName}</span>
                  <span>总Token {formatTokensShort(r.totalTokens)}</span>
                  <span className="text-sky-300">
                    缓存 {r.totalTokens > 0 ? `${r.effectiveCacheRate.toFixed(1)}%` : '—'}
                  </span>
                  <span className="text-slate-400">
                    请求 {r.requests.toLocaleString()} (成 {r.successful.toLocaleString()})
                  </span>
                  <span className="text-slate-400">原库 {formatMoney(r.dbCostUsd, currency)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Load More / Show All 153 Button */}
          {filteredRoutes.length > visibleRowLimit && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleRowLimit((n) => n + 40)}
                className="rounded-lg border border-gold-400/40 bg-gold-400/10 px-4 py-2 text-xs font-semibold text-gold-200 transition hover:bg-gold-400/20"
              >
                展开更多（已显示 {displayedRoutes.length} / {filteredRoutes.length} 条）
              </button>
              <button
                type="button"
                onClick={() => setVisibleRowLimit(filteredRoutes.length)}
                className="rounded-lg border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 transition hover:border-white/35 hover:text-ivory-50"
              >
                一次性展开全部 {filteredRoutes.length} 条
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
