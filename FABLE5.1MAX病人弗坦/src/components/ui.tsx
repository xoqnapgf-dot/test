import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { TAG_MEANING, type EvidenceTag, type Quote as QuoteT } from "@/data/content";

/* ---------- 滚动揭示 ----------
 * IntersectionObserver 为主，另有一个共享的滚动/尺寸兜底检查：
 * 任何原因导致 IO 未触发时，元素进入视口后仍会被揭示。 */
const pending = new Set<HTMLElement>();
let scheduled = false;
let listening = false;

function show(el: HTMLElement) {
  el.classList.add("is-visible");
  pending.delete(el);
}
function sweep() {
  scheduled = false;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  pending.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.96 && r.bottom > 0) show(el);
  });
}
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(sweep);
}
function ensureListeners() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
}

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets = el.classList.contains("reveal") ? [el] : Array.from(el.querySelectorAll<HTMLElement>(".reveal"));
    if (typeof IntersectionObserver === "undefined") {
      targets.forEach((t) => t.classList.add("is-visible"));
      return;
    }
    ensureListeners();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            show(e.target as HTMLElement);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );
    targets.forEach((t) => {
      pending.add(t);
      io.observe(t);
    });
    // 初始可见的元素立即揭示；其余交给 IO 与兜底检查
    schedule();
    const safety = window.setTimeout(schedule, 1200);
    return () => {
      io.disconnect();
      window.clearTimeout(safety);
      targets.forEach((t) => pending.delete(t));
    };
  }, []);
  return ref;
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: 0 | 1 | 2 | 3 | 4 }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={cn("reveal", delay ? `reveal-delay-${delay}` : "", className)}>
      {children}
    </div>
  );
}

/* ---------- 章节 ---------- */
export function Section({ id, eyebrow, title, intro, children, className, tone = "paper" }: { id: string; eyebrow: string; title: string; intro?: ReactNode; children: ReactNode; className?: string; tone?: "paper" | "paper2" | "white" }) {
  const bg = tone === "paper2" ? "bg-paper-2" : tone === "white" ? "bg-white/60" : "bg-paper";
  return (
    <section id={id} className={cn("relative scroll-mt-20 py-16 sm:py-24", bg, className)}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal className="mb-10 sm:mb-14">
          <div className="flex items-center gap-3 text-xs tracking-[0.3em] text-ink-3">
            <span className="h-px w-8 bg-line" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{title}</h2>
          {intro && <div className="mt-4 max-w-3xl text-[15px] leading-8 text-ink-2 sm:text-base">{intro}</div>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

/* ---------- 证据标签 ---------- */
const TAG_STYLE: Record<EvidenceTag, string> = {
  实: "bg-[#e3efe4] text-[#2f6b3a] border-[#bcd8c0]",
  下: "bg-[#e6eef5] text-[#2e5a85] border-[#bfd3e6]",
  推: "bg-[#f3ecdc] text-[#7a5b1c] border-[#e3d2ad]",
  隐: "bg-[#ece8f3] text-[#5c4a8a] border-[#d6cde6]",
  缺: "bg-[#f0eeea] text-[#6f6a62] border-[#dcd7cf]",
};

export function Tag({ t, className }: { t: EvidenceTag; className?: string }) {
  return (
    <span title={TAG_MEANING[t]} className={cn("inline-flex h-5 items-center rounded border px-1.5 align-middle text-[11px] font-bold leading-none tracking-wider", TAG_STYLE[t], className)}>
      〔{t}〕
    </span>
  );
}

/* ---------- 阵营色 ---------- */
export const SIDE = {
  bingren: {
    name: "铜棺之主",
    text: "text-bronze",
    bg: "bg-bronze-soft",
    border: "border-[#e3d2ad]",
    dot: "bg-bronze",
    ring: "ring-bronze/30",
    grad: "from-[#f7efdf] to-[#fbf7ee]",
  },
  futan: {
    name: "弗坦",
    text: "text-sea",
    bg: "bg-sea-soft",
    border: "border-[#bfd6db]",
    dot: "bg-sea",
    ring: "ring-sea/30",
    grad: "from-[#e4eff1] to-[#f3f7f8]",
  },
} as const;

export function SideBadge({ side, children, className }: { side: "bingren" | "futan"; children?: ReactNode; className?: string }) {
  const s = SIDE[side];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wider", s.bg, s.text, s.border, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {children ?? s.name}
    </span>
  );
}

/* ---------- 引文 ---------- */
export function Quote({ q, side, compact }: { q: QuoteT; side?: "bingren" | "futan"; compact?: boolean }) {
  const bar = side === "futan" ? "border-sea-2" : side === "bingren" ? "border-bronze-2" : "border-line";
  return (
    <figure className={cn("border-l-2 pl-4", bar)}>
      <blockquote className={cn("text-ink leading-8", compact ? "text-[14.5px]" : "text-[15.5px]")}>
        <span className="quote-mark">{q.text}</span>
      </blockquote>
      <figcaption className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-3">
        <span>—— {q.source}</span>
        {q.verified && <span className="rounded bg-[#e3efe4] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-[#2f6b3a]">本次已逐字核对</span>}
      </figcaption>
    </figure>
  );
}

/* ---------- 置信度条 ---------- */
export function ConfidenceBar({ value, label, tone = "bingren" }: { value: number; label?: string; tone?: "bingren" | "futan" | "neutral" }) {
  const pct = Math.round(value * 100);
  const color = tone === "bingren" ? "bg-bronze" : tone === "futan" ? "bg-sea" : "bg-ink-3";
  return (
    <div>
      {label && (
        <div className="mb-1 flex items-center justify-between text-xs text-ink-3">
          <span>{label}</span>
          <span className="num font-bold text-ink-2">{pct}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-paper-3">
        <div className={cn("h-full rounded-full transition-[width] duration-700", color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ---------- 小卡片 ---------- */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-line bg-white/70 p-5 shadow-[var(--shadow-soft)] backdrop-blur-sm sm:p-6", className)}>{children}</div>;
}
