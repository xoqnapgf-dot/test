import { Circ, Ell, Ln, Poly, Spk, C, INK, clamp, ellPts, Sk } from '../lib/core'
import type { P } from '../lib/core'

export interface CreatureProps {
  t: number
  variant?: 'baby' | 'you'
  /** 0..4 growth (wings, antenna, crown) */
  stage: number
  lookX: number
  lookY: number
  blink: number
  mouth: number
  flap?: number
  glow?: number
  squash?: number
}

const BODY: P[] = ellPts(0, -62, 52, 58, 22)

/** origami-ish two-tone triangles */
function Fold({ a, b, c1, c2 }: { a: P[]; b: P[]; c1: string; c2: string }) {
  return (
    <>
      <Poly pts={a} fill={c1} sw={2.6} amp={0.6} off={false} />
      <Poly pts={b} fill={c2} sw={2.6} amp={0.6} off={false} />
    </>
  )
}

/** body ~104 wide, 125 high, origin at feet centre */
export function Creature({ t, variant = 'baby', stage, lookX, lookY, blink, mouth, flap = 0.25, glow = 0, squash = 0 }: CreatureProps) {
  const you = variant === 'you'
  const body = you ? 'url(#iri)' : C.butter
  const belly = you ? '#fffaf0' : '#fff0c2'
  const w1 = you ? C.sky : '#ff9a8a'
  const w2 = you ? C.lav : '#ffc2b6'
  const e1 = you ? C.lav : '#ff9a8a'
  const e2 = you ? '#d9ccff' : '#ffc2b6'
  const ws = you ? 0.9 : 0.4 + 0.15 * stage
  const spread = you ? 0.55 : clamp(stage / 3)
  const rest = 28 - 42 * spread
  const wingAng = rest + Math.sin(t * (you ? 7 : 6)) * (6 + flap * 26)
  const antenna = you ? 0 : clamp(stage - 1.5)
  const crown = you ? 0 : clamp(stage - 3)
  const eyeH = Math.max(0.08, 1 - blink)
  const ex = lookX * 4.5
  const ey = lookY * 3.5
  const wing = (
    <g transform={`translate(-46 -62) rotate(${-wingAng}) scale(${ws}) translate(46 62)`}>
      <Fold
        a={[[-46, -86], [-114, -116], [-78, -70]]}
        b={[[-78, -70], [-114, -116], [-46, -42]]}
        c1={w1}
        c2={w2}
      />
      <Ln pts={[[-78, -70], [-46, -64]]} sw={2} amp={0.4} />
    </g>
  )
  const ear = (
    <Fold a={[[-40, -98], [-31, -136], [-24, -106]]} b={[[-24, -106], [-31, -136], [-9, -112]]} c1={e1} c2={e2} />
  )
  return (
    <g>
      {glow > 0 && <circle cx={0} cy={-70} r={150} fill="url(#glowGrad)" opacity={glow * (0.7 + 0.3 * Math.sin(t * 3))} />}
      <g transform={`scale(${1 + squash * 0.07} ${1 - squash * 0.07})`}>
        {/* wings (behind) */}
        {wing}
        <g transform="scale(-1 1)">{wing}</g>
        {/* feet */}
        <Ell cx={-20} cy={-5} rx={15} ry={8} fill={you ? C.lav : '#ff9a8a'} sw={3.5} amp={0.6} />
        <Ell cx={20} cy={-5} rx={15} ry={8} fill={you ? C.lav : '#ff9a8a'} sw={3.5} amp={0.6} />
        {/* ears */}
        {ear}
        <g transform="scale(-1 1)">{ear}</g>
        {/* body */}
        <Sk pts={BODY} closed fill={body} sw={4.5} amp={1.2} step={30} />
        <Ell cx={0} cy={-46} rx={31} ry={33} fill={belly} sw={0} amp={1} off={false} />
        {you && (
          <path
            d="M0 -30C-17 -42 -11 -58 0 -50C11 -58 17 -42 0 -30Z"
            fill={C.pink}
            stroke={INK}
            strokeWidth={2.5}
            strokeLinejoin="round"
            transform={`translate(0 ${Math.sin(t * 4) * 1.5}) scale(${1 + Math.sin(t * 4) * 0.05})`}
          />
        )}
        {/* face */}
        {[-21, 21].map((x) => (
          <g key={x}>
            <ellipse cx={x + ex * 0.6} cy={-77 + ey * 0.6} rx={you ? 12 : 10.5} ry={(you ? 13.5 : 12) * eyeH} fill={INK} />
            <circle cx={x + ex * 0.6 + 3.5} cy={-82 + ey * 0.6} r={eyeH > 0.5 ? 3.6 : 0} fill="#fff" />
            <circle cx={x + ex * 0.6 - 3} cy={-72 + ey * 0.6} r={eyeH > 0.5 ? 1.7 : 0} fill="#fff" opacity={0.9} />
          </g>
        ))}
        <ellipse cx={-36} cy={-58} rx={9} ry={6} fill={C.pink} opacity={0.75} />
        <ellipse cx={36} cy={-58} rx={9} ry={6} fill={C.pink} opacity={0.75} />
        {mouth > 0.15 ? (
          <path
            d={`M-8 -58Q0 ${-58 + 6 + mouth * 14} 8 -58Z`}
            fill="#8a3b4e"
            stroke={INK}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
        ) : (
          <path d="M-7 -58Q0 -51 7 -58" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        )}
        {/* antenna */}
        {antenna > 0 && (
          <g>
            <path
              d={`M0 -118Q${Math.sin(t * 2) * 6} ${-118 - 18 * antenna} ${Math.sin(t * 2) * 10} ${-118 - 38 * antenna}`}
              stroke={INK}
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
            />
            <Spk x={Math.sin(t * 2) * 10} y={-118 - 44 * antenna} r={13 * antenna} fill={C.butter} rot={t * 40} />
          </g>
        )}
        {/* crown of sparkles */}
        {crown > 0 &&
          [0, 1, 2].map((k) => {
            const a = t * 1.6 + (k * Math.PI * 2) / 3
            return (
              <Spk
                key={k}
                x={Math.cos(a) * 62}
                y={-128 + Math.sin(a) * 12 - 8 * crown}
                r={(7 + 3 * Math.sin(t * 4 + k)) * crown}
                fill={k === 1 ? C.pink : C.butter}
                rot={t * 60}
              />
            )
          })}
      </g>
    </g>
  )
}

export { Circ }
