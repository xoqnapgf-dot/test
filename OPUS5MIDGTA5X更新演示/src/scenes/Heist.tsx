import crewImg from "../assets/crew.jpg";
import { KineticWord, SvgLayer } from "../components/Type";
import { Corners, Panel, Shot, Tag } from "../components/Kit";
import { BEAT, clamp, easeOutExpo, lerp, prog } from "../lib/anim";

const BULLETS = [
  ["4-PLAYER", "CO-OP"],
  ["3 WAYS IN", "ONE VAULT"],
  ["NEW LOOT", "POOL"],
];

/** 00:05.76 – 00:09.60 — headline feature #1 */
export default function Heist({ lt }: { lt: number }) {
  const panelP = easeOutExpo(prog(lt, 0.05, 0.62));
  const scan = (lt * 0.42) % 1;
  const drift = easeOutExpo(prog(lt, 0, 3.8));

  const reveal = (delay: number) => (i: number) => {
    const d = delay + i * 0.022;
    const p = easeOutExpo(prog(lt, d, d + 0.42));
    return { dy: (1 - p) * 120, opacity: clamp(p * 2), sy: lerp(1.25, 1, p) };
  };

  return (
    <Shot>
      {/* angled colour field behind the type */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(105deg, rgba(255,120,20,0.16) 0%, rgba(0,0,0,0) 46%)",
        }}
      />
      <div
        className="absolute -left-[200px] top-[120px] h-[840px] w-[1200px] hatch"
        style={{
          opacity: 0.06,
          transform: `skewX(-12deg) translateX(${lerp(-60, 0, drift)}px)`,
        }}
      />

      {/* crew panel */}
      <Panel
        src={crewImg}
        tone={["#ff8a1e", "#2a0033"]}
        strength={0.72}
        style={{
          left: 1030,
          top: 92,
          width: 790,
          height: 896,
          transform: `translateX(${(1 - panelP) * 960}px) skewX(${(1 - panelP) * -6}deg)`,
        }}
        imgStyle={{ transform: `scale(${lerp(1.16, 1.02, drift)})`, objectPosition: "50% 28%" }}
      >
        <div
          className="absolute left-0 w-full"
          style={{
            top: `${scan * 100}%`,
            height: 3,
            background: "rgba(255,255,255,0.75)",
            boxShadow: "0 0 24px rgba(255,255,255,0.8)",
            opacity: 0.5,
          }}
        />
        <div className="absolute inset-0 scanlines" style={{ opacity: 0.5 }} />
        <Corners color="#ffd79a" size={46} inset={20} w={6} />
        <Tag bg="#08020f" fg="#ffb020" size={20} style={{ left: 26, bottom: 26 }}>
          OPS FILE // VW-04
        </Tag>
      </Panel>

      {/* chapter numeral */}
      <div style={{ opacity: prog(lt, 0.05, 0.3) }}>
        <SvgLayer>
          <KineticWord
            text="01"
            x={112}
            y={300}
            width={190}
            size={200}
            fill="none"
            stroke="#ffb020"
            strokeWidth={6}
            fx={(i) => {
              const p = easeOutExpo(prog(lt, 0.05 + i * 0.07, 0.5 + i * 0.07));
              return { dx: (1 - p) * -80, opacity: p };
            }}
          />
        </SvgLayer>
      </div>

      <Tag
        bg="#ff2d84"
        size={24}
        skew={-12}
        style={{
          left: 320,
          top: 196,
          opacity: prog(lt, 0.15, 0.4),
          transform: `skewX(-12deg) translateX(${(1 - easeOutExpo(prog(lt, 0.15, 0.6))) * -60}px)`,
        }}
      >
        NEW HEIST
      </Tag>

      <SvgLayer>
        <KineticWord
          text="THE VINEWOOD"
          x={112}
          y={560}
          width={840}
          size={168}
          tracking={-1}
          skew={-6}
          fill="#ffffff"
          stroke="#08020f"
          strokeWidth={12}
          fx={reveal(0.18)}
        />
        <KineticWord
          text="SCORE"
          x={112}
          y={760}
          width={690}
          size={230}
          tracking={-1}
          skew={-6}
          fill="url(#gHot)"
          stroke="#08020f"
          strokeWidth={14}
          shadow="rgba(255,176,32,0.4)"
          shadowOffset={[12, 14]}
          fx={reveal(0.3)}
        />
      </SvgLayer>

      {/* staggered bullets, one per beat */}
      {BULLETS.map((b, i) => {
        const d = BEAT * 3 + i * BEAT * 0.75;
        const p = easeOutExpo(prog(lt, d, d + 0.38));
        return (
          <div
            key={i}
            className="absolute flex items-center gap-5"
            style={{
              left: 112 + i * 300,
              top: 846,
              opacity: clamp(p * 1.6),
              transform: `translateY(${(1 - p) * 42}px)`,
            }}
          >
            <span
              className="block"
              style={{
                width: 16,
                height: 16,
                background: "#ffb020",
                transform: `rotate(45deg) scale(${p})`,
                boxShadow: "0 0 18px rgba(255,176,32,0.8)",
              }}
            />
            <span className="mono text-[36px] font-bold leading-[1.3] tracking-[0.1em] text-white">
              {b[0]}
              <br />
              <span className="text-white/60">{b[1]}</span>
            </span>
          </div>
        );
      })}
    </Shot>
  );
}
