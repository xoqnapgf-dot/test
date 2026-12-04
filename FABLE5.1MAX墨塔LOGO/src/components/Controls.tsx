import { useRef, useState } from "react";
import type { Painter, Snapshot } from "../engine/painter";
import { cn } from "../utils/cn";

const NUM = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七"];
export const numeral = (i: number) => NUM[i] ?? String(i + 1);

/** 主章节序号（跳过"蘸墨"等次要章节）；次要章节返回 null */
export function chapterOrdinal(chapters: { minor?: boolean }[], i: number): string | null {
  if (chapters[i]?.minor) return null;
  let n = 0;
  for (let k = 0; k < i; k++) if (!chapters[k].minor) n++;
  return numeral(n);
}

const fmt = (t: number) => {
  const s = Math.max(0, Math.floor(t));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

const SPEEDS = [0.5, 1, 2, 4];

interface Props {
  painter: Painter;
  snap: Snapshot;
}

export default function Controls({ painter, snap }: Props) {
  const barRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const wasPlaying = useRef(false);
  const [hover, setHover] = useState<number | null>(null);

  const ratio = snap.total > 0 ? snap.time / snap.total : 0;
  const ranges = painter.chapterRanges;

  const ratioFrom = (clientX: number) => {
    const r = barRef.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - r.left) / r.width));
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 sm:p-5">
      <div className="pointer-events-auto mx-auto max-w-5xl rounded-2xl bg-[#0c0907]/70 px-3 pb-3 pt-3 ring-1 ring-white/10 backdrop-blur-md sm:px-5 sm:pb-4">
        {/* 进度条 */}
        <div
          ref={barRef}
          className="group relative h-7 cursor-pointer select-none touch-none"
          onPointerDown={(e) => {
            dragging.current = true;
            wasPlaying.current = snap.playing;
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            painter.pause();
            painter.seek(ratioFrom(e.clientX) * snap.total, true);
          }}
          onPointerMove={(e) => {
            const r = ratioFrom(e.clientX);
            const idx = ranges.findIndex((c) => r * snap.total >= c.start && r * snap.total <= c.end);
            setHover(idx >= 0 ? idx : null);
            if (dragging.current) painter.seek(r * snap.total, false);
          }}
          onPointerUp={() => {
            if (!dragging.current) return;
            dragging.current = false;
            if (wasPlaying.current) painter.play();
          }}
          onPointerLeave={() => setHover(null)}
        >
          {/* 章节分段 */}
          <div className="absolute inset-x-0 top-1/2 flex h-1.5 -translate-y-1/2 gap-[3px]">
            {ranges.map((c, i) => {
              const w = ((c.end - c.start) / snap.total) * 100;
              const fillRatio = Math.max(0, Math.min(1, (snap.time - c.start) / Math.max(0.001, c.end - c.start)));
              return (
                <div
                  key={c.chapter.id}
                  style={{ width: `${w}%` }}
                  className={cn(
                    "relative h-full overflow-hidden rounded-full bg-white/10 transition-colors",
                    hover === i && "bg-white/20",
                  )}
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#c9442a] to-[#e2704f]"
                    style={{ width: `${fillRatio * 100}%` }}
                  />
                </div>
              );
            })}
          </div>
          {/* 游标 */}
          <div
            className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f3eee3] shadow-[0_0_0_3px_rgba(184,50,28,0.55)] transition-transform group-hover:scale-110"
            style={{ left: `${ratio * 100}%` }}
          />
          {/* 悬停章节名 */}
          {hover !== null && (
            <div
              className="pointer-events-none absolute -top-7 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/80 px-2 py-0.5 text-[11px] text-stone-200 ring-1 ring-white/10"
              style={{
                left: `${((ranges[hover].start + ranges[hover].end) / 2 / snap.total) * 100}%`,
              }}
            >
              {chapterOrdinal(painter.chapters, hover) ? `其${chapterOrdinal(painter.chapters, hover)} · ` : ""}
              {ranges[hover].chapter.title}
            </div>
          )}
        </div>

        {/* 按钮行 */}
        <div className="mt-1 flex flex-wrap items-center gap-2 sm:gap-3">
          <IconBtn
            label={snap.playing ? "暂停（空格）" : "播放（空格）"}
            onClick={() => painter.toggle()}
            primary
          >
            {snap.playing ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" />
              </svg>
            )}
          </IconBtn>
          <IconBtn label="重新绘制（R）" onClick={() => painter.restart()}>
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
          </IconBtn>
          <div className="font-en ml-1 text-xs tabular-nums text-stone-300 sm:text-sm">
            {fmt(snap.time)} <span className="text-stone-500">/ {fmt(snap.total)}</span>
          </div>

          <div className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />

          <div className="hidden items-center gap-2 text-xs text-stone-400 sm:flex">
            <span className="font-kai text-sm text-stone-200">
              {chapterOrdinal(painter.chapters, snap.chapterIndex)
                ? `其${chapterOrdinal(painter.chapters, snap.chapterIndex)} · `
                : ""}
              {painter.chapters[snap.chapterIndex]?.title}
            </span>
            <span className="font-en italic text-stone-500">{painter.chapters[snap.chapterIndex]?.sub}</span>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <div className="flex overflow-hidden rounded-lg ring-1 ring-white/10">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => painter.setSpeed(s)}
                  className={cn(
                    "font-en px-2 py-1 text-[11px] tabular-nums transition-colors sm:px-2.5 sm:text-xs",
                    snap.speed === s
                      ? "bg-[#f3eee3] text-[#1a1410]"
                      : "bg-white/5 text-stone-300 hover:bg-white/10",
                  )}
                  title={`${s}× 速度`}
                >
                  {s}×
                </button>
              ))}
            </div>
            <IconBtn
              label={snap.follow ? "镜头：跟随运笔（C 切换为全景）" : "镜头：固定全景（C 切换为跟随）"}
              onClick={() => painter.setFollow(!snap.follow)}
              active={snap.follow}
            >
              {snap.follow ? (
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="6" />
                  <path d="m20 20-4.5-4.5" />
                  <path d="M11 8v6M8 11h6" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" />
                </svg>
              )}
            </IconBtn>
            <IconBtn
              label={snap.sound ? "关闭音效（M）" : "开启音效（M）"}
              onClick={() => painter.setSound(!snap.sound)}
              active={snap.sound}
            >
              {snap.sound ? (
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.5 5.5a9 9 0 0 1 0 13" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
                  <path d="m16 9 5 6M21 9l-5 6" />
                </svg>
              )}
            </IconBtn>
            <button
              onClick={() => painter.finish()}
              className="font-kai rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-stone-200 ring-1 ring-white/10 transition-colors hover:bg-white/10 sm:px-3"
              title="跳到完成（E）"
            >
              直接看成品
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  primary,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  primary?: boolean;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg ring-1 transition-all",
        primary
          ? "bg-[#f3eee3] text-[#1a1410] ring-transparent hover:bg-white"
          : "bg-white/5 text-stone-200 ring-white/10 hover:bg-white/10",
        active === false && "text-stone-500",
      )}
    >
      {children}
    </button>
  );
}
