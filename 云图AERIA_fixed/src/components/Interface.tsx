import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Camera,
  Check, ChevronDown, CloudFog, CloudRain, CloudSun, Compass,
  Expand, HelpCircle, Leaf, Maximize2, Minimize2, Moon,
  MoveUpRight, Pause, Play, RotateCcw, Settings2, Sun, Sunrise,
  Sunset, Volume2, VolumeX, X,
} from 'lucide-react'
import {
  getExperience, SEASONS, TIMES, updateExperience, useExperience,
  WEATHERS, ZONES, type TimeOfDay, type Zone,
} from '../experience/state'
import cloudscapeUrl from '../assets/cloudscape.jpg'

const timeIcons: Record<TimeOfDay, typeof Sun> = {
  dawn: Sunrise, day: Sun, dusk: Sunset, night: Moon,
}

const zoneOrder: Zone[] = ['terraces', 'orchard', 'greenhouse', 'homestead', 'waterfall']

const entrance = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } },
}

function BrandMark() {
  return (
    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <circle cx="19" cy="19" r="18.5" stroke="currentColor" strokeOpacity="0.45" />
      <path d="M7.5 24.5C11.7 18.5 17.9 16.6 30.6 20.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.7 28.4C14.5 23.2 20.6 23.7 29.8 26.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12.8 31.2C18.8 28.3 24 29.4 27.3 30.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="24.3" cy="11.6" r="2.3" fill="currentColor" />
    </svg>
  )
}

function IconButton({
  label, onClick, children, active = false, className = '',
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
  active?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`icon-button ${active ? 'icon-button--active' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

function Header({ notify }: { notify: (text: string) => void }) {
  const weather = useExperience((s) => s.weather)
  const sound = useExperience((s) => s.sound)
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const capture = async () => {
    try {
      const canvas = document.querySelector<HTMLCanvasElement>('.world-canvas canvas')
      if (!canvas) throw new Error('canvas missing')
      const image = new Image()
      image.src = cloudscapeUrl
      await image.decode()
      const output = document.createElement('canvas')
      output.width = canvas.width
      output.height = canvas.height
      const context = output.getContext('2d')!
      const scale = Math.max(output.width / image.width, output.height / image.height)
      const width = image.width * scale
      const height = image.height * scale
      context.drawImage(image, (output.width - width) / 2, (output.height - height) / 2, width, height)
      const selectedTime = getExperience().time
      if (selectedTime === 'night') {
        context.fillStyle = 'rgba(8, 28, 52, .67)'
        context.fillRect(0, 0, output.width, output.height)
      } else if (selectedTime === 'dusk') {
        context.fillStyle = 'rgba(208, 126, 85, .15)'
        context.fillRect(0, 0, output.width, output.height)
      }
      context.drawImage(canvas, 0, 0)
      const link = document.createElement('a')
      link.download = `aeria-sky-farm-${Date.now()}.png`
      link.href = output.toDataURL('image/png')
      link.click()
      notify('这片云上的风景，已为你保存。')
    } catch {
      notify('截图暂时不可用，请稍后再试。')
    }
  }

  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notify('当前浏览器不支持全屏显示。')
    }
  }

  const WeatherIcon = weather === 'rain' ? CloudRain : weather === 'mist' ? CloudFog : CloudSun

  return (
    <motion.header initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="site-header">
      <button
        className="brand-lockup"
        onClick={() => updateExperience({ zone: 'overview', exploring: false, autoRotate: true })}
        aria-label="返回云垦全景"
      >
        <span className="brand-icon"><BrandMark /></span>
        <span className="brand-words">
          <span className="brand-chinese">云垦</span>
          <span className="brand-english">AERIA SKY FARM</span>
        </span>
      </button>

      <div className="header-center" aria-hidden="true">
        <span className="header-center__line" />
        <span>AN ISLAND THAT GROWS WITH THE SKY</span>
        <span className="header-center__line" />
      </div>

      <div className="header-actions">
        <span className="header-weather"><WeatherIcon size={15} strokeWidth={1.7} /> 云上 · {WEATHERS.find((w) => w.id === weather)?.name}</span>
        <div className="header-divider" />
        <IconButton label={sound ? '关闭环境音' : '开启环境音'} onClick={() => updateExperience({ sound: !sound })} active={sound}>
          {sound ? <Volume2 size={18} strokeWidth={1.7} /> : <VolumeX size={18} strokeWidth={1.7} />}
        </IconButton>
        <IconButton label="保存 3D 画面" onClick={capture} className="desktop-icon">
          <Camera size={18} strokeWidth={1.7} />
        </IconButton>
        <IconButton label={fullscreen ? '退出全屏' : '进入全屏'} onClick={toggleFull} className="desktop-icon">
          {fullscreen ? <Minimize2 size={17} strokeWidth={1.7} /> : <Maximize2 size={17} strokeWidth={1.7} />}
        </IconButton>
        <IconButton label="操作指南" onClick={() => updateExperience({ showGuide: true })}>
          <HelpCircle size={18} strokeWidth={1.7} />
        </IconButton>
      </div>
    </motion.header>
  )
}

function HeroCopy() {
  const exploring = useExperience((s) => s.exploring)
  const zone = useExperience((s) => s.zone)
  const current = ZONES[zone]
  const number = zoneOrder.indexOf(zone)

  const visit = () => updateExperience({ exploring: true, zone: 'terraces', autoRotate: false })
  const next = (delta: number) => {
    const nextIndex = ((number < 0 ? 0 : number) + delta + zoneOrder.length) % zoneOrder.length
    updateExperience({ zone: zoneOrder[nextIndex], exploring: true, autoRotate: false })
  }

  return (
    <div className="hero-slot">
      <AnimatePresence mode="wait">
        {!exploring ? (
          <motion.section key="hero" initial="hidden" animate="show" exit={{ opacity: 0, y: -18, transition: { duration: 0.25 } }} className="hero-copy">
            <motion.div variants={entrance} className="hero-eyebrow">
              <span className="eyebrow-line" />
              <span>01 / A LIVING WORLD ABOVE THE CLOUDS</span>
            </motion.div>
            <motion.h1 variants={entrance} transition={{ delay: 0.14 }} className="hero-title">云<span>垦</span><span className="title-mark">.</span></motion.h1>
            <motion.div variants={entrance} transition={{ delay: 0.22 }} className="hero-subtitle-en">WHERE THE EARTH MEETS THE SKY</motion.div>
            <motion.div variants={entrance} transition={{ delay: 0.3 }} className="hero-rule" />
            <motion.h2 variants={entrance} transition={{ delay: 0.36 }} className="hero-sentence">把丰收，种进天空。</motion.h2>
            <motion.p variants={entrance} transition={{ delay: 0.44 }} className="hero-description">
              悬于云海之上，藏着一座与风、光、雨<br className="desktop-break" />共同呼吸的农场。让四季，慢慢发生。
            </motion.p>
            <motion.div variants={entrance} transition={{ delay: 0.52 }} className="hero-actions">
              <button className="primary-cta" onClick={visit}>
                进入岛屿 <ArrowUpRight size={17} strokeWidth={1.8} />
              </button>
              <button className="text-cta" onClick={() => updateExperience({ showAbout: true })}>
                阅读岛屿手记 <ArrowRight size={15} strokeWidth={1.5} />
              </button>
            </motion.div>
          </motion.section>
        ) : (
          <motion.section
            key={zone}
            className="zone-copy"
            initial={{ opacity: 0, y: 18, filter: 'blur(5px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -14, filter: 'blur(5px)' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="zone-kicker"><span className="eyebrow-line" /> ISLAND JOURNAL / {current.index}</div>
            <p className="zone-index">{current.index} <span>/ 05</span></p>
            <h2 className="zone-title">{current.name}</h2>
            <p className="zone-en">{current.en}</p>
            <div className="zone-rule" />
            <p className="zone-lead">{current.description}</p>
            <p className="zone-detail">{current.detail}</p>
            <div className="zone-actions">
              <button className="zone-back" onClick={() => updateExperience({ zone: 'overview', exploring: false, autoRotate: true })}>
                <ArrowLeft size={16} /> 返回全景
              </button>
              <span className="zone-actions__spacer" />
              <button className="zone-arrow" onClick={() => next(-1)} aria-label="上一个地点"><ArrowLeft size={16} /></button>
              <button className="zone-arrow zone-arrow--next" onClick={() => next(1)} aria-label="下一个地点"><ArrowRight size={16} /></button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}

function ClimateDock() {
  const season = useExperience((s) => s.season)
  const time = useExperience((s) => s.time)
  const weather = useExperience((s) => s.weather)
  const [weatherOpen, setWeatherOpen] = useState(false)
  const WeatherIcon = weather === 'rain' ? CloudRain : weather === 'mist' ? CloudFog : CloudSun

  return (
    <motion.div className="climate-dock" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.75 }}>
      <div className="dock-section dock-section--time">
        <div className="dock-section__label"><Sun size={13} strokeWidth={1.6} /> 天光 <span>LIGHT</span></div>
        <div className="dock-options dock-options--time">
          {TIMES.map((item) => {
            const Icon = timeIcons[item.id]
            return (
              <button
                key={item.id}
                onClick={() => updateExperience({ time: item.id })}
                aria-label={`切换到${item.name}`}
                aria-pressed={time === item.id}
                className={`dock-option ${time === item.id ? 'dock-option--active' : ''}`}
                title={`${item.name} ${item.hour}`}
              >
                <Icon size={17} strokeWidth={1.6} /> <span>{item.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      <span className="dock-separator" />

      <div className="dock-section dock-section--seasons">
        <div className="dock-section__label"><Leaf size={13} strokeWidth={1.6} /> 四季 <span>SEASON</span></div>
        <div className="dock-options dock-options--seasons">
          {SEASONS.map((item) => (
            <button
              key={item.id}
              onClick={() => updateExperience({ season: item.id })}
              aria-label={`切换到${item.name}季`}
              aria-pressed={season === item.id}
              className={`dock-option dock-season ${season === item.id ? 'dock-option--active' : ''}`}
            >
              <span className="season-color" style={{ background: item.color }} />
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <span className="dock-separator" />

      <div className="dock-section dock-section--weather">
        <div className="dock-section__label"><CloudSun size={13} strokeWidth={1.6} /> 天气 <span>WEATHER</span></div>
        <div className="weather-picker">
          <button
            className={`weather-trigger ${weatherOpen ? 'weather-trigger--open' : ''}`}
            onClick={() => {
              if (window.innerWidth <= 700) {
                const index = WEATHERS.findIndex((item) => item.id === weather)
                updateExperience({ weather: WEATHERS[(index + 1) % WEATHERS.length].id })
                setWeatherOpen(false)
              } else setWeatherOpen(!weatherOpen)
            }}
            aria-label="切换天气"
            aria-expanded={weatherOpen}
          >
            <WeatherIcon size={17} strokeWidth={1.6} />
            <span>{WEATHERS.find((w) => w.id === weather)?.name}</span>
            <ChevronDown size={13} className={weatherOpen ? 'chevron-open' : ''} />
          </button>
          <AnimatePresence>
            {weatherOpen && (
              <motion.div
                className="weather-menu"
                initial={{ opacity: 0, y: 6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 5, scale: 0.97 }}
                transition={{ duration: 0.18 }}
              >
                {WEATHERS.map((w) => (
                  <button key={w.id} onClick={() => { updateExperience({ weather: w.id }); setWeatherOpen(false) }}>
                    {w.id === 'rain' ? <CloudRain size={15} /> : w.id === 'mist' ? <CloudFog size={15} /> : <CloudSun size={15} />}
                    {w.name}
                    {weather === w.id && <Check size={13} className="weather-check" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}

function LowerUI() {
  const exploring = useExperience((s) => s.exploring)
  const zone = useExperience((s) => s.zone)
  const isMoving = useExperience((s) => s.motion)
  const autoRotate = useExperience((s) => s.autoRotate)

  return (
    <>
      <motion.div className="lower-left" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
        <div className="orientation-icon"><Compass size={19} strokeWidth={1.3} /></div>
        <div><strong>自由漫游</strong><span>拖动旋转 · 滚轮缩放 · 点击探索</span></div>
      </motion.div>
      <motion.div className="lower-right" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
        <span className="live-dot" /> <span>LIVE ECOSYSTEM</span> <span className="lower-right__counter">001 / 005</span>
      </motion.div>

      <AnimatePresence>
        {exploring && (
          <motion.nav className="zone-tabs" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.35 }} aria-label="岛屿地点">
            {zoneOrder.map((z) => (
              <button
                key={z}
                onClick={() => updateExperience({ zone: z, autoRotate: false })}
                className={zone === z ? 'zone-tab zone-tab--active' : 'zone-tab'}
              >
                <span>{ZONES[z].index}</span>{ZONES[z].name}
              </button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>

      <div className="scene-control-rail">
        <IconButton label={autoRotate ? '停止自动旋转' : '开启自动旋转'} onClick={() => updateExperience({ autoRotate: !autoRotate, zone: 'overview', exploring: false })} active={autoRotate}>
          <RotateCcw size={17} strokeWidth={1.6} />
        </IconButton>
        <IconButton label={isMoving ? '暂停动态' : '播放动态'} onClick={() => updateExperience({ motion: !isMoving })}>
          {isMoving ? <Pause size={16} strokeWidth={1.6} /> : <Play size={16} strokeWidth={1.6} />}
        </IconButton>
        <IconButton label="岛屿设置" onClick={() => updateExperience({ showAbout: true })}>
          <Settings2 size={17} strokeWidth={1.6} />
        </IconButton>
      </div>
    </>
  )
}

function Drawer() {
  const open = useExperience((s) => s.showAbout)
  const growth = useExperience((s) => s.growth)
  const quality = useExperience((s) => s.quality)
  const isMoving = useExperience((s) => s.motion)
  const season = useExperience((s) => s.season)
  const close = () => updateExperience({ showAbout: false })

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="drawer-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.aside
            className="archive-drawer"
            initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            role="dialog" aria-label="云垦岛屿手记"
          >
            <div className="drawer-head">
              <span>FIELD NOTES — 001</span>
              <button onClick={close} aria-label="关闭岛屿手记"><X size={19} /></button>
            </div>
            <div className="drawer-body">
              <div className="drawer-illustration" aria-hidden="true">
                <svg viewBox="0 0 260 158" fill="none">
                  <circle cx="168" cy="48" r="24" stroke="currentColor" strokeWidth="0.7" />
                  <path d="M24 105C67 71 128 62 236 93" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M27 118C83 89 148 86 236 106" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M37 130C96 109 164 111 221 122" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M52 140C102 128 168 130 201 135" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M58 141C91 165 181 169 205 136" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M90 98V73M90 73C80 66 75 62 73 54M90 73C100 65 107 60 108 53" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M194 102V69M194 69C185 63 182 58 180 51M194 69C204 64 208 59 211 52" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </div>
              <p className="drawer-overline">A WORLD THAT BREATHES</p>
              <h2>一座在天空里<br /><em>慢慢生长</em>的岛。</h2>
              <p className="drawer-paragraph">云垦是一个关于「共生」的想象。让梯田接住雨水，让果树等候四季，让风车与日光成为生活的一部分。它没有终点，只有每一天不一样的风景。</p>
              <div className="drawer-facts">
                <div><span>生态分区</span><strong>05</strong></div>
                <div><span>当前季节</span><strong>{SEASONS.find((s) => s.id === season)?.name}季</strong></div>
                <div><span>世界状态</span><strong>生长中 <span className="fact-dot" /></strong></div>
              </div>

              <div className="drawer-settings">
                <div className="settings-heading"><Settings2 size={16} /> 环境调节 <span>ENVIRONMENT</span></div>
                <div className="growth-head"><span>作物生长</span><strong>{Math.round(growth * 100)}%</strong></div>
                <input
                  type="range" min="0" max="1" step="0.01" value={growth}
                  onChange={(event) => updateExperience({ growth: Number(event.target.value) })}
                  aria-label="调整作物生长进度"
                />
                <div className="growth-labels"><span>新芽</span><span>成熟</span></div>
                <button className="settings-row" onClick={() => updateExperience({ motion: !isMoving })}>
                  <span>场景动态 <small>风、云与流水</small></span>
                  <span className={`switch ${isMoving ? 'switch--on' : ''}`}><i /></span>
                </button>
                <button className="settings-row" onClick={() => updateExperience({ quality: quality === 'high' ? 'balanced' : 'high' })}>
                  <span>精细渲染 <small>光晕与高精度光影</small></span>
                  <span className={`switch ${quality === 'high' ? 'switch--on' : ''}`}><i /></span>
                </button>
              </div>
              <div className="drawer-foot">IMAGINED WITH NATURE. BUILT FOR WONDER.</div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function Guide() {
  const open = useExperience((s) => s.showGuide)
  const close = () => updateExperience({ showGuide: false })
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="guide-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div
            className="guide-modal"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', damping: 26, stiffness: 250 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog" aria-label="漫游指南"
          >
            <button className="guide-close" onClick={close} aria-label="关闭指南"><X size={19} /></button>
            <div className="guide-symbol"><Compass size={31} strokeWidth={1.2} /></div>
            <p className="drawer-overline">WELCOME TO AERIA</p>
            <h2>如何漫游云垦</h2>
            <p className="guide-intro">没有任务，也没有终点。沿着自己的节奏，在这座岛上走走。</p>
            <div className="guide-list">
              <div><span className="guide-list__icon"><Expand size={18} /></span><p><strong>环绕与靠近</strong><span>拖动旋转岛屿，滚轮或双指缩放视角。</span></p></div>
              <div><span className="guide-list__icon"><MoveUpRight size={18} /></span><p><strong>探访每一处</strong><span>点击地点光标，或点击岛上的建筑与水域。</span></p></div>
              <div><span className="guide-list__icon"><CloudSun size={18} /></span><p><strong>改变这片天空</strong><span>底部可切换天光、季节与天气。</span></p></div>
              <div><span className="guide-list__icon"><Settings2 size={18} /></span><p><strong>让作物生长</strong><span>在岛屿手记中拖动生长进度，观察梯田。</span></p></div>
            </div>
            <button className="guide-start" onClick={() => { close(); updateExperience({ exploring: true, zone: 'terraces', autoRotate: false }) }}>
              开始漫游 <ArrowUpRight size={16} />
            </button>
            <span className="guide-shortcuts">快捷键 0–5 切换地点 · ESC 返回全景 · 空格暂停</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Interface() {
  const [toast, setToast] = useState('')
  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''), 3600)
    return () => window.clearTimeout(id)
  }, [toast])

  return (
    <div className="interface-layer">
      <Header notify={setToast} />
      <HeroCopy />
      <ClimateDock />
      <LowerUI />
      <Drawer />
      <Guide />
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <Check size={15} /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}