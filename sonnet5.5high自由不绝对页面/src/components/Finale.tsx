import { author, collection, title } from "../lib/essay";

export default function Finale() {
  return (
    <section
      data-sec="end"
      data-c="1,1"
      data-broken="1,1"
      className="relative z-10 px-5 pb-16 pt-10 text-center md:px-8"
    >
      <div className="mx-auto max-w-[40rem]">
        <div className="mx-auto mb-8 flex items-center justify-center gap-5 text-faint" aria-hidden="true">
          <span className="h-px w-16 bg-current opacity-50" />
          <span
            className="grid h-[3.4rem] w-[3.4rem] place-items-center rounded-[7px] bg-accent text-[2rem] leading-none"
            style={{ color: "var(--accent-ink)", fontFamily: "var(--font-brush)", transform: "rotate(-5deg)" }}
          >
            适
          </span>
          <span className="h-px w-16 bg-current opacity-50" />
        </div>
        <p className="rv text-[1.7rem] leading-snug" style={{ fontFamily: "var(--font-brush)", letterSpacing: "0.05em" }}>
          {title}
        </p>
        <p className="rv mt-3 text-[1.05rem] tracking-[0.4em] text-muted" style={{ fontFamily: "var(--font-brush)" }}>
          {author}
        </p>
        <p className="rv mt-1 text-[0.8rem] font-semibold tracking-[0.5em] text-accent">{collection}</p>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="chip rv mt-10"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20V5M6 11l6-6 6 6" /></svg>
          回到开头
        </button>

        <p className="rv mx-auto mt-12 max-w-[30rem] text-[0.78rem] leading-[1.9] text-faint">
          正文为原文全文，未作删改；高亮、图解与章节名为阅读辅助。插图为 AI 生成的版画风格图像。字体：Noto Serif SC、马善政（SIL OFL）。
        </p>
      </div>
    </section>
  );
}
