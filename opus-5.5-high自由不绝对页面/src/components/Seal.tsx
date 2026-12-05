import { useId } from "react";

interface Props {
  size?: number;
  className?: string;
  text?: [string, string];
}

/** 朱文/白文印：白字朱底，滤镜做出石印的残破边缘 */
export default function Seal({ size = 40, className = "", text = ["适", "之"] }: Props) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label={`印章：${text.join("")}`}
    >
      <defs>
        <filter id={`rough-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" result="m" />
          <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.25" result="mask" />
          <feComposite in="d" in2="mask" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#rough-${id})`}>
        <rect x="6" y="6" width="88" height="88" rx="7" fill="var(--accent)" />
        <rect x="12" y="12" width="76" height="76" rx="3" fill="none" stroke="var(--bg)" strokeWidth="1.6" opacity="0.85" />
        <text
          x="50"
          y="45"
          textAnchor="middle"
          fontFamily="var(--f-serif)"
          fontWeight={900}
          fontSize="34"
          fill="var(--bg)"
        >
          {text[0]}
        </text>
        <text
          x="50"
          y="80"
          textAnchor="middle"
          fontFamily="var(--f-serif)"
          fontWeight={900}
          fontSize="34"
          fill="var(--bg)"
        >
          {text[1]}
        </text>
      </g>
    </svg>
  );
}
