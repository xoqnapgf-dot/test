import { cn } from "../utils/cn";

export function LoadingScreen({
  progress,
  label,
  ready,
  onEnter,
}: {
  progress: number;
  label: string;
  ready: boolean;
  onEnter: () => void;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden",
        "bg-[#070709] text-[#e8dcc8]",
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -left-24 top-[-20%] h-[70%] w-[50%] rounded-full bg-[#c4a36a]/8 blur-[90px]" />
        <div className="absolute -right-16 bottom-[-10%] h-[50%] w-[40%] rounded-full bg-[#6a4cff]/10 blur-[110px]" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.04) 3px)",
        }}
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center px-8 text-center">
        <p className="mb-5 text-[11px] tracking-[0.55em] text-[#c4a36a]/80 uppercase">
          Private Gallery of Living Worlds
        </p>
        <h1
          className="font-display text-[72px] leading-none text-[#f3ead8] sm:text-[96px]"
          style={{ fontWeight: 500 }}
        >
          澄境
        </h1>
        <p className="mt-3 font-display text-2xl tracking-[0.35em] text-[#c4a36a]">AETHERIUM</p>
        <div className="mt-10 h-px w-24 bg-gradient-to-r from-transparent via-[#c4a36a] to-transparent" />

        <p className="mt-10 max-w-sm text-[13px] leading-relaxed tracking-wide text-[#e8dcc8]/55">
          十面活壁，嵌在一条午夜长廊里。走进去，选一幅，它会铺满整个世界。
        </p>

        <div className="mt-12 w-full max-w-xs">
          <div className="mb-2 flex justify-between text-[10px] tracking-[0.28em] text-[#c4a36a]/70 uppercase">
            <span>{ready ? "Ready" : "Awakening"}</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <div className="h-[2px] w-full overflow-hidden bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#8a6a32] via-[#e8c98a] to-[#8a6a32] transition-[width] duration-500"
              style={{ width: `${Math.max(2, progress * 100)}%` }}
            />
          </div>
          <p className="mt-3 text-[11px] tracking-widest text-[#e8dcc8]/40">{label}</p>
        </div>

        {ready && (
          <button
            onClick={onEnter}
            className="group mt-12 border border-[#c4a36a]/50 px-10 py-3 text-[12px] tracking-[0.42em] text-[#f3ead8] uppercase transition hover:border-[#e8c98a] hover:bg-[#c4a36a]/10"
          >
            进入长廊
            <span className="mt-1 block text-[9px] tracking-[0.3em] text-[#c4a36a]/80 group-hover:text-[#e8c98a]">
              Enter the Hall
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
