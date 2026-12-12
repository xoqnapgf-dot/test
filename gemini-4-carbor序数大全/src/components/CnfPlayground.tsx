import React, { useMemo, useState } from "react";
import { ArrowDownRight, RotateCcw } from "lucide-react";
import {
  add,
  CnfOrdinal,
  compare,
  fundamentalSeq,
  hessenbergAdd,
  isLimit,
  isZero,
  mul,
  ordinalKind,
  parseOrdinal,
  pow,
  predecessor,
  toTex,
  towerHeight,
} from "../utils/cnfEngine";
import { MathTex } from "./MathTex";

const PRESETS = [
  { label: "加法非交换", a: "1", b: "ω", note: "1 + ω = ω，但 ω + 1 > ω" },
  { label: "乘法非交换", a: "2", b: "ω", note: "2 · ω = ω，但 ω · 2 = ω + ω" },
  { label: "右分配律失效", a: "ω + 1", b: "2", note: "(ω+1)·2 = ω·2 + 1 ≠ ω·2 + 2" },
  { label: "基数幂 vs 序数幂", a: "2", b: "ω", note: "序数幂 2^ω = ω（可数！）" },
  { label: "吸收极限幂", a: "ω + 1", b: "ω", note: "(ω + 1)^ω = ω^ω" },
  { label: "多项式乘积", a: "ω^2 + ω*3 + 1", b: "ω + 2", note: "左分配展开并触发吸收" },
  { label: "三层幂塔基本列", a: "ω^ω^ω", b: "ω^ω + 4", note: "右侧体验严格下降至 0" },
];

export const CnfPlayground: React.FC = () => {
  const [inputA, setInputA] = useState("ω + 1");
  const [inputB, setInputB] = useState("2");
  const [stepN, setStepN] = useState(3);
  const [descentChain, setDescentChain] = useState<CnfOrdinal[]>([]);

  const parsedA = useMemo(() => {
    try {
      return { val: parseOrdinal(inputA), err: null as string | null };
    } catch (e) {
      return { val: null as CnfOrdinal | null, err: (e as Error).message };
    }
  }, [inputA]);

  const parsedB = useMemo(() => {
    try {
      return { val: parseOrdinal(inputB), err: null as string | null };
    } catch (e) {
      return { val: null as CnfOrdinal | null, err: (e as Error).message };
    }
  }, [inputB]);

  const safeCalc = (fn: () => CnfOrdinal): { tex: string; err?: boolean } => {
    try {
      return { tex: toTex(fn()) };
    } catch (e) {
      return { tex: (e as Error).message, err: true };
    }
  };

  const results = useMemo(() => {
    if (!parsedA.val || !parsedB.val) return null;
    const a = parsedA.val;
    const b = parsedB.val;
    const cmp = compare(a, b);
    return {
      cmpTex: cmp < 0 ? "<" : cmp > 0 ? ">" : "=",
      addAB: safeCalc(() => add(a, b)),
      addBA: safeCalc(() => add(b, a)),
      hessAB: safeCalc(() => hessenbergAdd(a, b)),
      mulAB: safeCalc(() => mul(a, b)),
      mulBA: safeCalc(() => mul(b, a)),
      powAB: safeCalc(() => pow(a, b)),
      powBA: safeCalc(() => pow(b, a)),
    };
  }, [parsedA.val, parsedB.val]);

  const activeDescentHead =
    descentChain.length > 0 ? descentChain[descentChain.length - 1] : parsedA.val;

  const handleStepDown = () => {
    if (!activeDescentHead || isZero(activeDescentHead)) return;
    const next = isLimit(activeDescentHead)
      ? fundamentalSeq(activeDescentHead, stepN)
      : predecessor(activeDescentHead);
    if (descentChain.length === 0 && parsedA.val) {
      setDescentChain([parsedA.val, next]);
    } else {
      setDescentChain((prev) => [...prev.slice(-11), next]);
    }
  };

  const handleApplyPreset = (a: string, b: string) => {
    setInputA(a);
    setInputB(b);
    setDescentChain([]);
  };

  return (
    <div
      className="rounded-xl p-5 my-6"
      style={{
        backgroundColor: "var(--bg-paper)",
        border: "1px solid var(--rule-strong)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--rule)" }}>
        <div>
          <span
            className="text-[11px] font-mono-code tracking-wider uppercase block"
            style={{ color: "var(--frontier-ink)" }}
          >
            INTERACTIVE LAB · &lt; ε₀ 精确引擎
          </span>
          <h4 className="font-serif-editorial text-lg font-bold mt-0.5">
            康托尔范式（CNF）超限算术与基本列下降实验台
          </h4>
        </div>
        <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
          支持输入 <code className="font-mono-code">w</code> / <code className="font-mono-code">ω</code>、数字、<code className="font-mono-code">+</code>、<code className="font-mono-code">*</code>、<code className="font-mono-code">^</code>、括号
        </span>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => handleApplyPreset(p.a, p.b)}
            className="text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer"
            style={{
              backgroundColor: "var(--bg-subtle)",
              border: "1px solid var(--rule)",
              color: "var(--ink-secondary)",
            }}
            title={p.note}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Dual inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div>
          <label className="flex items-center justify-between text-xs font-medium mb-1.5" style={{ color: "var(--ink-secondary)" }}>
            <span>
              序数 <MathTex tex="\alpha" />
            </span>
            {parsedA.val && (
              <span className="font-mono-code text-[11px]" style={{ color: "var(--ink-muted)" }}>
                {ordinalKind(parsedA.val) === "zero"
                  ? "零序数"
                  : ordinalKind(parsedA.val) === "successor"
                  ? "后继序数"
                  : "极限序数"}{" "}
                · 幂塔高 {towerHeight(parsedA.val)}
              </span>
            )}
          </label>
          <input
            type="text"
            value={inputA}
            onChange={(e) => {
              setInputA(e.target.value);
              setDescentChain([]);
            }}
            className="w-full px-3 py-2 rounded-md font-mono-code text-sm outline-none"
            style={{
              backgroundColor: "var(--bg-canvas)",
              border: `1px solid ${parsedA.err ? "var(--conjectural-border)" : "var(--rule-strong)"}`,
              color: "var(--ink-primary)",
            }}
            placeholder="例如 ω^2 + ω*3 + 1"
          />
          <div className="mt-1.5 min-h-[26px] text-sm">
            {parsedA.err ? (
              <span className="text-xs" style={{ color: "var(--conjectural-ink)" }}>
                {parsedA.err}
              </span>
            ) : (
              parsedA.val && (
                <span style={{ color: "var(--ink-secondary)" }}>
                  范式：<MathTex tex={toTex(parsedA.val)} />
                </span>
              )
            )}
          </div>
        </div>

        <div>
          <label className="flex items-center justify-between text-xs font-medium mb-1.5" style={{ color: "var(--ink-secondary)" }}>
            <span>
              序数 <MathTex tex="\beta" />
            </span>
            {parsedB.val && (
              <span className="font-mono-code text-[11px]" style={{ color: "var(--ink-muted)" }}>
                {ordinalKind(parsedB.val) === "zero"
                  ? "零序数"
                  : ordinalKind(parsedB.val) === "successor"
                  ? "后继序数"
                  : "极限序数"}{" "}
                · 幂塔高 {towerHeight(parsedB.val)}
              </span>
            )}
          </label>
          <input
            type="text"
            value={inputB}
            onChange={(e) => setInputB(e.target.value)}
            className="w-full px-3 py-2 rounded-md font-mono-code text-sm outline-none"
            style={{
              backgroundColor: "var(--bg-canvas)",
              border: `1px solid ${parsedB.err ? "var(--conjectural-border)" : "var(--rule-strong)"}`,
              color: "var(--ink-primary)",
            }}
            placeholder="例如 ω + 2"
          />
          <div className="mt-1.5 min-h-[26px] text-sm">
            {parsedB.err ? (
              <span className="text-xs" style={{ color: "var(--conjectural-ink)" }}>
                {parsedB.err}
              </span>
            ) : (
              parsedB.val && (
                <span style={{ color: "var(--ink-secondary)" }}>
                  范式：<MathTex tex={toTex(parsedB.val)} />
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Output Grid */}
      {results && parsedA.val && parsedB.val && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-5">
          {[
            { label: "三歧序比较", tex: `\\alpha \\; ${results.cmpTex} \\; \\beta`, raw: false },
            { label: "标准加法 α + β", tex: results.addAB.tex, raw: !!results.addAB.err },
            {
              label: "反序加法 β + α",
              tex: results.addBA.tex,
              raw: !!results.addBA.err,
              diff: !results.addAB.err && !results.addBA.err && results.addAB.tex !== results.addBA.tex,
            },
            { label: "自然和 α ⊕ β (可交换)", tex: results.hessAB.tex, raw: !!results.hessAB.err },
            { label: "标准乘法 α · β", tex: results.mulAB.tex, raw: !!results.mulAB.err },
            {
              label: "反序乘法 β · α",
              tex: results.mulBA.tex,
              raw: !!results.mulBA.err,
              diff: !results.mulAB.err && !results.mulBA.err && results.mulAB.tex !== results.mulBA.tex,
            },
            { label: "序数幂 α^β", tex: results.powAB.tex, raw: !!results.powAB.err },
            {
              label: "反序幂 β^α",
              tex: results.powBA.tex,
              raw: !!results.powBA.err,
              diff: !results.powAB.err && !results.powBA.err && results.powAB.tex !== results.powBA.tex,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg p-3 overflow-x-auto"
              style={{
                backgroundColor: item.diff ? "var(--ambiguous-bg)" : "var(--bg-subtle)",
                border: `1px ${item.diff ? "dashed var(--ambiguous-border)" : "solid var(--rule)"}`,
              }}
            >
              <div className="flex items-center justify-between gap-1 text-[11px] mb-1" style={{ color: item.diff ? "var(--ambiguous-ink)" : "var(--ink-muted)" }}>
                <span>{item.label}</span>
                {item.diff && <span className="font-mono-code">≠ 交换</span>}
              </div>
              <div className="text-sm font-medium min-h-[24px]">
                {item.raw ? (
                  <span className="text-xs" style={{ color: "var(--ink-muted)" }}>{item.tex}</span>
                ) : (
                  <MathTex tex={item.tex} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fundamental sequence & well-founded descent */}
      {parsedA.val && (
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: "var(--bg-canvas)",
            border: "1px solid var(--rule)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="text-xs font-medium" style={{ color: "var(--ink-secondary)" }}>
              对 <MathTex tex="\alpha" /> 执行 Wainer 基本列展开 / 良基严格下降（九头蛇原理）
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs flex items-center gap-1.5" style={{ color: "var(--ink-muted)" }}>
                <MathTex tex="n =" />
                <select
                  value={stepN}
                  onChange={(e) => setStepN(Number(e.target.value))}
                  className="px-2 py-1 rounded text-xs font-mono-code"
                  style={{
                    backgroundColor: "var(--bg-paper)",
                    border: "1px solid var(--rule-strong)",
                    color: "var(--ink-primary)",
                  }}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={handleStepDown}
                disabled={!activeDescentHead || isZero(activeDescentHead)}
                className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md font-medium cursor-pointer disabled:opacity-40"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-primary-text)",
                }}
              >
                <ArrowDownRight className="w-3.5 h-3.5" />
                下降一步
              </button>
              {descentChain.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDescentChain([])}
                  className="inline-flex items-center gap-1 text-xs px-2 py-1.5 rounded-md cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    color: "var(--ink-secondary)",
                    border: "1px solid var(--rule)",
                  }}
                >
                  <RotateCcw className="w-3 h-3" />
                  重置
                </button>
              )}
            </div>
          </div>

          {isLimit(parsedA.val) && descentChain.length === 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span style={{ color: "var(--ink-muted)" }}>前 5 项基本列：</span>
              {[0, 1, 2, 3, 4].map((k) => (
                <span
                  key={k}
                  className="px-2 py-1 rounded"
                  style={{
                    backgroundColor: "var(--bg-paper)",
                    border: "1px solid var(--rule)",
                  }}
                >
                  <MathTex tex={`\\alpha[${k}] = ${toTex(fundamentalSeq(parsedA.val!, k))}`} />
                </span>
              ))}
            </div>
          )}

          {descentChain.length > 0 && (
            <div className="flex flex-wrap items-center gap-y-2 gap-x-1.5 text-xs">
              {descentChain.map((ord, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <span className="font-mono-code font-bold" style={{ color: "var(--frontier-ink)" }}>
                      &gt;
                    </span>
                  )}
                  <span
                    className="px-2 py-1 rounded"
                    style={{
                      backgroundColor:
                        idx === descentChain.length - 1 ? "var(--frontier-badge-bg)" : "var(--bg-paper)",
                      border: `1px solid ${
                        idx === descentChain.length - 1 ? "var(--frontier-border)" : "var(--rule)"
                      }`,
                    }}
                  >
                    <MathTex tex={toTex(ord)} />
                  </span>
                </React.Fragment>
              ))}
              {isZero(descentChain[descentChain.length - 1]) && (
                <span className="ml-1 font-medium" style={{ color: "var(--frontier-ink)" }}>
                  ✓ 已终止于 0（良序保证无无穷降链）
                </span>
              )}
            </div>
          )}

          {!isLimit(parsedA.val) && descentChain.length === 0 && (
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              当前 <MathTex tex="\alpha" /> 为{isZero(parsedA.val) ? "零序数" : "后继序数"}，点击“下降一步”将逐一剥离末项并展开后续极限（试试点击上方“三层幂塔基本列”预设）。
            </p>
          )}
        </div>
      )}
    </div>
  );
};
