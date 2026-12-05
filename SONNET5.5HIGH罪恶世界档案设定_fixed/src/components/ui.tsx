import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import Doodle from "./Doodle";
import { PORTRAIT } from "../assets";
import { parseTag, TAG_NAME, type Tag } from "../data/types";

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ───── 揭示:上浮 ───── */
export function Rise({
  children,
  delay = 0,
  y = 26,
  className = "",
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-8% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ───── 揭示:显影(像相纸慢慢显出来) ───── */
export function Develop({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0.0, filter: "grayscale(1) brightness(0.35) blur(8px)" }}
      whileInView={{ opacity: 1, filter: "grayscale(0) brightness(1) blur(0px)" }}
      viewport={{ once: true, margin: "-6% 0px" }}
      transition={{ duration: 1.6, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/* ───── 揭示:打字机 ───── */
export function Typed({ text, className = "", speed = 42, delay = 0 }: { text: string; className?: string; speed?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-6% 0px" });
  const [n, setN] = useState(reduced() ? text.length : 0);
  useEffect(() => {
    if (!inView || n >= text.length) return;
    let i = 0;
    let iv: ReturnType<typeof setInterval>;
    const t = setTimeout(() => {
      iv = setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) clearInterval(iv);
      }, speed);
    }, delay);
    return () => {
      clearTimeout(t);
      clearInterval(iv);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, text]);
  return (
    <span ref={ref} className={className}>
      {text.slice(0, n)}
      <span className="invisible">{text.slice(n)}</span>
    </span>
  );
}

/* ───── 来源标记 ───── */
const TAGSTYLE: Record<Tag, string> = {
  原: "bg-[#2a3c48] text-[#b2cddd]",
  新: "bg-[#1c3a2b] text-[#92d8b2]",
  待: "bg-[#4b3413] text-[#f3c67d]",
};
export function TagChip({ tag, className = "" }: { tag: Tag; className?: string }) {
  return (
    <span
      title={TAG_NAME[tag]}
      className={`inline-flex shrink-0 items-center rounded-[3px] px-[5px] text-[10px] font-black leading-[17px] tracking-wider align-[2px] ${TAGSTYLE[tag]} ${className}`}
    >
      {tag}
    </span>
  );
}

/* ───── 涂黑 ───── */
export function Redact({ children, on }: { children: ReactNode; on: boolean }) {
  const [open, setOpen] = useState(false);
  if (!on) return <>{children}</>;
  return (
    <span
      role="button"
      tabIndex={0}
      title="点击揭开"
      className={`redact ${open ? "open" : ""}`}
      onClick={() => setOpen(true)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen(true)}
    >
      {children}
    </span>
  );
}

/* ───── 带标记的条目 ───── */
export function Item({ s, redact = false, className = "" }: { s: string; redact?: boolean; className?: string }) {
  const { tag, text } = parseTag(s);
  return (
    <span className={className}>
      {tag && (
        <>
          <TagChip tag={tag} />{" "}
        </>
      )}
      <Redact on={redact}>{text}</Redact>
    </span>
  );
}

/* ───── 章节标题 ───── */
export function SectionHead({
  no,
  en,
  title,
  note,
  className = "",
}: {
  no: string;
  en: string;
  title: string;
  note?: string;
  className?: string;
}) {
  return (
    <div className={`relative mb-10 md:mb-14 ${className}`}>
      <Rise>
        <div className="flex items-end gap-4 md:gap-6">
          <span
            className="typed select-none text-[64px] font-bold leading-[0.8] md:text-[104px]"
            style={{ color: "transparent", WebkitTextStroke: "1px rgba(230,169,87,.55)" }}
          >
            {no}
          </span>
          <div className="pb-1">
            <div className="typed mb-1 text-[11px] uppercase tracking-[0.34em] text-amber/80 md:text-xs">{en}</div>
            <h2 className="text-[34px] font-black leading-none tracking-[0.06em] text-paper md:text-[56px]">{title}</h2>
          </div>
        </div>
      </Rise>
      {note && (
        <Rise delay={0.15}>
          <div className="hand mt-4 -rotate-1 pl-1 text-[22px] text-blood md:ml-[132px] md:mt-3 md:text-[26px]" style={{ filter: "brightness(1.35)" }}>
            {note}
          </div>
        </Rise>
      )}
      <div className="hairline mt-6" />
    </div>
  );
}

/* ───── 图章 / 胶带 ───── */
export function Stamp({ children, className = "", ink = false, rot = -7 }: { children: ReactNode; className?: string; ink?: boolean; rot?: number }) {
  return (
    <span className={`stamp ${ink ? "stamp-ink" : ""} ${className}`} style={{ transform: `rotate(${rot}deg)` }}>
      {children}
    </span>
  );
}
export const Tape = ({ className = "", rot = -4 }: { className?: string; rot?: number }) => (
  <span className={`tape ${className}`} style={{ transform: `rotate(${rot}deg)` }} />
);

/* ───── 人物头像:有照片用照片,没有就是“无照片”的相纸 + 圆珠笔信物 ───── */
export function Portrait({
  id,
  token,
  className = "",
  dead = false,
}: {
  id: string;
  token: string;
  className?: string;
  dead?: boolean;
}) {
  const p = PORTRAIT[id];
  if (p) {
    return (
      <div className={`photo ${className}`}>
        <img src={p.src} alt="" loading="lazy" style={{ objectPosition: p.pos, transform: p.scale ? `scale(${p.scale})` : undefined, transformOrigin: p.origin }} />
      </div>
    );
  }
  return (
    <div
      className={`photo grid place-items-center ${className}`}
      style={{
        background:
          "radial-gradient(90% 80% at 50% 38%, #cfc7b4 0%, #a9a18f 70%, #8c8574 100%), repeating-linear-gradient(0deg, rgba(0,0,0,.05) 0 2px, transparent 2px 4px)",
        filter: dead ? "grayscale(.6)" : undefined,
      }}
    >
      <Doodle name={token} className="h-[52%] w-[52%] text-biro opacity-90" />
      <span className="typed absolute bottom-2 left-0 right-0 text-center text-[9px] uppercase tracking-[0.3em] text-black/45">no photo on file</span>
    </div>
  );
}
