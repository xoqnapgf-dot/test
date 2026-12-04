import { KineticWord, SvgLayer } from "../components/Type";
import { Shot } from "../components/Kit";
import { BEAT, clamp, easeOutExpo, easeSlam, lerp, prog } from "../lib/anim";

const PLATFORMS = ["PLAYSTATION 5", "XBOX SERIES X|S", "PC"];

/** 00:21.12 – 00:25.00 — end card / call to action */
export default function End({ lt }: { lt: number }) {
  const inP = easeOutExpo(prog(lt, 0, 0.7));
  const settle = lerp(1.14, 1, inP);
  const breathe = 1 + Math.sin(lt * 1.6) * 0.006;
  const rays = lt * 6;
  const fadeOut = prog(lt, 3.5, 3.88);

  const logoFx = (delay: number) => (i: number) => {
    const d = delay + i * 0.03;
    const p = easeSlam(prog(lt, d, d + 0.55));
    return { dy: (1 - p) * 60, sy: lerp(1.3, 1, p), opacity: clamp(p * 2) };
  };

  return (
    <Shot style={{ opacity: 1 - fadeOut }}>
      {/* light rays behind the lockup */}
      <div
        className="absolute left-1/2 top-[520px] h-[1600px] w-[1600px] -translate-x-1/2 -translate-y-1/2"
        style={{ opacity: 0.22 * inP, mixBlendMode: "screen" }}
      >
        <svg viewBox="-100 -100 200 200" className="h-full w-full">
          <g transform={`rotate(${rays})`}>
            {Array.from({ length: 16 }, (_, i) => (
              <path
                key={i}
                d="M0 0 L100 -7 L100 7 Z"
                transform={`rotate(${i * 22.5})`}
                fill={i % 2 ? "#ffb020" : "#ff2d84"}
              />
            ))}
          </g>
        </svg>
      </div>

      <div
        className="absolute inset-0"
        style={{ transform: `scale(${settle * breathe})`, transformOrigin: "50% 48%" }}
      >
        <div
          className="absolute left-1/2 top-[196px] -translate-x-1/2 text-center"
          style={{ opacity: prog(lt, 0.1, 0.4) }}
        >
          <div className="mono text-[26px] font-bold tracking-[0.6em] text-white/80">
            GRAND THEFT AUTO ONLINE
          </div>
        </div>

        <SvgLayer>
          <KineticWord
            text="NEON"
            x={960}
            y={520}
            width={760}
            size={260}
            align="center"
            tracking={2}
            skew={-7}
            fill="#ffffff"
            stroke="#0a0014"
            strokeWidth={15}
            shadow="rgba(255,45,132,0.6)"
            shadowOffset={[12, 14]}
            fx={logoFx(0.05)}
          />
          <KineticWord
            text="NIGHTS"
            x={960}
            y={776}
            width={1280}
            size={320}
            align="center"
            tracking={-1}
            skew={-7}
            fill="url(#gSun)"
            stroke="#0a0014"
            strokeWidth={17}
            shadow="rgba(25,227,255,0.45)"
            shadowOffset={[-12, 16]}
            fx={logoFx(0.14)}
          />
        </SvgLayer>

        {/* CTA slab */}
        <div
          className="absolute left-1/2 top-[840px] -translate-x-1/2"
          style={{
            clipPath: `inset(0 ${(1 - easeOutExpo(prog(lt, BEAT * 2, BEAT * 2 + 0.45))) * 100}% 0 0)`,
          }}
        >
          <div
            className="flex items-center gap-8 px-14 py-5"
            style={{ background: "#c9ff3d", transform: "skewX(-10deg)" }}
          >
            <span
              className="ds text-[64px] leading-[0.9]"
              style={{ color: "#0b1200", transform: "skewX(10deg)" }}
            >
              FREE UPDATE
            </span>
            <span className="h-[52px] w-[5px]" style={{ background: "#0b120055" }} />
            <span
              className="ds text-[64px] leading-[0.9]"
              style={{ color: "#0b1200", transform: "skewX(10deg)" }}
            >
              JUNE 12
            </span>
          </div>
        </div>

        {/* platforms */}
        <div
          className="absolute left-1/2 top-[966px] flex -translate-x-1/2 items-center gap-7"
          style={{ opacity: prog(lt, BEAT * 3, BEAT * 3 + 0.4) }}
        >
          {PLATFORMS.map((p, i) => (
            <span key={p} className="flex items-center gap-7">
              {i > 0 && <span className="h-[10px] w-[10px] rotate-45 bg-white/40" />}
              <span className="mono text-[30px] font-bold tracking-[0.26em] text-white/85">
                {p}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* corner credits */}
      <div
        className="absolute bottom-[42px] left-[112px] mono text-[24px] font-bold tracking-[0.3em] text-white/55"
        style={{ opacity: prog(lt, BEAT * 4, BEAT * 4 + 0.4) }}
      >
        @LOSSANTOSONLINE
      </div>
      <div
        className="absolute bottom-[42px] right-[112px] mono text-[24px] font-bold tracking-[0.3em]"
        style={{ color: "#19e3ff", opacity: prog(lt, BEAT * 4, BEAT * 4 + 0.4) }}
      >
        #NEONNIGHTS
      </div>

      {/* final flash */}
      <div
        className="absolute inset-0 bg-white"
        style={{
          opacity:
            lt >= BEAT * 2 ? (1 - prog(lt, BEAT * 2, BEAT * 2 + 0.18)) * 0.4 : 0,
        }}
      />
    </Shot>
  );
}
