import carImg from "../assets/car.jpg";
import { KineticWord, SvgLayer } from "../components/Type";
import { Shot, Tag } from "../components/Kit";
import { BEAT, clamp, easeOutBack, easeOutExpo, lerp, prog } from "../lib/anim";

const NAMES = [
  "PEGASSI VORTEX",
  "ANNIS ZR-9 WIDEBODY",
  "BRAVADO GAUNTLET SX",
  "OCELOT NIGHTSHADE",
  "DECLASSE VIGIL-R",
  "MAIBATSU KATANA GT",
  "ÜBERMACHT RHONE",
];

/** 00:09.60 – 00:13.44 — headline feature #2 */
export default function Cars({ lt }: { lt: number }) {
  const enter = easeOutExpo(prog(lt, 0, 0.7));
  const drift = prog(lt, 0, 3.84);
  const blur = (1 - enter) * 26;

  const numP = easeOutBack(prog(lt, 0.12, 0.62), 2.6);
  const speed = Math.round(237 * easeOutExpo(prog(lt, 0.5, 2.6)));

  const rowH = 74;
  const scroll = (lt * 86) % (NAMES.length * rowH);

  const wordFx = (delay: number) => (i: number) => {
    const d = delay + i * 0.024;
    const p = easeOutExpo(prog(lt, d, d + 0.4));
    return { dx: (1 - p) * -180, opacity: clamp(p * 2) };
  };

  return (
    <Shot>
      {/* hero car */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={carImg}
          alt=""
          className="absolute no-sel"
          draggable={false}
          style={{
            right: 0,
            top: -40,
            width: 1500,
            height: 1160,
            objectFit: "cover",
            transform: `translateX(${(1 - enter) * 820}px) scale(${lerp(1.06, 1.0, drift)})`,
            filter: `saturate(1.3) contrast(1.12) blur(${blur}px)`,
            maskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.25) 14%, #000 42%)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.25) 14%, #000 42%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(2,6,14,0.95) 12%, rgba(2,6,14,0.35) 44%, rgba(2,6,14,0) 62%), linear-gradient(0deg, rgba(2,6,14,0.9), transparent 45%)",
          }}
        />
      </div>

      {/* motion smear bars that resolve on entry */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = prog(lt, 0.02 + i * 0.03, 0.55 + i * 0.03);
        return (
          <div
            key={i}
            className="absolute"
            style={{
              right: 0,
              top: 180 + i * 150,
              height: 10 + i * 4,
              width: lerp(1500, 0, easeOutExpo(p)),
              background: i % 2 ? "#19e3ff" : "#ffffff",
              opacity: (1 - p) * 0.7,
              filter: "blur(2px)",
            }}
          />
        );
      })}

      <Tag
        bg="#19e3ff"
        fg="#02131a"
        size={24}
        skew={-12}
        style={{
          left: 320,
          top: 196,
          opacity: prog(lt, 0.1, 0.35),
          transform: `skewX(-12deg) translateX(${(1 - easeOutExpo(prog(lt, 0.1, 0.55))) * -60}px)`,
        }}
      >
        GARAGE DROP
      </Tag>

      <SvgLayer>
        <KineticWord
          text="02"
          x={112}
          y={300}
          width={190}
          size={200}
          fill="none"
          stroke="#19e3ff"
          strokeWidth={6}
          fx={(i) => {
            const p = easeOutExpo(prog(lt, 0.05 + i * 0.07, 0.5 + i * 0.07));
            return { dx: (1 - p) * -80, opacity: p };
          }}
        />
        {/* hero numeral */}
        <g
          transform={`translate(112 790) scale(${lerp(0.4, 1, numP)}) translate(-112 -790)`}
          opacity={clamp(numP * 1.6)}
        >
          <KineticWord
            text="7"
            x={112}
            y={790}
            width={252}
            size={440}
            skew={-8}
            fill="url(#gIce)"
            stroke="#02131a"
            strokeWidth={18}
            shadow="rgba(25,227,255,0.55)"
            shadowOffset={[16, 18]}
          />
        </g>
        <KineticWord
          text="NEW"
          x={420}
          y={636}
          width={300}
          size={138}
          skew={-8}
          fill="#ffffff"
          stroke="#02131a"
          strokeWidth={10}
          fx={wordFx(0.3)}
        />
        <KineticWord
          text="VEHICLES"
          x={420}
          y={786}
          width={640}
          size={150}
          skew={-8}
          fill="#ffffff"
          stroke="#02131a"
          strokeWidth={10}
          fx={wordFx(0.42)}
        />
      </SvgLayer>

      {/* speed readout */}
      <div
        className="absolute left-[116px] top-[860px]"
        style={{ opacity: prog(lt, 0.5, 0.8) }}
      >
        <div className="mono text-[22px] font-bold tracking-[0.42em] text-[#19e3ff]">
          TOP SPEED / TESTED
        </div>
        <div className="flex items-end gap-4">
          <span
            className="ds text-[120px] leading-[0.9] text-white"
            style={{ fontVariantNumeric: "tabular-nums", textShadow: "0 0 34px rgba(25,227,255,0.6)" }}
          >
            {speed}
          </span>
          <span className="mono pb-5 text-[32px] font-bold tracking-[0.2em] text-white/70">
            MPH
          </span>
        </div>
        <div className="relative mt-1 h-[8px] w-[460px] bg-white/15">
          <div
            className="absolute left-0 top-0 h-full"
            style={{
              width: `${(speed / 237) * 100}%`,
              background: "linear-gradient(90deg,#19e3ff,#ff2d84)",
              boxShadow: "0 0 18px rgba(25,227,255,0.8)",
            }}
          />
        </div>
      </div>

      {/* rolling model list */}
      <div
        className="absolute"
        style={{
          left: 1150,
          top: 700,
          width: 700,
          height: 300,
          opacity: prog(lt, BEAT * 2, BEAT * 2 + 0.4),
        }}
      >
        <div
          className="absolute inset-0"
          style={{ background: "rgba(2,8,16,0.72)", border: "3px solid rgba(25,227,255,0.45)" }}
        />
        <div className="absolute -top-[44px] left-0">
          <span className="mono text-[22px] font-bold tracking-[0.4em] text-white/70">
            NOW IN THE SHOWROOM
          </span>
        </div>
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            maskImage: "linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent)",
            WebkitMaskImage:
              "linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent)",
          }}
        >
          <div style={{ transform: `translateY(${-scroll}px)` }}>
            {[...NAMES, ...NAMES].map((nm, i) => (
              <div
                key={i}
                className="mono flex items-center gap-5 px-8 font-bold tracking-[0.14em]"
                style={{ height: rowH, fontSize: 34, color: i % 2 ? "#ffffff" : "#19e3ff" }}
              >
                <span className="text-white/35">
                  {String((i % NAMES.length) + 1).padStart(2, "0")}
                </span>
                {nm}
              </div>
            ))}
          </div>
        </div>
        <div
          className="pointer-events-none absolute left-0 top-1/2 h-[74px] w-full -translate-y-1/2"
          style={{ border: "2px solid rgba(255,45,132,0.9)", boxShadow: "0 0 26px rgba(255,45,132,0.45) inset" }}
        />
      </div>
    </Shot>
  );
}
