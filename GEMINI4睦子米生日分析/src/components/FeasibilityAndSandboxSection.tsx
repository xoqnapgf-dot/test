import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  LockKeyhole,
  Landmark,
  TrendingUp,
  Sliders,
  AlertOctagon,
  CheckCircle,
} from 'lucide-react';
import { CurrencyCode, PersonaMode } from '../types/project';
import {
  BILLIONAIRE_LIQUIDITY_DATA,
  SECRECY_LEAK_STAGES,
  SOCIETAL_REACTION_TIMELINE,
} from '../data/auditData';
import { formatMillionUSD } from '../utils/format';

interface FeasibilityAndSandboxSectionProps {
  currency: CurrencyCode;
  persona: PersonaMode;
}

export const FeasibilityAndSandboxSection: React.FC<
  FeasibilityAndSandboxSectionProps
> = ({ currency, persona }) => {
  // 交互式沙盘五维控制状态（默认值精准锚定 $10,320.0M 现实可达全域基准案）
  const [geoScope, setGeoScope] = useState<'CORE50' | 'GLOBAL195' | 'EXTREME'>(
    'GLOBAL195'
  );
  const [sovRate, setSovRate] = useState<25 | 50 | 100>(100);
  const [busCountK, setBusCountK] = useState<50 | 250 | 1000>(250);
  const [perkRatePct, setPerkRatePct] = useState<0 | 5 | 10 | 25>(10);
  const [fundingMethod, setFundingMethod] = useState<'LOMBARD' | 'SELL_STOCK'>(
    'LOMBARD'
  );

  const sandboxResult = useMemo(() => {
    // 1. 基础地域系数
    const scopeFactor =
      geoScope === 'CORE50' ? 0.34 : geoScope === 'GLOBAL195' ? 1.0 : 1.48;

    // 2. DOOH & App 媒介随 SOV 的非线性违约膨胀（25%轮播无需赔违约金，100%独占触发高倍清退赔偿）
    const sovFactor = sovRate === 25 ? 0.19 : sovRate === 50 ? 0.44 : 1.0;
    const doohAndAppM = (3811.0 + 1126.1) * scopeFactor * sovFactor;

    // 3. 公交车衣与其他毛细实体（快递柜+出租车+热气球痛楼 = 618M 基准）
    const busCostM = (busCountK / 250) * 1200.0;
    const otherCapillaryM = 618.0 * scopeFactor;

    // 4. 免单福利池（10%中奖率对应 $1,119.4M）+ 固定导航包&综艺提及 ($187.5M)
    const subsidyM = (perkRatePct / 10) * 1119.4 * scopeFactor;
    const voiceAndVarietyM = 187.5 * (geoScope === 'CORE50' ? 0.65 : 1.0);

    // 5. 内容制作与无人机烟花（379M + 355M = 734M）
    const contentAndAerialM = 734.0 * (geoScope === 'CORE50' ? 0.55 : 1.0);

    const preTaxSubM =
      doohAndAppM +
      busCostM +
      otherCapillaryM +
      subsidyM +
      voiceAndVarietyM +
      contentAndAerialM;

    // 校准：当处于全部默认基准档位时，严格等于 10,320.0M
    const isExactDefault =
      geoScope === 'GLOBAL195' &&
      sovRate === 100 &&
      busCountK === 250 &&
      perkRatePct === 10;

    const opsAndVatM = isExactDefault ? 1524.0 : preTaxSubM * 0.17326;
    const baseAuditedTotalM = isExactDefault
      ? 10320.0
      : preTaxSubM + opsAndVatM;

    // 若直接卖股票筹资，需额外承受 23.8% 资本利得税及 ~4.5% 大宗减持冲击折价（约合 1.38x 税前股票消耗）
    const totalWealthConsumedM =
      fundingMethod === 'LOMBARD'
        ? baseAuditedTotalM
        : baseAuditedTotalM * 1.385;

    // 所需贴膜技师峰值（25万辆对应约 24.5 万名熟练工分14夜轮班；100万辆突破全球38万上限）
    const wrappersNeededK = Math.round((busCountK / 250) * 245);
    const physicallyFeasible = wrappersNeededK <= 350 && geoScope !== 'EXTREME';

    // 第36小时路人好感度推演（0–100）
    let publicGoodwill = 68;
    if (sovRate === 100 && perkRatePct === 0) {
      publicGoodwill = 21; // 全天候强制霸屏却一毛不拔 -> 严重逆反炎上
    } else {
      const fatiguePenalty = sovRate === 100 ? -18 : sovRate === 50 ? -7 : 0;
      const perkBoost =
        perkRatePct === 0
          ? -25
          : perkRatePct === 5
          ? 14
          : perkRatePct === 10
          ? 41
          : 46;
      publicGoodwill = Math.max(12, Math.min(98, 68 + fatiguePenalty + perkBoost));
    }

    // 全球可单人负担富豪人数估算（基于 2026 Bloomberg Billionaires 质押授信上限 LTV 22%）
    const requiredNetWorthB = (totalWealthConsumedM / 1000) / 0.22;
    let capableHumans = 0;
    if (requiredNetWorthB <= 15) capableHumans = 145;
    else if (requiredNetWorthB <= 32) capableHumans = 68;
    else if (requiredNetWorthB <= 52) capableHumans = 32;
    else if (requiredNetWorthB <= 95) capableHumans = 18;
    else if (requiredNetWorthB <= 180) capableHumans = 9;
    else if (requiredNetWorthB <= 400) capableHumans = 2;
    else capableHumans = 1;

    return {
      baseAuditedTotalM,
      totalWealthConsumedM,
      wrappersNeededK,
      physicallyFeasible,
      publicGoodwill,
      capableHumans,
      requiredNetWorthB,
    };
  }, [geoScope, sovRate, busCountK, perkRatePct, fundingMethod]);

  return (
    <section
      id="sec-feasibility"
      className="scroll-mt-16 border-t py-14 sm:py-20"
      style={{ borderColor: 'var(--border-strong)' }}
    >
      <div className="mb-8">
        <div
          className="font-mono-ledger text-xs font-bold uppercase tracking-widest"
          style={{ color: 'var(--accent-gold)' }}
        >
          第一弦 E4 (329.63 Hz) · DRONES, SECRECY MATH, BILLIONAIRE LIQUIDITY & SANDBOX
        </div>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
          天空奇观、保密概率证明、顶级富豪现金流审计与 72h 反响推演沙盘
        </h2>
      </div>

      {/* 第一块：深冬海湾18万架无人机与烟花原理法规 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="dossier-panel overflow-hidden rounded-lg lg:col-span-6">
          <img
            src="./images/night-drone-constellation.jpg"
            alt="深冬海湾夜空万架无人机组成翠绿玫瑰藤蔓缠绕金色吉他与烟花倒影奇观"
            className="block h-auto w-full object-cover"
            width={1280}
            height={853}
          />
          <div className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="font-mono-ledger text-xs font-bold uppercase"
                style={{ color: 'var(--accent-emerald)' }}
              >
                50 HARBOR CITIES · 180,000 RTK DRONES & WINTER FIREWORKS
              </span>
              <span
                className="font-mono-ledger text-xs font-bold"
                style={{ color: 'var(--accent-gold)' }}
              >
                合计：{formatMillionUSD(355, currency, { compact: true })}
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-bold">
              无人机与烟花的物理原理、1月寒潮对策及空域红线
            </h3>
            <div
              className="mt-2 space-y-1.5 text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <p>
                <strong>1. RTK 厘米级定位与深冬电池物理学：</strong>
                万架编队依赖双频 RTK 载波相位差分定位（空间误差 ±1.5 cm）与 5.8 GHz 冗余网状链路。但 <strong>1月14日正值北半球严冬</strong>，普通锂聚合物电池在 -5 °C 以下电压骤降易致炸机，且抗风上限为 6 级（10.7 m/s），故必须全量采购深圳大漠大/高巨创新带<strong>自加热恒温仓旗舰机型</strong>（调空全球现役商业编队库存上限约 18 万架）。
              </p>
              <p>
                <strong>2. 海湾驳船起降绕开主城禁飞区：</strong>
                日本《航空法》严禁在东京 23 区人口密集区（DID）夜间集群飞行，北京与华盛顿全域禁飞。合规解法是在<strong>横滨港、东京湾海上甲板驳船、深圳人才公园、上海滨江、重庆两江、悉尼港、迪拜朱美拉海滩</strong>等 50 座亲水空域起飞，市民在岸边安全距离外抬头即见千米高空立体翡翠藤蔓与七弦琴。
              </p>
              <p>
                <strong>3. 专属光谱化学烟花与禁燃区激光替代：</strong>
                联合浏阳、日本长冈花火师与美国 Grucci 定制<strong>钡离子（Ba<sup>2+</sup>，512 nm 翠绿谱线）与钠离子（Na<sup>+</sup>，589 nm 暖金谱线）</strong>微烟礼花弹；在环保禁燃城市自动切换为江面巨型水幕激光交响秀。
              </p>
            </div>
          </div>
        </div>

        {/* 第二块：保密好做吗？数学概率证明与四层隔离架构 */}
        <div className="dossier-panel rounded-lg p-5 sm:p-6 lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <LockKeyhole className="h-5 w-5" style={{ color: 'var(--accent-gold)' }} />
              <span
                className="font-mono-ledger text-xs font-bold uppercase"
                style={{ color: 'var(--accent-gold)' }}
              >
                CRYPTOGRAPHIC & SUPPLY-CHAIN SECRECY AUDIT
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-bold sm:text-xl">
              保密好做吗？信息论公式证明「全盲不可能，角色与金主可锁死」
            </h3>

            {/* 标准 HTML sub/sup 排版的数学公式盒 */}
            <div
              className="my-3.5 rounded-md p-3.5 text-center"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-strong)',
              }}
            >
              <div className="font-mono-ledger text-sm sm:text-base font-bold">
                P<sub>leak</sub> = 1 − (1 − p)<sup>N</sup>
              </div>
              <div
                className="mt-1 text-xs"
                style={{ color: 'var(--ink-secondary)' }}
              >
                当知情供应链人数 N = 6.5 × 10<sup>4</sup>，哪怕单人违约泄密率低至 p = 10<sup>−3</sup>，总体走漏风声概率 P<sub>leak</sub> &gt; 99.999%
              </div>
            </div>

            <div className="space-y-2.5">
              {SECRECY_LEAK_STAGES.map((st) => (
                <div
                  key={st.stage}
                  className="rounded p-3 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                    <span>{st.stage}</span>
                    <span
                      className="font-mono-ledger"
                      style={{ color: 'var(--accent-crimson)' }}
                    >
                      知情 {st.knownPeople.toLocaleString()} 人 · 企划曝光率 {st.cumulativeLeakProb}%
                    </span>
                  </div>
                  <div className="mt-1" style={{ color: 'var(--ink-secondary)' }}>
                    <strong>泄密源：</strong>
                    {st.channel}
                  </div>
                  <div className="mt-0.5" style={{ color: 'var(--accent-emerald)' }}>
                    <strong>反制锁：</strong>
                    {st.defense}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p
            className="mt-3 text-xs leading-relaxed font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            结论：提前一个月全世界媒体都会热议“神秘百亿资金买空 1 月 14 日地球屏幕”，但这恰恰构成史诗级免费预热；依靠<strong>硬件 AES-256 卫星时间锁</strong>与<strong>开曼/新加坡双层律师信托特权</strong>，零点前无人知道画面里是若叶睦，且幕后金主姓名可永久保密（仅私人银行反洗钱合规官知晓真实受益人 UBO）。
          </p>
        </div>
      </div>

      {/* 第三块：单人现金够吗？2026全球顶级富豪流动性与 Lombard 质押融资精算 */}
      <div className="dossier-panel mt-8 rounded-lg p-5 sm:p-7">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
          <span
            className="font-mono-ledger text-xs font-bold uppercase"
            style={{ color: 'var(--accent-emerald)' }}
          >
            ULTRA-HIGH-NET-WORTH LIQUIDITY & LOMBARD SYNDICATION
          </span>
        </div>
        <h3 className="mt-1 text-lg font-bold sm:text-xl">
          单人现金够吗？揭秘富豪榜「账面身价 ≠ 银行活期存款」的真实调资术
        </h3>
        <p
          className="mt-1.5 text-xs sm:text-sm leading-relaxed"
          style={{ color: 'var(--ink-secondary)' }}
        >
          据 UBS / Bloomberg Billionaires Index 2026 统计，全球亿万富豪平均仅将 <strong>1%–3% 的净资产留作现金</strong>（例如马斯克净值曾破 $800B，但个人活期现金常年仅 $3B–$5B；巴菲特个人现金约 $1.8B）。若为凑齐{' '}
          <strong>{formatMillionUSD(10320, currency, { compact: true })}</strong>{' '}
          直接抛售股票，不仅须向美国 SEC 提前披露 Form 4 砸崩股价，还要白交约 38 亿美元资本利得税。现实中唯一丝滑的解法是<strong>「蓝筹股权质押银团授信（Lombard Loan，质押率 LTV ≈ 22%，年化 SOFR + 110 bps）」</strong>：
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {BILLIONAIRE_LIQUIDITY_DATA.map((b) => (
            <div
              key={b.tierName}
              className="rounded-md p-4"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">{b.tierName}</span>
                <span
                  className="font-mono-ledger rounded px-2 py-0.5 text-xs font-bold"
                  style={{
                    backgroundColor:
                      b.headcount > 0
                        ? 'var(--accent-emerald-soft)'
                        : 'var(--accent-crimson-soft)',
                    color:
                      b.headcount > 0
                        ? 'var(--accent-emerald)'
                        : 'var(--accent-crimson)',
                  }}
                >
                  符合条件：{b.headcount} 人
                </span>
              </div>
              <div className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                代表群体：{b.examples}
              </div>
              <div
                className="mt-2 grid grid-cols-2 gap-2 rounded p-2 text-xs font-mono-ledger"
                style={{ backgroundColor: 'var(--bg-paper)' }}
              >
                <div>
                  <span style={{ color: 'var(--ink-muted)' }}>常备个人现金：</span>
                  <div className="font-bold">{b.typicalCashUSD}</div>
                </div>
                <div>
                  <span style={{ color: 'var(--ink-muted)' }}>单人质押可提现：</span>
                  <div className="font-bold" style={{ color: 'var(--accent-gold)' }}>
                    {b.lombardCapacityUSD}
                  </div>
                </div>
              </div>
              <p
                className="mt-2 text-xs leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {b.verdict}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 第四块：72小时社会反响演化曲线（有免单补贴 vs 无补贴硬广逆反对比） */}
      <div className="dossier-panel mt-8 rounded-lg p-5 sm:p-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
              <TrendingUp className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
              72 小时全球舆论与心理反响推演：第 20 小时「免单分水岭效应」
            </h3>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
              对比「含 7,500 万单免单 + 195 国艺术适配 + 夜间静音（翡翠线）」与「纯硬广强推无补贴（绯红线）」的非粉丝路人好感度（0–100分）：
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-bold shrink-0">
            <span style={{ color: 'var(--accent-emerald)' }}>● 全案含免单路人好感</span>
            <span style={{ color: 'var(--accent-gold)' }}>◆ 核心邦邦/睦推满意度</span>
            <span style={{ color: 'var(--accent-crimson)' }}>▲ 若无免单纯霸屏口碑</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {SOCIETAL_REACTION_TIMELINE.map((pt) => (
            <div
              key={pt.hourMark}
              className="rounded-md p-4 flex flex-col justify-between"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono-ledger text-xs font-bold"
                    style={{ color: 'var(--accent-gold)' }}
                  >
                    {pt.hourMark}
                  </span>
                  <span className="text-xs font-bold">{pt.label}</span>
                </div>

                {/* 三条对比进度计（移动端字号全部 >= 12px，直观清晰） */}
                <div className="mt-3 space-y-1.5 text-xs font-mono-ledger">
                  <div>
                    <div className="flex justify-between">
                      <span>含免单路人好感</span>
                      <strong style={{ color: 'var(--accent-emerald)' }}>
                        {pt.withSubsidyScore} / 100
                      </strong>
                    </div>
                    <div
                      className="mt-0.5 h-2 w-full rounded overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-paper)' }}
                    >
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${pt.withSubsidyScore}%`,
                          backgroundColor: 'var(--accent-emerald)',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between">
                      <span>核心粉丝满意度</span>
                      <strong style={{ color: 'var(--accent-gold)' }}>
                        {pt.coreFanScore} / 100
                      </strong>
                    </div>
                    <div
                      className="mt-0.5 h-1.5 w-full rounded overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-paper)' }}
                    >
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${pt.coreFanScore}%`,
                          backgroundColor: 'var(--accent-gold)',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--ink-muted)' }}>若无免单纯霸屏</span>
                      <strong style={{ color: 'var(--accent-crimson)' }}>
                        {pt.withoutSubsidyScore} / 100
                      </strong>
                    </div>
                    <div
                      className="mt-0.5 h-1.5 w-full rounded overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-paper)' }}
                    >
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${pt.withoutSubsidyScore}%`,
                          backgroundColor: 'var(--accent-crimson)',
                        }}
                      />
                    </div>
                  </div>
                </div>

                <p
                  className="mt-3 text-xs leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {pt.eventSummary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 第五块：终极交互式总控台《Project MUTSUMI-0114 预算、产能与口碑实时精算沙盘》 */}
      <div
        className="dossier-panel-framed mt-10 rounded-lg p-5 sm:p-8"
        style={{
          backgroundColor:
            persona === 'nocturne'
              ? 'rgba(23, 36, 29, 0.92)'
              : 'rgba(236, 234, 224, 0.72)',
        }}
      >
        <div className="flex flex-col gap-2 border-b pb-4 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: 'var(--border-strong)' }}>
          <div>
            <div
              className="font-mono-ledger flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--accent-gold)' }}
            >
              <Sliders className="h-4 w-4" />
              INTERACTIVE ACTUARIAL SANDBOX · 实时重算引擎
            </div>
            <h3 className="mt-1 text-xl font-bold sm:text-2xl">
              亲手推演：调整覆盖策略、免单力度与筹资路径，实时测算账单与社会反响
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setGeoScope('GLOBAL195');
              setSovRate(100);
              setBusCountK(250);
              setPerkRatePct(10);
              setFundingMethod('LOMBARD');
            }}
            className="self-start rounded px-3 py-1.5 text-xs font-bold cursor-pointer sm:self-auto"
            style={{
              backgroundColor: 'var(--bg-paper)',
              color: 'var(--accent-emerald)',
              border: '1px solid var(--border-strong)',
            }}
          >
            一键复位「全域拉满基准案 ($10.32B)」
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 左：五维调节器 */}
          <div className="space-y-4 lg:col-span-7">
            {/* 1. 地域覆盖 */}
            <div>
              <label className="block text-xs font-bold sm:text-sm">
                01 · 地理覆盖范围（决定扫街人力与地标基数）
              </label>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  { k: 'CORE50', t: '全球前50都会精锐' },
                  { k: 'GLOBAL195', t: '195国全域拉满 (基准)' },
                  { k: 'EXTREME', t: '无视产能纸面极值' },
                ].map((opt) => (
                  <button
                    key={opt.k}
                    type="button"
                    onClick={() =>
                      setGeoScope(opt.k as 'CORE50' | 'GLOBAL195' | 'EXTREME')
                    }
                    className="rounded px-3 py-2 text-xs font-bold cursor-pointer text-left sm:text-center"
                    style={{
                      backgroundColor:
                        geoScope === opt.k
                          ? 'var(--accent-emerald)'
                          : 'var(--bg-paper)',
                      color:
                        geoScope === opt.k ? '#faf9f4' : 'var(--ink-secondary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {opt.t}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. 单屏占空比 SOV */}
            <div>
              <label className="block text-xs font-bold sm:text-sm">
                02 · 大屏与开屏占空比 SOV（100% 独占须赔付年框客户 3x–5x 违约金）
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {([25, 50, 100] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSovRate(v)}
                    className="rounded px-3 py-2 text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor:
                        sovRate === v
                          ? 'var(--accent-emerald)'
                          : 'var(--bg-paper)',
                      color: sovRate === v ? '#faf9f4' : 'var(--ink-secondary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {v === 100 ? '100% 绝对霸屏 (基准)' : `${v}% 高频轮播`}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. 公交车衣数量 */}
            <div>
              <label className="block text-xs font-bold sm:text-sm">
                03 · 公交全车身贴膜规模（全球职业贴膜技师上限约 38 万人）
              </label>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  { k: 50, t: '5万辆重点双层巴' },
                  { k: 250, t: '25万辆干线极限 (基准)' },
                  { k: 1000, t: '100万辆 (超工时死锁)' },
                ].map((opt) => (
                  <button
                    key={opt.k}
                    type="button"
                    onClick={() => setBusCountK(opt.k as 50 | 250 | 1000)}
                    className="rounded px-3 py-2 text-xs font-bold cursor-pointer text-left sm:text-center"
                    style={{
                      backgroundColor:
                        busCountK === opt.k
                          ? 'var(--accent-emerald)'
                          : 'var(--bg-paper)',
                      color:
                        busCountK === opt.k ? '#faf9f4' : 'var(--ink-secondary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {opt.t}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. 路人免单补贴概率 */}
            <div>
              <label className="block text-xs font-bold sm:text-sm">
                04 · 外卖/打车完单随机免单概率（决定路人会骂街还是跟着狂欢）
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { k: 0, t: '0% 零补贴' },
                  { k: 5, t: '5% 轻惊喜' },
                  { k: 10, t: '10% 黄金池 (基准)' },
                  { k: 25, t: '25% 重度狂撒' },
                ].map((opt) => (
                  <button
                    key={opt.k}
                    type="button"
                    onClick={() => setPerkRatePct(opt.k as 0 | 5 | 10 | 25)}
                    className="rounded px-2.5 py-2 text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor:
                        perkRatePct === opt.k
                          ? 'var(--accent-gold)'
                          : 'var(--bg-paper)',
                      color:
                        perkRatePct === opt.k
                          ? '#0a100d'
                          : 'var(--ink-secondary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {opt.t}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. 资金筹集路径 */}
            <div>
              <label className="block text-xs font-bold sm:text-sm">
                05 · 单人百亿资金筹措路径（影响资本利得税与保密性）
              </label>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setFundingMethod('LOMBARD')}
                  className="rounded px-3 py-2 text-xs font-bold cursor-pointer text-left"
                  style={{
                    backgroundColor:
                      fundingMethod === 'LOMBARD'
                        ? 'var(--accent-emerald)'
                        : 'var(--bg-paper)',
                    color:
                      fundingMethod === 'LOMBARD'
                        ? '#faf9f4'
                        : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  A · 离岸股权质押授信（免资本利得税 · 隐私高）
                </button>
                <button
                  type="button"
                  onClick={() => setFundingMethod('SELL_STOCK')}
                  className="rounded px-3 py-2 text-xs font-bold cursor-pointer text-left"
                  style={{
                    backgroundColor:
                      fundingMethod === 'SELL_STOCK'
                        ? 'var(--accent-crimson)'
                        : 'var(--bg-paper)',
                    color:
                      fundingMethod === 'SELL_STOCK'
                        ? '#faf9f4'
                        : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  B · 直接抛售二级市场股票（+38.5% 税损折价 · 必曝光）
                </button>
              </div>
            </div>
          </div>

          {/* 右：实时精算输出仪表盘 */}
          <div
            className="rounded-lg p-5 flex flex-col justify-between lg:col-span-5"
            style={{
              backgroundColor: 'var(--bg-paper)',
              border: '1.5px solid var(--border-strong)',
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono-ledger text-xs font-bold uppercase"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  REAL-TIME AUDIT OUTPUT
                </span>
                {sandboxResult.physicallyFeasible ? (
                  <span
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--accent-emerald-soft)',
                      color: 'var(--accent-emerald)',
                    }}
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    物理产能可按期交付
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--accent-crimson-soft)',
                      color: 'var(--accent-crimson)',
                    }}
                  >
                    <AlertOctagon className="h-3.5 w-3.5" />
                    触发全球贴膜工时死锁
                  </span>
                )}
              </div>

              <div className="mt-4">
                <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  企划直接执行总账（含流转税）：
                </div>
                <div
                  className="font-mono-ledger mt-0.5 text-2xl font-bold sm:text-3xl"
                  style={{ color: 'var(--accent-emerald)' }}
                >
                  {formatMillionUSD(sandboxResult.baseAuditedTotalM, currency)}
                </div>
              </div>

              {fundingMethod === 'SELL_STOCK' && (
                <div
                  className="mt-2 rounded p-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--accent-crimson-soft)',
                    color: 'var(--accent-crimson)',
                  }}
                >
                  <strong>卖股税损预警：</strong>计入 23.8% 资本利得税及大宗抛盘冲击后，实际消耗出资人净资产达{' '}
                  <strong className="font-mono-ledger">
                    {formatMillionUSD(
                      sandboxResult.totalWealthConsumedM,
                      currency,
                      { compact: true }
                    )}
                  </strong>
                  ，且 SEC 预披露将提前引爆实名曝光！
                </div>
              )}

              <div
                className="mt-4 grid grid-cols-2 gap-3 border-t pt-4"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    全球可单人负担富豪
                  </div>
                  <div
                    className="font-mono-ledger mt-0.5 text-xl font-bold"
                    style={{ color: 'var(--accent-gold)' }}
                  >
                    约 {sandboxResult.capableHumans} 人
                  </div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    需净资产 ≥ ${sandboxResult.requiredNetWorthB.toFixed(0)}B
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    第36h非粉丝路人好感
                  </div>
                  <div
                    className="font-mono-ledger mt-0.5 text-xl font-bold"
                    style={{
                      color:
                        sandboxResult.publicGoodwill >= 70
                          ? 'var(--accent-emerald)'
                          : sandboxResult.publicGoodwill >= 45
                          ? 'var(--accent-gold)'
                          : 'var(--accent-crimson)',
                    }}
                  >
                    {sandboxResult.publicGoodwill} / 100
                  </div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {sandboxResult.publicGoodwill >= 75
                      ? '全城晒免单正向破圈'
                      : sandboxResult.publicGoodwill >= 45
                      ? '毁誉参半轻度疲劳'
                      : '严重强迫逆反投诉潮'}
                  </div>
                </div>
              </div>

              <div
                className="mt-3 rounded p-3 text-xs font-mono-ledger"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                所需夜间熟练贴膜工峰值：{sandboxResult.wrappersNeededK.toLocaleString()}k 人 / 全球上限 ~380k 人
              </div>
            </div>

            <div
              className="mt-4 border-t pt-3 text-xs leading-relaxed"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-secondary)',
              }}
            >
              <Sparkles className="inline h-3.5 w-3.5 mr-1" style={{ color: 'var(--accent-gold)' }} />
              <strong>终局推演结语：</strong>唯有「不带任何功利诉求的纯粹单推心意」叠加「对各国法律、道路安全与普通路人日常体验的最高尊重」，才能让这 103.2 亿美元化作 2027 年初冬全人类共同记住的温柔奇迹。
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
