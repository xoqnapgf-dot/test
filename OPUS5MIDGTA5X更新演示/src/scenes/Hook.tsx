import cityImg from "../assets/city.jpg";
import { KineticWord, SvgLayer } from "../components/Type";
import { Shot, Tag } from "../components/Kit";
import { clamp, easeOutCubic, easeOutExpo, lerp, prog } from "../lib/anim";

/** 00:00 – 00:01.92 — scroll-stopper: city punch-in + two-line slam */
export default function Hook({ lt }: { lt: number }) {
  const push = easeOutCubic(prog(lt, 0, 1.92));
  // beat-3 accent: quick glitch burst so the shot doesn't go static before the cut
  const burst = lt >= 1.44 ? 1 - prog(lt, 1.44, 1.62) : 0;
  const imgScale = lerp(1.28, 1.04, push) + burst * 0.022;
  const exposure = 1 + 2.2 * (1 - prog(lt, 0, 0.22)) + burst * 0.25;
  const split = Math.max(0, 1 - prog(lt, 0.3, 0.8)) * 16 + burst * 26;

  const glyph = (dir: number, delay: number, from: number) =>
    (i: number) => {
      const d = delay + i * 0.028;
      const p = easeOutExpo(prog(lt, d, d + 0.52));
      return {
        dy: (1 - p) * from * (i % 2 === 0 ? dir : -dir),
        rot: (1 - p) * (i % 2 === 0 ? 9 : -9),
        sy: lerp(1.35, 1, p),
        opacity: clamp(p * 1.6),
      };
    };

  const barP = easeOutExpo(prog(lt, 0.62, 1.1));

  return (
    <Shot>
      {/* city plate */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={cityImg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover no-sel"
          style={{
            transform: `scale(${imgScale}) translateX(${lerp(-18, 0, push)}px)`,
            filter: `saturate(1.35) contrast(1.1) brightness(${exposure})`,
          }}
          draggable={false}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,0,20,0.72) 0%, rgba(10,0,20,0.05) 38%, rgba(60,0,40,0.25) 62%, rgba(6,2,12,0.92) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 28% 62%, rgba(255,45,132,0.3), transparent 58%)",
            mixBlendMode: "screen",
          }}
        />
      </div>

      {/* headline */}
      <SvgLayer>
        {[
          { c: "#19e3ff", dx: -split, op: 0.75 },
          { c: "#ff2d84", dx: split, op: 0.75 },
          { c: "#ffffff", dx: 0, op: 1 },
        ].map((layer, k) => (
          <g
            key={k}
            transform={`translate(${layer.dx} 0)`}
            style={{ mixBlendMode: k < 2 ? "screen" : "normal" }}
            opacity={layer.op}
          >
            <KineticWord
              text="THE CITY"
              x={118}
              y={560}
              width={760}
              size={250}
              tracking={-1}
              skew={-6}
              fill={layer.c}
              stroke={k === 2 ? "#08020f" : undefined}
              strokeWidth={k === 2 ? 14 : 0}
              fx={glyph(1, 0.07, 300)}
            />
            <KineticWord
              text="JUST CHANGED"
              x={118}
              y={820}
              width={1370}
              size={270}
              tracking={-2}
              skew={-6}
              fill={k === 2 ? "url(#gSun)" : layer.c}
              stroke={k === 2 ? "#08020f" : undefined}
              strokeWidth={k === 2 ? 14 : 0}
              fx={glyph(-1, 0.2, 320)}
            />
          </g>
        ))}
      </SvgLayer>

      {/* top status line */}
      <div
        className="absolute left-[120px] top-[150px] flex items-center gap-4"
        style={{ opacity: prog(lt, 0.12, 0.4) }}
      >
        <span
          className="block h-[18px] w-[18px] rounded-full"
          style={{
            background: "#ff2d84",
            boxShadow: "0 0 18px #ff2d84",
            opacity: 0.45 + 0.55 * Math.abs(Math.sin(lt * 6)),
          }}
        />
        <span className="mono text-[26px] font-bold tracking-[0.42em] text-white/85">
          GTA ONLINE // LOS SANTOS
        </span>
      </div>

      {/* beat-3 slash */}
      {burst > 0.01 && (
        <div
          className="absolute -top-[10%] h-[130%] w-[260px]"
          style={{
            left: `${lerp(-10, 108, 1 - burst) * 1}%`,
            background:
              "linear-gradient(90deg, rgba(255,45,132,0) 0%, #ff2d84 45%, #ffffff 55%, rgba(25,227,255,0) 100%)",
            transform: "skewX(-16deg)",
            mixBlendMode: "screen",
            opacity: 0.85,
          }}
        />
      )}

      {/* bottom slab */}
      <div
        className="absolute bottom-0 left-0 h-[112px] w-full"
        style={{
          background: "#08020f",
          transform: `translateY(${(1 - barP) * 112}px)`,
          borderTop: "4px solid #ff2d84",
        }}
      >
        <div className="relative flex h-full items-center gap-10 px-[120px]">
          <Tag style={{ position: "relative", left: 0 }} bg="#ff2d84" size={24} skew={-12}>
            NEW
          </Tag>
          <span className="mono text-[30px] font-bold tracking-[0.3em] text-white">
            TITLE UPDATE 1.72
          </span>
          <span className="mono text-[26px] tracking-[0.3em] text-white/45">
            PS5 / XBOX SERIES X|S / PC
          </span>
        </div>
      </div>
    </Shot>
  );
}
