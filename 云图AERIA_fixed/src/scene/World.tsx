import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { Atmosphere } from './Atmosphere'
import { Architecture } from './Architecture'
import { Fields } from './Fields'
import { Nature } from './Nature'
import { Terrain } from './Terrain'
import { WaterSystem } from './Water'
import { getExperience, updateExperience, useExperience, ZONES, type Zone } from '../experience/state'

const CAMERA_VIEWS: Record<Zone, {
  position: [number, number, number]
  target: [number, number, number]
}> = {
  overview: { position: [10.3, 7.6, 15.0], target: [-1.65, -0.15, 0] },
  terraces: { position: [5.0, 6.5, 9.7], target: [0.4, 0.65, 1.36] },
  orchard: { position: [-8.6, 4.9, 7.6], target: [-3.67, 0.91, 0.48] },
  greenhouse: { position: [6.0, 4.4, 5.4], target: [2.38, 0.95, -1.55] },
  homestead: { position: [-6.6, 4.7, 6.5], target: [-2.56, 1.0, -1.7] },
  waterfall: { position: [9.6, 3.25, 6.5], target: [4.28, -0.74, 1.48] },
}

const MARKERS: { zone: Exclude<Zone, 'overview'>; position: [number, number, number] }[] = [
  { zone: 'terraces', position: [0.8, 1.28, 2.0] },
  { zone: 'orchard', position: [-3.9, 2.6, 0.85] },
  { zone: 'greenhouse', position: [2.36, 2.85, -1.75] },
  { zone: 'homestead', position: [-2.1, 2.97, -1.55] },
  { zone: 'waterfall', position: [5.72, 0.72, 2.1] },
]

function Markers() {
  const exploring = useExperience((s) => s.exploring)
  const zone = useExperience((s) => s.zone)
  if (!exploring) return null
  return (
    <group>
      {MARKERS.map((m) => (
        <Html
          key={m.zone}
          position={m.position}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'auto' }}
        >
          <button
            className={`world-marker ${zone === m.zone ? 'world-marker--active' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              updateExperience({ zone: m.zone, exploring: true, autoRotate: false })
            }}
            aria-label={`查看${ZONES[m.zone].name}`}
          >
            <span className="world-marker__pulse" />
            <span className="world-marker__number">{ZONES[m.zone].index}</span>
            <span className="world-marker__name">{ZONES[m.zone].name}</span>
          </button>
        </Html>
      ))}
    </group>
  )
}

function FloatingIsland() {
  const island = useRef<THREE.Group>(null!)
  const entry = useRef(0.86)
  useFrame(({ clock }, delta) => {
    const state = getExperience()
    entry.current = THREE.MathUtils.damp(entry.current, 1, 1.25, delta)
    island.current.scale.setScalar(entry.current)
    if (state.motion) {
      island.current.position.y = Math.sin(clock.elapsedTime * 0.62) * 0.075
      island.current.rotation.z = Math.sin(clock.elapsedTime * 0.23) * 0.006
    }
  })
  return (
    <group ref={island}>
      <Terrain />
      <Fields />
      <Nature />
      <Architecture />
      <WaterSystem />
      <Markers />
    </group>
  )
}

const LIGHTS = {
  dawn: { sun: '#ffd1a0', intensity: 3.15, fill: '#b9e1e0', ambient: 1.1, position: [-6, 9, 6], fog: '#e2e9dc' },
  day: { sun: '#fff3dc', intensity: 3.65, fill: '#cae8e1', ambient: 1.35, position: [3, 12, 7], fog: '#d5e9e7' },
  dusk: { sun: '#ffab72', intensity: 2.8, fill: '#a2c5d5', ambient: 0.93, position: [-9, 4, 3], fog: '#dbc4b9' },
  night: { sun: '#a9c8e6', intensity: 0.86, fill: '#7d9abb', ambient: 0.43, position: [-5, 8, -3], fog: '#1c3247' },
} as const

function Lighting() {
  const { scene } = useThree()
  const sun = useRef<THREE.DirectionalLight>(null!)
  const fill = useRef<THREE.DirectionalLight>(null!)
  const ambient = useRef<THREE.HemisphereLight>(null!)
  const palette = useMemo(() => ({ sun: new THREE.Color(), fill: new THREE.Color(), fog: new THREE.Color() }), [])

  useFrame((_s, delta) => {
    const exp = getExperience()
    const preset = LIGHTS[exp.time]
    const t = 1 - Math.exp(-delta * 1.9)
    sun.current.color.lerp(palette.sun.set(preset.sun), t)
    sun.current.intensity = THREE.MathUtils.lerp(sun.current.intensity, preset.intensity, t)
    sun.current.position.lerp(new THREE.Vector3(...preset.position), t)
    fill.current.color.lerp(palette.fill.set(preset.fill), t)
    ambient.current.intensity = THREE.MathUtils.lerp(ambient.current.intensity, preset.ambient, t)
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(palette.fog.set(preset.fog), t)
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, exp.weather === 'mist' ? 0.042 : exp.weather === 'rain' ? 0.020 : 0.008, t)
    }
  })

  return (
    <>
      <hemisphereLight ref={ambient} args={['#fff8e7', '#6e7770', 1.1]} />
      <directionalLight
        ref={sun} position={[-6, 9, 6]} intensity={3.15} color="#ffd1a0"
        castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.00025}
        shadow-normalBias={0.025}
      >
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 0.1, 40]} />
      </directionalLight>
      <directionalLight ref={fill} position={[5, 3, -7]} intensity={1.22} color="#b9e1e0" />
      <ambientLight intensity={0.22} />
      <Environment resolution={128}>
        <group rotation={[0, 0, 0]}>
          <Lightformer form="rect" intensity={2.8} position={[0, 9, 1]} scale={[20, 6, 1]} color="#fff6df" />
          <Lightformer form="circle" intensity={1.9} position={[-7, 4, 4]} scale={[8, 8, 1]} color="#ffe2b8" />
          <Lightformer form="rect" intensity={1.4} position={[6, 3, -6]} scale={[10, 7, 1]} color="#c6e9e5" />
        </group>
      </Environment>
    </>
  )
}

function CameraRig() {
  const orbit = useRef<OrbitControlsImpl>(null!)
  const { camera, size } = useThree()
  const zone = useExperience((s) => s.zone)
  const autoRotate = useExperience((s) => s.autoRotate)
  const targetPosition = useRef(new THREE.Vector3())
  const targetLook = useRef(new THREE.Vector3())
  const transitioning = useRef(true)

  useEffect(() => {
    const view = CAMERA_VIEWS[zone]
    const aspect = size.width / Math.max(size.height, 1)
    const fit = zone === 'overview'
      ? THREE.MathUtils.clamp(1.46 / aspect, 1, 2.55)
      : THREE.MathUtils.clamp(1.02 / aspect, 1, 2.08)
    const target = new THREE.Vector3(...view.target)
    if (zone === 'overview' && aspect < 1.15) {
      target.x = 0
      target.y = 2.7
    }
    const relative = new THREE.Vector3(...view.position).sub(new THREE.Vector3(...view.target))
    targetLook.current.copy(target)
    targetPosition.current.copy(target).add(relative.multiplyScalar(fit))
    transitioning.current = true
  }, [zone, size.width, size.height])

  useFrame((_s, delta) => {
    if (!orbit.current) return
    if (transitioning.current) {
      const blend = 1 - Math.exp(-delta * 2.25)
      camera.position.lerp(targetPosition.current, blend)
      orbit.current.target.lerp(targetLook.current, blend)
      if (camera.position.distanceTo(targetPosition.current) < 0.035 && orbit.current.target.distanceTo(targetLook.current) < 0.035) {
        transitioning.current = false
      }
    }
    orbit.current.autoRotate = autoRotate && zone === 'overview' && !transitioning.current
    orbit.current.update()
  })

  return (
    <OrbitControls
      ref={orbit}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.065}
      minDistance={4.7}
      maxDistance={56}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI * 0.77}
      rotateSpeed={0.65}
      zoomSpeed={0.8}
      autoRotateSpeed={0.28}
      onStart={() => {
        transitioning.current = false
        if (getExperience().autoRotate) updateExperience({ autoRotate: false })
      }}
    />
  )
}

function RenderEffects() {
  const quality = useExperience((s) => s.quality)
  if (quality === 'balanced') return null
  return (
    <EffectComposer multisampling={4}>
      <Bloom intensity={0.24} luminanceThreshold={0.82} luminanceSmoothing={0.25} mipmapBlur radius={0.65} />
      <Vignette eskil={false} offset={0.12} darkness={0.24} />
    </EffectComposer>
  )
}

export function World() {
  const quality = useExperience((s) => s.quality)
  const [lost, setLost] = useState(false)
  return (
    <>
      <Canvas
        className="world-canvas"
        shadows
        dpr={quality === 'high' ? [1, 1.85] : [0.8, 1.25]}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
        camera={{ position: [10.3, 7.6, 15], fov: 35, near: 0.1, far: 130 }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.35
          gl.outputColorSpace = THREE.SRGBColorSpace
          gl.setClearColor(0x000000, 0)
          scene.fog = new THREE.FogExp2('#e2e9dc', 0.008)
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault()
            setLost(true)
          })
        }}
      >
        <Suspense fallback={null}>
          <Lighting />
          <Atmosphere />
          <FloatingIsland />
          <CameraRig />
          <RenderEffects />
        </Suspense>
      </Canvas>
      {lost && (
        <div className="context-warning">
          3D 画面暂时中断。请刷新页面重新进入云垦。
          <button onClick={() => window.location.reload()}>刷新页面</button>
        </div>
      )}
    </>
  )
}