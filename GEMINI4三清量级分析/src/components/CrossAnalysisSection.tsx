import React, { useState } from 'react';
import { CARDINAL_SPECTRUM, CROSS_MAPPING_ITEMS } from '../data/crossAnalysisData';
import { M, Sup, Sub, parseFormulaTokens } from './MathFormula';

export const CrossAnalysisSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [selectedRealmFilter, setSelectedRealmFilter] = useState<string>('全部');

  const categories = ['全部', '宇宙层级', '路径与拓扑', '逻辑与反射', '组合与对角线', '序列与凝聚', '谱系边界'];
  const realms = ['全部', '自在天', '禹余天', '清微天', '跨天界'];

  const filteredItems = CROSS_MAPPING_ITEMS.filter((item) => {
    const matchCat = selectedCategory === '全部' || item.category === selectedCategory;
    const matchRealm = selectedRealmFilter === '全部' || item.realm === selectedRealmFilter;
    return matchCat && matchRealm;
  });

  return (
    <div className="space-y-12 my-12">
      {/* 专题一：全文十一级大基数谱系与逻辑复杂度分层总图 */}
      <section
        id="section-spectrum"
        className="rounded-sm border border-[#D5CFC0] bg-[#FCFBF8] p-6 sm:p-9 shadow-sm"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#DFD8C8] pb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-block border border-[#943024]/50 bg-[#943024]/8 px-2 py-0.5 text-xs font-bold text-[#943024]">
                总考一 · 量级谱系
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#181B1E]">
                公理集合论大基数谱系 · 全文十一级量级定标总表
              </h2>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[#555A60]">
              依一致性强度与基数大小自上而下排列（据 Kanamori《The Higher Infinite》及 Jensen &amp; Kunen 1969 核定）
            </p>
          </div>
        </div>

        {/* 图版六：三清天与大基数全谱结构关系示意框图（纯白底墨线，自适应字号 >= 13px） */}
        <div className="mt-6 rounded-sm border border-[#DCD5C7] bg-[#F6F3EC] p-4 sm:p-6">
          <div className="text-xs sm:text-sm font-bold text-[#2C3035] mb-4 flex flex-wrap items-center justify-between gap-2">
            <span>〔图版六 · 三清道场高低同构与崖镜边界结构图〕</span>
            <span className="text-xs font-normal text-[#666B73]">自下而上阅读：低阶无穷 → 三清大基数 → 崖外初等嵌入</span>
          </div>

          <div className="space-y-2.5 text-xs sm:text-sm">
            {/* 崖外镜界 */}
            <div className="rounded-sm border-2 border-dashed border-[#8C3B2B]/60 bg-[#FBF4F2] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-[#8C3B2B]">
                  ▲ 越过 V = L 之界（0#）· 照见整个宇宙的初等嵌入 j : V → M（可测基数）
                </strong>
                <span className="text-xs bg-white border border-[#DEC4BA] px-2 py-0.5 text-[#7A2E22]">
                  「仍在崖上，还照不见镜子」所指参照系
                </span>
              </div>
              <div className="mt-1.5 text-[#3A2B28] leading-relaxed">
                <M>ω<Sub>1</Sub></M>-埃尔德什基数 <M>κ(ω<Sub>1</Sub>)</M> / 拉姆齐基数 <M>κ → (κ)<Sup>&lt;ω</Sup><Sub>2</Sub></M> ⟹ 触发 <M>0<Sup>#</Sup></M>（脱离 <M>V = L</M> 之崖，产生 <M>L</M> 自身镜像 <M>j : L → L</M>） ⟶ <strong>可测基数（Measurable）</strong>产生全宇宙保真镜像 <M>j : V → M</M>（Scott 1961） ⟶ 直至 ZFC 顶端 Kunen 禁戒线 <M>¬∃j : V<Sub>λ+2</Sub> → V<Sub>λ+2</Sub></M>。
              </div>
            </div>

            <div className="text-center text-xs font-bold text-[#943024] py-0.5">
              ══════════════ 哥德尔可构造宇宙 V = L 相容性之崖（以下诸阶皆与 V = L 相容） ══════════════
            </div>

            {/* 第三重：玉清清微天 */}
            <div className="rounded-sm border-2 border-[#2E476B] bg-[#FDFCF9] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm sm:text-base text-[#1F3452]">
                  第三重顶界：玉清清微天 ＝ 不可言说基数（Ineffable Cardinal，Π<Sup>1</Sup><Sub>3</Sub> 性质，具 Π<Sup>1</Sup><Sub>2</Sub>-不可描述性）
                </strong>
                <span className="text-xs font-bold bg-[#EEF2F8] border border-[#C6D0DF] px-2 py-0.5 text-[#2E476B]">
                  元始讲全书 · 应劫平稳
                </span>
              </div>
              <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div className="rounded-sm border border-[#DCE2EC] bg-[#F5F7FA] p-2.5 text-[#262B33]">
                  <strong>内蕴微妙性（Subtle，Π<Sup>1</Sup><Sub>1</Sub>）：</strong>任意不漏劫路 <M>C</M> 上前后两劫必有 <M>S<Sub>β</Sub> ∩ α = S<Sub>α</Sub></M> 对得上，通天诛仙阵在此换路换刻法每一回皆漏。
                </div>
                <div className="rounded-sm border border-[#DCE2EC] bg-[#F5F7FA] p-2.5 text-[#262B33]">
                  <strong>平稳悬珠（Π<Sup>1</Sup><Sub>2</Sub> 向下反射）：</strong>下方平稳分布着<strong>黍米珠 <M>V<Sub>α</Sub></M></strong>（每颗皆具自在天弱紧性与劫书，但最小 Ineffable 下珠内无 Π<Sup>1</Sup><Sub>3</Sub> 全书）。
                </div>
              </div>
            </div>

            <div className="text-center text-xs text-[#5A5F66]">
              ↑ 清微天具备微妙性：任一闭无界路上的任何剑光序列都有相干对，诛仙阵在此布不严；禹余天被诛仙阵布满，故不是微妙基数 ↑
            </div>

            {/* 并列同高：自在天 ≡ 禹余天 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-sm border-2 border-[#365E6D] bg-[#FDFCF9] p-3.5">
                <div className="font-bold text-sm sm:text-base text-[#254754]">
                  太清自在天 ＝ Π<Sup>1</Sup><Sub>1</Sub>-不可描述基数
                </div>
                <p className="mt-1 text-[#33373D] leading-relaxed">
                  <strong>从碑上看：</strong>书生所刻 <M>Π<Sup>1</Sup><Sub>1</Sub></M> 语句与碑角记号 <M>A ⊆ V<Sub>κ</Sub></M>，总在下方洞天 <M>(V<Sub>α</Sub>, ∈, A ∩ V<Sub>α</Sub>)</M> 中先立同碑。内部洞天构成平稳集（马洛性）。
                </p>
              </div>

              <div className="rounded-sm border-2 border-[#8C3B2B] bg-[#FDFCF9] p-3.5">
                <div className="font-bold text-sm sm:text-base text-[#7A2E22]">
                  上清禹余天 ＝ 满足 κ → (κ)<Sup>2</Sup><Sub>2</Sub> 的弱紧基数
                </div>
                <p className="mt-1 text-[#33373D] leading-relaxed">
                  <strong>从万仙阵上看：</strong>同门二染色必有基数 <M>κ</M> 同色阵（但未必平稳，故有时堵不住闭无界路）；因 <M>κ ∉ Subtle</M>，诛仙阵可布满全天。
                </p>
              </div>
            </div>

            <div className="text-center text-xs font-bold text-[#365E6D]">
              ▲ Hanf–Scott &amp; Erdős–Tarski (1961) 等价定理：Π<Sup>1</Sup><Sub>1</Sub>-不可描述 ⟺ κ → (κ)<Sup>2</Sup><Sub>2</Sub>（「两处的高本是同一种高」） ▲
            </div>

            {/* 下辖层级 */}
            <div className="rounded-sm border border-[#D5CFC0] bg-[#FAF8F3] p-3 text-[#33373D]">
              <strong>自在天内部及下界阶梯：</strong>最小洞天 <M>δ<Sub>0</Sub></M>（最小强不可达基数，<M>V<Sub>δ<Sub>0</Sub></Sub> ⊨ ZFC</M>） ＞ 大胖球（ZFC 替换叠高 + 幂集凝壳总极限） ＞ 学生「明王不动」（<M>ℵ<Sub>ω</Sub></M> 至不动点 <M>α = ℵ<Sub>α</Sub></M>） ＞ 金身罗汉「大无量」（连续统 <M>2<Sup>ℵ<Sub>0</Sub></Sup> = |ℝ|</M>） ＞ 考察队（可数无穷 <M>ℵ<Sub>0</Sub>, ω<Sup>2</Sup></M>） ＞ 误入来客（<M>n &lt; ω</M>）。
            </div>
          </div>
        </div>

        {/* 十一级谱系详表 */}
        <div className="mt-7 space-y-3">
          {[...CARDINAL_SPECTRUM].reverse().map((node) => {
            const isBeyondCliff = !node.inL;
            const isQingwei = node.realm === '清微天';
            const isZizai = node.realm === '自在天';

            return (
              <div
                key={node.id}
                className={`rounded-sm border p-4 sm:p-5 ${
                  isBeyondCliff
                    ? 'border-[#8C3B2B]/50 bg-[#FBF5F3]'
                    : isQingwei
                    ? 'border-[#2E476B]/45 bg-[#F6F8FB]'
                    : isZizai
                    ? 'border-[#365E6D]/40 bg-[#F6F9FA]'
                    : 'border-[#DFD9CC] bg-[#FAF8F3]'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-4 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-[#B8B0A0] bg-white px-2 py-0.5 text-xs font-bold text-[#2C3035]">
                        第 {node.rank} 阶
                      </span>
                      <span className="text-xs font-bold text-[#7A2E22]">
                        〔{node.realm}〕
                      </span>
                      <span className="text-xs text-[#555A60]">
                        {parseFormulaTokens(node.secondOrderComplexity)}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#181B1E] pt-0.5">
                      {node.mathName}
                    </h3>
                    <div className="text-xs text-[#6A6F77]">{node.enName}</div>
                  </div>

                  <div className="lg:col-span-4 rounded-sm border border-[#E2DDD0] bg-white p-3 space-y-1">
                    <div className="text-xs font-bold text-[#365E6D]">
                      设定对应：{node.storyEntity}
                    </div>
                    <div className="text-xs sm:text-sm text-[#181B1E] math-serif break-words">
                      {parseFormulaTokens(node.symbol)}
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-1.5 text-xs sm:text-sm">
                    <div className="text-[#26292E] leading-relaxed">
                      <strong>数理定义：</strong>
                      {parseFormulaTokens(node.definingProperty)}
                    </div>
                    <div className="text-xs text-[#5A5F66] leading-relaxed">
                      原典依据：{node.storyEvidence}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 深度考辨：「仍在崖上，还照不见镜子」 */}
        <div
          id="section-cliff-mirror"
          className="mt-8 rounded-sm border border-[#C9C1B0] bg-[#F5F2EA] p-5 sm:p-7"
        >
          <div className="border-b border-[#DCD5C6] pb-3.5">
            <span className="inline-block border border-[#943024]/50 bg-white px-2 py-0.5 text-xs font-bold text-[#943024] mb-2">
              总考二 · 边界辨析
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#181B1E]">
              「仍在崖上，还照不见镜子」的多源数理考辨
            </h3>
          </div>

          <p className="mt-4 text-sm sm:text-base text-[#22252A] leading-[1.85]">
            《清微天》卷首方位识语写道：<strong>「方位：高处，比自在天、禹余天还高，仍在崖上，还照不见镜子」</strong>。结合现代大基数理论（Kanamori 2003；Scott 1961；Kunen 1971），这一判词为整个三清道场划定了精确的上界坐标：
          </p>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-sm border border-[#D8D0C0] bg-[#FDFCF9] p-5 space-y-2.5">
              <h4 className="text-base sm:text-lg font-bold text-[#1F3452]">
                一、「仍在崖上」：可构造宇宙 <M>V = L</M> 之崖（兼参 ZFC 选择公理顶崖）
              </h4>
              <div className="rounded-sm border border-[#E5DFD2] bg-[#F6F3EC] px-3 py-1.5 text-xs sm:text-sm math-serif text-[#1A1D20]">
                Inacc &lt; Mahlo &lt; Weakly Compact &lt; Subtle &lt; Ineffable &lt; κ(ω) ⊆ Con(V = L)
              </div>
              <p className="text-xs sm:text-sm text-[#33373D] leading-[1.8]">
                1. <strong><M>V = L</M> 小大基数分界（主解）：</strong>在标准大基数谱系中，强不可达基数、马洛基数、弱紧基数（自在天、禹余天）、微妙基数、以及<strong>不可言说基数（清微天）</strong>，经 Jensen &amp; Kunen (1969) 证明，全部对哥德尔可构造宇宙 <M>L</M> 向下绝对（与 <M>V = L</M> 相容）；甚至可数指标埃尔德什基数 <M>κ(α)</M>（<M>α &lt; ω<Sub>1</Sub></M>，含 <M>κ(ω)</M>，Silver 1970）亦仍在 <M>V = L</M> 崖上。直至抵达 <strong><M>ω<Sub>1</Sub></M>-埃尔德什基数 <M>κ(ω<Sub>1</Sub>)</M></strong> 与<strong>拉姆齐基数（<M>κ → (κ)<Sup>&lt;ω</Sup><Sub>2</Sub></M>）</strong>，方才导出 <strong><M>0<Sup>#</Sup></M>（Zero Sharp）</strong> 存在，彻底证伪 <M>V = L</M>。
              </p>
              <p className="text-xs sm:text-sm text-[#4E535A] leading-[1.8]">
                2. <strong>审慎附识（若作者后续设定另有更高章回）：</strong>若作者将整个 ZFC 公理体系视作山崖（以 Kunen 1971 不相容性定理 <M>¬∃j : V<Sub>λ+2</Sub> → V<Sub>λ+2</Sub></M> 为弃选坠崖之巅），则清微天作为不可言说基数，无论在 <M>V=L</M> 分界还是 ZFC 分界下，皆确凿处于「崖上」无疑。
              </p>
            </div>

            <div className="rounded-sm border border-[#D8D0C0] bg-[#FDFCF9] p-5 space-y-2.5">
              <h4 className="text-base sm:text-lg font-bold text-[#8C3B2B]">
                二、「还照不见镜子」：全宇宙非平凡初等嵌入 <M>j : V → M</M> 之镜
              </h4>
              <div className="rounded-sm border border-[#E5DFD2] bg-[#F6F3EC] px-3 py-1.5 text-xs sm:text-sm math-serif text-[#1A1D20]">
                0<Sup>#</Sup> ⟺ ∃j : L → L ； Measurable ⟺ ∃j : V → M (crit(j) = μ)
              </div>
              <p className="text-xs sm:text-sm text-[#33373D] leading-[1.8]">
                1. <strong>为何三清天尚无「镜子」？</strong>自在天的「碑」只是单个 <M>Π<Sup>1</Sup><Sub>1</Sub></M> 语句的局部反射，清微天的「全书」只是 <M>κ</M>-列表的平稳子集凝聚；两者都无法将<strong>整个宇宙原封不动映照出一座真值完全等价的镜像宇宙</strong>。
              </p>
              <p className="text-xs sm:text-sm text-[#33373D] leading-[1.8]">
                2. <strong>「崖」与「镜」是两道门槛，不是同一条线：</strong>由 Kunen 定理，越过 <M>V = L</M> 之界（<M>0<Sup>#</Sup></M> 存在）<strong>充要等价于</strong>出现从可构造宇宙到自身的非平凡<strong>初等嵌入（Elementary Embedding）<M>j : L → L</M></strong>；再往上抵达<strong>可测基数（Measurable Cardinal，Scott 1961）</strong>乃至超紧、巨大基数时，通过 <M>κ</M>-完备超滤子超幂构造，诞生从全宇宙 <M>V</M> 到传递内模型 <M>M</M> 的非平凡初等嵌入 <strong><M>j : V → M</M></strong>（满足 <M>∀φ [V ⊨ φ(x) ⟺ M ⊨ φ(j(x))]</M>）——内模型 <M>M</M> 正是映照整个集合宇宙 <M>V</M> 的保真巨镜（而终极自映射 <M>j : V → V</M> 则为超越 ZFC 的 Reinhardt 基数）。0# 之后所照见的是 L 的镜像；照见整个宇宙 V 的镜子 <M>j : V → M</M> 须待可测基数。清微天只是不可言说基数，两道门槛皆未越过，故「仍在崖上，还照不见镜子」。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 专题二：全篇核心意象 × 公理集合论交叉对勘总表 */}
      <section
        id="section-matrix"
        className="rounded-sm border border-[#D5CFC0] bg-[#FCFBF8] p-6 sm:p-9 shadow-sm"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#DFD8C8] pb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-block border border-[#365E6D]/50 bg-[#365E6D]/10 px-2 py-0.5 text-xs font-bold text-[#365E6D]">
                总考三 · 逐项对勘
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#181B1E]">
                核心设定意象 × 公理集合论形式化对勘总表
              </h2>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#555A60]">
              共 {CROSS_MAPPING_ITEMS.length} 组跨卷核心同构关系，可按数学分支或道场检索
            </p>
          </div>
          <span className="text-xs text-[#6A6F77]">
            当前列出 {filteredItems.length} / {CROSS_MAPPING_ITEMS.length} 项
          </span>
        </div>

        {/* 检索筛选栏 */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-[#555A60] mr-1">数学分支：</span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-sm px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'border-[#1C1E21] bg-[#1C1E21] text-white font-bold'
                    : 'border-[#D8D0C0] bg-[#FAF8F3] text-[#33373D] hover:bg-[#EFECE4]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-[#555A60] mr-1">所属天界：</span>
            {realms.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRealmFilter(r)}
                className={`rounded-sm px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                  selectedRealmFilter === r
                    ? 'border-[#365E6D] bg-[#365E6D] text-white font-bold'
                    : 'border-[#D8D0C0] bg-[#FAF8F3] text-[#33373D] hover:bg-[#EFECE4]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* 对勘条目 */}
        <div className="mt-4 space-y-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="rounded-sm border border-[#DCD5C7] bg-[#FAF8F3]/75 p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DFD2] pb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-[#C9C1B0] bg-white px-2 py-0.5 text-xs font-bold text-[#2C3035]">
                    {item.realm}
                  </span>
                  <span className="text-xs text-[#6A6F77]">〔{item.category}〕</span>
                  <h3 className="text-base sm:text-lg font-bold text-[#181B1E]">
                    {item.storyTerm}
                  </h3>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#8C3B2B]">
                  对应概念：{parseFormulaTokens(item.mathTerm)}
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 space-y-2">
                  <blockquote className="border-l-2 border-[#943024]/50 pl-3 text-xs sm:text-sm text-[#2C3035] leading-relaxed">
                    「{item.originalQuote}」
                  </blockquote>
                  <div className="rounded-sm border border-[#E2DDD0] bg-[#FDFCF9] p-2.5 text-xs sm:text-sm text-[#1A1D20] math-serif break-words">
                    {parseFormulaTokens(item.formalExpression)}
                  </div>
                </div>

                <div className="lg:col-span-7 lg:border-l lg:border-[#E5DFD2] lg:pl-6">
                  <p className="text-xs sm:text-sm text-[#2B2F35] leading-[1.85]">
                    {parseFormulaTokens(item.proofAndDeduction)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 专题三：参考文献与道藏典籍核查出处 */}
      <section
        id="section-references"
        className="rounded-sm border border-[#D5CFC0] bg-[#FAF8F3] p-6 sm:p-8"
      >
        <h2 className="text-lg sm:text-xl font-bold text-[#181B1E] border-b border-[#DFD8C8] pb-3">
          公理集合论文献与道藏原典核实出处
        </h2>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm text-[#33373D]">
          <div className="space-y-2">
            <h3 className="font-bold text-[#1F3452]">一、公理集合论与大基数核心文献</h3>
            <ul className="space-y-1.5 list-disc pl-5 leading-relaxed">
              <li>
                <strong>Georg Cantor (1891):</strong> <em>Über eine elementare Frage der Mannigfaltigkeitslehre</em> — 康托尔对角线法与幂集定理 <M>|X| &lt; 2<Sup>|X|</Sup></M>（对应通天「截字诀」破漏道人无漏甲）。
              </li>
              <li>
                <strong>Paul Mahlo (1911):</strong> 马洛基数（强不可达基数构成平稳集，对应自在天「一路不跳步早晚踏上一座洞天」）。
              </li>
              <li>
                <strong>Paul Erdős &amp; Alfred Tarski (1961) / William Hanf &amp; Dana Scott (1961):</strong> 弱紧基数等价定理 <M>κ → (κ)<Sup>2</Sup><Sub>2</Sub> ⟺ Π<Sup>1</Sup><Sub>1</Sub></M>-不可描述性（对应自在天之碑与禹余天万仙阵同高），以及可测基数与 <M>V = L</M> 不相容定理（Scott 1961）。
              </li>
              <li>
                <strong>Ronald B. Jensen &amp; Kenneth Kunen (1969):</strong> <em>Some Combinatorial Properties of L and V</em> — 定义微妙基数（Subtle）、几乎不可言说基数（Almost Ineffable）与不可言说基数（Ineffable），确立其在 <M>L</M> 中的向下绝对性及 <M>Π<Sup>1</Sup><Sub>2</Sub></M> 平稳反射性质（对应清微天劫书、破诛仙阵、全书应劫与黍米珠）。
              </li>
              <li>
                <strong>Jack Silver (1970) &amp; Kenneth Kunen (1971):</strong> 确立 <M>κ(ω<Sub>1</Sub>)</M> / 拉姆齐基数导出 <M>0<Sup>#</Sup></M>（等价于 <M>j : L → L</M>）及 ZFC 下 <M>¬∃j : V<Sub>λ+2</Sub> → V<Sub>λ+2</Sub></M>；参见 <strong>Akihiro Kanamori (2003)</strong> <em>The Higher Infinite</em> 与 <strong>Thomas Jech (2003)</strong> <em>Set Theory</em>。
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-[#7A2E22]">二、道藏经典与传统名相考据</h3>
            <ul className="space-y-1.5 list-disc pl-5 leading-relaxed">
              <li>
                <strong>三清三天体系：</strong>《云笈七签·道教三洞宗元》及《洞玄灵宝自然九天生神章经》载玉清境清微天、上清境禹余天、太清境大赤天；设定以「大罗无量自在天」名太清道场。
              </li>
              <li>
                <strong>《周易·系辞上》：</strong>「大衍之数五十，其用四十有九。」设定化用「遁去的一」指代映射 <M>Φ : X → P(X)</M> 之外的对角线子集。
              </li>
              <li>
                <strong>《灵宝无量度人上品妙经》：</strong>「元始天尊初降清微，示现珠瑞，纳无鞅众，天真大神，上圣高尊，妙行真人，俱入珠中。」设定以黍米宝珠对应 <M>V<Sub>κ</Sub></M> 内平稳分布的弱紧/微妙大基数传递子模型 <M>V<Sub>α</Sub></M>。
              </li>
              <li>
                <strong>灵宝先天四劫：</strong>「龙汉、延康、赤明、开皇」依次映射有限序数 <M>0, 1, 2, 3</M>，故赤明劫（<M>α = 2</M>）劫书恰为二字，开皇劫（<M>α = 3</M>）劫书恰为三字。
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
