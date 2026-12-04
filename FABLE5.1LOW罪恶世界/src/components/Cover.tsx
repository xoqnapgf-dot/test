import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { book, CASE_NO, ARCHIVE_UNIT, chapters, totalPages } from "../lib/book";

interface Props {
  onOpen: () => void;
  hasProgress: boolean;
}

export default function Cover({ onOpen, hasProgress }: Props) {
  const [opening, setOpening] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [7, -7]), { stiffness: 80, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-9, 9]), { stiffness: 80, damping: 18 });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
      my.set(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const leave = () => {
      mx.set(0);
      my.set(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [mx, my]);

  const open = () => {
    if (opening) return;
    setOpening(true);
    setTimeout(onOpen, 1150);
  };

  return (
    <div ref={wrap} className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 py-10 select-none">
      {/* scene */}
      <div style={{ perspective: 1600 }} className="relative w-full max-w-[560px]">
        <motion.div
          style={{ rotateX: opening ? 0 : rx, rotateY: opening ? 0 : ry, transformStyle: "preserve-3d" }}
          initial={{ y: 40, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative mx-auto aspect-[3/4.1] w-full"
        >
          {/* inner sheets (revealed when opened) */}
          <div className="paper absolute inset-[3%] rounded-[3px] overflow-hidden" style={{ transform: "translateZ(-4px)" }}>
            <div className="paper-under" />
            <div className="absolute inset-0 p-[8%] flex flex-col">
              <div className="typewriter text-[10px] sm:text-xs text-[color:var(--ink-faint)] tracking-widest uppercase">Case File · {CASE_NO}</div>
              <div className="mt-6 text-2xl sm:text-3xl font-bold tracking-[0.35em]">案 卷 目 录</div>
              <div className="mt-3 h-px bg-[color:var(--ink)]/50" />
              <div className="hand mt-6 space-y-2 text-[13px] sm:text-sm text-[color:var(--ink-soft)]">
                {chapters.slice(0, 9).map((c) => (
                  <div key={c.id} className="flex justify-between">
                    <span>{c.label}　{c.title}</span>
                    <span className="typewriter">{String(c.pageStart).padStart(3, "0")}</span>
                  </div>
                ))}
                <div className="text-center tracking-[0.5em]">……</div>
              </div>
            </div>
          </div>
          <div className="paper absolute inset-[3%] translate-x-[6px] translate-y-[5px] -rotate-[0.7deg] rounded-[3px]" style={{ transform: "translateZ(-8px) rotate(-0.8deg) translate(7px, 6px)" }} />

          {/* front cover */}
          <motion.div
            className="kraft absolute inset-0 rounded-[4px] origin-left"
            style={{ transformStyle: "preserve-3d", backfaceVisibility: "hidden" }}
            animate={opening ? { rotateY: -168, x: -8 } : { rotateY: 0, x: 0 }}
            transition={{ duration: 1.25, ease: [0.55, 0.05, 0.25, 1] }}
          >
            {/* cover material details */}
            <div className="absolute inset-0 rounded-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18),inset_0_-40px_80px_rgba(0,0,0,0.18),0_30px_60px_rgba(0,0,0,0.55),0_8px_18px_rgba(0,0,0,0.4)]" />
            <div className="absolute left-0 top-0 bottom-0 w-[14px] bg-gradient-to-r from-black/35 via-black/10 to-transparent rounded-l-[4px]" />
            {/* worn corner */}
            <div className="absolute right-0 bottom-0 w-20 h-20 bg-[radial-gradient(circle_at_100%_100%,rgba(70,45,20,0.35),transparent_70%)]" />

            {/* tab */}
            <div className="kraft absolute -top-[22px] right-[12%] h-[26px] w-[32%] rounded-t-[5px] shadow-[0_-2px_6px_rgba(0,0,0,0.25)] flex items-center justify-center">
              <span className="hand-mono text-[11px] sm:text-xs text-[#3a2a16] tracking-widest">第一卷 / VOL. I</span>
            </div>

            {/* top-left archive stamp */}
            <div className="absolute left-[7%] top-[5.5%] typewriter text-[9px] sm:text-[11px] leading-[1.6] text-[#3b2a16]/80">
              <div>{ARCHIVE_UNIT}</div>
              <div>档案号 NO. {CASE_NO}</div>
              <div>页数 PP. {String(totalPages).padStart(3, "0")}</div>
            </div>

            {/* classification round stamp */}
            <div className="absolute right-[6%] top-[5%] rotate-[12deg]">
              <div className="stamp stamp-round !text-[11px] sm:!text-[13px]">
                <span className="text-[0.75em] tracking-[0.2em]">渡州市公安局</span>
                <span className="my-[2px] text-[1.5em] font-bold tracking-[0.35em] text-indent-0">机密</span>
                <span className="text-[0.7em] tracking-[0.2em]">刑侦支队 · 档案</span>
              </div>
            </div>

            {/* main label */}
            <div className="label absolute left-[12%] right-[12%] top-[31%] px-5 sm:px-7 pt-5 pb-6 sm:pt-7 sm:pb-8 rotate-[-0.6deg]">
              <div className="typewriter text-[10px] sm:text-[11px] text-[color:var(--ink-faint)] tracking-[0.3em]">CASE FILE · 卷宗</div>
              <div className="mt-3 text-[2.1rem] sm:text-[2.7rem] font-bold leading-none tracking-[0.18em] text-[color:var(--ink)]">
                {book.title}
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-base sm:text-lg tracking-[0.25em] font-bold">{book.volume.split("　")[0]}</span>
                <span className="text-xl sm:text-2xl tracking-[0.2em]">{book.volume.split("　")[1]}</span>
              </div>
              <div className="hand mt-4 text-sm sm:text-base text-[color:var(--ink-soft)]">{book.genre}</div>
              <div className="hand mt-1 text-[13px] sm:text-sm text-[color:var(--red)]/90">{book.epigraph}</div>
            </div>

            {/* small bottom stamp */}
            <div className="absolute left-[12%] bottom-[12%] rotate-[-7deg]">
              <span className="stamp stamp-blue text-xs sm:text-sm !border-2">内部资料 · 禁止外传</span>
            </div>

            {/* handwritten date */}
            <div className="hand absolute right-[10%] bottom-[9%] text-right text-[13px] sm:text-sm text-[#2b1f12]/85 rotate-[2deg]">
              <div>立卷：二〇二六年五月十三日</div>
              <div>结卷：二〇二六年六月一日</div>
            </div>

            {/* twine closure */}
            <TwineClosure opening={opening} />
          </motion.div>
        </motion.div>
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: opening ? 0 : 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="relative mt-10 flex flex-col items-center gap-3"
      >
        <button onClick={open} className="btn-paper rounded-sm px-8 py-3 text-base tracking-[0.35em] font-bold">
          {hasProgress ? "继续调阅" : "开启卷宗"}
        </button>
        <div className="typewriter text-[11px] text-[#d9c7a6]/55 tracking-[0.3em]">
          CLICK TO UNTIE · 解开线扣开启
        </div>
      </motion.div>
    </div>
  );
}

function TwineClosure({ opening }: { opening: boolean }) {
  return (
    <svg className="absolute right-[-3%] top-[62%] w-[22%] h-[18%] overflow-visible" viewBox="0 0 120 100" fill="none">
      <defs>
        <radialGradient id="btn" cx="40%" cy="35%">
          <stop offset="0%" stopColor="#d9b98a" />
          <stop offset="70%" stopColor="#9a7444" />
          <stop offset="100%" stopColor="#5b4225" />
        </radialGradient>
      </defs>
      {/* twine */}
      <motion.path
        d="M22 50 C 40 20, 80 20, 98 50 S 40 80, 22 50 M 98 50 C 110 60, 110 40, 98 50"
        stroke="#e9dcc0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="400"
        style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.6))" }}
        initial={{ strokeDashoffset: 0, opacity: 1 }}
        animate={opening ? { strokeDashoffset: 400, opacity: 0 } : { strokeDashoffset: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
      />
      <motion.path
        d="M22 50 C 40 20, 80 20, 98 50 S 40 80, 22 50"
        stroke="#b79f73"
        strokeWidth="0.8"
        strokeDasharray="3 4"
        initial={{ opacity: 0.9 }}
        animate={opening ? { opacity: 0 } : { opacity: 0.9 }}
        transition={{ duration: 0.5 }}
      />
      {/* buttons */}
      <g style={{ filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.5))" }}>
        <circle cx="22" cy="50" r="9" fill="url(#btn)" />
        <circle cx="22" cy="50" r="2" fill="#2d1f12" />
        <circle cx="98" cy="50" r="9" fill="url(#btn)" />
        <circle cx="98" cy="50" r="2" fill="#2d1f12" />
      </g>
    </svg>
  );
}
