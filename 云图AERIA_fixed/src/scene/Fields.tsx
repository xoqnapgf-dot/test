import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { getExperience, PALETTES, useExperience } from '../experience/state'
import { hash, makeRibbon, surfaceHeight } from './geometry'

const CENTER_X = 0.22
const CENTER_Z = -0.37
const STRETCH_X = 1.10
const STRETCH_Z = 0.83
const START = 0.075
const END = Math.PI - 0.075

const BANDS = [
  { inner: 1.05, outer: 1.58, y: 0.725, kind: 'soil' },
  { inner: 1.74, outer: 2.24, y: 0.685, kind: 'water' },
  { inner: 2.39, outer: 2.94, y: 0.645, kind: 'soil' },
  { inner: 3.10, outer: 3.60, y: 0.605, kind: 'water' },
] as const

function arcPoint(r: number, a: number, y: number) {
  const organic = 1 + 0.014 * Math.sin(a * 7.5 + r * 2.2)
  return new THREE.Vector3(
    CENTER_X + Math.cos(a) * r * STRETCH_X * organic,
    y,
    CENTER_Z + Math.sin(a) * r * STRETCH_Z * organic,
  )
}

function bandGeometry(inner: number, outer: number, y: number) {
  const steps = 90
  const positions: number[] = []
  const uvs: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= steps; i++) {
    const a = START + i / steps * (END - START)
    const p1 = arcPoint(inner, a, y)
    const p2 = arcPoint(outer, a, y)
    positions.push(...p1.toArray(), ...p2.toArray())
    uvs.push(i / steps * 5, 0, i / steps * 5, 1)
    if (i < steps) {
      const n = i * 2
      idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

function TerraceBand({ index }: { index: number }) {
  const band = BANDS[index]
  const ground = useMemo(() => bandGeometry(band.inner, band.outer, band.y), [band])
  const banks = useMemo(() => [band.inner - 0.03, band.outer + 0.03].map((r) => {
    const pts = Array.from({ length: 70 }, (_, i) => arcPoint(r, START + i / 69 * (END - START), band.y + 0.025))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 100, 0.065, 6, false)
  }), [band])
  const wall = useMemo(() => {
    const pts = Array.from({ length: 70 }, (_, i) => arcPoint(band.outer + 0.03, START + i / 69 * (END - START), band.y - 0.065))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 100, 0.095, 6, false)
  }, [band])

  return (
    <group>
      <mesh geometry={wall} castShadow>
        <meshStandardMaterial color="#8f7859" roughness={1} />
      </mesh>
      <mesh geometry={ground} receiveShadow>
        {band.kind === 'water' ? (
          <meshPhysicalMaterial color="#619aa1" metalness={0.45} roughness={0.17} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />
        ) : (
          <meshStandardMaterial color={index === 0 ? '#6e533c' : '#76583d'} roughness={1} side={THREE.DoubleSide} />
        )}
      </mesh>
      {banks.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow>
          <meshStandardMaterial color={i === 0 ? '#a48862' : '#b49a73'} roughness={1} />
        </mesh>
      ))}
      {band.kind === 'water' && <WaterShimmer band={band} />}
    </group>
  )
}

function WaterShimmer({ band }: { band: typeof BANDS[number] }) {
  const material = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float a = sin(vUv.x * 31.0 + vUv.y * 11.0 + uTime * 1.7);
        float b = sin(vUv.x * 56.0 - vUv.y * 15.0 - uTime * 2.1);
        float glint = pow(max(0.0, a * 0.5 + b * 0.5), 9.0);
        gl_FragColor = vec4(0.75, 0.96, 0.88, glint * 0.32);
      }
    `,
  }), [])
  const geo = useMemo(() => bandGeometry(band.inner + 0.07, band.outer - 0.07, band.y + 0.006), [band])
  useFrame(({ clock }) => {
    if (getExperience().motion) material.uniforms.uTime.value = clock.elapsedTime
  })
  return <mesh geometry={geo} material={material} />
}

function stemGeometry() {
  const parts: THREE.BufferGeometry[] = []
  const cylinder = new THREE.CylinderGeometry(0.009, 0.019, 0.72, 4)
  const stem = cylinder.toNonIndexed()
  cylinder.dispose()
  stem.translate(0, 0.36, 0)
  parts.push(stem)
  for (let i = 0; i < 4; i++) {
    const y = 0.17 + i * 0.13
    const side = i % 2 ? -1 : 1
    const leaf = new THREE.BufferGeometry()
    leaf.setAttribute('position', new THREE.Float32BufferAttribute([
      0, y, 0,
      side * 0.16, y + 0.11, 0.04,
      side * 0.025, y + 0.035, 0.045,
    ], 3))
    leaf.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 1, 0, 1], 2))
    leaf.computeVertexNormals()
    parts.push(leaf)
  }
  const result = mergeGeometries(parts, false)!
  parts.forEach((part) => part.dispose())
  return result
}

type Plant = { x: number; y: number; z: number; scale: number; turn: number; type: number }

function Crops() {
  const season = useExperience((s) => s.season)
  const growth = useExperience((s) => s.growth)
  const stems = useRef<THREE.InstancedMesh>(null!)
  const ears = useRef<THREE.InstancedMesh>(null!)
  const stemGeo = useMemo(() => stemGeometry(), [])
  const earGeo = useMemo(() => {
    const geo = new THREE.ConeGeometry(0.055, 0.23, 6, 2)
    geo.translate(0, 0.73, 0)
    return geo
  }, [])
  const plants = useMemo(() => {
    const list: Plant[] = []
    BANDS.forEach((band, bi) => {
      const rows = band.kind === 'water' ? 3 : 3
      for (let row = 0; row < rows; row++) {
        const r = band.inner + (row + 0.65) / (rows + 0.25) * (band.outer - band.inner)
        const count = Math.floor(38 + r * 13)
        for (let i = 0; i < count; i++) {
          const a = START + 0.095 + (i + (row % 2) * 0.5) / count * (END - START - 0.19)
          const jitter = (hash(i * 13 + row * 37 + bi * 101) - 0.5) * 0.058
          const p = arcPoint(r + jitter, a, band.y + 0.015)
          list.push({
            x: p.x, y: p.y, z: p.z,
            scale: (band.kind === 'water' ? 0.64 : 1.0) * (0.68 + hash(i * 17 + bi * 41) * 0.4),
            turn: hash(i * 47 + row * 17 + bi) * Math.PI * 2,
            type: bi,
          })
        }
      }
    })
    return list
  }, [])

  useEffect(() => {
    const obj = new THREE.Object3D()
    const pal = PALETTES[season]
    plants.forEach((p, i) => {
      obj.position.set(p.x, p.y, p.z)
      obj.rotation.set(0, p.turn, 0)
      const h = (0.22 + growth * 0.83) * p.scale
      obj.scale.set(0.72 + growth * 0.28, h, 0.72 + growth * 0.28)
      obj.updateMatrix()
      stems.current.setMatrixAt(i, obj.matrix)
      ears.current.setMatrixAt(i, obj.matrix)
      const c = new THREE.Color(pal.crop).multiplyScalar(0.78 + hash(i * 71) * 0.38)
      stems.current.setColorAt(i, c)
      ears.current.setColorAt(i, new THREE.Color(pal.cropTip).multiplyScalar(0.82 + hash(i * 43) * 0.34))
    })
    stems.current.instanceMatrix.needsUpdate = true
    ears.current.instanceMatrix.needsUpdate = true
    if (stems.current.instanceColor) stems.current.instanceColor.needsUpdate = true
    if (ears.current.instanceColor) ears.current.instanceColor.needsUpdate = true
  }, [season, growth, plants])

  const stemMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#ffffff', roughness: 0.86, side: THREE.DoubleSide,
  }), [])
  useEffect(() => {
    stemMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 }
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x += position.y * sin(uTime * 1.5 + instanceMatrix[3].x * 1.9 + instanceMatrix[3].z * 1.3) * 0.085;\n#endif',
      )
      stemMaterial.userData.shader = shader
    }
    stemMaterial.needsUpdate = true
  }, [stemMaterial])
  useFrame(({ clock }) => {
    if (stemMaterial.userData.shader && getExperience().motion) {
      stemMaterial.userData.shader.uniforms.uTime.value = clock.elapsedTime
    }
  })

  return (
    <group>
      <instancedMesh ref={stems} args={[stemGeo, undefined, plants.length]} material={stemMaterial} frustumCulled={false} />
      <instancedMesh ref={ears} args={[earGeo, undefined, plants.length]} frustumCulled={false}>
        <meshStandardMaterial color="#ffffff" roughness={0.86} />
      </instancedMesh>
    </group>
  )
}

function KitchenGarden() {
  const season = useExperience((s) => s.season)
  const pal = PALETTES[season]
  const beds = [-0.68, 0, 0.68]
  return (
    <group position={[0.45, 0.6, -2.25]} rotation-y={-0.18}>
      {beds.map((x, i) => (
        <group position-x={x} key={i}>
          <mesh position-y={0.04} castShadow>
            <boxGeometry args={[0.52, 0.17, 1.32]} />
            <meshStandardMaterial color="#a27b50" roughness={0.95} />
          </mesh>
          <mesh position-y={0.14}>
            <boxGeometry args={[0.44, 0.04, 1.21]} />
            <meshStandardMaterial color="#463b30" roughness={1} />
          </mesh>
          {Array.from({ length: 6 }, (_, j) => (
            <group key={j} position={[0, 0.17, -0.49 + j * 0.2]}>
              {Array.from({ length: 5 }, (_, k) => (
                <mesh
                  key={k}
                  position={[
                    Math.cos(k * 1.256) * 0.09,
                    0.07,
                    Math.sin(k * 1.256) * 0.065,
                  ]}
                  rotation={[(k - 2) * 0.28, k * 1.25, (k - 2) * 0.25]}
                >
                  <sphereGeometry args={[0.07, 5, 4]} />
                  <meshStandardMaterial color={i === 1 ? pal.crop : pal.leaf} roughness={0.9} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

function FarmPath() {
  const path = useMemo(() => {
    const key = [
      [-2.08, -0.55], [-1.45, -0.35], [-0.64, -0.54],
      [0.20, -0.95], [0.9, -1.30], [1.52, -1.52], [2.05, -1.16],
    ]
    const curve = new THREE.CatmullRomCurve3(key.map(([x, z]) =>
      new THREE.Vector3(x, surfaceHeight(x, z) + 0.035, z)))
    return makeRibbon(curve.getPoints(80), 0.38)
  }, [])
  const stepping = useMemo(() => {
    const positions = [
      [-3.45, -0.2], [-3.05, -0.47], [-2.72, -0.72],
      [2.85, -0.45], [3.2, -0.15], [3.55, 0.17],
    ]
    return positions.map(([x, z]) => [x, surfaceHeight(x, z) + 0.05, z] as [number, number, number])
  }, [])
  return (
    <group>
      <mesh geometry={path} receiveShadow>
        <meshStandardMaterial color="#c8b393" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      {stepping.map((p, i) => (
        <mesh key={i} position={p} rotation-y={i * 1.7} receiveShadow>
          <cylinderGeometry args={[0.16 + hash(i * 5) * 0.08, 0.15, 0.045, 7]} />
          <meshStandardMaterial color={i % 2 ? '#bcb4a1' : '#d5c8ae'} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

export function Fields() {
  return (
    <group>
      {BANDS.map((_band, i) => <TerraceBand key={i} index={i} />)}
      <Crops />
      <KitchenGarden />
      <FarmPath />
    </group>
  )
}