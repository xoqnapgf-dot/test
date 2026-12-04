interface Props {
  src: string;
  caption: string;
  tag: string;
  rotate?: number;
  size?: "sm" | "md";
  className?: string;
}

/** A glossy print, paperclipped to the sheet, with a handwritten caption. */
export default function Photo({ src, caption, tag, rotate = -2, size = "md", className = "" }: Props) {
  return (
    <figure
      className={`relative inline-block ${size === "sm" ? "p-2 pb-3" : "p-3 pb-4"} bg-[#fbfaf4] shadow-[0_1px_2px_rgba(0,0,0,0.3),0_8px_18px_rgba(0,0,0,0.35)] ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {/* paperclip */}
      <svg className="absolute -top-[14px] left-[14px] w-[22px] h-[54px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]" viewBox="0 0 22 54" fill="none">
        <path d="M6 14 V40 a5 5 0 0 0 10 0 V8 a4 4 0 0 0 -8 0 V36 a1.6 1.6 0 0 0 3.2 0 V14" stroke="#9a9a93" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M6 14 V40 a5 5 0 0 0 10 0 V8 a4 4 0 0 0 -8 0 V36 a1.6 1.6 0 0 0 3.2 0 V14" stroke="#e8e8e2" strokeWidth="0.6" strokeLinecap="round" />
      </svg>
      <div className="relative overflow-hidden bg-black">
        <img src={src} alt={caption} loading="lazy" className="block w-full h-auto select-none" draggable={false} />
        <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.18)_0%,transparent_35%,transparent_70%,rgba(255,255,255,0.08)_100%)] pointer-events-none" />
        <div className="absolute left-2 bottom-1.5 typewriter text-[9px] text-[#ffd38a]/90 drop-shadow-[0_0_2px_rgba(0,0,0,0.9)] tracking-widest">
          {tag} · 2026
        </div>
      </div>
      <figcaption className={`hand ${size === "sm" ? "text-[11px] mt-1.5" : "text-[13px] mt-2"} text-[#2a2118]/85 leading-snug`}>
        {caption}
      </figcaption>
    </figure>
  );
}
