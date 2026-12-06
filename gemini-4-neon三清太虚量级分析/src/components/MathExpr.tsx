import React from "react";

/**
 * 统一的公式渲染组件（严格使用 HTML sup / sub 标签，严禁 Unicode 上下标字符）
 *
 * 迷你语法支持（在 RichMathText 内使用 `[[...]]` 包裹公式）：
 * - `^{...}` 渲染为 <sup>...</sup>
 * - `_{...}` 渲染为 <sub>...</sub>
 * - 紧邻的 `^{a}_{b}` 或 `_{b}^{a}` 自动叠排（如 Π^1_1、(κ)^2_2），内部仍保留 <sup>/<sub> 语义标签
 */

interface MathProps {
  children: React.ReactNode;
  className?: string;
}

export function MathInline({ children, className = "" }: MathProps) {
  return <span className={`math-inline ${className}`}>{children}</span>;
}

/** 常用叠排上下标符号，确保全站写法绝对统一 */
export function PiClass({ sup, sub }: { sup: string; sub: string }) {
  return (
    <span className="math-inline">
      <span>Π</span>
      <span className="math-scripts">
        <sup>{sup}</sup>
        <sub>{sub}</sub>
      </span>
    </span>
  );
}

export function SigmaClass({ sup, sub }: { sup: string; sub: string }) {
  return (
    <span className="math-inline">
      <span>Σ</span>
      <span className="math-scripts">
        <sup>{sup}</sup>
        <sub>{sub}</sub>
      </span>
    </span>
  );
}

export function DeltaClass({ sup, sub }: { sup: string; sub: string }) {
  return (
    <span className="math-inline">
      <span>Δ</span>
      <span className="math-scripts">
        <sup>{sup}</sup>
        <sub>{sub}</sub>
      </span>
    </span>
  );
}

export function PartitionRel({
  card = "κ",
  target = "κ",
  exp = "2",
  colors = "2",
}: {
  card?: string;
  target?: string;
  exp?: string;
  colors?: string;
}) {
  return (
    <span className="math-inline">
      <span>{card} → ({target})</span>
      <span className="math-scripts">
        <sup>{exp}</sup>
        <sub>{colors}</sub>
      </span>
    </span>
  );
}

/** 将不含嵌套花括号（或一层嵌套如 2^{ℵ_{0}}）的公式片段解析为 React 节点 */
function readBraceGroup(str: string, start: number): [string, number] {
  if (str[start] !== "{") {
    return [str[start] ?? "", start + 1];
  }
  let depth = 0;
  let i = start;
  while (i < str.length) {
    if (str[i] === "{") depth++;
    else if (str[i] === "}") {
      depth--;
      if (depth === 0) {
        return [str.slice(start + 1, i), i + 1];
      }
    }
    i++;
  }
  return [str.slice(start + 1), str.length];
}

export function parseMathSnippet(expr: string, keyPrefix = "m"): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let buf = "";
  let idx = 0;

  const flush = () => {
    if (buf) {
      nodes.push(<React.Fragment key={`${keyPrefix}-t-${idx++}`}>{buf}</React.Fragment>);
      buf = "";
    }
  };

  while (i < expr.length) {
    const ch = expr[i];
    if (ch === "^" || ch === "_") {
      flush();
      const firstKind = ch;
      const [firstVal, nextIdx] = readBraceGroup(expr, i + 1);
      i = nextIdx;

      // 若紧跟着相反的上下标，则进行叠排（如 Π^{1}_{1}）
      if (i < expr.length && (expr[i] === "^" || expr[i] === "_") && expr[i] !== firstKind) {
        const [secondVal, nextIdx2] = readBraceGroup(expr, i + 1);
        i = nextIdx2;
        const supStr = firstKind === "^" ? firstVal : secondVal;
        const subStr = firstKind === "_" ? firstVal : secondVal;
        nodes.push(
          <span key={`${keyPrefix}-s-${idx++}`} className="math-scripts">
            <sup>{parseMathSnippet(supStr, `${keyPrefix}-sup-${idx}`)}</sup>
            <sub>{parseMathSnippet(subStr, `${keyPrefix}-sub-${idx}`)}</sub>
          </span>
        );
      } else if (firstKind === "^") {
        nodes.push(
          <sup key={`${keyPrefix}-u-${idx++}`} className="m-sup">
            {parseMathSnippet(firstVal, `${keyPrefix}-u-${idx}`)}
          </sup>
        );
      } else {
        nodes.push(
          <sub key={`${keyPrefix}-d-${idx++}`} className="m-sub">
            {parseMathSnippet(firstVal, `${keyPrefix}-d-${idx}`)}
          </sub>
        );
      }
    } else {
      buf += ch;
      i++;
    }
  }
  flush();
  return nodes;
}

/** 渲染内联公式字符串，自动处理 ^ 与 _ */
export function Formula({
  code,
  className = "",
  block = false,
}: {
  code: string;
  className?: string;
  block?: boolean;
}) {
  if (block) {
    return (
      <div
        className={`font-math text-sm sm:text-[15px] leading-relaxed px-3.5 py-2.5 overflow-x-auto ${className}`}
      >
        {parseMathSnippet(code, "fb")}
      </div>
    );
  }
  return (
    <span className={`font-math inline ${className}`}>
      {parseMathSnippet(code, "fi")}
    </span>
  );
}

function renderInlineMath(segment: string, prefix: string): React.ReactNode[] {
  const parts = segment.split(/(\[\[.*?\]\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith("[[") && part.endsWith("]]")) {
      const inner = part.slice(2, -2);
      return (
        <span key={`${prefix}-${idx}`} className="font-math px-[1px]">
          {parseMathSnippet(inner, `${prefix}-m-${idx}`)}
        </span>
      );
    }
    return <React.Fragment key={`${prefix}-${idx}`}>{part}</React.Fragment>;
  });
}

/** 渲染混排中文、**加粗**与 [[公式]] 的段落文本 */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const boldParts = text.split(/(\*\*.*?\*\*)/g);
  return (
    <span className={className}>
      {boldParts.map((seg, i) => {
        if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
          return (
            <strong key={`b-${i}`} className="font-bold">
              {renderInlineMath(seg.slice(2, -2), `bs-${i}`)}
            </strong>
          );
        }
        return <React.Fragment key={`p-${i}`}>{renderInlineMath(seg, `ps-${i}`)}</React.Fragment>;
      })}
    </span>
  );
}
