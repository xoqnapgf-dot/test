import { useState } from "react";
import { author, collection } from "../lib/essay";
import { goTo } from "./Header";

/** 逐字入场 */
function Chars({ text, start, cls }: { text: string; start: number; cls?: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span key={i} className={"hero-char " + (cls ?? "")} style={{ animationDelay: `${start + i * 0.09}s` }}>
          {ch}
        </span>
      ))}
    </>
  );
}

type K = "free" | "abs" | "no";
const L: [K, string][] = [
  ["free", "自由"],
  ["no", "不"],
  ["abs", "绝对"],
];
const R: [K, string][] = [
  ["abs", "绝对"],
  ["no", "不"],
  ["free", "自由"],
];

/** 标题的回文结构小图解：自由·不·绝对 ⇄ 绝对·不·自由 */
function Chiasmus() {
  const [hv, setHv] = useState<K | null>(null);
  const chip = (k: K, t: string, side: string) => (
    <button
      key={side + k}
      type="button"
      onPointerEnter={() => setHv(k)}
      onPointerLeave={() => setHv(null)}
      onFocus={() => setHv(k)}
      onBlur={() => setHv(null)}
      onClick={() => setHv(hv === k ? null : k)}
      aria-pressed={hv === k}
      className={
        "min-h-[2.5rem] rounded-[3px] border px-3.5 py-1 text-[0.98rem] tracking-[0.14em] transition-all duration-300 " +
        (hv === k
          ? "scale-[1.06] border-accent bg-accent font-semibold"
          : "border-rule text-ink hover:border-accent")
      }
      style={hv === k ? { color: "var(--accent-ink)" } : undefined}
    >
      {t}
    </button>
  );
  return (
    <div className="mt-10 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-2.5" role="group" aria-label="标题的对称结构">
      <div className="flex gap-2 sm:gap-2.5">{L.map(([k, t]) => chip(k, t, "l"))}</div>
      <span className="px-1.5 text-[1.15rem] leading-none text-accent" style={{ fontFamily: "var(--font-brush)" }} aria-hidden="true">
        即
      </span>
      <div className="flex gap-2 sm:gap-2.5">{R.map(([k, t]) => chip(k, t, "r"))}</div>
    </div>
  );
}

export default function Hero() {
  const [freed, setFreed] = useState(false);
  const [landed, setLanded] = useState(false);

  return (
    <section
      id="top"
      data-sec="top"
      data-c="0,0"
      className="relative z-10 flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 pb-24 pt-28 md:px-8"
    >
      <div className="sun" aria-hidden="true" />
      <div className="sun-disc" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-[72rem]">
        <p
          className="mb-7 flex items-center gap-4 text-[0.82rem] font-semibold tracking-[0.5em] text-accent"
          style={{ animation: "fade-up 1s ease 0.1s both" }}
        >
          <span className="inline-block h-px w-10 bg-current opacity-60" />
          {collection}
        </p>

        <h1 className="hero-title" aria-label="《自由不绝对，即绝对不自由》">
          <span className="hero-line" aria-hidden="true">
            <Chars text="《" start={0.25} cls="bk" />
            <Chars text="自由" start={0.34} />
            <Chars text="不" start={0.52} />
            <Chars text="绝对" start={0.61} cls="em" />
            <Chars text="，" start={0.79} />
          </span>
          <span
            className={"hero-line" + (landed ? " landed" : "") + (freed ? " freed" : "")}
            aria-hidden="true"
            onClick={() => setFreed((v) => !v)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setFreed(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setFreed(false)}
            style={{ cursor: "pointer" }}
          >
            <Chars text="即" start={1.0} />
            <Chars text="绝对" start={1.09} cls="em" />
            <Chars text="不" start={1.27} />
            <Chars text="自由" start={1.36} />
            <Chars text="》" start={1.54} cls="bk" />
            <i className="hero-bars" onAnimationEnd={() => setLanded(true)} />
          </span>
        </h1>

        <p
          className="mt-8 text-[1.15rem] tracking-[0.4em] text-muted"
          style={{ animation: "fade-up 1s ease 2.2s both", fontFamily: "var(--font-brush)" }}
        >
          {author}
        </p>

        <div style={{ animation: "fade-up 1s ease 2.5s both" }}>
          <Chiasmus />
          <p className="mt-3 text-[0.78rem] tracking-[0.16em] text-faint">
            标题是一个回文：触碰词语，看它在两端互相映照。栅栏落在“绝对不自由”上，轻触可拨开。
          </p>
        </div>

        <button
          type="button"
          onClick={() => goTo("prelude")}
          className="group mt-14 inline-flex items-center gap-4 text-[0.82rem] tracking-[0.4em] text-muted transition-colors hover:text-accent"
          style={{ animation: "fade-up 1s ease 2.8s both" }}
        >
          <span className="relative block h-12 w-px overflow-hidden bg-rule">
            <i className="absolute inset-0 block bg-accent" style={{ animation: "cue 2.4s ease-in-out infinite" }} />
          </span>
          向下阅读
        </button>
      </div>
    </section>
  );
}
