import { KineticWord, SvgLayer } from "../components/Type";
import { Shot, Rule } from "../components/Kit";
import {
  BEAT,
  clamp,
  easeOutBack,
  easeOutExpo,
  easeSlam,
  lerp,
  prog,
} from "../lib/anim";

/** 00:01.92 – 00:05.76 — the update lockup. Sun, grid and palms come from the
 *  background layer; this shot is pure type choreography. */
export default function Title({ lt }: { lt: number }) {
  const push = lerp(1, 1.07, easeOutExpo(prog(lt, 0, 3.6)));
  const lift = -46 * easeOutExpo(prog(lt, BEAT * 4, BEAT * 4 + 0.5));

  const slam = (delay: number, dir: number) => (i: number, n: number) => {
    const d = delay + i * 0.035;
    const p = easeSlam(prog(lt, d, d + 0.5));
    const centre = (i - (n - 1) / 2) / n;
    return {
      dy: (1 - p) * 170 * dir,
      dx: (1 - p) * centre * 420,
      sx: lerp(1.9, 1, p),
      sy: lerp(2.1, 1, p),
      opacity: clamp(p * 2.2),
    };
  };

  // sweeping specular band across the lockup
  const sweep = ((lt * 0.62) % 1.35) / 1.35;

  const slabP = easeOutExpo(prog(lt, BEAT * 4, BEAT * 4 + 0.42));
  const stampP = prog(lt, BEAT * 6, BEAT * 6 + 0.45);
  const stampS = lerp(2.4, 1, easeOutBack(stampP, 2.2));

  return (
    <Shot>
      <div
        className="absolute inset-0"
        style={{ transform: `scale(${push}) translateY(${lift}px)`, transformOrigin: "50% 54%" }}
      >
        {/* kicker */}
        <div
          className="absolute left-1/2 top-[196px] -translate-x-1/2 text-center"
          style={{ opacity: prog(lt, 0.1, 0.4) }}
        >
          <div className="mono text-[26px] font-bold tracking-[0.6em] text-white/80">
            GRAND THEFT AUTO ONLINE
          </div>
        </div>
        <Rule color="#ffffff" w={lerp(0, 520, easeOutExpo(prog(lt, 0.15, 0.7)))} h={5}
          style={{ left: "50%", top: 248, transform: "translateX(-50%)" }} />

        <SvgLayer>
          <KineticWord
            text="NEON"
            x={960}
            y={560}
            width={880}
            size={300}
            align="center"
            tracking={2}
            skew={-7}
            fill="#ffffff"
            stroke="#0a0014"
            strokeWidth={16}
            shadow="rgba(255,45,132,0.55)"
            shadowOffset={[14, 16]}
            fx={slam(0.04, -1)}
          />
          <KineticWord
            text="NIGHTS"
            x={960}
            y={830}
            width={1340}
            size={340}
            align="center"
            tracking={-1}
            skew={-7}
            fill="url(#gSun)"
            stroke="#0a0014"
            strokeWidth={18}
            shadow="rgba(25,227,255,0.4)"
            shadowOffset={[-14, 18]}
            fx={slam(BEAT * 1, 1)}
          />
        </SvgLayer>

        {/* specular sweep */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ mixBlendMode: "overlay", opacity: 0.85 }}
        >
          <div
            className="absolute top-[260px] h-[680px] w-[300px]"
            style={{
              left: `${lerp(-20, 115, sweep)}%`,
              transform: "skewX(-18deg)",
              background:
                "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)",
              filter: "blur(6px)",
            }}
          />
        </div>

        {/* free update slab */}
        <div
          className="absolute left-1/2 top-[888px] -translate-x-1/2"
          style={{ clipPath: `inset(0 ${(1 - slabP) * 100}% 0 0)` }}
        >
          <div
            className="flex items-center gap-8 px-12 py-5"
            style={{ background: "#08020f", border: "4px solid #fff", transform: "skewX(-10deg)" }}
          >
            <span
              className="mono text-[34px] font-bold tracking-[0.3em]"
              style={{ color: "#c9ff3d", transform: "skewX(10deg)" }}
            >
              FREE UPDATE
            </span>
            <span className="h-[36px] w-[4px] bg-white/40" />
            <span
              className="mono text-[34px] font-bold tracking-[0.3em] text-white"
              style={{ transform: "skewX(10deg)" }}
            >
              JUNE 12
            </span>
          </div>
        </div>

        {/* version stamp */}
        <div
          className="absolute right-[120px] top-[300px]"
          style={{
            transform: `rotate(-11deg) scale(${stampS})`,
            opacity: clamp(stampP * 3),
          }}
        >
          <div
            className="ds flex flex-col items-center px-7 py-3"
            style={{ border: "7px solid #19e3ff", color: "#19e3ff", boxShadow: "0 0 36px rgba(25,227,255,0.45)" }}
          >
            <span className="mono text-[20px] font-bold tracking-[0.4em]">UPDATE</span>
            <span className="ds text-[86px] leading-[0.9]">1.72</span>
          </div>
        </div>
      </div>
    </Shot>
  );
}
