import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Globe2,
  Layers,
  Flame,
  Droplets,
  Trees,
  Mountain,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  ArrayNodeData,
  FOUR_POLES_THEORIES,
  FIVE_ELEMENTS_COMPARISONS
} from '../data/worldbuildingData';
import { RelativeArtwork } from './RelativeArtwork';

interface ResearchAndArraySectionProps {
  nodes: ArrayNodeData[];
  onSelectNodeAndScrollToGlobe: (id: string) => void;
}

export const ResearchAndArraySection: React.FC<ResearchAndArraySectionProps> = ({
  nodes,
  onSelectNodeAndScrollToGlobe
}) => {
  const [activeCompTab, setActiveCompTab] = useState<'earth' | 'wood' | 'water' | 'fire' | 'metal'>('wood');

  const poleNodes = nodes.filter((n) => n.category === 'pole');
  const elementNodes = nodes.filter((n) => n.category === 'element');
  const currentComparison =
    FIVE_ELEMENTS_COMPARISONS.find((c) => c.elementKey === activeCompTab) ||
    FIVE_ELEMENTS_COMPARISONS[0];

  const elementIcons: Record<string, React.ReactNode> = {
    earth: <Mountain className="w-4 h-4 text-[#e6b450]" />,
    wood: <Trees className="w-4 h-4 text-[#3ccf91]" />,
    water: <Droplets className="w-4 h-4 text-[#38bdf8]" />,
    fire: <Flame className="w-4 h-4 text-[#f97316]" />,
    metal: <Sparkles className="w-4 h-4 text-[#e2e8f0]" />
  };

  return (
    <div className="space-y-20">
      {/* ==================== SECTION 02: 四极考据 ==================== */}
      <section id="section-poles" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full seal-stamp text-xs font-mono-tech mb-3">
              <span>考据专题壹 · 地球四极论</span>
            </div>
            <h2 className="font-serif-cn text-2xl sm:text-3xl lg:text-4xl font-bold text-[#f7e7c5]">
              南极北极不变，要有东极和西极吗？
            </h2>
          </div>
          <p className="text-sm text-[#bfb29c] max-w-xl leading-relaxed">
            核心结论：<strong className="text-[#f3cf82]">必须有东极和西极！</strong>
            且“地球只有天然自转南北极、看似无固定东西极”并非设定漏洞，恰恰是红雾恶念顺昼夜自转失控增殖的元凶，更是第二卷《擎四极》最惊艳的破局点。
          </p>
        </div>

        {/* Visual + Core Geodetic Discovery Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden card-lacquer flex flex-col">
            <div className="relative h-64 sm:h-72 overflow-hidden">
              <RelativeArtwork
                relPath="./images/poles-octahedron.jpg"
                alt="四极正八面体金刚龙骨与南北东西极点示意图"
                className="w-full h-full object-cover object-[50%_22%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b11] via-[#0d0b11]/30 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4">
                <div className="text-[11px] font-mono-tech text-[#67e8f9] mb-0.5">
                  OCTAHEDRAL SPATIAL CAGE · 90.00° ORTHOGONALITY
                </div>
                <div className="font-serif-cn text-lg font-bold text-[#fff4d6]">
                  女娲断鳌立四极 · 行星正八面体金刚龙骨
                </div>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <p className="text-xs sm:text-sm text-[#d4c8b4] leading-relaxed">
                据《淮南子·览冥训》：“四极废，九州裂，天不兼覆，地不周载……女娲炼五色石以补苍天，断鳌足以立四极。”在小说设定中，地狱是两千年前百仙构筑在凡间头顶的叠层世界；如今灵气枯竭，若不先立<strong>东西南北四极</strong>撑住空间穹顶，直接运转五行之力便会撕裂脆弱的空间隔膜。
              </p>

              <div className="rounded-xl bg-[#120f18] border border-[#67e8f9]/25 p-3.5 space-y-2">
                <div className="text-xs font-serif-cn font-bold text-[#8be9fd]">
                  四极天然地形的“凹凸阴阳”双重神迹（经实测数据交叉核实）：
                </div>
                <ul className="text-xs text-[#cbc0ad] space-y-1.5 leading-relaxed">
                  <li>
                    • <strong className="text-[#67e8f9]">南北自转轴（一凹一凸）</strong>：北极（90°N）表面浮冰下是{' '}
                    <span className="font-mono-tech text-[#fff0ca]">-4,261m</span> 北冰洋深海（阴凹）；南极（90°S）则是海拔{' '}
                    <span className="font-mono-tech text-[#fff0ca]">+2,835m</span> 大陆万年冰穹（阳凸）。
                  </li>
                  <li>
                    • <strong className="text-[#fcd34d]">东西重力长轴（一凸一凹）</strong>：东极（0°, 165.07°E）海底是地壳厚达{' '}
                    <span className="font-mono-tech text-[#fff0ca]">36km</span> 的全球第一大火成岩省翁通爪哇玄武岩巨台（阳凸）；西极（0°, 14.93°W）海底则是大西洋中脊劈裂{' '}
                    <span className="font-mono-tech text-[#fff0ca]">-7,856m</span> 的罗曼什赤道深海沟（阴凹）！
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right: 3 Definitions Comparison + 4 Pole Cards */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              {FOUR_POLES_THEORIES.map((th) => (
                <div
                  key={th.id}
                  className={`rounded-2xl p-4 sm:p-5 border transition-all ${
                    th.adopted
                      ? 'card-scroll-warm border-[#e6b450]/55'
                      : 'card-lacquer border-white/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h3 className="font-serif-cn text-base sm:text-lg font-bold text-[#f7e5c0] flex items-center gap-2">
                      {th.adopted && <CheckCircle2 className="w-4 h-4 text-[#e6b450] shrink-0" />}
                      <span>{th.title}</span>
                    </h3>
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full font-mono-tech ${
                        th.adopted
                          ? 'bg-[#e6b450]/20 text-[#fbd985] border border-[#e6b450]/45'
                          : 'bg-white/5 text-[#b5a893] border border-white/10'
                      }`}
                    >
                      {th.badge}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2.5 text-xs font-mono-tech">
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#0d0b12] border border-white/8 text-[#fcd34d]">
                      {th.eastCoord}
                    </div>
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#0d0b12] border border-white/8 text-[#c084fc]">
                      {th.westCoord}
                    </div>
                  </div>

                  <p className="text-xs text-[#cfc3af] leading-relaxed mb-2">
                    <strong className="text-[#e8d5b5]">地球物理核实：</strong>
                    {th.scientificBasis}
                  </p>
                  <p className="text-xs text-[#b8ab96] leading-relaxed">
                    <strong className="text-[#f0c978]">小说阵法化用：</strong>
                    {th.novelApplication}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick jump buttons to inspect the 4 poles on 3D Globe */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {poleNodes.map((pn) => (
                <button
                  key={pn.id}
                  type="button"
                  onClick={() => onSelectNodeAndScrollToGlobe(pn.id)}
                  className="text-left p-3 rounded-xl bg-[#13101a] border border-white/10 hover:border-[#67e8f9]/60 transition-all cursor-pointer group"
                >
                  <div className="text-[10px] font-mono-tech text-[#8be9fd] mb-0.5">
                    {pn.coordLabel.split('（')[0]}
                  </div>
                  <div className="font-serif-cn text-sm font-bold text-[#f3e4c6] group-hover:text-white flex items-center justify-between">
                    <span>{pn.shortName}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 03: 全球五行极地严选 ==================== */}
      <section id="section-elements" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full seal-stamp text-xs font-mono-tech mb-3">
              <span>考据专题贰 · 全球五行本源极地</span>
            </div>
            <h2 className="font-serif-cn text-2xl sm:text-3xl lg:text-4xl font-bold text-[#f7e7c5]">
              五行定天：泰山阵眼与全球四大本源极地
            </h2>
          </div>
          <p className="text-sm text-[#bfb29c] max-w-xl leading-relaxed">
            遵循已定锚点（<strong className="text-[#e6b450]">土·中国泰山为阵眼</strong>，
            <strong className="text-[#3ccf91]">木·日本森林</strong>），从全球地质极值、球面对跖张力与人性执念戏剧冲突三重维度，严选最具代表性的金、水、火三极并附完整横向比对。
          </p>
        </div>

        {/* 5 Primary Element Illustrated Dossier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
          {elementNodes.map((el) => {
            const isEye = el.id === 'earth_taishan';
            return (
              <div
                key={el.id}
                className={`rounded-2xl overflow-hidden flex flex-col transition-all ${
                  isEye
                    ? 'md:col-span-2 xl:col-span-2 card-scroll-warm border-[#e6b450]/60'
                    : 'card-lacquer hover:border-[#d4a853]/45'
                }`}
              >
                <div className={`relative ${isEye ? 'h-64 sm:h-72' : 'h-52'} overflow-hidden`}>
                  <RelativeArtwork
                    relPath={el.imageRelPath}
                    alt={el.name}
                    className={`w-full h-full object-cover transition-transform duration-700 hover:scale-105 ${
                      isEye ? 'object-[50%_16%]' : 'object-center'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c12] via-[#0e0c12]/35 to-transparent" />
                  <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-md text-xs font-mono-tech font-semibold backdrop-blur-md border"
                      style={{
                        backgroundColor: 'rgba(12, 10, 16, 0.82)',
                        color: el.colorHex,
                        borderColor: `${el.colorHex}66`
                      }}
                    >
                      {el.code}
                    </span>
                    {isEye && (
                      <span className="px-2.5 py-1 rounded-md text-xs font-serif-cn font-bold bg-[#9e1f24]/90 text-[#fff1d0] border border-[#f0c978]/60">
                        ★ 全阵中枢阵眼
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="text-xs font-mono-tech text-[#dfd2bc]/90">
                      {el.coordLabel} · {el.elevationOrDepth}
                    </div>
                    <h3 className="font-serif-cn text-xl font-bold text-[#fff4d8] mt-0.5">
                      {el.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#cbbd9f] pb-2 border-b border-white/10">
                      <span>{el.daoistPosition}</span>
                      <span className="font-mono-tech text-[#e6b450]">{el.baguaMapping}</span>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-[#f0d28a] mb-1">
                        地质与自然极值实证：
                      </div>
                      <ul className="text-xs text-[#cfc3af] space-y-1.5 leading-relaxed">
                        {el.scientificFacts.map((fact, idx) => (
                          <li key={idx}>• {fact}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl bg-[#14111b] border border-white/10 p-3 space-y-1.5">
                      <div className="text-xs font-semibold text-[#f5e1b9]">
                        阵法职能与红雾炼化机理：
                      </div>
                      <p className="text-xs text-[#c7baa5] leading-relaxed">{el.arrayRole}</p>
                      <p className="text-xs text-[#b5a791] leading-relaxed">{el.plotHook}</p>
                    </div>

                    {/* Explicit academic uncertainty / cross-verification box */}
                    <div className="rounded-xl bg-[#1c1512]/80 border border-[#d4a853]/25 p-2.5 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#e6b450] shrink-0 mt-0.5" />
                      <p className="text-[11px] text-[#cbbd9f] leading-relaxed">
                        {el.uncertaintyNote}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectNodeAndScrollToGlobe(el.id)}
                    className="w-full py-2 px-3 rounded-xl bg-[#191522] hover:bg-[#241d2e] border border-[#d4a853]/30 text-xs font-medium text-[#f2dfb8] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Globe2 className="w-3.5 h-3.5 text-[#e6b450]" />
                    <span>在三维地球阵盘中飞跃定位该极地</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Multi-Candidate Global Cross-Comparison Matrix */}
        <div className="rounded-2xl card-lacquer p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-serif-cn text-lg sm:text-xl font-bold text-[#f7e6c2]">
                全球五行候选地横向比对与淘汰/化用依据表
              </h3>
              <p className="text-xs text-[#b5a893] mt-0.5">
                点击切换五行维度，查阅为何选定主阵节点，以及富士山青木原、南非兰德金盆地、贝加尔湖、夏威夷、尼莫点等候选地的取舍与副副本安排。
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['wood', 'earth', 'metal', 'water', 'fire'] as const).map((key) => {
                const labels: Record<string, string> = {
                  wood: '木·日本双林甄别',
                  earth: '土·泰山阵眼比对',
                  metal: '金·全球金属极地',
                  water: '水·深渊与净海',
                  fire: '火·地幔真火裂谷'
                };
                const active = activeCompTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveCompTab(key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border ${
                      active
                        ? 'bg-[#261d1a] border-[#e6b450] text-[#fff2d2]'
                        : 'bg-[#13101a] border-white/10 text-[#b8ab96] hover:border-[#d4a853]/45'
                    }`}
                  >
                    {elementIcons[key]}
                    <span>{labels[key]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[#d4a853]/25 text-[11px] font-mono-tech uppercase text-[#d4a853]">
                  <th className="py-2.5 px-3">候选极地名称 / 区域</th>
                  <th className="py-2.5 px-3">采纳状态</th>
                  <th className="py-2.5 px-3">核实硬核数据</th>
                  <th className="py-2.5 px-3">核心代表性优势</th>
                  <th className="py-2.5 px-3">球面阵法取舍与剧情定位</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-xs">
                {currentComparison.candidates.map((cand, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-3 align-top w-48">
                      <div className="font-serif-cn font-bold text-[#f4e4c5]">{cand.name}</div>
                      <div className="text-[11px] text-[#a69882] mt-0.5">{cand.region}</div>
                      <div className="text-[10px] font-mono-tech text-[#d4a853]/80 mt-0.5">
                        {cand.coords}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 align-top w-32">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                          cand.verdict === '主阵采用'
                            ? 'bg-[#e6b450]/20 text-[#fbd985] border border-[#e6b450]/50'
                            : cand.verdict === '剧情伪阵基/副副本'
                            ? 'bg-[#9e1f24]/25 text-[#fca5a5] border border-[#f87171]/45'
                            : cand.verdict === '球面均衡替补'
                            ? 'bg-[#0ea5e9]/20 text-[#7dd3fc] border border-[#38bdf8]/45'
                            : 'bg-white/5 text-[#b5a893] border border-white/10'
                        }`}
                      >
                        {cand.verdict}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 align-top text-[#d4c8b4] leading-relaxed max-w-xs">
                      {cand.hardData}
                    </td>
                    <td className="py-3.5 px-3 align-top text-[#cbc0ad] leading-relaxed max-w-xs">
                      {cand.pros}
                    </td>
                    <td className="py-3.5 px-3 align-top text-[#bfb19b] leading-relaxed max-w-xs">
                      {cand.consOrRole}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 04: 大阵运转法理 ==================== */}
      <section id="section-mechanics" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full seal-stamp text-xs font-mono-tech mb-3">
              <span>考据专题叁 · 九宫浑天大阵总纲</span>
            </div>
            <h2 className="font-serif-cn text-2xl sm:text-3xl lg:text-4xl font-bold text-[#f7e7c5]">
              《四极擎天·五行混元救世大阵》设计总图
            </h2>
          </div>
          <p className="text-sm text-[#bfb29c] max-w-xl leading-relaxed">
            严守原著第二章第一铁律：<strong className="text-[#f26d68]">“灵气无法被逆向制作，没了就是没了。”</strong>
            故本阵绝不消耗仙界灵气，而是以地球自转重力为骨架、五大行星表层自然循环为熔炉、古仙善念与末笔红伞为阵魂！
          </p>
        </div>

        {/* 3-Layer Array Architecture Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="rounded-2xl card-lacquer p-5 border-t-2 border-t-[#67e8f9]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono-tech text-[#67e8f9]">LAYER 01 · 空间支撑层</span>
              <Layers className="w-4 h-4 text-[#67e8f9]" />
            </div>
            <h3 className="font-serif-cn text-xl font-bold text-[#f7e7c4] mb-2">
              外层：四极正八面体金刚龙骨
            </h3>
            <p className="text-xs text-[#cfc3af] leading-relaxed mb-3">
              对应第二卷《擎四极》。以北极海渊（90°N）、南极冰陆（90°S）、东极海底玄武岩巨台（0°, 165.07°E）、西极赤道中脊裂谷（0°, 14.93°W）构成两两正交 90° 的球面正八面体。
            </p>
            <div className="rounded-xl bg-[#120f18] p-3 text-xs text-[#b8ab96] leading-relaxed border border-white/8">
              <strong className="text-[#8be9fd]">解决核心痛点：</strong>
              将因灵气干涸而下坠至人类城市百米上空的地狱叠层重新撑高百里，借行星自转角动量与潮汐重力长轴永久锁固空间隔膜，防止五行运转时空间坍塌。
            </div>
          </div>

          <div className="rounded-2xl card-scroll-warm p-5 border-t-2 border-t-[#e6b450]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono-tech text-[#e6b450]">LAYER 02 · 能量炼化层</span>
              <Sparkles className="w-4 h-4 text-[#e6b450]" />
            </div>
            <h3 className="font-serif-cn text-xl font-bold text-[#f7e7c4] mb-2">
              内层：泰山偏心枢轴·五行生克炉
            </h3>
            <p className="text-xs text-[#cfc3af] leading-relaxed mb-3">
              对应第三卷《五行定天》。以 28 亿年泰山玉皇顶（上封天、下治鬼）为唯一阵眼与泄洪总闸，八卦红伞立于极顶石统御顺逆二态：
            </p>
            <div className="rounded-xl bg-[#141012] p-3 text-xs text-[#d6cab7] space-y-1.5 leading-relaxed border border-[#e6b450]/25">
              <div>
                <strong className="text-[#f3cf82]">• 顺转相生（日常化怨）：</strong>
                泰山泄洪(土) → 穿地核抵乌尤尼白银盐镜斩碎贪念记忆(金) → 坠马里亚纳千钧寒水静默冷却(水) → 随黑潮天雨入屋久岛神杉化为草木清气(木) → 残余凶戾诡物入东非地幔熔岩湖焚尽形骸(火) → 纯净地脉余温回哺泰山(土)。
              </div>
              <div>
                <strong className="text-[#f87171]">• 逆转相克（应急锁暴）：</strong>
                红伞骤停逆转，激发内嵌五芒星弦（土克水·水克火·火克金·金克木·木克土），瞬时镇压任何局部决堤裂口。
              </div>
            </div>
          </div>

          <div className="rounded-2xl card-lacquer p-5 border-t-2 border-t-[#f26d68]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono-tech text-[#f26d68]">LAYER 03 · 阵魂神识层</span>
              <Globe2 className="w-4 h-4 text-[#f26d68]" />
            </div>
            <h3 className="font-serif-cn text-xl font-bold text-[#f7e7c4] mb-2">
              天幕层：群仙救世图·末笔化落霞
            </h3>
            <p className="text-xs text-[#cfc3af] leading-relaxed mb-3">
              对应第四至六卷。山川死阵挡不住有灵智的众生恶念变异，而世上只剩晏辰一仙无法分镇九宫。故聚全球干涸“仙界小水洼”中坐化古仙的护世善念绘成《群仙救世图》覆于八面龙骨之上。
            </p>
            <div className="rounded-xl bg-[#120f18] p-3 text-xs text-[#b8ab96] leading-relaxed border border-white/8">
              <strong className="text-[#fca5a5]">终极闭环：</strong>
              晏辰以最后一个活仙之躯与八卦红伞化作中宫泰山的“点睛末笔”，令三维地狱彻底融为画卷自持生态——漫天血红毒雾洗净为温柔晚霞（点破宗门真名<strong>“落霞天”</strong>）！
            </div>
          </div>
        </div>

        {/* Visual Sheng Cycle Step-by-Step Pipeline Strip */}
        <div className="rounded-2xl card-lacquer p-5">
          <div className="text-xs font-mono-tech uppercase tracking-wider text-[#d4a853] mb-3">
            洛书九宫（四极 + 五行 = 九宫浑天）周天净化流向图谱
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {[
              {
                step: '01 · 中宫戊己土',
                place: '中国·泰山阵眼',
                action: '开启冥府总闸，定量分流沸腾红雾，穿地核送往西半球对跖极位',
                col: '#e6b450'
              },
              {
                step: '02 · 西方庚辛金',
                place: '玻利维亚·乌尤尼盐镜',
                action: '万里银锂天空之镜映照人心，白虎庚金切碎个体怨毒记忆执念',
                col: '#e2e8f0'
              },
              {
                step: '03 · 太阴壬癸水',
                place: '西太平洋·马里亚纳归墟',
                action: '10,920m 永夜深渊、1,086倍大气压重水强行冷凝熄灭灼烧戾气',
                col: '#38bdf8'
              },
              {
                step: '04 · 东方甲乙木',
                place: '日本·屋久岛绳文杉林',
                action: '万毫米天雨与两千年不腐神杉群落滤阴生阳，吐纳万物复苏花香',
                col: '#3ccf91'
              },
              {
                step: '05 · 南方丙丁火',
                place: '埃塞俄比亚·尔塔阿雷熔岩湖',
                action: '三陆撕裂地幔1,200°C真火焚尽顽固诡物形骸，化净灰回哺泰山',
                col: '#f97316'
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className="relative rounded-xl bg-[#120f18] border border-white/10 p-3.5 flex flex-col justify-between"
              >
                <div>
                  <div
                    className="text-[11px] font-mono-tech font-semibold mb-1"
                    style={{ color: item.col }}
                  >
                    {item.step}
                  </div>
                  <div className="font-serif-cn text-sm font-bold text-[#f6e6c5] mb-1.5">
                    {item.place}
                  </div>
                  <p className="text-xs text-[#bfb29c] leading-relaxed">{item.action}</p>
                </div>
                <div className="mt-2.5 pt-2 border-t border-white/6 flex items-center justify-between text-[10px] font-mono-tech text-[#9d907b]">
                  <span>PHASE 0{idx + 1}</span>
                  <span>{idx < 4 ? '相生渡脉 →' : '火生土归中宫 ↺'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
