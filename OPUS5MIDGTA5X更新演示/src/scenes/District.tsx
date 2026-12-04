import clubImg from "../assets/club.jpg";
import { KineticWord, SvgLayer } from "../components/Type";
import { Corners, Panel, Shot, Tag } from "../components/Kit";
import { BEAT, clamp, easeOutBack, easeOutExpo, lerp, prog } from "../lib/anim";

const BLIPS = [
  { a: -0.6, r: 0.52, label: "CLUB", c: "#ff2d84" },
  { a: 1.1, r: 0.74, label: "HELIPAD", c: "#19e3ff" },
  { a: 2.4, r: 0.4, label: "GARAGE", c: "#c9ff3d" },
  { a: 3.6, r: 0.66, label: "VIP DECK", c: "#ffb020" },
];

const CHIPS = ["ROOFTOP CLUB", "VIP HELIPAD", "STREET RACE LOOP"];

/** 00:13.44 – 00:17.28 — headline feature #3 */
export default function District({ lt }: { lt: number }) {
  const panelP = easeOutExpo(prog(lt, 0.04, 0.6));
  const drift = prog(lt, 0, 3.84);
  const sweepA = lt * 2.4;

  const headFx = (delay: number) => (i: number) => {
    const d = delay + i * 0.026;
    const p = easeOutExpo(prog(lt, d, d + 0.44));
    return { dy: (1 - p) * -90, opacity: clamp(p * 2), skew: (1 - p) * 14 };
  };

  const big = easeOutBack(prog(lt, BEAT * 2.2, BEAT * 2.2 + 0.5), 2.4);

  return (
    <Shot>
      <Panel
        src={clubImg}
        tone={["#c56bff", "#13002a"]}
        strength={0.45}
        style={{
          left: 700,
          top: 86,
          width: 1140,
          height: 572,
          clipPath: `inset(${(1 - panelP) * 50}% 0 ${(1 - panelP) * 50}% 0)`,
        }}
        imgStyle={{ transform: `scale(${lerp(1.14, 1.02, drift)}) translateX(${lerp(26, 0, drift)}px)` }}
      >
        <div className="absolute inset-0 scanlines" style={{ opacity: 0.4 }} />
        <Corners color="#f0d4ff" size={44} inset={18} w={6} />
        <Tag bg="#08020f" fg="#c56bff" size={20} style={{ left: 24, bottom: 24 }}>
          SUNSET PLAZA // ROOFTOP
        </Tag>
      </Panel>

      <SvgLayer>
        <KineticWord
          text="03"
          x={112}
          y={268}
          width={190}
          size={200}
          fill="none"
          stroke="#c56bff"
          strokeWidth={6}
          fx={(i) => {
            const p = easeOutExpo(prog(lt, 0.05 + i * 0.07, 0.5 + i * 0.07));
            return { dx: (1 - p) * -80, opacity: p };
          }}
        />
        <KineticWord
          text="SUNSET"
          x={112}
          y={448}
          width={520}
          size={150}
          tracking={-1}
          skew={-6}
          fill="#ffffff"
          stroke="#120021"
          strokeWidth={11}
          fx={headFx(0.16)}
        />
        <KineticWord
          text="PLAZA"
          x={112}
          y={632}
          width={560}
          size={200}
          tracking={-1}
          skew={-6}
          fill="url(#gSun)"
          stroke="#120021"
          strokeWidth={14}
          shadow="rgba(197,107,255,0.5)"
          shadowOffset={[12, 14]}
          fx={headFx(0.28)}
        />
      </SvgLayer>

      <Tag
        bg="#c56bff"
        fg="#1a0030"
        size={24}
        skew={-12}
        style={{
          left: 324,
          top: 168,
          opacity: prog(lt, 0.12, 0.38),
          transform: `skewX(-12deg) translateX(${(1 - easeOutExpo(prog(lt, 0.12, 0.6))) * -60}px)`,
        }}
      >
        NEW DISTRICT
      </Tag>

      {/* radar */}
      <div
        className="absolute"
        style={{
          left: 112,
          top: 700,
          width: 300,
          height: 300,
          opacity: prog(lt, 0.5, 0.85),
        }}
      >
        <svg viewBox="-150 -150 300 300" className="h-full w-full">
          <circle r="148" fill="rgba(10,0,22,0.65)" stroke="rgba(197,107,255,0.5)" strokeWidth="3" />
          {[48, 96].map((r) => (
            <circle key={r} r={r} fill="none" stroke="rgba(197,107,255,0.3)" strokeWidth="2" />
          ))}
          <line x1="-148" y1="0" x2="148" y2="0" stroke="rgba(197,107,255,0.25)" strokeWidth="2" />
          <line x1="0" y1="-148" x2="0" y2="148" stroke="rgba(197,107,255,0.25)" strokeWidth="2" />
          <g transform={`rotate(${(sweepA * 180) / Math.PI})`}>
            <path d="M0 0 L148 0 A148 148 0 0 1 104 104 Z" fill="url(#gRadar)" opacity="0.55" />
          </g>
          <defs>
            <linearGradient id="gRadar" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c56bff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#c56bff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {BLIPS.map((b, i) => {
            const d = BEAT * 1.2 + i * BEAT * 0.5;
            const p = easeOutBack(prog(lt, d, d + 0.4), 3);
            const x = Math.cos(b.a) * b.r * 140;
            const y = Math.sin(b.a) * b.r * 140;
            const ping = ((lt - d) % 1.2) / 1.2;
            return (
              <g key={i} opacity={clamp(prog(lt, d, d + 0.2))}>
                {p > 0.2 && (
                  <circle
                    cx={x}
                    cy={y}
                    r={6 + ping * 26}
                    fill="none"
                    stroke={b.c}
                    strokeWidth="2"
                    opacity={(1 - ping) * 0.8}
                  />
                )}
                <circle cx={x} cy={y} r={7 * clamp(p)} fill={b.c} />
              </g>
            );
          })}
        </svg>
      </div>

      {/* mission counter */}
      <div className="absolute" style={{ left: 470, top: 744, opacity: clamp(big * 1.4) }}>
        <div className="flex items-end gap-5" style={{ transform: `scale(${lerp(0.7, 1, clamp(big))})`, transformOrigin: "left bottom" }}>
          <span className="ds text-[168px] leading-[0.82] text-white" style={{ textShadow: "0 0 40px rgba(197,107,255,0.65)" }}>
            12
          </span>
          <div className="pb-5">
            <div className="mono text-[42px] font-bold leading-[1.1] tracking-[0.14em] text-white">
              NEW MISSIONS
            </div>
            <div className="mono text-[26px] tracking-[0.26em] text-[#c9ff3d]">
              NO BUY-IN REQUIRED
            </div>
          </div>
        </div>
      </div>

      {/* chips */}
      <div className="absolute" style={{ left: 1040, top: 742 }}>
        {CHIPS.map((c, i) => {
          const d = BEAT * 2.6 + i * 0.22;
          const p = easeOutExpo(prog(lt, d, d + 0.36));
          return (
            <div
              key={c}
              className="mono mb-4 inline-block font-bold tracking-[0.2em]"
              style={{
                display: "block",
                fontSize: 34,
                padding: "14px 24px",
                background: i === 0 ? "#c56bff" : "rgba(255,255,255,0.08)",
                color: i === 0 ? "#180030" : "#fff",
                border: "3px solid rgba(255,255,255,0.35)",
                transform: `skewX(-10deg) translateX(${(1 - p) * 120}px)`,
                opacity: clamp(p * 1.6),
                width: 520,
              }}
            >
              <span style={{ display: "inline-block", transform: "skewX(10deg)" }}>{c}</span>
            </div>
          );
        })}
      </div>
    </Shot>
  );
}
