import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { GRADES, VERACITY, type Grade } from "../data/ims";

/* ---------------- 权限上下文（浏览演示用） ---------------- */
export const ClearanceContext = createContext<{
  level: 2 | 4;
  setLevel: (l: 2 | 4) => void;
}>({ level: 4, setLevel: () => {} });

export const useClearance = () => useContext(ClearanceContext);

/** 在 L2 视角下显示为涂黑条的内容 */
export function Redacted({ children }: { children: ReactNode }) {
  const { level } = useClearance();
  if (level >= 4) return <>{children}</>;
  return (
    <span className="redacted-bar px-1" title="权限不足：需要 L4">
      {children}
    </span>
  );
}

/* ---------------- 滚动显现 ---------------- */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: 0 | 1 | 2 | 3 | 4;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const d = delay ? ` rv-d${delay}` : "";
  return (
    <Tag ref={ref as never} className={`rv${d} ${className}`}>
      {children}
    </Tag>
  );
}

/* ---------------- 区块标题 ---------------- */
export function SectionHead({
  index,
  code,
  title,
  en,
  desc,
}: {
  index: string;
  code: string;
  title: string;
  en: string;
  desc?: string;
}) {
  return (
    <Reveal className="mb-10 md:mb-14">
      <div className="flex items-end gap-4 md:gap-6">
        <span className="font-display text-5xl md:text-7xl font-bold leading-none text-line2 select-none">
          {index}
        </span>
        <div className="pb-1 min-w-0">
          <div className="font-mono text-[10px] md:text-xs tracking-[0.3em] text-brass mb-1.5">
            {code}
          </div>
          <h2 className="font-display text-2xl md:text-4xl font-bold tracking-wide text-ink">
            {title}
            <span className="ml-3 hidden sm:inline text-sm md:text-base font-medium text-faint tracking-[0.2em] uppercase">
              {en}
            </span>
          </h2>
        </div>
      </div>
      {desc && (
        <p className="mt-4 max-w-3xl text-sm md:text-[15px] leading-7 text-dim">
          {desc}
        </p>
      )}
      <div className="mt-5 h-px w-full bg-gradient-to-r from-brass/60 via-line to-transparent" />
    </Reveal>
  );
}

/* ---------------- 数字滚动 ---------------- */
export function CountUp({ to, duration = 1600 }: { to: number; duration?: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting && !started.current) {
          started.current = true;
          const t0 = performance.now();
          const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(to * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration]);
  return <span ref={ref}>{val.toLocaleString("en-US")}</span>;
}

/* ---------------- UTC 时钟 ---------------- */
export function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  const utc = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
  const gva = new Date(now.getTime() + 3600 * 1000);
  const gvaStr = `${pad(gva.getUTCHours())}:${pad(gva.getUTCMinutes())}`;
  const date = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`;
  return { utc, gva: gvaStr, date };
}

/* ---------------- 打字机 ---------------- */
export function Typewriter({ text, speed = 90 }: { text: string; speed?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const id = setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          clearInterval(id);
          return v;
        }
        return v + 1;
      });
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return (
    <span>
      {text.slice(0, n)}
      <span className="type-cursor text-brass">▍</span>
    </span>
  );
}

/* ---------------- 徽章 ---------------- */
export function GradeSlip({ grade, small = false }: { grade: Grade; small?: boolean }) {
  const g = GRADES.find((x) => x.grade === grade)!;
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-display font-semibold border ${
        small ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-0.5"
      }`}
      style={{ color: g.color, borderColor: `${g.color}55`, background: `${g.color}12` }}
    >
      <span className="w-1.5 h-1.5" style={{ background: g.color }} />
      {g.grade} · {g.slip}
    </span>
  );
}

export function VeracityBadge({ code }: { code: string }) {
  const v = VERACITY.find((x) => x.code === code)!;
  return (
    <span
      className="inline-flex items-center justify-center w-6 h-6 font-display font-bold text-xs border"
      style={{ color: v.color, borderColor: `${v.color}66`, background: `${v.color}10` }}
      title={`${v.code} · ${v.name}`}
    >
      {v.code}
    </span>
  );
}

export function Chip({ children, tone = "dim" }: { children: ReactNode; tone?: "dim" | "brass" | "teal" }) {
  const c =
    tone === "brass"
      ? "text-brass border-brass/40 bg-brass/5"
      : tone === "teal"
      ? "text-teal border-teal/40 bg-teal/5"
      : "text-dim border-line bg-panel";
  return (
    <span className={`inline-block border px-2 py-0.5 text-[11px] font-mono tracking-wider ${c}`}>
      {children}
    </span>
  );
}

/* ---------------- 印章 ---------------- */
export function Stamp({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div
      className={`stamp inline-block px-3 py-1.5 text-alert/80 text-xs md:text-sm font-bold -rotate-6 select-none ${className}`}
    >
      {text}
    </div>
  );
}