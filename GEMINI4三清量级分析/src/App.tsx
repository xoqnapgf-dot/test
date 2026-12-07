import { useState, useEffect } from 'react';
import { REALMS_DATA } from './data/originalText';
import { M, Sup, Sub, parseFormulaTokens } from './components/MathFormula';
import { RealmCodexSection } from './components/RealmCodexSection';
import { CrossAnalysisSection } from './components/CrossAnalysisSection';
import { BookOpen, X, ZoomIn, ArrowRight } from 'lucide-react';

interface NavSectionItem {
  id: string;
  label: string;
  subLabel: string;
  badge: string;
}

const NAV_SECTIONS: NavSectionItem[] = [
  { id: 'section-hero', label: '卷首总论', subLabel: '三清道场数学量级总括', badge: '总纲' },
  { id: 'realm-zizaitian', label: '卷一 · 自在天', subLabel: 'Π^1_1-不可描述基数 / 踏洞天', badge: '弱紧基数' },
  { id: 'section-ladder', label: '自下而上九级', subLabel: '从来客、考察队至道场本体', badge: '九级阶梯' },
  { id: 'realm-yuyutian', label: '卷二 · 禹余天', subLabel: 'κ → (κ)^2_2 万仙阵 / 诛仙阵', badge: '弱紧基数' },
  { id: 'realm-qingweitian', label: '卷三 · 清微天', subLabel: '劫书 / 全书应劫 / 黍米珠', badge: '不可言说基数' },
  { id: 'section-spectrum', label: '十一级大基数谱', subLabel: '仍在崖上 · 还照不见镜子', badge: 'V=L 与初等嵌入' },
  { id: 'section-matrix', label: '核心概念对勘表', subLabel: '跨卷意象与集合论逐项证明', badge: '对勘总表' },
];

export function App() {
  const [viewMode, setViewMode] = useState<'both' | 'math' | 'original'>('both');
  const [activeSection, setActiveSection] = useState<string>('section-hero');
  const [tocOpen, setTocOpen] = useState<boolean>(false);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 180;
      let current = 'section-hero';
      for (const item of NAV_SECTIONS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToId = (id: string) => {
    setTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const currentNavObj = NAV_SECTIONS.find((s) => s.id === activeSection) || NAV_SECTIONS[0];

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#1C1E21] selection:bg-[#365E6D]/18 selection:text-[#181B1E] overflow-x-hidden">
      {/* 顶部常驻书眉导航栏（清雅宣纸底·细墨线分隔） */}
      <header className="sticky top-0 z-40 border-b border-[#D8D0C0] bg-[#F6F3EC]/96 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-2 flex items-center justify-between gap-2">
          {/* 左侧：全卷目次按钮与当前章节指示 */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setTocOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#B8AFA0] bg-[#FDFCF9] px-3 py-1.5 text-xs sm:text-sm font-bold text-[#1C1E21] hover:border-[#8C3B2B] hover:text-[#8C3B2B] transition-colors cursor-pointer shrink-0"
            >
              <BookOpen className="h-4 w-4 text-[#8C3B2B]" />
              <span className="sm:hidden">目录</span>
              <span className="hidden sm:inline">全卷目录</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="font-bold text-[#1C1E21]">《三清道场数理疏证》</span>
              <span className="text-[#C4BCB0]">｜</span>
              <span className="text-[#5A5F66]">正在阅读：</span>
              <span className="font-bold text-[#365E6D]">
                {currentNavObj.label}（{currentNavObj.badge}）
              </span>
            </div>
          </div>

          {/* 中部章节直跳（宽屏展示） */}
          <nav className="hidden xl:flex items-center gap-1">
            {NAV_SECTIONS.map((sec) => {
              const isAct = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToId(sec.id)}
                  className={`rounded-sm px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                    isAct
                      ? 'bg-[#1C1E21] text-white font-bold'
                      : 'text-[#4A4F55] hover:bg-[#EAE5D9] hover:text-[#1C1E21]'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>

          {/* 右侧：阅读版式切换器 */}
          <div className="flex items-center gap-1 rounded-sm border border-[#CFC8B8] bg-[#EFECE4] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('both')}
              className={`rounded-sm px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'both'
                  ? 'bg-[#FDFCF9] text-[#1C1E21] border border-[#D0C9B8]'
                  : 'text-[#5A5F66] hover:text-[#1C1E21]'
              }`}
            >
              <span className="sm:hidden">并读</span>
              <span className="hidden sm:inline">经疏并读</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('math')}
              className={`rounded-sm px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'math'
                  ? 'bg-[#FDFCF9] text-[#365E6D] border border-[#D0C9B8]'
                  : 'text-[#5A5F66] hover:text-[#1C1E21]'
              }`}
            >
              <span className="sm:hidden">数理</span>
              <span className="hidden sm:inline">仅读数理</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('original')}
              className={`rounded-sm px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'original'
                  ? 'bg-[#FDFCF9] text-[#8C3B2B] border border-[#D0C9B8]'
                  : 'text-[#5A5F66] hover:text-[#1C1E21]'
              }`}
            >
              <span className="sm:hidden">原文</span>
              <span className="hidden sm:inline">仅读原文</span>
            </button>
          </div>
        </div>
      </header>

      {/* 右下角轻巧书签式目录入口（任何滚动深处一步开启目录） */}
      <div className="fixed bottom-4 right-3 z-40">
        <button
          type="button"
          onClick={() => setTocOpen(true)}
          className="flex items-center gap-2 rounded-sm border border-[#B8AFA0] bg-[#FDFCF9]/95 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1C1E21] shadow-md hover:border-[#8C3B2B] hover:text-[#8C3B2B] transition-colors cursor-pointer"
        >
          <BookOpen className="h-4 w-4 text-[#8C3B2B]" />
          <span>目录<span className="hidden sm:inline"> · {currentNavObj.label}</span></span>
        </button>
      </div>

      {/* 全卷目次弹窗（素雅宣纸书页样式） */}
      {tocOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
          onClick={() => setTocOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-sm sm:rounded-sm border border-[#C9C1B0] bg-[#FCFBF8] p-5 sm:p-8 shadow-xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DFD8C8] pb-3.5">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-[#181B1E]">
                  《三清道场数理疏证》全卷目录
                </h3>
                <p className="text-xs text-[#6A6F77] mt-0.5">
                  点击任一卷目即可直接跳转
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTocOpen(false)}
                className="rounded-sm border border-[#CFC8B8] p-1.5 text-[#4A4F55] hover:bg-[#EFECE4] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {NAV_SECTIONS.map((sec, idx) => {
                const isAct = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToId(sec.id)}
                    className={`text-left rounded-sm border p-3.5 transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      isAct
                        ? 'border-[#365E6D] bg-[#EAF1F3] text-[#181B1E]'
                        : 'border-[#DFD9CC] bg-[#FAF8F3] text-[#2C3035] hover:border-[#8C3B2B]/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#8C3B2B]">0{idx + 1}</span>
                        <span className="font-bold text-sm sm:text-base text-[#181B1E]">
                          {sec.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#555A60]">
                        {parseFormulaTokens(sec.subLabel)}
                      </p>
                    </div>
                    <span className="border border-[#D0C9B8] bg-white px-2 py-0.5 text-xs text-[#3E434A] shrink-0">
                      {sec.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DFD2] pt-3 text-xs text-[#6A6F77]">
              <span>当前所在章节：{currentNavObj.label}</span>
              <span>原典全文共三卷八十六节完整收录</span>
            </div>
          </div>
        </div>
      )}

      {/* 画作展卷放大灯箱 */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18191C]/88 p-4"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-w-4xl w-full flex flex-col items-center">
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="mb-3 inline-flex items-center gap-1.5 rounded-sm border border-[#D8D0C0] bg-[#FCFBF8] px-4 py-1.5 text-xs sm:text-sm font-bold text-[#181B1E] hover:bg-[#EFECE4] cursor-pointer"
            >
              <X className="h-4 w-4" /> 收起画卷
            </button>
            <div className="rounded-sm border border-[#D5CFC0] bg-[#F6F3EC] p-2.5 shadow-2xl">
              <img
                src={lightbox.src}
                alt={lightbox.alt}
                className="max-h-[78vh] w-auto object-contain"
              />
            </div>
            <div className="mt-3 text-sm text-[#F6F3EC]">{lightbox.alt}</div>
          </div>
        </div>
      )}

      {/* 正文主体 */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-7 sm:py-11">
        {/* 卷首总论 */}
        <section
          id="section-hero"
          className="rounded-sm border border-[#D5CFC0] border-t-[4px] border-t-[#8C3B2B] bg-[#FCFBF8] p-6 sm:p-10 shadow-sm"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 左侧：考据总论与三清定标 */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="border border-[#8C3B2B]/50 bg-[#8C3B2B]/8 px-2.5 py-0.5 font-bold text-[#8C3B2B]">
                  公理集合论 × 大基数谱系考据专刊
                </span>
                <span className="text-[#666B73]">
                  ZFC · Large Cardinals Hierarchy · 经疏合刻本
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#181B1E] leading-[1.3] tracking-wide">
                三清道场设定 · 数学量级与公理集合论深度交叉分析
              </h1>

              <p className="text-sm sm:text-base text-[#2B2F35] leading-[1.85]">
                本篇设定以极其克制平实的古典白话，将现代<strong>公理集合论（ZFC）与高阶大基数谱系（Kanamori《The Higher Infinite》；Jensen &amp; Kunen 1969）</strong>中的严格形式化公理、对角线构造、组合划分性质与二阶逻辑反射定理，逐一转译为太清<strong>自在天</strong>、上清<strong>禹余天</strong>、玉清<strong>清微天</strong>的道场规矩。经逐句交叉核验，全篇各层级的精确数学量级结论如下：
              </p>

              {/* 三清天核心定标总纲卡片 */}
              <div className="space-y-3.5 pt-1">
                {/* 自在天 */}
                <div
                  onClick={() => scrollToId('realm-zizaitian')}
                  className="group rounded-sm border border-[#D5CFC0] border-l-[3px] border-l-[#365E6D] bg-[#FAF8F3] p-4 hover:bg-[#F2F6F7] transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#1F3D4A]">
                      一、太清自在天 ＝ 弱紧基数（<M>Π<Sup>1</Sup><Sub>1</Sub></M>-不可描述基数）
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#365E6D]">
                      查阅卷一 <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#33373D] leading-[1.8]">
                    内部自低向高依次包含：考察队（可数无穷 <M>ℵ<Sub>0</Sub>, ω<Sup>2</Sup></M>）→ 金身罗汉「大无量」（连续统 <M>2<Sup>ℵ<Sub>0</Sub></Sup> = |ℝ| = ℶ<Sub>1</Sub></M>）→ 学生实践课后（<M>ℵ<Sub>ω</Sub></M> 至阿列夫不动点 <M>α = ℵ<Sub>α</Sub></M>「明王不动」）→ 大胖球老师（ZFC 替换叠高 + 幂集凝壳总极限）→ <strong>洞天（强不可达基数 <M>δ</M>，<M>V<Sub>δ</Sub> ⊨ ZFC</M>）</strong>。因任意「不跳步的路（闭无界集 Club <M>C</M>）」早晚踏上一座洞天，故洞天构成平稳集（<strong>马洛基数 Mahlo</strong>）；又因书生刻碑及碑角记号 <M>A ⊆ V<Sub>κ</Sub></M> 总被下方洞天以截断记号 <M>A ∩ V<Sub>α</Sub></M> 先一步立碑反射，严格锁定为 <strong><M>Π<Sup>1</Sup><Sub>1</Sub></M>-不可描述基数（即弱紧基数）</strong>。
                  </p>
                </div>

                {/* 禹余天 */}
                <div
                  onClick={() => scrollToId('realm-yuyutian')}
                  className="group rounded-sm border border-[#D5CFC0] border-l-[3px] border-l-[#8C3B2B] bg-[#FAF8F3] p-4 hover:bg-[#FCF5F2] transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#7A2E22]">
                      二、上清禹余天 ＝ 弱紧基数（<M>κ → (κ)<Sup>2</Sup><Sub>2</Sub></M> 万仙阵，且 <M>¬Subtle(κ)</M>）
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8C3B2B]">
                      查阅卷二 <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#33373D] leading-[1.8]">
                    通天「截字诀」破无漏甲 ＝ <strong>康托尔对角线法 <M>d(x) = 1 − f<Sub>x</Sub>(x)</M></strong>（截出满射外「遁去的一」）；「万仙阵」同门亲疏二染色必有等势同色阵 ＝ <strong>拉姆齐划分性质 <M>κ → (κ)<Sup>2</Sup><Sub>2</Sub></M></strong>（但同色集未必平稳，故有时堵不住闭无界路）。依 <strong>Erdős–Tarski / Hanf–Scott (1961) 等价定理</strong>，<M>κ → (κ)<Sup>2</Sup><Sub>2</Sub></M> 与 <M>Π<Sup>1</Sup><Sub>1</Sub></M>-不可描述性严格等价，直接印证「禹余天和自在天一样高，两处的高本是同一种高」。而「诛仙阵」在闭无界路上挂出任意两处互不相容的剑光（<M>S<Sub>β</Sub> ∩ α ≠ S<Sub>α</Sub></M>），由诛仙阵布满全天，故<strong>禹余天不是微妙基数（<M>κ ∉ Subtle</M>）</strong>。
                  </p>
                </div>

                {/* 清微天 */}
                <div
                  onClick={() => scrollToId('realm-qingweitian')}
                  className="group rounded-sm border border-[#D5CFC0] border-l-[3px] border-l-[#2E476B] bg-[#FAF8F3] p-4 hover:bg-[#F3F6FA] transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#1F3452]">
                      三、玉清清微天 ＝ 不可言说基数（Ineffable，内含微妙基数 Subtle）
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2E476B]">
                      查阅卷三 <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#33373D] leading-[1.8]">
                    各劫「劫书」构成 <M>κ</M>-列表 <M>⟨S<Sub>α</Sub> ⊆ α : α &lt; κ⟩</M>。(1) 不漏劫路上前后两劫必对得上（诛仙阵换路换刻法皆漏）＝ <strong>微妙基数（Subtle Cardinal，Jensen–Kunen 1969）</strong>；(2) 存在全局「全书 <M>S ⊆ κ</M>」使「应劫 <M>&#123;α &lt; κ : S ∩ α = S<Sub>α</Sub>&#125;</M>」构成平稳集（在劫难逃）＝ <strong>不可言说基数（Ineffable Cardinal）</strong>；(3) 因其具 <M>Π<Sup>1</Sup><Sub>2</Sub></M>-不可描述性，下方平稳分布着具足自在天弱紧性的<strong>黍米珠 <M>V<Sub>α</Sub></M></strong>（但最小 Ineffable 不向下反射 <M>Π<Sup>1</Sup><Sub>3</Sub></M> 全书性质，故「问珠子里有没有全书，出来的人答不上」）；(4)<strong>「仍在崖上，还照不见镜子」</strong>＝ 仍与可构造宇宙 <strong><M>V = L</M></strong> 相容（崖上），尚未越过 <M>κ(ω<Sub>1</Sub>)</M> / 拉姆齐基数 / <M>0<Sup>#</Sup></M> 之崖，亦未见照见整个宇宙的初等嵌入之镜 <strong><M>j : V → M</M></strong>（须至可测基数）。
                  </p>
                </div>
              </div>
            </div>

            {/* 右侧：宋画宣纸水墨淡设色总览立轴 */}
            <div className="lg:col-span-5 space-y-4">
              <figure
                onClick={() =>
                  setLightbox({
                    src: './images/hero-xuan-scroll.jpg',
                    alt: '《三清道场登真阶梯立轴》：下立入口残碑与浮岛洞天（自在天），中列山脊阵门（禹余天），上悬崖顶黍米珠与淡云篆（清微天）',
                  })
                }
                className="group rounded-sm border border-[#D4CEC0] bg-[#F2EEE4] p-3.5 cursor-pointer transition-colors hover:border-[#8C3B2B]/60"
              >
                <div className="overflow-hidden border border-[#DED8CA] bg-[#FAF8F3]">
                  <img
                    src="./images/hero-xuan-scroll.jpg"
                    alt="三清道场宣纸水墨淡设色立轴"
                    className="w-full h-[390px] sm:h-[460px] object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <figcaption className="mt-3 space-y-1 px-1">
                  <div className="flex items-center justify-between text-xs font-bold text-[#2C3035]">
                    <span>《三清道场层累图轴》（宣纸淡设色）</span>
                    <span className="inline-flex items-center gap-1 text-[#8C3B2B]">
                      <ZoomIn className="h-3.5 w-3.5" /> 点击展卷
                    </span>
                  </div>
                  <p className="text-xs text-[#5A5F66] leading-relaxed">
                    自下而上：山口无字残碑 → 云海浮岛洞天（强不可达基数） → 绝岭石门剑路（反微妙闭无界路） → 崖巅虚空黍米明珠（不可言说基数）。
                  </p>
                </figcaption>
              </figure>

              <div className="rounded-sm border border-[#DCD5C7] bg-[#F5F2EA] px-4 py-3 text-xs sm:text-sm text-[#3E434A] leading-relaxed">
                <strong className="text-[#181B1E]">体例说明：</strong>
                本刊完整收录原稿三卷全文（含总纲、自下而上九级、地方、人物、故事及诗偈，一字未删改），以「左经右疏」对照排印，并附六幅数理交互图版与结构框图。可通过右上角切换「经疏并读 / 仅读数理 / 仅读原文」。
              </div>
            </div>
          </div>
        </section>

        {/* 三清天三卷正典与交互推演图版 */}
        {REALMS_DATA.map((realm) => (
          <RealmCodexSection
            key={realm.id}
            realm={realm}
            viewMode={viewMode}
            onZoomImage={(src, alt) => setLightbox({ src, alt })}
          />
        ))}

        {/* 十一级大基数谱系、「仍在崖上，还照不见镜子」考辨与对勘总表 */}
        <CrossAnalysisSection />
      </main>

      {/* 页尾跋文 */}
      <footer className="border-t border-[#D8D0C0] bg-[#EFECE4] py-8 px-4 sm:px-8 text-center text-xs sm:text-sm text-[#555A60]">
        <div className="mx-auto max-w-4xl space-y-2">
          <div className="text-base font-bold text-[#1C1E21] tracking-wider">
            东南西北各无边，往去由来不问缘。旧事新史闲人赋，大罗无量自在天。
          </div>
          <p>
            《三清道场设定 · 公理集合论大基数谱系疏证》 · 原典全录精校本
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
