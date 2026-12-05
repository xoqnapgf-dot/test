import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { getExperience, useExperience } from '../experience/state'
import { hash } from './geometry'

const cloudGeo = new THREE.SphereGeometry(1, 12, 9)

function CloudBank({
  position, scale = 1, id, opacity = 1,
}: {
  position: [number, number, number]
  scale?: number
  id: number
  opacity?: number
}) {
  const group = useRef<THREE.Group>(null!)
  const weather = useExperience((s) => s.weather)
  const spheres = useMemo(() => Array.from({ length: 8 }, (_, i) => ({
    x: (i - 3.5) * 0.67 + (hash(i * 21 + id) - 0.5) * 0.3,
    y: Math.sin(i * 2.4 + id) * 0.2 + hash(i * 17 + id) * 0.22,
    z: (hash(i * 13 + id) - 0.5) * 0.7,
    s: 0.46 + hash(i * 31 + id) * 0.44,
  })), [id])
  useFrame(({ clock }) => {
    if (getExperience().motion) {
      group.current.position.x = position[0] + Math.sin(clock.elapsedTime * 0.09 + id) * 0.7
      group.current.position.y = position[1] + Math.cos(clock.elapsedTime * 0.13 + id) * 0.16
    }
  })
  return (
    <group ref={group} position={position} scale={scale}>
      {spheres.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, c.z]} scale={[c.s * 1.25, c.s * 0.53, c.s * 0.75]} geometry={cloudGeo} renderOrder={3}>
          <meshLambertMaterial
            color={weather === 'rain' ? '#bcccd0' : '#fff9ef'}
            transparent
            opacity={(weather === 'mist' ? 0.6 : 0.29) * opacity}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

function Rain() {
  const lines = useRef<THREE.LineSegments>(null!)
  const count = 550
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 6)
    for (let i = 0; i < count; i++) {
      const x = (hash(i * 37) - 0.5) * 17
      const y = (hash(i * 17 + 1) - 0.5) * 12
      const z = (hash(i * 29 + 3) - 0.5) * 12
      pos.set([x, y, z, x - 0.07, y - 0.28, z + 0.02], i * 6)
    }
    return pos
  }, [])
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [positions])

  useFrame((_s, dt) => {
    if (!getExperience().motion || !lines.current) return
    const a = geo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < count; i++) {
      let y = a.getY(i * 2) - dt * (7 + hash(i * 11) * 5)
      if (y < -5.5) y += 11
      a.setY(i * 2, y)
      a.setY(i * 2 + 1, y - 0.28)
      let x = a.getX(i * 2) - dt * 0.55
      if (x < -8.5) x += 17
      a.setX(i * 2, x)
      a.setX(i * 2 + 1, x - 0.07)
    }
    a.needsUpdate = true
  })
  return (
    <lineSegments ref={lines} geometry={geo} renderOrder={5}>
      <lineBasicMaterial color="#deebdf" transparent opacity={0.46} depthWrite={false} />
    </lineSegments>
  )
}

function Pollen() {
  const group = useRef<THREE.Group>(null!)
  const points = useMemo(() => {
    const pos = new Float32Array(280 * 3)
    for (let i = 0; i < 280; i++) {
      pos.set([
        (hash(i * 17 + 4) - 0.5) * 14,
        -2.5 + hash(i * 29 + 1) * 7.3,
        (hash(i * 23 + 8) - 0.5) * 11,
      ], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])
  useFrame(({ clock }) => {
    if (getExperience().motion) group.current.rotation.y = Math.sin(clock.elapsedTime * 0.05) * 0.13
  })
  return (
    <group ref={group}>
      <points geometry={points}>
        <pointsMaterial size={0.035} color="#fff6d9" transparent opacity={0.54} sizeAttenuation depthWrite={false} />
      </points>
    </group>
  )
}

function Stars() {
  const geometry = useMemo(() => {
    const pos = new Float32Array(200 * 3)
    for (let i = 0; i < 200; i++) {
      pos.set([
        (hash(i * 19) - 0.5) * 70,
        hash(i * 31 + 3) * 26 - 1,
        -19 - hash(i * 43 + 7) * 26,
      ], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])
  return (
    <points geometry={geometry}>
      <pointsMaterial size={0.095} color="#fff9d8" transparent opacity={0.8} sizeAttenuation depthWrite={false} />
    </points>
  )
}

function Bird({ id }: { id: number }) {
  const bird = useRef<THREE.Group>(null!)
  const left = useRef<THREE.Group>(null!)
  const right = useRef<THREE.Group>(null!)
  const a = id * 0.7
  useFrame(({ clock }) => {
    if (!getExperience().motion) return
    const t = clock.elapsedTime
    bird.current.position.set(-7 + ((t * 0.65 + id * 0.9) % 18), 4.5 + Math.sin(t * 0.3 + id) * 0.32 + id * 0.1, -6 - id * 1.4)
    bird.current.rotation.y = -0.25 + Math.sin(t * 0.23 + id) * 0.25
    left.current.rotation.z = Math.sin(t * 5.2 + a) * 0.45
    right.current.rotation.z = -Math.sin(t * 5.2 + a) * 0.45
  })
  return (
    <group ref={bird} scale={0.33}>
      <mesh scale={[0.45, 0.12, 0.12]}>
        <sphereGeometry args={[1, 6, 5]} />
        <meshBasicMaterial color="#556a6b" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} ref={side < 0 ? left : right}>
          <mesh position={[side * 0.65, 0.08, 0]} rotation-z={side * 0.25}>
            <boxGeometry args={[1.25, 0.055, 0.19]} />
            <meshBasicMaterial color="#617273" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Atmosphere() {
  const weather = useExperience((s) => s.weather)
  const time = useExperience((s) => s.time)
  return (
    <group>
      <CloudBank id={0} position={[-6.7, -3.25, -1.0]} scale={1.7} opacity={0.7} />
      <CloudBank id={1} position={[6.9, -3.65, -2.7]} scale={1.9} opacity={0.74} />
      <CloudBank id={2} position={[-4.2, -4.8, 4.7]} scale={2.1} opacity={0.55} />
      <CloudBank id={3} position={[5.7, -5.05, 4.5]} scale={1.55} opacity={0.55} />
      {weather === 'mist' && <CloudBank id={4} position={[-1.3, -1.8, 3.6]} scale={2.8} opacity={0.34} />}
      {weather === 'rain' && <Rain />}
      {time === 'night' ? <Stars /> : <Pollen />}
      {time !== 'night' && [0, 1, 2, 3, 4].map((id) => <Bird key={id} id={id} />)}
    </group>
  )
}