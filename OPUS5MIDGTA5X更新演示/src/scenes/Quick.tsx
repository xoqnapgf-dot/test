import { KineticWord, SvgLayer } from "../components/Type";
import { Shot } from "../components/Kit";
import { BAR, clamp, easeOutBack, easeOutExpo, easeSlam, lerp, prog } from "../lib/anim";

const CHIPS: Array<[string, string]> = [
  ["+40", "WARDROBE ITEMS"],
  ["30", "NEW RACES"],
  ["24", "RADIO TRACKS"],
  ["NEW", "CREW EMBLEMS"],
  ["+9", "PHOTO FILTERS"],
  ["ALL", "PLATFORMS PATCHED"],
];

const MARQUEE =
  "ANTI-CHEAT PASS · LOAD-TIME FIX · CREW EMBLEM EDITOR · NEW WEEKLY PLAYLIST · GARAGE SORTING · PHOTO MODE FILTERS · RADIO: 24 NEW TRACKS · BALANCE PATCH · ";

const ACCENT = ["#ff2d84", "#19e3ff", "#c9ff3d", "#ffb020", "#c56bff", "#ffffff"];

/** 00:17.28 – 00:21.12 — the rapid-fire "also in the drop" block */
export default function Quick({ lt }: { lt: number }) {
  const exit = prog(lt, BAR, BAR + 0.3); // chips clear out on the bar line
  const headP = prog(lt, 0.02, 0.3);

  const slamFx = (delay: number) => (i: number, n: number) => {
    const d = delay + i * 0.03;
    const p = easeSlam(prog(lt, d, d + 0.46));
    return {
      dy: (1 - p) * (i % 2 ? 150 : -150),
      sy: lerp(1.6, 1, p),
      opacity: clamp(p * 2),
      rot: (1 - p) * (i % 2 ? 6 : -6),
      dx: (1 - p) * ((i - (n - 1) / 2) / n) * 260,
    };
  };

  return (
    <Shot>
      {/* header */}
      <div
        className="absolute left-[112px] top-[140px] flex items-center gap-6"
        style={{
          opacity: headP * (1 - exit),
          transform: `translateY(${(1 - easeOutExpo(headP)) * -40 - exit * 60}px)`,
        }}
      >
        <span
          className="mono px-6 py-3 text-[28px] font-bold tracking-[0.34em]"
          style={{ background: "#c9ff3d", color: "#0b1200", transform: "skewX(-10deg)" }}
        >
          <span style={{ display: "inline-block", transform: "skewX(10deg)" }}>
            ALSO IN THE DROP
          </span>
        </span>
        <span className="mono text-[24px] tracking-[0.3em] text-white/45">
          PATCH NOTES 1.72
        </span>
      </div>

      {/* chip grid — one per 16th-note-ish beat */}
      <div className="absolute inset-0">
        {CHIPS.map((c, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const d = 0.18 + i * 0.2;
          const p = easeOutBack(prog(lt, d, d + 0.4), 2.2);
          const out = easeOutExpo(prog(lt, BAR + i * 0.025, BAR + 0.34 + i * 0.025));
          return (
            <div
              key={i}
              className="absolute"
              style={{
                left: 112 + col * 570,
                top: 296 + row * 300,
                width: 520,
                height: 240,
                opacity: clamp(p * 1.4) * (1 - out),
                transform: `translateY(${(1 - clamp(p)) * 70 - out * 220}px) scale(${lerp(0.82, 1, clamp(p))}) rotate(${(1 - clamp(p)) * (i % 2 ? 3 : -3)}deg)`,
              }}
            >
              <div
                className="relative h-full w-full"
                style={{
                  background: "rgba(10,4,18,0.82)",
                  border: `4px solid ${ACCENT[i]}`,
                  boxShadow: `0 0 34px ${ACCENT[i]}33, 0 18px 50px rgba(0,0,0,0.6)`,
                }}
              >
                <div
                  className="absolute left-0 top-0 h-[10px] w-full"
                  style={{ background: ACCENT[i] }}
                />
                <div className="flex h-full flex-col justify-center px-8">
                  <span
                    className="ds text-[110px] leading-[0.84]"
                    style={{ color: ACCENT[i], textShadow: `0 0 28px ${ACCENT[i]}66` }}
                  >
                    {c[0]}
                  </span>
                  <span className="mono mt-2 text-[33px] font-bold tracking-[0.12em] text-white/85">
                    {c[1]}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* bar 2: the payoff line */}
      <SvgLayer style={{ opacity: clamp(prog(lt, BAR + 0.1, BAR + 0.25)) }}>
        <KineticWord
          text="FREE FOR"
          x={960}
          y={500}
          width={900}
          size={190}
          align="center"
          skew={-7}
          fill="#ffffff"
          stroke="#07030c"
          strokeWidth={14}
          fx={slamFx(BAR + 0.12)}
        />
        <KineticWord
          text="EVERY PLAYER"
          x={960}
          y={740}
          width={1480}
          size={240}
          align="center"
          skew={-7}
          fill="url(#gHot)"
          stroke="#07030c"
          strokeWidth={16}
          shadow="rgba(201,255,61,0.45)"
          shadowOffset={[14, 16]}
          fx={slamFx(BAR + 0.26)}
        />
      </SvgLayer>

      {/* marquee */}
      <div
        className="absolute bottom-[86px] left-0 w-full overflow-hidden"
        style={{
          height: 64,
          background: "#07030c",
          borderTop: "3px solid rgba(255,255,255,0.18)",
          borderBottom: "3px solid rgba(255,255,255,0.18)",
          opacity: clamp(prog(lt, BAR + 0.3, BAR + 0.6)),
        }}
      >
        <div
          className="mono absolute whitespace-nowrap py-4 text-[26px] font-bold tracking-[0.24em] text-white/70"
          style={{ transform: `translateX(${-((lt * 190) % 1700)}px)` }}
        >
          {MARQUEE.repeat(4)}
        </div>
      </div>
    </Shot>
  );
}
