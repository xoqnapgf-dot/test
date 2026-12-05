import { useEffect, useState } from "react";
import { NAV } from "../data/content";

export default function Nav() {
  const [active, setActive] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setShown(window.scrollY > window.innerHeight * 0.7);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = NAV.find((n) => n.id === active);

  const go = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* progress hairline */}
      <div className="pointer-events-none fixed top-0 left-0 z-[70] h-[2px] w-full">
        <div
          className="bg-pupil h-full origin-left transition-transform duration-150"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* desktop rail */}
      <nav
        aria-label="章节导航"
        className={`fixed top-1/2 left-6 z-[65] hidden -translate-y-1/2 flex-col gap-[6px] transition-opacity duration-500 xl:flex ${
          shown ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {NAV.map((n) => {
          const on = n.id === active;
          return (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className="group flex items-center gap-3 py-[3px] text-left"
            >
              <span
                className={`block h-px transition-all duration-300 ${
                  on ? "bg-pupil w-7" : "bg-bone/25 group-hover:bg-bone/60 w-4"
                }`}
              />
              <span
                className={`mono text-[0.68rem] transition-colors ${
                  on ? "text-pupil" : "text-mute group-hover:text-bone-2"
                }`}
              >
                {n.n}
              </span>
              <span
                className={`text-[0.8rem] transition-colors ${
                  on ? "text-bone" : "text-mute group-hover:text-bone-2"
                }`}
              >
                {n.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* mobile / tablet top bar */}
      <div
        className={`fixed top-0 left-0 z-[65] w-full transition-transform duration-500 xl:hidden ${
          shown ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="bg-ink/85 hairline border-b backdrop-blur-md">
          <div className="mx-auto flex h-12 max-w-[1120px] items-center justify-between px-5">
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="serif text-bone text-[0.95rem]">
              召唤者备忘录
            </button>
            <button
              onClick={() => setOpen((v) => !v)}
              className="text-bone-2 flex items-center gap-2 text-[0.8rem]"
              aria-expanded={open}
            >
              <span className="mono text-pupil text-[0.68rem]">{current?.n ?? "—"}</span>
              <span>{current?.label ?? "目录"}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d={open ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
              </svg>
            </button>
          </div>
          {open && (
            <div className="hairline border-t">
              <div className="mx-auto grid max-w-[1120px] grid-cols-2 gap-x-6 px-5 py-3 sm:grid-cols-3">
                {NAV.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => go(n.id)}
                    className={`flex items-center gap-2 py-2 text-left text-[0.85rem] ${
                      n.id === active ? "text-pupil" : "text-bone-2"
                    }`}
                  >
                    <span className="mono text-[0.65rem] opacity-70">{n.n}</span>
                    {n.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
