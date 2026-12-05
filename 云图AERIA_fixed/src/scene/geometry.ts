import * as THREE from 'three'

export const ISLAND_X = 6.35
export const ISLAND_Z = 4.42
export const TOP_Y = 0.48

export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

export function islandOutline(angle: number) {
  return 1 + 0.046 * Math.sin(angle * 3 + 0.5)
    + 0.034 * Math.sin(angle * 7 - 0.8)
    + 0.019 * Math.cos(angle * 11 + 1.8)
    + 0.013 * Math.sin(angle * 17)
}

export function surfaceHeight(x: number, z: number) {
  const r = Math.sqrt((x / ISLAND_X) ** 2 + (z / ISLAND_Z) ** 2)
  return TOP_Y - 0.17 * Math.pow(r, 3)
    + 0.025 * Math.sin(x * 1.8 + z * 0.7)
    + 0.014 * Math.cos(z * 3.1 - x * 0.9)
}

export function makeSurfaceGeometry() {
  const segments = 144
  const rings = 30
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let ring = 0; ring <= rings; ring++) {
    const r = Math.max(0.00001, ring / rings)
    for (let i = 0; i <= segments; i++) {
      const a = i / segments * Math.PI * 2
      const edge = islandOutline(a)
      const x = Math.cos(a) * ISLAND_X * r * edge
      const z = Math.sin(a) * ISLAND_Z * r * edge
      positions.push(x, surfaceHeight(x, z), z)
      uvs.push((x / ISLAND_X + 1) / 2, (z / ISLAND_Z + 1) / 2)
    }
  }

  for (let ring = 0; ring < rings; ring++) {
    for (let i = 0; i < segments; i++) {
      const a = ring * (segments + 1) + i
      const b = (ring + 1) * (segments + 1) + i
      indices.push(a, b + 1, b, a, a + 1, b + 1)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function makeRockGeometry() {
  const segments = 144
  const layers = [
    { y: 0.3, x: 1.01, z: 1.01 },
    { y: 0.13, x: 1.045, z: 1.04 },
    { y: -0.05, x: 1.0, z: 1.005 },
    { y: -0.30, x: 0.98, z: 0.97 },
    { y: -0.64, x: 0.93, z: 0.89 },
    { y: -0.91, x: 0.88, z: 0.83 },
    { y: -1.25, x: 0.79, z: 0.77 },
    { y: -1.60, x: 0.70, z: 0.68 },
    { y: -2.02, x: 0.59, z: 0.57 },
    { y: -2.39, x: 0.48, z: 0.47 },
    { y: -2.75, x: 0.34, z: 0.35 },
    { y: -3.08, x: 0.22, z: 0.24 },
    { y: -3.37, x: 0.11, z: 0.12 },
    { y: -3.56, x: 0.018, z: 0.025 },
  ]
  const positions: number[] = []
  const colors: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  layers.forEach((layer, li) => {
    for (let i = 0; i <= segments; i++) {
      const a = i / segments * Math.PI * 2
      const irregular = islandOutline(a)
      const fracture = (hash(Math.floor(i / 3) * 17 + li * 71) - 0.5) * 0.064
      const seam = 0.024 * Math.sin(a * 23 + li * 2.9)
      const x = Math.cos(a) * ISLAND_X * layer.x * (irregular + fracture + seam)
      const z = Math.sin(a) * ISLAND_Z * layer.z * (irregular + fracture * 0.75 + seam)
      const y = layer.y + (hash(i * 31 + li * 13) - 0.5) * (li < 2 ? 0.025 : 0.09)
      positions.push(x, y, z)
      uvs.push(i / segments * 3.3, li / (layers.length - 1) * 1.7)
      const tint = 0.78 + hash(i * 13 + li * 41) * 0.30
      const depth = li / (layers.length - 1)
      colors.push(tint * (1 - depth * 0.24), tint * (1 - depth * 0.22), tint * (1 - depth * 0.18))
    }
  })

  for (let l = 0; l < layers.length - 1; l++) {
    for (let i = 0; i < segments; i++) {
      const a = l * (segments + 1) + i
      const b = (l + 1) * (segments + 1) + i
      indices.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function makeRibbon(points: THREE.Vector3[], width: number) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    const before = points[Math.max(0, i - 1)]
    const after = points[Math.min(points.length - 1, i + 1)]
    const dx = after.x - before.x
    const dz = after.z - before.z
    const len = Math.hypot(dx, dz) || 1
    const nx = -dz / len * width / 2
    const nz = dx / len * width / 2
    positions.push(p.x + nx, p.y, p.z + nz, p.x - nx, p.y, p.z - nz)
    uvs.push(0, i / Math.max(1, points.length - 1), 1, i / Math.max(1, points.length - 1))
    if (i < points.length - 1) {
      const n = i * 2
      indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function groundPoint(x: number, z: number, offset = 0) {
  return new THREE.Vector3(x, surfaceHeight(x, z) + offset, z)
}