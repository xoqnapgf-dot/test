import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { getExperience, PALETTES, useExperience } from '../experience/state'
import { hash, surfaceHeight } from './geometry'

const ORCHARD: [number, number, number][] = [
  [-4.75, 0.72, 0.89], [-4.38, 1.55, 1.06], [-3.87, 0.47, 0.93],
  [-3.65, 1.47, 1.16], [-3.05, 0.78, 0.91], [-4.54, -0.35, 0.85],
  [-3.58, -0.55, 0.92], [-2.45, 1.17, 0.80], [-4.95, 1.65, 0.7],
  [4.55, -1.33, 0.81], [1.37, -3.42, 0.82], [-1.95, -3.22, 0.7],
]

const trunkMaterial = new THREE.MeshStandardMaterial({ color: '#73634e', roughness: 1 })
const branchMaterial = new THREE.MeshStandardMaterial({ color: '#665b4a', roughness: 1 })
const leafGeometry = new THREE.IcosahedronGeometry(1, 2)
const fruitGeometry = new THREE.SphereGeometry(0.058, 7, 6)

function Tree({ x, z, scale, id }: { x: number; z: number; scale: number; id: number }) {
  const season = useExperience((s) => s.season)
  const crown = useRef<THREE.Group>(null!)
  const fruits = useRef<THREE.InstancedMesh>(null!)
  const blossoms = useRef<THREE.InstancedMesh>(null!)
  const pal = PALETTES[season]
  const branches = useMemo(() => Array.from({ length: 5 }, (_, i) => {
    const a = i / 5 * Math.PI * 2 + hash(id * 31) * 0.8
    const start = new THREE.Vector3(0, 0.88 + i * 0.1, 0)
    const end = new THREE.Vector3(Math.cos(a) * 0.62, 1.5 + hash(id * 19 + i) * 0.18, Math.sin(a) * 0.47)
    const center = start.clone().add(end).multiplyScalar(0.5)
    const dir = end.clone().sub(start)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    return { center, length: dir.length(), q }
  }), [id])
  const clusters = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const a = i / 9 * Math.PI * 2 + hash(id * 7) * 0.8
    const r = 0.42 + hash(i * 9 + id * 3) * 0.28
    return {
      x: Math.cos(a) * r,
      z: Math.sin(a) * r * 0.82,
      y: 1.67 + hash(i * 17 + id * 13) * 0.32,
      size: 0.43 + hash(i * 21 + id * 11) * 0.24,
    }
  }), [id])

  useEffect(() => {
    if (!fruits.current || !blossoms.current) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < 14; i++) {
      const c = clusters[i % clusters.length]
      const a = hash(i * 17 + id * 97) * Math.PI * 2
      dummy.position.set(c.x + Math.cos(a) * c.size * 0.67, c.y - c.size * 0.42 + hash(i * 23) * 0.25, c.z + Math.sin(a) * c.size * 0.7)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(0.7 + hash(i * 13 + id) * 0.55)
      dummy.updateMatrix()
      fruits.current.setMatrixAt(i, dummy.matrix)
    }
    fruits.current.instanceMatrix.needsUpdate = true
    for (let i = 0; i < 32; i++) {
      const c = clusters[i % clusters.length]
      const a = hash(i * 37 + id * 11) * Math.PI * 2
      dummy.position.set(c.x + Math.cos(a) * c.size * 0.76, c.y + (hash(i * 31 + id) - 0.5) * c.size * 1.4, c.z + Math.sin(a) * c.size * 0.8)
      dummy.scale.setScalar(0.35 + hash(i * 19 + id) * 0.45)
      dummy.updateMatrix()
      blossoms.current.setMatrixAt(i, dummy.matrix)
    }
    blossoms.current.instanceMatrix.needsUpdate = true
  }, [id, clusters])

  useFrame(({ clock }) => {
    if (crown.current && getExperience().motion) {
      crown.current.rotation.z = Math.sin(clock.elapsedTime * 0.92 + id * 1.7) * 0.022
      crown.current.rotation.x = Math.sin(clock.elapsedTime * 0.71 + id) * 0.015
    }
  })

  return (
    <group position={[x, surfaceHeight(x, z), z]} scale={scale}>
      {/* tapering trunk, roots and spreading branches */}
      <mesh position-y={0.62} material={trunkMaterial} castShadow>
        <cylinderGeometry args={[0.075, 0.17, 1.24, 8]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.cos(i * 2.09) * 0.16, 0.1, Math.sin(i * 2.09) * 0.16]} rotation-z={Math.sin(i * 2) * 0.4} material={trunkMaterial}>
          <coneGeometry args={[0.12, 0.38, 5]} />
        </mesh>
      ))}
      {branches.map((b, i) => (
        <mesh key={i} position={b.center} quaternion={b.q} material={branchMaterial} castShadow>
          <cylinderGeometry args={[0.025, 0.068, b.length, 5]} />
        </mesh>
      ))}

      <group ref={crown}>
        {clusters.map((c, i) => (
          <mesh
            key={i}
            position={[c.x, c.y, c.z]}
            scale={[c.size * 1.17, c.size * 0.79, c.size]}
            geometry={leafGeometry}
            castShadow
          >
            <meshStandardMaterial
              color={i % 3 === 0 ? pal.leafLight : pal.leaf}
              roughness={0.91}
              flatShading={false}
              transparent={season === 'winter'}
              opacity={season === 'winter' ? 0.64 : 1}
            />
          </mesh>
        ))}
        <instancedMesh
          ref={fruits}
          args={[fruitGeometry, undefined, 14]}
          visible={season === 'autumn' || season === 'summer'}
          frustumCulled={false}
        >
          <meshStandardMaterial color={pal.fruit} roughness={0.42} />
        </instancedMesh>
        <instancedMesh
          ref={blossoms}
          args={[fruitGeometry, undefined, 32]}
          visible={season === 'spring'}
          frustumCulled={false}
        >
          <meshStandardMaterial color="#ffe2e1" roughness={0.72} />
        </instancedMesh>
      </group>
    </group>
  )
}

function Shrubs() {
  const season = useExperience((s) => s.season)
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const positions = useMemo(() => Array.from({ length: 90 }, (_, i) => {
    const a = hash(i * 29 + 1) * Math.PI * 2
    const r = 0.77 + hash(i * 31 + 5) * 0.18
    const x = Math.cos(a) * 6.35 * r
    const z = Math.sin(a) * 4.42 * r
    return { x, z, scale: 0.11 + hash(i * 17) * 0.25 }
  }), [])
  useEffect(() => {
    const dummy = new THREE.Object3D()
    positions.forEach((p, i) => {
      dummy.position.set(p.x, surfaceHeight(p.x, p.z) + p.scale * 0.48, p.z)
      dummy.scale.set(p.scale * (1.1 + hash(i * 3)), p.scale * 0.8, p.scale * (1 + hash(i * 7)))
      dummy.rotation.set(0, hash(i * 13) * 6.28, 0)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
      mesh.current.setColorAt(i, new THREE.Color(i % 4 === 0 ? PALETTES[season].leafLight : PALETTES[season].leaf))
    })
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [positions, season])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, positions.length]} castShadow>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#ffffff" roughness={0.94} />
    </instancedMesh>
  )
}

function Butterfly({ id }: { id: number }) {
  const ref = useRef<THREE.Group>(null!)
  const left = useRef<THREE.Group>(null!)
  const right = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    if (!getExperience().motion) return
    const t = clock.elapsedTime
    const a = t * (0.35 + id * 0.06) + id * 2.4
    ref.current.position.set(-3.9 + Math.cos(a) * (0.55 + id * 0.25), 1.58 + Math.sin(t * 1.3 + id) * 0.2, 0.6 + Math.sin(a * 1.2) * 0.8)
    ref.current.rotation.y = -a
    left.current.rotation.y = Math.sin(t * 16 + id) * 0.65
    right.current.rotation.y = -Math.sin(t * 16 + id) * 0.65
  })
  return (
    <group ref={ref} scale={0.68 + id * 0.08}>
      <mesh>
        <capsuleGeometry args={[0.014, 0.075, 3, 5]} />
        <meshStandardMaterial color="#625143" />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={side} ref={side < 0 ? left : right}>
          <mesh position={[side * 0.065, 0.025, 0]} rotation-z={side * 0.32}>
            <sphereGeometry args={[0.087, 7, 5]} />
            <meshStandardMaterial color={id % 2 ? '#f6d4a4' : '#f4c9bf'} transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Nature() {
  const season = useExperience((s) => s.season)
  return (
    <group>
      {ORCHARD.map(([x, z, scale], i) => (
        <Tree key={i} x={x} z={z} scale={scale} id={i} />
      ))}
      <Shrubs />
      {season !== 'winter' && [0, 1, 2, 3].map((i) => <Butterfly key={i} id={i} />)}
    </group>
  )
}