import React, { useState } from "react";
import { Calculator, ShieldAlert, Activity } from "lucide-react";

interface ScaleMilestone {
  code: string;
  name: string;
  logJ: number;
  energyText: string;
  futanMarker?: string;
  markerType?: "real" | "floor" | "tendency" | "ref";
}

const SCALE_MILESTONES: ScaleMilestone[] = [
  { code: "人○", name: "普通人类一拳", logJ: 2, energyText: "100 J", markerType: "ref", futanMarker: "现实物理基准 ×1" },
  { code: "街△", name: "强爆街～过渡区", logJ: 13, energyText: "2×10¹²–3.5×10¹⁴ J", markerType: "real", futanMarker: "003 休眠半年一次呼吸地震〔实〕" },
  { code: "城△", name: "强爆城（纽约级）", logJ: 17.16, energyText: "1.46×10¹⁷ J", markerType: "real", futanMarker: "K393 远程实验反噬沉岛〔实〕" },
  { code: "城☆", name: "超爆城（上海级）", logJ: 18.62, energyText: "4.18×10¹⁸ J", markerType: "real", futanMarker: "千年前睁眼沉没主岛 / 融化希望岛半神〔实〕" },
  { code: "表△", name: "强爆地表 / 月球结合能", logJ: 29.09, energyText: "1.24×10²⁹ J", markerType: "ref", futanMarker: "参照：升维临界查尔斯化月为眼（Ch.1107）" },
  { code: "星○", name: "标准爆星（地球结合能）", logJ: 32.35, energyText: "2.24×10³² J", markerType: "floor", futanMarker: "严格保底：三界崩毁〔下〕/ 同化行星时空触手〔实〕" },
  { code: "恒○", name: "标准爆恒星（太阳）", logJ: 41.36, energyText: "2.28×10⁴¹ J", markerType: "ref" },
  { code: "系▽", name: "弱恒星系（40–80 AU）", logJ: 49.57, energyText: "3.7×10⁴⁹ J", markerType: "ref" },
  { code: "河○", name: "标准星系（盘面适配）", logJ: 64.5, energyText: "4.6×10⁶³–1.15×10⁶⁵ J", markerType: "ref", futanMarker: "参照：005 星系集合体真身（低于高维层）" },
  { code: "宇○", name: "标准可观测宇宙", logJ: 77.9, energyText: "8.0×10⁷⁷ J", markerType: "tendency", futanMarker: "倾向主档起点：高维修改宇宙法则/同化宇宙线〔推〕" },
  { code: "宇△", name: "强宇宙（元·多叠加）", logJ: 82, energyText: "8.0×10⁷⁷–8.0×10⁸⁵ J", markerType: "tendency", futanMarker: "倾向主档区间：有限多条平行时间线叠加〔推〕" }
];

export const EnergyScaleLab: React.FC = () => {
  const [calcTab, setCalcTab] = useState<"gbe" | "quake" | "coverage">("gbe");

  // Calculator 1: Gravitational Binding Energy U = 3 G M^2 / (5 R)
  const [massExp, setMassExp] = useState<number>(24.776); // Earth ~ 5.972e24 -> log10 = 24.7761
  const [radiusKm, setRadiusKm] = useState<number>(6371);

  // Calculator 2: Seismic Energy log10(E) = 4.8 + 1.5 Mw
  const [magnitude, setMagnitude] = useState<number>(6.0);

  // Calculator 3: Hengtian Coverage Model E = 2 * pi * D^2 * F* (or pi/4 for galaxy disk)
  const [diamLy, setDiamLy] = useState<number>(9.3e10); // 93 billion ly
  const [isDisk, setIsDisk] = useState<boolean>(false);
  const [universeCount, setUniverseCount] = useState<number>(20);

  const G = 6.6743e-11;
  const massKg = Math.pow(10, massExp);
  const radiusM = Math.max(radiusKm, 1) * 1000;
  const gbeJoules = (3 * G * massKg * massKg) / (5 * radiusM);

  const quakeJoules = Math.pow(10, 4.8 + 1.5 * magnitude);

  const F_STAR = 1.64e23; // Hengtian 4.2 benchmark flux
  const LY_M = 9.4607e15;
  const diamM = diamLy * LY_M;
  const singleCoverageJ = isDisk
    ? (Math.PI * diamM * diamM * F_STAR) / 4
    : 2 * Math.PI * diamM * diamM * F_STAR;
  const totalMultiJ = singleCoverageJ * Math.max(1, universeCount);

  const formatSci = (val: number) => {
    if (!Number.isFinite(val) || val <= 0) return "—";
    const exp = Math.floor(Math.log10(val));
    const mant = val / Math.pow(10, exp);
    return `${mant.toFixed(3)} × 10^${exp} J`;
  };

  return (
    <div className="space-y-6">
      {/* Logarithmic Ruler */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#0b121e] p-5 md:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#2dd4bf] mb-1">
              <Activity className="w-3.5 h-3.5" />
              Hengtian ⊙ Logarithmic Energy Axis · 衡天⊙全轴刻度映射
            </div>
            <h3 className="text-xl md:text-2xl font-serif-sc font-bold text-slate-100">
              弗坦各阶段表现与证伪红线在衡天刻度上的精确落点
            </h3>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
              ● 〔实〕低维已实现余波
            </span>
            <span className="px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
              ◆ 6.1 严格实景保底
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              ★ 完整宇宙观倾向区间
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {SCALE_MILESTONES.map((m) => {
            const pct = Math.min(100, Math.max(3, (m.logJ / 90) * 100));
            const barColor =
              m.markerType === "real"
                ? "bg-teal-400"
                : m.markerType === "floor"
                ? "bg-sky-400"
                : m.markerType === "tendency"
                ? "bg-[#d4a853]"
                : "bg-slate-600";

            return (
              <div
                key={m.code}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center rounded-xl bg-[#070b12] border border-slate-800/70 px-3.5 py-2.5"
              >
                <div className="md:col-span-3 flex items-center gap-2.5">
                  <span className="font-mono-num font-bold text-sm px-2 py-0.5 rounded bg-slate-800 text-slate-100 min-w-[44px] text-center">
                    {m.code}
                  </span>
                  <span className="text-xs md:text-sm text-slate-200 truncate">{m.name}</span>
                </div>

                <div className="md:col-span-4 flex items-center gap-3">
                  <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div className={`h-full ${barColor} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-mono-num text-slate-400 w-36 shrink-0 text-right">
                    {m.energyText}
                  </span>
                </div>

                <div className="md:col-span-5 text-xs">
                  {m.futanMarker ? (
                    <span
                      className={`inline-block px-2.5 py-1 rounded-md font-medium ${
                        m.markerType === "real"
                          ? "bg-teal-500/15 text-teal-300 border border-teal-500/25"
                          : m.markerType === "floor"
                          ? "bg-sky-500/15 text-sky-300 border border-sky-500/30"
                          : m.markerType === "tendency"
                          ? "bg-[#d4a853]/15 text-[#f3d285] border border-[#d4a853]/35"
                          : "text-slate-400 bg-slate-900/80"
                      }`}
                    >
                      {m.futanMarker}
                    </span>
                  ) : (
                    <span className="text-slate-600">— 刻度锚点 —</span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Crimson Falsification Barrier */}
          <div className="rounded-xl border-2 border-rose-500/50 bg-rose-950/25 px-4 py-3.5 mt-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              <div>
                <div className="text-sm font-bold text-rose-300">
                  ⛔ 衡天 5.6 / 8.1 证伪拦截红线：广义无限区（10↑↑3 宇）与 论外级（外·门 ℵ₀）
                </div>
                <div className="text-xs text-rose-200/80 mt-0.5">
                  因黑线随信徒变长变粗（信号1）、生死法则被二人瓜分变少（信号3）、1+1联手此消彼长逆转（信号4）且无 ℵ₀ 结构证明，严格拦截于此线之下！
                </div>
              </div>
            </div>
            <span className="text-xs font-mono-num px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/40 self-start md:self-center shrink-0">
              实锤证伪 · 禁止越线
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Re-Calculable Physics Sandbox */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#0b121e] p-5 md:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#d4a853] mb-1">
              <Calculator className="w-3.5 h-3.5" />
              Re-Calculable Physics Sandbox · 结论数值现场复算台
            </div>
            <h3 className="text-lg md:text-xl font-serif-sc font-bold text-slate-100">
              所有核心焦耳数均可在此独立复算校验（配套《材质与破坏能量数据库》）
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#070b12] p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setCalcTab("gbe")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                calcTab === "gbe" ? "bg-[#162338] text-[#2dd4bf]" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              1. 天体引力结合能 U=3GM²/5R
            </button>
            <button
              type="button"
              onClick={() => setCalcTab("quake")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                calcTab === "quake" ? "bg-[#162338] text-[#2dd4bf]" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              2. 海沟呼吸地震能 Mw
            </button>
            <button
              type="button"
              onClick={() => setCalcTab("coverage")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                calcTab === "coverage" ? "bg-[#162338] text-[#2dd4bf]" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              3. 衡天覆盖通量模型 F*
            </button>
          </div>
        </div>

        {calcTab === "gbe" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-5 items-center">
            <div className="md:col-span-7 space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-slate-400 self-center">一键代入书中锚点：</span>
                <button
                  type="button"
                  onClick={() => {
                    setMassExp(Math.log10(7.342e22));
                    setRadiusKm(1737.4);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  月球（Ch.1107 化月为眼）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMassExp(Math.log10(5.9722e24));
                    setRadiusKm(6371);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  地球（Ch.976/1118 星球时间线）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMassExp(Math.log10(1.9885e30));
                    setRadiusKm(696340);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  太阳（衡天 恒○ 校准）
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>天体质量对数 log₁₀(M / kg)</span>
                  <span className="font-mono-num text-[#2dd4bf]">10^{massExp.toFixed(3)} kg</span>
                </div>
                <input
                  type="range"
                  min={19}
                  max={31}
                  step={0.01}
                  value={massExp}
                  onChange={(e) => setMassExp(parseFloat(e.target.value))}
                  className="w-full accent-[#2dd4bf]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>天体平均半径 R (km)</span>
                  <span className="font-mono-num text-[#2dd4bf]">{radiusKm.toLocaleString()} km</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={700000}
                  step={10}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(parseFloat(e.target.value))}
                  className="w-full accent-[#2dd4bf]"
                />
              </div>
            </div>

            <div className="md:col-span-5 rounded-xl bg-[#070b12] border border-slate-800 p-5">
              <div className="text-xs text-slate-400 mb-1">均匀球引力束缚能 U = 3GM² / (5R)</div>
              <div className="text-2xl font-mono-num font-bold text-[#d4a853] my-2">
                {formatSci(gbeJoules)}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                校验对照：月球实算为 <span className="font-mono-num text-slate-200">1.242×10²⁹ J</span>（落入衡天 <strong>表△</strong>）；地球均匀球为 <span className="font-mono-num text-slate-200">2.242×10³² J</span>（PREM密度修正为 2.49×10³² J，对应 <strong>星○</strong>）。
              </p>
            </div>
          </div>
        )}

        {calcTab === "quake" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-5 items-center">
            <div className="md:col-span-7 space-y-4">
              <p className="text-xs text-slate-300">
                对应《第二百一十八章 003》档案：<span className="italic text-slate-400">“003几乎不移动，海沟每半年发生一次常规地震，造成海沟地形的轻微变化，似乎是对象在‘呼吸’”</span>。采用古登堡-里克特地震波辐射能量公式 <span className="font-mono-num text-[#2dd4bf]">log₁₀(E) = 4.8 + 1.5 Mw</span>：
              </p>
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>海沟常规有感/地形微变震级 Mw</span>
                  <span className="font-mono-num text-[#2dd4bf]">Mw {magnitude.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={4.5}
                  max={8.0}
                  step={0.1}
                  value={magnitude}
                  onChange={(e) => setMagnitude(parseFloat(e.target.value))}
                  className="w-full accent-[#2dd4bf]"
                />
              </div>
            </div>
            <div className="md:col-span-5 rounded-xl bg-[#070b12] border border-slate-800 p-5">
              <div className="text-xs text-slate-400 mb-1">单次休眠呼吸地震波能量 E</div>
              <div className="text-2xl font-mono-num font-bold text-[#2dd4bf] my-2">
                {formatSci(quakeJoules)}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Mw 5.0 对应 <span className="font-mono-num text-slate-200">2.00×10¹² J</span>（<strong>街△</strong>）；Mw 6.0 对应 <span className="font-mono-num text-slate-200">6.31×10¹³ J</span>（<strong>强化超爆街</strong>）；这仅仅是画后时空撕裂呼吸渗漏到三维海床的微弱余波。
              </p>
            </div>
          </div>
        )}

        {calcTab === "coverage" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-5 items-center">
            <div className="md:col-span-7 space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDiamLy(100000);
                    setIsDisk(true);
                    setUniverseCount(1);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  银河系盘面 10万光年（005星系参照 河○）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDiamLy(9.3e10);
                    setIsDisk(false);
                    setUniverseCount(1);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  标准可观测宇宙 930亿光年（宇○）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDiamLy(9.3e10);
                    setIsDisk(false);
                    setUniverseCount(20);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  20条平行宇宙线当量（宇△）
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    单结构覆盖直径（光年）
                  </label>
                  <input
                    type="number"
                    value={diamLy}
                    onChange={(e) => setDiamLy(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg bg-[#070b12] border border-slate-700 px-3 py-1.5 text-xs font-mono-num text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    波及独立平行结构数 N（衡天 6.3）
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1e8}
                    value={universeCount}
                    onChange={(e) => setUniverseCount(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg bg-[#070b12] border border-slate-700 px-3 py-1.5 text-xs font-mono-num text-slate-100"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDisk}
                  onChange={(e) => setIsDisk(e.target.checked)}
                  className="accent-[#d4a853]"
                />
                采用星系盘面适配公式 E = (πD²/4)×F*（未勾选则为默认半球扩散 E = 2πD²×F*，差 8 倍）
              </label>
            </div>

            <div className="md:col-span-5 rounded-xl bg-[#070b12] border border-slate-800 p-5">
              <div className="text-xs text-slate-400">
                基准截面通量 F* = 1.64×10²³ J/m²（衡天 4.2）
              </div>
              <div className="text-xs text-slate-400 mt-2">单结构能量：</div>
              <div className="text-lg font-mono-num font-bold text-slate-200">
                {formatSci(singleCoverageJ)}
              </div>
              <div className="text-xs text-slate-400 mt-2">
                N = {universeCount} 个结构总当量（衡天 6.3）：
              </div>
              <div className="text-2xl font-mono-num font-bold text-[#d4a853] mt-0.5">
                {formatSci(totalMultiJ)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
