import { cover, sections } from "@/data/doc";
import { cn } from "@/utils/cn";
import { Seal } from "./bits";

/** 封面：原文开头的五行，按原文顺序，一字不动 */
const [title, volume, docType, epigraph, epigraphFrom] = cover.map((b) => b.x ?? "");

export default function Hero() {
  return (
    <section id="top">
      {/* cover */}
      <div
        id="cover"
        className="relative h-[66svh] md:h-[74svh] min-h-[500px] md:min-h-[560px] overflow-hidden bg-night text-[#f1eee5] flex flex-col justify-end"
      >
        {/* the two vending machines under the camphor trees: mirrored so that they stand clear of the title */}
        {/* on a phone the picture is lifted so the machines sit above the title; the strip it leaves is covered by the dark foot */}
        <div className="absolute inset-x-0 -top-[15%] h-full md:top-0 -scale-x-100">
          <img src="./images/hero-vending.jpg" alt="" className="hero-img w-full h-full object-cover object-[15%_50%] md:object-[37%_50%]" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-night/75 via-night/5 to-night/90" />
        <div className="md:hidden absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-night from-[26%] via-night/80 via-[62%] to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-night/55 via-night/10 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 md:px-10 pb-8 md:pb-12">
          <div className="grid lg:grid-cols-[1fr_auto] items-end gap-x-12 gap-y-6">
            <div>
              <h1
                className="hero-line font-song font-black leading-[1.02] tracking-[0.06em] text-[60px] sm:text-[84px] md:text-[104px] lg:text-[124px]"
                style={{ animationDelay: ".1s" }}
              >
                {title}
              </h1>
              <div className="hero-line mt-3 md:mt-5 flex items-center gap-4 md:gap-6" style={{ animationDelay: ".24s" }}>
                <span className="h-[2px] w-9 md:w-16 bg-seal" />
                <p className="font-song font-semibold text-[21px] md:text-[30px] tracking-[0.14em]">{volume}</p>
              </div>
              <div className="hero-line mt-5 md:mt-8 flex items-center gap-3.5 md:gap-4" style={{ animationDelay: ".38s" }}>
                <Seal text="定稿" size={40} />
                <p className="font-hei text-[12px] md:text-[13.5px] tracking-[0.24em] text-[#f1eee5]/85 leading-relaxed">{docType}</p>
              </div>
            </div>

            <blockquote className="hero-line lg:max-w-[340px] border-l-2 border-seal pl-4 md:pl-5 lg:mb-1" style={{ animationDelay: ".54s" }}>
              <p className="font-song text-[15.5px] md:text-[18px] leading-[1.8] text-[#f1eee5]/95">{epigraph}</p>
              <footer className="mt-1.5 font-hei text-[11px] md:text-[12px] tracking-[0.14em] text-[#f1eee5]/60">{epigraphFrom}</footer>
            </blockquote>
          </div>
        </div>
      </div>

      {/* index band: what is inside, and which part is the core */}
      <nav aria-label="本卷十节" className="bg-paper border-b border-line">
        <div className="mx-auto max-w-[1200px] px-5 md:px-10">
          <ol className="grid grid-cols-2 md:grid-cols-5 gap-x-5 md:gap-x-7">
            {sections.map((s, i) => {
              const core = i === 4;
              return (
                <li key={s.id} className={cn("border-t", core ? "border-seal" : "border-line", "[&:nth-child(-n+2)]:border-t-0 md:[&:nth-child(-n+5)]:border-t-0")}>
                  <a href={`#${s.id}`} className="group flex md:block items-baseline gap-3 py-[10px] md:pt-4 md:pb-5">
                    <span
                      className={cn(
                        "font-song font-black text-[19px] md:text-[28px] leading-none shrink-0 transition-colors",
                        core ? "text-seal" : "text-ink group-hover:text-seal"
                      )}
                    >
                      {s.num}
                    </span>
                    <span
                      className={cn(
                        "md:block md:mt-2.5 font-song text-[12.5px] md:text-[14px] leading-snug transition-colors",
                        core ? "text-seal font-semibold" : "text-ink2 group-hover:text-ink"
                      )}
                    >
                      {s.title}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </nav>

      <style>{`
        .hero-line { opacity: 0; transform: translateY(20px); animation: heroUp 1s cubic-bezier(0.22,0.61,0.36,1) forwards; }
        .hero-img { animation: heroImg 2.4s cubic-bezier(0.22,0.61,0.36,1) both; }
        @keyframes heroUp { to { opacity: 1; transform: none; } }
        @keyframes heroImg { from { transform: scale(1.05); } to { transform: scale(1); } }
        @media (prefers-reduced-motion: reduce) {
          .hero-line, .hero-img { animation: none !important; opacity: 1 !important; transform: none !important; }
        }
      `}</style>
    </section>
  );
}
