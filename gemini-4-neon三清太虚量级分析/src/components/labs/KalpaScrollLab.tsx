import { useMemo, useState } from "react";
import { Formula } from "../MathExpr";
import { RefreshIcon, SwordIcon } from "../Icons";

// 前 6 劫（前 4 劫严格采用原文：延康、龙汉、赤明、开皇；后 2 劫为示意续劫）
const KALPAS = [
  { idx: 0, name: "延康", short: "延", canonical: true },
  { idx: 1, name: "龙汉", short: "龙", canonical: true },
  { idx: 2, name: "赤明", short: "赤", canonical: true },
  { idx: 3, name: "开皇", short: "开", canonical: true },
  { idx: 4, name: "上皇", short: "上", canonical: false },
  { idx: 5, name: "玄明", short: "玄", canonical: false },
];

// true = 明（阳金），false = 晦（阴墨）
// 第 α 劫的劫书 A_α 有 α 个字，记录 0..α-1 劫
// 原文故事一：
//   - 赤明劫（idx=2）：2 个字，龙汉=明（设延康=明，龙汉=明）
//   - 开皇劫（idx=3）：3 个字，延康=明，龙汉=晦，赤明=明 -> 两劫为龙汉是明是晦吵了一整劫！
const INITIAL_SCROLLS: boolean[][] = [
  [],                                 // 0 延康：开天首劫，前面无劫
  [true],                             // 1 龙汉：记 延康=明
  [true, true],                       // 2 赤明：记 延康=明, 龙汉=明（原文！）
  [true, false, true],                // 3 开皇：记 延康=明, 龙汉=晦, 赤明=明（原文！）
  [true, true, false, true],          // 4 上皇：前缀 [明, 明] 与赤明完全一致！（抄书人撞见！）
  [true, false, true, false, true],   // 5 玄明：前缀 [明, 晦, 明] 与开皇完全一致！
];

// 隐在天外的「全书」A ⊆ κ（前 6 位示意）
const DEFAULT_MASTER: boolean[] = [true, true, false, true, false, true];

export function KalpaScrollLab() {
  const [mode, setMode] = useState<"master" | "sword">("master");
  const [scrolls, setScrolls] = useState<boolean[][]>(INITIAL_SCROLLS);
  const [master, setMaster] = useState<boolean[]>(DEFAULT_MASTER);

  const toggleScrollBit = (kalpaIdx: number, col: number) => {
    setScrolls((prev) =>
      prev.map((row, ri) => (ri === kalpaIdx ? row.map((v, ci) => (ci === col ? !v : v)) : row))
    );
  };

  const toggleMasterBit = (col: number) => {
    setMaster((prev) => prev.map((v, ci) => (ci === col ? !v : v)));
  };

  const resetCanonical = () => {
    setScrolls(INITIAL_SCROLLS.map((r) => [...r]));
    setMaster([...DEFAULT_MASTER]);
  };

  // 一键尝试在有限前 6 劫构造「严密」诛仙阵（有限步内可以做到全不相等吗？
  // 对 α=0([])，任何 β>0 的 A_β ∩ 0 = [] = A_0，所以数学上通常从非空/正序数 α ≥ 1 计！）
  const tryTightFinite = () => {
    setScrolls([
      [],
      [true],                             // 1: [明]
      [false, true],                      // 2: [晦, 明]   (与 1 差在第0位)
      [false, false, true],               // 3: [晦, 晦, 明] (与 1,2 均差)
      [false, false, false, true],        // 4: [晦, 晦, 晦, 明] (与 1,2,3 均差)
      [false, false, false, false, true], // 5: 全错开！
    ]);
  };

  // 计算「应劫」：{ α ≥ 1 : A_α == master[0..α-1] }
  const yingjieRows = useMemo(() => {
    const res = new Set<number>();
    for (let a = 1; a < scrolls.length; a++) {
      const row = scrolls[a];
      const ok = row.every((val, i) => val === master[i]);
      if (ok) res.add(a);
    }
    return res;
  }, [scrolls, master]);

  // 计算所有「前后对得上」的漏剑对 (α, β)，1 ≤ α < β（排除空前缀 α=0 以便观察实质冲突）
  const coherentPairs = useMemo(() => {
    const pairs: [number, number][] = [];
    for (let a = 1; a < scrolls.length; a++) {
      for (let b = a + 1; b < scrolls.length; b++) {
        const match = scrolls[a].every((val, i) => val === scrolls[b][i]);
        if (match) pairs.push([a, b]);
      }
    }
    return pairs;
  }, [scrolls]);

  const highlightPair = coherentPairs[0] ?? null;

  // 检查故事一（赤明 vs 开皇争论龙汉）是否仍处于原文状态
  const storyOneDispute =
    scrolls[2][1] === true &&
    scrolls[3][0] === true &&
    scrolls[3][1] === false &&
    scrolls[3][2] === true;

  return (
    <div
      className="song-frame p-4 sm:p-6 mt-8"
      style={{ borderColor: "var(--qingwei-border)" }}
      aria-label="清微天劫书云篆与诛仙阵交互实验室"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--rule)]">
        <div>
          <p className="font-ui text-xs tracking-[0.18em] text-[var(--qingwei)] font-semibold">
            交互实验 · 叁
          </p>
          <h4 className="text-lg sm:text-xl font-bold mt-0.5">
            {mode === "master"
              ? "劫书云篆与天外全书：应劫驻集演示"
              : "通天试布诛仙阵：劫路漏剑检测"}
          </h4>
        </div>
        <div className="flex border border-[var(--qingwei-border)] bg-[var(--paper)]" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "master"}
            onClick={() => setMode("master")}
            className={`px-3 py-1.5 font-ui text-xs font-semibold cursor-pointer transition-colors ${
              mode === "master"
                ? "bg-[var(--qingwei)] text-[#faf7f0]"
                : "text-[var(--ink-secondary)] hover:bg-[var(--qingwei-soft)]"
            }`}
          >
            全书 · 应劫（不可言说）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "sword"}
            onClick={() => setMode("sword")}
            className={`px-3 py-1.5 font-ui text-xs font-semibold cursor-pointer transition-colors border-l border-[var(--qingwei-border)] ${
              mode === "sword"
                ? "bg-[var(--cinnabar)] text-[#faf7f0]"
                : "text-[var(--ink-secondary)] hover:bg-[var(--cinnabar-soft)]"
            }`}
          >
            诛仙阵 · 漏剑（微妙）
          </button>
        </div>
      </div>

      {/* 工具条 */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-ui text-xs text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
          第 <Formula code="α" /> 劫的劫书 <Formula code="A_{α}" /> 只记前面{" "}
          <Formula code="α" /> 劫（<strong>点击任意「明 / 晦」符</strong>自由篡改）。前四劫默认还原原文故事一：
          <strong>赤明劫记龙汉=明，开皇劫记龙汉=晦</strong>，两劫吵了一整劫！
        </p>
        <div className="flex flex-wrap gap-2">
          {mode === "sword" && (
            <button
              type="button"
              onClick={tryTightFinite}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 font-ui text-xs border border-[var(--cinnabar-border)] bg-[var(--cinnabar-soft)] text-[var(--cinnabar)] font-semibold cursor-pointer hover:opacity-90"
            >
              <SwordIcon size={13} /> 有限步错开试刻
            </button>
          )}
          <button
            type="button"
            onClick={resetCanonical}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 font-ui text-xs border border-[var(--rule-strong)] bg-[var(--paper)] hover:border-[var(--ink)] cursor-pointer"
          >
            <RefreshIcon size={13} /> 复原原文劫书
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 劫书云篆三角矩阵 */}
        <div className="lg:col-span-8 bg-[var(--paper)] border border-[var(--rule)] p-3 sm:p-4">
          {/* 若为全书模式，顶部展示天外全书 A */}
          {mode === "master" && (
            <div className="mb-3 pb-3 border-b-2 border-[var(--qingwei-border)]">
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5 items-center text-center">
                <div className="font-ui text-xs font-bold text-[var(--qingwei)] leading-tight">
                  全书 A
                </div>
                {KALPAS.slice(0, 5).map((k) => {
                  const val = master[k.idx];
                  return (
                    <button
                      key={k.idx}
                      type="button"
                      onClick={() => toggleMasterBit(k.idx)}
                      title={`点击修改全书对${k.name}劫的记载`}
                      className={`h-9 border-2 font-editorial text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                        val
                          ? "bg-[#c99d45] text-[#1a1917] border-[#7f5714]"
                          : "bg-[#1e2226] text-[#f0ebe0] border-[#7f5714]"
                      }`}
                    >
                      {val ? "明" : "晦"}
                    </button>
                  );
                })}
                <div className="font-ui text-xs text-[var(--qingwei)] font-semibold">
                  不浮于劫
                </div>
              </div>
              <p className="font-ui text-xs text-[var(--ink-muted)] mt-1.5">
                ↑ 可点击改写天外「全书」 <Formula code="A ⊆ κ" />，下方自动标出前缀一字不差的<strong>应劫</strong>。
              </p>
            </div>
          )}

          {/* 列头 */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 items-center text-center mb-1.5">
            <div className="font-ui text-xs font-semibold text-[var(--ink-muted)]">劫\记</div>
            {KALPAS.slice(0, 5).map((k) => (
              <div key={k.idx} className="font-ui text-xs font-semibold text-[var(--ink-secondary)]">
                <span className="hidden sm:inline">{k.name}</span>
                <span className="sm:hidden">{k.short}</span>
                <sub className="m-sub font-math text-[var(--ink-muted)]">{k.idx}</sub>
              </div>
            ))}
            <div className="font-ui text-xs font-semibold text-[var(--ink-muted)]">状态</div>
          </div>

          {/* 6 劫行（三角矩阵） */}
          <div className="space-y-1.5">
            {KALPAS.map((k) => {
              const row = scrolls[k.idx];
              const isYingjie = mode === "master" && yingjieRows.has(k.idx);
              const inLeakPair =
                mode === "sword" &&
                highlightPair !== null &&
                (highlightPair[0] === k.idx || highlightPair[1] === k.idx);

              return (
                <div
                  key={k.idx}
                  className={`grid grid-cols-7 gap-1 sm:gap-1.5 items-center text-center py-0.5 transition-colors ${
                    isYingjie
                      ? "bg-[#c99d45]/18 ring-1 ring-[#7f5714]"
                      : inLeakPair
                      ? "bg-[var(--cinnabar-soft)] ring-1 ring-[var(--cinnabar)]"
                      : ""
                  }`}
                >
                  <div className="font-ui text-xs font-semibold text-[var(--ink)] py-1">
                    <span className="hidden sm:inline">{k.name}</span>
                    <span className="sm:hidden">{k.short}</span>
                    <span className="font-math text-[var(--ink-muted)]">({k.idx})</span>
                  </div>

                  {KALPAS.slice(0, 5).map((col) => {
                    if (col.idx >= k.idx) {
                      return (
                        <div
                          key={col.idx}
                          className="h-9 border border-dashed border-[var(--rule)]/70 flex items-center justify-center font-ui text-xs text-[var(--ink-muted)]/50 select-none"
                          aria-hidden="true"
                        >
                          ·
                        </div>
                      );
                    }
                    const val = row[col.idx];
                    const isDisputeCell =
                      storyOneDispute && col.idx === 1 && (k.idx === 2 || k.idx === 3);
                    const isSharedLeakPrefix =
                      mode === "sword" &&
                      highlightPair !== null &&
                      (k.idx === highlightPair[0] || k.idx === highlightPair[1]) &&
                      col.idx < highlightPair[0];

                    return (
                      <button
                        key={col.idx}
                        type="button"
                        onClick={() => toggleScrollBit(k.idx, col.idx)}
                        aria-label={`${k.name}劫书记载${col.name}劫为${val ? "明" : "晦"}`}
                        className={`h-9 border font-editorial text-xs sm:text-sm font-bold cursor-pointer transition-all ${
                          val
                            ? "bg-[#f3e3bd] text-[#5e3e09] border-[#c4a45e]"
                            : "bg-[#2c3136] text-[#ebe6db] border-[#1f2326]"
                        } ${
                          isSharedLeakPrefix
                            ? "ring-2 ring-[var(--cinnabar)] ring-inset"
                            : isDisputeCell
                            ? "ring-2 ring-[#27586c] ring-inset"
                            : ""
                        }`}
                      >
                        {val ? "明" : "晦"}
                      </button>
                    );
                  })}

                  <div className="font-ui text-xs font-semibold px-0.5 leading-tight">
                    {k.idx === 0 ? (
                      <span className="text-[var(--ink-muted)]">空卷</span>
                    ) : mode === "master" ? (
                      isYingjie ? (
                        <span className="text-[var(--qingwei)]">应劫 ✓</span>
                      ) : (
                        <span className="text-[var(--ink-muted)]">不符</span>
                      )
                    ) : inLeakPair ? (
                      <span className="text-[var(--cinnabar)]">漏剑！</span>
                    ) : (
                      <span className="text-[var(--ink-muted)]">已挂剑</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="font-ui text-xs text-[var(--ink-muted)] mt-2.5 sm:hidden">
            简记：延=延康 · 龙=龙汉 · 赤=赤明 · 开=开皇 · 上=上皇 · 玄=玄明
          </p>
        </div>

        {/* 右侧解读面板 */}
        <div className="lg:col-span-4 bg-[var(--paper)] border border-[var(--rule)] p-4 space-y-3">
          {mode === "master" ? (
            <>
              <div className="font-ui text-xs font-semibold text-[var(--qingwei)]">
                当前应劫统计（<Formula code="A ∩ α = A_{α}" />）
              </div>
              <div className="p-3 bg-[var(--qingwei-soft)] border border-[var(--qingwei-border)] font-ui text-xs text-[var(--ink)] leading-relaxed">
                {yingjieRows.size > 0 ? (
                  <>
                    有 <strong>{yingjieRows.size}</strong> 劫与当前全书完全吻合：
                    <div className="mt-1 font-bold text-[var(--qingwei)]">
                      {Array.from(yingjieRows)
                        .map((i) => `${KALPAS[i].name}劫（${i}）`)
                        .join("、")}
                    </div>
                  </>
                ) : (
                  <>
                    当前这组有限 5 位全书暂未命中前 5 劫；但在<strong>不可言说基数</strong>{" "}
                    <Formula code="κ" /> 上，无论劫书怎么乱浮，总<strong>存在</strong>某部全书{" "}
                    <Formula code="A ⊆ κ" /> 让应劫多到构成<strong>驻集</strong>（拦住每条劫路）！
                  </>
                )}
              </div>
              {storyOneDispute && (
                <div className="p-2.5 bg-[var(--zizai-soft)] border border-[var(--zizai-border)] font-ui text-xs text-[var(--ink-secondary)] leading-relaxed">
                  <strong>蓝框即原文故事一：</strong>赤明劫记龙汉=<strong>明</strong>，开皇劫记龙汉=<strong>晦</strong>；因为全书只给龙汉记一个字，两劫<strong>不可能同时都是应劫</strong>！
                </div>
              )}
              <div className="text-xs font-ui text-[var(--ink-muted)] leading-relaxed pt-2 border-t border-[var(--rule)]">
                <strong>注：</strong>后 2 劫中的上皇(4)、玄明(5)为演示续劫；原文显式命名的最早四劫为延康、龙汉、赤明、开皇。
              </div>
            </>
          ) : (
            <>
              <div className="font-ui text-xs font-semibold text-[var(--cinnabar)]">
                诛仙阵相干对扫描（<Formula code="1 ≤ α < β" />）
              </div>
              <div
                className={`p-3 border font-ui text-xs leading-relaxed ${
                  coherentPairs.length > 0
                    ? "bg-[var(--cinnabar-soft)] border-[var(--cinnabar-border)] text-[var(--ink)]"
                    : "bg-[var(--yuyu-soft)] border-[var(--yuyu-border)] text-[var(--ink)]"
                }`}
              >
                {coherentPairs.length > 0 ? (
                  <>
                    <strong className="text-[var(--cinnabar)]">
                      阵漏了！检出 {coherentPairs.length} 对前后吻合：
                    </strong>
                    <ul className="mt-1.5 space-y-1">
                      {coherentPairs.map(([a, b]) => (
                        <li key={`${a}-${b}`}>
                          · <strong>{KALPAS[a].name}({a})</strong> 与{" "}
                          <strong>{KALPAS[b].name}({b})</strong> 在前 {a} 位一字不差{" "}
                          <span className="whitespace-nowrap">
                            （<Formula code={`A_{${b}} ∩ ${a} = A_{${a}}`} />）
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-1.5 text-[var(--ink-secondary)]">
                      人就能从这两劫之间接回自己，走出诛仙阵！
                    </p>
                  </>
                ) : (
                  <>
                    <strong className="text-[var(--yuyu)]">
                      前 5 劫暂时布严（0 处吻合）！
                    </strong>
                    <p className="mt-1 text-[var(--ink-secondary)]">
                      在有限阶（甚至在最小弱紧致基数禹余天上！），通天确实能用像「全晦末明」这样的反相干序列把剑光彻底错开。
                    </p>
                  </>
                )}
              </div>
              <div className="text-xs font-ui text-[var(--ink-secondary)] leading-relaxed pt-2 border-t border-[var(--rule)]">
                <strong>为何清微天必漏？</strong>
                在不可言说（乃至微妙）基数上，既然应劫集 <Formula code="S" /> 是驻集，它与通天选的任意闭无界劫路{" "}
                <Formula code="C" /> 必交出无穷多个点。任取其中两劫 <Formula code="α < β" />，就有：
                <div className="mt-1.5 p-2 bg-[var(--paper-soft)] border border-[var(--rule)] font-math text-xs">
                  <Formula code="A_{β} ∩ α = (A ∩ β) ∩ α = A ∩ α = A_{α}" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
