import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActDailyOscilloscope } from './components/ActDailyOscilloscope';
import { ActFleetAndVaults } from './components/ActFleetAndVaults';
import { ActGatewayRadar } from './components/ActGatewayRadar';
import { ActHeroClearinghouse } from './components/ActHeroClearinghouse';
import { ActMethodology } from './components/ActMethodology';
import { ActSankeyAndLedger } from './components/ActSankeyAndLedger';
import { ActTraeCacheLab } from './components/ActTraeCacheLab';
import { TelemetryRail } from './components/TelemetryRail';
import { computeAudit, DATASET } from './data/calculator';
import type { BillingLensId, CurrencyCode, CustomPriceOverride } from './data/types';

export function App() {
  const [lens, setLens] = useState<BillingLensId>('std-raw');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [traeSimCacheRate, setTraeSimCacheRate] = useState<number>(0);
  const [sunkCostUsd, setSunkCostUsd] = useState<number>(0);
  const [overrides, setOverrides] = useState<Record<string, CustomPriceOverride>>({});
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Respect system prefers-reduced-motion automatically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setReducedMotion(true);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Keep Lens selector and Trae Cache Simulator slider intuitively synchronized
  const handleLensChange = useCallback((nextLens: BillingLensId) => {
    setLens(nextLens);
    if (nextLens === 'std-trae-norm' || nextLens === 'alt-trae-norm') {
      setTraeSimCacheRate(DATASET.meta.peerDeepSeekCacheRate);
    } else {
      setTraeSimCacheRate(0);
    }
  }, []);

  const handleTraeSimChange = useCallback((nextRate: number) => {
    setTraeSimCacheRate(nextRate);
    setLens((cur) => {
      const isAlt = cur === 'alt-raw' || cur === 'alt-trae-norm';
      if (nextRate > 0.001) {
        return isAlt ? 'alt-trae-norm' : 'std-trae-norm';
      }
      return isAlt ? 'alt-raw' : 'std-raw';
    });
  }, []);

  const handleUpdateOverride = useCallback(
    (familyId: string, ov: CustomPriceOverride | null) => {
      setOverrides((prev) => {
        const next = { ...prev };
        if (ov === null) delete next[familyId];
        else next[familyId] = ov;
        return next;
      });
    },
    []
  );

  const handleResetAllOverrides = useCallback(() => {
    setOverrides({});
  }, []);

  const audit = useMemo(
    () => computeAudit(lens, traeSimCacheRate, overrides, sunkCostUsd),
    [lens, traeSimCacheRate, overrides, sunkCostUsd]
  );

  return (
    <div className="min-h-screen bg-[#07090E] text-ivory-100">
      <TelemetryRail
        lens={lens}
        onLensChange={handleLensChange}
        currency={currency}
        onCurrencyChange={setCurrency}
        reducedMotion={reducedMotion}
        onToggleMotion={() => setReducedMotion((v) => !v)}
        netSavingsUsd={audit.totals.netSavingsUsd}
        overrideCount={Object.keys(overrides).length}
        onResetOverrides={handleResetAllOverrides}
      />

      <main>
        <ActHeroClearinghouse
          audit={audit}
          currency={currency}
          lens={lens}
          onLensChange={handleLensChange}
          sunkCostUsd={sunkCostUsd}
          onSunkCostChange={setSunkCostUsd}
          reducedMotion={reducedMotion}
        />

        <ActSankeyAndLedger
          audit={audit}
          currency={currency}
          overrides={overrides}
          onUpdateOverride={handleUpdateOverride}
          onResetAllOverrides={handleResetAllOverrides}
        />

        <ActDailyOscilloscope audit={audit} currency={currency} />

        <ActTraeCacheLab
          audit={audit}
          currency={currency}
          traeSimCacheRate={traeSimCacheRate}
          onTraeSimChange={handleTraeSimChange}
          reducedMotion={reducedMotion}
        />

        <ActFleetAndVaults audit={audit} currency={currency} />

        <ActGatewayRadar currency={currency} />

        <ActMethodology />
      </main>
    </div>
  );
}

export default App;
