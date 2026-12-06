import { useMemo, useState } from "react";
import { Formula } from "../MathExpr";
import { RefreshIcon, SwordIcon } from "../Icons";

const ARMOR_N = 6;
const BODY_PARTS = ["天灵", "咽喉", "心口", "左肋", "右腕", "气海"];

const INITIAL_ARMOR: boolean[][] = [
  [true, false, true, true, false, true],
  [false, true, false, true, true, false],
  [true, true, true, false, false, true],
  [false, false, true, false, true, true],
  [true, false, false, true, true, false],
  [false, true, true, false, true, false],
];

// K_6 顶点（点名龟 6 位截教弟子，由 Ramsey 定理 R(3,3)=6 必含单色三角形）
const DISCIPLES = ["羽翼", "长鳞", "卵生", "湿化", "金鳌", "龟灵"];
const K6_EDGES: [number, number][] = [];
for (let i = 0; i < 6; i++) {
  for (let j = i + 1; j < 6; j++) {
    K6_EDGES.push([i, j]);
  }
}

// 初始较「乱」的二染色（true = 朱砂相亲, false = 石青相忌）
const INITIAL_COLORS: boolean[] = [
  true, false, true, false, false, // (0,1..5)
  true, false, false, true,        // (1,2..5)
  false, true, false,              // (2,3..5)
  true, false,                     // (3,4..5)
  true,                            // (4,5)
];

function edgeIndex(a: number, b: number): number {
  const u = Math.min(a, b);
  const v = Math.max(a, b);
  return K6_EDGES.findIndex(([x, y]) => x === u && y === v);
}

export function YuyutianLab() {
  const [tab, setTab] = useState<"diag" | "ramsey">("diag");

  // --- Tab A: 康托尔对角线破无漏甲 ---
  const [matrix, setMatrix] = useState<boolean[][]>(INITIAL_ARMOR);
  const [struck, setStruck] = useState<boolean>(true);
  const [hoverRow, setHoverRow] = useState<number | null>(null);

  const diagonalMove = useMemo(() => matrix.map((row, i) => !row[i]), [matrix]);

  const toggleCell = (r: number, c: number) => {
    setMatrix((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row))
    );
  };

  const randomizeArmor = () => {
    setMatrix(
      Array.from({ length: ARMOR_N }, () =>
        Array.from({ length: ARMOR_N }, () => Math.random() > 0.5)
      )
    );
    setStruck(true);
  };

  // --- Tab B: 万仙阵二染色 (K_6) ---
  const [edgeColors, setEdgeColors] = useState<boolean[]>(INITIAL_COLORS);
  const [clubDemo, setClubDemo] = useState<"unbounded" | "stationary">("unbounded");

  const toggleEdge = (idx: number) => {
    setEdgeColors((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const randomizeEdges = () => {
    setEdgeColors(K6_EDGES.map(() => Math.random() > 0.5));
  };

  const triangles = useMemo(() => {
    const found: { nodes: [number, number, number]; kin: boolean }[] = [];
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) {
        for (let k = j + 1; k < 6; k++) {
          const c1 = edgeColors[edgeIndex(i, j)];
          const c2 = edgeColors[edgeIndex(j, k)];
          const c3 = edgeColors[edgeIndex(i, k)];
          if (c1 === c2 && c2 === c3) {
            found.push({ nodes: [i, j, k], kin: c1 });
          }
        }
      }
    }
    return found;
  }, [edgeColors]);

  const activeTriangle = triangles[0] ?? null;

  const isHighlightedEdge = (u: number, v: number) => {
    if (!activeTriangle) return false;
    const set = activeTriangle.nodes;
    return set.includes(u) && set.includes(v);
  };

  // K_6 坐标（viewBox 340x298，配合 16px 字号，在 375px 手机上实测渲染 ≥ 13px）
  const k6Points = useMemo(() => {
    const cx = 170;
    const cy = 149;
    const r = 86;
    return Array.from({ length: 6 }, (_, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
      return {
        x: cx + r * Math.cos(ang),
        y: cy + r * Math.sin(ang),
        lx: cx + (r + 38) * Math.cos(ang),
        ly: cy + (r + 32) * Math.sin(ang),
      };
    });
  }, []);

  return (
    <div
      className="song-frame p-4 sm:p-6 mt-8"
      style={{ borderColor: "var(--yuyu-border)" }}
      aria-label="禹余天组合集合论交互实验室"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--rule)]">
        <div>
          <p className="font-ui text-xs tracking-[0.18em] text-[var(--yuyu)] font-semibold">
            交互实验 · 贰
          </p>
          <h4 className="text-lg sm:text-xl font-bold mt-0.5">
            {tab === "diag" ? "通天破无漏甲：康托尔对角线演示" : "点名龟与万仙阵：二染色齐次团演示"}
          </h4>
        </div>
        <div className="flex border border-[var(--yuyu-border)] bg-[var(--paper)]" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "diag"}
            onClick={() => setTab("diag")}
            className={`px-3 py-1.5 font-ui text-xs font-semibold cursor-pointer transition-colors ${
              tab === "diag"
                ? "bg-[var(--yuyu)] text-[#faf7f0]"
                : "text-[var(--ink-secondary)] hover:bg-[var(--yuyu-soft)]"
            }`}
          >
            破甲 · 截（对角线）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "ramsey"}
            onClick={() => setTab("ramsey")}
            className={`px-3 py-1.5 font-ui text-xs font-semibold cursor-pointer transition-colors border-l border-[var(--yuyu-border)] ${
              tab === "ramsey"
                ? "bg-[var(--yuyu)] text-[#faf7f0]"
                : "text-[var(--ink-secondary)] hover:bg-[var(--yuyu-soft)]"
            }`}
          >
            万仙阵（二染色）
          </button>
        </div>
      </div>

      {tab === "diag" ? (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="font-ui text-xs text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
              有限 6×6 直观模型（无限推广至任意集合 <Formula code="f : X → P(X)" />）：
              <strong>点击任意甲格</strong>篡改漏道人的「无漏甲」打法（青格「打」= 攻击该处，素格「虚」= 不打），再看通天如何沿主对角线逐位取反，截出每片甲都不认得的「遁去的一」{" "}
              <Formula code="D = {x : x ∉ f(x)}" />。
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={randomizeArmor}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-ui text-xs border border-[var(--rule-strong)] bg-[var(--paper)] hover:border-[var(--ink)] cursor-pointer"
              >
                <RefreshIcon size={14} /> 随机换甲
              </button>
              <button
                type="button"
                onClick={() => setStruck((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-ui text-xs font-semibold bg-[var(--cinnabar)] text-[#faf7f0] border border-[var(--cinnabar)] cursor-pointer hover:opacity-92"
              >
                <SwordIcon size={14} /> {struck ? "收剑对比" : "通天出招 · 截"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* 甲片矩阵 */}
            <div className="lg:col-span-8 bg-[var(--paper)] border border-[var(--rule)] p-3 sm:p-4">
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5 items-center text-center">
                <div className="font-ui text-xs text-[var(--ink-muted)] font-semibold py-1">
                  甲\位
                </div>
                {BODY_PARTS.map((part, ci) => (
                  <div
                    key={part}
                    className={`font-ui text-xs py-1 font-semibold ${
                      hoverRow === ci ? "text-[var(--cinnabar)]" : "text-[var(--ink-secondary)]"
                    }`}
                  >
                    <span className="hidden sm:inline">{part}</span>
                    <span className="sm:hidden">{ci + 1}</span>
                  </div>
                ))}

                {matrix.map((row, ri) => (
                  <div key={ri} className="contents">
                    <button
                      type="button"
                      onMouseEnter={() => setHoverRow(ri)}
                      onMouseLeave={() => setHoverRow(null)}
                      onClick={() => setHoverRow(hoverRow === ri ? null : ri)}
                      className={`font-ui text-xs py-1.5 px-1 border text-center cursor-pointer transition-colors ${
                        hoverRow === ri
                          ? "bg-[var(--cinnabar-soft)] border-[var(--cinnabar)] text-[var(--cinnabar)] font-bold"
                          : "bg-[var(--paper-soft)] border-transparent text-[var(--ink-secondary)]"
                      }`}
                    >
                      甲<sub className="m-sub">{ri + 1}</sub>
                    </button>
                    {row.map((val, ci) => {
                      const isDiag = ri === ci;
                      const isFocus = hoverRow === ri && isDiag;
                      return (
                        <button
                          key={ci}
                          type="button"
                          onClick={() => toggleCell(ri, ci)}
                          onMouseEnter={() => setHoverRow(ri)}
                          onMouseLeave={() => setHoverRow(null)}
                          aria-label={`第${ri + 1}片甲对${BODY_PARTS[ci]}：${val ? "打" : "不打"}`}
                          className={`h-9 sm:h-10 border font-ui text-xs font-semibold transition-all cursor-pointer flex items-center justify-center ${
                            struck && isDiag
                              ? val
                                ? "bg-[#9e2d22]/15 border-[var(--cinnabar)] border-2 text-[var(--cinnabar)]"
                                : "bg-[#9e2d22]/10 border-[var(--cinnabar)] border-2 text-[var(--cinnabar)]"
                              : val
                              ? "bg-[var(--yuyu-soft)] border-[var(--yuyu-border)] text-[var(--yuyu)]"
                              : "bg-[var(--paper-soft)] border-[var(--rule)] text-[var(--ink-muted)]"
                          } ${isFocus ? "scale-105 shadow-sm" : ""}`}
                        >
                          {val ? "打" : "虚"}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* 截出的一招 D */}
              <div className="mt-3 pt-3 border-t-2 border-dashed border-[var(--cinnabar-border)]">
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5 items-center text-center">
                  <div className="font-ui text-xs font-bold text-[var(--cinnabar)] py-1">
                    截 · D
                  </div>
                  {diagonalMove.map((val, ci) => (
                    <div
                      key={ci}
                      className={`h-9 sm:h-10 border-2 flex items-center justify-center font-ui text-xs font-bold ${
                        struck
                          ? "bg-[var(--cinnabar)] text-[#faf7f0] border-[var(--cinnabar)] sword-strike"
                          : "bg-[var(--paper-warm)] text-[var(--ink-muted)] border-[var(--rule)]"
                      } ${hoverRow === ci ? "ring-2 ring-offset-1 ring-[#1a1917]" : ""}`}
                    >
                      {struck ? (val ? "打" : "虚") : "？"}
                    </div>
                  ))}
                </div>
                <p className="font-ui text-xs text-[var(--ink-muted)] mt-2 sm:hidden">
                  位号：1天灵 · 2咽喉 · 3心口 · 4左肋 · 5右腕 · 6气海
                </p>
              </div>
            </div>

            {/* 逐行失配证明卡 */}
            <div className="lg:col-span-4 bg-[var(--paper)] border border-[var(--rule)] p-4 space-y-2.5">
              <div className="font-ui text-xs font-semibold text-[var(--cinnabar)]">
                破甲失配清单（<Formula code="D ≠ f(i)" />）
              </div>
              <ul className="space-y-1.5">
                {matrix.map((row, ri) => (
                  <li
                    key={ri}
                    onMouseEnter={() => setHoverRow(ri)}
                    onMouseLeave={() => setHoverRow(null)}
                    className={`font-ui text-xs px-2.5 py-1.5 border transition-colors ${
                      hoverRow === ri
                        ? "bg-[var(--cinnabar-soft)] border-[var(--cinnabar)] text-[var(--ink)]"
                        : "bg-[var(--paper-soft)] border-[var(--rule)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    <strong>
                      甲<sub className="m-sub">{ri + 1}</sub>
                    </strong>{" "}
                    在「{BODY_PARTS[ri]}」记为 <strong>{row[ri] ? "打" : "虚"}</strong>；通天此招为{" "}
                    <strong className="text-[var(--cinnabar)]">
                      {diagonalMove[ri] ? "打" : "虚"}
                    </strong>{" "}
                    → 必漏！
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-[var(--rule)] text-xs font-ui text-[var(--ink-muted)] leading-relaxed">
                即使把 6 片换成任意无穷基数 <Formula code="λ" />，
                <Formula code="λ" /> 永远严格小于 <Formula code="2^{λ}" />
                ——这便是「大衍五十用四十九，遁去的一」。
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* K_6 二染色图 */}
          <div className="lg:col-span-6 bg-[var(--paper)] border border-[var(--rule)] p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="font-ui text-xs font-semibold text-[var(--ink-secondary)]">
                点击任意连线翻转：
                <span className="text-[var(--cinnabar)] ml-1">■ 朱砂=相亲</span>
                <span className="text-[var(--yuyu)] ml-2">■ 石青=相忌</span>
              </span>
              <button
                type="button"
                onClick={randomizeEdges}
                className="inline-flex items-center gap-1 px-2.5 py-1 font-ui text-xs border border-[var(--rule-strong)] bg-[var(--paper-soft)] hover:border-[var(--ink)] cursor-pointer"
              >
                <RefreshIcon size={13} /> 搅乱亲疏
              </button>
            </div>

            <div className="w-full max-w-[360px] mx-auto">
              <svg
                viewBox="0 0 340 298"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="截教六弟子万仙阵二染色示意完全图"
              >
                {/* 15 条边 */}
                {K6_EDGES.map(([u, v], idx) => {
                  const p1 = k6Points[u];
                  const p2 = k6Points[v];
                  const isKin = edgeColors[idx];
                  const hl = isHighlightedEdge(u, v);
                  return (
                    <g
                      key={idx}
                      onClick={() => toggleEdge(idx)}
                      className="cursor-pointer"
                    >
                      {/* 扩大点击热区 */}
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke="transparent"
                        strokeWidth="12"
                      />
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={isKin ? "#9e2d22" : "#1b6052"}
                        strokeWidth={hl ? 3.8 : 1.5}
                        strokeOpacity={hl ? 1 : 0.45}
                        strokeDasharray={isKin ? undefined : hl ? undefined : "4 3"}
                      />
                    </g>
                  );
                })}

                {/* 6 个顶点 */}
                {k6Points.map((pt, i) => {
                  const inTri = activeTriangle?.nodes.includes(i);
                  return (
                    <g key={i}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={inTri ? 9.5 : 7}
                        fill={
                          inTri
                            ? activeTriangle?.kin
                              ? "#9e2d22"
                              : "#1b6052"
                            : "#faf7f0"
                        }
                        stroke="#1a1917"
                        strokeWidth={inTri ? 2 : 1.4}
                      />
                      <text
                        x={pt.lx}
                        y={pt.ly}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="16"
                        fontWeight={inTri ? "700" : "500"}
                        fill="#1a1917"
                        style={{ fontFamily: "var(--font-sans-cn)" }}
                      >
                        {DISCIPLES[i]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-2 p-2.5 bg-[var(--paper-soft)] border border-[var(--rule)] font-ui text-xs text-[var(--ink-secondary)] leading-relaxed">
              当前共检出 <strong className="text-[var(--ink)]">{triangles.length}</strong> 支同色小阵（有限拉姆齐定理{" "}
              <Formula code="R(3, 3) = 6" /> 保证永远 <strong className="font-math">≥ 2</strong> 支！）。
              {activeTriangle && (
                <span>
                  {" "}
                  图中加粗高亮：
                  <strong
                    style={{
                      color: activeTriangle.kin ? "var(--cinnabar)" : "var(--yuyu)",
                    }}
                  >
                    &#123;{activeTriangle.nodes.map((n) => DISCIPLES[n]).join("、")}&#125;
                  </strong>
                  （两两全{activeTriangle.kin ? "相亲" : "相忌"}）。
                </span>
              )}
              把 6 人换成不可数基数 <Formula code="κ" />、要求小阵大小仍等于 <Formula code="κ" />，便是禹余天的{" "}
              <Formula code="κ → (κ)^{2}_{2}" />！
            </div>
          </div>

          {/* 右侧：无界（弱紧致） vs 驻集（不可言说）堵路对照 */}
          <div className="lg:col-span-6 bg-[var(--paper)] border border-[var(--rule)] p-4 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-ui text-xs font-semibold text-[var(--ink)]">
                  为什么万仙阵「未必堵得住路」？
                </span>
                <div className="flex border border-[var(--rule-strong)] text-xs font-ui">
                  <button
                    type="button"
                    onClick={() => setClubDemo("unbounded")}
                    className={`px-2.5 py-1 cursor-pointer ${
                      clubDemo === "unbounded"
                        ? "bg-[var(--yuyu)] text-[#faf7f0] font-semibold"
                        : "bg-[var(--paper-soft)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    禹余天 · 无界
                  </button>
                  <button
                    type="button"
                    onClick={() => setClubDemo("stationary")}
                    className={`px-2.5 py-1 cursor-pointer border-l border-[var(--rule-strong)] ${
                      clubDemo === "stationary"
                        ? "bg-[var(--qingwei)] text-[#faf7f0] font-semibold"
                        : "bg-[var(--paper-soft)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    清微天 · 驻集
                  </button>
                </div>
              </div>

              <p className="font-ui text-xs text-[var(--ink-secondary)] leading-relaxed mb-3">
                {clubDemo === "unbounded"
                  ? "在禹余天（弱紧致），万仙阵 H 的人数虽和整个道场一样多（|H| = κ，一路向上无界），但只要它不是驻集，就可能存在一条闭无界路径 C（club，只落极限点上）精准绕过所有弟子——「走一趟，一个人也碰不上」！"
                  : "升到清微天（不可言说），Jensen–Kunen 定理保证每个二染色都存在「驻的」齐次集 H：无论你修哪一条闭无界路径 C，必然与 H 迎面相撞（H ∩ C ≠ ∅）——在劫难逃！"}
              </p>

              {/* 清晰的序数轴对照示意 */}
              <div className="bg-[var(--paper-soft)] border border-[var(--rule)] p-3.5">
                <div className="font-ui text-xs text-[var(--ink-muted)] mb-2 flex justify-between">
                  <span>序数低处 0</span>
                  <span>一路向上 → κ</span>
                </div>
                <div className="grid grid-cols-12 gap-1 py-2 items-center">
                  {Array.from({ length: 12 }, (_, i) => {
                    const isClub = i === 2 || i === 5 || i === 8 || i === 11; // 极限/club 踏点
                    const isH =
                      clubDemo === "unbounded"
                        ? i === 1 || i === 4 || i === 7 || i === 10 // 后继点：无界但与 C 不交！
                        : i === 1 || i === 5 || i === 7 || i === 11; // 驻集：在 5、11 撞上 C！
                    const collide = isClub && isH;
                    return (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <span
                          className={`w-full h-6 border text-xs font-ui flex items-center justify-center font-bold ${
                            collide
                              ? "bg-[var(--cinnabar)] text-[#faf7f0] border-[var(--cinnabar)]"
                              : isH
                              ? "bg-[var(--yuyu)] text-[#faf7f0] border-[var(--yuyu)]"
                              : "bg-transparent border-dashed border-[var(--rule)] text-transparent"
                          }`}
                          title={isH ? "齐次阵弟子 H" : ""}
                        >
                          {isH ? "阵" : "·"}
                        </span>
                        <span
                          className={`w-2.5 h-2.5 rounded-full border ${
                            collide
                              ? "bg-[var(--cinnabar)] border-[var(--ink)] scale-125"
                              : isClub
                              ? "bg-[#1a1917] border-[#1a1917]"
                              : "bg-transparent border-[var(--rule-strong)]"
                          }`}
                          title={isClub ? "club 路径踏点 C" : ""}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-3 font-ui text-xs text-[var(--ink-secondary)]">
                  <span>
                    <strong className="text-[var(--yuyu)]">■ 阵</strong> = 齐次集 H
                  </span>
                  <span>
                    <strong className="text-[var(--ink)]">●</strong> = 闭无界路 C
                  </span>
                  <span>
                    <strong className="text-[var(--cinnabar)]">■● 重合</strong> ={" "}
                    {clubDemo === "unbounded" ? "0 处（完美错开！）" : "2 处（必然撞上！）"}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-[var(--yuyu-soft)] border border-[var(--yuyu-border)] text-xs font-ui text-[var(--ink)] leading-relaxed">
              <strong>例：</strong>所有<strong>后继序数</strong>在 <Formula code="κ" /> 中大小为{" "}
              <Formula code="κ" />（无界），但所有<strong>极限序数</strong>构成一个闭无界集{" "}
              <Formula code="C" />——两者交集为 <Formula code="∅" />！这就是为什么「一样多」不等于「堵得住路」。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
