import { useCallback, useEffect, useRef, useState } from 'react'
import { drawScene, H, GY } from './engine/scene'
import { B, DURATION, YEARS, transState } from './engine/timeline'
import { Post } from './engine/post'
import { music } from './engine/audio'
import { clamp, smooth } from './engine/util'

const CHIP = ['#c9a77a', '#7cc3e0', '#b5674a', '#ff6fa6', '#ffb347', '#a35cff', '#5ad1ff', '#3c3a6e']
const btn =
  'grid h-11 w-11 place-items-center rounded-full border-[3px] border-[#2e2438] bg-[#fff6e5]/90 text-[#2e2438] shadow-[0_3px_0_#2e2438] transition hover:bg-white active:translate-y-[2px] active:shadow-[0_1px_0_#2e2438]'

export default function App() {
  const glRef = useRef<HTMLCanvasElement>(null)
  const fbRef = useRef<HTMLCanvasElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const tRef = useRef(0)
  const playRef = useRef(true)
  const soundRef = useRef(false)
  const [playing, setPlaying] = useState(true)
  const [sound, setSound] = useState(false)
  const [ended, setEnded] = useState(false)
  const [noGL, setNoGL] = useState(false)
  const [box, setBox] = useState({ w: 1600, h: 900, x: 0, y: 0 })

  useEffect(() => {
    playRef.current = playing
    music.setPlaying(playing)
  }, [playing])

  useEffect(() => {
    const fit = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const a = clamp(vw / vh, 1.25, 2.4)
      let w = vw
      let h = vw / a
      if (h > vh) {
        h = vh
        w = vh * a
      }
      setBox({ w, h, x: (vw - w) / 2, y: (vh - h) / 2 })
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  useEffect(() => {
    const gl = glRef.current!
    const fb = fbRef.current!
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const ph = Math.round(Math.min(1080, box.h * dpr))
    const aspect = box.w / box.h
    const pw = Math.round(ph * aspect)
    const W = H * aspect
    const pr = ph / H
    const A = document.createElement('canvas')
    const Bc = document.createElement('canvas')
    A.width = Bc.width = pw
    A.height = Bc.height = ph
    const ca = A.getContext('2d')!
    const cb = Bc.getContext('2d')!
    let post: Post | null = null
    gl.width = pw
    gl.height = ph
    try {
      post = Post.create(gl)
    } catch (e) {
      console.warn('WebGL post disabled', e)
      post = null
    }
    setNoGL(!post)
    fb.width = pw
    fb.height = ph
    const fctx = fb.getContext('2d')!

    let raf = 0
    let last = performance.now()
    let endedFlag = false
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (playRef.current && tRef.current < DURATION) tRef.current = Math.min(DURATION, tRef.current + dt)
      const t = tRef.current
      music.update(t, playRef.current && t < DURATION)
      const ts = transState(t)
      drawScene(ca, ts.a, t, W, pr)
      if (ts.m > 0) drawScene(cb, ts.b, t, W, pr)
      if (post) {
        post.upload(0, A)
        if (ts.m > 0) post.upload(1, Bc)
        post.render(pw, ph, {
          time: t,
          sa: ts.a,
          sb: ts.b,
          mix: ts.m > 0 ? smooth(ts.m) : 0,
          type: ts.type,
          center: [(W * 0.5 - 40) / W, 1 - (GY - 120) / H],
        })
      } else {
        fctx.setTransform(1, 0, 0, 1, 0, 0)
        fctx.drawImage(ts.m > 0.5 ? Bc : A, 0, 0)
      }
      const p = t / DURATION
      if (barRef.current) barRef.current.style.width = `${p * 100}%`
      if (knobRef.current) knobRef.current.style.left = `${p * 100}%`
      const isEnd = t >= DURATION - 0.01
      if (isEnd !== endedFlag) {
        endedFlag = isEnd
        setEnded(isEnd)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [box])

  const setSoundOn = useCallback((on: boolean) => {
    soundRef.current = on
    setSound(on)
    music.setEnabled(on, tRef.current)
  }, [])
  const seek = useCallback((t: number) => {
    tRef.current = clamp(t, 0, DURATION)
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
      else if (e.key === 'ArrowRight') seek(tRef.current + 5)
      else if (e.key === 'ArrowLeft') seek(tRef.current - 5)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [replay, setSoundOn, seek])

  const firstTap = () => {
    if (!soundRef.current) setSoundOn(true)
  }

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#1d1830]" onPointerDown={firstTap}>
      <div className="absolute overflow-hidden" style={{ left: box.x, top: box.y, width: box.w, height: box.h }}>
        <canvas ref={glRef} className="absolute inset-0 h-full w-full" style={{ display: noGL ? 'none' : 'block' }} />
        <canvas ref={fbRef} className="absolute inset-0 h-full w-full" style={{ display: noGL ? 'block' : 'none' }} />
      </div>

      <div className="absolute right-4 top-4 flex gap-3" onPointerDown={(e) => e.stopPropagation()}>
        <button className={btn} aria-label={playing ? 'pause' : 'play'} onClick={() => (ended ? replay() : setPlaying((p) => !p))}>
          {playing && !ended ? (
            <svg width="20" height="20" viewBox="0 0 20 20"><rect x="4" y="3" width="4.2" height="14" rx="1.5" fill="currentColor" /><rect x="11.8" y="3" width="4.2" height="14" rx="1.5" fill="currentColor" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20"><path d="M5 3L17 10L5 17Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
          )}
        </button>
        <button className={btn} aria-label="replay" onClick={replay}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 3v5h5" /></svg>
        </button>
        <button className={btn} aria-label="sound" onClick={() => setSoundOn(!sound)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            {sound ? (<><path d="M16.5 9a4.5 4.5 0 0 1 0 6" /><path d="M19 6.5a8 8 0 0 1 0 11" /></>) : <path d="M17 9l5 6M22 9l-5 6" />}
          </svg>
        </button>
      </div>
      {!sound && (
        <div className="pointer-events-none absolute right-5 top-[66px] animate-pulse text-sm font-bold text-[#fff6e5] drop-shadow">♪ tap</div>
      )}

      <div className="absolute bottom-4 left-1/2 w-[min(860px,92vw)] -translate-x-1/2" onPointerDown={(e) => e.stopPropagation()}>
        <div className="relative h-12">
          <div
            className="absolute left-0 right-0 top-[32px] h-[8px] cursor-pointer overflow-hidden rounded-full border-2 border-[#2e2438] bg-[#fff6e5]/85"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              seek(((e.clientX - r.left) / r.width) * DURATION)
            }}
          >
            <div ref={barRef} className="h-full" style={{ width: 0, background: `linear-gradient(90deg, ${CHIP.join(',')})` }} />
          </div>
          {B.slice(0, 8).map((b, i) => (
            <button
              key={i}
              onClick={() => seek(b + (i === 0 ? 0 : 0.4))}
              className="absolute top-0 -translate-x-1/2 rounded-full border-2 border-[#2e2438] px-2 py-[1px] text-[11px] font-bold text-[#2e2438] shadow-[0_2px_0_#2e2438] transition hover:-translate-y-[2px]"
              style={{ left: `${(b / DURATION) * 100 + 3}%`, background: CHIP[i], color: i >= 5 ? '#fff' : '#2e2438' }}
              aria-label={`era ${i + 1}`}
            >
              {YEARS[i] || '♥'}
            </button>
          ))}
          <div ref={knobRef} className="pointer-events-none absolute top-[28px] h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#2e2438] bg-[#ffd36b]" style={{ left: 0 }} />
        </div>
      </div>

      {ended && (
        <button
          className={`${btn} absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2`}
          onClick={replay}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="replay"
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 3v5h5" /></svg>
        </button>
      )}
    </div>
  )
}
