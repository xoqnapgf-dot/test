// Exact recursive Cantor Normal Form (CNF) arithmetic for ordinals strictly below ε₀.
// Each ordinal α is represented as a strictly descending sum:
//   ω^{exp₁} · coeff₁ + ω^{exp₂} · coeff₂ + ... + ω^{expₖ} · coeffₖ
// Empty array [] encodes 0.

export interface CnfTerm {
  exp: CnfOrdinal;
  coeff: number;
}

export type CnfOrdinal = CnfTerm[];

export const ZERO: CnfOrdinal = [];
export const ONE: CnfOrdinal = [{ exp: ZERO, coeff: 1 }];
export const OMEGA: CnfOrdinal = [{ exp: ONE, coeff: 1 }];

const MAX_SAFE_COEFF = 1_000_000_000;
const MAX_TERMS = 48;

export function fromInt(n: number): CnfOrdinal {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    throw new Error("有限系数必须为非负整数。");
  }
  if (n > MAX_SAFE_COEFF) {
    throw new Error("有限系数过大，超出精确显示上限。");
  }
  return n === 0 ? ZERO : [{ exp: ZERO, coeff: n }];
}

export function isZero(a: CnfOrdinal): boolean {
  return a.length === 0;
}

export function isFiniteOrdinal(a: CnfOrdinal): boolean {
  return a.length === 0 || (a.length === 1 && isZero(a[0].exp));
}

export function toFiniteInt(a: CnfOrdinal): number | null {
  if (a.length === 0) return 0;
  if (a.length === 1 && isZero(a[0].exp)) return a[0].coeff;
  return null;
}

export function isLimit(a: CnfOrdinal): boolean {
  if (a.length === 0) return false;
  return !isZero(a[a.length - 1].exp);
}

export function isSuccessor(a: CnfOrdinal): boolean {
  if (a.length === 0) return false;
  return isZero(a[a.length - 1].exp);
}

export function compare(a: CnfOrdinal, b: CnfOrdinal): -1 | 0 | 1 {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const cExp = compare(a[i].exp, b[i].exp);
    if (cExp !== 0) return cExp;
    if (a[i].coeff < b[i].coeff) return -1;
    if (a[i].coeff > b[i].coeff) return 1;
  }
  if (a.length < b.length) return -1;
  if (a.length > b.length) return 1;
  return 0;
}

export function add(a: CnfOrdinal, b: CnfOrdinal): CnfOrdinal {
  if (isZero(a)) return b;
  if (isZero(b)) return a;
  const leadB = b[0].exp;
  const kept: CnfTerm[] = [];
  for (const term of a) {
    const cmp = compare(term.exp, leadB);
    if (cmp > 0) {
      kept.push(term);
    } else if (cmp === 0) {
      const sumCoeff = term.coeff + b[0].coeff;
      if (sumCoeff > MAX_SAFE_COEFF) {
        throw new Error("系数溢出精确整数上限。");
      }
      const res = [...kept, { exp: term.exp, coeff: sumCoeff }, ...b.slice(1)];
      if (res.length > MAX_TERMS) throw new Error("范式项数过长。");
      return res;
    } else {
      break;
    }
  }
  const res = [...kept, ...b];
  if (res.length > MAX_TERMS) throw new Error("范式项数过长。");
  return res;
}

export function hessenbergAdd(a: CnfOrdinal, b: CnfOrdinal): CnfOrdinal {
  const res: CnfTerm[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const cmp = compare(a[i].exp, b[j].exp);
    if (cmp > 0) {
      res.push(a[i++]);
    } else if (cmp < 0) {
      res.push(b[j++]);
    } else {
      const c = a[i].coeff + b[j].coeff;
      if (c > MAX_SAFE_COEFF) throw new Error("自然和系数溢出。");
      res.push({ exp: a[i].exp, coeff: c });
      i++;
      j++;
    }
  }
  while (i < a.length) res.push(a[i++]);
  while (j < b.length) res.push(b[j++]);
  if (res.length > MAX_TERMS) throw new Error("自然和项数过长。");
  return res;
}

function mulSingleTerm(a: CnfOrdinal, term: CnfTerm): CnfOrdinal {
  if (isZero(a)) return ZERO;
  if (isZero(term.exp)) {
    const c = a[0].coeff * term.coeff;
    if (c > MAX_SAFE_COEFF) throw new Error("乘法系数溢出精确整数上限。");
    return [{ exp: a[0].exp, coeff: c }, ...a.slice(1)];
  }
  return [{ exp: add(a[0].exp, term.exp), coeff: term.coeff }];
}

export function mul(a: CnfOrdinal, b: CnfOrdinal): CnfOrdinal {
  if (isZero(a) || isZero(b)) return ZERO;
  let acc: CnfOrdinal = ZERO;
  for (const term of b) {
    acc = add(acc, mulSingleTerm(a, term));
  }
  return acc;
}

function subOneFromLeftExponent(gamma: CnfOrdinal): CnfOrdinal {
  // Finds δ such that 1 + δ = γ (for γ >= 1).
  const fin = toFiniteInt(gamma);
  if (fin !== null) {
    return fromInt(Math.max(0, fin - 1));
  }
  return gamma;
}

export function predecessor(a: CnfOrdinal): CnfOrdinal {
  if (!isSuccessor(a)) throw new Error("仅后继序数有直接前驱。");
  const last = a[a.length - 1];
  if (last.coeff === 1) return a.slice(0, -1);
  return [...a.slice(0, -1), { exp: ZERO, coeff: last.coeff - 1 }];
}

export function pow(a: CnfOrdinal, b: CnfOrdinal): CnfOrdinal {
  if (isZero(b)) return ONE;
  if (isZero(a)) return ZERO;
  const finA = toFiniteInt(a);
  if (finA === 1) return ONE;
  const finB = toFiniteInt(b);
  if (finB === 1) return a;

  if (finA !== null) {
    if (finB !== null) {
      const val = Math.pow(finA, finB);
      if (!Number.isSafeInteger(val) || val > MAX_SAFE_COEFF) {
        throw new Error(`有限幂 ${finA}^${finB} 过大，请改用较小自然数或 ω。`);
      }
      return fromInt(val);
    }
    // Split b into limit + finite part
    let limitTerms = b;
    let rem = 0;
    if (isSuccessor(b)) {
      rem = b[b.length - 1].coeff;
      limitTerms = b.slice(0, -1);
    }
    const newExpTerms: CnfOrdinal = limitTerms.map((t) => ({
      exp: subOneFromLeftExponent(t.exp),
      coeff: t.coeff,
    }));
    const remVal = Math.pow(finA, rem);
    if (!Number.isSafeInteger(remVal) || remVal > MAX_SAFE_COEFF) {
      throw new Error(`有限尾幂 ${finA}^${rem} 超出显示范围。`);
    }
    return [{ exp: newExpTerms, coeff: remVal }];
  }

  // Infinite base α = ω^{α₁}·c₁ + ...
  if (finB !== null) {
    if (finB > 8) {
      throw new Error("多项式超限序数的有限次幂超过 8 次会导致展开过长。");
    }
    let res = ONE;
    for (let i = 0; i < finB; i++) {
      res = mul(res, a);
    }
    return res;
  }

  let limitPart = b;
  let finitePart = 0;
  if (isSuccessor(b)) {
    finitePart = b[b.length - 1].coeff;
    limitPart = b.slice(0, -1);
  }
  const alpha1 = a[0].exp;
  const limitPow: CnfOrdinal = [{ exp: mul(alpha1, limitPart), coeff: 1 }];
  if (finitePart === 0) return limitPow;
  return mul(limitPow, pow(a, fromInt(finitePart)));
}

/**
 * Standard Wainer fundamental sequence α[n] for limit ordinal α < ε₀ (n >= 0).
 */
export function fundamentalSeq(a: CnfOrdinal, n: number): CnfOrdinal {
  if (!isLimit(a)) {
    return isSuccessor(a) ? predecessor(a) : ZERO;
  }
  const prefix = a.slice(0, -1);
  const last = a[a.length - 1];
  const base =
    last.coeff > 1
      ? [...prefix, { exp: last.exp, coeff: last.coeff - 1 }]
      : prefix;

  if (isSuccessor(last.exp)) {
    if (n === 0) return base;
    return add(base, [{ exp: predecessor(last.exp), coeff: n }]);
  }
  // last.exp is itself a limit ordinal
  return add(base, [{ exp: fundamentalSeq(last.exp, n), coeff: 1 }]);
}

export function ordinalKind(a: CnfOrdinal): "zero" | "successor" | "limit" {
  if (isZero(a)) return "zero";
  return isLimit(a) ? "limit" : "successor";
}

export function towerHeight(a: CnfOrdinal): number {
  if (isFiniteOrdinal(a)) return 0;
  return 1 + Math.max(...a.map((t) => towerHeight(t.exp)));
}

export function toTex(a: CnfOrdinal): string {
  if (isZero(a)) return "0";
  return a
    .map((term) => {
      if (isZero(term.exp)) {
        return String(term.coeff);
      }
      const isExpOne =
        term.exp.length === 1 &&
        isZero(term.exp[0].exp) &&
        term.exp[0].coeff === 1;
      const base = isExpOne ? "\\omega" : `\\omega^{${toTex(term.exp)}}`;
      return term.coeff === 1 ? base : `${base} \\cdot ${term.coeff}`;
    })
    .join(" + ");
}

// Recursive descent parser supporting: ω / w, integers, +, *, ·, ×, ^, parentheses, implicit mult like 2w or (w+1)w
type Token =
  | { type: "num"; value: number }
  | { type: "omega" }
  | { type: "op"; value: "+" | "*" | "^" | "(" | ")" };

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = input.trim();
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < s.length && /[0-9]/.test(s[j])) j++;
      tokens.push({ type: "num", value: Number(s.slice(i, j)) });
      i = j;
      continue;
    }
    if (ch === "ω" || ch === "w" || ch === "W") {
      tokens.push({ type: "omega" });
      i++;
      continue;
    }
    if (s.slice(i).toLowerCase().startsWith("omega")) {
      tokens.push({ type: "omega" });
      i += 5;
      continue;
    }
    if (ch === "+") {
      tokens.push({ type: "op", value: "+" });
      i++;
      continue;
    }
    if (ch === "*" || ch === "·" || ch === "×" || ch === "⋅") {
      tokens.push({ type: "op", value: "*" });
      i++;
      continue;
    }
    if (ch === "^") {
      tokens.push({ type: "op", value: "^" });
      i++;
      continue;
    }
    if (ch === "(" || ch === ")" || ch === "{" || ch === "}") {
      tokens.push({
        type: "op",
        value: ch === "(" || ch === "{" ? "(" : ")",
      });
      i++;
      continue;
    }
    throw new Error(`无法识别的符号 “${ch}”。可用字符：ω / w、数字、+、*、^、( )`);
  }
  return tokens;
}

export function parseOrdinal(input: string): CnfOrdinal {
  const tokens = tokenize(input);
  if (tokens.length === 0) {
    throw new Error("请输入序数表达式，例如 ω^2 + ω·3 + 1");
  }
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAdd(): CnfOrdinal {
    let left = parseMul();
    while (peek()?.type === "op" && (peek() as { value: string }).value === "+") {
      consume();
      const right = parseMul();
      left = add(left, right);
    }
    return left;
  }

  function parseMul(): CnfOrdinal {
    let left = parsePow();
    while (true) {
      const t = peek();
      if (!t) break;
      if (t.type === "op" && t.value === "*") {
        consume();
        left = mul(left, parsePow());
      } else if (
        t.type === "omega" ||
        t.type === "num" ||
        (t.type === "op" && t.value === "(")
      ) {
        left = mul(left, parsePow());
      } else {
        break;
      }
    }
    return left;
  }

  function parsePow(): CnfOrdinal {
    const base = parseAtom();
    const t = peek();
    if (t?.type === "op" && t.value === "^") {
      consume();
      // Right-associative: ω^ω^2 = ω^(ω^2)
      const exp = parsePow();
      return pow(base, exp);
    }
    return base;
  }

  function parseAtom(): CnfOrdinal {
    const t = peek();
    if (!t) throw new Error("表达式不完整。");
    if (t.type === "num") {
      consume();
      return fromInt(t.value);
    }
    if (t.type === "omega") {
      consume();
      return OMEGA;
    }
    if (t.type === "op" && t.value === "(") {
      consume();
      const inner = parseAdd();
      const close = peek();
      if (!close || close.type !== "op" || close.value !== ")") {
        throw new Error("缺少匹配的右括号 `)`。");
      }
      consume();
      return inner;
    }
    throw new Error("表达式语法有误，请检查运算符位置。");
  }

  const result = parseAdd();
  if (pos < tokens.length) {
    throw new Error("表达式末尾存在多余符号。");
  }
  return result;
}
