import React, { useState } from 'react';
import { M, Sub, Sup, renderMathText, parseFormulaTokens } from './MathFormula';
import { RefreshCw } from 'lucide-react';

/**
 * 图版二：自在天 · 书生刻碑与 Π^1_1 逻辑反射及碑角记号截断图解
 */
export const SteleReflectionSandbox: React.FC = () => {
  const [selectedFormulaIdx, setSelectedFormulaIdx] = useState<number>(2);
  const [markLength, setMarkLength] = useState<number>(84);

  const inscriptions = [
    {
      level: '第一刻 · 一阶无界句 (Π_2)',
      text: '「此天之内，四方无界，任取一处皆有更高一处。」',
      reflectsAt: [0, 1, 2, 3],
      explanation:
        '书生初刻时仅写下一阶集合论无界命题。由于最小洞天 δ_0 已是 ZFC 自然模型（V_{δ_0} ⊨ ZFC），一阶命题在 δ_0 中直接成立：一进最小洞天迎门便是同一块碑，碑身缩为 V_{δ_0}（「小一圈」），碑角记号 A 截断为 A ∩ V_{δ_0}（「短了一截」）。',
    },
    {
      level: '第二刻 · 叠高与凝壳不可达句 (Π^1_1 初阶)',
      text: '「此天之内，纵使一层层往上叠、凝一切可能为外壳，亦摸不到边。」',
      reflectsAt: [0, 1, 2, 3],
      explanation:
        '试图以「强不可达性（正规 + 强极限）」界定道场。然而每一座洞天本身都是强不可达基数，内部同样对叠高与幂集封闭，因此所有洞天门口依然先立着这块碑。',
    },
    {
      level: '第三刻 · 二阶踏洞天句 (Π^1_1 马洛句)',
      text: '「此天之内浮有洞天，且凡一路不跳步往上走，早晚必踏上一座洞天。」',
      reflectsAt: [1, 2, 3],
      explanation:
        '书生改刻二阶 Π^1_1 马洛性质（∀Club C ∃δ ∈ C, V_δ ⊨ ZFC）。这一次最小洞天 δ_0 内确无更小洞天（δ_0 处无此碑）；但因自在天是 Π^1_1-不可描述基数，过些年更高处的马洛洞天 δ_M < κ 请书生做客，门口照旧立着同一块碑，且满足它的洞天仍有平稳多座（「还不止一座」）。',
    },
    {
      level: '对照界 · 二阶 Π^1_2 句（超越表层单碑刻画上限）',
      text: '「对天内一切亲疏二染色，皆存在与全天等势的同色万仙阵。」',
      reflectsAt: [],
      explanation:
        '数理边界核验：「弱紧性本身（[[MATH:κ → (κ)^2_2]]）」在 [[MATH:V_κ]] 上是一个 [[MATH:Π^1_2]] 句子（[[MATH:∀c ∃H …]]），需量化 [[MATH:P(V_κ)]] 的全局存在性，书生在 [[MATH:V_κ]] 表层仅凭单块碑与记号 [[MATH:A ⊆ V_κ]] 刻不出 [[MATH:Π^1_2]] 全局量词。而到了卷三清微天（不可言说基数，具备 [[MATH:Π^1_2]]-不可描述性），连 [[MATH:Π^1_2]] 性质也会被向下反射，于是整座自在天在清微天里化作一颗颗「黍米珠」！',
    },
  ];

  const caverns = [
    {
      id: 0,
      name: '最小的洞天',
      sub: '0',
      desc: '第一级台阶 · 最小强不可达基数',
      scale: '论域最小 · 碑字最清楚',
      markRatio: 0.32,
    },
    {
      id: 1,
      name: '马洛洞天',
      sub: 'M',
      desc: '内含平稳群洞天 · 马洛基数',
      scale: '碑小两圈 · 字迹分明',
      markRatio: 0.52,
    },
    {
      id: 2,
      name: '超马洛洞天',
      sub: 'ξ',
      desc: '高阶马洛不动点洞天',
      scale: '碑小一圈 · 参数渐长',
      markRatio: 0.72,
    },
    {
      id: 3,
      name: '高阶反射洞天',
      sub: 'η',
      desc: '高阶二阶反射点',
      scale: '逼近母碑尺度',
      markRatio: 0.86,
    },
  ];

  const current = inscriptions[selectedFormulaIdx];

  return (
    <div className="my-8 rounded-sm border border-[#D8D0C0] bg-[#FAF8F3] p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DED7C8] pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block border border-[#365E6D]/50 bg-[#365E6D]/10 px-2 py-0.5 text-xs font-bold text-[#365E6D]">
              图版二 · 逻辑反射推演
            </span>
            <h4 className="text-base sm:text-lg font-bold text-[#1C1E21]">
              书生刻碑 · <M>Π<Sup>1</Sup><Sub>1</Sub></M>-不可描述性与「碑角记号截断」图解
            </h4>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#555A60]">
            切换不同逻辑复杂度的碑文 <M>φ</M> 与碑角记号 <M>A ⊆ V<Sub>κ</Sub></M>，检视其在下方洞天 <M>V<Sub>δ</Sub></M> 中的反射情况
          </p>
        </div>
        <span className="text-xs text-[#6A6F77]">Hanf &amp; Scott (1961) 不可描述基数定理</span>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 左栏：选择刻碑句式 */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="text-xs font-bold text-[#365E6D]">
            一、选择书生拟刻的语句阶数
          </div>
          <div className="space-y-2">
            {inscriptions.map((item, idx) => {
              const active = idx === selectedFormulaIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedFormulaIdx(idx)}
                  className={`w-full text-left rounded-sm border p-3 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#365E6D] bg-[#EAF1F3] text-[#181B1E]'
                      : 'border-[#DFD9CC] bg-[#FDFCF9] text-[#33373D] hover:border-[#365E6D]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#254450]">
                      {idx === 3 ? (
                        <span>
                          对照界 · 二阶 <M>Π<Sup>1</Sup><Sub>2</Sub></M> 句（超越单碑上限）
                        </span>
                      ) : (
                        item.level
                      )}
                    </span>
                    <span className="text-xs text-[#6A6F77]">
                      {item.reflectsAt.length > 0
                        ? `${item.reflectsAt.length} 阶洞天立碑`
                        : '最小弱紧不反射'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-[#2B2F35] leading-snug">
                    {idx === 3 ? (
                      <span>
                        「对天内一切亲疏二染色，皆存在与全天等势的同色万仙阵（<M>κ → (κ)<Sup>2</Sup><Sub>2</Sub></M>）。」
                      </span>
                    ) : (
                      item.text
                    )}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <label className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#365E6D]">
              <span>二、调节碑角记号跨度（二阶参数 <M>A ⊆ V<Sub>κ</Sub></M>）</span>
              <span className="text-[#1C1E21]">{markLength}%</span>
            </label>
            <input
              type="range"
              min={40}
              max={100}
              value={markLength}
              onChange={(e) => setMarkLength(Number(e.target.value))}
              className="mt-1.5 w-full accent-[#365E6D] cursor-pointer"
            />
          </div>
        </div>

        {/* 右栏：母碑与洞天反射对比 */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-sm border border-[#D5CFC0] bg-[#FDFCF9] p-4 sm:p-5">
          {/* 自在天母碑 */}
          <div className="rounded-sm border border-[#365E6D]/45 bg-[#F2F6F7] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-[#203B46]">
                〔道场母碑 · 自在天表层〕论域结构：<M>(V<Sub>κ</Sub>, ∈, A)</M>
              </span>
              <span className="text-xs font-bold text-[#365E6D]">
                母碑满足 <M>(V<Sub>κ</Sub>, ∈, A) ⊨ φ</M>
              </span>
            </div>
            <div className="mt-2 rounded-sm border border-[#D5E0E4] bg-white px-3 py-2 text-xs sm:text-sm text-[#1C1E21]">
              {selectedFormulaIdx === 3 ? (
                <span>
                  「对天内一切亲疏二染色，皆存在与全天等势的同色万仙阵（<M>κ → (κ)<Sup>2</Sup><Sub>2</Sub></M>）。」
                </span>
              ) : (
                current.text
              )}
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-xs text-[#4A4F55] shrink-0">碑角记号 <M>A</M>：</span>
              <div className="h-2 flex-1 rounded-sm bg-[#E2E7E9] overflow-hidden">
                <div
                  className="h-full bg-[#365E6D] transition-all duration-200"
                  style={{ width: `${markLength}%` }}
                />
              </div>
              <span className="text-xs text-[#365E6D] shrink-0">全长 ({markLength}%)</span>
            </div>
          </div>

          <div className="my-2.5 text-center text-xs text-[#5A5F66]">
            ↓ 向下反射检验：论域缩为 <M>V<Sub>δ</Sub></M>（碑小一圈），碑角记号截断为 <M>A ∩ V<Sub>δ</Sub></M>（短了一截） ↓
          </div>

          {/* 四阶洞天卡片 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {caverns.map((cav) => {
              const isReflected = current.reflectsAt.includes(cav.id);
              const truncatedWidth = Math.round(markLength * cav.markRatio);
              return (
                <div
                  key={cav.id}
                  className={`rounded-sm border p-3 transition-colors ${
                    isReflected
                      ? 'border-[#365E6D]/50 bg-[#F7FAFB]'
                      : 'border-[#E5E0D4] bg-[#F5F2EB] opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs sm:text-sm font-bold text-[#1C1E21]">
                      {cav.name} <M>V<Sub>δ<Sub>{cav.sub}</Sub></Sub></M>
                    </span>
                    {isReflected ? (
                      <span className="border border-[#365E6D]/40 bg-[#E6EFF2] px-1.5 py-0.5 text-xs font-bold text-[#254754]">
                        先立此碑
                      </span>
                    ) : (
                      <span className="border border-[#C9BFB0] bg-[#ECE7DC] px-1.5 py-0.5 text-xs text-[#666B73]">
                        未立此碑
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-[#5A5F66]">
                    {cav.id === 3 ? (
                      <span>高阶 <M>Π<Sup>1</Sup><Sub>1</Sub></M> 反射点 (<M>η &lt; κ</M>)</span>
                    ) : (
                      cav.desc
                    )}
                  </div>
                  {isReflected ? (
                    <>
                      <div className="mt-1.5 text-xs text-[#2C4E5B] bg-white border border-[#DCE5E8] px-2 py-1">
                        {cav.scale}
                      </div>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="text-xs text-[#5A5F66] shrink-0">
                          截断记号 <M>A ∩ V<Sub>δ</Sub></M>：
                        </span>
                        <div className="h-1.5 flex-1 bg-[#E2E7E9] overflow-hidden">
                          <div
                            className="h-full bg-[#8C3B2B]"
                            style={{ width: `${truncatedWidth}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#8C3B2B]">{truncatedWidth}%</span>
                      </div>
                    </>
                  ) : (
                    <div className="mt-2 text-xs text-[#665C58] bg-[#F2EDE4] px-2 py-1">
                      该洞天不满足此高阶语句，须往更高层级方能反射。
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-3 rounded-sm border border-[#DED6C6] bg-[#F5F1E7] p-3 text-xs sm:text-sm text-[#26292E] leading-relaxed">
            <strong className="text-[#943024]">〔推演结论〕</strong>
            {renderMathText(current.explanation)}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 图版三：禹余天 · 通天「截」字诀破漏道人「无漏甲」康托尔对角线表
 */
export const CantorDiagonalSandbox: React.FC = () => {
  const [matrix, setMatrix] = useState<number[][]>([
    [1, 0, 1, 1, 0, 1],
    [0, 1, 1, 0, 1, 0],
    [1, 1, 0, 0, 1, 1],
    [0, 0, 1, 1, 0, 0],
    [1, 0, 0, 1, 1, 1],
    [0, 1, 1, 0, 0, 0],
  ]);

  const toggleCell = (r: number, c: number) => {
    setMatrix((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((val, ci) => (ci === c ? 1 - val : val)) : row))
    );
  };

  const randomizeArmor = () => {
    setMatrix(
      Array.from({ length: 6 }, () =>
        Array.from({ length: 6 }, () => (Math.random() > 0.5 ? 1 : 0))
      )
    );
  };

  const diagonalStrike = matrix.map((row, idx) => 1 - row[idx]);

  return (
    <div className="my-8 rounded-sm border border-[#D8D0C0] bg-[#FAF8F3] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DED7C8] pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block border border-[#8C3B2B]/50 bg-[#8C3B2B]/10 px-2 py-0.5 text-xs font-bold text-[#8C3B2B]">
              图版三 · 康托尔对角线法
            </span>
            <h4 className="text-base sm:text-lg font-bold text-[#1C1E21]">
              通天「截」字诀 · 对角线取反 <M>d(x<Sub>i</Sub>) = 1 − f<Sub>i</Sub>(x<Sub>i</Sub>)</M> 破「无漏甲」
            </h4>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#555A60]">
            点击表中任一格修改漏道人甲片所认的「打(1) / 不打(0)」招式，观察右侧通天如何实时截出队伍外的「遁去的一」
          </p>
        </div>
        <button
          type="button"
          onClick={randomizeArmor}
          className="inline-flex items-center gap-1.5 rounded-sm border border-[#8C3B2B]/50 bg-[#FDFCF9] px-3 py-1.5 text-xs sm:text-sm font-bold text-[#8C3B2B] hover:bg-[#F7EFEA] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> 随机重排甲片
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 左侧 6x6 矩阵 */}
        <div className="lg:col-span-8 rounded-sm border border-[#D5CFC0] bg-[#FDFCF9] p-3.5 sm:p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#555A60]">
            <span>
              漏道人的双射配号 <M>x<Sub>i</Sub> ↦ f<Sub>i</Sub></M>（点击格子翻转；1＝打，0＝不打）：
            </span>
            <span className="font-bold text-[#943024]">
              朱框格 ＝ 对角位点 (第 i 片甲, 第 i 处)
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs sm:text-sm">
            <div className="rounded-sm bg-[#EFECE4] p-1 font-bold text-[#4A4F55] flex items-center justify-center text-xs">
              甲／处
            </div>
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div
                key={num}
                className="rounded-sm bg-[#EFECE4] p-1 font-bold text-[#2C3035] flex items-center justify-center text-xs"
              >
                {num}
              </div>
            ))}

            {matrix.map((row, rIdx) => (
              <React.Fragment key={rIdx}>
                <div className="rounded-sm bg-[#F5F2EA] p-1 font-bold text-[#2C3035] flex items-center justify-center text-xs">
                  {rIdx + 1}
                </div>
                {row.map((val, cIdx) => {
                  const isDiag = rIdx === cIdx;
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => toggleCell(rIdx, cIdx)}
                      className={`rounded-sm py-2 px-1 text-xs sm:text-sm transition-colors cursor-pointer ${
                        isDiag
                          ? 'border-2 border-[#943024] bg-[#FBF0ED] font-bold text-[#943024]'
                          : val === 1
                          ? 'border border-[#D5CFC0] bg-[#F6F8F8] font-medium text-[#1E2022] hover:bg-[#EAE6DC]'
                          : 'border border-[#E5E0D4] bg-[#FAF8F4] text-[#6E737B] hover:bg-[#EAE6DC]'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* 右侧：通天截出的对角招式 */}
        <div className="lg:col-span-4 rounded-sm border border-[#DEC4BA] bg-[#FCF7F5] p-4 space-y-3">
          <div className="text-sm sm:text-base font-bold text-[#8C3B2B]">
            通天截出的招式 <M>d ∈ &#123;0, 1&#125;<Sup>X</Sup> ∖ ran(Φ)</M>
          </div>
          <p className="text-xs text-[#4E535A] leading-relaxed">
            「和点在第一处的那一件，差在第一处；和点在第二处的那一件，差在第二处；和哪一件都差上一处。」
          </p>

          <div className="space-y-1.5">
            {diagonalStrike.map((val, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-sm border border-[#E5CFC7] bg-white px-2.5 py-1.5 text-xs"
              >
                <span className="text-[#33373D]">第 {idx + 1} 处（对第 {idx + 1} 片）：</span>
                <span className="font-bold text-[#943024]">
                  甲 {matrix[idx][idx]} → 截 {val}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-sm border border-[#DEC4BA] bg-[#F7ECE8] p-2.5 text-xs text-[#3A2520] leading-relaxed">
            <strong>康托尔定理结论：</strong>无论左侧如何调整，招式 <M>d</M> 与第 <M>k</M> 片甲必在第 <M>k</M> 处相反（<M>d(x<Sub>k</Sub>) ≠ f<Sub>k</Sub>(x<Sub>k</Sub>)</M>），无漏甲必破一口。
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 图版四：禹余天 · 万仙阵 κ → (κ)^2_2 同色团与「非平稳子集避开闭无界路」对照图
 */
export const RamseyWanxianSandbox: React.FC = () => {
  const [mode, setMode] = useState<'kin' | 'feud' | 'club'>('kin');

  // 展示序数轴 1..8 上万仙阵成员与一条闭无界路 C 落脚处的交错排布
  const ordinals = [
    { idx: 1, sub: '1', inKin: true, inFeud: false, inClub: false },
    { idx: 2, sub: '2', inKin: false, inFeud: true, inClub: true },
    { idx: 3, sub: '3', inKin: true, inFeud: false, inClub: false },
    { idx: 4, sub: 'ω', inKin: false, inFeud: false, inClub: true },
    { idx: 5, sub: 'ω+1', inKin: true, inFeud: false, inClub: false },
    { idx: 6, sub: 'ω+2', inKin: false, inFeud: true, inClub: true },
    { idx: 7, sub: 'ω·2+1', inKin: true, inFeud: false, inClub: false },
    { idx: 8, sub: 'ω·2', inKin: false, inFeud: true, inClub: true },
  ];

  return (
    <div className="my-8 rounded-sm border border-[#D8D0C0] bg-[#FAF8F3] p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DED7C8] pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block border border-[#7C4728]/50 bg-[#7C4728]/10 px-2 py-0.5 text-xs font-bold text-[#7C4728]">
              图版四 · 拉姆齐划分与平稳性辨析
            </span>
            <h4 className="text-base sm:text-lg font-bold text-[#1C1E21]">
              万仙阵 <M>κ → (κ)<Sup>2</Sup><Sub>2</Sub></M> 与「有时沿不留缺口的路走一趟，一个人也碰不上」
            </h4>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#555A60]">
            辨析「基数为 <M>κ</M> 的无界同色集（弱紧基数）」与「平稳同色集（不可言说基数）」在闭无界路 <M>C</M> 上的本质差异
          </p>
        </div>
        <span className="text-xs text-[#6A6F77]">Erdős &amp; Tarski (1961)</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('kin')}
          className={`rounded-sm px-3.5 py-1.5 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            mode === 'kin'
              ? 'border-[#365E6D] bg-[#365E6D] text-white'
              : 'border-[#CFC8B8] bg-[#FDFCF9] text-[#33373D] hover:bg-[#EFECE4]'
          }`}
        >
          一、两两相亲万仙阵 H<Sub>1</Sub>（|H<Sub>1</Sub>| = κ，后继位无界分布）
        </button>
        <button
          type="button"
          onClick={() => setMode('feud')}
          className={`rounded-sm px-3.5 py-1.5 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            mode === 'feud'
              ? 'border-[#8C3B2B] bg-[#8C3B2B] text-white'
              : 'border-[#CFC8B8] bg-[#FDFCF9] text-[#33373D] hover:bg-[#EFECE4]'
          }`}
        >
          二、两两相忌万仙阵 H<Sub>2</Sub>（|H<Sub>2</Sub>| = κ，阵内无人相让）
        </button>
        <button
          type="button"
          onClick={() => setMode('club')}
          className={`rounded-sm px-3.5 py-1.5 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            mode === 'club'
              ? 'border-[#2E476B] bg-[#2E476B] text-white'
              : 'border-[#CFC8B8] bg-[#FDFCF9] text-[#33373D] hover:bg-[#EFECE4]'
          }`}
        >
          三、沿不留缺口的路 C 攀登：与 H<Sub>1</Sub> 完全错开（H<Sub>1</Sub> ∩ C = ∅）
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {ordinals.map((o) => {
          const active =
            (mode === 'kin' && o.inKin) ||
            (mode === 'feud' && o.inFeud) ||
            (mode === 'club' && o.inClub);

          return (
            <div
              key={o.idx}
              className={`rounded-sm border p-3 transition-colors ${
                !active
                  ? 'border-[#E6E1D5] bg-[#F4F1EA] opacity-55'
                  : mode === 'kin'
                  ? 'border-[#365E6D] bg-[#EEF4F6]'
                  : mode === 'feud'
                  ? 'border-[#8C3B2B] bg-[#FBF1EE]'
                  : 'border-[#2E476B] bg-[#EEF2F8]'
              }`}
            >
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#1C1E21]">
                <span>
                  位点 <M>α<Sub>{o.sub}</Sub></M>
                </span>
                <span className="text-xs px-1.5 py-0.5 border border-[#D0C9B8] bg-white text-[#4A4F55]">
                  {o.inClub ? (
                    <span>闭无界路 C</span>
                  ) : (
                    <span>
                      万仙阵 H<Sub>1</Sub>
                    </span>
                  )}
                </span>
              </div>
              <div className="mt-1.5 text-xs text-[#4A4F55]">
                {mode === 'club' && o.inClub ? (
                  <span>不留缺口的路落脚处，无 H<Sub>1</Sub> 成员</span>
                ) : o.inKin ? (
                  <span>属相亲阵 H<Sub>1</Sub>（例如全由奇后继序数构成，无界但非平稳）</span>
                ) : (
                  <span>属其余同门位点（极限序数闭集落脚处）</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-sm border border-[#DED6C6] bg-[#FDFCF9] p-3.5 text-xs sm:text-sm text-[#26292E] leading-relaxed">
        {mode === 'kin' && (
          <p>
            <strong className="text-[#365E6D]">〔相亲万仙阵〕</strong>
            弱紧基数满足 <M>κ → (κ)<Sup>2</Sup><Sub>2</Sub></M>：无需等待点名的龟逐对翻甲，通天喊一声必有基数为 <M>κ</M> 的同色团 <M>H<Sub>1</Sub></M> 站齐。例如若 <M>H<Sub>1</Sub></M> 全部分布在后继序数位点上，其人数虽与禹余天一样多（<M>|H<Sub>1</Sub>| = κ</M>），却不含任何极限序数。
          </p>
        )}
        {mode === 'feud' && (
          <p>
            <strong className="text-[#8C3B2B]">〔相忌万仙阵〕</strong>
            若二染色偏向相忌一侧，则抽出的等势同色集 <M>H<Sub>2</Sub></M> 内任意两人两两相忌（「阵里没有一个人肯让别人」），对应无穷完全图中的基数 <M>κ</M> 互斥独立集。
          </p>
        )}
        {mode === 'club' && (
          <p>
            <strong className="text-[#2E476B]">〔为何凑齐了也未必堵得住路？〕</strong>
            这是区分<strong>禹余天（弱紧基数）</strong>与<strong>清微天（不可言说基数）</strong>的点睛之笔：在 <M>κ</M> 中，全体极限序数构成一条标准的「不留缺口的路（闭无界集 <M>C</M>）」；若万仙阵 <M>H<Sub>1</Sub></M> 恰好全由后继序数构成（<M>|H<Sub>1</Sub>| = κ</M>，人数与禹余天一样多），则沿极限序数闭路 <M>C</M> 从下往上走一趟，<M>H<Sub>1</Sub> ∩ C = ∅</M>——<strong>果真一个人也碰不上！</strong>唯有升至清微天（不可言说基数），才能保证每次都抽出<strong>平稳同色集</strong>以堵住一切闭无界路。
          </p>
        )}
      </div>
    </div>
  );
};

/**
 * 图版五：清微天 vs. 禹余天 · 诛仙阵反微妙序列 vs. 云篆劫书与玉京全书推演表
 */
export const KalpaSubtleIneffableSandbox: React.FC = () => {
  const [realmMode, setRealmMode] = useState<'yuyutian' | 'subtle' | 'ineffable'>('subtle');
  const [patternSeed, setPatternSeed] = useState<number>(0);

  const kalpaNames = ['0:龙汉', '1:延康', '2:赤明', '3:开皇', '4:上皇', '5:太皇'];

  const antiSubtleRows = [
    { alpha: 2, name: '第 2 处剑光', bits: ['明', '明'], isPair: false, inMaster: false },
    { alpha: 3, name: '第 3 处剑光', bits: ['明', '晦', '明'], isPair: false, inMaster: false },
    { alpha: 4, name: '第 4 处剑光', bits: ['晦', '明', '晦', '明'], isPair: false, inMaster: false },
    { alpha: 5, name: '第 5 处剑光', bits: ['晦', '晦', '明', '晦', '明'], isPair: false, inMaster: false },
    { alpha: 6, name: '第 6 处剑光', bits: ['明', '晦', '晦', '晦', '明', '晦'], isPair: false, inMaster: false },
  ];

  const subtlePatterns = [
    {
      label: '劫书序列一（含原典赤明劫与开皇劫之争）',
      pairDesc:
        '赤明劫（α=2）与开皇劫（α=3）在 1:延康 处一明一晦吵了一整劫；但往上看，第 3 劫（开皇）与第 5 劫（太皇）在前三劫同记〔明、晦、明〕，即 S_5 ∩ 3 = S_3，诛仙阵在此漏开！',
      rows: [
        { alpha: 2, name: '赤明劫 (α=2)', bits: ['明', '明'], isPair: false, inMaster: false },
        { alpha: 3, name: '开皇劫 (α=3)', bits: ['明', '晦', '明'], isPair: true, inMaster: true },
        { alpha: 4, name: '上皇劫 (α=4)', bits: ['晦', '明', '明', '晦'], isPair: false, inMaster: false },
        { alpha: 5, name: '太皇劫 (α=5)', bits: ['明', '晦', '明', '晦', '明'], isPair: true, inMaster: true },
        { alpha: 6, name: '无极劫 (α=6)', bits: ['明', '晦', '晦', '明', '明', '晦'], isPair: false, inMaster: false },
      ],
    },
    {
      label: '通天换路改刻法二（试图拆开第 3、5 劫）',
      pairDesc:
        '通天改刻第 5 劫剑光以避开第 3 劫，结果导致第 2 劫（赤明）与第 4 劫（上皇）在前两劫同为〔明、明〕，即 S_4 ∩ 2 = S_2，依然漏开！',
      rows: [
        { alpha: 2, name: '赤明劫 (α=2)', bits: ['明', '明'], isPair: true, inMaster: false },
        { alpha: 3, name: '开皇劫 (α=3)', bits: ['明', '晦', '明'], isPair: false, inMaster: true },
        { alpha: 4, name: '上皇劫 (α=4)', bits: ['明', '明', '晦', '明'], isPair: true, inMaster: false },
        { alpha: 5, name: '太皇劫 (α=5)', bits: ['晦', '晦', '明', '晦', '明'], isPair: false, inMaster: false },
        { alpha: 6, name: '无极劫 (α=6)', bits: ['明', '晦', '明', '晦', '明', '明'], isPair: false, inMaster: true },
      ],
    },
    {
      label: '通天再换刻法三（倒转阴阳刻法）',
      pairDesc:
        '由微妙基数（Subtle Cardinal）定理，清微天内不存在反微妙闭无界序列：第 4 劫与第 6 劫前四字同记〔晦、明、晦、明〕，S_6 ∩ 4 = S_4！',
      rows: [
        { alpha: 2, name: '赤明劫 (α=2)', bits: ['明', '晦'], isPair: false, inMaster: true },
        { alpha: 3, name: '开皇劫 (α=3)', bits: ['晦', '晦', '明'], isPair: false, inMaster: false },
        { alpha: 4, name: '上皇劫 (α=4)', bits: ['晦', '明', '晦', '明'], isPair: true, inMaster: false },
        { alpha: 5, name: '太皇劫 (α=5)', bits: ['明', '晦', '明', '晦', '明'], isPair: false, inMaster: true },
        { alpha: 6, name: '无极劫 (α=6)', bits: ['晦', '明', '晦', '明', '晦', '明'], isPair: true, inMaster: false },
      ],
    },
  ];

  const masterBookBits = ['明', '晦', '明', '晦', '明', '明'];
  const currentSubtle = subtlePatterns[patternSeed % subtlePatterns.length];
  const displayRows = realmMode === 'yuyutian' ? antiSubtleRows : currentSubtle.rows;

  return (
    <div className="my-8 rounded-sm border border-[#D8D0C0] bg-[#FAF8F3] p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DED7C8] pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block border border-[#2E476B]/50 bg-[#2E476B]/10 px-2 py-0.5 text-xs font-bold text-[#2E476B]">
              图版五 · 劫书、诛仙剑光与全书凝聚表
            </span>
            <h4 className="text-base sm:text-lg font-bold text-[#1C1E21]">
              微妙基数（Subtle）破诛仙阵 &amp; 不可言说基数（Ineffable）全书应劫对照
            </h4>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#555A60]">
            对比「禹余天反微妙序列」、「清微天劫路两点相干」与「玉京全书平稳统摄应劫」三种数学机制
          </p>
        </div>
        <span className="text-xs text-[#6A6F77]">Jensen &amp; Kunen (1969)</span>
      </div>

      {/* 模式切换栏 */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRealmMode('yuyutian')}
            className={`rounded-sm px-3 py-1.5 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
              realmMode === 'yuyutian'
                ? 'border-[#8C3B2B] bg-[#8C3B2B] text-white'
                : 'border-[#CFC8B8] bg-[#FDFCF9] text-[#33373D] hover:bg-[#EFECE4]'
            }`}
          >
            甲、禹余天布诛仙阵（¬Subtle，处处不相干）
          </button>
          <button
            type="button"
            onClick={() => setRealmMode('subtle')}
            className={`rounded-sm px-3 py-1.5 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
              realmMode === 'subtle'
                ? 'border-[#365E6D] bg-[#365E6D] text-white'
                : 'border-[#CFC8B8] bg-[#FDFCF9] text-[#33373D] hover:bg-[#EFECE4]'
            }`}
          >
            乙、清微天破诛仙阵（Subtle，前后两劫必对得上）
          </button>
          <button
            type="button"
            onClick={() => setRealmMode('ineffable')}
            className={`rounded-sm px-3 py-1.5 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
              realmMode === 'ineffable'
                ? 'border-[#2E476B] bg-[#2E476B] text-white'
                : 'border-[#CFC8B8] bg-[#FDFCF9] text-[#33373D] hover:bg-[#EFECE4]'
            }`}
          >
            丙、玉京讲全书与应劫（Ineffable，应劫在劫难逃）
          </button>
        </div>

        {realmMode !== 'yuyutian' && (
          <button
            type="button"
            onClick={() => setPatternSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#2E476B]/50 bg-[#FDFCF9] px-3 py-1.5 text-xs sm:text-sm font-bold text-[#2E476B] hover:bg-[#EEF2F8] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> 通天换路 / 换刻法
          </button>
        )}
      </div>

      {/* 全书对照栏 */}
      <div
        className={`mt-4 rounded-sm border p-3.5 transition-colors ${
          realmMode === 'ineffable'
            ? 'border-[#2E476B] bg-[#EEF2F8]'
            : 'border-[#E2DDD0] bg-[#F4F1EA] opacity-80'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-bold text-[#1F3452]">
            〔玉京 · 全书 <M>S ⊆ κ</M>〕给开天以来的每一劫记一字（属 <M>V<Sub>κ+1</Sub> ∖ V<Sub>κ</Sub></M>，不浮在任何单劫天上）：
          </span>
          <span className="text-xs text-[#4A5568]">
            {realmMode === 'ineffable'
              ? '当前高亮与全书初段一字不差的「应劫」'
              : '切换至「丙」检视全书统摄'}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {kalpaNames.map((kName, idx) => (
            <div
              key={idx}
              className="rounded-sm border border-[#C8D1DF] bg-white px-2 py-1 text-center text-xs sm:text-sm"
            >
              <span className="text-[#6A6F77] mr-1">{kName}:</span>
              <strong className={masterBookBits[idx] === '明' ? 'text-[#943024]' : 'text-[#2E476B]'}>
                {masterBookBits[idx]}
              </strong>
            </div>
          ))}
        </div>
      </div>

      {/* 各劫序列 */}
      <div className="mt-3 space-y-2">
        {displayRows.map((row) => {
          const highlightSubtle = realmMode === 'subtle' && row.isPair;
          const highlightIneffable = realmMode === 'ineffable' && row.inMaster;
          const highlightYuyu = realmMode === 'yuyutian';

          return (
            <div
              key={row.alpha}
              className={`rounded-sm border p-3 transition-colors ${
                highlightSubtle
                  ? 'border-[#365E6D] bg-[#EAF1F3]'
                  : highlightIneffable
                  ? 'border-[#2E476B] bg-[#EEF2F8]'
                  : highlightYuyu
                  ? 'border-[#DEC4BA] bg-[#FCF7F5]'
                  : 'border-[#E2DDD0] bg-[#FDFCF9]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[#1C1E21]">{row.name}</span>
                  <span className="text-xs text-[#5A5F66]">
                    （<M>S<Sub>{row.alpha}</Sub> ⊆ {row.alpha}</M>，记前 {row.alpha} 劫）
                  </span>
                </div>

                {highlightSubtle && (
                  <span className="border border-[#365E6D] bg-white px-2 py-0.5 text-xs font-bold text-[#254754]">
                    前后两劫一字不差 (<M>S<Sub>β</Sub> ∩ α = S<Sub>α</Sub></M>) · 诛仙阵漏口
                  </span>
                )}
                {highlightIneffable && (
                  <span className="border border-[#2E476B] bg-white px-2 py-0.5 text-xs font-bold text-[#1F3452]">
                    应劫 (<M>S ∩ α = S<Sub>α</Sub></M>，与全书一字不差)
                  </span>
                )}
                {highlightYuyu && (
                  <span className="border border-[#8C3B2B]/50 bg-white px-2 py-0.5 text-xs font-bold text-[#8C3B2B]">
                    与前任一处均差至少一字 (<M>S<Sub>β</Sub> ∩ α ≠ S<Sub>α</Sub></M>)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {kalpaNames.map((kName, cIdx) => {
                  const bit = row.bits[cIdx];
                  const exists = cIdx < row.alpha;
                  return (
                    <div
                      key={cIdx}
                      className={`rounded-sm px-2 py-1 text-center text-xs sm:text-sm ${
                        !exists
                          ? 'border border-dashed border-[#DFD9CC] bg-[#F6F3EC] text-[#9A9E9F]'
                          : bit === '明'
                          ? 'border border-[#DEC4BA] bg-white text-[#943024] font-bold'
                          : 'border border-[#C6D0DF] bg-white text-[#2E476B] font-bold'
                      }`}
                    >
                      {exists ? `${kName.split(':')[1]}·${bit}` : '未至本劫'}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3.5 rounded-sm border border-[#DED6C6] bg-[#FDFCF9] p-3.5 text-xs sm:text-sm text-[#26292E] leading-relaxed">
        {realmMode === 'yuyutian' && (
          <p>
            <strong className="text-[#8C3B2B]">〔禹余天 · 反微妙序列〕</strong>
            核对上方任意两行：后一行在前一行的定义域内必有至少一劫明晦相反（<M>S<Sub>β</Sub> ∩ α ≠ S<Sub>α</Sub></M>）。不死之物在阵内碎裂后，找不到任何两处相同往事拼接，遂彻底消亡。
          </p>
        )}
        {realmMode === 'subtle' && (
          <p>
            <strong className="text-[#365E6D]">〔{currentSubtle.label}〕</strong>
            {parseFormulaTokens(currentSubtle.pairDesc)}
          </p>
        )}
        {realmMode === 'ineffable' && (
          <p>
            <strong className="text-[#2E476B]">〔清微天 · 不可言说基数全书凝聚〕</strong>
            不仅存在局部两劫相干（微妙性），更存在一部全局<strong>全书 <M>S ⊆ κ</M></strong>，使与之初段完全吻合的<strong>应劫 <M>&#123;α &lt; κ : S ∩ α = S<Sub>α</Sub>&#125;</M></strong> 在 <M>κ</M> 中构成平稳集——无论沿哪条不漏劫的闭无界路攀登，早晚必入应劫。
          </p>
        )}
      </div>
    </div>
  );
};
