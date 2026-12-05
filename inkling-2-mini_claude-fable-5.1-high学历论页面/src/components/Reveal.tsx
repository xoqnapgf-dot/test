import { useEffect, useRef, type ReactNode } from "react";

type Tag = "div" | "p" | "section" | "header";

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: Tag;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      el.classList.add("is-in");
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("is-in");
            obs.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const common = {
    ref,
    className: `reveal ${className}`.trim(),
    style: delay ? { transitionDelay: `${delay}ms` } : undefined,
  } as const;

  if (Tag === "p") return <p {...common}>{children}</p>;
  if (Tag === "section") return <section {...common}>{children}</section>;
  if (Tag === "header") return <header {...common}>{children}</header>;
  return <div {...common}>{children}</div>;
}
