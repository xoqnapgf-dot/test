import type { ReactNode } from "react";

export type Theme = "paper" | "dusk" | "dim" | "night";

export const STATIONS: { id: string; num: string; name: string; theme: Theme; group: "mountain" | "desk" }[] = [
  { id: "xu", num: "序", name: "读法", theme: "paper", group: "mountain" },
  { id: "j1", num: "卷一", name: "村与长街", theme: "paper", group: "mountain" },
  { id: "j2", num: "卷二", name: "无号之人", theme: "paper", group: "mountain" },
  { id: "j3", num: "卷三", name: "楼梯与短梯", theme: "paper", group: "mountain" },
  { id: "j4", num: "卷四", name: "不可达之城", theme: "dusk", group: "mountain" },
  { id: "j5", num: "卷五", name: "城上之城", theme: "dim", group: "mountain" },
  { id: "j6", num: "卷六", name: "马洛：无处可避", theme: "night", group: "mountain" },
  { id: "j7", num: "卷七", name: "众城之律", theme: "night", group: "mountain" },
  { id: "j8", num: "卷八", name: "写法七则", theme: "paper", group: "desk" },
  { id: "j9", num: "卷九", name: "范文《必经》", theme: "paper", group: "desk" },
  { id: "ba", num: "跋", name: "山外，与名目", theme: "paper", group: "desk" },
];

/** 城的图形：一段带垛口与门洞的城墙 */
export function CityGlyph({ size = 18, color = "currentColor", hollow = false, double = false }: { size?: number; color?: string; hollow?: boolean; double?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <path
        d="M2.5 21.5V8.5h3v-3h2.6v3h2.6v-3h2.6v3h2.6v-3h2.6v3h3v13h-7.2v-4.6a2.6 2.6 0 0 0-5.2 0v4.6z"
        fill={hollow ? "none" : color}
        fillOpacity={hollow ? 0 : 0.92}
        stroke={color}
        strokeWidth={hollow ? 1.4 : 1}
        strokeLinejoin="round"
      />
      {double && <rect x="-0.8" y="2.2" width="25.6" height="22.6" rx="1.5" fill="none" stroke={color} strokeWidth="1.1" />}
    </svg>
  );
}

export function Section({ id, theme, children, className = "" }: { id: string; theme: Theme; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-theme={theme} className={`themed t-${theme} relative ${className}`}>
      {children}
    </section>
  );
}

/** 页面内容的统一容器：给左侧登程图让出位置 */
export function Wrap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`wrap mx-auto w-full max-w-[64rem] px-5 sm:px-8 ${className}`}>{children}</div>;
}

/** 卷首：竖排题签 + 横排标题 */
export function JuanHead({ num, title, sub }: { num: string; title: string; sub: string }) {
  return (
    <header className="flex items-stretch gap-5 sm:gap-7 pt-20 sm:pt-28 pb-10 sm:pb-14">
      <div
        className="vert head shrink-0 border px-1.5 py-3 text-[0.9375rem] sm:text-base tracking-[0.3em] flex items-center"
        style={{ borderColor: "var(--acc)", color: "var(--acc)" }}
      >
        {num}
      </div>
      <div className="flex flex-col justify-end min-w-0">
        <h2 className="head text-[2rem] leading-[1.25] sm:text-[2.75rem] lg:text-[3.25rem]" style={{ color: "var(--ink)" }}>
          {title}
        </h2>
        <p className="mt-3 text-[1rem] sm:text-[1.125rem] leading-relaxed" style={{ color: "var(--mute)" }}>
          {sub}
        </p>
      </div>
    </header>
  );
}

/** 一行：左为正文，右为批（大屏并排，小屏落在段后） */
export function Row({ children, note, noteTitle }: { children: ReactNode; note?: ReactNode; noteTitle?: string }) {
  return (
    <div className="grid lg:grid-cols-[minmax(0,40rem)_minmax(0,16rem)] xl:grid-cols-[minmax(0,41rem)_minmax(0,19rem)] gap-x-10 xl:gap-x-14">
      <div className="prose-zh min-w-0">{children}</div>
      {note ? (
        <aside className="pi mb-8 lg:mb-0 lg:pt-1.5 border-l-2 lg:border-l-0 lg:border-t pl-4 lg:pl-0 py-1 lg:py-0" style={{ borderColor: "color-mix(in srgb, var(--acc) 45%, transparent)" }}>
          <div className="lg:pt-3">
            <span className="pi-mark" aria-label="批">批</span>
            {noteTitle && <span className="head text-[0.9375rem]">{noteTitle}</span>}
            <div className="mt-1.5">{note}</div>
          </div>
        </aside>
      ) : (
        <div className="hidden lg:block" />
      )}
    </div>
  );
}

/** 原名：给想去查书的人 */
export function Yuan({ children }: { children: ReactNode }) {
  return (
    <div className="mt-6 mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.9375rem]" style={{ color: "var(--mute)" }}>
      <span className="head text-[0.8125rem] tracking-[0.2em] border px-1.5 py-0.5" style={{ borderColor: "var(--line)" }}>原名</span>
      <span className="leading-relaxed">{children}</span>
    </div>
  );
}

/** 写法小札 */
export function Tip({ children }: { children: ReactNode }) {
  return (
    <div className="my-8 max-w-[40rem] grid grid-cols-[auto_1fr] gap-4 items-start">
      <div className="head text-[0.875rem] tracking-[0.2em] pt-1" style={{ color: "var(--acc2)" }}>写法</div>
      <div className="text-[1rem] sm:text-[1.0625rem] leading-[1.9] border-l pl-4" style={{ borderColor: "var(--acc2)", color: "var(--ink)" }}>
        {children}
      </div>
    </div>
  );
}

/** 图框：图与说明 */
export function Figure({ children, title, caption, wide = false }: { children: ReactNode; title: string; caption?: ReactNode; wide?: boolean }) {
  return (
    <figure className={`my-12 sm:my-16 ${wide ? "" : "max-w-[66rem]"}`}>
      <div className="flex items-baseline gap-3 mb-4">
        <span className="h-px w-8 shrink-0" style={{ background: "var(--acc)" }} />
        <span className="head text-[1.0625rem] sm:text-[1.1875rem]" style={{ color: "var(--ink)" }}>{title}</span>
      </div>
      <div className="rounded-[3px] border p-4 sm:p-7" style={{ borderColor: "var(--line)", background: "var(--card)" }}>
        {children}
      </div>
      {caption && (
        <figcaption className="mt-3 text-[0.9375rem] leading-[1.8] max-w-[44rem]" style={{ color: "var(--mute)" }}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** 两段不同色调之间的过渡带 */
export function Fade({ from, to, h = 160 }: { from: string; to: string; h?: number }) {
  return <div aria-hidden="true" style={{ height: h, background: `linear-gradient(${from}, ${to})` }} />;
}

export const BG: Record<Theme, string> = { paper: "#f3ecdd", dusk: "#e3d6bd", dim: "#272b35", night: "#0e1219" };
