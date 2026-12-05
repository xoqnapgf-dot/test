import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { getExperience, updateExperience } from '../experience/state'
import { hash, makeRibbon, surfaceHeight } from './geometry'

const FALL_X = 5.58
const FALL_Z = 1.95

function PondAndStream() {
  const rim = useMemo(() => {
    const pts = Array.from({ length: 44 }, (_, i) => {
      const a = i / 44 * Math.PI * 2
      return new THREE.Vector3(4.21 + Math.cos(a) * 0.97, 0.59, 0.92 + Math.sin(a) * 0.62)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.082, 6, true)
  }, [])
  const stream = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.67, 0.585, 1.18),
      new THREE.Vector3(5.0, 0.56, 1.44),
      new THREE.Vector3(5.30, 0.52, 1.62),
      new THREE.Vector3(FALL_X, 0.44, FALL_Z),
    ])
    return makeRibbon(curve.getPoints(32), 0.30)
  }, [])
  const stones = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const a = hash(i * 17) * 6.28
    const r = 1.03 + hash(i * 29) * 0.13
    return {
      position: [4.21 + Math.cos(a) * r, 0.56, 0.92 + Math.sin(a) * r * 0.62] as [number, number, number],
      scale: 0.055 + hash(i * 13) * 0.08,
    }
  }), [])

  return (
    <group
      onClick={(e) => {
        e.stopPropagation()
        updateExperience({ zone: 'waterfall', exploring: true, autoRotate: false })
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <mesh position={[4.21, 0.548, 0.92]} rotation-x={-Math.PI / 2} scale={[0.98, 0.64, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color="#547d73" roughness={0.87} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[4.21, 0.595, 0.92]} rotation-x={-Math.PI / 2} scale={[0.89, 0.55, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshPhysicalMaterial color="#82b6b4" metalness={0.52} roughness={0.13} clearcoat={1} clearcoatRoughness={0.04} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={rim}>
        <meshStandardMaterial color="#b5a78b" roughness={0.93} />
      </mesh>
      <mesh geometry={stream}>
        <meshPhysicalMaterial color="#89c4c5" metalness={0.42} roughness={0.13} clearcoat={1} side={THREE.DoubleSide} />
      </mesh>
      {stones.map((p, i) => (
        <mesh key={i} position={p.position} scale={p.scale} rotation-y={i * 1.3}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 3 === 0 ? '#b2aaa0' : '#d2c2a7'} roughness={1} />
        </mesh>
      ))}
      <PondRipples />
    </group>
  )
}

function PondRipples() {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const f = (clock.elapsedTime * 0.36 + i * 0.34) % 1
      m.scale.setScalar(0.22 + f * 0.7)
      ;(m.material as THREE.MeshBasicMaterial).opacity = 0.25 * (1 - f)
    })
  })
  return (
    <group position={[4.18, 0.603, 0.91]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m }} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.65, 0.67, 48]} />
          <meshBasicMaterial color="#e7ffed" transparent opacity={0.25} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

function fallGeometry(x: number, z: number, width: number) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const segments = 64
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const w = width * (1 - t * 0.28)
    const y = 0.41 - t * 4.10
    const zz = z + t * 0.76
    const bend = Math.sin(t * 6.4) * 0.13
    positions.push(x - w / 2 + bend, y, zz, x + w / 2 + bend, y, zz)
    uvs.push(0, t, 1, t)
    if (i < segments) {
      const j = i * 2
      indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function WaterfallCurtain() {
  const material = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        pos.x += sin(uv.y * 27.0 - uTime * 4.2 + uv.x * 3.0) * 0.035 * uv.y;
        pos.z += sin(uv.y * 16.0 + uTime * 2.8) * 0.03;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float flow = sin(vUv.x * 28.0 + vUv.y * 29.0 + uTime * 6.0) * 0.5 + 0.5;
        float ribbon = pow(sin(vUv.x * 34.0 + vUv.y * 4.0 - uTime * 1.7) * 0.5 + 0.5, 5.0);
        float edge = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.83, 1.0, vUv.x));
        float tail = 1.0 - smoothstep(0.72, 1.0, vUv.y);
        float a = (0.35 + 0.28 * flow + 0.36 * ribbon) * edge * tail;
        vec3 color = mix(vec3(0.32, 0.71, 0.77), vec3(0.96, 1.0, 0.94), flow * 0.60 + ribbon * 0.35);
        gl_FragColor = vec4(color, a);
      }
    `,
  }), [])
  const curtains = useMemo(() => [
    fallGeometry(FALL_X, FALL_Z, 0.72),
    fallGeometry(FALL_X - 0.18, FALL_Z + 0.08, 0.36),
    fallGeometry(FALL_X + 0.23, FALL_Z + 0.13, 0.25),
  ], [])
  useFrame(({ clock }) => {
    if (getExperience().motion) material.uniforms.uTime.value = clock.elapsedTime
  })
  return (
    <group>
      {curtains.map((geo, i) => <mesh key={i} geometry={geo} material={material} renderOrder={2} />)}
      {/* bright falling lip */}
      <mesh position={[FALL_X - 0.05, 0.43, FALL_Z]} rotation-y={-0.4}>
        <capsuleGeometry args={[0.055, 0.64, 4, 10]} />
        <meshStandardMaterial color="#caebe4" emissive="#b5ebe2" emissiveIntensity={0.45} roughness={0.16} />
      </mesh>
    </group>
  )
}

function FallingDrops() {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    if (!getExperience().motion) return
    const t = clock.elapsedTime
    for (let i = 0; i < 100; i++) {
      const f = (t * (0.34 + hash(i * 19) * 0.30) + hash(i * 31)) % 1
      const spread = (hash(i * 13) - 0.5) * (0.67 + f * 0.55)
      dummy.position.set(FALL_X + spread + Math.sin(f * 13 + i) * 0.08, 0.37 - f * 4.1, FALL_Z + f * 0.73 + (hash(i * 7) - 0.5) * 0.16)
      dummy.scale.setScalar((0.012 + hash(i * 11) * 0.024) * (1 - f * 0.4))
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 100]} frustumCulled={false}>
      <sphereGeometry args={[1, 5, 4]} />
      <meshBasicMaterial color="#e5faf0" transparent opacity={0.65} depthWrite={false} />
    </instancedMesh>
  )
}

function Footbridge() {
  const y = surfaceHeight(4.98, 1.53) + 0.29
  return (
    <group position={[4.96, y, 1.50]} rotation-y={-0.59}>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[(i - 3) * 0.14, Math.sin(i / 6 * Math.PI) * 0.08, 0]} castShadow>
          <boxGeometry args={[0.12, 0.055, 0.77]} />
          <meshStandardMaterial color={i % 2 ? '#b79364' : '#9d7b55'} roughness={0.92} />
        </mesh>
      ))}
      {[-0.36, 0.36].map((z) => (
        <group key={z} position-z={z}>
          {[-0.34, 0.34].map((x) => (
            <mesh key={x} position={[x, 0.21, 0]}>
              <cylinderGeometry args={[0.025, 0.03, 0.44, 6]} />
              <meshStandardMaterial color="#786246" roughness={1} />
            </mesh>
          ))}
          <mesh position-y={0.41}>
            <boxGeometry args={[0.77, 0.025, 0.025]} />
            <meshStandardMaterial color="#786246" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function WaterSystem() {
  return (
    <group>
      <PondAndStream />
      <Footbridge />
      <WaterfallCurtain />
      <FallingDrops />
    </group>
  )
}