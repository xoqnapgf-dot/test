import { useEffect } from 'react'
import { Interface } from './components/Interface'
import { startSound, stopSound } from './experience/audio'
import { getExperience, updateExperience, useExperience, type Zone } from './experience/state'
import { World } from './scene/World'

const shortcuts: Record<string, Zone> = {
  Digit0: 'overview',
  Digit1: 'terraces',
  Digit2: 'orchard',
  Digit3: 'greenhouse',
  Digit4: 'homestead',
  Digit5: 'waterfall',
}

export default function App() {
  const time = useExperience((s) => s.time)
  const weather = useExperience((s) => s.weather)
  const sound = useExperience((s) => s.sound)

  useEffect(() => {
    if (window.innerWidth < 700) updateExperience({ quality: 'balanced', autoRotate: false })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      updateExperience({ motion: false, autoRotate: false })
    }
  }, [])

  useEffect(() => {
    if (sound) startSound().catch(() => updateExperience({ sound: false }))
    else stopSound().catch(() => undefined)
  }, [sound])

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      const state = getExperience()
      if (event.code === 'Escape') {
        if (state.showGuide || state.showAbout) updateExperience({ showGuide: false, showAbout: false })
        else updateExperience({ zone: 'overview', exploring: false, autoRotate: true })
      } else if (event.code === 'Space') {
        event.preventDefault()
        updateExperience({ motion: !state.motion })
      } else if (shortcuts[event.code]) {
        const zone = shortcuts[event.code]
        updateExperience({ zone, exploring: zone !== 'overview', autoRotate: zone === 'overview' })
      }
    }
    window.addEventListener('keydown', keyDown)
    return () => {
      window.removeEventListener('keydown', keyDown)
      stopSound().catch(() => undefined)
    }
  }, [])

  return (
    <main className="app" data-time={time} data-weather={weather}>
      <div className="sky-backdrop" aria-hidden="true" />
      <div className="sky-tint" aria-hidden="true" />
      <div className="sky-glow" aria-hidden="true" />
      <World />
      <Interface />
    </main>
  )
}
