import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { REF_PATTERN, refAnchor, type Block } from "@/data/doc";

/* ---------- scroll reveal ---------- */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("in");
            io.disconnect();
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -3% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("rv", className)} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

/* ---------- cross-reference links (第X章 / 幕间 / 序章 / 尾声 / 第X部) ---------- */
export function Linkified({ text }: { text: string }) {
  const parts = text.split(REF_PATTERN);
  return (
    <>
      {parts.map((p, i) => {
        const a = i % 2 === 1 ? refAnchor(p) : null;
        return a ? (
          <a key={i} href={`#${a}`} className="link-ref">
            {p}
          </a>
        ) : (
          p
        );
      })}
    </>
  );
}

/* ---------- rich text: 作者关于「旧稿」的括注用圆珠笔蓝标出 ---------- */
const OLD_NOTE = /(（[^（）]*旧稿[^（）]*）)/;

export function Rich({ text, link = false }: { text: string; link?: boolean }) {
  const segs = text.split(OLD_NOTE);
  return (
    <>
      {segs.map((s, i) =>
        i % 2 === 1 ? (
          <span key={i} className="old-note">
            {s}
          </span>
        ) : link ? (
          <Linkified key={i} text={s} />
        ) : (
          s
        )
      )}
    </>
  );
}

/* ---------- paragraph / list item with its bold lead ---------- */
export function T({ b, className, link = false }: { b: Block; className?: string; link?: boolean }) {
  const x = b.x ?? "";
  const lead = b.lead ?? "";
  const rest = lead ? x.slice(lead.length) : x;
  return (
    <span className={className}>
      {lead && <strong className="font-hei font-bold">{lead}</strong>}
      <Rich text={rest} link={link} />
    </span>
  );
}

/* ---------- section head ---------- */
export function SectionHead({ num, title, dark = false }: { num: string; title: string; dark?: boolean }) {
  return (
    <div className="mb-10 md:mb-14">
      <Reveal>
        <div className="flex items-end gap-4 md:gap-7">
          <span className="sec-num text-[62px] md:text-[100px] shrink-0" aria-hidden>
            {num}
          </span>
          <h2
            className={cn(
              "pb-[5px] md:pb-[11px] min-w-0 font-song font-black text-[23px] md:text-[36px] leading-[1.25]",
              dark ? "text-[#ece8dc]" : "text-ink"
            )}
          >
            <span className="sr-only">{num}、</span>
            {title}
          </h2>
        </div>
      </Reveal>
      <div className={cn("mt-5 md:mt-7 h-px w-full relative", dark ? "bg-white/20" : "bg-ink/25")}>
        <span className={cn("absolute left-0 -top-[3px] w-[7px] h-[7px] rotate-45", dark ? "bg-glow" : "bg-seal")} />
      </div>
    </div>
  );
}

/* ---------- sub heading ---------- */
export function SubHead({
  children,
  id,
  dark = false,
  className,
}: {
  children: ReactNode;
  id?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <h3
      id={id}
      className={cn(
        "scroll-mt-24 font-song font-black text-[19px] md:text-[23px] leading-snug flex items-baseline gap-3",
        dark ? "text-[#ece8dc]" : "text-ink",
        className
      )}
    >
      <span
        className={cn("inline-block w-[8px] h-[8px] rotate-45 shrink-0 -translate-y-[3px]", dark ? "bg-glow/85" : "bg-seal")}
        aria-hidden
      />
      <span className="min-w-0">{children}</span>
    </h3>
  );
}

/* ---------- seal stamp ---------- */
export function Seal({ text = "定稿", className, size = 54 }: { text?: string; className?: string; size?: number }) {
  return (
    <span
      className={cn("seal inline-grid place-items-center rotate-[-4deg] shrink-0", className)}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      aria-hidden
    >
      <span className="v-text" style={{ letterSpacing: "0.12em" }}>
        {text}
      </span>
    </span>
  );
}

/* ---------- 圆圈里一个十字 ---------- */
export function CircleCross({ className, size = 22 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 6.2v11.6M6.2 12h11.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- 戴草帽的鸭子（圆珠笔） ---------- */
export function Duck({ className, size = 92 }: { className?: string; size?: number }) {
  return (
    <img
      src="./images/duck-doodle.jpg"
      alt=""
      width={size}
      height={size}
      className={cn("mix-blend-multiply", className)}
      loading="lazy"
    />
  );
}

/* ---------- 那块橡皮：鸭子还在，草帽缺了一个角；切下的小三角与断面吻合 ---------- */
export function EraserMatch({ className }: { className?: string }) {
  const W = 220;
  const H = 288;
  const L = 82; // leg of the cut triangle
  const body = `M12 0 H${W - L} L${W} ${L} V${H - 12} Q${W} ${H} ${W - 12} ${H} H12 Q0 ${H} 0 ${H - 12} V12 Q0 0 12 0 Z`;
  const tri = `M${W - L} 0 H${W - 10} Q${W} 0 ${W} 10 V${L} Z`;
  // the doodle, mirrored so that the hat brim reaches the top-right corner
  const drawing = (
    <g transform={`translate(${W},0) scale(-1,1)`}>
      <image href="./images/duck-doodle.jpg" x={-96} y={-66} width={400} height={400} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
  return (
    <svg viewBox="-16 -92 320 404" className={className} role="img" aria-label="缺了一角的鸭子橡皮与切下的小三角">
      <defs>
        <clipPath id="er-body">
          <path d={body} />
        </clipPath>
        <clipPath id="er-tri">
          <path d={tri} />
        </clipPath>
        <filter id="er-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* the eraser */}
      <path d={body} fill="#fbfaf4" filter="url(#er-shadow)" />
      <g clipPath="url(#er-body)">{drawing}</g>
      <path d={body} fill="none" stroke="rgba(35,38,43,0.18)" strokeWidth="1" />
      <line x1={W - L} y1={0} x2={W} y2={L} stroke="#b03a2c" strokeWidth="1.6" />

      {/* the cut triangle, lifted away along the cut */}
      <g transform="translate(64 -56) rotate(9 220 0)">
        <path d={tri} fill="#fbfaf4" filter="url(#er-shadow)" />
        <g clipPath="url(#er-tri)">{drawing}</g>
        <path d={tri} fill="none" stroke="rgba(35,38,43,0.18)" strokeWidth="1" />
        <line x1={W - L} y1={0} x2={W} y2={L} stroke="#b03a2c" strokeWidth="1.6" />
      </g>

      {/* match lines between the two fracture faces */}
      <g stroke="#a9cfdf" strokeWidth="1" strokeDasharray="2 5" strokeLinecap="round" opacity="0.9">
        <line x1={145} y1={-8} x2={196} y2={-61} />
        <line x1={227} y1={74} x2={264} y2={33} />
      </g>
    </svg>
  );
}
