import { TITLE, AUTHOR } from "../content";

type Props = { charCount: number; minutes: number };

function Ch({ c, d, cls = "" }: { c: string; d: number; cls?: string }) {
  return (
    <span className={`ink-char ${cls}`} style={{ ["--d" as string]: `${d}ms` }}>
      {c}
    </span>
  );
}

export default function Hero({ charCount, minutes }: Props) {
  const free = "text-accent flicker";
  const abs = "text-ink";
  const neg = "text-mute";
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-24 pt-24">
      <h1 className="sr-only">
        {TITLE} {AUTHOR}
      </h1>

      {/* 顶部题签 */}
      <div className="reveal in mb-8 flex items-center gap-3 sm:mb-12" style={{ ["--d" as string]: "200ms" }}>
        <span className="h-px w-8 bg-[var(--line-strong)] sm:w-14" />
        <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.42em] text-mute sm:text-[11px]">适之选集<span className="hidden sm:inline"> · Selected Essays</span></span>
        <span className="h-px w-8 bg-[var(--line-strong)] sm:w-14" />
      </div>

      {/* 回文交错：自由不绝对 ⟷ 绝对不自由 */}
      <div
        aria-hidden
        className="relative select-none font-brush leading-none"
        style={{ fontSize: "clamp(2.6rem, min(15.5vw, 13.5svh), 8.6rem)" }}
      >
        <div className="grid grid-cols-[2em_1em_2em] gap-x-[0.22em] whitespace-nowrap text-center">
          <span className={free}>
            <Ch c="自" d={300} />
            <Ch c="由" d={420} />
          </span>
          <span className={neg}>
            <Ch c="不" d={560} />
          </span>
          <span className={abs}>
            <Ch c="绝" d={680} />
            <Ch c="对" d={800} />
          </span>
        </div>

        <div className="relative h-[0.9em]">
          <svg viewBox="0 0 544 90" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <linearGradient id="gFree" x1="0" x2="1">
                <stop offset="0" stopColor="var(--accent)" stopOpacity="1" />
                <stop offset="1" stopColor="var(--accent)" stopOpacity=".55" />
              </linearGradient>
            </defs>
            {/* 自由 → 自由 */}
            <path
              d="M100 6 C 200 30, 344 60, 444 84"
              stroke="url(#gFree)"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              className="draw in"
              style={{ ["--len" as string]: 380, ["--d" as string]: "1500ms" }}
              vectorEffect="non-scaling-stroke"
            />
            {/* 绝对 → 绝对 */}
            <path
              d="M444 6 C 344 30, 200 60, 100 84"
              stroke="var(--ink)"
              strokeOpacity=".55"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
              strokeDasharray="1 0"
              className="draw in"
              style={{ ["--len" as string]: 380, ["--d" as string]: "1750ms" }}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            className="stamp in seal absolute left-1/2 top-1/2 grid h-[1.6em] w-[1.6em] -translate-x-1/2 -translate-y-1/2 place-items-center text-[0.36em]"
            style={{ ["--d" as string]: "2300ms" }}
          >
            即
          </span>
        </div>

        <div className="grid grid-cols-[2em_1em_2em] gap-x-[0.22em] whitespace-nowrap text-center">
          <span className={abs}>
            <Ch c="绝" d={1000} />
            <Ch c="对" d={1120} />
          </span>
          <span className={neg}>
            <Ch c="不" d={1240} />
          </span>
          <span className={free}>
            <Ch c="自" d={1360} />
            <Ch c="由" d={1480} />
          </span>
        </div>
      </div>

      {/* 完整题目（原文）与作者 */}
      <div className="reveal in mt-10 flex flex-col items-center text-center sm:mt-14" style={{ ["--d" as string]: "2200ms" }}>
        <p className="font-serif text-[15px] tracking-[0.18em] text-ink sm:text-lg">{TITLE}</p>
        <p className="mt-3 font-serif text-sm tracking-[0.5em] text-mute">{AUTHOR}</p>
      </div>

      <div
        className="reveal in mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-mute sm:mt-10"
        style={{ ["--d" as string]: "2600ms" }}
      >
        <span>{charCount.toLocaleString("zh-CN")} 字</span>
        <span className="h-1 w-1 rounded-full bg-accent" />
        <span>约 {minutes} 分钟</span>
        <span className="h-1 w-1 rounded-full bg-accent" />
        <span>序 + 五章</span>
      </div>

      <a
        href="#ch-0"
        className="reveal in absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-mute transition hover:text-accent"
        style={{ ["--d" as string]: "3000ms" }}
        aria-label="开始阅读"
      >
        <span className="font-serif text-xs tracking-[0.5em]">回溯源头</span>
        <span className="relative h-10 w-px overflow-hidden bg-[var(--line)]">
          <span className="float-y absolute left-0 top-0 h-4 w-px bg-accent" />
        </span>
      </a>
    </section>
  );
}
