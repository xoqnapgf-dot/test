import rawData from './dataset.json';
import type {
  AuditComputation,
  BillingLensId,
  ComputedDaily,
  ComputedFamily,
  ComputedRoute,
  CurrencyCode,
  CustomPriceOverride,
  PricingCatalogItem,
  RawDataset,
} from './types';

export const DATASET = rawData as RawDataset;

export const BILLING_LENSES: {
  id: BillingLensId;
  shortLabel: string;
  fullLabel: string;
  tag: string;
  description: string;
  isEstimate: boolean;
}[] = [
  {
    id: 'std-raw',
    shortLabel: '官方标准价',
    fullLabel: '口径 A · 官方国际标准/高峰挂牌价（按原始导出字段）',
    tag: '实测原值',
    description: '严格按照原始导出表的缓存命中字段，逐行乘以各厂商国际官方标准/高峰 API 单价。',
    isEstimate: false,
  },
  {
    id: 'alt-raw',
    shortLabel: '谷时/国内价',
    fullLabel: '口径 B · 官方谷时/国内人民币/限时活动价（按原始导出字段）',
    tag: '实测原值',
    description: 'DeepSeek 按谷时 5 折，腾讯 Hy4/Hy4 Flash 按 TokenHub 限时 5 折，智谱/通义/Kimi/小米/Hy3 按国内官方人民币价折算。',
    isEstimate: false,
  },
  {
    id: 'std-trae-norm',
    shortLabel: '直连缓存还原',
    fullLabel: '口径 C · 官方直连自动缓存还原（高峰价 · Trae 缓存校正）',
    tag: '场景估算',
    description: '由于 Trae 上游未上报缓存命中（导出为 0），按同客户端 DeepSeek Harness 实测 88.88% 缓存率还原官方直连等效账单。',
    isEstimate: true,
  },
  {
    id: 'alt-trae-norm',
    shortLabel: '还原+谷时价',
    fullLabel: '口径 D · 官方直连自动缓存还原（谷时/国内/活动价）',
    tag: '场景估算',
    description: '同时叠加 Trae 自动前缀缓存还原与各厂商谷时/国内优惠价，代表官方 API 直连场景下的保守成本下限。',
    isEstimate: true,
  },
];

export function formatMoney(
  usd: number,
  currency: CurrencyCode,
  options?: { decimals?: number; compact?: boolean; signed?: boolean }
): string {
  const decimals = options?.decimals ?? 2;
  const val = currency === 'CNY' ? usd * DATASET.meta.usdCnyRate : usd;
  const sym = currency === 'CNY' ? '¥' : '$';
  const sign = options?.signed ? (val > 0 ? '+' : val < 0 ? '-' : '') : val < 0 ? '-' : '';
  const abs = Math.abs(val);
  if (options?.compact && abs >= 10000) {
    return `${sign}${sym}${(abs / 1000).toFixed(1)}K`;
  }
  return `${sign}${sym}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatTokensZh(tokens: number): string {
  const abs = Math.abs(tokens);
  if (abs >= 1e8) return `${(tokens / 1e8).toFixed(2)} 亿`;
  if (abs >= 1e4) return `${(tokens / 1e4).toFixed(1)} 万`;
  return tokens.toLocaleString('en-US');
}

export function formatTokensShort(tokens: number): string {
  const abs = Math.abs(tokens);
  if (abs >= 1e9) return `${(tokens / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${(tokens / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(tokens / 1e3).toFixed(1)}K`;
  return tokens.toLocaleString('en-US');
}

export function formatLatency(ms: number | null): string {
  if (ms === null || ms === 0) return '—';
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${ms}ms`;
}

export function computeAudit(
  lens: BillingLensId,
  traeSimCacheRate: number, // 0..0.95
  overrides: Record<string, CustomPriceOverride>,
  sunkCostUsd: number
): AuditComputation {
  const catalogMap = new Map<string, PricingCatalogItem>();
  for (const item of DATASET.pricingCatalog) {
    catalogMap.set(item.id, item);
  }

  const useAlt = lens === 'alt-raw' || lens === 'alt-trae-norm';
  const peerRate = DATASET.meta.peerDeepSeekCacheRate; // 0.888799

  // Active Trae simulated cache rate:
  // If user is on a raw lens and slider is 0, no simulation; if slider > 0, apply slider!
  const effectiveTraeSim = traeSimCacheRate;

  const getRates = (famId: string, forceMode?: 'std' | 'alt') => {
    const item = catalogMap.get(famId) ?? DATASET.pricingCatalog[DATASET.pricingCatalog.length - 1];
    const ov = overrides[famId];
    if (ov && !forceMode) {
      return { inR: ov.inRate, cacR: ov.cacheRate, outR: ov.outRate, item, isOverridden: true };
    }
    const alt = forceMode ? forceMode === 'alt' : useAlt;
    return {
      inR: alt ? item.altIn : item.stdIn,
      cacR: alt ? item.altCache : item.stdCache,
      outR: alt ? item.altOut : item.stdOut,
      item,
      isOverridden: Boolean(ov),
    };
  };

  let activeOfficialCostUsd = 0;
  let activeNoCacheCostUsd = 0;
  let stdRawUsd = 0;
  let altRawUsd = 0;
  let stdTraeNormUsd = 0;
  let altTraeNormUsd = 0;
  let noCacheStdUsd = 0;
  let traeRawStdUsd = 0;
  let traeSimulatedStdUsd = 0;

  const famAcc = new Map<
    string,
    {
      requests: number;
      successful: number;
      totalTokens: number;
      uncachedInput: number;
      cacheHitTokens: number;
      outputTokens: number;
      dbCostUsd: number;
      officialCostUsd: number;
      stdRawCostUsd: number;
      altRawCostUsd: number;
      stdNormCostUsd: number;
      altNormCostUsd: number;
      noCacheCostUsd: number;
      routeCount: number;
      providers: Set<string>;
    }
  >();

  for (const cat of DATASET.pricingCatalog) {
    famAcc.set(cat.id, {
      requests: 0,
      successful: 0,
      totalTokens: 0,
      uncachedInput: 0,
      cacheHitTokens: 0,
      outputTokens: 0,
      dbCostUsd: 0,
      officialCostUsd: 0,
      stdRawCostUsd: 0,
      altRawCostUsd: 0,
      stdNormCostUsd: 0,
      altNormCostUsd: 0,
      noCacheCostUsd: 0,
      routeCount: 0,
      providers: new Set(),
    });
  }

  const providerCosts: Record<string, { officialCostUsd: number; noCacheCostUsd: number }> = {};

  const routes: ComputedRoute[] = DATASET.modelRoutes.map((r) => {
    const { inR, cacR, outR, item } = getRates(r.familyId);
    const stdR = getRates(r.familyId, 'std');
    const altR = getRates(r.familyId, 'alt');
    const ov = overrides[r.familyId];
    const sIn = ov ? ov.inRate : stdR.inR;
    const sCac = ov ? ov.cacheRate : stdR.cacR;
    const sOut = ov ? ov.outRate : stdR.outR;

    const totalIn = r.uncachedInput + r.cacheHitTokens;
    const isTraeZeroCache = r.provider === 'trae' && r.cacheHitTokens === 0 && totalIn > 0;
    const isTraeSim = isTraeZeroCache && effectiveTraeSim > 0;

    const effCacheTokens = isTraeSim ? totalIn * effectiveTraeSim : r.cacheHitTokens;
    const effUncachedTokens = isTraeSim ? totalIn - effCacheTokens : r.uncachedInput;

    const officialCostUsd = (effUncachedTokens * inR + effCacheTokens * cacR + r.outputTokens * outR) / 1e6;
    const noCacheCostUsd = (totalIn * inR + r.outputTokens * outR) / 1e6;

    // 4 fixed reference lenses (respecting custom overrides on std rates if edited)
    const cStdRaw = (r.uncachedInput * sIn + r.cacheHitTokens * sCac + r.outputTokens * sOut) / 1e6;
    const cAltRaw = (r.uncachedInput * altR.inR + r.cacheHitTokens * altR.cacR + r.outputTokens * altR.outR) / 1e6;
    const cNoCacheStd = (totalIn * sIn + r.outputTokens * sOut) / 1e6;

    const normCac = isTraeZeroCache ? totalIn * peerRate : r.cacheHitTokens;
    const normUnc = isTraeZeroCache ? totalIn - normCac : r.uncachedInput;
    const cStdNorm = (normUnc * sIn + normCac * sCac + r.outputTokens * sOut) / 1e6;
    const cAltNorm = (normUnc * altR.inR + normCac * altR.cacR + r.outputTokens * altR.outR) / 1e6;

    activeOfficialCostUsd += officialCostUsd;
    activeNoCacheCostUsd += noCacheCostUsd;
    stdRawUsd += cStdRaw;
    altRawUsd += cAltRaw;
    stdTraeNormUsd += cStdNorm;
    altTraeNormUsd += cAltNorm;
    noCacheStdUsd += cNoCacheStd;

    if (isTraeZeroCache) {
      traeRawStdUsd += cStdRaw;
      const simCac = totalIn * effectiveTraeSim;
      const simUnc = totalIn - simCac;
      traeSimulatedStdUsd += (simUnc * inR + simCac * cacR + r.outputTokens * outR) / 1e6;
    }

    if (!providerCosts[r.provider]) {
      providerCosts[r.provider] = { officialCostUsd: 0, noCacheCostUsd: 0 };
    }
    providerCosts[r.provider].officialCostUsd += officialCostUsd;
    providerCosts[r.provider].noCacheCostUsd += noCacheCostUsd;

    const fa = famAcc.get(r.familyId)!;
    fa.requests += r.requests;
    fa.successful += r.successful;
    fa.totalTokens += r.totalTokens;
    fa.uncachedInput += r.uncachedInput;
    fa.cacheHitTokens += r.cacheHitTokens;
    fa.outputTokens += r.outputTokens;
    fa.dbCostUsd += r.dbCostUsd;
    fa.officialCostUsd += officialCostUsd;
    fa.stdRawCostUsd += cStdRaw;
    fa.altRawCostUsd += cAltRaw;
    fa.stdNormCostUsd += cStdNorm;
    fa.altNormCostUsd += cAltNorm;
    fa.noCacheCostUsd += noCacheCostUsd;
    fa.routeCount += 1;
    if (r.totalTokens > 0) fa.providers.add(r.provider);

    return {
      ...r,
      familyName: item.name,
      familyColor: item.color,
      vendor: item.vendor,
      status: item.status,
      statusLabel: item.statusLabel,
      appliedInRate: inR,
      appliedCacheRate: cacR,
      appliedOutRate: outR,
      officialCostUsd,
      noCacheCostUsd,
      cacheSavingsUsd: Math.max(0, noCacheCostUsd - officialCostUsd),
      effectiveCacheRate: totalIn > 0 ? (effCacheTokens / totalIn) * 100 : 0,
      isTraeSimulated: isTraeSim,
    };
  });

  // Compute DB forensic discrepancies across families (under-counted vs over-counted)
  let dbUnderCountUsd = 0;
  let dbOverCountUsd = 0;

  const families: ComputedFamily[] = DATASET.pricingCatalog
    .map((cat) => {
      const fa = famAcc.get(cat.id)!;
      const { inR, cacR, outR, isOverridden } = getRates(cat.id);
      const totalIn = fa.uncachedInput + fa.cacheHitTokens;
      const dbDeltaUsd = fa.officialCostUsd - fa.dbCostUsd;
      if (fa.stdRawCostUsd > fa.dbCostUsd) {
        dbUnderCountUsd += fa.stdRawCostUsd - fa.dbCostUsd;
      } else {
        dbOverCountUsd += fa.dbCostUsd - fa.stdRawCostUsd;
      }
      return {
        catalog: cat,
        requests: fa.requests,
        successful: fa.successful,
        totalTokens: fa.totalTokens,
        uncachedInput: fa.uncachedInput,
        cacheHitTokens: fa.cacheHitTokens,
        outputTokens: fa.outputTokens,
        cacheHitRate: totalIn > 0 ? (fa.cacheHitTokens / totalIn) * 100 : 0,
        dbCostUsd: fa.dbCostUsd,
        officialCostUsd: fa.officialCostUsd,
        stdRawCostUsd: fa.stdRawCostUsd,
        altRawCostUsd: fa.altRawCostUsd,
        stdNormCostUsd: fa.stdNormCostUsd,
        altNormCostUsd: fa.altNormCostUsd,
        noCacheCostUsd: fa.noCacheCostUsd,
        cacheSavingsUsd: Math.max(0, fa.noCacheCostUsd - fa.officialCostUsd),
        dbDeltaUsd,
        appliedInRate: inR,
        appliedCacheRate: cacR,
        appliedOutRate: outR,
        routeCount: fa.routeCount,
        providers: Array.from(fa.providers),
        isOverridden,
      };
    })
    .sort((a, b) => b.officialCostUsd - a.officialCostUsd || b.totalTokens - a.totalTokens);

  // Compute effective $/M token per family & per Trae vs Non-Trae for daily 22-day official cost series
  const famEffRate = new Map<string, { effPerM: number; noCachePerM: number }>();
  for (const f of families) {
    famEffRate.set(f.catalog.id, {
      effPerM: f.totalTokens > 0 ? (f.officialCostUsd / f.totalTokens) * 1e6 : 0,
      noCachePerM: f.totalTokens > 0 ? (f.noCacheCostUsd / f.totalTokens) * 1e6 : 0,
    });
  }

  // Exact DeepSeek Trae vs non-Trae rates for accurate daily DeepSeek attribution
  const dsRates = getRates('deepseek-v4.1-flash');
  const dsTraePerM =
    (1 - effectiveTraeSim) * dsRates.inR + effectiveTraeSim * dsRates.cacR + 0.0035 * dsRates.outR;
  const dsPeerPerM =
    (1 - peerRate) * dsRates.inR + peerRate * dsRates.cacR + 0.004 * dsRates.outR;

  const dailySeries: ComputedDaily[] = DATASET.daily.map((d) => {
    let dayOfficial = 0;
    let dayNoCache = 0;
    for (const m of d.models) {
      if (m.tokens <= 0) continue;
      if (m.model.toLowerCase() === 'deepseek-v4.1-flash-max') {
        dayOfficial += (m.tokens / 1e6) * dsTraePerM;
        dayNoCache += (m.tokens / 1e6) * (dsRates.inR + 0.0035 * dsRates.outR);
      } else if (m.familyId === 'deepseek-v4.1-flash') {
        dayOfficial += (m.tokens / 1e6) * dsPeerPerM;
        dayNoCache += (m.tokens / 1e6) * (dsRates.inR + 0.004 * dsRates.outR);
      } else {
        const er = famEffRate.get(m.familyId);
        if (er) {
          dayOfficial += (m.tokens / 1e6) * er.effPerM;
          dayNoCache += (m.tokens / 1e6) * er.noCachePerM;
        }
      }
    }
    return {
      ...d,
      officialCostUsd: dayOfficial,
      noCacheCostUsd: dayNoCache,
    };
  });

  return {
    lens,
    traeSimCacheRate: effectiveTraeSim,
    routes,
    families,
    providerCosts,
    dailySeries,
    totals: {
      activeOfficialCostUsd,
      activeNoCacheCostUsd,
      activeCacheSavingsUsd: Math.max(0, activeNoCacheCostUsd - activeOfficialCostUsd),
      stdRawUsd,
      altRawUsd,
      stdTraeNormUsd,
      altTraeNormUsd,
      noCacheStdUsd,
      dbCostUsd: DATASET.meta.dbTotalCostUsd,
      dbUnderCountUsd,
      dbOverCountUsd,
      traeRawStdUsd,
      traeSimulatedStdUsd,
      traeDeltaUsd: Math.max(0, traeRawStdUsd - traeSimulatedStdUsd),
      netSavingsUsd: Math.max(0, activeOfficialCostUsd - sunkCostUsd),
      sunkCostUsd,
    },
  };
}
