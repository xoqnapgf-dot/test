import { useEffect, useState } from 'react';
import { CurrencyCode, PersonaMode } from './types/project';
import { FRET_SECTIONS } from './data/auditData';
import { FretboardNav } from './components/FretboardNav';
import { HeroDossier } from './components/HeroDossier';
import { BudgetAnatomyViz } from './components/BudgetAnatomyViz';
import { SkylineWaveSimulator } from './components/SkylineWaveSimulator';
import { CapillaryBottleneckSection } from './components/CapillaryBottleneckSection';
import { AppEcosystemPreview } from './components/AppEcosystemPreview';
import { ContentAndEthicsSection } from './components/ContentAndEthicsSection';
import { FeasibilityAndSandboxSection } from './components/FeasibilityAndSandboxSection';

export function App() {
  const [persona, setPersona] = useState<PersonaMode>('nocturne');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [motionReduced, setMotionReduced] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [activeSectionId, setActiveSectionId] = useState<string>(
    FRET_SECTIONS[0].id
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-persona', persona);
  }, [persona]);

  useEffect(() => {
    const ids = FRET_SECTIONS.map((s) => s.id);
    let ticking = false;

    const updateActiveOnScroll = () => {
      const thresholdY = window.innerHeight * 0.28;
      let currentId = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= thresholdY) {
            currentId = id;
          }
        }
      }
      setActiveSectionId(currentId);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateActiveOnScroll);
        ticking = true;
      }
    };

    updateActiveOnScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="widescreen-ledger-shell min-h-screen overflow-x-hidden">
      <FretboardNav
        sections={FRET_SECTIONS}
        activeSectionId={activeSectionId}
        persona={persona}
        onTogglePersona={() =>
          setPersona((p) => (p === 'nocturne' ? 'daylight' : 'nocturne'))
        }
        currency={currency}
        onChangeCurrency={setCurrency}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        motionReduced={motionReduced}
        onToggleMotion={() => setMotionReduced((m) => !m)}
      />

      <main className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-6 lg:px-8 2xl:pr-52">
        <HeroDossier currency={currency} persona={persona} />
        <BudgetAnatomyViz currency={currency} persona={persona} />
        <SkylineWaveSimulator
          currency={currency}
          persona={persona}
          motionReduced={motionReduced}
        />
        <CapillaryBottleneckSection currency={currency} />
        <AppEcosystemPreview
          currency={currency}
          persona={persona}
          soundEnabled={soundEnabled}
        />
        <ContentAndEthicsSection currency={currency} />
        <FeasibilityAndSandboxSection currency={currency} persona={persona} />

        {/* 审计方法论、数据出处与不确定性区间声明尾注 */}
        <footer
          className="mt-8 border-t py-10 text-xs leading-relaxed"
          style={{
            borderColor: 'var(--border-strong)',
            color: 'var(--ink-muted)',
          }}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <div
                className="font-mono-ledger font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-gold)' }}
              >
                METHODOLOGY & VERIFIED DATA SOURCES
              </div>
              <p className="mt-2">
                本尽调卷宗核心基准数据交叉核验自：世界户外广告组织（WOO）《2026 Global OOH Expenditure Report》（全球OOH $54.2B–$56.4B，DOOH占比49%）、PwC 聚合 12 家 SSP 之《Global pDOOH Study》（程序化仅占 7%–8.4%）、迪拜 Emaar / MullenLowe 2026 哈利法塔刊例（AED 35万–45万/3分钟）、拉斯维加斯 MSG Sphere 代理商披露刊例（$450K/日）、东京春光社 2026.08 涩谷 14 面シンクロ刊例、丰巢招股书（33.02 万组智能柜）、株式会社ブシロード（7803.T）2026年6月期决算短信（营收 578.23 亿日元、营业利益 47.54 亿日元）、日本动画协会（AJA）产业报告及 Bloomberg Billionaires Index 2026。
              </p>
            </div>
            <div>
              <div
                className="font-mono-ledger font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-emerald)' }}
              >
                UNCERTAINTY & CONFIDENCE INTERVAL DISCLOSURE
              </div>
              <p className="mt-2">
                <strong>不确定性标明：</strong>由于人类商业史上尚无单一主体同步强行清退全球年框广告主 72 小时之先例，「违约清场赔偿乘数（本报告取中位数 3x–5x 合同赔偿、综合 8.5x 媒介溢价）」在实际谈判中受当周宏观排期（如中国年货节前夕与欧美年初淡季对冲）影响，存在 <strong>±18%（即 $8.46B – $12.18B）</strong>的浮动区间；全球未联网中小商场单机屏幕数量因发展中国家统计口径缺失，存在约 ±15% 误差，已通过 3 万人地推冗余预算予以覆盖。
              </p>
            </div>
          </div>
          <div
            className="font-mono-ledger mt-6 border-t pt-4 flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <span>DOSSIER MUTSUMI-0114 · DEDICATED TO WAKABA MUTSUMI (01.14)</span>
            <span>NON-COMMERCIAL ACTUARIAL & ENGINEERING FEASIBILITY ARCHIVE</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
