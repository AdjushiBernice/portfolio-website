export const SPACING = 26
export const FOOT = 14

export function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

export type Block = {
  ix: number
  iz: number
  x: number
  z: number
  w: number
  d: number
  h: number
}

const INDEXES = [-3, -2, -1, 0, 1, 2, 3]

export const BUILDINGS: Block[] = []
let seed = 1
for (const iz of INDEXES) {
  for (const ix of INDEXES) {
    if (ix === 0 && iz === 0) continue
    seed += 1
    const tower = hash(seed * 1.7) > 0.84
    BUILDINGS.push({
      ix,
      iz,
      x: ix * SPACING,
      z: iz * SPACING,
      w: FOOT,
      d: FOOT,
      h: (tower ? 18 : 5) + Math.floor(hash(seed * 2.3) * (tower ? 12 : 9)),
    })
  }
}

export type Solid = { x: number; z: number; w: number; d: number }

export const FENCES: (Solid & { h: number })[] = [
  { x: 0, z: -102, w: 220, d: 3, h: 10 },
  { x: 0, z: 102, w: 220, d: 3, h: 10 },
  { x: -102, z: 0, w: 3, d: 220, h: 10 },
  { x: 102, z: 0, w: 3, d: 220, h: 10 },
]

export const SOLIDS: Solid[] = [
  ...BUILDINGS.map((b) => ({ x: b.x, z: b.z, w: b.w, d: b.d })),
  ...FENCES,
]

export function blocked(x: number, z: number, pad = 1.1) {
  for (const solid of SOLIDS) {
    if (Math.abs(x - solid.x) < solid.w / 2 + pad && Math.abs(z - solid.z) < solid.d / 2 + pad) return true
  }
  return false
}

export const PICKUPS: { x: number; z: number }[] = []
for (const iz of [-2, -1, 0, 1, 2]) {
  for (const ix of [-2, -1, 0, 1, 2]) {
    if (ix === 0 && iz === 0) continue
    const side = ix === 0 ? 1 : -Math.sign(ix)
    const x = ix * SPACING + side * (FOOT / 2 + 2.5)
    const z = iz * SPACING
    if (!blocked(x, z, 0.8)) PICKUPS.push({ x, z })
  }
}
if (!PICKUPS.length) PICKUPS.push({ x: 10, z: 16 })

export const DROPOFFS = [
  { name: 'Cloud Clinic', x: 13, z: -39 },
  { name: 'Tech Quarter', x: -39, z: -13 },
  { name: 'Marina', x: 39, z: 39 },
  { name: 'Ajah Market', x: -13, z: 39 },
  { name: 'Studio Gate', x: 13, z: 13 },
  { name: 'Island Depot', x: 39, z: -13 },
]

export const DISTRICTS = [
  { id: 'clinic', name: 'Clinic Row', x: 13, z: -39 },
  { id: 'tech', name: 'Tech Quarter', x: -39, z: -13 },
  { id: 'marina', name: 'Marina', x: 39, z: 39 },
  { id: 'market', name: 'Ajah Market', x: -13, z: 39 },
]

export const ROAD_OFFSETS = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]

export function buildingAt(ix: number, iz: number) {
  return BUILDINGS.find((b) => b.ix === ix && b.iz === iz)
}

export function billboardPose(ix: number, iz: number, face: 'north' | 'south' | 'east' | 'west') {
  const block = buildingAt(ix, iz)
  if (!block) return null
  const y = Math.min(7.5, Math.max(4.5, block.h * 0.42))
  if (face === 'west') return { x: block.x - block.w / 2 - 0.16, y, z: block.z, rot: -Math.PI / 2 }
  if (face === 'east') return { x: block.x + block.w / 2 + 0.16, y, z: block.z, rot: Math.PI / 2 }
  if (face === 'north') return { x: block.x, y, z: block.z - block.d / 2 - 0.16, rot: Math.PI }
  return { x: block.x, y, z: block.z + block.d / 2 + 0.16, rot: 0 }
}

export function resolveSolid(x: number, z: number, radius: number) {
  let nx = x
  let nz = z
  let hit = false
  for (const solid of SOLIDS) {
    const hx = solid.w / 2 + radius
    const hz = solid.d / 2 + radius
    const dx = nx - solid.x
    const dz = nz - solid.z
    if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
      hit = true
      const penX = hx - Math.abs(dx)
      const penZ = hz - Math.abs(dz)
      if (penX < penZ) nx += Math.sign(dx || 1) * penX
      else nz += Math.sign(dz || 1) * penZ
    }
  }
  return { x: nx, z: nz, hit }
}
