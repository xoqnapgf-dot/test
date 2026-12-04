import type { CSSProperties, ReactNode } from "react";

/** absolutely positioned 1920×1080 shot container */
export function Shot({
  children,
  style,
  className = "",
}: {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden no-sel ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

/** duotone image panel with the poster border treatment */
export function Panel({
  src,
  tone = ["#ff2d84", "#120018"],
  style,
  imgStyle,
  blend = "color",
  strength = 0.82,
  children,
  border = true,
}: {
  src: string;
  tone?: [string, string];
  style?: CSSProperties;
  imgStyle?: CSSProperties;
  blend?: CSSProperties["mixBlendMode"];
  strength?: number;
  children?: ReactNode;
  border?: boolean;
}) {
  return (
    <div
      className={`absolute overflow-hidden duotone ${border ? "panel-edge" : ""}`}
      style={{ background: "#07030c", ...style }}
    >
      <img
        src={src}
        alt=""
        className="absolute inset-0 h-full w-full object-cover no-sel"
        style={imgStyle}
        draggable={false}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(160deg, ${tone[0]}, ${tone[1]})`,
          mixBlendMode: blend,
          opacity: strength,
        }}
      />
      <div
        className="absolute inset-0 halftone"
        style={{ opacity: 0.18, mixBlendMode: "multiply" }}
      />
      {children}
    </div>
  );
}

export function Corners({
  color = "#fff",
  size = 34,
  inset = 14,
  w = 5,
}: {
  color?: string;
  size?: number;
  inset?: number;
  w?: number;
}) {
  const base: CSSProperties = { position: "absolute", width: size, height: size };
  return (
    <>
      <div style={{ ...base, left: inset, top: inset, borderLeft: `${w}px solid ${color}`, borderTop: `${w}px solid ${color}` }} />
      <div style={{ ...base, right: inset, top: inset, borderRight: `${w}px solid ${color}`, borderTop: `${w}px solid ${color}` }} />
      <div style={{ ...base, left: inset, bottom: inset, borderLeft: `${w}px solid ${color}`, borderBottom: `${w}px solid ${color}` }} />
      <div style={{ ...base, right: inset, bottom: inset, borderRight: `${w}px solid ${color}`, borderBottom: `${w}px solid ${color}` }} />
    </>
  );
}

/** mono tag / label chip */
export function Tag({
  children,
  bg = "#ff2d84",
  fg = "#fff",
  style,
  size = 22,
  pad = "9px 16px",
  skew = 0,
}: {
  children: ReactNode;
  bg?: string;
  fg?: string;
  style?: CSSProperties;
  size?: number;
  pad?: string;
  skew?: number;
}) {
  return (
    <div
      className="mono absolute font-bold tracking-[0.22em]"
      style={{
        background: bg,
        color: fg,
        fontSize: size,
        padding: pad,
        lineHeight: 1,
        transform: skew ? `skewX(${skew}deg)` : undefined,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <span style={{ display: "inline-block", transform: skew ? `skewX(${-skew}deg)` : undefined }}>
        {children}
      </span>
    </div>
  );
}

/** thin rule with a square cap, used as a typographic anchor */
export function Rule({
  color = "#fff",
  w = 220,
  h = 6,
  style,
}: {
  color?: string;
  w?: number;
  h?: number;
  style?: CSSProperties;
}) {
  return <div className="absolute" style={{ background: color, width: w, height: h, ...style }} />;
}
