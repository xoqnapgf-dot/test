import { useRef } from "react";
import { useInView } from "framer-motion";

type S =
  | { k: "p"; d: string }
  | { k: "c"; cx: number; cy: number; r: number }
  | { k: "e"; cx: number; cy: number; rx: number; ry: number; rot?: number }
  | { k: "r"; x: number; y: number; w: number; h: number; rx?: number };

const p = (d: string): S => ({ k: "p", d });
const c = (cx: number, cy: number, r: number): S => ({ k: "c", cx, cy, r });
const e = (cx: number, cy: number, rx: number, ry: number, rot?: number): S => ({ k: "e", cx, cy, rx, ry, rot });
const r = (x: number, y: number, w: number, h: number, rx = 0): S => ({ k: "r", x, y, w, h, rx });

// 圆珠笔涂鸦:64×64 画布,每个人物一个“信物”。
const DOODLES: Record<string, S[]> = {
  glasses: [c(19, 35, 11), c(45, 35, 11), p("M30 33 Q32 29 34 33"), p("M8 32 L2 27"), p("M56 32 L62 27"), p("M13 31 Q16 28 20 28")],
  handkerchief: [
    p("M9 13 Q32 7 55 13 Q59 34 53 52 Q32 58 11 52 Q5 34 9 13Z"),
    p("M23 11 V55 M39 11 V55 M7 28 H57 M7 42 H57"),
    p("M12 17 Q32 12 52 17"),
  ],
  stopwatch: [c(32, 36, 20), p("M27 9 H37 M32 9 V16"), p("M32 36 L43 26"), p("M32 19 V22 M49 36 H46 M32 53 V50 M15 36 H18"), p("M48 18 L52 14")],
  fist: [
    p("M17 30 Q17 19 28 19 H43 Q53 19 53 29 V40 Q53 53 40 53 H28 Q17 53 17 42Z"),
    p("M28 19 V33 M36 19 V33 M44 21 V33"),
    p("M17 34 H10 Q7 34 7 38 V45 Q7 49 11 49 H17"),
  ],
  microscope: [
    p("M24 9 L37 23 L31 29 L18 15Z"),
    p("M31 29 L27 35"),
    p("M44 22 Q58 32 47 48 Q42 52 35 51"),
    p("M17 42 H35 M14 56 H50 M22 51 V56"),
    c(27, 40, 4),
  ],
  cup: [
    p("M17 22 H45 V50 Q45 57 39 57 H23 Q17 57 17 50Z"),
    p("M45 28 H51 Q56 28 56 33 V36 Q56 41 51 41 H45"),
    p("M25 11 Q22 15 27 18 M33 8 Q30 13 35 16"),
    p("M17 30 H45"),
  ],
  bowl: [
    p("M7 31 H57 Q55 49 32 52 Q9 49 7 31Z"),
    p("M23 57 H41 M32 52 V57"),
    p("M18 27 Q24 12 29 27 M30 27 Q36 8 41 27 M40 27 Q46 14 50 27"),
    p("M12 38 Q32 43 52 38"),
  ],
  anchor: [c(32, 11, 5), p("M32 16 V55 M22 25 H42"), p("M11 40 Q13 55 32 55 Q51 55 53 40"), p("M11 40 L7 46 M53 40 L57 46")],
  foldedglasses: [
    p("M10 36 Q10 25 21 25 H29 Q36 25 36 34 Q36 44 25 44 H21 Q10 44 10 36Z"),
    p("M36 31 H53 Q58 31 58 36 V40"),
    p("M14 48 H48 Q54 48 54 43"),
    p("M12 31 Q16 28 22 28"),
  ],
  eraser: [
    p("M9 22 H39 L55 38 V47 H9Z"),
    p("M39 22 L45 28 L51 22"),
    p("M17 36 Q24 26 31 36 M13 40 H35 M20 30 H30"),
    p("M42 53 L46 56 L50 53"),
  ],
  duck: [
    e(29, 43, 18, 12),
    c(45, 27, 9),
    p("M53 28 L61 30 L53 33"),
    p("M23 43 Q30 49 38 43"),
    c(48, 25, 1),
    p("M35 21 Q45 8 56 21 M31 22 H59"),
    p("M37 19 Q45 15 54 19"),
    p("M18 56 Q30 59 42 56"),
    p("M24 55 V60 M34 55 V60"),
  ],
  bottle: [p("M26 7 H38 V15 Q45 21 45 30 V53 Q45 58 40 58 H24 Q19 58 19 53 V30 Q19 21 26 15Z"), p("M19 33 H45 M19 45 H45"), p("M26 10 H38")],
  chrysanthemum: [
    c(32, 32, 4),
    ...[0, 30, 60, 90, 120, 150].map((a) => e(32, 20, 3.4, 10, a)),
    p("M32 44 Q30 54 34 60"),
  ],
  hat: [
    p("M5 41 Q32 51 59 41 Q57 34 47 32 Q45 13 32 13 Q19 13 17 32 Q7 34 5 41Z"),
    p("M17 32 Q32 38 47 32"),
    p("M11 41 Q32 48 53 41"),
    p("M24 18 Q32 22 40 18 M22 25 Q32 29 42 25"),
  ],
  keys: [c(22, 22, 9), p("M29 28 L51 50 M44 43 L49 38 M48 47 L53 42"), r(36, 8, 15, 10, 2), p("M39 13 H48")],
  wristband: [r(7, 22, 50, 20, 10), p("M18 32 H46"), c(32, 32, 3), p("M7 30 H2 M57 30 H62")],
  chalk: [c(32, 32, 21), p("M32 10 V54 M10 32 H54"), c(32, 32, 24)],
  phone: [r(19, 7, 26, 50, 5), p("M28 12 H36"), c(32, 51, 2.2), p("M24 18 H40 V44 H24Z")],
  tag: [p("M9 15 H40 L55 32 L40 49 H9Z"), c(18, 32, 3), p("M26 24 H36 M26 32 H42 M26 40 H36")],
};

export default function Doodle({
  name,
  className = "",
  stroke = 2.2,
  animate = true,
}: {
  name: string;
  className?: string;
  stroke?: number;
  animate?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });
  const shapes = DOODLES[name] ?? DOODLES.tag;
  return (
    <svg
      ref={ref}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`doodle ${animate ? (inView ? "in" : "") : "static"} ${className}`}
      aria-hidden
    >
      {shapes.map((s, i) => {
        if (s.k === "p") return <path key={i} d={s.d} pathLength={1} style={{ transitionDelay: `${i * 90}ms` }} />;
        if (s.k === "c") return <circle key={i} cx={s.cx} cy={s.cy} r={s.r} pathLength={1} style={{ transitionDelay: `${i * 90}ms` }} />;
        if (s.k === "e")
          return (
            <ellipse
              key={i}
              cx={s.cx}
              cy={s.cy}
              rx={s.rx}
              ry={s.ry}
              pathLength={1}
              transform={s.rot ? `rotate(${s.rot} 32 32)` : undefined}
              style={{ transitionDelay: `${i * 90}ms` }}
            />
          );
        return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} pathLength={1} style={{ transitionDelay: `${i * 90}ms` }} />;
      })}
    </svg>
  );
}
