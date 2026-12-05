import { useEffect, useRef, useState } from "react";

/**
 * 书挡 —— the page opens on 「昼」 and closes on its sunset.
 * Same grey-day plate as the cover; as the band scrolls through the viewport the dim sun is put out.
 */
export default function Bookend() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0.5);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setT(0.6);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when band top enters bottom of viewport, 1 when band bottom reaches ~ bottom of viewport
      const total = r.height + vh * 0.55;
      const p = (vh - r.top) / total;
      setT(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const dark = 0.25 + t * 0.62; // overlay opacity
  const sunGlow = Math.max(0, 1 - t * 1.25);

  return (
    <div ref={ref} className="relative mt-6 h-[78vh] min-h-[460px] w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover"
        style={{
          backgroundImage: "url(./images/hero-sky.jpg)",
          backgroundPosition: "72% 20%",
          transform: `scale(${1.04 + t * 0.06})`,
          transition: "transform 0.2s linear",
        }}
        aria-hidden
      />
      {/* a faint halo over the photo's sun that fades out */}
      <div
        className="absolute h-[36vmin] w-[36vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          left: "72%",
          top: "24%",
          background: "radial-gradient(circle, rgba(232,227,215,0.22) 0%, rgba(232,227,215,0) 65%)",
          opacity: sunGlow,
        }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-bg" style={{ opacity: dark }} aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-bg via-transparent to-bg" aria-hidden />

      <figure className="relative z-10 mx-auto flex h-full max-w-[1160px] flex-col justify-center px-6 md:px-10">
        <p className="font-mono text-[12px] tracking-[0.4em] text-ink-faint">卷三 · 日暮穷途</p>
        <blockquote className="mt-6 max-w-[15em] font-brush text-[clamp(2rem,5.4vw,3.8rem)] leading-[1.4] text-ink [text-shadow:0_2px_30px_rgba(0,0,0,0.7)]">
          他们不再会看见太阳，
          <br />
          也不会记得曾有光照耀过。
        </blockquote>
        <figcaption className="mt-6 max-w-[30em] text-[14px] leading-[1.9] text-ink-dim">
          书名「无光明昼」——昼而无光。读到这里，页面里那轮日影也已经落下去了。
        </figcaption>
      </figure>
    </div>
  );
}
