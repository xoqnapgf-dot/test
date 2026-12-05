import { useId } from "react";
import type { LocationRecord } from "../data/archive";

/* Deterministic pseudo-random so every render of a scene is identical. */
function seeded(seed: number) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

type SceneProps = {
  variant?: "card" | "hero";
  className?: string;
};

/* ==========================================================================
   TRANSFINITE TOPOLOGY NET — cold mathematical web
   ========================================================================== */
export function TopologyScene({ variant = "card", className = "" }: SceneProps) {
  const uid = useId().replace(/[:]/g, "");
  const random = seeded(91);
  const nodes = Array.from({ length: 34 }, (_, index) => ({
    x: 40 + random() * 880,
    y: 34 + random() * 430,
    r: index < 5 ? 4.4 : 1.1 + random() * 2.2,
    major: index < 7,
    delay: (index % 9) * 0.7,
  }));
  const edges: [number, number][] = [];
  nodes.forEach((node, index) => {
    for (let other = index + 1; other < nodes.length; other += 1) {
      const target = nodes[other];
      const distance = Math.hypot(node.x - target.x, node.y - target.y);
      if (distance < 168 && edges.length < 58) edges.push([index, other]);
    }
  });

  return (
    <div
      className={`scene scene-topology scene--${variant} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 960 500" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`${uid}-bg`} cx="64%" cy="38%" r="72%">
            <stop offset="0%" stopColor="#14334a" />
            <stop offset="52%" stopColor="#081826" />
            <stop offset="100%" stopColor="#03070b" />
          </radialGradient>
          <radialGradient id={`${uid}-glow`}>
            <stop offset="0%" stopColor="#bcdcf3" stopOpacity=".9" />
            <stop offset="45%" stopColor="#5b9ec4" stopOpacity=".28" />
            <stop offset="100%" stopColor="#2d6c8c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-edge`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7fb2d1" stopOpacity=".06" />
            <stop offset="48%" stopColor="#b9d8ea" stopOpacity=".55" />
            <stop offset="100%" stopColor="#5b93b3" stopOpacity=".08" />
          </linearGradient>
          <filter id={`${uid}-soft`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
          <filter id={`${uid}-blur`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        <rect width="960" height="500" fill={`url(#${uid}-bg)`} />

        {/* deep nebula fields */}
        <g filter={`url(#${uid}-blur)`} opacity=".7">
          <ellipse cx="720" cy="128" rx="196" ry="108" fill="#164b66" opacity=".35" />
          <ellipse cx="238" cy="372" rx="170" ry="96" fill="#123a52" opacity=".4" />
          <ellipse cx="500" cy="250" rx="128" ry="86" fill="#1d5d7a" opacity=".2" />
        </g>

        {Array.from({ length: 130 }).map((_, index) => {
          const x = (index * 733) % 960;
          const y = (index * 271) % 500;
          return (
            <circle
              key={`s-${index}`}
              cx={x}
              cy={y}
              r={index % 17 === 0 ? 1.15 : 0.55}
              fill="#d8e9f3"
              opacity={index % 17 === 0 ? 0.6 : 0.25}
            />
          );
        })}

        {/* nested survey rings */}
        <g fill="none" stroke="#9cc6dd" strokeOpacity=".17">
          <ellipse cx="500" cy="250" rx="392" ry="212" strokeDasharray="1 9" />
          <ellipse cx="500" cy="250" rx="286" ry="154" strokeDasharray="2 7" strokeOpacity=".24" />
          <ellipse cx="500" cy="250" rx="172" ry="94" strokeOpacity=".12" />
          <circle cx="500" cy="250" r="430" />
        </g>

        <g stroke={`url(#${uid}-edge)`} strokeWidth=".8" filter={`url(#${uid}-soft)`}>
          {edges.map(([from, to], index) => {
            const a = nodes[from];
            const b = nodes[to];
            const midX = (a.x + b.x) / 2 + (index % 5 - 2) * 12;
            const midY = (a.y + b.y) / 2 + (index % 7 - 3) * 9;
            return (
              <path
                key={`e-${from}-${to}`}
                d={`M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`}
                fill="none"
                strokeDasharray={index % 6 === 0 ? "2 6" : undefined}
              />
            );
          })}
        </g>

        <g>
          {nodes.map((node, index) => (
            <g key={`n-${index}`} className="scene-node" style={{ animationDelay: `${node.delay}s` }}>
              <circle cx={node.x} cy={node.y} r={node.major ? 30 : 13} fill={`url(#${uid}-glow)`} opacity={node.major ? 0.62 : 0.32} />
              <circle cx={node.x} cy={node.y} r={node.r} fill="#d2e8f4" />
              {node.major && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="17"
                  fill="none"
                  stroke="#b7d8ea"
                  strokeOpacity=".4"
                  strokeDasharray="1 4"
                />
              )}
            </g>
          ))}
        </g>

        <g fill="none" stroke="#a9cfe4" strokeOpacity=".5">
          <circle cx="500" cy="250" r="7" />
          <circle cx="500" cy="250" r="22" strokeOpacity=".2" />
          <path d="M500 236v-9M500 264v9M486 250h-9M514 250h9" strokeOpacity=".35" />
        </g>

        <g
          fill="#b7d5e6"
          opacity=".55"
          style={{ fontFamily: "var(--mono)", fontSize: 8, letterSpacing: 2.4 }}
        >
          <text x="34" y="36">NETWORK PARTIAL SURVEY / NODE MAP</text>
          <text x="34" y="52" opacity=".55" style={{ fontSize: 6.5, letterSpacing: 1.5 }}>
            OMNI-AXIOM UNIVERSE IS ONE LOCAL BRANCH
          </text>
          {variant === "hero" && (
            <>
              <text x="744" y="456" opacity=".6" style={{ fontSize: 6.5, letterSpacing: 1.4 }}>
                EVERY BRANCH CARRIES UNCOUNTABLY MANY SYSTEMS
              </text>
              <text x="664" y="118" opacity=".5" style={{ fontSize: 6.5, letterSpacing: 1.4 }}>
                LOCAL NODE / 0.000…∞
              </text>
            </>
          )}
        </g>
      </svg>
      <span className="scene-grain" />
      <span className="scene-vignette" />
    </div>
  );
}

/* ==========================================================================
   COMMITTEE GALLERY — perspective hall of captured universes
   ========================================================================== */
export function GalleryScene({ variant = "card", className = "" }: SceneProps) {
  const uid = useId().replace(/[:]/g, "");
  const vitrines = [
    { x: 150, w: 92, h: 168, glow: 0.9 },
    { x: 296, w: 74, h: 130, glow: 0.68 },
    { x: 412, w: 60, h: 104, glow: 0.9 },
    { x: 490, w: 48, h: 84, glow: 0.55 },
    { x: 548, w: 40, h: 68, glow: 0.74 },
    { x: 672, w: 66, h: 112, glow: 0.6 },
    { x: 776, w: 86, h: 152, glow: 0.88 },
    { x: 892, w: 108, h: 188, glow: 0.64 },
  ];

  return (
    <div
      className={`scene scene-gallery scene--${variant} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 960 500" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b0a07" />
            <stop offset="42%" stopColor="#171208" />
            <stop offset="100%" stopColor="#070604" />
          </linearGradient>
          <radialGradient id={`${uid}-pool`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8cf9a" stopOpacity=".55" />
            <stop offset="100%" stopColor="#c9ab73" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-orb`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#fbf1d8" />
            <stop offset="26%" stopColor="#e3c58b" stopOpacity=".92" />
            <stop offset="62%" stopColor="#7d5c2d" stopOpacity=".65" />
            <stop offset="100%" stopColor="#1a1206" stopOpacity=".15" />
          </radialGradient>
          <linearGradient id={`${uid}-case`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2a2115" stopOpacity=".9" />
            <stop offset="18%" stopColor="#0d0a06" stopOpacity=".35" />
            <stop offset="50%" stopColor="#4a3a20" stopOpacity=".35" />
            <stop offset="84%" stopColor="#0d0a06" stopOpacity=".4" />
            <stop offset="100%" stopColor="#2a2115" stopOpacity=".9" />
          </linearGradient>
          <filter id={`${uid}-blur`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        <rect width="960" height="500" fill={`url(#${uid}-bg)`} />

        {/* distant window / void */}
        <g>
          <rect x="330" y="74" width="300" height="236" fill="#03060a" />
          <rect x="330" y="74" width="300" height="236" fill="none" stroke="#5b4726" strokeOpacity=".5" />
          {Array.from({ length: 34 }).map((_, index) => (
            <circle
              key={index}
              cx={346 + ((index * 97) % 268)}
              cy={92 + ((index * 53) % 200)}
              r={index % 6 === 0 ? 1.1 : 0.6}
              fill="#e6dcc4"
              opacity={0.28 + (index % 5) * 0.12}
            />
          ))}
          <path d="M480 74v236M330 192h300" stroke="#3b2f1d" strokeOpacity=".6" strokeWidth="1.4" />
          <ellipse cx="480" cy="300" rx="160" ry="24" fill={`url(#${uid}-pool)`} opacity=".25" filter={`url(#${uid}-blur)`} />
        </g>

        {/* ceiling / floor perspective */}
        <g fill="none" stroke="#8e7442" strokeOpacity=".22">
          <path d="M0 500 L330 310 M960 500 L630 310" />
          <path d="M0 0 L330 74 M960 0 L630 74" />
          <path d="M0 452 L330 300 M960 452 L630 300" strokeOpacity=".12" />
          <path d="M0 404 L330 288 M960 404 L630 288" strokeOpacity=".1" />
          <path d="M0 356 L330 276 M960 356 L630 276" strokeOpacity=".08" />
          {Array.from({ length: 11 }).map((_, index) => {
            const t = index / 10;
            const y = 310 + Math.pow(t, 1.8) * 190;
            return <path key={index} d={`M${330 - t * 330} ${y} L${630 + t * 330} ${y}`} strokeOpacity=".07" />;
          })}
        </g>

        {/* vitrines */}
        {vitrines.map((item, index) => {
          const baseY = 402 - (index % 3) * 6;
          const centerX = item.x + item.w / 2;
          return (
            <g key={index}>
              <rect
                x={item.x}
                y={baseY - item.h}
                width={item.w}
                height={item.h}
                fill={`url(#${uid}-case)`}
                stroke="#9c7f45"
                strokeOpacity={0.46}
                strokeWidth="1"
              />
              {/* shelf */}
              <rect x={item.x - 4} y={baseY - 3} width={item.w + 8} height="6" fill="#241a0e" stroke="#a5894f" strokeOpacity=".4" />
              {/* glass orb */}
              <circle
                cx={centerX}
                cy={baseY - item.h * 0.52}
                r={item.w * 0.29}
                fill={`url(#${uid}-orb)`}
                opacity={item.glow}
              />
              <circle
                cx={centerX}
                cy={baseY - item.h * 0.52}
                r={item.w * 0.29}
                fill="none"
                stroke="#f7ecd2"
                strokeOpacity=".35"
              />
              <ellipse
                cx={centerX}
                cy={baseY - item.h * 0.52}
                rx={item.w * 0.42}
                ry={item.w * 0.1}
                fill="none"
                stroke="#f0e2c4"
                strokeOpacity=".3"
                transform={`rotate(-16 ${centerX} ${baseY - item.h * 0.52})`}
              />
              {/* galaxy dust inside */}
              <circle cx={centerX - 3} cy={baseY - item.h * 0.55} r={item.w * 0.1} fill="#fff7e4" opacity=".55" />
              <ellipse cx={centerX} cy={baseY - 12} rx={item.w * 0.36} ry="7" fill={`url(#${uid}-pool)`} opacity=".5" />
            </g>
          );
        })}

        {/* light pools */}
        <g filter={`url(#${uid}-blur)`} opacity=".5">
          <ellipse cx="480" cy="200" rx="330" ry="130" fill="#b58d47" opacity=".12" />
        </g>

        <g fill="#e2c793" opacity=".62" style={{ fontFamily: "var(--mono)", fontSize: 8, letterSpacing: 2.6 }}>
          <text x="34" y="36">COMMITTEE GALLERY / HALL OF ASSIGNED UNIVERSES</text>
          <text x="34" y="52" opacity=".6" style={{ fontSize: 6.5, letterSpacing: 1.5 }}>
            QUOTA APPLIED AT THE AGE OF SIXTEEN
          </text>
        </g>
        <g stroke="#d3b271" strokeOpacity=".4" fill="none">
          <path d="M906 36h20v20M906 464h20v-20M34 464h20M54 36h-20" />
        </g>
      </svg>
      <span className="scene-grain" />
      <span className="scene-vignette" />
    </div>
  );
}

/* ==========================================================================
   AGATE PLATFORM — storm-wrecked ritual site
   ========================================================================== */
export function AgateScene({ variant = "card", className = "" }: SceneProps) {
  const uid = useId().replace(/[:]/g, "");
  const petals = Array.from({ length: 16 }, (_, index) => ({
    x: 250 + ((index * 83) % 460),
    y: 340 + ((index * 47) % 108),
    r: (index % 5) * 5 + (index % 3) * 4,
    o: 0.28 + (index % 4) * 0.12,
  }));

  return (
    <div
      className={`scene scene-agate scene--${variant} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 960 500" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c0705" />
            <stop offset="42%" stopColor="#4b130c" />
            <stop offset="72%" stopColor="#2b0d09" />
            <stop offset="100%" stopColor="#0a0504" />
          </linearGradient>
          <radialGradient id={`${uid}-storm`} cx="58%" cy="36%" r="46%">
            <stop offset="0%" stopColor="#c9634a" stopOpacity=".55" />
            <stop offset="60%" stopColor="#7a2318" stopOpacity=".18" />
            <stop offset="100%" stopColor="#2b0d09" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-stone`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4c2721" />
            <stop offset="38%" stopColor="#2a1512" />
            <stop offset="62%" stopColor="#61312a" />
            <stop offset="100%" stopColor="#170b09" />
          </linearGradient>
          <linearGradient id={`${uid}-edge`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a75a45" stopOpacity=".8" />
            <stop offset="100%" stopColor="#3a1711" stopOpacity="0" />
          </linearGradient>
          <filter id={`${uid}-soft`}>
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
          <filter id={`${uid}-cloud`} x="-10%" y="-30%" width="120%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.026" numOctaves="4" seed="7" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope=".34" />
            </feComponentTransfer>
            <feComposite operator="in" in2="SourceGraphic" />
          </filter>
        </defs>

        <rect width="960" height="500" fill={`url(#${uid}-sky)`} />
        <rect width="960" height="500" fill={`url(#${uid}-storm)`} />
        <rect width="960" height="500" filter={`url(#${uid}-cloud)`} opacity=".6" />

        {/* distant dead grove */}
        <g stroke="#160806" fill="none" strokeWidth="3" opacity=".85">
          {[
            "M60 340 L54 210 M54 240 L18 198 M54 226 L92 180 M54 260 L24 244",
            "M906 336 L916 196 M916 226 L962 178 M916 248 L878 200 M916 270 L954 252",
            "M158 320 L150 238 M150 258 L110 224 M150 274 L192 238",
            "M810 322 L820 234 M820 256 L858 220 M820 274 L782 240",
          ].map((path, index) => (
            <path key={index} d={path} strokeWidth={index < 2 ? 4 : 2.4} opacity={index < 2 ? 0.8 : 0.55} />
          ))}
        </g>

        {/* lightning */}
        <path
          d="M642 0 L598 118 L646 116 L586 232 L636 226 L560 356"
          fill="none"
          stroke="#f0cdae"
          strokeWidth="1.4"
          opacity=".7"
          filter={`url(#${uid}-soft)`}
        />
        <path
          d="M642 0 L598 118 L646 116 L586 232 L636 226 L560 356"
          fill="none"
          stroke="#ffeedd"
          strokeWidth=".5"
          opacity=".9"
        />

        {/* horizon mist */}
        <ellipse cx="480" cy="350" rx="520" ry="76" fill="#5a1c12" opacity=".28" filter={`url(#${uid}-soft)`} />

        {/* platform slab */}
        <g>
          <ellipse cx="480" cy="424" rx="318" ry="80" fill="#0a0504" opacity=".7" />
          <ellipse cx="480" cy="420" rx="292" ry="66" fill="none" stroke="#6b3428" strokeOpacity=".3" />
          <path d="M212 366 L480 300 L748 366 L480 436 Z" fill={`url(#${uid}-stone)`} stroke="#8d4b3a" strokeOpacity=".55" strokeWidth="1.2" />
          <path d="M212 366 L480 300 L748 366 L480 404 Z" fill="none" stroke={`url(#${uid}-edge)`} strokeWidth="1" opacity=".7" />
          {/* agate banding */}
          {Array.from({ length: 7 }).map((_, index) => (
            <path
              key={index}
              d={`M${236 + index * 12} ${372 - index * 2} C 340 ${336 + index * 5}, 420 ${318 + index * 4}, 480 ${302 + index * 3} S 650 ${340 + index * 3}, ${724 - index * 12} ${372 - index * 2}`}
              fill="none"
              stroke={index % 2 ? "#8f4b39" : "#3c1d18"}
              strokeOpacity={0.2 + index * 0.05}
              strokeWidth={index % 3 === 0 ? 2.2 : 1}
            />
          ))}
          {/* cracks */}
          <g stroke="#1a0a07" strokeWidth="1.1" fill="none" opacity=".85">
            <path d="M342 360 L414 386 L402 412 L472 430" />
            <path d="M414 386 L462 366 L510 378" />
            <path d="M604 356 L566 382 L598 404 L556 420" />
            <path d="M566 382 L528 372" />
          </g>
          {/* wet highlights */}
          <g stroke="#e4a58a" strokeOpacity=".4" fill="none">
            <path d="M300 372 L476 318" />
            <path d="M512 314 L706 370" />
            <path d="M408 394 L526 402" strokeOpacity=".22" />
          </g>
        </g>

        {/* broken plinth */}
        <g>
          <ellipse cx="480" cy="352" rx="66" ry="18" fill="#170b09" opacity=".8" />
          <ellipse cx="480" cy="344" rx="58" ry="14" fill="#3a1c16" stroke="#8a4a39" strokeOpacity=".5" />
          <path d="M446 342 L452 318 L508 320 L516 342 Z" fill="#2a1310" stroke="#7d4031" strokeOpacity=".5" />
          <path d="M452 318 L470 306 L508 320" fill="none" stroke="#a15a45" strokeOpacity=".55" />
          <path d="M470 306 L492 300 L500 312" fill="none" stroke="#c2735b" strokeOpacity=".4" />
        </g>

        {/* petals + ash */}
        <g>
          {petals.map((petal, index) => (
            <ellipse
              key={index}
              cx={petal.x}
              cy={petal.y}
              rx={petal.r * 0.7 + 2}
              ry={petal.r * 0.42 + 1.2}
              fill={index % 3 === 0 ? "#d8c6ae" : "#9b6a55"}
              opacity={petal.o}
              transform={`rotate(${(index * 37) % 180} ${petal.x} ${petal.y})`}
            />
          ))}
        </g>

        {/* rain */}
        <g stroke="#e7b7a2" strokeOpacity=".16">
          {Array.from({ length: 40 }).map((_, index) => {
            const x = (index * 113) % 980;
            const y = (index * 67) % 470;
            return <line key={index} x1={x} y1={y} x2={x - 5} y2={y + 22} />;
          })}
        </g>

        <g fill="#d8b39d" opacity=".55" style={{ fontFamily: "var(--mono)", fontSize: 8, letterSpacing: 2.4 }}>
          <text x="34" y="36">AGATE PLATFORM / POST-EVENT SURVEY</text>
          <text x="34" y="52" opacity=".55" style={{ fontSize: 6.5, letterSpacing: 1.5 }}>
            SITE RESHAPED BY THE LORD OF NEGATIVE FIRE
          </text>
        </g>
      </svg>
      <span className="scene-grain" />
      <span className="scene-vignette" />
    </div>
  );
}

/* ==========================================================================
   SILVER WEB — star filaments, glass sphere fleet
   ========================================================================== */
export function SilverScene({ variant = "card", className = "" }: SceneProps) {
  const uid = useId().replace(/[:]/g, "");
  const strands = [
    { d: "M-40 380 C 160 300, 250 420, 420 300 S 700 150, 1000 210", w: 1.1, o: 0.85 },
    { d: "M-40 300 C 150 250, 300 330, 470 240 S 740 110, 1000 160", w: 0.6, o: 0.55 },
    { d: "M-40 460 C 140 380, 290 470, 460 360 S 760 240, 1000 300", w: 0.8, o: 0.7 },
    { d: "M-40 200 C 180 160, 340 250, 520 170 S 780 60, 1000 90", w: 0.5, o: 0.45 },
    { d: "M120 520 C 200 380, 380 340, 560 240 S 760 60, 820 -40", w: 0.7, o: 0.5 },
    { d: "M320 520 C 380 400, 300 300, 430 210 S 560 40, 520 -40", w: 0.55, o: 0.4 },
    { d: "M700 520 C 640 400, 740 320, 700 210 S 760 60, 840 -40", w: 0.6, o: 0.45 },
    { d: "M1000 420 C 840 380, 760 300, 620 280 S 400 220, 300 40", w: 0.45, o: 0.35 },
  ];

  return (
    <div
      className={`scene scene-silver scene--${variant} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 960 500" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#060b0e" />
            <stop offset="48%" stopColor="#121b20" />
            <stop offset="100%" stopColor="#05080a" />
          </linearGradient>
          <linearGradient id={`${uid}-fil`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e8f0f2" stopOpacity=".05" />
            <stop offset="38%" stopColor="#f4f8f8" stopOpacity=".85" />
            <stop offset="66%" stopColor="#9fb4ba" stopOpacity=".5" />
            <stop offset="100%" stopColor="#e8f0f2" stopOpacity=".04" />
          </linearGradient>
          <radialGradient id={`${uid}-gal`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#eef4f5" stopOpacity=".9" />
            <stop offset="18%" stopColor="#c2d3d8" stopOpacity=".45" />
            <stop offset="58%" stopColor="#5e7c85" stopOpacity=".14" />
            <stop offset="100%" stopColor="#0a1215" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-sphere`} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#f8fbfb" />
            <stop offset="26%" stopColor="#c8d8db" stopOpacity=".9" />
            <stop offset="64%" stopColor="#5c757c" stopOpacity=".55" />
            <stop offset="100%" stopColor="#111a1d" stopOpacity=".9" />
          </radialGradient>
          <filter id={`${uid}-glow`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
          <filter id={`${uid}-big`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <rect width="960" height="500" fill={`url(#${uid}-bg)`} />

        {/* galaxies */}
        <g filter={`url(#${uid}-big)`} opacity=".85">
          <ellipse cx="196" cy="118" rx="96" ry="52" fill="#5b7b86" opacity=".32" />
          <ellipse cx="784" cy="382" rx="118" ry="62" fill="#47616b" opacity=".28" />
          <ellipse cx="640" cy="86" rx="70" ry="38" fill="#6f8b93" opacity=".2" />
        </g>
        <g transform="translate(196 118) rotate(-18)" opacity=".72">
          <ellipse rx="56" ry="15" fill="none" stroke="#d7e5e8" strokeOpacity=".45" />
          <ellipse rx="34" ry="8" fill="#e8f1f2" fillOpacity=".5" filter={`url(#${uid}-glow)`} />
          <circle r="3.5" fill="#fff" />
        </g>
        <g transform="translate(784 382) rotate(24)" opacity=".5">
          <ellipse rx="72" ry="18" fill="none" stroke="#c9d9dd" strokeOpacity=".35" />
          <ellipse rx="40" ry="9" fill="#dde9eb" fillOpacity=".4" filter={`url(#${uid}-glow)`} />
        </g>

        {/* stars */}
        {Array.from({ length: 150 }).map((_, index) => {
          const x = (index * 617) % 960;
          const y = (index * 331) % 500;
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r={index % 23 === 0 ? 1.2 : 0.5}
              fill="#eef6f7"
              opacity={index % 23 === 0 ? 0.7 : 0.22}
            />
          );
        })}

        {/* filaments */}
        <g fill="none">
          {strands.map((strand, index) => (
            <g key={index}>
              <path d={strand.d} stroke="#cfe0e4" strokeOpacity={strand.o * 0.22} strokeWidth={strand.w * 7} filter={`url(#${uid}-glow)`} />
              <path d={strand.d} stroke={`url(#${uid}-fil)`} strokeOpacity={strand.o} strokeWidth={strand.w} />
            </g>
          ))}
        </g>

        {/* anchor nodes */}
        {[
          [318, 328], [512, 262], [684, 208], [186, 372], [806, 292], [430, 194],
        ].map(([x, y], index) => (
          <g key={index}>
            <circle cx={x} cy={y} r="11" fill={`url(#${uid}-gal)`} />
            <circle cx={x} cy={y} r="1.7" fill="#f4fafa" />
            <circle cx={x} cy={y} r="16" fill="none" stroke="#dce9ec" strokeOpacity=".25" strokeDasharray="1 5" />
          </g>
        ))}

        {/* glass sphere craft */}
        <g transform="translate(654 226)">
          <ellipse cx="0" cy="10" rx="26" ry="9" fill="#dff0f3" opacity=".16" filter={`url(#${uid}-glow)`} />
          <circle r="17" fill={`url(#${uid}-sphere)`} stroke="#f0f7f7" strokeOpacity=".5" />
          <ellipse cx="-5" cy="-5" rx="6" ry="3.6" fill="#fff" opacity=".75" />
          <circle cx="5" cy="4" r="4.5" fill="none" stroke="#e8f3f4" strokeOpacity=".5" />
          <path d="M-28 12 C -12 5, 12 5, 28 12" fill="none" stroke="#e6f1f3" strokeOpacity=".4" strokeWidth=".7" />
        </g>

        <g fill="#d5e6ea" opacity=".58" style={{ fontFamily: "var(--mono)", fontSize: 8, letterSpacing: 2.4 }}>
          <text x="34" y="36">THE SILVER WEB / STELLAR FILAMENT ARRAY</text>
          <text x="34" y="52" opacity=".55" style={{ fontSize: 6.5, letterSpacing: 1.5 }}>
            NO FLEET WAS VISIBLE. NO SMOKE REMAINED.
          </text>
        </g>
        <g stroke="#d9e8ec" strokeOpacity=".35" fill="none">
          <path d="M902 470h24v-24M34 470h24M926 36h-24M58 36v24" />
        </g>
      </svg>
      <span className="scene-grain" />
      <span className="scene-vignette" />
    </div>
  );
}

/* ==========================================================================
   TRANSCENDENTAL MATRIX — white cube in an erased void
   ========================================================================== */
export function MatrixScene({ variant = "card", className = "" }: SceneProps) {
  const uid = useId().replace(/[:]/g, "");
  return (
    <div className={`scene scene-matrix scene--${variant} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 960 500" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="46%" r="62%">
            <stop offset="0%" stopColor="#f7f6f1" />
            <stop offset="34%" stopColor="#e4e3dc" />
            <stop offset="72%" stopColor="#a9a8a1" />
            <stop offset="100%" stopColor="#1a1a18" />
          </radialGradient>
          <linearGradient id={`${uid}-face1`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dcdad2" />
          </linearGradient>
          <linearGradient id={`${uid}-face2`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cfcdc4" />
            <stop offset="100%" stopColor="#8f8e86" />
          </linearGradient>
          <filter id={`${uid}-shadow`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        <rect width="960" height="500" fill={`url(#${uid}-bg)`} />
        {/* erased horizon */}
        <path d="M0 372 L960 372 L960 500 L0 500 Z" fill="#0f0f0e" opacity=".92" />
        <path d="M0 372 L960 372" stroke="#f4f2ea" strokeOpacity=".4" />
        {Array.from({ length: 9 }).map((_, index) => (
          <path
            key={index}
            d={`M${480 + (index - 4) * 118} 372 L${480 + (index - 4) * 380} 500`}
            stroke="#f2efe6"
            strokeOpacity=".07"
          />
        ))}
        <ellipse cx="480" cy="398" rx="160" ry="22" fill="#000" opacity=".55" filter={`url(#${uid}-shadow)`} />
        {/* cube */}
        <g>
          <polygon points="420,196 494,172 560,196 486,220" fill={`url(#${uid}-face1)`} />
          <polygon points="420,196 486,220 486,320 420,296" fill="#f2f0e9" />
          <polygon points="486,220 560,196 560,296 486,320" fill={`url(#${uid}-face2)`} />
          <polygon points="420,196 486,220 486,320 420,296" fill="none" stroke="#fff" strokeOpacity=".7" />
          <polygon points="486,220 560,196 560,296 486,320" fill="none" stroke="#6d6d66" strokeOpacity=".4" />
          <path d="M438 210 L438 300" stroke="#d5d3ca" strokeOpacity=".7" />
          <path d="M452 214 L452 306" stroke="#e9e7df" strokeOpacity=".6" />
          <text x="502" y="268" fill="#6f6f68" opacity=".55" style={{ fontFamily: "var(--mono)", fontSize: 7, letterSpacing: 2 }}>
            ∅
          </text>
        </g>
        <g fill="#f2f0e8" opacity=".45" style={{ fontFamily: "var(--mono)", fontSize: 8, letterSpacing: 2.6 }}>
          <text x="34" y="36">TRANSCENDENTAL MATRIX / WHITE CUBE</text>
          <text x="34" y="52" opacity=".7" style={{ fontSize: 6.5, letterSpacing: 1.5 }}>
            A WEAPONIZED ERROR — VISUAL RECONSTRUCTION
          </text>
        </g>
      </svg>
      <span className="scene-grain" />
    </div>
  );
}

export function SceneFor({
  visual,
  variant = "card",
  className,
}: {
  visual: LocationRecord["visual"];
  variant?: "card" | "hero";
  className?: string;
}) {
  switch (visual) {
    case "network":
      return <TopologyScene variant={variant} className={className} />;
    case "gallery":
      return <GalleryScene variant={variant} className={className} />;
    case "agate":
      return <AgateScene variant={variant} className={className} />;
    case "silver":
      return <SilverScene variant={variant} className={className} />;
    default:
      return null;
  }
}
