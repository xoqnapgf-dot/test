import React from 'react';
import { BILLING_LENSES, DATASET, formatMoney, formatTokensZh } from '../data/calculator';
import type { AuditComputation, BillingLensId, CurrencyCode } from '../data/types';
import { AnimatedNumber } from './AnimatedNumber';
import { PrismIcon, ShieldAuditIcon, SparkResetIcon } from './Icons';
import { TokenBeamCanvas } from './TokenBeamCanvas';

interface ActHeroClearinghouseProps {
  audit: AuditComputation;
  currency: CurrencyCode;
  lens: BillingLensId;
  onLensChange: (lens: BillingLensId) => void;
  sunkCostUsd: number;
  onSunkCostChange: (val: number) => void;
  reducedMotion: boolean;
}

export const ActHeroClearinghouse: React.FC<ActHeroClearinghouseProps> = ({
  audit,
  currency,
  lens,
  onLensChange,
  sunkCostUsd,
  onSunkCostChange,
  reducedMotion,
}) => {
  const { meta } = DATASET;
  const { totals } = audit;
  const activeLensMeta = BILLING_LENSES.find((l) => l.id === lens) ?? BILLING_LENSES[0];

  const cacheReductionPct =
    totals.activeNoCacheCostUsd > 0
      ? (totals.activeCacheSavingsUsd / totals.activeNoCacheCostUsd) * 100
      : 0;

  const proxySavingsRatio =
    totals.activeOfficialCostUsd > 0
      ? (totals.netSavingsUsd / totals.activeOfficialCostUsd) * 100
      : 100;

  // Forensic diff breakdown (Std Raw vs DB Built-in)
  const forensicGains = audit.families
    .filter((f) => f.stdRawCostUsd - f.dbCostUsd > 0.5)
    .sort((a, b) => (b.stdRawCostUsd - b.dbCostUsd) - (a.stdRawCostUsd - a.dbCostUsd))
    .slice(0, 6);

  const forensicOver = audit.families
    .filter((f) => f.dbCostUsd - f.stdRawCostUsd > 0.2)
    .sort((a, b) => (b.dbCostUsd - b.stdRawCostUsd) - (a.dbCostUsd - a.stdRawCostUsd));

  // Waterfall bar normalized widths (relative to activeNoCacheCostUsd)
  const wfMax = Math.max(1, totals.activeNoCacheCostUsd);
  const wNoCache = 100;
  const wCacheCut = (totals.activeCacheSavingsUsd / wfMax) * 100;
  const wOfficial = (totals.activeOfficialCostUsd / wfMax) * 100;
  const wProxyCut = (totals.netSavingsUsd / wfMax) * 100;
  const wFinalPaid = (sunkCostUsd / wfMax) * 100;

  return (
    <section
      id="act-clearinghouse"
      className="scroll-mt-16 relative overflow-hidden border-b border-gold-500/15 bg-[#07090E] pt-20 pb-16 sm:pt-24 sm:pb-24"
    >
      {/* Architectural Optical Artwork Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="./images/hero-clearinghouse.jpg"
          alt=""
          className="h-full w-full object-cover object-right opacity-55 mix-blend-lighten sm:opacity-65"
        />
        {/* Sculpted dark vignette ensuring AAA contrast on left/center typography */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, #07090E 0%, rgba(7,9,14,0.93) 44%, rgba(7,9,14,0.62) 74%, rgba(7,9,14,0.82) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,9,14,0.75) 0%, rgba(7,9,14,0.12) 28%, rgba(7,9,14,0.58) 76%, #07090E 100%)',
          }}
        />
        <TokenBeamCanvas reducedMotion={reducedMotion} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Top Metadata Stamp */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/10 px-3 py-1 font-display font-medium tracking-[0.14em] text-gold-200 uppercase">
            <PrismIcon className="h-3.5 w-3.5 text-gold-300" />
            ACT 01 · CLEARINGHOUSE LEDGER
          </span>
          <span className="font-mono text-slate-300">
            账期 {meta.dateRangeStart} — {meta.dateRangeEnd}（{meta.activeDays} 天）
          </span>
          <span className="hidden text-slate-500 sm:inline">|</span>
          <span className="font-mono text-slate-400">
            导出快照 {meta.exportTime} · 汇率 1 USD = {meta.usdCnyRate} CNY
          </span>
        </div>

        {/* Main Hero Grid */}
        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          {/* Left Monument Readout (7 cols) */}
          <div className="lg:col-span-7">
            <h1 className="font-serif text-3xl leading-[1.15] font-bold tracking-tight text-ivory-50 sm:text-5xl lg:text-[54px]">
              百亿 Token 反代清算所
              <span className="mt-1 block bg-gradient-to-r from-gold-200 via-mint-300 to-sky-300 bg-clip-text text-transparent">
                零元现金账簿审计
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              全量解析 <strong className="font-semibold text-ivory-100">Agent2API</strong> 导出的全部 10 份原始文件：
              跨越 <strong className="font-mono text-ivory-100">{meta.activeDays}</strong> 天、
              <strong className="font-mono text-ivory-100">{meta.totalProviders}</strong> 家上游反代通道、
              <strong className="font-mono text-ivory-100">{meta.totalAccounts}</strong> 个免费/签到账号与{' '}
              <strong className="font-mono text-ivory-100">{meta.totalModelRoutes}</strong> 条路由记录，
              以多来源核实的 <strong className="text-gold-200">2026 官方 API 三档挂牌价</strong> 逐行重算，
              还原被数据库漏计的每一分算力价值。
            </p>

            {/* Primary Settlement Box */}
            <div className="ledger-frame mt-7 rounded-xl border border-gold-400/25 bg-[#0B0F17]/90 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-md sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-mint-400 shadow-[0_0_10px_#2EE59D]" />
                  <span className="text-xs font-semibold text-ivory-100">
                    {activeLensMeta.fullLabel}
                  </span>
                </div>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-xs font-medium ${
                    activeLensMeta.isEstimate
                      ? 'border border-sky-400/35 bg-sky-400/15 text-sky-200'
                      : 'border border-mint-400/35 bg-mint-400/15 text-mint-200'
                  }`}
                >
                  {activeLensMeta.tag}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
                <div className="sm:col-span-7">
                  <div className="text-xs font-medium text-mint-300/90">
                    使用 Agent2API 反代后 · 净省官方 API 费用
                  </div>
                  <div className="mt-1.5 font-mono text-4xl font-bold tracking-tight text-mint-300 sm:text-5xl xl:text-[52px]">
                    <AnimatedNumber
                      value={totals.netSavingsUsd}
                      formatter={(v) => formatMoney(v, currency)}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-300">
                    <span>
                      折合{' '}
                      <strong className="text-ivory-100">
                        {formatMoney(totals.netSavingsUsd, currency === 'USD' ? 'CNY' : 'USD')}
                      </strong>
                    </span>
                    <span className="text-slate-600">·</span>
                    <span>
                      实付抵扣{' '}
                      <strong className="text-gold-200">
                        {formatMoney(sunkCostUsd, currency)}
                      </strong>
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-mint-300">
                      省钱率 {proxySavingsRatio.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4 sm:col-span-5 sm:grid-cols-1 sm:gap-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5 xl:grid-cols-2">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-400">官方 API 等效账单</div>
                    <div className="mt-1 font-mono text-lg font-bold text-gold-200 xl:text-xl">
                      <AnimatedNumber
                        value={totals.activeOfficialCostUsd}
                        formatter={(v) => formatMoney(v, currency)}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">三档单价逐行核算</div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-slate-400">无缓存标价总值</div>
                    <div className="mt-1 font-mono text-lg font-bold text-sky-300 xl:text-xl">
                      <AnimatedNumber
                        value={totals.activeNoCacheCostUsd}
                        formatter={(v) => formatMoney(v, currency)}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      缓存先省 {cacheReductionPct.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Lens Direct Comparison Strip */}
              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/10 pt-4 sm:grid-cols-4">
                {[
                  { id: 'std-raw' as BillingLensId, label: 'A · 官方标准价', val: totals.stdRawUsd, note: '原始字段 · 实测' },
                  { id: 'alt-raw' as BillingLensId, label: 'B · 谷时/国内价', val: totals.altRawUsd, note: '原始字段 · 实测' },
                  { id: 'std-trae-norm' as BillingLensId, label: 'C · 缓存还原(峰)', val: totals.stdTraeNormUsd, note: 'Trae校正 · 估算' },
                  { id: 'alt-trae-norm' as BillingLensId, label: 'D · 缓存还原(谷)', val: totals.altTraeNormUsd, note: 'Trae校正 · 估算' },
                ].map((card) => {
                  const selected = lens === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => onLensChange(card.id)}
                      className={`rounded-lg border p-2.5 text-left transition ${
                        selected
                          ? 'border-gold-400/65 bg-gold-400/12 shadow-[0_0_20px_rgba(232,197,110,0.12)]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className={`text-xs font-medium ${selected ? 'text-gold-200' : 'text-slate-300'}`}>
                        {card.label}
                      </div>
                      <div className="mt-1 font-mono text-base font-bold text-ivory-50">
                        {formatMoney(card.val, currency)}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">{card.note}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Key Telemetry Stack (5 cols) */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="col-span-2 rounded-xl border border-white/12 bg-[#0B0F17]/88 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>全周期总消耗 Token（100% 全口径）</span>
                <span className="font-mono text-sky-300">≈ 93 亿中文汉字</span>
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tracking-tight text-ivory-50 sm:text-4xl">
                {meta.totalTokens.toLocaleString('en-US')}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-xs">
                <div>
                  <div className="text-slate-400">缓存命中输入</div>
                  <div className="mt-0.5 font-mono font-semibold text-sky-300">
                    {formatTokensZh(meta.cacheHitTokens)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">未命中新输入</div>
                  <div className="mt-0.5 font-mono font-semibold text-gold-200">
                    {formatTokensZh(meta.uncachedInputTokens)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">模型生成输出</div>
                  <div className="mt-0.5 font-mono font-semibold text-violet-300">
                    {formatTokensZh(meta.outputTokens)}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/12 bg-[#0B0F17]/88 p-4 backdrop-blur-md">
              <div className="text-xs text-slate-400">总请求 / HTTP 200</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-ivory-50">
                {meta.totalRequests.toLocaleString('en-US')}
              </div>
              <div className="mt-1 flex items-center justify-between font-mono text-xs">
                <span className="text-mint-300">成功 {meta.successRate}%</span>
                <span className="text-slate-400">{meta.successfulRequests.toLocaleString()}</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/12 bg-[#0B0F17]/88 p-4 backdrop-blur-md">
              <div className="text-xs text-slate-400">全局缓存命中率</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-sky-300">
                {meta.cacheHitRate}%
              </div>
              <div className="mt-1 font-mono text-xs text-slate-400">
                剔除 Trae 后达 <span className="text-sky-200">90.9%</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/12 bg-[#0B0F17]/88 p-4 backdrop-blur-md">
              <div className="text-xs text-slate-400">免费反代池规模</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-gold-200">
                {meta.totalAccounts} <span className="text-sm font-normal text-slate-400">账号</span>
              </div>
              <div className="mt-1 text-xs text-slate-400">
                横跨 {meta.totalProviders} 家通道 · 119 次自动签到
              </div>
            </div>

            <div className="rounded-xl border border-white/12 bg-[#0B0F17]/88 p-4 backdrop-blur-md">
              <div className="text-xs text-slate-400">原库自带记账费用</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-rose-300">
                {formatMoney(meta.dbTotalCostUsd, currency)}
              </div>
              <div className="mt-1 text-xs text-slate-400">
                含 {meta.dailyUnpricedRequests.toLocaleString()}+ 未定价漏计
              </div>
            </div>
          </div>
        </div>

        {/* Lower Act 01 Split: Dual Savings Waterfall + Forensic DB Diff */}
        <div className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Dual Savings Waterfall (7 cols) */}
          <div className="rounded-xl border border-gold-400/20 bg-[#0B0F17]/92 p-5 sm:p-6 xl:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-xs tracking-[0.16em] text-gold-300 uppercase">
                  DUAL-STAGE SAVINGS WATERFALL
                </p>
                <h2 className="mt-1 font-serif text-xl font-bold text-ivory-50">
                  双重省钱瀑布：从无缓存标价到实付归零
                </h2>
              </div>
              <span className="rounded border border-mint-400/30 bg-mint-400/10 px-2.5 py-1 font-mono text-xs text-mint-300">
                综合压降 {((1 - sunkCostUsd / wfMax) * 100).toFixed(1)}%
              </span>
            </div>

            {/* Precision Horizontal Waterfall Bars (100% readable on 375px mobile AND 1920px desktop!) */}
            <div className="mt-6 space-y-4">
              {/* Step 1: Raw Uncached Value */}
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium text-ivory-100">
                    ① 原始无缓存算力总值（124.11 亿 Token 全价）
                  </span>
                  <span className="font-mono font-bold text-sky-200">
                    {formatMoney(totals.activeNoCacheCostUsd, currency)}
                  </span>
                </div>
                <div className="mt-1.5 h-7 w-full overflow-hidden rounded bg-white/[0.04] p-0.5">
                  <div
                    className="flex h-full items-center justify-end rounded-sm bg-gradient-to-r from-sky-500/45 to-sky-400/80 px-2.5 font-mono text-xs font-semibold text-ivory-50 transition-all duration-500"
                    style={{ width: `${wNoCache}%` }}
                  >
                    100%
                  </div>
                </div>
              </div>

              {/* Step 2: Prompt Caching Reduction */}
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium text-sky-200">
                    ② Prompt Caching 前缀缓存削减（{formatTokensZh(meta.cacheHitTokens)} 命中）
                  </span>
                  <span className="font-mono font-bold text-sky-300">
                    -{formatMoney(totals.activeCacheSavingsUsd, currency)}
                  </span>
                </div>
                <div className="relative mt-1.5 h-7 w-full overflow-hidden rounded bg-white/[0.04] p-0.5">
                  <div
                    className="absolute top-0.5 bottom-0.5 flex items-center justify-center rounded-sm border border-sky-400/50 bg-sky-400/20 font-mono text-xs font-semibold text-sky-200 transition-all duration-500"
                    style={{
                      left: `${Math.max(0, wOfficial)}%`,
                      width: `${Math.max(2, wCacheCut)}%`,
                    }}
                  >
                    -{cacheReductionPct.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Step 3: Official API Payable Bill */}
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium text-gold-200">
                    ③ 官方 API 直连应付账单（当前口径：{activeLensMeta.shortLabel}）
                  </span>
                  <span className="font-mono font-bold text-gold-200">
                    {formatMoney(totals.activeOfficialCostUsd, currency)}
                  </span>
                </div>
                <div className="mt-1.5 h-7 w-full overflow-hidden rounded bg-white/[0.04] p-0.5">
                  <div
                    className="flex h-full items-center justify-between rounded-sm bg-gradient-to-r from-gold-500/60 to-gold-300/90 px-2.5 font-mono text-xs font-bold text-[#07090E] transition-all duration-500"
                    style={{ width: `${Math.max(12, wOfficial)}%` }}
                  >
                    <span>应付基准</span>
                    <span>{wOfficial.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* Step 4: Agent2API Free Pool Savings */}
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium text-mint-300">
                    ④ Agent2API 41 账号反代池抵消（免费/签到/赠送额度）
                  </span>
                  <span className="font-mono font-bold text-mint-300">
                    -{formatMoney(totals.netSavingsUsd, currency)}
                  </span>
                </div>
                <div className="relative mt-1.5 h-7 w-full overflow-hidden rounded bg-white/[0.04] p-0.5">
                  <div
                    className="absolute top-0.5 bottom-0.5 flex items-center justify-center rounded-sm border border-mint-400/60 bg-mint-400/25 font-mono text-xs font-bold text-mint-200 transition-all duration-500"
                    style={{
                      left: `${Math.min(96, wFinalPaid)}%`,
                      width: `${Math.max(4, Math.min(100 - wFinalPaid, wProxyCut))}%`,
                    }}
                  >
                    净省 {formatMoney(totals.netSavingsUsd, currency)}
                  </div>
                </div>
              </div>

              {/* Step 5: Actual Out-of-Pocket Cash */}
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium text-ivory-100">
                    ⑤ 实际现金支出（默认 $0.00，下方可自填隐性成本）
                  </span>
                  <span className="font-mono font-bold text-ivory-50">
                    {formatMoney(sunkCostUsd, currency)}
                  </span>
                </div>
                <div className="mt-1.5 flex h-7 w-full items-center overflow-hidden rounded border border-mint-400/30 bg-mint-400/[0.06] px-2.5">
                  {sunkCostUsd > 0 ? (
                    <div
                      className="h-4 rounded-sm bg-rose-400/80 transition-all duration-300"
                      style={{ width: `${Math.max(2, Math.min(100, wFinalPaid))}%` }}
                    />
                  ) : (
                    <span className="font-mono text-xs font-semibold text-mint-300">
                      $0.00 · 20 份账号快照实证全员免费版 / Trial / 每日签到 / 运营裂变包
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Sunk Cost Offset Slider */}
            <div className="mt-6 rounded-lg border border-white/10 bg-[#07090E]/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="sunk-cost-slider" className="text-xs font-medium text-slate-300">
                  可选抵扣：填入假设的账号订阅 / 代理服务器 / 电费隐性成本
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-gold-200">
                    {formatMoney(sunkCostUsd, currency)}
                  </span>
                  {sunkCostUsd > 0 && (
                    <button
                      type="button"
                      onClick={() => onSunkCostChange(0)}
                      className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-0.5 text-xs text-slate-300 hover:border-gold-400/50 hover:text-gold-200"
                    >
                      <SparkResetIcon className="h-3 w-3" />
                      归零
                    </button>
                  )}
                </div>
              </div>
              <input
                id="sunk-cost-slider"
                type="range"
                min={0}
                max={300}
                step={5}
                value={sunkCostUsd}
                onChange={(e) => onSunkCostChange(Number(e.target.value))}
                className="ledger-slider mt-3 w-full"
              />
              <div className="mt-1 flex justify-between font-mono text-xs text-slate-400">
                <span>$0（实测零支出）</span>
                <span>$50</span>
                <span>$150</span>
                <span>$300</span>
              </div>
            </div>
          </div>

          {/* Forensic Diff: DB Built-in vs Audited Official (5 cols) */}
          <div className="rounded-xl border border-white/12 bg-[#0B0F17]/92 p-5 sm:p-6 xl:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-xs tracking-[0.16em] text-rose-300 uppercase">
                  FORENSIC COST RECONCILIATION
                </p>
                <h2 className="mt-1 font-serif text-xl font-bold text-ivory-50">
                  为何导出库只算了 {formatMoney(totals.dbCostUsd, currency)}？
                </h2>
              </div>
              <ShieldAuditIcon className="h-5 w-5 shrink-0 text-gold-300" />
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              原数据库内置计费存在<strong className="text-ivory-100">正反双向失真</strong>：
              一方面漏算了超过 <strong className="font-mono text-rose-300">35,790+</strong> 次未定价请求，
              另一方面却对 <code className="font-mono text-gold-200">glm-5.3-flash</code> 套用了约 2× 官方价的高估单价。
            </p>

            {/* 3-Step Mathematical Bridge */}
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-[#07090E]/85 p-3 font-mono text-xs">
              <div>
                <div className="text-slate-400">原库记账</div>
                <div className="mt-1 text-base font-bold text-slate-200">
                  {formatMoney(totals.dbCostUsd, currency)}
                </div>
              </div>
              <div>
                <div className="text-mint-300">补回漏计</div>
                <div className="mt-1 text-base font-bold text-mint-300">
                  +{formatMoney(totals.dbUnderCountUsd, currency)}
                </div>
              </div>
              <div>
                <div className="text-rose-300">核减高估</div>
                <div className="mt-1 text-base font-bold text-rose-300">
                  -{formatMoney(totals.dbOverCountUsd, currency)}
                </div>
              </div>
            </div>

            {/* Top Discrepancy Rows */}
            <div className="mt-4 space-y-2.5">
              <div className="text-xs font-semibold text-mint-300">
                ▲ 主要漏计项（原库缺失定价 → 补按官方标准价）
              </div>
              {forensicGains.map((f) => {
                const delta = f.stdRawCostUsd - f.dbCostUsd;
                const pctBar = Math.min(100, (delta / Math.max(1, totals.dbUnderCountUsd)) * 100);
                return (
                  <div key={f.catalog.id} className="text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-ivory-100">
                        {f.catalog.name}
                      </span>
                      <span className="shrink-0 font-mono text-mint-300">
                        +{formatMoney(delta, currency)}
                        <span className="ml-1.5 text-xs text-slate-400">
                          (库 {formatMoney(f.dbCostUsd, currency)})
                        </span>
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-mint-400/75"
                        style={{ width: `${Math.max(3, pctBar)}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              <div className="pt-2 text-xs font-semibold text-rose-300">
                ▼ 主要高估项（原库单价高于官网标价 → 核减纠正）
              </div>
              {forensicOver.map((f) => {
                const over = f.dbCostUsd - f.stdRawCostUsd;
                return (
                  <div key={f.catalog.id} className="rounded-lg border border-rose-400/25 bg-rose-500/[0.06] p-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-ivory-100">{f.catalog.name}</span>
                      <span className="font-mono font-bold text-rose-300">
                        -{formatMoney(over, currency)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      导出库计 {formatMoney(f.dbCostUsd, currency)}，按 {f.catalog.vendor} 官方 ${f.catalog.stdIn}/${f.catalog.stdCache}/${f.catalog.stdOut} 核定应为{' '}
                      {formatMoney(f.stdRawCostUsd, currency)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
