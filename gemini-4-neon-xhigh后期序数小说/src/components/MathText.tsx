import React from 'react';

const SYMBOL_MAP: Record<string, string> = {
  aleph: 'ℵ',
  cdot: '·',
  times: '×',
  le: '≤',
  ge: '≥',
  neq: '≠',
  ll: '≪',
  gg: '≫',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cap: '∩',
  cup: '∪',
  bigcup: '⋃',
  emptyset: '∅',
  exists: '∃',
  forall: '∀',
  neg: '¬',
  land: '∧',
  lor: '∨',
  to: '→',
  rightarrow: '→',
  Rightarrow: '⇒',
  Longrightarrow: '⟹',
  mapsto: '↦',
  models: '⊨',
  prec: '≺',
  mid: '∣',
  dots: '…',
  cdots: '⋯',
  infty: '∞',
  Pi: 'Π',
  Delta: 'Δ',
  Sigma: 'Σ',
  Omega: 'Ω',
  Gamma: 'Γ',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  rho: 'ρ',
  psi: 'ψ',
  phi: 'φ',
  varphi: 'φ',
  omega: 'ω',
  ell: 'ℓ',
  min: 'min',
  sup: 'sup',
  quad: ' ',
  ';': ' ',
  ',': ' ',
  '{': '{',
  '}': '}',
};

const BLACKBOARD_MAP: Record<string, string> = {
  Q: 'ℚ',
  Z: 'ℤ',
  N: 'ℕ',
  R: 'ℝ',
  K: '𝕂',
  O: '𝒪',
};

const CAL_MAP: Record<string, string> = {
  O: '𝒪',
};

function extractBraceGroup(str: string, start: number): [string, number] {
  if (str[start] !== '{') {
    return [str[start] ?? '', start + 1];
  }
  let depth = 0;
  let i = start;
  while (i < str.length) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return [str.slice(start + 1, i), i + 1];
      }
    }
    i++;
  }
  return [str.slice(start + 1), str.length];
}

function parseMathNodes(rawExpr: string, keyPrefix = 'm'): React.ReactNode[] {
  const expr = rawExpr.replace(/\\\\/g, '\\');
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let buf = '';
  let idx = 0;

  const flushBuf = () => {
    if (buf) {
      nodes.push(<React.Fragment key={`${keyPrefix}-t-${idx++}`}>{buf}</React.Fragment>);
      buf = '';
    }
  };

  while (i < expr.length) {
    // Handle backslash commands
    if (expr[i] === '\\') {
      const nextChar = expr[i + 1];
      if (!nextChar) {
        i++;
        continue;
      }
      // Single non-letter escaped symbols like \{ \} \; \,
      if (!/[A-Za-z]/.test(nextChar)) {
        if (SYMBOL_MAP[nextChar] !== undefined) {
          buf += SYMBOL_MAP[nextChar];
        } else {
          buf += nextChar;
        }
        i += 2;
        continue;
      }

      // Read alphabetic command name
      let j = i + 1;
      while (j < expr.length && /[A-Za-z]/.test(expr[j])) {
        j++;
      }
      const cmd = expr.slice(i + 1, j);

      if (cmd === 'text' || cmd === 'mathrm') {
        flushBuf();
        const [inner, next] = extractBraceGroup(expr, j);
        nodes.push(
          <span key={`${keyPrefix}-tx-${idx++}`} className="not-italic">
            {inner}
          </span>
        );
        i = next;
        continue;
      }

      if (cmd === 'mathbb') {
        const [inner, next] = extractBraceGroup(expr, j);
        buf += BLACKBOARD_MAP[inner] ?? inner;
        i = next;
        continue;
      }

      if (cmd === 'mathcal') {
        const [inner, next] = extractBraceGroup(expr, j);
        buf += CAL_MAP[inner] ?? inner;
        i = next;
        continue;
      }

      if (SYMBOL_MAP[cmd] !== undefined) {
        buf += SYMBOL_MAP[cmd];
        // Consume a single trailing space if followed by word
        if (expr[j] === ' ' && (cmd === 'min' || cmd === 'sup' || cmd === 'exists' || cmd === 'forall')) {
          buf += ' ';
          j++;
        }
        i = j;
        continue;
      }

      // Unknown command fallback: render name without raw backslash
      buf += cmd;
      i = j;
      continue;
    }

    if (expr[i] === '_' || expr[i] === '^') {
      flushBuf();
      const firstType = expr[i];
      const [firstContent, afterFirst] = extractBraceGroup(expr, i + 1);
      i = afterFirst;

      if (i < expr.length && (expr[i] === '_' || expr[i] === '^') && expr[i] !== firstType) {
        const [secondContent, afterSecond] = extractBraceGroup(expr, i + 1);
        i = afterSecond;
        const supContent = firstType === '^' ? firstContent : secondContent;
        const subContent = firstType === '_' ? firstContent : secondContent;
        nodes.push(
          <span key={`${keyPrefix}-ss-${idx++}`} className="math-subsup">
            <sup className="math-sup">{parseMathNodes(supContent, `${keyPrefix}-p-${idx}`)}</sup>
            <sub className="math-sub">{parseMathNodes(subContent, `${keyPrefix}-b-${idx}`)}</sub>
          </span>
        );
      } else if (firstType === '^') {
        nodes.push(
          <sup key={`${keyPrefix}-p-${idx++}`} className="math-sup">
            {parseMathNodes(firstContent, `${keyPrefix}-pi-${idx}`)}
          </sup>
        );
      } else {
        nodes.push(
          <sub key={`${keyPrefix}-b-${idx++}`} className="math-sub">
            {parseMathNodes(firstContent, `${keyPrefix}-bi-${idx}`)}
          </sub>
        );
      }
      continue;
    }

    buf += expr[i];
    i++;
  }

  flushBuf();
  return nodes;
}

export const MathFormula: React.FC<{
  expr: string;
  block?: boolean;
  className?: string;
}> = ({ expr, block = false, className = '' }) => {
  const rendered = parseMathNodes(expr, 'f');
  if (block) {
    return (
      <div
        className={`math-formula-block my-3 overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--paper-bg)] px-4 py-3 text-[15px] leading-relaxed text-[var(--ink-primary)] ${className}`}
      >
        <span className="math-expr">{rendered}</span>
      </div>
    );
  }
  return <span className={`math-expr ${className}`}>{rendered}</span>;
};

function renderInlineFormatting(segment: string, keyPrefix: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|\$[^$]+\$)/g;
  const parts = segment.split(tokenRegex);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      return <MathFormula key={key} expr={part.slice(1, -1)} />;
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-bold text-[var(--ink-primary)]">
          {renderInlineFormatting(part.slice(2, -2), `${key}-b`)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic">
          {renderInlineFormatting(part.slice(1, -1), `${key}-i`)}
        </em>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export const RichMathText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  return <span className={className}>{renderInlineFormatting(text, 'rm')}</span>;
};
