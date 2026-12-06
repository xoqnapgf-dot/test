import { useState } from "react";
import { Formula, RichText } from "../MathExpr";

interface InscriptionSpec {
  id: string;
  title: string;
  poeticText: string;
  complexity: string;
  formula: string;
  canReflectOnLeastWC: boolean;
  /** 哪些洞天台阶能立起同一块碑 (0=θ_0, 1=θ_ω, 2=μ_0马洛, 3=θ*反射洞天, 4=κ自在天本体) */
  holdsAt: boolean[];
  why: string;
}

const INSCRIPTIONS: InscriptionSpec[] = [
  {
    id: "inacc",
    title: "从下上不去（强不可达）",
    poeticText: "叠并不可及，生壳不可穷。",
    complexity: "Π^{1}_{1}（二阶全称）",
    formula: "∀f : γ → κ (γ < κ ⇒ sup f < κ) ∧ ∀x ∃y (y = P(x))",
    canReflectOnLeastWC: true,
    holdsAt: [true, true, true, true, true],
    why: "「强不可达」是 [[Π^{1}_{1}]] 句且对**每一座**洞天都成立——所以连最小洞天 [[θ_{0}]] 门口也先立着同一块碑！",
  },
  {
    id: "has-island",
    title: "内有更小洞天（挑刺反例）",
    poeticText: "天中浮岛，自有洞灵。",
    complexity: "Σ_{1}（一阶存在）",
    formula: "∃θ < κ (θ 为强不可达基数)",
    canReflectOnLeastWC: true,
    holdsAt: [false, true, true, true, true],
    why: "⚡ 注意看最小洞天 [[θ_{0}]]！[[V_{θ_{0}}]] 里面**没有**更小的洞天，所以这块碑在 [[θ_{0}]] 门口**立不起来**，但在更高的洞天（如 [[θ_{ω}, μ_{0}, θ^{*}]]）上照样先立着！这正是原文「最小那座洞天先立着」的文学简化处。",
  },
  {
    id: "mahlo",
    title: "一路不跳步必踏洞天（马洛）",
    poeticText: "直上无遗，步步逢岛。",
    complexity: "Π^{1}_{1}（二阶全称）",
    formula: "∀C ⊆ κ (club(C) ⇒ ∃θ ∈ C (θ 强不可达))",
    canReflectOnLeastWC: true,
    holdsAt: [false, false, true, true, true],
    why: "「马洛性」依然是 [[Π^{1}_{1}]] 句！普通洞天 [[θ_{0}, θ_{ω}]] 接不住它，但因为自在天是弱紧致（[[Π^{1}_{1}]]-不可描述），下方**驻多个**马洛洞天 [[μ_{0}, θ^{*}]] 早已立着同一块碑。",
  },
  {
    id: "mark-param",
    title: "含碑角记号的反射句",
    poeticText: "依此痕所指，无界而不绝。",
    complexity: "Π^{1}_{1}(A)（带参数 A）",
    formula: "∀β < κ ∃γ ∈ A (γ > β)  ∧  inacc(κ)",
    canReflectOnLeastWC: true,
    holdsAt: [false, false, false, true, true],
    why: "即便书生把自创的碑角记号 [[A ⊆ V_{κ}]] 写进碑文，只要句子仍是 [[Π^{1}_{1}]]，依然存在驻多个反射洞天 [[θ^{*} < κ]]，把记号截短为 [[A ∩ V_{θ^{*}}]] 后，原话依然一字不差地成立！",
  },
  {
    id: "pi12-wc",
    title: "万仙阵规矩（突破刻碑上限）",
    poeticText: "亲疏任乱，必齐满天之阵。",
    complexity: "Π^{1}_{2}（∀ ∃ 交替）",
    formula: "∀c : [κ]^{2} → 2  ∃H ⊆ κ (|H| = κ ∧ c↾[H]^{2} 常值)",
    canReflectOnLeastWC: false,
    holdsAt: [false, false, false, false, true],
    why: "⚡ 书生本可以赢的秘诀！在**最小弱紧致基数** [[κ_{0}]] 上，[[Π^{1}_{2}]] 句子不再保证反射。只要把隔壁禹余天的「万仙阵」刻上石碑，下面**没有任何一座洞天**当得起这句话！",
  },
];

interface StageSpec {
  index: number;
  name: string;
  symbol: string;
  sublabel: string;
  visibleMarks: number; // 在 8 个碑角刻痕中截断保留前几个
  heightScale: number;
}

const STAGES: StageSpec[] = [
  { index: 0, name: "最小洞天", symbol: "θ_{0}", sublabel: "第 1 个强不可达", visibleMarks: 2, heightScale: 0.56 },
  { index: 1, name: "高阶洞天", symbol: "θ_{ω}", sublabel: "第 ω 个强不可达", visibleMarks: 4, heightScale: 0.67 },
  { index: 2, name: "马洛洞天", symbol: "μ_{0}", sublabel: "强不可达驻集", visibleMarks: 5, heightScale: 0.78 },
  { index: 3, name: "反射洞天", symbol: "θ^{*}", sublabel: "驻集反射见证", visibleMarks: 7, heightScale: 0.89 },
  { index: 4, name: "自在天本体", symbol: "κ", sublabel: "最小弱紧致道场", visibleMarks: 8, heightScale: 1.0 },
];

export function SteleReflectionLab() {
  const [selectedId, setSelectedId] = useState<string>("mark-param");
  const [stageIdx, setStageIdx] = useState<number>(3);
  const [marks, setMarks] = useState<boolean[]>([true, false, true, true, false, true, true, true]);

  const currentIns = INSCRIPTIONS.find((x) => x.id === selectedId) ?? INSCRIPTIONS[0];
  const currentStage = STAGES[stageIdx];
  const holdsHere = currentIns.holdsAt[stageIdx];
  const isKappa = stageIdx === 4;

  const toggleMark = (i: number) => {
    setMarks((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  };

  const activeFullIndices = marks
    .map((on, i) => (on ? i + 1 : null))
    .filter((x): x is number => x !== null);
  const activeTruncIndices = activeFullIndices.filter((n) => n <= currentStage.visibleMarks);

  return (
    <div
      className="song-frame p-4 sm:p-6 mt-8"
      style={{ borderColor: "var(--zizai-border)" }}
      aria-label="自在天书生刻碑交互实验室"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--rule)]">
        <div>
          <p className="font-ui text-xs tracking-[0.18em] text-[var(--zizai)] font-semibold">
            交互实验 · 壹
          </p>
          <h4 className="text-lg sm:text-xl font-bold mt-0.5">
            书生刻碑模拟器：<Formula code="Π^{1}_{1}" /> 反射与碑角记号截断
          </h4>
        </div>
        <span className="font-ui text-xs px-2.5 py-1 bg-[var(--zizai-soft)] text-[var(--zizai)] border border-[var(--zizai-border)]">
          可点击切换碑文、刻痕与洞天
        </span>
      </div>

      {/* 步骤 1：选碑文 */}
      <div className="mt-4">
        <p className="font-ui text-xs font-semibold text-[var(--ink-secondary)] mb-2">
          一、替书生选一句碑文 <Formula code="φ" />（注意量词复杂度）：
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {INSCRIPTIONS.map((ins) => {
            const active = ins.id === selectedId;
            return (
              <button
                key={ins.id}
                type="button"
                onClick={() => setSelectedId(ins.id)}
                className={`text-left px-3 py-2.5 border transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--zizai)] text-[#f8f6f0] border-[var(--zizai)]"
                    : "bg-[var(--paper)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--zizai)]"
                }`}
              >
                <div className="font-ui text-xs font-semibold leading-snug">{ins.title}</div>
                <div
                  className={`text-xs mt-1 font-math ${
                    active ? "text-[#d9e9ef]" : "text-[var(--ink-muted)]"
                  }`}
                >
                  <Formula code={ins.complexity} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 核心对照区：左道场原碑 vs 右洞天反射碑 */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 左：自在天道场原碑 V_κ */}
        <div className="lg:col-span-5 bg-[var(--paper)] border border-[var(--rule)] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-ui text-xs font-semibold text-[var(--zizai)]">
                表层原碑 · <Formula code="⟨V_{κ}, ∈, A⟩" />
              </span>
              <span className="font-ui text-xs px-2 py-0.5 bg-[#e6eff2] text-[var(--zizai)]">
                道场为真 ⊨ φ
              </span>
            </div>

            <div className="flex items-end justify-center gap-4 py-3">
              {/* 石碑本体 */}
              <div
                className="relative w-40 sm:w-44 h-48 bg-[#222c32] text-[#f0ebe0] border border-[#445762] flex flex-col items-center justify-center pl-9 pr-3.5 text-center shadow-inner"
                style={{
                  clipPath: "polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)",
                }}
              >
                <div className="text-[12px] font-ui text-[#9ec0ce] mb-1.5">
                  <Formula code="V_{κ}" />
                </div>
                <p className="font-editorial text-sm leading-relaxed tracking-wider">
                  {currentIns.poeticText}
                </p>
                {/* 碑角完整参数记号 A */}
                <div className="absolute left-2.5 bottom-2.5 flex flex-col-reverse gap-1" aria-label="碑角完整记号 A">
                  {marks.map((on, i) => (
                    <span
                      key={i}
                      className={`block h-1.5 transition-all ${
                        on ? "w-4 bg-[#d9b262]" : "w-2 bg-[#4a5b66]/45"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* 交互：自定义碑角记号 A */}
              <div className="flex-1 min-w-[120px]">
                <p className="font-ui text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                  二、划碑角记号 <Formula code="A" />
                </p>
                <p className="font-ui text-xs text-[var(--ink-muted)] mb-2 leading-snug">
                  点击刻槽切换 0/1（代表任意子集参数 <Formula code="A ⊆ V_{κ}" />）：
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {marks.map((on, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggleMark(i)}
                      aria-pressed={on}
                      className={`h-8 font-math text-xs border cursor-pointer transition-colors ${
                        on
                          ? "bg-[#8c621c] text-[#faf7f0] border-[#6e4b12] font-bold"
                          : "bg-[var(--paper-soft)] text-[var(--ink-muted)] border-[var(--rule)] hover:border-[#8c621c]"
                      }`}
                      title={`第 ${i + 1} 阶记号`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <p className="font-math text-xs text-[var(--ink-muted)] mt-2 break-all">
                  A = &#123;{activeFullIndices.length ? activeFullIndices.join(", ") : "∅"}&#125;
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[var(--rule)] text-xs text-[var(--ink-secondary)]">
            <span className="font-ui font-semibold">形式化：</span>
            <Formula code={currentIns.formula} />
          </div>
        </div>

        {/* 中间映射箭头 */}
        <div className="lg:col-span-2 flex lg:flex-col items-center justify-center gap-2 py-1">
          <div className="font-ui text-xs text-center text-[var(--ink-muted)]">
            截断限制
          </div>
          <div
            className={`px-2.5 py-1 border font-math text-xs text-center ${
              holdsHere
                ? "border-[var(--zizai)] bg-[var(--zizai-soft)] text-[var(--zizai)] font-semibold"
                : "border-[var(--cinnabar-border)] bg-[var(--cinnabar-soft)] text-[var(--cinnabar)] font-semibold"
            }`}
          >
            {isKappa ? "恒等" : holdsHere ? "反射成立 ↓" : "无法立碑 ×"}
          </div>
          <div className="font-math text-xs text-[var(--ink-muted)] text-center">
            <Formula code={`A ∩ V_{${currentStage.symbol}}`} />
          </div>
        </div>

        {/* 右：选定洞天所见之碑 V_α */}
        <div className="lg:col-span-5 bg-[var(--paper)] border border-[var(--rule)] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-ui text-xs font-semibold text-[var(--ink)]">
                登岛所见 · {currentStage.name}（<Formula code={`V_{${currentStage.symbol}}`} />）
              </span>
              <span
                className={`font-ui text-xs px-2 py-0.5 font-semibold ${
                  holdsHere
                    ? "bg-[var(--yuyu-soft)] text-[var(--yuyu)] border border-[var(--yuyu-border)]"
                    : "bg-[var(--cinnabar-soft)] text-[var(--cinnabar)] border border-[var(--cinnabar-border)]"
                }`}
              >
                {isKappa ? "即原碑" : holdsHere ? "先立着同一块碑" : "此岛无此碑"}
              </span>
            </div>

            <div className="flex items-end justify-center gap-4 py-3 min-h-[196px]">
              {/* 按洞天高度等比缩小的石碑 */}
              <div
                className={`relative w-36 sm:w-40 border flex flex-col items-center justify-center pl-7 pr-3 text-center transition-all ${
                  holdsHere
                    ? "bg-[#2c3a42] text-[#f0ebe0] border-[#5f7d8c]"
                    : "bg-[#ede8dc] text-[#453f36] border-dashed border-[var(--cinnabar)]"
                }`}
                style={{
                  height: `${Math.round(192 * currentStage.heightScale)}px`,
                  clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)",
                }}
              >
                <div
                  className={`text-xs font-math mb-1 ${
                    holdsHere ? "text-[#b0d0dc]" : "text-[var(--cinnabar)]"
                  }`}
                >
                  <Formula code={`V_{${currentStage.symbol}}`} />
                </div>
                <p className="font-editorial text-xs sm:text-sm leading-relaxed">
                  {holdsHere ? currentIns.poeticText : "碑面空缺 / 命题为假"}
                </p>
                {/* 截短一截的碑角记号 A ∩ V_α */}
                <div className="absolute left-2 bottom-2 flex flex-col-reverse gap-1" aria-label="截短后的碑角记号">
                  {marks.slice(0, currentStage.visibleMarks).map((on, i) => (
                    <span
                      key={i}
                      className={`block h-1.5 transition-all ${
                        on
                          ? holdsHere
                            ? "w-3.5 bg-[#d9b262]"
                            : "w-3 bg-[#9e2d22]/55"
                          : "w-1.5 bg-[#6c7d88]/35"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex-1 min-w-[120px] space-y-2">
                <div className="text-xs font-ui text-[var(--ink-secondary)]">
                  <div>
                    <span className="font-semibold">记号截断：</span>保留前{" "}
                    <strong className="font-math">{currentStage.visibleMarks} / 8</strong> 阶
                  </div>
                  <div className="font-math text-[var(--ink-muted)] mt-1 break-all">
                    A ∩ V<sub className="m-sub"><Formula code={currentStage.symbol} /></sub> = &#123;
                    {activeTruncIndices.length ? activeTruncIndices.join(", ") : "∅"}&#125;
                  </div>
                </div>
                <div className="text-xs font-ui text-[var(--ink-muted)] leading-relaxed">
                  {isKappa
                    ? "已回到道场本体，记号完整未截。"
                    : `相对原碑，碑角记号「短了一截」（截去了高出 ${currentStage.name} 的 ${
                        8 - currentStage.visibleMarks
                      } 阶）。`}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[var(--rule)] text-xs text-[var(--ink-secondary)] leading-relaxed">
            <RichText text={currentIns.why} />
          </div>
        </div>
      </div>

      {/* 步骤 3：切换洞天台阶 */}
      <div className="mt-4 pt-4 border-t border-[var(--rule)]">
        <p className="font-ui text-xs font-semibold text-[var(--ink-secondary)] mb-2">
          三、登临不同洞天台阶（绿色标示该处「先立着同一块碑」）：
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {STAGES.map((st) => {
            const active = st.index === stageIdx;
            const ok = currentIns.holdsAt[st.index];
            return (
              <button
                key={st.index}
                type="button"
                onClick={() => setStageIdx(st.index)}
                className={`px-2.5 py-2 border text-left transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[#f5f1e6]"
                    : "border-[var(--rule)] bg-[var(--paper-soft)] hover:border-[var(--zizai)] text-[var(--ink)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-ui text-xs font-semibold">{st.name}</span>
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${
                      ok ? "bg-[#2e8b76]" : "bg-[#b84035]"
                    }`}
                    title={ok ? "碑文成立" : "碑文不成立"}
                  />
                </div>
                <div
                  className={`text-xs font-math mt-0.5 ${
                    active ? "text-[#d2d7da]" : "text-[var(--ink-muted)]"
                  }`}
                >
                  <Formula code={st.symbol} /> · {ok ? "有碑" : "无碑"}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
