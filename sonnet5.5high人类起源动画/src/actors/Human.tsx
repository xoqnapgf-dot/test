import { Circ, Ell, Ln, Poly, C, INK, lerp } from '../lib/core'

export interface HumanProps {
  t: number
  phase: number
  walk: number
  arms: number
  lookX: number
  lookY: number
  hop: number
  blink: number
}

/** a tiny doodle person, feet at (0,0), about 175 high */
export function Human({ t, phase, walk, arms, lookX, lookY, hop, blink }: HumanProps) {
  const breathe = Math.sin(t * 2.2) * 1.4
  const bob = -Math.abs(Math.sin(phase)) * 6 * walk - hop
  const la = Math.sin(phase) * 0.75 * walk
  const leg = (a: number, x: number) => {
    const fx = x + Math.sin(a) * 46
    const fy = -48 + Math.cos(a) * 46
    return `M${x} -48L${fx.toFixed(1)} ${fy.toFixed(1)}L${(fx + 9).toFixed(1)} ${fy.toFixed(1)}`
  }
  const wave = Math.sin(t * 9) * 0.22 * arms
  const armR = lerp(-la * 0.9, 2.45 + wave, arms)
  const armL = lerp(la * 0.9, 2.45 - wave, arms)
  const hand = (sx: number, th: number, dir: number): [number, number] => [sx + Math.sin(th) * 40 * dir, -96 + Math.cos(th) * 40]
  const hr = hand(24, armR, 1)
  const hl = hand(-24, armL, 1 - 2 * arms)
  const armPath = (sx: number, h: [number, number]) => `M${sx} -96Q${(sx + h[0]) / 2} ${-96 + (h[1] + 96) * 0.4} ${h[0].toFixed(1)} ${h[1].toFixed(1)}`
  const tilt = -lookY * 7
  const eyeH = Math.max(0.1, 1 - blink)
  return (
    <g transform={`translate(0 ${bob + breathe * 0.3})`}>
      {/* back arm */}
      <path d={armPath(-24, hl)} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={hl[0]} cy={hl[1]} r={6.5} fill="#ffd9b8" stroke={INK} strokeWidth={2.5} />
      {/* legs */}
      <g transform={`translate(0 ${-bob})`}>
        <path d={leg(la, -12)} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={leg(-la, 12)} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* tunic */}
      <Poly pts={[[-24, -102], [24, -102], [32, -46], [-32, -46]]} fill={C.coral} sw={4.5} amp={1} />
      <Ln pts={[[-30, -56], [30, -56]]} stroke="#fff3dc" sw={4} amp={0.6} />
      {/* front arm */}
      <path d={armPath(24, hr)} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={hr[0]} cy={hr[1]} r={6.5} fill="#ffd9b8" stroke={INK} strokeWidth={2.5} />
      {/* head */}
      <g transform={`translate(${lookX * 2.5} 0) rotate(${tilt} 0 -110)`}>
        <Circ cx={0} cy={-134} r={33} fill="#ffd9b8" sw={4.5} amp={1} />
        <Poly
          pts={[[-34, -138], [-31, -161], [-15, -173], [6, -175], [24, -166], [34, -148], [22, -153], [8, -159], [-10, -154], [-24, -147]]}
          fill="#6b4a3a"
          sw={4}
          amp={0.8}
        />
        <Ln pts={[[0, -174], [-6, -190], [9, -184]]} stroke="#6b4a3a" sw={5} amp={0.6} />
        {[-11, 11].map((x) => (
          <g key={x}>
            <ellipse cx={x + lookX * 2.4} cy={-132 + lookY * 2.4} rx={4.2} ry={5.4 * eyeH} fill={INK} />
            <circle cx={x + lookX * 2.4 + 1.3} cy={-134 + lookY * 2.4} r={1.4} fill="#fff" opacity={eyeH > 0.5 ? 1 : 0} />
          </g>
        ))}
        <ellipse cx={-21} cy={-121} rx={6.5} ry={4} fill="#ff9fbf" opacity={0.65} />
        <ellipse cx={21} cy={-121} rx={6.5} ry={4} fill="#ff9fbf" opacity={0.65} />
        {arms > 0.6 ? (
          <path d="M-7 -119Q0 -108 7 -119Z" fill="#8a3b4e" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        ) : (
          <path d="M-5 -120Q0 -115 5 -120" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        )}
      </g>
    </g>
  )
}

export { Ell }
