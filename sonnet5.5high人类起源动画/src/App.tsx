import { useCallback, useEffect, useRef, useState } from 'react'
import { World } from './World'
import { A, DURATION, PAN } from './lib/timeline'
import { Glyph, PICK_KEYS, Spk, C, INK, PAPER, clamp, seg } from './lib/core'
import type { P } from './lib/core'
import { music } from './lib/audio'

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.42  0 0 0 0 0.32  0 0 0 0 0.24  0 0 0 0.3 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"

const TICK_ICONS = ['spark', ...PICK_KEYS, 'egg', 'abc', 'heart']

function TickIcon({ k }: { k: string }) {
  return (
    <svg viewBox="-26 -26 52 52" width="30" height="30" style={{ overflow: 'visible' }}>
      {k === 'spark' ? (
        <Spk x={0} y={0} r={20} fill={C.butter} />
      ) : k === 'egg' ? (
        <path d="M0 -22C14 -22 20 -2 20 8C20 20 11 24 0 24C-11 24 -20 20 -20 8C-20 -2 -14 -22 0 -22Z" fill={C.cream} stroke={INK} strokeWidth={3.5} />
      ) : (
        <Glyph k={k} s={1} />
      )}
    </svg>
  )
}

const btn =
  'grid h-11 w-11 place-items-center rounded-full border-[3px] border-[#3b2f4a] bg-[#fff6e5]/90 text-[#3b2f4a] shadow-[0_3px_0_#3b2f4a] transition active:translate-y-[2px] active:shadow-[0_1px_0_#3b2f4a] hover:bg-white'

export default function App() {
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [sound, setSound] = useState(false)
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight })
  const tRef = useRef(0)
  const playRef = useRef(true)
  const soundRef = useRef(false)
  const pointer = useRef<P | null>(null)
  const interacted = useRef(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    playRef.current = playing
    music.setPlaying(playing)
  }, [playing])

  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (playRef.current) tRef.current += dt
      music.update(tRef.current, playRef.current)
      setT(tRef.current)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const setSoundOn = useCallback((on: boolean) => {
    soundRef.current = on
    setSound(on)
    music.setEnabled(on, tRef.current)
  }, [])

  const seek = useCallback((time: number) => {
    tRef.current = clamp(time, 0, DURATION + 30)
    setT(tRef.current)
  }, [])

  const replay = useCallback(() => {
    seek(0)
    setPlaying(true)
  }, [seek])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        setPlaying((p) => !p)
      } else if (e.key === 'r' || e.key === 'R') replay()
      else if (e.key === 'm' || e.key === 'M') setSoundOn(!soundRef.current)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [replay, setSoundOn])

  const aspect = size.w / size.h
  const vbW = Math.max(1600, 900 * aspect)
  const vbH = Math.max(900, 1600 / aspect)

  const onMove = (e: React.PointerEvent) => {
    const r = rootRef.current!.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * vbW - (vbW - 1600) / 2
    const py = ((e.clientY - r.top) / r.height) * vbH - (vbH - 900) / 2
    pointer.current = [px, py]
  }
  const onDown = () => {
    if (!interacted.current) {
      interacted.current = true
      if (!soundRef.current) setSoundOn(true)
    }
  }

  const progress = clamp(t / DURATION)
  const finale = seg(t, A[11] + 18.8, A[11] + 20)
  const fade = 1 - seg(t, 0, 1.4)

  const trackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    seek(((e.clientX - r.left) / r.width) * DURATION)
  }

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 select-none overflow-hidden"
      style={{ background: PAPER, cursor: 'default' }}
      onPointerMove={onMove}
      onPointerDown={onDown}
    >
      <World t={t} aspect={aspect} pointer={pointer.current} />

      {/* paper grain + vignette */}
      <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: NOISE, mixBlendMode: 'multiply', opacity: 0.55 }} />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255,246,229,0) 55%, rgba(90,60,70,0.28) 100%)' }}
      />
      <div className="pointer-events-none absolute inset-0" style={{ background: PAPER, opacity: fade }} />

      {/* controls */}
      <div className="absolute right-4 top-4 flex gap-3" onPointerDown={(e) => e.stopPropagation()}>
        <button className={btn} aria-label={playing ? 'pause' : 'play'} onClick={() => setPlaying((p) => !p)}>
          {playing ? (
            <svg width="20" height="20" viewBox="0 0 20 20">
              <rect x="4" y="3" width="4.2" height="14" rx="1.5" fill="currentColor" />
              <rect x="11.8" y="3" width="4.2" height="14" rx="1.5" fill="currentColor" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path d="M5 3L17 10L5 17Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          )}
        </button>
        <button className={btn} aria-label="replay" onClick={replay}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12a8 8 0 1 0 3-6.2" />
            <path d="M4 3v5h5" />
          </svg>
        </button>
        <button className={btn} aria-label="sound" onClick={() => setSoundOn(!sound)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            {sound ? (
              <>
                <path d="M16.5 9a4.5 4.5 0 0 1 0 6" />
                <path d="M19 6.5a8 8 0 0 1 0 11" />
              </>
            ) : (
              <path d="M17 9l5 6M22 9l-5 6" />
            )}
          </svg>
        </button>
      </div>

      {/* sound hint */}
      {!sound && t > 1.5 && t < 14 && (
        <div className="pointer-events-none absolute right-4 top-[68px] animate-pulse text-[13px] font-bold text-[#3b2f4a]" style={{ fontFamily: 'inherit' }}>
          ♪ tap
        </div>
      )}

      {/* timeline */}
      <div className="absolute bottom-3 left-1/2 w-[min(820px,92vw)] -translate-x-1/2" onPointerDown={(e) => e.stopPropagation()}>
        <div className="relative h-10">
          <div className="absolute left-0 right-0 top-[26px] h-[7px] cursor-pointer rounded-full border-2 border-[#3b2f4a] bg-[#fff6e5]/80" onClick={trackClick}>
            <div className="h-full rounded-full" style={{ width: `${progress * 100}%`, background: `linear-gradient(90deg, ${C.butter}, ${C.coral}, ${C.lav})` }} />
          </div>
          {A.map((a, i) => (
            <button
              key={i}
              aria-label={`chapter ${i + 1}`}
              onClick={() => seek(Math.max(0, a - PAN + 0.2))}
              className="absolute top-[-6px] -translate-x-1/2 transition-transform hover:scale-125"
              style={{ left: `${(a / DURATION) * 100}%`, opacity: t >= a - 0.2 ? 1 : 0.55 }}
            >
              <TickIcon k={TICK_ICONS[i]} />
            </button>
          ))}
          <div
            className="pointer-events-none absolute top-[22px] -translate-x-1/2"
            style={{ left: `${progress * 100}%` }}
          >
            <svg width="16" height="16" viewBox="-8 -8 16 16" style={{ overflow: 'visible' }}>
              <circle r="11" fill="#fff2b8" opacity="0.7" />
              <circle r="6" fill={C.butter} stroke={INK} strokeWidth="2.5" />
            </svg>
          </div>
        </div>
      </div>

      {/* replay at the end */}
      {finale > 0 && (
        <button
          className={`${btn} absolute left-1/2 top-4 -translate-x-1/2`}
          style={{ opacity: finale, width: 52, height: 52 }}
          aria-label="replay"
          onClick={replay}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12a8 8 0 1 0 3-6.2" />
            <path d="M4 3v5h5" />
          </svg>
        </button>
      )}
    </div>
  )
}
