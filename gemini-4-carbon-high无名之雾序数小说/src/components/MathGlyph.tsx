import React from "react";

interface MathProps {
  children: React.ReactNode;
  className?: string;
}

/** Inline math formula wrapper rendered with STIX Two Text subset and zero Unicode super/subscripts. */
export const M: React.FC<MathProps> = ({ children, className = "" }) => (
  <span className={`math-expr ${className}`}>{children}</span>
);

/** Stacked superscript + subscript attached to a base glyph (e.g., ω₁ᶜᵏ, Π¹₁). */
export const SupSub: React.FC<{
  base: React.ReactNode;
  sup: React.ReactNode;
  sub: React.ReactNode;
}> = ({ base, sup, sub }) => (
  <span className="math-expr">
    {base}
    <span className="math-supsub">
      <span>{sup}</span>
      <span>{sub}</span>
    </span>
  </span>
);

/** Reusable canonical glyphs enforcing one-symbol-one-meaning across the whole page. */
export const W1CK: React.FC = () => <SupSub base="ω" sup="CK" sub="1" />;
export const W2CK: React.FC = () => <SupSub base="ω" sup="CK" sub="2" />;
export const WwCK: React.FC = () => <SupSub base="ω" sup="CK" sub="ω" />;
export const W1Oracle: React.FC<{ oracle?: React.ReactNode }> = ({ oracle = "x" }) => (
  <SupSub base="ω" sup={oracle} sub="1" />
);
export const W1: React.FC = () => (
  <M>
    ω<sub>1</sub>
  </M>
);
export const Aleph0: React.FC = () => (
  <M>
    ℵ<sub>0</sub>
  </M>
);
export const Aleph1: React.FC = () => (
  <M>
    ℵ<sub>1</sub>
  </M>
);
export const AlephW: React.FC = () => (
  <M>
    ℵ<sub>ω</sub>
  </M>
);
export const Eps: React.FC<{ sub: React.ReactNode }> = ({ sub }) => (
  <M>
    ε<sub>{sub}</sub>
  </M>
);
export const Zeta: React.FC<{ sub: React.ReactNode }> = ({ sub }) => (
  <M>
    ζ<sub>{sub}</sub>
  </M>
);
export const Eta: React.FC<{ sub: React.ReactNode }> = ({ sub }) => (
  <M>
    η<sub>{sub}</sub>
  </M>
);
export const GammaOrd: React.FC<{ sub: React.ReactNode }> = ({ sub }) => (
  <M>
    Γ<sub>{sub}</sub>
  </M>
);
export const OmegaOrd: React.FC<{ sub?: React.ReactNode }> = ({ sub }) =>
  sub === undefined ? <M>Ω</M> : (
    <M>
      Ω<sub>{sub}</sub>
    </M>
  );
export const Phi: React.FC<{ args: React.ReactNode }> = ({ args }) => (
  <M>φ({args})</M>
);
export const PsiM: React.FC<{ arg: React.ReactNode }> = ({ arg }) => (
  <M>ψ({arg})</M>
);
export const PsiB: React.FC<{ sub: React.ReactNode; arg: React.ReactNode }> = ({ sub, arg }) => (
  <M>
    ψ<sub>{sub}</sub>({arg})
  </M>
);
export const KleeneO: React.FC = () => (
  <M>
    <span className="math-italic">O</span>
    <sub>K</sub>
  </M>
);
export const Pi11: React.FC = () => <SupSub base="Π" sup="1" sub="1" />;
export const Pi12: React.FC = () => <SupSub base="Π" sup="1" sub="2" />;
export const Sig11: React.FC = () => <SupSub base="Σ" sup="1" sub="1" />;
export const Del11: React.FC = () => <SupSub base="Δ" sup="1" sub="1" />;
export const Del12: React.FC = () => <SupSub base="Δ" sup="1" sub="2" />;
export const Sig01: React.FC = () => <SupSub base="Σ" sup="0" sub="1" />;
export const Sig1: React.FC = () => (
  <M>
    Σ<sub>1</sub>
  </M>
);
export const OrdQ: React.FC = () => <M>ord(ℚ)</M>;
