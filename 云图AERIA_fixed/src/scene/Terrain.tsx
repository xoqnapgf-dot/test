import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { getExperience, PALETTES, useExperience } from '../experience/state'
import {
  groundPoint, hash, ISLAND_X, ISLAND_Z, islandOutline,
  makeRockGeometry, makeSurfaceGeometry, surfaceHeight,
} from './geometry'
import rockUrl from '../assets/rock-texture.jpg'
import meadowUrl from '../assets/meadow-texture.jpg'

function useIslandTextures() {
  const [rockSource, meadowSource] = useTexture([rockUrl, meadowUrl])
  return useMemo(() => {
    const rock = rockSource.clone()
    rock.wrapS = rock.wrapT = THREE.RepeatWrapping
    rock.colorSpace = THREE.SRGBColorSpace
    rock.needsUpdate = true
    const meadow = meadowSource.clone()
    meadow.wrapS = meadow.wrapT = THREE.RepeatWrapping
    meadow.repeat.set(4.5, 3.5)
    meadow.colorSpace = THREE.SRGBColorSpace
    meadow.anisotropy = 8
    meadow.needsUpdate = true
    return { rock, meadow }
  }, [rockSource, meadowSource])
}

function EdgeAndStrata() {
  const edge = useMemo(() => {
    const points = Array.from({ length: 160 }, (_, i) => {
      const a = i / 160 * Math.PI * 2
      const f = islandOutline(a)
      const x = Math.cos(a) * ISLAND_X * f
      const z = Math.sin(a) * ISLAND_Z * f
      return new THREE.Vector3(x, surfaceHeight(x, z) - 0.02, z)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 200, 0.12, 6, true)
  }, [])
  const bands = useMemo(() => {
    return [
      { y: -0.08, sx: 1.0, sz: 1.0, r: 0.045 },
      { y: -0.75, sx: 0.91, sz: 0.86, r: 0.036 },
      { y: -1.54, sx: 0.71, sz: 0.69, r: 0.025 },
    ].map(({ y, sx, sz, r }) => {
      const pts = Array.from({ length: 144 }, (_, i) => {
        const a = i / 144 * Math.PI * 2
        const n = 1 + Math.sin(a * 9 + y * 2) * 0.025
        return new THREE.Vector3(
          Math.cos(a) * ISLAND_X * sx * islandOutline(a) * n,
          y + Math.sin(a * 17) * 0.04,
          Math.sin(a) * ISLAND_Z * sz * islandOutline(a) * n,
        )
      })
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 180, r, 4, true)
    })
  }, [])

  return (
    <>
      <mesh geometry={edge} castShadow>
        <meshStandardMaterial color="#687f4f" roughness={1} />
      </mesh>
      {bands.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial color={['#5b5144', '#776d5c', '#6c6255'][i]} roughness={1} />
        </mesh>
      ))}
    </>
  )
}

function HangingRoots() {
  const geos = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const a = i / 28 * Math.PI * 2 + hash(i * 11) * 0.18
      const f = islandOutline(a)
      const x = Math.cos(a) * ISLAND_X * f * 0.94
      const z = Math.sin(a) * ISLAND_Z * f * 0.94
      const length = 0.35 + hash(i * 29) * 1.25
      const points = [
        new THREE.Vector3(x, 0.11, z),
        new THREE.Vector3(x * 0.96, -0.25, z * 0.96),
        new THREE.Vector3(x * 0.88 + Math.sin(i) * 0.1, -0.48 - length * 0.3, z * 0.89),
        new THREE.Vector3(x * 0.82 + Math.sin(i * 3) * 0.15, -0.58 - length, z * 0.85),
      ]
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 15, 0.025 + hash(i * 3) * 0.027, 4, false)
    })
  }, [])
  return (
    <group>
      {geos.map((geo, i) => (
        <mesh geometry={geo} key={i}>
          <meshStandardMaterial color={i % 4 === 0 ? '#627657' : '#625845'} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function ScatteredMeadow() {
  const grass = useRef<THREE.InstancedMesh>(null!)
  const flowers = useRef<THREE.InstancedMesh>(null!)
  const season = useExperience((s) => s.season)
  const grassData = useMemo(() => {
    const data: { x: number; z: number; size: number; rot: number }[] = []
    for (let i = 0; i < 1600; i++) {
      const a = hash(i * 23 + 1) * Math.PI * 2
      const r = Math.sqrt(hash(i * 19 + 3)) * 0.92
      const x = Math.cos(a) * ISLAND_X * r
      const z = Math.sin(a) * ISLAND_Z * r
      // Leave clear space around the working fields and buildings.
      if (z > 0.25 && x > -3.25 && x < 4.1 && r < 0.77) continue
      if (z < -0.6 && x > -2.9 && x < -0.45) continue
      if (z < -0.55 && x > 1.3 && x < 3.8) continue
      data.push({ x, z, size: 0.11 + hash(i * 31) * 0.19, rot: hash(i * 7) * 6.28 })
    }
    return data
  }, [])
  const flowerData = useMemo(() => {
    return Array.from({ length: 160 }, (_, i) => {
      const a = hash(i * 19 + 91) * Math.PI * 2
      const r = 0.67 + hash(i * 31 + 17) * 0.27
      return {
        x: Math.cos(a) * ISLAND_X * r,
        z: Math.sin(a) * ISLAND_Z * r,
        size: 0.035 + hash(i * 13) * 0.04,
      }
    })
  }, [])

  useEffect(() => {
    const dummy = new THREE.Object3D()
    const pal = PALETTES[season]
    grassData.forEach((p, i) => {
      dummy.position.set(p.x, surfaceHeight(p.x, p.z) + p.size * 0.48, p.z)
      dummy.rotation.set((hash(i * 3) - 0.5) * 0.3, p.rot, (hash(i * 5) - 0.5) * 0.35)
      dummy.scale.set(0.5 + hash(i * 13) * 0.9, p.size / 0.28, 0.5 + hash(i * 11) * 0.9)
      dummy.updateMatrix()
      grass.current.setMatrixAt(i, dummy.matrix)
      const color = new THREE.Color(pal.grass).multiplyScalar(0.7 + hash(i * 37) * 0.55)
      grass.current.setColorAt(i, color)
    })
    grass.current.instanceMatrix.needsUpdate = true
    if (grass.current.instanceColor) grass.current.instanceColor.needsUpdate = true

    flowerData.forEach((p, i) => {
      dummy.position.set(p.x, surfaceHeight(p.x, p.z) + 0.16, p.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(p.size / 0.05)
      dummy.updateMatrix()
      flowers.current.setMatrixAt(i, dummy.matrix)
      const c = i % 4 === 0 ? '#fff5d0' : i % 3 === 0 ? pal.flower : '#eff0db'
      flowers.current.setColorAt(i, new THREE.Color(c))
    })
    flowers.current.instanceMatrix.needsUpdate = true
    if (flowers.current.instanceColor) flowers.current.instanceColor.needsUpdate = true
  }, [season, grassData, flowerData])

  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#ffffff', side: THREE.DoubleSide, roughness: 0.9,
  }), [])
  useEffect(() => {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uWind = { value: 0 }
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;')
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x += position.y * sin(uWind * 1.7 + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.1) * 0.16;\n#endif',
      )
      material.userData.shader = shader
    }
    material.needsUpdate = true
  }, [material])
  useFrame(({ clock }) => {
    if (material.userData.shader && getExperience().motion) {
      material.userData.shader.uniforms.uWind.value = clock.elapsedTime
    }
  })

  return (
    <>
      <instancedMesh ref={grass} args={[undefined, undefined, grassData.length]} material={material} frustumCulled={false}>
        <coneGeometry args={[0.035, 0.28, 3]} />
      </instancedMesh>
      <instancedMesh ref={flowers} args={[undefined, undefined, flowerData.length]} frustumCulled={false}>
        <icosahedronGeometry args={[0.05, 0]} />
        <meshStandardMaterial vertexColors={false} color="#ffffff" roughness={0.65} />
      </instancedMesh>
    </>
  )
}

function CliffStones({ rock }: { rock: THREE.Texture }) {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  useEffect(() => {
    const dummy = new THREE.Object3D()
    for (let i = 0; i < 38; i++) {
      const a = hash(i * 17) * Math.PI * 2
      const y = -0.32 - hash(i * 29) * 2.45
      const f = 0.95 - Math.abs(y) * 0.205
      dummy.position.set(
        Math.cos(a) * ISLAND_X * f * islandOutline(a),
        y,
        Math.sin(a) * ISLAND_Z * f * islandOutline(a),
      )
      dummy.rotation.set(hash(i * 3) * 3, hash(i * 5) * 3, hash(i * 11) * 3)
      dummy.scale.set(0.23 + hash(i * 13) * 0.54, 0.17 + hash(i * 19) * 0.35, 0.2 + hash(i * 31) * 0.48)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
      mesh.current.setColorAt(i, new THREE.Color(i % 3 === 0 ? '#b3a18b' : '#918c80'))
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 38]} castShadow>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial map={rock} roughness={1} color="#cbc5b6" />
    </instancedMesh>
  )
}

export function Terrain() {
  const season = useExperience((s) => s.season)
  const { rock, meadow } = useIslandTextures()
  const surface = useMemo(() => makeSurfaceGeometry(), [])
  const body = useMemo(() => makeRockGeometry(), [])
  const palette = PALETTES[season]

  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial
          map={rock} bumpMap={rock} bumpScale={0.12}
          color="#dad4c7" vertexColors roughness={0.96} metalness={0.02}
        />
      </mesh>
      <mesh geometry={surface} receiveShadow castShadow>
        <meshStandardMaterial
          map={meadow} bumpMap={meadow} bumpScale={0.045}
          color={palette.meadow} roughness={0.92} metalness={0}
        />
      </mesh>
      <EdgeAndStrata />
      <CliffStones rock={rock} />
      <HangingRoots />
      <ScatteredMeadow />
      {season === 'winter' && <WinterDust />}
    </group>
  )
}

function WinterDust() {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  useEffect(() => {
    const dummy = new THREE.Object3D()
    for (let i = 0; i < 125; i++) {
      const a = hash(i * 27 + 4) * Math.PI * 2
      const r = Math.sqrt(hash(i * 13 + 1)) * 0.88
      const x = Math.cos(a) * ISLAND_X * r
      const z = Math.sin(a) * ISLAND_Z * r
      dummy.position.copy(groundPoint(x, z, 0.04))
      dummy.scale.set(0.16 + hash(i * 5) * 0.22, 0.025, 0.12 + hash(i * 7) * 0.2)
      dummy.rotation.y = hash(i * 11) * Math.PI
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 125]}>
      <sphereGeometry args={[1, 7, 5]} />
      <meshStandardMaterial color="#eef0e8" roughness={1} />
    </instancedMesh>
  )
}