import React from 'react';

interface MProps {
  children: React.ReactNode;
  className?: string;
}

/** Inline math typography container using native serif/italic and real sub/sup elements. */
export const M: React.FC<MProps> = ({ children, className = '' }) => (
  <span className={`math-inline ${className}`}>{children}</span>
);

/** Display/block math container with quiet slate left rule and safe responsive wrapping. */
export const BlockMath: React.FC<MProps & { label?: string }> = ({
  children,
  label,
  className = '',
}) => (
  <div className={`math-block ${className}`} role="math">
    <div className="math-block-inner">{children}</div>
    {label && <span className="math-block-label">{label}</span>}
  </div>
);

/** Simultaneous superscript and subscript stacked cleanly (e.g. Π¹₂, ω₁^CK, Σ¹_{N+2}). */
export const SS: React.FC<{
  base: React.ReactNode;
  sup: React.ReactNode;
  sub: React.ReactNode;
}> = ({ base, sup, sub }) => (
  <span className="math-ss">
    <span className="math-ss-base">{base}</span>
    <span className="math-ss-scripts">
      <sup className="math-ss-sup">{sup}</sup>
      <sub className="math-ss-sub">{sub}</sub>
    </span>
  </span>
);

/** Upright operator/theory name inside inline or display math. */
export const Op: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="math-op">{children}</span>
);

/** Italic mathematical variable inside inline or display math. */
export const V: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <var className="math-var">{children}</var>
);

/** Consistent shorthand helpers so the same ordinal/theory is rendered identically everywhere. */
export const SYM = {
  w: () => <M>ω</M>,
  w2: () => (
    <M>
      ω<sup>2</sup>
    </M>
  ),
  ww: () => (
    <M>
      ω<sup>ω</sup>
    </M>
  ),
  e0: () => (
    <M>
      ε<sub>0</sub>
    </M>
  ),
  e1: () => (
    <M>
      ε<sub>1</sub>
    </M>
  ),
  z0: () => (
    <M>
      ζ<sub>0</sub>
    </M>
  ),
  z1: () => (
    <M>
      ζ<sub>1</sub>
    </M>
  ),
  h0: () => (
    <M>
      η<sub>0</sub>
    </M>
  ),
  G0: () => (
    <M>
      Γ<sub>0</sub>
    </M>
  ),
  G1: () => (
    <M>
      Γ<sub>1</sub>
    </M>
  ),
  Om: () => <M>Ω</M>,
  Om1: () => (
    <M>
      Ω<sub>1</sub>
    </M>
  ),
  Om2: () => (
    <M>
      Ω<sub>2</sub>
    </M>
  ),
  Omw: () => (
    <M>
      Ω<sub>ω</sub>
    </M>
  ),
  w1: () => (
    <M>
      ω<sub>1</sub>
    </M>
  ),
  w1ck: () => (
    <M>
      <SS base="ω" sup="CK" sub="1" />
    </M>
  ),
  aleph0: () => (
    <M>
      ℵ<sub>0</sub>
    </M>
  ),
  aleph1: () => (
    <M>
      ℵ<sub>1</sub>
    </M>
  ),
  bhoM: () => (
    <M>
      ψ(ε<sub>Ω+1</sub>)
    </M>
  ),
  svoM: () => (
    <M>
      ψ(Ω
      <sup>
        Ω<sup>ω</sup>
      </sup>
      )
    </M>
  ),
  lvoM: () => (
    <M>
      ψ(Ω
      <sup>
        Ω<sup>Ω</sup>
      </sup>
      )
    </M>
  ),
  bo: () => (
    <M>
      ψ<sub>0</sub>(Ω<sub>ω</sub>)
    </M>
  ),
  tfbo: () => (
    <M>
      ψ<sub>0</sub>(ε
      <sub>
        Ω<sub>ω</sub>+1
      </sub>
      )
    </M>
  ),
  ACA0: () => (
    <M>
      <Op>ACA</Op>
      <sub>0</sub>
    </M>
  ),
  ATR0: () => (
    <M>
      <Op>ATR</Op>
      <sub>0</sub>
    </M>
  ),
  RCA0: () => (
    <M>
      <Op>RCA</Op>
      <sub>0</sub>
    </M>
  ),
  WKL0: () => (
    <M>
      <Op>WKL</Op>
      <sub>0</sub>
    </M>
  ),
  Pi11CA0: () => (
    <M>
      <SS base="Π" sup="1" sub="1" />-<Op>CA</Op>
      <sub>0</sub>
    </M>
  ),
  Pi11CABI: () => (
    <M>
      <SS base="Π" sup="1" sub="1" />-<Op>CA</Op> + <Op>BI</Op>
    </M>
  ),
  Delta12CABI: () => (
    <M>
      <SS base="Δ" sup="1" sub="2" />-<Op>CA</Op> + <Op>BI</Op>
    </M>
  ),
  Pi12CA0: () => (
    <M>
      <SS base="Π" sup="1" sub="2" />-<Op>CA</Op>
      <sub>0</sub>
    </M>
  ),
  Z2: () => (
    <M>
      <Op>Z</Op>
      <sub>2</sub>
    </M>
  ),
};
