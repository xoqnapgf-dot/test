import { useMemo, useState } from 'react';
import {
  Compass,
  MapPin,
  Sparkles,
  ScrollText,
  Layers,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import {
  PRIMARY_ARRAY_NODES,
  BALANCED_WATER_OVERRIDE,
  ArrayNodeData
} from './data/worldbuildingData';
import { PlanetaryArrayGlobe } from './components/PlanetaryArrayGlobe';
import { RedUmbrellaBaguaSim } from './components/RedUmbrellaBaguaSim';
import { GeodesicCalculatorPanel } from './components/GeodesicCalculatorPanel';
import { ResearchAndArraySection } from './components/ResearchAndArraySection';
import { VolumesAndManuscriptSection } from './components/VolumesAndManuscriptSection';
import { RelativeArtwork } from './components/RelativeArtwork';

export function App() {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('earth_taishan');
  const [stageIndex, setStageIndex] = useState<number>(2); // Default Stage 3: 五行定天 so user sees both 4 Poles & 5 Elements immediately!
  const [umbrellaReversed, setUmbrellaReversed] = useState<boolean>(false);
  const [useBalancedWater, setUseBalancedWater] = useState<boolean>(false);

  const activeNodes: ArrayNodeData[] = useMemo(() => {
    if (!useBalancedWater) return PRIMARY_ARRAY_NODES;
    return PRIMARY_ARRAY_NODES.map((n) =>
      n.id === 'water_mariana' ? BALANCED_WATER_OVERRIDE : n
    );
  }, [useBalancedWater]);

  const selectedNode: ArrayNodeData = useMemo(() => {
    return (
      activeNodes.find((n) => n.id === selectedNodeId) ||
      activeNodes.find((n) => n.elementType === 'water') ||
      activeNodes[0]
    );
  }, [activeNodes, selectedNodeId]);

  const handleToggleBalancedWater = () => {
    setUseBalancedWater((prev) => {
      const next = !prev;
      if (selectedNodeId === 'water_mariana' && next) {
        setSelectedNodeId('water_nemo');
      } else if (selectedNodeId === 'water_nemo' && !next) {
        setSelectedNodeId('water_mariana');
      }
      return next;
    });
  };

  const handleSelectNodeAndScrollToGlobe = (id: string) => {
    setSelectedNodeId(id);
    const el = document.getElementById('section-globe');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePreviewStageOnGlobe = (idx: number) => {
    setStageIndex(idx);
    const el = document.getElementById('section-globe');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-xuan-obsidian text-[#ece5d8]">
      {/* ==================== STICKY TOP NAVIGATION ==================== */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#09080c]/90 border-b border-[#d4a853]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 md:py-0 md:h-16 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <a href="#top" className="flex items-center gap-2.5 group shrink-0">
            <span className="w-7 h-7 shrink-0 rounded-full bg-gradient-to-br from-[#a82024] to-[#560d10] border border-[#f0c978]/70 flex items-center justify-center text-xs font-serif-cn font-bold text-[#fff3d6] shadow-[0_0_14px_rgba(168,32,36,0.5)]">
              伞
            </span>
            <div className="min-w-0">
              <div className="font-serif-cn text-sm sm:text-base font-bold text-[#f7e7c5] tracking-wide whitespace-nowrap group-hover:text-white">
                四极擎天 · 五行混元图志
              </div>
              <div className="hidden sm:block text-[10px] font-mono-tech text-[#b7a993] whitespace-nowrap">
                落霞天宗卷 · 地球九宫救世大阵与六卷设定总典
              </div>
            </div>
          </a>

          <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-0.5 md:pb-0 text-xs">
            {[
              { href: '#section-globe', label: '三维阵盘' },
              { href: '#section-poles', label: '四极考据' },
              { href: '#section-elements', label: '五行极地' },
              { href: '#section-mechanics', label: '大阵法理' },
              { href: '#section-volumes', label: '六卷总纲' },
              { href: '#section-manuscript', label: '原稿批注' }
            ].map((nav) => (
              <a
                key={nav.href}
                href={nav.href}
                className="px-2.5 py-1 rounded-lg text-[#cfc3ae] hover:text-[#fff2d4] hover:bg-white/5 whitespace-nowrap transition-colors"
              >
                {nav.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* ==================== HERO: PROLOGUE & CORE CONCLUSIONS ==================== */}
      <section id="top" className="relative pt-8 pb-14 sm:pt-12 sm:pb-16 border-b border-[#d4a853]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 7 Cols: Title, Core Conclusions Summary, Quick CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full seal-stamp text-xs font-mono-tech">
                  入世而非乱世 · 救世而非治世
                </span>
                <span className="px-3 py-1 rounded-full bg-[#191521] border border-[#d4a853]/30 text-xs font-mono-tech text-[#e6b450]">
                  多源地质/大地测量学交叉核实版
                </span>
              </div>

              <h1 className="font-serif-cn text-3xl sm:text-4xl lg:text-5xl font-bold text-[#fbf0d9] leading-[1.22] tracking-tight">
                以<span className="text-[#e6b450]">泰山</span>为阵眼，锁地球
                <span className="text-[#67e8f9]">四极</span>与全球
                <span className="text-[#f26d68]">五行</span>：
                <span className="block text-xl sm:text-2xl lg:text-3xl text-[#dccbb0] font-normal mt-2.5">
                  《群仙救世图 · 末笔落画卷成》世界观大阵推演总集
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#cabda8] leading-relaxed">
                针对小说“<strong className="text-[#f3dfba]">灵气不可逆枯竭、仙界碎成干涸水洼、两千年前百仙构筑的地狱即将满溢黑红恶念</strong>”三大底层铁律，经大地测量学与全球地质极值交叉验证，构建无需消耗仙界灵气、纯借行星物理势能与表层自然循环自持运转的<strong>九宫浑天救世大阵</strong>。
              </p>

              {/* Executive Answer Matrix (4 Core Answers at a Glance) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl card-lacquer p-3.5 border-l-2 border-l-[#67e8f9]">
                  <div className="text-[11px] font-mono-tech text-[#67e8f9] mb-0.5">
                    核心结论壹 · 地球四极定论
                  </div>
                  <div className="font-serif-cn text-sm font-bold text-[#f7e7c5] mb-1">
                    南北自转极不变 + 必须立东西重力两极
                  </div>
                  <p className="text-xs text-[#bfb29c] leading-relaxed">
                    借地球<strong>三轴椭球赤道重力长轴</strong>钉立东极（0°, 165.07°E 翁通爪哇海底巨台/180°迎日界）与西极（0°, 14.93°W 大西洋罗曼什深渊），与南北极两两 90° 正交成<strong>正八面体空间龙骨</strong>，撑开濒塌地狱层。
                  </p>
                </div>

                <div className="rounded-xl card-lacquer p-3.5 border-l-2 border-l-[#e6b450]">
                  <div className="text-[11px] font-mono-tech text-[#e6b450] mb-0.5">
                    核心结论贰 · 全球五行极地定选
                  </div>
                  <div className="font-serif-cn text-sm font-bold text-[#f7e7c5] mb-1">
                    泰山统中宫 · 屋久/归墟/裂谷/银镜镇四方
                  </div>
                  <p className="text-xs text-[#bfb29c] leading-relaxed">
                    <strong>土</strong>·中国泰山(阵眼) → <strong>金</strong>·玻利维亚乌尤尼盐镜与波托西银山(近对跖163.4°) → <strong>水</strong>·马里亚纳归墟深渊 → <strong>木</strong>·日本屋久岛绳文杉(辅青木原反转) → <strong>火</strong>·东非尔塔阿雷永久熔岩湖。
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#section-globe"
                  className="px-5 py-2.5 rounded-xl font-serif-cn text-sm font-semibold bg-gradient-to-r from-[#8f1f24] via-[#ab272d] to-[#8f1f24] border border-[#f0c978]/60 text-[#fff5dc] shadow-[0_8px_25px_rgba(168,32,36,0.4)] hover:brightness-110 flex items-center gap-2 transition-all"
                >
                  <Compass className="w-4 h-4 text-[#f0c978]" />
                  <span>启动三维地球九宫大阵推演</span>
                </a>
                <a
                  href="#section-volumes"
                  className="px-5 py-2.5 rounded-xl font-serif-cn text-sm font-semibold bg-[#17131f] hover:bg-[#221c2e] border border-[#d4a853]/35 text-[#eedcb9] flex items-center gap-2 transition-all"
                >
                  <ScrollText className="w-4 h-4 text-[#e6b450]" />
                  <span>查阅六卷完整架构与废稿诊断</span>
                </a>
              </div>
            </div>

            {/* Right 5 Cols: Prologue Master Concept Artwork Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden card-scroll-warm p-2.5">
                <div className="relative rounded-xl overflow-hidden h-[440px] sm:h-[500px] w-full">
                  <RelativeArtwork
                    eager
                    relPath="./images/hero-red-umbrella.jpg"
                    alt="序章：晏辰与无继立于百米断桥，八卦红伞分隔黑红雾海人间与落霞清光"
                    className="absolute inset-0 w-full h-full object-cover object-[50%_12%]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b090e] via-transparent to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 space-y-1">
                    <div className="inline-block px-2 py-0.5 rounded bg-[#0c0a10]/85 border border-[#e6b450]/40 text-[10px] font-mono-tech text-[#f0c978]">
                      序章意象 · 断桥红伞分阴阳
                    </div>
                    <blockquote className="font-serif-cn text-xs sm:text-sm text-[#f7ebd4] leading-relaxed drop-shadow">
                      “师兄，这就是地狱吗？”小男孩明镜般的眼中倒映着漫天血红。“这是人间。”……红伞骤然停住，而后反向旋转，身后云雾连同下方的人间一起隐去，仿佛积压的柔雪被一只手抹匀后又逐步拭去。
                    </blockquote>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== MAIN CONTENT CONTAINER ==================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-20">
        {/* SECTION 01: 3D PLANETARY GRAND ARRAY COMMAND DECK */}
        <section id="section-globe" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full seal-stamp text-xs font-mono-tech mb-2.5">
                <span>实时交互沙盘 · 九宫浑天仪</span>
              </div>
              <h2 className="font-serif-cn text-2xl sm:text-3xl font-bold text-[#f7e7c5]">
                四极正八面体 × 五行生克周天 · 三维地球实时推演台
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#b9ac96] max-w-lg">
              点击下方任意阵基或球面标签可沿三维空间弧线飞跃对焦；切换底部<strong>五阶段按钮</strong>，可实时观看黑红恶念海潮如何被四极撑开、五行炼化，并在第五/六卷化入青绿泥金画卷。
            </p>
          </div>

          {/* 9-Node Quick Selector Pill Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {activeNodes.map((n) => {
              const active = n.id === selectedNode.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedNodeId(n.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#281d19] border-[#e6b450] text-[#fff3d6] shadow-[0_0_14px_rgba(230,180,80,0.28)]'
                      : 'bg-[#13101a] border-white/10 text-[#c4b7a1] hover:border-[#d4a853]/50'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: n.colorHex }}
                  />
                  <span>{n.shortName}</span>
                  {n.id === 'earth_taishan' && (
                    <span className="text-[10px] text-[#f0c978] font-mono-tech">[阵眼]</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 3D Globe (8 cols) + Active Node Telemetry Dossier (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8">
              <PlanetaryArrayGlobe
                nodes={activeNodes}
                selectedNodeId={selectedNode.id}
                onSelectNode={setSelectedNodeId}
                stageIndex={stageIndex}
                onChangeStage={setStageIndex}
                umbrellaReversed={umbrellaReversed}
                onToggleUmbrellaReverse={() => setUmbrellaReversed((v) => !v)}
                useBalancedWater={useBalancedWater}
                onToggleBalancedWater={handleToggleBalancedWater}
              />
            </div>

            {/* Active Node Inspector Panel */}
            <div className="lg:col-span-4 rounded-2xl card-scroll-warm overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-48 overflow-hidden">
                  <RelativeArtwork
                    relPath={selectedNode.imageRelPath}
                    alt={selectedNode.name}
                    className={`w-full h-full object-cover ${
                      selectedNode.id === 'earth_taishan' || selectedNode.category === 'pole'
                        ? 'object-[50%_18%]'
                        : 'object-center'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141013] via-[#141013]/35 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span
                      className="px-2.5 py-1 rounded-md text-[11px] font-mono-tech font-semibold backdrop-blur-md border"
                      style={{
                        backgroundColor: 'rgba(11, 9, 15, 0.85)',
                        color: selectedNode.colorHex,
                        borderColor: `${selectedNode.colorHex}66`
                      }}
                    >
                      {selectedNode.code}
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 left-4 right-4">
                    <div className="text-[11px] font-mono-tech text-[#e6b450]">
                      {selectedNode.title}
                    </div>
                    <h3 className="font-serif-cn text-lg font-bold text-[#fff4d8] leading-snug">
                      {selectedNode.name}
                    </h3>
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-3.5 text-xs">
                  <div className="grid grid-cols-1 gap-2 rounded-xl bg-[#110e15] border border-white/10 p-3 font-mono-tech">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#9e917d] flex items-center gap-1 shrink-0 whitespace-nowrap">
                        <MapPin className="w-3 h-3 text-[#e6b450]" /> 精确坐标
                      </span>
                      <span className="text-[#f4e4c4] text-right">{selectedNode.coordLabel}</span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#9e917d] flex items-center gap-1 shrink-0 whitespace-nowrap">
                        <Layers className="w-3 h-3 text-[#67e8f9]" /> 高程/水深
                      </span>
                      <span className="text-[#8be9fd] text-right">
                        {selectedNode.elevationOrDepth}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#9e917d] flex items-center gap-1 shrink-0 whitespace-nowrap">
                        <Sparkles className="w-3 h-3 text-[#f0c978]" /> 卦象映射
                      </span>
                      <span className="text-[#f0c978] text-right">
                        {selectedNode.baguaMapping}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="font-serif-cn font-bold text-[#f3cf82] mb-1">
                      大阵枢纽职能：
                    </div>
                    <p className="text-[#d6cab7] leading-relaxed">{selectedNode.arrayRole}</p>
                  </div>

                  <div>
                    <div className="font-serif-cn font-bold text-[#fca5a5] mb-1">
                      恶念红雾炼化与剧情钩子：
                    </div>
                    <p className="text-[#c9bda9] leading-relaxed">{selectedNode.plotHook}</p>
                  </div>

                  <div className="rounded-xl bg-[#1a1312] border border-[#d4a853]/25 p-2.5 text-[11px] text-[#c7b9a2] leading-relaxed flex items-start gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#e6b450] shrink-0 mt-0.5" />
                    <span>{selectedNode.uncertaintyNote}</span>
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 bg-[#100d14] border-t border-white/8 flex items-center justify-between text-[11px] text-[#b5a791]">
                <span>地质纪年：{selectedNode.geologicalAge}</span>
                <a
                  href={selectedNode.category === 'pole' ? '#section-poles' : '#section-elements'}
                  className="text-[#e6b450] hover:underline flex items-center gap-0.5 shrink-0 ml-2"
                >
                  <span>详考</span>
                  <ChevronRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Dual Interactive Instruments Row: Red Umbrella Bagua Sim + Spherical Geodesic Calculator */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <RedUmbrellaBaguaSim
              reversed={umbrellaReversed}
              onToggleReverse={() => setUmbrellaReversed((v) => !v)}
            />
            <GeodesicCalculatorPanel
              nodes={activeNodes}
              onFocusNode={(id) => setSelectedNodeId(id)}
            />
          </div>
        </section>

        {/* SECTIONS 02, 03, 04: FOUR POLES, FIVE ELEMENTS & ARRAY MECHANICS */}
        <ResearchAndArraySection
          nodes={activeNodes}
          onSelectNodeAndScrollToGlobe={handleSelectNodeAndScrollToGlobe}
        />

        {/* SECTIONS 05 & 06: SIX-VOLUME BLUEPRINT, ABANDONED CH. DIAGNOSIS & MANUSCRIPT */}
        <VolumesAndManuscriptSection onPreviewStageOnGlobe={handlePreviewStageOnGlobe} />
      </main>

      {/* ==================== FOOTER: VERIFICATION & METHODOLOGY REPORT ==================== */}
      <footer className="border-t border-[#d4a853]/20 bg-[#07060a] py-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4 text-xs text-[#9e917d]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/8">
            <div className="font-serif-cn text-base font-bold text-[#e8d7b9]">
              《四极擎天·五行混元图志》—— 考据溯源与离线运行保障说明
            </div>
            <div className="font-mono-tech text-[11px] text-[#d4a853]">
              零外链依赖 · 相对路径规范 · 球面几何实测核验
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 leading-relaxed">
            <div>
              <strong className="text-[#d6cab7] block mb-1">1. 地球物理与地理数据交叉核实来源：</strong>
              地球三轴椭球赤道长轴经度（165.07°E / 14.93°W）引自 Burša (1993)、Panou et al. (2020) 与 <em>Journal of Geodesy</em> (2023)；泰山玉皇顶精确岩面高程 1,532.7m 核自 2007 年国家测绘局公告（并列极顶石碑刻 1,545m）；马里亚纳海沟并列 GEBCO 10,920±10m 与 2010 多波束 10,984±25m；屋久岛绳文杉并列 C-14 实测下限 2,170 年与树围上限 7,200 年。
            </div>
            <div>
              <strong className="text-[#d6cab7] block mb-1">2. 视觉着色器与连续运镜方法：</strong>
              三维地球采用自定义 GLSL 3D fBm 域扭曲（Domain Warping）实时合成黑红恶念海潮与“末笔落画卷成”青绿泥金过渡；测地大圆灵脉采用路径渐进生长（DrawRange）与带 Z 轴纵深呼吸的球面弧线运镜，杜绝无过程瞬现。
            </div>
            <div>
              <strong className="text-[#d6cab7] block mb-1">3. 独立部署与离线资源保障：</strong>
              全部 8 幅定制设定插画均以原生 <code>.jpg</code> 格式存储于项目 <code>public/images/</code>（构建同步至 <code>dist/images/</code>），全站一律采用相对路径并辅以零延迟内联数据映射，脱离任何外部网络或本地双击启动均无白屏与 404。
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
