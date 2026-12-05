import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export function SealMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
    >
      <path d="M4 4h16v16H4z" opacity="0.45" />
      <path d="M8 4v16M16 4v16M4 8h16M4 16h16" opacity="0.22" />
      <path d="m12 5.5 5.5 6.5L12 18.5 6.5 12 12 5.5Z" />
      <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Brand({
  onClick,
  compact = false,
}: {
  onClick?: () => void;
  compact?: boolean;
}) {
  const content = (
    <>
      <span className="brand-seal">
        <SealMark />
      </span>
      <span>
        <span className="brand-name">神盒世界</span>
        {!compact && <span className="brand-sub">THE BOX OF GODS · ATLAS</span>}
      </span>
    </>
  );
  if (onClick) {
    return (
      <button className="brand" onClick={onClick} aria-label="回到页面顶部">
        {content}
      </button>
    );
  }
  return (
    <a className="brand" href="#top" aria-label="神盒世界 · 首页">
      {content}
    </a>
  );
}

type GlyphVariant = "ring" | "cube" | "spire" | "eye" | "wave" | "question" | "triad" | "scribe";

export function Glyph({
  variant = "ring",
  className = "",
}: {
  variant?: GlyphVariant;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.9"
      aria-hidden="true"
    >
      {variant === "ring" && (
        <>
          <circle cx="32" cy="32" r="22" opacity="0.55" />
          <circle cx="32" cy="32" r="13" />
          <circle cx="32" cy="32" r="4.5" />
          <path d="M32 2v13M32 49v13M2 32h13M49 32h13" opacity="0.5" />
          <path d="M13 13l8 8M43 43l8 8M51 13l-8 8M21 43l-8 8" opacity="0.25" />
        </>
      )}
      {variant === "cube" && (
        <>
          <path d="m32 5 23 13v28L32 59 9 46V18L32 5Z" opacity="0.6" />
          <path d="m32 5 23 13-23 13L9 18 32 5Z" />
          <path d="M32 31v28M9 18v28l23 13 23-13V18" />
          <path d="m22 11 22 12v24" opacity="0.3" />
        </>
      )}
      {variant === "spire" && (
        <>
          <path d="M32 3v58" opacity="0.4" />
          <path d="m32 5 18 22-18 9-18-9L32 5Z" />
          <path d="m14 45 18 9 18-9" opacity="0.6" />
          <path d="M8 55h48M14 27h36" opacity="0.3" />
          <circle cx="32" cy="27" r="2.2" fill="currentColor" stroke="none" />
        </>
      )}
      {variant === "eye" && (
        <>
          <path d="M5 32s10-16 27-16 27 16 27 16-10 16-27 16S5 32 5 32Z" opacity="0.6" />
          <circle cx="32" cy="32" r="8.5" />
          <circle cx="32" cy="32" r="2.5" fill="currentColor" stroke="none" />
          <path d="M32 4v8M32 52v8M8 8l6 6M50 50l6 6M56 8l-6 6M14 50l-6 6" opacity="0.25" />
        </>
      )}
      {variant === "wave" && (
        <>
          <path d="M5 23c8-8 16-8 24 0s16 8 24 0" />
          <path d="M5 32c8-8 16-8 24 0s16 8 24 0" opacity="0.65" />
          <path d="M5 41c8-8 16-8 24 0s16 8 24 0" opacity="0.35" />
          <path d="M32 4v8M32 52v8" opacity="0.35" />
          <circle cx="32" cy="32" r="1.8" fill="currentColor" stroke="none" />
        </>
      )}
      {variant === "question" && (
        <>
          <circle cx="32" cy="32" r="25" opacity="0.3" strokeDasharray="2 5" />
          <path d="M24 24c0-6 4-9 9-9s9 3.5 9 8.5c0 4.5-3.5 6.3-7.5 8.5-2.5 1.4-2.5 3.2-2.5 5.5v2" />
          <circle cx="32" cy="48.5" r="2" fill="currentColor" stroke="none" />
          <path d="M5 12l5 5M59 12l-5 5M5 52l5-5M59 52l-5-5" opacity="0.4" />
        </>
      )}
      {variant === "triad" && (
        <>
          <path d="M32 7 57 51H7L32 7Z" opacity="0.5" />
          <circle cx="32" cy="29" r="11" />
          <path d="M32 22v14M26 36l6-7 6 7" />
          <circle cx="32" cy="7" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="57" cy="51" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="7" cy="51" r="2.2" fill="currentColor" stroke="none" />
        </>
      )}
      {variant === "scribe" && (
        <>
          <path d="M16 8h28v48H22a6 6 0 0 1-6-6V8Z" opacity="0.6" />
          <path d="M22 8v48M28 18h10M28 25h10M28 32h6" />
          <path d="m44 33 6-3v13l-6 3V33Z" opacity="0.5" />
        </>
      )}
    </svg>
  );
}

export function variantForCategory(category: string): GlyphVariant {
  switch (category) {
    case "阶段":
      return "ring";
    case "结构":
      return "cube";
    case "存在":
      return "eye";
    case "要素":
      return "triad";
    case "终末":
      return "question";
    default:
      return "scribe";
  }
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article" | "li" | "span";
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("is-in");
      return;
    }
    const observer = new IntersectionObserver(
      (records) => {
        records.forEach((record) => {
          if (record.isIntersecting) {
            node.classList.add("is-in");
            observer.unobserve(node);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <Tag
      ref={ref as never}
      className={`reveal ${className}`}
      style={{ "--delay": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  english,
  intro,
  side,
}: {
  eyebrow: string;
  title: ReactNode;
  english?: string;
  intro?: ReactNode;
  side?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow" style={{ marginBottom: 20 }}>
          {eyebrow}
        </div>
        <h2 className="display-title">
          {title}
          {english && <small>{english}</small>}
        </h2>
      </div>
      {(intro || side) && (
        <div className="section-intro offset">
          {side}
          {intro}
        </div>
      )}
    </div>
  );
}

export function TextLink({
  children,
  onClick,
  href,
  external,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  external?: boolean;
}) {
  if (href) {
    return (
      <a
        className="text-link inline-flex items-center gap-1.5 border-b border-[rgba(200,169,110,0.3)] pb-0.5 text-[11px] tracking-[0.08em] text-[rgba(200,169,110,0.85)] transition-colors hover:text-[#ecdcb4]"
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer noopener" : undefined}
      >
        {children}
        <ArrowUpRight size={12} aria-hidden="true" />
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 border-b border-[rgba(200,169,110,0.3)] pb-0.5 text-[11px] tracking-[0.08em] text-[rgba(200,169,110,0.85)] transition-colors hover:text-[#ecdcb4]"
    >
      {children}
      <ArrowUpRight size={12} aria-hidden="true" />
    </button>
  );
}
