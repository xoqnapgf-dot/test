import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { getExperience, PALETTES, updateExperience, useExperience } from '../experience/state'
import { surfaceHeight } from './geometry'

const plaster = new THREE.MeshStandardMaterial({ color: '#e8dfc8', roughness: 0.95 })
const timber = new THREE.MeshStandardMaterial({ color: '#70553d', roughness: 0.87 })
const roofMat = new THREE.MeshStandardMaterial({ color: '#ae795c', roughness: 0.85, metalness: 0.03 })
const stone = new THREE.MeshStandardMaterial({ color: '#b9ad93', roughness: 1 })

function clickable(zone: 'homestead' | 'greenhouse') {
  return {
    onClick: (event: { stopPropagation: () => void }) => {
      event.stopPropagation()
      updateExperience({ zone, exploring: true, autoRotate: false })
    },
    onPointerOver: () => { document.body.style.cursor = 'pointer' },
    onPointerOut: () => { document.body.style.cursor = '' },
  }
}

function Smoke() {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    if (!getExperience().motion) return
    refs.current.forEach((m, i) => {
      if (!m) return
      const f = (clock.elapsedTime * 0.28 + i / 7) % 1
      m.position.set(0.015 + Math.sin(f * 4 + i) * 0.09, 0.11 + f * 1.65, 0)
      m.scale.setScalar(0.26 + f * 0.6)
      ;(m.material as THREE.MeshBasicMaterial).opacity = 0.18 * (1 - f)
    })
  })
  return (
    <group position={[-0.71, 2.08, -0.52]}>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m }}>
          <sphereGeometry args={[0.11, 8, 6]} />
          <meshBasicMaterial color="#fffaf0" transparent opacity={0.12} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function Window({ position, width = 0.34 }: { position: [number, number, number]; width?: number }) {
  const time = useExperience((s) => s.time)
  const lit = time === 'dusk' || time === 'night'
  return (
    <group position={position}>
      <mesh position-z={0.015}>
        <boxGeometry args={[width + 0.10, 0.50, 0.08]} />
        <primitive object={timber} attach="material" />
      </mesh>
      <mesh position-z={0.065}>
        <planeGeometry args={[width, 0.39]} />
        <meshStandardMaterial
          color={lit ? '#f7c889' : '#72999c'}
          emissive={lit ? '#f8b75b' : '#000000'}
          emissiveIntensity={lit ? 2.0 : 0}
          roughness={0.2}
          metalness={0.15}
        />
      </mesh>
      <mesh position-z={0.087}>
        <boxGeometry args={[0.038, 0.43, 0.025]} />
        <primitive object={timber} attach="material" />
      </mesh>
      <mesh position={[0, -0.245, 0.105]}>
        <boxGeometry args={[width + 0.2, 0.055, 0.16]} />
        <primitive object={stone} attach="material" />
      </mesh>
    </group>
  )
}

function RoofTiles({ side }: { side: number }) {
  return (
    <group>
      {Array.from({ length: 10 }, (_, i) => {
        const frac = (i + 0.5) / 10
        const x = side * (1.16 - frac * 1.1)
        const y = 1.21 + frac * 0.53 + 0.07
        return (
          <mesh key={i} position={[x, y, 0]} rotation-z={side * -0.45}>
            <boxGeometry args={[0.028, 0.027, 2.24]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#8e644d' : '#be8b6a'} roughness={0.93} />
          </mesh>
        )
      })}
    </group>
  )
}

function Gable({ z }: { z: number }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([
      -1.03, 1.17, z,
      1.03, 1.17, z,
      0, 1.76, z,
    ], 3))
    g.computeVertexNormals()
    return g
  }, [z])
  return <mesh geometry={geo} material={plaster} />
}

function Cottage() {
  return (
    <group position={[-1.68, surfaceHeight(-1.68, -1.64), -1.64]} rotation-y={-0.08} {...clickable('homestead')}>
      {/* stone foundation and plastered walls */}
      <mesh position-y={0.08} material={stone} castShadow receiveShadow>
        <boxGeometry args={[2.35, 0.22, 2.11]} />
      </mesh>
      <RoundedBox args={[2.13, 1.23, 1.90]} radius={0.045} smoothness={3} position={[0, 0.72, 0]} castShadow receiveShadow>
        <primitive object={plaster} attach="material" />
      </RoundedBox>
      <Gable z={0.95} />
      <Gable z={-0.95} />

      {/* timbering makes the tiny house legible from orbit distance */}
      {[-1.07, 1.07].map((x) => (
        <mesh key={x} position={[x, 0.70, 0.97]} material={timber}>
          <boxGeometry args={[0.075, 1.25, 0.07]} />
        </mesh>
      ))}
      <mesh position={[0, 1.17, 0.99]} material={timber}>
        <boxGeometry args={[2.17, 0.072, 0.07]} />
      </mesh>

      {/* double pitch roof */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.58, 1.49, 0]} rotation-z={side * -0.45} material={roofMat} castShadow>
            <boxGeometry args={[1.32, 0.12, 2.25]} />
          </mesh>
          <RoofTiles side={side} />
        </group>
      ))}
      <mesh position={[0, 1.79, 0]} material={timber}>
        <boxGeometry args={[0.09, 0.07, 2.32]} />
      </mesh>

      <Window position={[-0.56, 0.77, 0.992]} />
      <Window position={[0.64, 0.77, 0.992]} />

      {/* arched timber door, handle and steps */}
      <RoundedBox args={[0.45, 0.82, 0.06]} radius={0.05} smoothness={3} position={[0.06, 0.51, 1.006]}>
        <primitive object={timber} attach="material" />
      </RoundedBox>
      <mesh position={[0.19, 0.56, 1.055]}>
        <sphereGeometry args={[0.025, 8, 6]} />
        <meshStandardMaterial color="#e0b574" metalness={0.7} roughness={0.3} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} position={[0.06, 0.13 - i * 0.055, 1.15 + i * 0.22]} material={stone} receiveShadow>
          <boxGeometry args={[0.62 + i * 0.2, 0.075, 0.22]} />
        </mesh>
      ))}

      {/* chimney + animated smoke */}
      <mesh position={[-0.71, 1.8, -0.52]} material={plaster} castShadow>
        <boxGeometry args={[0.31, 0.63, 0.35]} />
      </mesh>
      <mesh position={[-0.71, 2.14, -0.52]} material={roofMat}>
        <boxGeometry args={[0.43, 0.07, 0.45]} />
      </mesh>
      <Smoke />

      {/* little stacks of harvested produce */}
      <mesh position={[-1.15, 0.34, 0.55]} rotation-z={-0.09} castShadow>
        <cylinderGeometry args={[0.24, 0.3, 0.5, 10]} />
        <meshStandardMaterial color="#bb9a69" roughness={1} />
      </mesh>
      <mesh position={[-1.15, 0.58, 0.55]} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[0.24, 0.025, 5, 12]} />
        <primitive object={timber} attach="material" />
      </mesh>
    </group>
  )
}

function Greenhouse() {
  const time = useExperience((s) => s.time)
  const season = useExperience((s) => s.season)
  const pal = PALETTES[season]
  const lit = time === 'night' || time === 'dusk'
  const frameMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d8e2d5', metalness: 0.6, roughness: 0.28 }), [])
  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#b3d8d0', metalness: 0.12, roughness: 0.05, transmission: 0.78,
    thickness: 0.06, transparent: true, opacity: 0.65, side: THREE.DoubleSide,
    depthWrite: false, clearcoat: 1,
  }), [])

  return (
    <group position={[2.37, surfaceHeight(2.37, -1.76) + 0.02, -1.76]} rotation-y={0.10} {...clickable('greenhouse')}>
      {/* foundation, beds, and internal warm grow lights */}
      <mesh position-y={0.035} material={stone} castShadow receiveShadow>
        <boxGeometry args={[2.65, 0.14, 2.57]} />
      </mesh>
      <mesh position-y={0.115}>
        <boxGeometry args={[2.42, 0.035, 2.35]} />
        <meshStandardMaterial color="#8b8066" roughness={1} />
      </mesh>
      {[-0.69, 0.69].map((x) => (
        <group key={x} position-x={x}>
          <mesh position-y={0.25}>
            <boxGeometry args={[0.55, 0.22, 1.79]} />
            <meshStandardMaterial color="#876848" roughness={1} />
          </mesh>
          <mesh position-y={0.37}>
            <boxGeometry args={[0.48, 0.026, 1.68]} />
            <meshStandardMaterial color="#433e32" roughness={1} />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => (
            <group key={i} position={[0, 0.39, -0.72 + i * 0.24]}>
              {[0, 1, 2, 3, 4].map((j) => (
                <mesh key={j} position={[
                  Math.cos(j * 1.256) * 0.09,
                  0.12 + (j % 2) * 0.035,
                  Math.sin(j * 1.256) * 0.09,
                ]} rotation-z={(j - 2) * 0.2}>
                  <sphereGeometry args={[0.09, 6, 5]} />
                  <meshStandardMaterial color={j % 2 ? pal.leaf : pal.leafLight} roughness={0.9} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
      {lit && <pointLight position={[0, 1.22, 0]} color="#ffd99f" intensity={3.0} distance={4} decay={2} />}

      {/* glass walls with pale structural mullions */}
      {[-1.16, 1.16].map((x) => (
        <mesh key={x} position={[x, 0.84, 0]} material={glassMat}>
          <boxGeometry args={[0.035, 1.5, 2.3]} />
        </mesh>
      ))}
      {[-1.15, 1.15].map((z) => (
        <mesh key={z} position={[0, 0.84, z]} material={glassMat}>
          <boxGeometry args={[2.3, 1.5, 0.035]} />
        </mesh>
      ))}
      {[-1.16, 0, 1.16].map((x) =>
        [-1.16, 1.16].map((z) => (
          <mesh key={`${x},${z}`} position={[x, 0.84, z]} material={frameMat}>
            <boxGeometry args={[0.043, 1.62, 0.043]} />
          </mesh>
        )),
      )}
      {[-1.16, 1.16].map((z) => (
        <mesh key={z} position={[0, 1.62, z]} material={frameMat}>
          <boxGeometry args={[2.42, 0.05, 0.055]} />
        </mesh>
      ))}

      {/* two pitched transparent panes */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.59, 1.86, 0]} rotation-z={side * -0.41} material={glassMat}>
            <boxGeometry args={[1.3, 0.025, 2.38]} />
          </mesh>
          <mesh position={[side * 0.59, 1.88, -0.55]} rotation-z={side * -0.41} material={frameMat}>
            <boxGeometry args={[1.32, 0.045, 0.035]} />
          </mesh>
          <mesh position={[side * 0.59, 1.88, 0.55]} rotation-z={side * -0.41} material={frameMat}>
            <boxGeometry args={[1.32, 0.045, 0.035]} />
          </mesh>
          {[-1.16, 1.16].map((z) => (
            <mesh key={z} position={[side * 0.59, 1.88, z]} rotation-z={side * -0.41} material={frameMat}>
              <boxGeometry args={[1.33, 0.045, 0.035]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 2.13, 0]} material={frameMat}>
        <boxGeometry args={[0.052, 0.055, 2.46]} />
      </mesh>
      <mesh position={[0, 1.07, 1.18]} material={frameMat}>
        <boxGeometry args={[0.043, 1.05, 0.04]} />
      </mesh>
      <mesh position={[0, 1.37, 1.2]} material={frameMat}>
        <boxGeometry args={[2.3, 0.04, 0.04]} />
      </mesh>
    </group>
  )
}

function Windmill() {
  const blades = useRef<THREE.Group>(null!)
  useFrame((_s, delta) => {
    const exp = getExperience()
    if (exp.motion) blades.current.rotation.z -= delta * (exp.weather === 'rain' ? 1.1 : 0.65)
  })
  return (
    <group position={[-4.63, surfaceHeight(-4.63, -1.68), -1.68]} {...clickable('homestead')}>
      <mesh position-y={0.15} material={stone} castShadow>
        <cylinderGeometry args={[0.68, 0.75, 0.3, 12]} />
      </mesh>
      <mesh position-y={1.20} material={plaster} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.64, 2.2, 12]} />
      </mesh>
      <mesh position-y={2.43} material={roofMat} castShadow>
        <coneGeometry args={[0.55, 0.56, 12]} />
      </mesh>
      <mesh position={[0, 0.68, 0.605]}>
        <boxGeometry args={[0.22, 0.40, 0.045]} />
        <primitive object={timber} attach="material" />
      </mesh>
      <mesh position={[0, 1.42, 0.475]}>
        <boxGeometry args={[0.19, 0.27, 0.04]} />
        <meshStandardMaterial color="#6f9ca4" roughness={0.2} />
      </mesh>
      <group ref={blades} position={[0, 2.03, 0.53]}>
        <mesh position-z={0.07} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.17, 0.17, 0.18, 12]} />
          <primitive object={timber} attach="material" />
        </mesh>
        {Array.from({ length: 4 }, (_, i) => (
          <group key={i} rotation-z={i * Math.PI / 2 + 0.18}>
            <mesh position={[0, 0.72, 0]} material={timber} castShadow>
              <boxGeometry args={[0.07, 1.30, 0.07]} />
            </mesh>
            <mesh position={[0.16, 0.76, 0.02]} castShadow>
              <boxGeometry args={[0.30, 0.83, 0.025]} />
              <meshStandardMaterial color="#e4d6b6" roughness={0.92} side={THREE.DoubleSide} />
            </mesh>
            {[0.46, 0.72, 0.98].map((y) => (
              <mesh key={y} position={[0.16, y, 0.042]} material={timber}>
                <boxGeometry args={[0.32, 0.028, 0.025]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  )
}

function SolarPanels() {
  return (
    <group position={[4.39, surfaceHeight(4.39, -2.04) + 0.08, -2.04]} rotation-y={-0.2}>
      {[0, 1].map((n) => (
        <group key={n} position-z={(n - 0.5) * 0.66} rotation-x={-0.37}>
          <mesh position-y={0.34} castShadow>
            <boxGeometry args={[1.12, 0.06, 0.54]} />
            <meshStandardMaterial color="#425b5c" metalness={0.7} roughness={0.28} />
          </mesh>
          <mesh position-y={0.377} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[1.04, 0.47]} />
            <meshPhysicalMaterial color="#315c68" metalness={0.72} roughness={0.18} clearcoat={1} />
          </mesh>
          {[-0.25, 0, 0.25].map((x) => (
            <mesh key={x} position={[x, 0.384, 0]}>
              <boxGeometry args={[0.012, 0.006, 0.49]} />
              <meshStandardMaterial color="#b6d5ca" metalness={0.8} />
            </mesh>
          ))}
          <mesh position={[-0.35, 0.14, 0]} material={timber}>
            <boxGeometry args={[0.055, 0.3, 0.055]} />
          </mesh>
          <mesh position={[0.35, 0.14, 0]} material={timber}>
            <boxGeometry args={[0.055, 0.3, 0.055]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Fences() {
  const pieces = useMemo(() => {
    const items: { x: number; z: number; angle: number }[] = []
    for (let i = 0; i < 9; i++) {
      items.push({ x: -2.85 + i * 0.25, z: -2.9 + Math.sin(i * 0.35) * 0.10, angle: -0.3 })
    }
    for (let i = 0; i < 7; i++) {
      items.push({ x: 2.0 + i * 0.25, z: -3.2 + Math.sin(i * 0.4) * 0.08, angle: 0.15 })
    }
    return items
  }, [])
  return (
    <group>
      {pieces.map((p, i) => (
        <group key={i} position={[p.x, surfaceHeight(p.x, p.z), p.z]} rotation-y={p.angle}>
          <mesh position-y={0.23} material={timber} castShadow>
            <cylinderGeometry args={[0.026, 0.036, 0.46, 5]} />
          </mesh>
          <mesh position={[0.12, 0.31, 0]} material={timber}>
            <boxGeometry args={[0.26, 0.03, 0.03]} />
          </mesh>
          <mesh position={[0.12, 0.16, 0]} material={timber}>
            <boxGeometry args={[0.26, 0.025, 0.025]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Architecture() {
  return (
    <group>
      <Cottage />
      <Greenhouse />
      <Windmill />
      <SolarPanels />
      <Fences />
    </group>
  )
}