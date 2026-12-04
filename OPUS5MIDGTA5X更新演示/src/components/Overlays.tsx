import { BAR, clamp, easeInOutCubic, hash, prog } from "../lib/anim";

const CUTS = [BAR * 1, BAR * 3, BAR * 5, BAR * 7, BAR * 9, BAR * 11];
const WIPE_COLORS = ["#ff2d84", "#ffb020", "#19e3ff", "#c56bff", "#c9ff3d", "#ff2d84"];

/** screen-space finish: transition wipes, grain, scanlines, vignette */
export default function Overlays({ t }: { t: number }) {
  const gi = Math.floor(t * 14);
  const gx = Math.floor(hash(gi) * 180);
  const gy = Math.floor(hash(gi + 41) * 180);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* hard-cut wipes */}
      {CUTS.map((c, i) => {
        const p = prog(t, c - 0.1, c + 0.16);
        if (p <= 0 || p >= 1) return null;
        const e = easeInOutCubic(p);
        return (
          <div key={c} className="absolute inset-0">
            <div
              className="absolute -top-[10%] h-[120%] w-[160%]"
              style={{
                left: `${-160 + e * 260}%`,
                background: WIPE_COLORS[i % WIPE_COLORS.length],
                transform: "skewX(-14deg)",
              }}
            />
            <div
              className="absolute -top-[10%] h-[120%] w-[160%]"
              style={{
                left: `${-160 + clamp(e * 1.22) * 260}%`,
                background: "#07030c",
                transform: "skewX(-14deg)",
              }}
            />
          </div>
        );
      })}

      {/* film grain */}
      <div
        className="absolute inset-0 grain"
        style={{
          opacity: 0.085,
          mixBlendMode: "overlay",
          backgroundPosition: `${gx}px ${gy}px`,
        }}
      />
      {/* scanlines */}
      <div className="absolute inset-0 scanlines" style={{ opacity: 0.4 }} />
      {/* chromatic edge + vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.55) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          boxShadow: "inset 0 0 180px rgba(10,0,20,0.75)",
        }}
      />
    </div>
  );
}
