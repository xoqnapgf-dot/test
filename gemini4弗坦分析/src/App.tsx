import { useState } from "react";
import {
  BookOpen,
  Scale,
  ShieldX,
  GitCompare,
  History,
  CheckCircle2,
  AlertOctagon,
  Compass,
  Quote,
  ArrowRight,
  Layers,
  Sparkles,
  FileCheck2
} from "lucide-react";
import {
  EXECUTIVE_SUMMARY,
  SEVEN_DIMENSIONS,
  BATCH_LOGS,
  REVISION_TRAIL,
  FALSIFICATION_CHECKS,
  HORIZONTAL_COMPARISONS,
  CONTRADICTION_AUDITS
} from "./data/futanAnalysisData";
import { TopologyVisualizer } from "./components/TopologyVisualizer";
import { EnergyScaleLab } from "./components/EnergyScaleLab";
import { WorkNotesExplorer } from "./components/WorkNotesExplorer";

const NAV_ITEMS = [
  { id: "verdict", label: "核心定级结论" },
  { id: "seven-dims", label: "衡天七维表" },
  { id: "falsification", label: "证伪五信号" },
  { id: "topology-lab", label: "拓扑与物理复算" },
  { id: "batches", label: "10批通读与回改" },
  { id: "comparison", label: "横向比较与纠偏" },
  { id: "work-notes", label: "工作笔记原件" }
];

export function App() {
  const [activeDimCode, setActiveDimCode] = useState<string>("破");
  const [activeBatchNo, setActiveBatchNo] = useState<number>(10);
  const [batchSubTab, setBatchSubTab] = useState<"batches" | "revisions">("batches");

  const activeDim =
    SEVEN_DIMENSIONS.find((d) => d.code === activeDimCode) || SEVEN_DIMENSIONS[0];
  const activeBatch =
    BATCH_LOGS.find((b) => b.batchNo === activeBatchNo) || BATCH_LOGS[9];

  return (
    <div className="min-h-screen bg-[#070b12] text-[#e6edf6] flex flex-col">
      {/* Top Sticky Archive Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070b12]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <a
            href="#verdict"
            className="flex items-center gap-2.5 shrink-0 text-slate-100 hover:text-[#d4a853] transition-colors"
          >
            <span className="w-7 h-7 rounded-lg bg-[#d4a853]/15 border border-[#d4a853]/40 flex items-center justify-center font-mono-num font-bold text-[#d4a853] text-sm">
              ⊙
            </span>
            <div className="leading-tight">
              <div className="text-xs sm:text-sm font-bold tracking-wide">
                《诡秘地海》“弗坦（003）”量级评定档案
              </div>
              <div className="text-[10px] text-slate-400 hidden sm:block">
                依据《衡天⊙多维战力量级体系（第二版）》 · 全书 60,717 行无跳读核证
              </div>
            </div>
          </a>

          <nav className="flex items-center gap-1 overflow-x-auto py-1 no-scrollbar">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-[#2dd4bf] hover:bg-slate-800/60 whitespace-nowrap transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-16">
        {/* SECTION 1: HERO & EXECUTIVE VERDICT */}
        <section id="verdict" className="scroll-mt-20 space-y-7">
          <div className="rounded-3xl border border-slate-800/90 bg-gradient-to-br from-[#0d1626] via-[#0a101c] to-[#111524] p-6 sm:p-9 shadow-2xl relative overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num mb-4">
              <span className="px-3 py-1 rounded-full bg-[#d4a853]/15 text-[#f3d285] border border-[#d4a853]/35">
                衡天⊙多维战力量级体系（第二版）
              </span>
              <span className="px-3 py-1 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
                全书 1,130 章（1,149 节）10 批顺序通读完成
              </span>
              <span className="px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                7 次跨章回溯修正 · 多源物理复算
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-serif-sc font-bold text-slate-50 leading-snug tracking-tight">
              《诡秘地海》“弗坦（003）”究竟在哪一级？
            </h1>

            {/* Natural-language direct expert answer (Hengtian AI Output Rule 1 & 4) */}
            <div className="mt-5 rounded-2xl border border-slate-700/70 bg-[#070b12]/85 p-5 sm:p-6 space-y-3.5 text-sm sm:text-base text-slate-200 leading-relaxed">
              <p>
                <strong className="text-[#f3d285]">一句话核心结论：</strong>
                弗坦是《诡秘地海》<strong>单体 1v1 绝对天花板</strong>（天生高维唯一存在，单挑击败并几乎消化了 002，终战单挑把融汇诸位面意迪克的终极高维查尔斯逼至“快要被吞噬”，位阶亦高于跨宇宙投射的星系级文明集合体 005 真身；唯终极查尔斯 + 复活 002 <strong>二打一联手</strong>才瓜分走祂的生死法则，且依然杀不死祂，只能靠倒转时间令祂继续沉睡）。
              </p>
              <p>
                按《衡天⊙（第二版）》评定，必须同时守住<strong>两条边界</strong>：第一，<strong>严格证伪社区流传的“论外级（ℵ₀）/ 广义无限区 / 万物是弗坦一梦”</strong>——书中既无阿列夫零数学结构枚举证明，又在终战直接命中衡天 5.6 证伪信号 1、3、4（黑线随信徒变长变粗、法则被二人瓜分变少、1+1 此消彼长逆转胜负），且“梦境造物”实为项目 041 的张冠李戴；第二，因全书 99% 舞台聚焦于地球—倒挂地海—月球系统，未明写单条时空触手及高维碰撞瞬灭世界的光年直径，故按衡天 6.1 与 4.9 并列给出<strong>“严格实景保底”</strong>与<strong>“完整宇宙观倾向”</strong>双口径结论：
              </p>
            </div>

            {/* Three Verdict Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
              {/* Strict Floor */}
              <div className="rounded-2xl border border-sky-500/35 bg-[#081221] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-sky-300">
                      ① {EXECUTIVE_SUMMARY.strictFloor.label}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  </div>
                  <div className="text-lg sm:text-xl font-serif-sc font-bold text-slate-50 mb-2">
                    {EXECUTIVE_SUMMARY.strictFloor.symbol}
                  </div>
                  <div className="text-xs font-mono-num text-sky-300/90 bg-sky-950/40 border border-sky-500/20 rounded-lg px-3 py-1.5 mb-3">
                    {EXECUTIVE_SUMMARY.strictFloor.energyRange}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {EXECUTIVE_SUMMARY.strictFloor.premise}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] font-mono-num text-slate-400">
                  可信度：{EXECUTIVE_SUMMARY.strictFloor.credibility}
                </div>
              </div>

              {/* Cosmic Tendency */}
              <div className="rounded-2xl border border-[#d4a853]/50 bg-[#12131f] p-5 flex flex-col justify-between ring-1 ring-[#d4a853]/20">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-[#f3d285]">
                      ② {EXECUTIVE_SUMMARY.cosmicTendency.label}
                    </span>
                    <Sparkles className="w-4 h-4 text-[#d4a853] shrink-0" />
                  </div>
                  <div className="text-lg sm:text-xl font-serif-sc font-bold text-[#f8e7c1] mb-2">
                    {EXECUTIVE_SUMMARY.cosmicTendency.symbol}
                  </div>
                  <div className="text-xs font-mono-num text-[#f3d285] bg-[#d4a853]/10 border border-[#d4a853]/25 rounded-lg px-3 py-1.5 mb-3">
                    {EXECUTIVE_SUMMARY.cosmicTendency.energyRange}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {EXECUTIVE_SUMMARY.cosmicTendency.premise}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] font-mono-num text-slate-400">
                  可信度：{EXECUTIVE_SUMMARY.cosmicTendency.credibility}
                </div>
              </div>

              {/* Falsification Red Line */}
              <div className="rounded-2xl border border-rose-500/40 bg-[#170c14] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-rose-300">
                      ③ {EXECUTIVE_SUMMARY.falsifiedCeiling.label}
                    </span>
                    <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
                  </div>
                  <div className="text-lg sm:text-xl font-serif-sc font-bold text-rose-200 mb-2">
                    {EXECUTIVE_SUMMARY.falsifiedCeiling.symbol}
                  </div>
                  <div className="text-xs font-mono-num text-rose-200/90 bg-rose-950/40 border border-rose-500/25 rounded-lg px-3 py-1.5 mb-3">
                    {EXECUTIVE_SUMMARY.falsifiedCeiling.energyRange}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {EXECUTIVE_SUMMARY.falsifiedCeiling.premise}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-rose-950/60 text-[11px] font-mono-num text-rose-300/80">
                  状态：{EXECUTIVE_SUMMARY.falsifiedCeiling.credibility}
                </div>
              </div>
            </div>

            {/* Hengtian Formal Shorthand Strip */}
            <div className="mt-5 rounded-xl bg-[#06090f] border border-slate-800 px-4 py-3 text-xs font-mono-num text-slate-300 overflow-x-auto">
              <span className="text-[#d4a853] font-bold mr-2">衡天⊙标准速记式：</span>
              保底 ⊙星○～星△（掌控/同化式，攻防双满，元·多，1层高维跃迁）〔实〕 ／ 倾向 ⊙宇○～宇△（掌控/同化式，攻防双满，元·多，1层高维跃迁）〔推〕 ｜ 破：城☆～国▽〔实〕、星○〔下〕、宇○～宇△〔推〕 ｜ 控：星○～星△〔实〕、宇○～宇△〔推〕 ｜ 域：跨全时间线因果锁定·洗脑神明与半神〔实〕 ｜ 御：同级攻防双满+永恒不灭〔实〕 ｜ 速：无时空外同步〔实〕 ｜ 算：无意识本源自动博弈〔实〕 ｜ 性：天生高维唯一·永恒不灭·吞噬神明·生死法则〔实〕
            </div>
          </div>
        </section>

        {/* SECTION 2: 7-DIMENSIONAL MATRIX INSPECTOR */}
        <section id="seven-dims" className="scroll-mt-20 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#2dd4bf] mb-1">
                <Scale className="w-3.5 h-3.5" />
                Part I · Multi-Dimensional Assessment · 衡天第一部分七维评定
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif-sc font-bold text-slate-100">
                七维能力拆分与证据状态核验（破·控·域·御·速·算·性）
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              严格区分低维投影表现与高维虚无真身表现，禁止跨维违规反推（衡天 1.4）
            </p>
          </div>

          {/* 7-Dim Selector Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {SEVEN_DIMENSIONS.map((d) => {
              const isSelected = d.code === activeDim.code;
              return (
                <button
                  key={d.code}
                  type="button"
                  onClick={() => setActiveDimCode(d.code)}
                  className={`rounded-xl p-3.5 text-left border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#132036] border-[#d4a853] shadow-lg ring-1 ring-[#d4a853]/30"
                      : "bg-[#0b121e] border-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-xl font-serif-sc font-bold ${
                        isSelected ? "text-[#f3d285]" : "text-slate-200"
                      }`}
                    >
                      {d.code}
                    </span>
                    <span className="text-[11px] font-mono-num px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
                      {d.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {d.name.split("（")[0]}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Dimension Deep Dive */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0b121e] p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#d4a853]/15 border border-[#d4a853]/40 flex items-center justify-center text-xl font-serif-sc font-bold text-[#f3d285]">
                  {activeDim.code}
                </span>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-100">
                    {activeDim.name}
                  </h3>
                  <div className="text-xs sm:text-sm font-mono-num text-[#2dd4bf] mt-0.5">
                    {activeDim.headlineTier}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeDim.hengtianRules.map((r) => (
                  <span
                    key={r}
                    className="text-[11px] font-mono-num px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#070b12] border border-slate-800 p-4">
                <div className="text-xs font-semibold text-sky-300 mb-2 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  低维三维海沟 / 画后时空投影表现（休眠态）
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeDim.lowDimSummary}
                </p>
              </div>

              <div className="rounded-xl bg-[#070b12] border border-slate-800 p-4">
                <div className="text-xs font-semibold text-[#f3d285] mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  物质世界外高维虚无真身表现（本源态）
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeDim.highDimSummary}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0e1726] border border-slate-800 px-4 py-3 text-xs sm:text-sm text-slate-200">
              <strong className="text-[#d4a853] font-mono-num mr-2">计量与推算说明：</strong>
              {activeDim.keyCalculation}
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                关键原文实证（标注说话人权重）
              </div>
              <div className="grid grid-cols-1 gap-3">
                {activeDim.quotes.map((q, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-[#070b12] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#2dd4bf]">
                        {q.chapter}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        说话人：{q.speaker}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                      {q.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: FALSIFICATION 5-SIGNAL AUDIT */}
        <section id="falsification" className="scroll-mt-20 space-y-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-rose-400 mb-1">
              <ShieldX className="w-3.5 h-3.5" />
              Falsification Protocol · 衡天第五、八部分反向证伪检验
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif-sc font-bold text-slate-100">
              为什么不能把弗坦定为「论外（ℵ₀）」或「广义无限区」？
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              《衡天⊙（第二版）》强调“证伪方向与定级方向同等重要”——把“无穷无尽/全知全能”打回虚词默认值后，五条实锤证据将其严格锁定在有限多元与宇宙级框架内：
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FALSIFICATION_CHECKS.map((fc) => (
              <div
                key={fc.id}
                className="rounded-2xl border border-slate-800/90 bg-[#0b121e] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <span className="text-xs font-mono-num font-bold text-rose-300 bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 rounded-full">
                      {fc.ruleRef}
                    </span>
                    <span className="text-[11px] font-mono-num text-slate-400">
                      {fc.chapterRef}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-100 mb-1.5">
                    {fc.title}
                  </h3>
                  <div className="text-xs text-amber-200/90 mb-3">
                    被检验宣称：{fc.claimTested}
                  </div>
                  <blockquote className="border-l-2 border-rose-400/70 bg-[#070b12] px-3.5 py-2.5 rounded-r-lg text-xs text-slate-300 italic mb-3 leading-relaxed">
                    {fc.verbatimQuote}
                  </blockquote>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {fc.analysis}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400">衡天判定结果</span>
                  <span className="font-bold text-rose-300">{fc.verdict}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: INTERACTIVE TOPOLOGY & PHYSICS RE-CALCULATOR */}
        <section id="topology-lab" className="scroll-mt-20 space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#d4a853] mb-1">
              <Compass className="w-3.5 h-3.5" />
              Cosmology & Quantitative Verification · 空间模型与能量复算
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif-sc font-bold text-slate-100">
              球壳倒挂世界观、高维虚无拓扑与可复算物理验算台
            </h2>
          </div>

          <TopologyVisualizer />
          <EnergyScaleLab />
        </section>

        {/* SECTION 5: 10-BATCH SEQUENTIAL READING & 7 BACK-REVISIONS */}
        <section id="batches" className="scroll-mt-20 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#2dd4bf] mb-1">
                <History className="w-3.5 h-3.5" />
                Sequential Reading & Self-Correction · 顺序通读与回溯修正轨迹
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif-sc font-bold text-slate-100">
                全书 10 批顺序通读演进与 7 处跨章推翻/修正实录
              </h2>
            </div>

            <div className="inline-flex rounded-xl bg-[#0b121e] p-1 border border-slate-800 self-start">
              <button
                type="button"
                onClick={() => setBatchSubTab("batches")}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                  batchSubTab === "batches"
                    ? "bg-[#162338] text-[#2dd4bf] border border-[#2dd4bf]/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                按 10 批阅读进度查看
              </button>
              <button
                type="button"
                onClick={() => setBatchSubTab("revisions")}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                  batchSubTab === "revisions"
                    ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                查看全部 7 次回溯修正对比
              </button>
            </div>
          </div>

          {batchSubTab === "batches" ? (
            <div className="space-y-5">
              {/* 10 Batch Stepper */}
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
                {BATCH_LOGS.map((b) => {
                  const active = b.batchNo === activeBatch.batchNo;
                  return (
                    <button
                      key={b.batchNo}
                      type="button"
                      onClick={() => setActiveBatchNo(b.batchNo)}
                      className={`rounded-xl p-2.5 text-left border transition-all cursor-pointer ${
                        active
                          ? "bg-[#132036] border-[#2dd4bf] shadow"
                          : "bg-[#0b121e] border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="text-xs font-mono-num font-bold text-[#2dd4bf]">
                        第 {b.batchNo} 批
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {b.chapterRange.replace(/《.*?》/g, "")}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Batch Card */}
              <div className="rounded-2xl border border-slate-800/90 bg-[#0b121e] p-5 sm:p-7 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="text-xs font-mono-num text-slate-400">
                      第 {activeBatch.batchNo} 批 ／ {activeBatch.chapterRange}（{activeBatch.lineRange}）
                    </div>
                    <h3 className="text-lg sm:text-xl font-serif-sc font-bold text-[#f3d285] mt-1">
                      读毕阶段性当前结论：{activeBatch.interimTier}
                    </h3>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 self-start md:self-center">
                    共提取 {activeBatch.keyFindings.length} 组代表性核心证据
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeBatch.summary}
                </p>

                <div className="space-y-4">
                  {activeBatch.keyFindings.map((kf, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-[#070b12] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#2dd4bf]">
                          {kf.chapter}
                        </span>
                        <span
                          className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
                            kf.speakerWeight.startsWith("高")
                              ? "bg-teal-500/15 text-teal-300 border-teal-500/30"
                              : kf.speakerWeight.startsWith("中")
                              ? "bg-sky-500/15 text-sky-300 border-sky-500/30"
                              : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                          }`}
                        >
                          {kf.speaker} · 权重{kf.speakerWeight}
                        </span>
                      </div>

                      <blockquote className="border-l-2 border-slate-600 pl-3.5 py-1 text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                        <Quote className="w-3.5 h-3.5 inline text-slate-500 mr-1.5 -mt-0.5" />
                        {kf.quote}
                      </blockquote>

                      <div className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        <strong className="text-[#d4a853]">当批初步判断：</strong>
                        {kf.judgment}
                      </div>

                      {kf.revisionNote && (
                        <div className="rounded-lg border border-amber-500/35 bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-200 leading-relaxed">
                          {kf.revisionNote}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {REVISION_TRAIL.map((rev, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-amber-500/30 bg-[#0b121e] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono-num px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200">
                      原记录：第 {rev.targetBatch} 批 · {rev.targetChapter}
                    </span>
                    <span className="text-xs font-mono-num px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/35">
                      触发回改：{rev.revisedByChapter}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
                    <div className="md:col-span-5 rounded-xl bg-[#070b12] border border-slate-800 p-3.5">
                      <div className="text-[11px] text-slate-400 mb-1">前期初步判断</div>
                      <div className="text-xs sm:text-sm text-slate-300">{rev.oldJudgment}</div>
                    </div>
                    <div className="md:col-span-1 flex justify-center">
                      <ArrowRight className="w-5 h-5 text-amber-400 rotate-90 md:rotate-0" />
                    </div>
                    <div className="md:col-span-5 rounded-xl bg-amber-950/20 border border-amber-500/30 p-3.5">
                      <div className="text-[11px] text-amber-300 mb-1">回溯修正后定论</div>
                      <div className="text-xs sm:text-sm text-amber-100">{rev.newJudgment}</div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400">
                    <strong className="text-slate-200">修改依据：</strong>
                    {rev.reason}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 6: HORIZONTAL COMPARISON & CONTRADICTION AUDIT */}
        <section id="comparison" className="scroll-mt-20 space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-purple-400 mb-1">
              <GitCompare className="w-3.5 h-3.5" />
              Holistic Cross-Comparison · 横向比较与全书前后矛盾核查
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif-sc font-bold text-slate-100">
              弗坦 vs 002 vs 005 vs 四阶段成神查尔斯，及社区四大误区纠偏
            </h2>
          </div>

          {/* Power Hierarchy Banner */}
          <div className="rounded-2xl border border-[#d4a853]/35 bg-[#0e1525] p-5">
            <div className="text-xs font-mono-num text-[#d4a853] uppercase tracking-wider mb-2">
              Verified Canon Power Inequality · 全书实证单体战力不等式
            </div>
            <div className="text-sm sm:text-base font-bold text-slate-100 leading-relaxed">
              完整态 003 弗坦 <span className="text-[#d4a853] mx-1">＞</span> 终极高维查尔斯（诸位面意迪克合一）{" "}
              <span className="text-[#2dd4bf] mx-1">≈</span> 完整态 002{" "}
              <span className="text-[#d4a853] mx-1">＞</span> 005 跨宇宙真身（大型星系集合体）{" "}
              <span className="text-[#d4a853] mx-1">≫</span> 单一位面意迪克 / 004 衔尾蛇{" "}
              <span className="text-[#d4a853] mx-1">＞</span> 005 地球化身{" "}
              <span className="text-[#d4a853] mx-1">＞</span> 初阶血肉岛屿查尔斯 / 007 光明神 / Binah-3 中央电脑
            </div>
            <div className="text-xs text-slate-400 mt-2">
              补充等式：<strong>终极高维查尔斯 + 复活 002（二打一联手） ＞ 完整态弗坦</strong>（合力瓜分其生死法则；战后吸收弗坦与 002 部分法则的高维空壳查尔斯权柄最广，但依然无法杀死永恒不灭的弗坦，只能倒转地海时间使其永久沉睡）。
            </div>
          </div>

          {/* 4 Detailed Comparison Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {HORIZONTAL_COMPARISONS.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-800/90 bg-[#0b121e] p-5 sm:p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono-num px-2.5 py-0.5 rounded-full bg-slate-800 text-[#d4a853] border border-[#d4a853]/30">
                      {c.kabbalahOrCode}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                        c.id === "futan-003"
                          ? "bg-[#d4a853]/20 text-[#f3d285] border-[#d4a853]/40"
                          : c.vsFutanBadge === "单挑负于弗坦"
                          ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                          : "bg-slate-800 text-slate-300 border-slate-700"
                      }`}
                    >
                      {c.id === "futan-003" ? "1v1 单体最强基准" : c.vsFutanBadge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-serif-sc font-bold text-slate-50">
                      {c.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{c.subtitle}</p>
                  </div>

                  <div className="rounded-xl bg-[#070b12] border border-slate-800 px-3.5 py-2.5 text-xs font-mono-num text-[#2dd4bf]">
                    衡天定位：{c.hengtianTier}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    <strong className="text-slate-100">存在本质：</strong>
                    {c.ontology}
                  </p>

                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {c.coreFeats.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#d4a853] mt-0.5">•</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-800/80 space-y-2">
                  <div className="text-xs text-amber-200/95">
                    <strong>对弗坦胜负结论：</strong>
                    {c.vsFutanVerdict}
                  </div>
                  <blockquote className="text-[11px] text-slate-400 italic border-l-2 border-slate-700 pl-3">
                    {c.directQuote} —— {c.quoteChapter}
                  </blockquote>
                </div>
              </div>
            ))}
          </div>

          {/* Contradiction, Rumor-Busting & Author Slip Audit */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0b121e] p-5 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#2dd4bf]">
              <BookOpen className="w-3.5 h-3.5" />
              Textual Consistency & Myth-Busting Audit · 角色/旁白差异、社区误区与连载笔误核对
            </div>
            <h3 className="text-xl font-serif-sc font-bold text-slate-100">
              全书前后矛盾、作者设定演进与二手流言逐项核查表
            </h3>

            <div className="space-y-3.5">
              {CONTRADICTION_AUDITS.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-[#070b12] p-4 sm:p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800 text-[#f3d285] border border-slate-700">
                        {item.category}
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-slate-100">
                        {item.title}
                      </h4>
                    </div>
                    <span className="text-xs font-mono-num text-slate-400">
                      {item.chapters}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                    <div className="rounded-lg bg-rose-950/15 border border-rose-500/20 p-3 text-slate-300">
                      <strong className="text-rose-300 block mb-1">前期表象 / 角色说法 / 社区流言：</strong>
                      {item.earlyOrRumorText}
                    </div>
                    <div className="rounded-lg bg-teal-950/15 border border-teal-500/20 p-3 text-slate-200">
                      <strong className="text-teal-300 block mb-1">原文通读核实真相：</strong>
                      {item.canonTruthText}
                    </div>
                  </div>

                  <div className="text-xs text-slate-400">
                    <strong className="text-[#d4a853]">对量级评定的影响：</strong>
                    {item.impactOnScaling}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 7: RAW WORK_NOTES.MD VIEWER & DOWNLOADER */}
        <section id="work-notes" className="scroll-mt-20">
          <WorkNotesExplorer />
        </section>
      </main>

      {/* Footer & Honest Verification Disclosure */}
      <footer className="border-t border-slate-800/80 bg-[#05080e] py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 text-xs text-slate-400 leading-relaxed">
          <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4 text-[#2dd4bf]" />
              核验与不确定项如实报告（Verification & Uncertainty Disclosure）
            </span>
            <span className="font-mono-num text-slate-500">
              Relative-Path Offline Self-Contained Build · Zero External Dependencies
            </span>
          </div>
          <p>
            1. <strong>已核验项</strong>：已按顺序分 10 批完整通读附件《诡秘地海》（UTF-16 原文共 60,717 行、2,666,581 字，第一章至第一千一百三十章《查尔斯（完）》无跳读），完整阅读《衡天⊙多维战力量级体系（第二版）》（1,318 行）与《材质与破坏能量数据库（第二版）》（416 行）；全部引力结合能、地震波能量与衡天覆盖模型通量公式均经 Python 与前端复算器双重独立验算；场外通过三轮检索交叉核对了作者 2025 年《澎湃新闻》访谈、起点完结后 4 篇番外设定及 NASA 月球物理参数。
          </p>
          <p>
            2. <strong>明确标明的不确定边界</strong>：原作未给出高维虚无中单条平行位面触手及第 1125 章法则碰撞所创生“含外层空间的转瞬即逝世界”的具体直径光年读数，也未给出平行时间线分叉总数 N 的精确数值；因此本报告不强行捏造单一焦耳值，而是严格区分「6.1 从严行星时空实景保底（⊙星○～星△〔实〕）」与「结合第 927/1104/1125 章宇宙法则观的倾向判断（⊙宇○～宇△〔推〕）」，同时以 5.6 证伪信号严格封死在广义无限区与论外级之下。
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
